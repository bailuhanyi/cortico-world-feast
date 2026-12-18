/**
 * 外部藏品条件适配层与挂画来源元数据解析（纯函数，无磁盘/跨插件访问）。
 *
 * 边界红线：
 *   1. 严禁跨插件读私有存档、严禁导入其他插件内部代码、严禁代替主对话调用工具。
 *   2. 宿主未提供公开只读提供方时，干净降级为空列表并标明 available: false。
 *   3. 严格过滤未发生/故事候选/未获得项，去重并支持失效引用收起，绝不自动覆盖用户挂画。
 *   4. 默认装饰画与用户手动上传图片绝不自动标为桌宠作品；仅真实核验来源才开放「回到那一天」。
 */

export const HOST_COLLECTIBLES_STATUS = Object.freeze({
  UNAVAILABLE: 'unavailable',
  DISABLED: 'disabled',
  QUERY_ONLY: 'query-only',
  READY: 'ready',
});

const MAX_COLLECTIBLES_ITEMS = 8;
const MAX_IMAGE_DATA_URL_LEN = 12 * 1024 * 1024;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const CTRL_RE = /[\u0000-\u001f\u007f]/u;
const NON_READY_STATUSES = new Set(['not-installed', 'unavailable', 'disabled', 'query-only']);
const REJECTED_ITEM_STATUSES = new Set([
  'candidate',
  'planned',
  'draft',
  'preview',
  'unavailable',
  'unstarted',
  'unobtained',
]);

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_RE.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year
    && check.getUTCMonth() === month - 1
    && check.getUTCDate() === day;
}

function cleanStrictText(raw, minLen, maxLen) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) return '';
  if (CTRL_RE.test(trimmed)) return '';
  return trimmed;
}

function cleanPlainSummary(raw, maxLen) {
  if (typeof raw !== 'string') return '';
  const collapsed = raw.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!collapsed || CTRL_RE.test(collapsed)) return '';
  return collapsed.slice(0, maxLen).trim();
}

function cleanSafeImageDataUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_DATA_URL_LEN) return '';
  return DATA_IMAGE_RE.test(trimmed) ? trimmed : '';
}

function defaultStatusReason(status, en) {
  if (status === 'disabled') {
    return en
      ? 'External collectibles plugin is disabled; entry is hidden.'
      : '外部藏品插件已禁用，已隐藏相关入口。';
  }
  if (status === 'query-only') {
    return en
      ? 'External plugin is query-only and provides no obtained collectibles.'
      : '当前外部插件仅提供查询能力，无已获藏品回执，不会猜测展示。';
  }
  if (status === 'not-installed') {
    return en
      ? 'Supported external collectibles plugin is not installed.'
      : '未安装受支持的外部藏品插件，小屋仍可正常使用。';
  }
  return en
    ? 'Host does not expose a read-only collectibles provider.'
    : '当前宿主未开放外部藏品只读回执接口，已安全降级为空列表。';
}

function completenessScore(item) {
  return (item.invalid ? 0 : 100)
    + (item.imageUrl ? 10 : 0)
    + (item.date ? 4 : 0)
    + (item.experience ? 2 : 0);
}

function normalizeCollectibleItem(entry) {
  if (!isPlainObject(entry)) return null;
  if (entry.candidate === true || entry.unstarted === true || entry.obtained === false) return null;
  if (typeof entry.status === 'string' && REJECTED_ITEM_STATUSES.has(entry.status.trim().toLowerCase())) {
    return null;
  }

  const id = cleanStrictText(entry.id, 1, 120);
  const title = cleanStrictText(entry.title ?? entry.name, 1, 80);
  const kind = entry.kind === 'artwork' || entry.kind === 'keepsake' ? entry.kind : '';
  const source = cleanStrictText(entry.source, 1, 60);
  if (!id || !title || !kind || !source) return null;

  let date = '';
  if (entry.date !== undefined && entry.date !== null && entry.date !== '') {
    if (!isValidIsoDate(entry.date)) return null;
    date = entry.date.trim();
  }

  const invalid = entry.broken === true || entry.missingResource === true;
  const experience = cleanPlainSummary(entry.experience ?? entry.summary, 160);
  const imageUrl = invalid ? '' : cleanSafeImageDataUrl(entry.imageUrl);
  const key = `${source}::${id}`;

  return {
    id,
    key,
    kind,
    title,
    source,
    date,
    experience,
    imageUrl,
    invalid,
  };
}

export function normalizeCollectiblesResult(raw, { dismissedIds = [], language = 'zh' } = {}) {
  const en = language === 'en';
  if (!isPlainObject(raw)) {
    return {
      available: false,
      status: HOST_COLLECTIBLES_STATUS.UNAVAILABLE,
      items: [],
      hiddenCount: 0,
      reason: defaultStatusReason(HOST_COLLECTIBLES_STATUS.UNAVAILABLE, en),
    };
  }

  const rawStatus = cleanStrictText(raw.status, 1, 40).toLowerCase();
  const customReason = cleanPlainSummary(raw.reason, 160);

  if (NON_READY_STATUSES.has(rawStatus)) {
    return {
      available: false,
      status: rawStatus,
      items: [],
      hiddenCount: 0,
      reason: customReason || defaultStatusReason(rawStatus, en),
    };
  }

  if (raw.available === false) {
    const status = rawStatus || HOST_COLLECTIBLES_STATUS.UNAVAILABLE;
    return {
      available: false,
      status,
      items: [],
      hiddenCount: 0,
      reason: customReason || defaultStatusReason(status, en),
    };
  }

  if (!Array.isArray(raw.items)) {
    return {
      available: false,
      status: HOST_COLLECTIBLES_STATUS.UNAVAILABLE,
      items: [],
      hiddenCount: 0,
      reason: customReason || defaultStatusReason(HOST_COLLECTIBLES_STATUS.UNAVAILABLE, en),
    };
  }

  const deduped = new Map();
  for (const entry of raw.items) {
    const normalized = normalizeCollectibleItem(entry);
    if (!normalized) continue;
    const prev = deduped.get(normalized.key);
    if (!prev || completenessScore(normalized) > completenessScore(prev)) {
      deduped.set(normalized.key, normalized);
    }
  }

  const dismissedSet = new Set(
    Array.isArray(dismissedIds)
      ? dismissedIds
        .filter((value) => typeof value === 'string' && value.trim().length > 0)
        .map((value) => value.trim())
      : [],
  );

  const visible = [];
  let hiddenCount = 0;
  for (const item of deduped.values()) {
    if (dismissedSet.has(item.key) || dismissedSet.has(item.id)) {
      hiddenCount += 1;
      continue;
    }
    visible.push(item);
  }

  return {
    available: true,
    status: HOST_COLLECTIBLES_STATUS.READY,
    items: visible.slice(0, MAX_COLLECTIBLES_ITEMS),
    hiddenCount,
    reason: '',
  };
}

export function resolvePaintingInfo({ customArt, paintingMeta, language = 'zh' } = {}) {
  const en = language === 'en';
  const paintingRef = typeof customArt?.painting === 'string' ? customArt.painting.trim() : '';

  if (!paintingRef) {
    return {
      kind: 'default',
      label: en ? 'Default whale print' : '默认装饰画',
      originText: en ? 'Built-in cottage decor (not drawn by Fish)' : '小屋自带装饰画（并非桌宠作品）',
      isCustom: false,
      sourceDate: '',
      sourceType: '',
      sourceId: '',
      canJumpToDay: false,
    };
  }

  if (
    isPlainObject(paintingMeta)
    && paintingMeta.ref === paintingRef
    && paintingMeta.origin === 'verified'
    && isValidIsoDate(paintingMeta.sourceDate)
  ) {
    const sourceDate = paintingMeta.sourceDate.trim();
    const title = cleanStrictText(paintingMeta.title, 1, 80);
    const source = cleanStrictText(paintingMeta.source, 1, 60);
    const sourceType = cleanStrictText(paintingMeta.sourceType, 1, 40);
    const sourceId = cleanStrictText(paintingMeta.sourceId, 1, 120);
    return {
      kind: 'verified',
      label: title || (en ? 'Recorded painting' : '有来源记录的挂画'),
      originText: source
        ? (en ? `From ${source} (${sourceDate})` : `来自 ${source}（${sourceDate}）`)
        : (en ? `Recorded on ${sourceDate}` : `记录于 ${sourceDate}`),
      isCustom: true,
      sourceDate,
      sourceType,
      sourceId,
      canJumpToDay: true,
    };
  }

  return {
    kind: 'user-upload',
    label: en ? 'Your uploaded picture' : '你上传的挂画',
    originText: en ? 'Uploaded by you' : '你手动上传的图片（不自动标为桌宠作品）',
    isCustom: true,
    sourceDate: '',
    sourceType: '',
    sourceId: '',
    canJumpToDay: false,
  };
}
