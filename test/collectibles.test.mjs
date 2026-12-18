/**
 * 工单 R3-06A：挂画来源元数据与外部藏品条件适配层单测
 *   1. 未安装外部插件 / 宿主未提供 readCollectibles / 提供方抛异常 → 安全降级为空列表
 *   2. 外部插件已禁用（status: 'disabled'）→ 隐藏入口、返回空列表
 *   3. 仅查询能力或故事候选 / 未获得项 → 绝不展示为已获藏品
 *   4. 有效真实作品与已获物件 → 小范围准确呈现，过滤不安全图片地址，绝不自动替换用户挂画
 *   5. 重复回执 → 按 `${source}::${id}` 去重为单条（保留首次或更完整/有效项）
 *   6. 失效资源 → 可调用 cottageDismissCollectible 收起并持久化，重启后保持收起（且不在 getMethods）
 *   7. 挂画元数据（默认/用户上传/核验来源）、旧版 room.json 兼容与导出导入往返
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import {
  COTTAGE_EXPORT_FORMAT,
  COTTAGE_SCHEMA,
  CottageStore,
  HOST_COLLECTIBLES_STATUS,
  cottageRoomFile,
  defaultLayoutItems,
  normalizeCollectiblesResult,
  resolvePaintingInfo,
} from '../src/cottage/index.js';
import { DEFAULTS } from '../src/config.js';
import { feastDefinition } from '../src/definition.js';
import { FeastWorld } from '../src/world.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const TMP_ROOT = join(HERE, '.tmp');
const TZ = 'Asia/Shanghai';
const DAY = '2026-12-16';
const at = (hm) => Date.parse(`${DAY}T${hm}:00+08:00`);

const MINI_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const MINI_PNG_URL = `data:image/png;base64,${MINI_PNG_B64}`;
// 另一张合法 1×1 PNG（不同像素以便产生不同 sha256 ref）
const MINI_PNG_2_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const MINI_PNG_2_URL = `data:image/png;base64,${MINI_PNG_2_B64}`;

async function makeWorld({
  now = () => at('14:30'),
  cfg = {},
  dataDir: reuse = null,
  readCollectibles = null,
  hostReadCollectibles = null,
} = {}) {
  const dataDir = reuse ?? await tempDir('collectibles-w-', TMP_ROOT);
  const host = {
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(event) { return { ...event, ok: true }; },
    ...(hostReadCollectibles ? { readCollectibles: hostReadCollectibles } : {}),
  };
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, ...cfg },
    dataDir,
    timezone: TZ,
    now,
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
    ...(readCollectibles ? { readCollectibles } : {}),
  });
  await world.start(host);
  return { world, dataDir, ui: world.webUi('zh') };
}

test('1. 未安装外部插件 / 未提供 readCollectibles / 提供方异常 → 安全降级为空列表且小屋正常', async () => {
  assert.deepEqual(HOST_COLLECTIBLES_STATUS, {
    UNAVAILABLE: 'unavailable',
    DISABLED: 'disabled',
    QUERY_ONLY: 'query-only',
    READY: 'ready',
  });

  const fromNull = normalizeCollectiblesResult(null);
  assert.equal(fromNull.available, false);
  assert.equal(fromNull.status, 'unavailable');
  assert.deepEqual(fromNull.items, []);
  assert.equal(fromNull.hiddenCount, 0);
  assert.ok(fromNull.reason.length > 0);

  const notInstalled = normalizeCollectiblesResult({ status: 'not-installed' }, { language: 'en' });
  assert.equal(notInstalled.available, false);
  assert.equal(notInstalled.status, 'not-installed');
  assert.deepEqual(notInstalled.items, []);
  assert.match(notInstalled.reason, /not installed/i);

  // 通过 feastDefinition.create 默认不传 readCollectibles
  const dataDir = await tempDir('collectibles-def-', TMP_ROOT);
  const world = feastDefinition.create({
    cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false },
    dataDir,
    timezone: TZ,
  });
  await world.start({
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(event) { return { ...event, ok: true }; },
  });
  try {
    const ui = world.webUi('zh');
    const view = await ui.invoke('today', 'list', []);
    assert.equal(view.cottage.enabled, true);
    assert.equal(view.cottage.collectibles.available, false);
    assert.equal(view.cottage.collectibles.status, 'unavailable');
    assert.deepEqual(view.cottage.collectibles.items, []);
    assert.equal(view.cottage.paintingInfo.kind, 'default');
    assert.equal(view.cottage.paintingInfo.canJumpToDay, false);
    assert.equal(existsSync(cottageRoomFile(dataDir)), false);
  } finally {
    await world.stop();
  }

  // 提供方抛出异常时绝不影响小屋正常渲染
  const throwing = await makeWorld({
    readCollectibles: async () => { throw new Error('provider boom'); },
  });
  try {
    const view = await throwing.ui.invoke('today', 'list', []);
    assert.equal(view.cottage.enabled, true);
    assert.equal(view.cottage.collectibles.available, false);
    assert.equal(view.cottage.collectibles.status, 'unavailable');
    assert.deepEqual(view.cottage.collectibles.items, []);
  } finally {
    await throwing.world.stop();
  }
});

test('2. 外部插件已禁用（status: disabled）→ 隐藏入口并返回空列表', async () => {
  const direct = normalizeCollectiblesResult({
    available: true,
    status: 'disabled',
    items: [{ id: 'x1', title: '不应透出', kind: 'keepsake', source: 'cortico-world-fun' }],
  });
  assert.equal(direct.available, false);
  assert.equal(direct.status, 'disabled');
  assert.deepEqual(direct.items, []);
  assert.equal(direct.hiddenCount, 0);

  const { world, ui } = await makeWorld({
    readCollectibles: async () => ({ available: false, status: 'disabled', reason: '用户已关闭外部插件' }),
  });
  try {
    const view = await ui.invoke('today', 'list', []);
    assert.equal(view.cottage.collectibles.available, false);
    assert.equal(view.cottage.collectibles.status, 'disabled');
    assert.deepEqual(view.cottage.collectibles.items, []);
    assert.equal(view.cottage.collectibles.reason, '用户已关闭外部插件');
  } finally {
    await world.stop();
  }
});

test('3. 仅查询能力或故事候选 / 未获得项 → 绝不展示为已获藏品', async () => {
  const queryOnly = normalizeCollectiblesResult({
    status: 'query-only',
    items: [{ id: 'q1', title: '景点候选', kind: 'keepsake', source: 'cortico-world-fun' }],
  });
  assert.equal(queryOnly.available, false);
  assert.equal(queryOnly.status, 'query-only');
  assert.deepEqual(queryOnly.items, []);

  const candidatesOnly = normalizeCollectiblesResult({
    available: true,
    status: 'ready',
    items: [
      { id: 'c1', title: '海岛寻宝候选', kind: 'keepsake', source: 'cortico-world-fun', candidate: true },
      { id: 'c2', title: '还没出发的旅行', kind: 'keepsake', source: 'cortico-world-fun', unstarted: true },
      { id: 'c3', title: '未获得的贝壳', kind: 'keepsake', source: 'cortico-world-fun', obtained: false },
      { id: 'c4', title: '草稿画作', kind: 'artwork', source: 'cortico-world-imggen', status: 'draft' },
      { id: 'c5', title: '计划中', kind: 'keepsake', source: 'cortico-world-fun', status: 'planned' },
      { id: 'c6', title: '预览图', kind: 'artwork', source: 'cortico-world-imggen', status: 'preview' },
      { id: 'c7', title: '候选状态', kind: 'keepsake', source: 'cortico-world-fun', status: 'candidate' },
      { id: 'c8', title: '不可用项', kind: 'keepsake', source: 'cortico-world-fun', status: 'unavailable' },
      { id: 'c9', title: '非法日期', kind: 'artwork', source: 'cortico-world-imggen', date: '2026-02-30' },
      { id: 'c10', title: '非法类型', kind: 'pet-toy', source: 'cortico-world-fun' },
      { id: '', title: '空 ID', kind: 'keepsake', source: 'cortico-world-fun' },
      { id: 'c12', title: '', kind: 'keepsake', source: 'cortico-world-fun' },
    ],
  });
  assert.equal(candidatesOnly.available, true);
  assert.equal(candidatesOnly.status, 'ready');
  assert.deepEqual(candidatesOnly.items, []);
});

test('4. 有效真实作品与已获物件小范围呈现、拦截外链/本地路径，且绝不自动替换用户挂画', async () => {
  const receiptPayload = {
    available: true,
    status: 'ready',
    items: [
      {
        id: 'art-01',
        title: '夕阳灯塔速写',
        kind: 'artwork',
        source: 'cortico-world-imggen',
        date: '2026-12-15',
        experience: '傍晚在海边散步后画下来的灯塔',
        imageUrl: MINI_PNG_2_URL,
      },
      {
        id: 'keep-01',
        name: '蓝色海玻璃',
        kind: 'keepsake',
        source: 'cortico-world-fun',
        date: '2026-12-14',
        summary: '在潮汐退去后的鹅卵石滩捡到的纪念物',
        imageUrl: 'https://evil.example.com/tracker.png',
      },
      {
        id: 'keep-02',
        title: '本地路径拦截验证',
        kind: 'keepsake',
        source: 'cortico-world-fun',
        imageUrl: 'C:\\Users\\secret\\private.png',
      },
    ],
  };
  // 纯函数不修改冻结输入
  const frozenInput = structuredClone(receiptPayload);
  Object.freeze(frozenInput);
  frozenInput.items.forEach((item) => Object.freeze(item));
  Object.freeze(frozenInput.items);
  const pureOut = normalizeCollectiblesResult(frozenInput);
  assert.equal(pureOut.items.length, 3);
  assert.equal(pureOut.items[0].imageUrl, MINI_PNG_2_URL);
  assert.equal(pureOut.items[1].imageUrl, '');
  assert.equal(pureOut.items[2].imageUrl, '');

  // 超过 8 条时小范围截断为 8 条
  const twelveItems = Array.from({ length: 12 }, (_, idx) => ({
    id: `item-${idx + 1}`,
    title: `海边纪念 #${idx + 1}`,
    kind: 'keepsake',
    source: 'cortico-world-fun',
    date: '2026-12-16',
  }));
  assert.equal(normalizeCollectiblesResult({ available: true, items: twelveItems }).items.length, 8);

  // 通过 host.readCollectibles 注入并确认绝不覆盖用户上传的 customArt.painting
  const { world, ui } = await makeWorld({
    hostReadCollectibles: async () => receiptPayload,
  });
  try {
    const upload = await ui.invoke('today', 'cottageCustomArt', [{
      slot: 'painting',
      dataUrl: MINI_PNG_URL,
      revision: 0,
    }]);
    assert.equal(upload.ok, true);
    const userPaintingRef = upload.customArt.painting;
    assert.ok(userPaintingRef.endsWith('.png'));

    const view = await ui.invoke('today', 'list', []);
    assert.equal(view.cottage.customArt.painting, userPaintingRef, '外部藏品绝不能自动替换用户挂画');
    assert.equal(view.cottage.paintingInfo.kind, 'user-upload');
    assert.equal(view.cottage.paintingInfo.canJumpToDay, false);
    assert.equal(view.cottage.collectibles.available, true);
    assert.equal(view.cottage.collectibles.items.length, 3);
    assert.equal(view.cottage.collectibles.items[0].title, '夕阳灯塔速写');
    assert.equal(view.cottage.collectibles.items[0].source, 'cortico-world-imggen');
    assert.equal(view.cottage.collectibles.items[0].date, '2026-12-15');
    assert.match(view.cottage.collectibles.items[0].experience, /灯塔/);
    assert.equal(view.cottage.collectibles.items[1].title, '蓝色海玻璃');
    assert.equal(view.cottage.collectibles.items[1].imageUrl, '');
  } finally {
    await world.stop();
  }
});

test('5. 重复回执按 `${source}::${id}` 稳定去重为单条', () => {
  const result = normalizeCollectiblesResult({
    available: true,
    status: 'ready',
    items: [
      { id: 'dup-1', title: '海风明信片', kind: 'keepsake', source: 'cortico-world-fun', broken: true },
      { id: 'dup-1', title: '海风明信片', kind: 'keepsake', source: 'cortico-world-fun', date: '2026-12-12', experience: '寄自海湾邮局' },
      { id: 'dup-1', title: '海风明信片（重复）', kind: 'keepsake', source: 'cortico-world-fun', date: '2026-12-12', experience: '不应覆盖首次完整项' },
      { id: 'dup-1', title: '同名不同源作品', kind: 'artwork', source: 'cortico-world-imggen', date: '2026-12-13' },
    ],
  });
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].key, 'cortico-world-fun::dup-1');
  assert.equal(result.items[0].invalid, false);
  assert.equal(result.items[0].title, '海风明信片');
  assert.equal(result.items[0].experience, '寄自海湾邮局');
  assert.equal(result.items[1].key, 'cortico-world-imggen::dup-1');
});

test('6. 失效资源可通过 cottageDismissCollectible 收起并持久化，重启后保持收起且不在 getMethods', async () => {
  const dataDir = await tempDir('collectibles-dismiss-', TMP_ROOT);
  const provider = async () => ({
    available: true,
    status: 'ready',
    items: [
      {
        id: 'broken-art',
        title: '丢失图档的水彩画',
        kind: 'artwork',
        source: 'cortico-world-imggen',
        date: '2026-12-10',
        broken: true,
        imageUrl: MINI_PNG_URL,
      },
      {
        id: 'missing-shell',
        title: '资源缺失的贝壳',
        kind: 'keepsake',
        source: 'cortico-world-fun',
        missingResource: true,
      },
      {
        id: 'valid-shell',
        title: '完好的海星挂坠',
        kind: 'keepsake',
        source: 'cortico-world-fun',
        date: '2026-12-15',
      },
    ],
  });

  const firstRun = await makeWorld({ dataDir, readCollectibles: provider });
  try {
    const todayDecl = firstRun.ui.panels.find((panel) => panel.id === 'today');
    assert.ok(!todayDecl.getMethods.includes('cottageDismissCollectible'), '写方法 cottageDismissCollectible 绝不能加入 getMethods');

    const before = await firstRun.ui.invoke('today', 'list', []);
    assert.equal(before.cottage.collectibles.items.length, 3);
    const brokenItem = before.cottage.collectibles.items[0];
    assert.equal(brokenItem.invalid, true);
    assert.equal(brokenItem.imageUrl, '', '失效资源不透传图片地址');
    assert.equal(before.cottage.collectibles.items[1].invalid, true);

    const dismissed = await firstRun.ui.invoke('today', 'cottageDismissCollectible', [{
      id: brokenItem.key,
      revision: before.cottage.revision,
    }]);
    assert.equal(dismissed.ok, true);
    assert.equal(dismissed.revision, 1);
    assert.deepEqual(dismissed.dismissedCollectibles, [brokenItem.key]);

    // 过期 revision 触发乐观锁保护
    const stale = await firstRun.ui.invoke('today', 'cottageDismissCollectible', [{
      id: 'missing-shell',
      revision: 0,
    }]);
    assert.equal(stale.ok, false);
    assert.equal(stale.code, 'STALE_COTTAGE');

    // 也可以按裸 id 收起
    const dismissedById = await firstRun.ui.invoke('today', 'cottageDismissCollectible', [{
      id: 'missing-shell',
      revision: 1,
    }]);
    assert.equal(dismissedById.ok, true);

    const after = await firstRun.ui.invoke('today', 'list', []);
    assert.equal(after.cottage.collectibles.items.length, 1);
    assert.equal(after.cottage.collectibles.items[0].id, 'valid-shell');
    assert.equal(after.cottage.collectibles.hiddenCount, 2);
  } finally {
    await firstRun.world.stop();
  }

  // 重启 World 后仍保持收起，并可手动恢复
  const secondRun = await makeWorld({ dataDir, readCollectibles: provider });
  try {
    const restarted = await secondRun.ui.invoke('today', 'list', []);
    assert.equal(restarted.cottage.collectibles.items.length, 1);
    assert.equal(restarted.cottage.collectibles.hiddenCount, 2);

    const restored = await secondRun.ui.invoke('today', 'cottageDismissCollectible', [{
      id: 'missing-shell',
      restore: true,
      revision: restarted.cottage.revision,
    }]);
    assert.equal(restored.ok, true);

    const afterRestore = await secondRun.ui.invoke('today', 'list', []);
    assert.equal(afterRestore.cottage.collectibles.items.length, 2);
    assert.equal(afterRestore.cottage.collectibles.hiddenCount, 1);
  } finally {
    await secondRun.world.stop();
  }
});

test('7. 挂画元数据规则、旧版 room.json 无损兼容与导出导入往返保留', async () => {
  // 默认装饰画（中英文）
  const defZh = resolvePaintingInfo({ customArt: { painting: '' }, paintingMeta: null, language: 'zh' });
  assert.equal(defZh.kind, 'default');
  assert.equal(defZh.isCustom, false);
  assert.equal(defZh.canJumpToDay, false);
  assert.match(defZh.originText, /并非桌宠作品/);
  const defEn = resolvePaintingInfo({ customArt: { painting: '' }, paintingMeta: null, language: 'en' });
  assert.equal(defEn.kind, 'default');
  assert.match(defEn.originText, /not drawn by Fish/i);

  // 用户上传图 + 不匹配的 paintingMeta → 均不标为桌宠作品且 canJumpToDay=false
  const refA = `${'a'.repeat(64)}.png`;
  const refB = `${'b'.repeat(64)}.png`;
  const mismatch = resolvePaintingInfo({
    customArt: { painting: refA },
    paintingMeta: { ref: refB, origin: 'verified', sourceDate: '2026-12-10' },
  });
  assert.equal(mismatch.kind, 'user-upload');
  assert.equal(mismatch.isCustom, true);
  assert.equal(mismatch.canJumpToDay, false);
  assert.equal(mismatch.sourceDate, '');

  // 旧版 room.json（缺少 paintingMeta 和 dismissedCollectibles）无损兼容
  const legacyDir = await tempDir('collectibles-legacy-', TMP_ROOT);
  const legacyFile = cottageRoomFile(legacyDir);
  await mkdir(dirname(legacyFile), { recursive: true });
  await writeFile(legacyFile, JSON.stringify({
    schema: COTTAGE_SCHEMA,
    version: 1,
    revision: 4,
    layout: { custom: false, items: defaultLayoutItems() },
    tempActivity: null,
    note: '旧版存档备注',
    wish: '旧版心愿',
    customArt: { background: '', foreground: '', painting: refA, characters: {} },
    updatedAt: at('10:00'),
  }, null, 2), 'utf8');

  const legacyStore = new CottageStore({ dataDir: legacyDir, now: () => at('14:30') });
  const legacySnap = await legacyStore.snapshot();
  assert.equal(legacySnap.damaged, false);
  assert.equal(legacySnap.revision, 4);
  assert.equal(legacySnap.note, '旧版存档备注');
  assert.equal(legacySnap.paintingMeta, null);
  assert.deepEqual(legacySnap.dismissedCollectibles, []);
  const legacyPaintingInfo = resolvePaintingInfo({
    customArt: legacySnap.customArt,
    paintingMeta: legacySnap.paintingMeta,
  });
  assert.equal(legacyPaintingInfo.kind, 'user-upload');
  assert.equal(legacyPaintingInfo.canJumpToDay, false);

  // 存储层：用户上传 → verified 来源 → 导出导入往返 → 清除
  const storeDir = await tempDir('collectibles-store-', TMP_ROOT);
  const store = new CottageStore({ dataDir: storeDir, now: () => at('14:30') });

  const userUploaded = await store.setCustomArt({ slot: 'painting', dataUrl: MINI_PNG_URL, revision: 0 });
  assert.deepEqual(userUploaded.paintingMeta, { ref: userUploaded.customArt.painting, origin: 'user' });
  const userInfo = resolvePaintingInfo({
    customArt: userUploaded.customArt,
    paintingMeta: userUploaded.paintingMeta,
  });
  assert.equal(userInfo.kind, 'user-upload');
  assert.equal(userInfo.canJumpToDay, false);

  // 显式核验来源挂画 → canJumpToDay=true + sourceDate
  const verifiedSaved = await store.setCustomArt({
    slot: 'painting',
    dataUrl: MINI_PNG_2_URL,
    meta: {
      origin: 'verified',
      title: '海边写生',
      source: 'cortico-world-imggen',
      sourceDate: '2026-12-11',
      sourceType: 'artwork',
      sourceId: 'art-1211',
    },
    revision: userUploaded.revision,
  });
  assert.equal(verifiedSaved.paintingMeta.origin, 'verified');
  assert.equal(verifiedSaved.paintingMeta.sourceDate, '2026-12-11');
  const verifiedInfo = resolvePaintingInfo({
    customArt: verifiedSaved.customArt,
    paintingMeta: verifiedSaved.paintingMeta,
  });
  assert.equal(verifiedInfo.kind, 'verified');
  assert.equal(verifiedInfo.label, '海边写生');
  assert.equal(verifiedInfo.canJumpToDay, true);
  assert.equal(verifiedInfo.sourceDate, '2026-12-11');
  assert.equal(verifiedInfo.sourceType, 'artwork');
  assert.equal(verifiedInfo.sourceId, 'art-1211');

  await store.dismissCollectible({ id: 'cortico-world-imggen::broken-1', revision: verifiedSaved.revision });

  const exported = await store.exportBundle();
  assert.equal(exported.format, COTTAGE_EXPORT_FORMAT);
  assert.equal(exported.paintingMeta.origin, 'verified');
  assert.equal(exported.paintingMeta.sourceDate, '2026-12-11');
  assert.deepEqual(exported.dismissedCollectibles, ['cortico-world-imggen::broken-1']);

  // 导入往返保留核验来源与已收起藏品
  const importDir = await tempDir('collectibles-import-', TMP_ROOT);
  const importStore = new CottageStore({ dataDir: importDir, now: () => at('15:00') });
  const imported = await importStore.importBundle(exported, { replace: false });
  assert.equal(imported.state.paintingMeta.origin, 'verified');
  assert.equal(imported.state.paintingMeta.sourceDate, '2026-12-11');
  assert.deepEqual(imported.state.dismissedCollectibles, ['cortico-world-imggen::broken-1']);

  // 导入不含新字段的旧版导出包（feast-cottage-export-v1）→ 挂画默认标为 user 上传，不冒充桌宠作品
  const legacyBundle = structuredClone(exported);
  delete legacyBundle.paintingMeta;
  delete legacyBundle.dismissedCollectibles;
  const legacyImported = await importStore.importBundle(legacyBundle, { replace: true });
  assert.deepEqual(legacyImported.state.paintingMeta, {
    ref: legacyImported.state.customArt.painting,
    origin: 'user',
  });
  assert.deepEqual(legacyImported.state.dismissedCollectibles, []);

  // 清除挂画同步清空 paintingMeta
  const cleared = await importStore.setCustomArt({
    slot: 'painting',
    clear: true,
    revision: legacyImported.state.revision,
  });
  assert.equal(cleared.customArt.painting, '');
  assert.equal(cleared.paintingMeta, null);
});

await report();
