/**
 * 鱼的家独立数据存储（<dataDir>/feast/cottage/room.json + art/）。
 *
 * 数据安全与兼容红线：
 *   1. 绝不触碰 feast/state.json、feast/combos.json、feast/life/* 或任何其他 World 目录。
 *   2. 只读方法（snapshot / exportBundle / readCustomArt）绝不写盘。
 *   3. 通过 src/storage.js 原子写入 + .bak 备份；损坏文件保留原档，绝不静默覆写。
 *   4. 独立 schema（feast-cottage-v1），绝不直接接受试玩 JSON 作为正式存档。
 *   5. 支持用户主动导出/导入本插件备份及旧版大冒险（fun-world）房间导出数据（备注、心愿、自定义素材）。
 */
import { createHash } from 'node:crypto';
import { lstat, mkdir, open, readdir, readFile, rm, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { readStoredJson, writeStoredJson } from '../storage.js';
import {
  COTTAGE_ACTIVITIES,
  defaultLayoutItems,
  hydrateLayoutItems,
  validateLayoutSubmission,
} from './catalog.js';
import { isValidIsoDate } from './collectibles.js';

export const COTTAGE_SCHEMA = 'feast-cottage-v1';
export const COTTAGE_EXPORT_FORMAT = 'feast-cottage-export-v1';

const MAX_NOTE = 120;
const MAX_WISH = 40;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_EXPORT_ART_TOTAL = 16 * 1024 * 1024;
const MAX_ART_FILES = 32;
const MAX_ART_TOTAL = 64 * 1024 * 1024;
const MAX_IMAGE_SIDE = 8192;
const MAX_IMAGE_PIXELS = 24 * 1024 * 1024;
const MAX_DISMISSED_COLLECTIBLES = 64;
const MAX_COLLECTIBLE_ID = 190;
const REF_RE = /^[a-f0-9]{64}\.(?:png|jpg|gif|webp)$/;
const DATA_URL_RE = /^data:(image\/(?:png|jpeg|jpg|gif|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
const PNG_SIG = Buffer.from('89504e470d0a1a0a', 'hex');
const JPEG_SOF = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const CTRL_RE = /[\u0000-\u001f\u007f]/u;

export class CottageStoreError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CottageStoreError';
    this.code = code;
  }
}

const fail = (code, message) => { throw new CottageStoreError(code, message); };
const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function safeDims(w, h) {
  return w > 0 && h > 0 && w <= MAX_IMAGE_SIDE && h <= MAX_IMAGE_SIDE && w * h <= MAX_IMAGE_PIXELS;
}

function validPng(b) {
  if (b.length < 33 || !b.subarray(0, 8).equals(PNG_SIG) || b.readUInt32BE(8) !== 13 || b.toString('ascii', 12, 16) !== 'IHDR') return false;
  return safeDims(b.readUInt32BE(16), b.readUInt32BE(20));
}

function validJpeg(b) {
  if (b.length < 12 || b[0] !== 0xff || b[1] !== 0xd8 || b.at(-2) !== 0xff || b.at(-1) !== 0xd9) return false;
  for (let i = 2; i + 4 <= b.length;) {
    if (b[i++] !== 0xff) return false;
    while (b[i] === 0xff) i += 1;
    const marker = b[i++];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (i + 2 > b.length) return false;
    const len = b.readUInt16BE(i);
    if (len < 2 || i + len > b.length) return false;
    if (JPEG_SOF.has(marker)) {
      if (len < 8 || !safeDims(b.readUInt16BE(i + 5), b.readUInt16BE(i + 3))) return false;
      return true;
    }
    i += len;
  }
  return false;
}

function validGif(b) {
  if (b.length < 14 || !['GIF87a', 'GIF89a'].includes(b.toString('ascii', 0, 6))) return false;
  return safeDims(b.readUInt16LE(6), b.readUInt16LE(8));
}

function validWebp(b) {
  if (b.length < 26 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return false;
  let i = 12;
  while (i + 8 <= b.length) {
    const k = b.toString('ascii', i, i + 4);
    const len = b.readUInt32LE(i + 4);
    const s = i + 8;
    if (s + len > b.length) return false;
    if (k === 'VP8X' && len >= 10) return safeDims(b.readUIntLE(s + 4, 3) + 1, b.readUIntLE(s + 7, 3) + 1);
    if (k === 'VP8 ' && len >= 10) return safeDims(b.readUInt16LE(s + 6) & 0x3fff, b.readUInt16LE(s + 8) & 0x3fff);
    if (k === 'VP8L' && len >= 5) {
      const bits = b.readUInt32LE(s + 1);
      return safeDims((bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1);
    }
    i = s + len + (len % 2);
  }
  return false;
}

const IMAGE_TYPES = new Map([
  ['image/png', { ext: 'png', check: validPng }],
  ['image/jpeg', { ext: 'jpg', check: validJpeg }],
  ['image/gif', { ext: 'gif', check: validGif }],
  ['image/webp', { ext: 'webp', check: validWebp }],
]);

export function decodeCustomImage(dataUrl) {
  if (typeof dataUrl !== 'string' || dataUrl.length > 32 + Math.ceil(MAX_IMAGE_BYTES / 3) * 4) {
    fail('INVALID_IMAGE', '图片必须为 8 MiB 以内的 Data URL。');
  }
  const m = DATA_URL_RE.exec(dataUrl);
  if (!m) fail('INVALID_IMAGE', '仅支持 PNG / JPEG / GIF / WebP 图片。');
  const mime = m[1] === 'image/jpg' ? 'image/jpeg' : m[1];
  const type = IMAGE_TYPES.get(mime);
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_IMAGE_BYTES || bytes.toString('base64') !== m[2] || !type.check(bytes)) {
    fail('INVALID_IMAGE', '图片内容无效或超过安全尺寸限制。');
  }
  return { mime, bytes, ref: `${sha256(bytes)}.${type.ext}` };
}

function cleanText(raw, max, label) {
  if (raw === undefined || raw === null) return '';
  if (typeof raw !== 'string') fail('INVALID_COTTAGE', `${label}必须是文字。`);
  const text = raw.trim();
  if (text.length > max) fail('INVALID_COTTAGE', `${label}最多 ${max} 个字。`);
  if (CTRL_RE.test(text)) fail('INVALID_COTTAGE', `${label}不能包含控制字符。`);
  return text;
}

function cleanTempActivity(raw) {
  if (raw === null || raw === undefined) return null;
  if (!isObj(raw)) fail('INVALID_COTTAGE', '临时活动格式不对。');
  if (!COTTAGE_ACTIVITIES.includes(raw.activity)) fail('INVALID_COTTAGE', '临时活动类型无效。');
  const setAt = Number(raw.setAt);
  const expiresAt = Number(raw.expiresAt);
  if (!Number.isFinite(setAt) || !Number.isFinite(expiresAt) || expiresAt <= setAt) {
    fail('INVALID_COTTAGE', '临时活动时间无效。');
  }
  const scheduleKey = typeof raw.scheduleKey === 'string' ? raw.scheduleKey.slice(0, 120) : '';
  const note = cleanText(raw.note ?? '', MAX_NOTE, '临时备注');
  return { activity: raw.activity, setAt, expiresAt, scheduleKey, ...(note ? { note } : {}) };
}

function cleanCustomArt(raw) {
  const src = isObj(raw) ? raw : {};
  const checkRef = (v) => {
    if (v === undefined || v === null || v === '') return '';
    if (typeof v !== 'string' || !REF_RE.test(v)) fail('INVALID_COTTAGE', '自定义素材引用格式无效。');
    return v;
  };
  const chars = {};
  if (isObj(src.characters)) {
    for (const [act, ref] of Object.entries(src.characters)) {
      if (!COTTAGE_ACTIVITIES.includes(act)) continue;
      const clean = checkRef(ref);
      if (clean) chars[act] = clean;
    }
  }
  return {
    background: checkRef(src.background),
    foreground: checkRef(src.foreground),
    painting: checkRef(src.painting),
    characters: chars,
  };
}

function cleanPaintingMeta(raw, paintingRef = '') {
  if (raw === null || raw === undefined) return null;
  if (!isObj(raw)) fail('INVALID_COTTAGE', '挂画来源元数据格式不对。');
  if (typeof raw.ref !== 'string' || !REF_RE.test(raw.ref)) {
    fail('INVALID_COTTAGE', '挂画来源元数据图片引用无效。');
  }
  if (raw.origin !== 'user' && raw.origin !== 'verified') {
    fail('INVALID_COTTAGE', '挂画来源类型无效。');
  }
  if (!paintingRef || raw.ref !== paintingRef) return null;
  if (raw.origin === 'user') return { ref: raw.ref, origin: 'user' };
  if (!isValidIsoDate(raw.sourceDate)) {
    fail('INVALID_COTTAGE', '挂画来源日期必须是合法的 YYYY-MM-DD。');
  }
  const title = cleanText(raw.title ?? '', 80, '挂画标题');
  const source = cleanText(raw.source ?? '', 60, '挂画来源');
  const sourceType = cleanText(raw.sourceType ?? '', 40, '挂画来源类别');
  const sourceId = cleanText(raw.sourceId ?? '', 120, '挂画来源标识');
  return {
    ref: raw.ref,
    origin: 'verified',
    ...(title ? { title } : {}),
    ...(source ? { source } : {}),
    sourceDate: raw.sourceDate.trim(),
    ...(sourceType ? { sourceType } : {}),
    ...(sourceId ? { sourceId } : {}),
  };
}

function cleanDismissedCollectibles(raw) {
  if (raw === null || raw === undefined) return [];
  if (!Array.isArray(raw)) fail('INVALID_COTTAGE', '已收起藏品列表必须是数组。');
  const seen = new Set();
  for (const entry of raw) {
    const cleanId = cleanText(entry, MAX_COLLECTIBLE_ID, '藏品标识');
    if (cleanId) seen.add(cleanId);
  }
  return [...seen].slice(0, MAX_DISMISSED_COLLECTIBLES);
}

function artRefsOf(customArt) {
  const refs = [
    customArt.background,
    customArt.foreground,
    customArt.painting,
    ...Object.values(customArt.characters ?? {}),
  ].filter(Boolean);
  return [...new Set(refs)];
}

export function blankCottageState() {
  return {
    schema: COTTAGE_SCHEMA,
    version: 1,
    revision: 0,
    layout: { custom: false, items: defaultLayoutItems() },
    tempActivity: null,
    note: '',
    wish: '',
    customArt: { background: '', foreground: '', painting: '', characters: {} },
    paintingMeta: null,
    dismissedCollectibles: [],
    updatedAt: null,
  };
}

function parsePersistedState(raw) {
  if (!isObj(raw)) fail('DAMAGED_COTTAGE', '小屋存档不是 JSON 对象。');
  if (raw.schema !== COTTAGE_SCHEMA || raw.version !== 1) {
    fail('DAMAGED_COTTAGE', '小屋存档版本或标识不认识（不接受试玩 JSON 直接作为存档）。');
  }
  const revision = raw.revision;
  if (!Number.isSafeInteger(revision) || revision < 0) fail('DAMAGED_COTTAGE', '小屋存档 revision 无效。');
  if (!isObj(raw.layout)) fail('DAMAGED_COTTAGE', '小屋存档缺少 layout 字段。');
  const custom = raw.layout.custom === true;
  const items = custom
    ? validateLayoutSubmission(raw.layout.items)
    : defaultLayoutItems();
  const customArt = cleanCustomArt(raw.customArt);
  return {
    schema: COTTAGE_SCHEMA,
    version: 1,
    revision,
    layout: { custom, items },
    tempActivity: cleanTempActivity(raw.tempActivity ?? null),
    note: cleanText(raw.note ?? '', MAX_NOTE, '小屋备注'),
    wish: cleanText(raw.wish ?? '', MAX_WISH, '小心愿'),
    customArt,
    paintingMeta: cleanPaintingMeta(raw.paintingMeta ?? null, customArt.painting),
    dismissedCollectibles: cleanDismissedCollectibles(raw.dismissedCollectibles ?? []),
    updatedAt: raw.updatedAt === null || raw.updatedAt === undefined ? null
      : (Number.isFinite(raw.updatedAt) ? raw.updatedAt : fail('DAMAGED_COTTAGE', '更新时间无效。')),
  };
}

export function cottageDir(dataDir) {
  return join(dataDir, 'feast', 'cottage');
}

export function cottageRoomFile(dataDir) {
  return join(cottageDir(dataDir), 'room.json');
}

export function cottageArtDir(dataDir) {
  return join(cottageDir(dataDir), 'art');
}

export class CottageStore {
  #dir;
  #file;
  #artDir;
  #now;

  constructor({ dataDir, now = () => Date.now() } = {}) {
    this.#dir = cottageDir(dataDir);
    this.#file = cottageRoomFile(dataDir);
    this.#artDir = cottageArtDir(dataDir);
    this.#now = now;
  }

  dir() { return this.#dir; }
  roomFile() { return this.#file; }
  artDir() { return this.#artDir; }

  /** 只读加载；缺失返回空白初始态，损坏返回只读告警，绝不覆盖原档。 */
  async #load() {
    let raw;
    try {
      raw = await readStoredJson(this.#file);
    } catch (err) {
      return { state: blankCottageState(), damaged: true, warning: err.message };
    }
    if (raw === null) return { state: blankCottageState(), damaged: false, warning: '' };
    try {
      return { state: parsePersistedState(raw), damaged: false, warning: '' };
    } catch (err) {
      return { state: blankCottageState(), damaged: true, warning: err.message || '小屋存档损坏，原文件已保留。' };
    }
  }

  #present(state) {
    return {
      schema: COTTAGE_SCHEMA,
      version: 1,
      revision: state.revision,
      layout: {
        custom: state.layout.custom === true,
        items: hydrateLayoutItems(state.layout.items),
      },
      tempActivity: state.tempActivity ? { ...state.tempActivity } : null,
      note: state.note,
      wish: state.wish,
      customArt: {
        background: state.customArt.background,
        foreground: state.customArt.foreground,
        painting: state.customArt.painting,
        characters: { ...state.customArt.characters },
      },
      paintingMeta: state.paintingMeta ? { ...state.paintingMeta } : null,
      dismissedCollectibles: [...state.dismissedCollectibles],
      updatedAt: state.updatedAt,
    };
  }

  /** 纯只读快照：不写盘、不建目录。 */
  async snapshot() {
    const { state, damaged, warning } = await this.#load();
    return { ...this.#present(state), damaged, warning };
  }

  async #writeArtFiles(images) {
    if (!images?.length) return;
    await mkdir(this.#artDir, { recursive: true });
    const entries = await readdir(this.#artDir, { withFileTypes: true });
    const existing = new Set(entries.filter((e) => e.isFile() && REF_RE.test(e.name)).map((e) => e.name));
    const unique = [...new Map(images.map((img) => [img.ref, img])).values()].filter((img) => !existing.has(img.ref));
    let total = unique.reduce((sum, img) => sum + img.bytes.length, 0);
    for (const e of entries) {
      if (!e.isFile()) continue;
      total += (await lstat(join(this.#artDir, e.name))).size;
    }
    if (existing.size + unique.length > MAX_ART_FILES) fail('LIMIT', `自定义素材最多保留 ${MAX_ART_FILES} 张。`);
    if (total > MAX_ART_TOTAL) fail('LIMIT', '自定义素材总容量超过上限。');
    for (const img of unique) {
      const target = join(this.#artDir, img.ref);
      const handle = await open(target, 'wx', 0o600);
      try {
        await handle.writeFile(img.bytes);
        await handle.sync();
      } finally {
        await handle.close();
      }
    }
  }

  async #collectUnusedArt(nextState, prevState) {
    const keep = new Set(artRefsOf(nextState.customArt));
    const before = new Set(artRefsOf(prevState.customArt));
    for (const ref of before) {
      if (keep.has(ref) || !REF_RE.test(ref)) continue;
      await unlink(join(this.#artDir, ref)).catch(() => {});
    }
  }

  async #mutate(revision, updater) {
    const { state, damaged, warning } = await this.#load();
    if (damaged) fail('DAMAGED_COTTAGE', warning || '小屋存档损坏，原文件已保留；请先恢复备份再保存。');
    if (revision !== undefined && revision !== state.revision) {
      fail('STALE_COTTAGE', '小屋刚刚被改过，刷新后再试。');
    }
    const draft = structuredClone(state);
    const images = (await updater(draft)) ?? [];
    const next = parsePersistedState({
      ...draft,
      schema: COTTAGE_SCHEMA,
      version: 1,
      revision: state.revision + 1,
      updatedAt: this.#now(),
    });
    await this.#writeArtFiles(images);
    await mkdir(dirname(this.#file), { recursive: true });
    await writeStoredJson(this.#file, next);
    await this.#collectUnusedArt(next, state);
    return this.#present(next);
  }

  async saveLayout({ items, reset = false, revision } = {}) {
    return this.#mutate(revision, (draft) => {
      if (reset) {
        draft.layout = { custom: false, items: defaultLayoutItems() };
      } else {
        const clean = validateLayoutSubmission(items);
        draft.layout = { custom: true, items: clean };
      }
    });
  }

  async setTempActivity({ activity, note, scheduleKey = '', ttlMin = 45, followSchedule = false, revision } = {}) {
    return this.#mutate(revision, (draft) => {
      if (followSchedule) {
        draft.tempActivity = null;
        return;
      }
      if (!COTTAGE_ACTIVITIES.includes(activity)) fail('INVALID_ACTIVITY', '不支持这个小屋活动。');
      const now = this.#now();
      const mins = Math.max(5, Math.min(240, Math.round(Number(ttlMin) || 45)));
      const cleanNote = note === undefined ? '' : cleanText(note, MAX_NOTE, '临时备注');
      draft.tempActivity = {
        activity,
        setAt: now,
        expiresAt: now + mins * 60_000,
        scheduleKey: String(scheduleKey ?? '').slice(0, 120),
        ...(cleanNote ? { note: cleanNote } : {}),
      };
    });
  }

  async updateMeta({ note, wish, revision } = {}) {
    return this.#mutate(revision, (draft) => {
      if (note !== undefined) draft.note = cleanText(note, MAX_NOTE, '小屋备注');
      if (wish !== undefined) draft.wish = cleanText(wish, MAX_WISH, '小心愿');
    });
  }

  async setCustomArt({ slot, activity, dataUrl, clear = false, meta = null, revision } = {}) {
    if (!['background', 'foreground', 'painting', 'character'].includes(slot)) {
      fail('INVALID_COTTAGE', '仅支持 background / foreground / painting / character 槽位。');
    }
    if (slot === 'character' && !COTTAGE_ACTIVITIES.includes(activity)) {
      fail('INVALID_ACTIVITY', '角色素材需要指定合法的活动 ID。');
    }
    const image = clear ? null : decodeCustomImage(dataUrl);
    return this.#mutate(revision, (draft) => {
      if (slot === 'character') {
        if (clear) delete draft.customArt.characters[activity];
        else draft.customArt.characters[activity] = image.ref;
      } else {
        draft.customArt[slot] = clear ? '' : image.ref;
        if (slot === 'painting') {
          if (clear) {
            draft.paintingMeta = null;
          } else if (isObj(meta) && meta.origin === 'verified' && isValidIsoDate(meta.sourceDate)) {
            draft.paintingMeta = cleanPaintingMeta({ ...meta, ref: image.ref }, image.ref);
          } else {
            draft.paintingMeta = { ref: image.ref, origin: 'user' };
          }
        }
      }
      return image ? [image] : [];
    });
  }

  async dismissCollectible({ id, restore = false, revision } = {}) {
    const cleanId = cleanText(id, MAX_COLLECTIBLE_ID, '藏品标识');
    if (!cleanId) fail('INVALID_COTTAGE', '藏品标识不能为空。');
    return this.#mutate(revision, (draft) => {
      const list = Array.isArray(draft.dismissedCollectibles) ? [...draft.dismissedCollectibles] : [];
      if (restore) {
        draft.dismissedCollectibles = list.filter((item) => item !== cleanId);
      } else {
        if (!list.includes(cleanId)) {
          if (list.length >= MAX_DISMISSED_COLLECTIBLES) list.shift();
          list.push(cleanId);
        }
        draft.dismissedCollectibles = list;
      }
    });
  }

  async readCustomArt(ref) {
    if (typeof ref !== 'string' || !REF_RE.test(ref)) return null;
    const file = join(this.#artDir, ref);
    let info;
    try {
      info = await lstat(file);
    } catch (err) {
      if (err?.code === 'ENOENT') return null;
      throw err;
    }
    if (!info.isFile() || info.size > MAX_IMAGE_BYTES) return null;
    const bytes = await readFile(file);
    const ext = ref.split('.').pop();
    const entry = [...IMAGE_TYPES].find(([, cfg]) => cfg.ext === ext);
    if (!entry || !ref.startsWith(`${sha256(bytes)}.`) || !entry[1].check(bytes)) return null;
    return { ref, mime: entry[0], bytes: bytes.length, dataUrl: `data:${entry[0]};base64,${bytes.toString('base64')}` };
  }

  /** 导出当前小屋完整备份（不依赖外部目录；自定义图片在安全上限内可随包内嵌）。 */
  async exportBundle() {
    const { state, damaged, warning } = await this.#load();
    if (damaged) fail('DAMAGED_COTTAGE', warning || '小屋存档损坏，无法导出。');
    const refs = artRefsOf(state.customArt);
    const embeddedArt = {};
    let total = 0;
    for (const ref of refs) {
      const art = await this.readCustomArt(ref);
      if (!art) continue;
      if (total + art.bytes <= MAX_EXPORT_ART_TOTAL) {
        embeddedArt[ref] = art.dataUrl;
        total += art.bytes;
      }
    }
    return {
      format: COTTAGE_EXPORT_FORMAT,
      exportedAt: this.#now(),
      layout: state.layout,
      note: state.note,
      wish: state.wish,
      customArt: state.customArt,
      ...(state.paintingMeta ? { paintingMeta: { ...state.paintingMeta } } : {}),
      ...(state.dismissedCollectibles.length ? { dismissedCollectibles: [...state.dismissedCollectibles] } : {}),
      ...(Object.keys(embeddedArt).length ? { embeddedArt } : {}),
    };
  }

  /**
   * 导入用户主动提供的备份 JSON：
   *   - 本插件格式（feast-cottage-export-v1）
   *   - 旧版「从0开始的肥鱼大冒险」房间导出格式（format: 1, room: { version: 1..4 }）
   * 明确拒收原始试玩 JSON（鱼的家-电视布局.json）以免把试玩稿误当正式存档。
   */
  async importBundle(payload, { replace = false, revision } = {}) {
    if (!isObj(payload)) fail('INVALID_IMPORT', '导入内容必须是合法的 JSON 对象。');
    // 明确拒绝原始试玩布局 JSON
    if (isObj(payload.canvas) && Array.isArray(payload.items) && !payload.format) {
      fail('INVALID_IMPORT', '这是预览试玩布局 JSON，不能直接当作房间存档导入；请在编辑模式中摆放并保存。');
    }

    const { state: current, damaged, warning } = await this.#load();
    if (damaged) fail('DAMAGED_COTTAGE', warning || '当前小屋存档损坏，请先恢复备份后再导入。');
    const hasExistingData = current.layout.custom || Boolean(current.note || current.wish) || artRefsOf(current.customArt).length > 0;
    if (hasExistingData && !replace) {
      fail('CONFIRM_REPLACE', '当前小屋已有自定义布置、备注或心愿；确认覆盖导入请勾选覆盖选项。');
    }

    const migrated = [];
    const skipped = [];
    const unbundledArtRefs = [];
    const imagesToWrite = [];

    const resolveEmbedded = (ref, map) => {
      if (!ref || typeof ref !== 'string') return '';
      const rawUrl = isObj(map) ? map[ref] : undefined;
      if (typeof rawUrl === 'string') {
        const decoded = decodeCustomImage(rawUrl);
        imagesToWrite.push(decoded);
        return decoded.ref;
      }
      if (REF_RE.test(ref)) unbundledArtRefs.push(ref);
      return '';
    };

    let nextLayout = current.layout;
    let nextNote = current.note;
    let nextWish = current.wish;
    let nextArt = { background: '', foreground: '', painting: '', characters: {} };
    let nextPaintingMeta = null;
    let nextDismissed = [];

    if (payload.format === COTTAGE_EXPORT_FORMAT) {
      if (isObj(payload.layout)) {
        if (payload.layout.custom === true) {
          nextLayout = { custom: true, items: validateLayoutSubmission(payload.layout.items) };
          migrated.push('16 件家具布局');
        } else {
          nextLayout = { custom: false, items: defaultLayoutItems() };
          migrated.push('默认家具布局');
        }
      }
      nextNote = cleanText(payload.note ?? '', MAX_NOTE, '小屋备注');
      nextWish = cleanText(payload.wish ?? '', MAX_WISH, '小心愿');
      if (nextNote) migrated.push('房间备注');
      if (nextWish) migrated.push('小心愿');
      const srcArt = isObj(payload.customArt) ? payload.customArt : {};
      const emb = payload.embeddedArt;
      for (const slot of ['background', 'foreground', 'painting']) {
        const r = resolveEmbedded(srcArt[slot], emb);
        if (r) nextArt[slot] = r;
      }
      if (isObj(srcArt.characters)) {
        for (const [act, ref] of Object.entries(srcArt.characters)) {
          if (!COTTAGE_ACTIVITIES.includes(act)) continue;
          const r = resolveEmbedded(ref, emb);
          if (r) nextArt.characters[act] = r;
        }
      }
      if (imagesToWrite.length) migrated.push(`自定义素材 ${imagesToWrite.length} 张`);
      if (nextArt.painting) {
        if (
          isObj(payload.paintingMeta)
          && payload.paintingMeta.ref === nextArt.painting
          && payload.paintingMeta.origin === 'verified'
          && isValidIsoDate(payload.paintingMeta.sourceDate)
        ) {
          nextPaintingMeta = cleanPaintingMeta(payload.paintingMeta, nextArt.painting);
        } else {
          nextPaintingMeta = { ref: nextArt.painting, origin: 'user' };
        }
      }
      nextDismissed = payload.dismissedCollectibles !== undefined
        ? cleanDismissedCollectibles(payload.dismissedCollectibles) : [];
    } else if (payload.format === 1 && isObj(payload.room) && [1, 2, 3, 4].includes(payload.room.version)) {
      // 兼容旧版「从0开始的肥鱼大冒险」房间导出包（纯用户主动导入，不跨目录读任何文件）
      const legacyRoom = isObj(payload.room.room) ? payload.room.room : {};
      const rawNote = typeof legacyRoom.note === 'string' && legacyRoom.note.trim()
        ? legacyRoom.note.trim()
        : (typeof legacyRoom.plan === 'string' ? legacyRoom.plan.trim() : '');
      nextNote = cleanText(rawNote.slice(0, MAX_NOTE), MAX_NOTE, '小屋备注');
      nextWish = cleanText(String(payload.room.wish ?? '').trim().slice(0, MAX_WISH), MAX_WISH, '小心愿');
      if (nextNote) migrated.push('旧房间备注');
      if (nextWish) migrated.push('旧房间心愿');
      if (payload.room.furniture) skipped.push('旧版立体小屋 7 件格点坐标与新版 16 件分层小屋结构不同，已保留新版默认 16 件布置');
      if (Array.isArray(payload.snapshots) && payload.snapshots.length) {
        skipped.push(`旧版快照 ${payload.snapshots.length} 条未自动覆盖当前小屋`);
      }
      const legacyArt = isObj(payload.room.art) ? payload.room.art : {};
      const emb = payload.embeddedArt;
      for (const slot of ['background', 'foreground', 'painting']) {
        const r = resolveEmbedded(legacyArt[slot], emb);
        if (r) nextArt[slot] = r;
      }
      if (isObj(legacyArt.characters)) {
        for (const [act, ref] of Object.entries(legacyArt.characters)) {
          if (!COTTAGE_ACTIVITIES.includes(act)) continue;
          const r = resolveEmbedded(ref, emb);
          if (r) nextArt.characters[act] = r;
        }
      }
      if (imagesToWrite.length) migrated.push(`自定义素材 ${imagesToWrite.length} 张`);
      else if (unbundledArtRefs.length) {
        skipped.push(`旧导出仅含 ${unbundledArtRefs.length} 条图片摘要不含图片字节；如需沿用自定义图片，可在小屋设置中手动重新选择`);
      }
      if (nextArt.painting) {
        nextPaintingMeta = { ref: nextArt.painting, origin: 'user' };
      }
    } else {
      fail('INVALID_IMPORT', '无法识别这份备份文件格式；仅支持「鱼的家」导出包或旧版大冒险房间导出包。');
    }

    const updated = await this.#mutate(revision, (draft) => {
      draft.layout = nextLayout;
      draft.note = nextNote;
      draft.wish = nextWish;
      draft.customArt = nextArt;
      draft.paintingMeta = nextPaintingMeta;
      draft.dismissedCollectibles = nextDismissed;
      return imagesToWrite;
    });

    return {
      state: updated,
      migrated,
      skipped,
      unbundledArtRefs,
    };
  }

  /** 清空小屋数据目录（独立存储项，不影响饮食与日程）。 */
  async clear() {
    await rm(this.#dir, { recursive: true, force: true });
    return '小屋布置、备注、心愿和导入的自定义素材已清空；日程与饮食记录未受影响。';
  }
}
