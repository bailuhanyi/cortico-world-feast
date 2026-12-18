/**
 * 「鱼的家」2.5D 分层海边小屋后端测试：
 *   1. 目录与 16 件默认家具校验（含父子联动元数据与试玩 JSON 拒收）
 *   2. 统一房间活动解析优先级与自动恢复
 *   3. 外出识别（含 wfh 居家办公不误判外出）与计划/展示/真实经历隔离
 *   4. 生活节律（饱满/平稳/有点累/犯困）与饮食喜欢反馈联动
 *   5. 四时段光照 + 晴/雨/雪/阴窗外天气 + 灯光/电视光效映射
 *   6. 独立存档、乐观锁、损坏保护、独立清库、备份导出与旧版大冒险房间导入
 *   7. cottageEnabled=false 模块隔离（不读磁盘、不加载素材、原有功能零影响）
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import {
  COTTAGE_ACTIVITIES,
  COTTAGE_EXPORT_FORMAT,
  COTTAGE_SCHEMA,
  COTTAGE_CUP_WINDOW_MS,
  deriveCottageTraces,
  DEFAULT_FURNITURE_ITEMS,
  CottageStore,
  cottageRoomFile,
  defaultLayoutItems,
  hydrateLayoutItems,
  isAwayScheduleItem,
  readCottageAssets,
  resetCottageAssetCache,
  resolveCottageEnvironment,
  resolveCottageState,
  scheduleSegmentKey,
  validateLayoutSubmission,
} from '../src/cottage/index.js';
import { DEFAULTS } from '../src/config.js';
import { FeastWorld } from '../src/world.js';
import { writeDay, readPlay } from '../src/life/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const TMP_ROOT = join(HERE, '.tmp');
const TZ = 'Asia/Shanghai';
const DAY = '2026-12-13';
const at = (hm) => Date.parse(`${DAY}T${hm}:00+08:00`);

// 极简合法 1×1 透明 PNG（用于测试自定义素材校验与导入导出）
const MINI_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const MINI_PNG_URL = `data:image/png;base64,${MINI_PNG_B64}`;

async function makeWorld({ now = () => at('14:30'), cfg = {}, dataDir: reuse = null, weatherFetch = null } = {}) {
  const dataDir = reuse ?? await tempDir('cottage-w-', TMP_ROOT);
  const host = {
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(e) { return { ...e, ok: true }; },
  };
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeWardrobeOn: false, ...cfg },
    dataDir,
    timezone: TZ,
    now,
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
    ...(weatherFetch ? { weatherFetch } : {}),
  });
  await world.start(host);
  return { world, dataDir, ui: world.webUi('zh') };
}

test('目录与默认布局：16 件家具齐备、父子联动准确，默认布局全数通过边界校验', () => {
  assert.equal(DEFAULT_FURNITURE_ITEMS.length, 16);
  const hydrated = hydrateLayoutItems(defaultLayoutItems());
  assert.equal(hydrated.length, 16);
  const byId = Object.fromEntries(hydrated.map((x) => [x.id, x]));
  assert.equal(byId.television.parent, 'tv-cabinet');
  assert.equal(byId['game-console'].parent, 'tv-cabinet');
  assert.equal(byId.controller.parent, 'coffee-table');
  assert.equal(validateLayoutSubmission(defaultLayoutItems()).length, 16);
  // 明确拒收带 file 字段的原始试玩 JSON
  const trialItems = defaultLayoutItems().map((item) => ({ ...item, file: `furniture/${item.id}.png` }));
  assert.throws(() => validateLayoutSubmission(trialItems), /试玩 JSON/);
  // 明确拒收拖到房间外轮廓透明区域的家具
  const outOfRoom = defaultLayoutItems().map((item) => item.id === 'bed' ? { ...item, x: 50, y: 50 } : item);
  assert.throws(() => validateLayoutSubmission(outOfRoom), /边界无效|无效/);
});

test('内置 WebP 运行素材全部存在且可按白名单加载，非法 ID 自动过滤', async () => {
  resetCottageAssetCache();
  const base = await readCottageAssets();
  assert.ok(base['room-cutout']?.startsWith('data:image/webp;base64,'));
  assert.ok(base['weather-sunny']?.startsWith('data:image/webp;base64,'));
  assert.ok(base['window-mask']?.startsWith('data:image/png;base64,'));
  for (const item of DEFAULT_FURNITURE_ITEMS) {
    assert.ok(base[`furniture:${item.id}`]?.startsWith('data:image/webp;base64,'), `缺家具素材 ${item.id}`);
  }
  const chibis = await readCottageAssets(COTTAGE_ACTIVITIES.map((id) => `chibi:${id}`));
  for (const act of COTTAGE_ACTIVITIES) {
    assert.ok(chibis[`chibi:${act}`]?.startsWith('data:image/webp;base64,'), `缺立绘素材 ${act}`);
  }
  const sneaky = await readCottageAssets(['../icon.png', 'furniture:../../package.json', 'chibi:idle']);
  assert.deepEqual(Object.keys(sneaky), ['chibi:idle']);
});

test('统一活动解析：日程驱动全部 10 种活动与外出识别，居家轻办公留在家里', () => {
  const cases = [
    [{ start: '00:00', end: '07:30', activity: '睡觉', location: '家', category: 'sleep' }, '02:00', 'sleeping', false],
    [{ start: '08:00', end: '09:00', activity: '看海发呆', location: '家' }, '08:20', 'looking_outside', false],
    [{ start: '09:00', end: '12:00', activity: '在家处理工作', location: '书桌前', category: 'work' }, '10:00', 'reading', false],
    [{ start: '12:00', end: '13:00', activity: '在家做午饭', location: '家', category: 'meal' }, '12:20', 'cooking', false],
    [{ start: '14:00', end: '15:30', activity: '窝在书柜边看书', location: '家' }, '14:30', 'reading', false],
    [{ start: '15:30', end: '17:00', activity: '窗边画画', location: '家' }, '16:00', 'painting', false],
    [{ start: '17:00', end: '18:00', activity: '和自己打牌', location: '家' }, '17:30', 'cards', false],
    [{ start: '18:30', end: '20:00', activity: '客厅打游戏', location: '家' }, '19:00', 'gaming', false],
    [{ start: '20:00', end: '22:00', activity: '在家看剧', location: '家' }, '21:00', 'watching', false],
    [{ start: '22:00', end: '22:30', activity: '和主人聊天', location: '家' }, '22:10', 'chatting', false],
    [{ start: '09:00', end: '12:00', activity: '上班', location: '公司', category: 'work' }, '10:00', 'idle', true],
    [{ start: '12:00', end: '13:00', activity: '吃午饭', location: '公司附近', category: 'meal' }, '12:30', 'idle', true],
    [{ start: '15:00', end: '16:30', activity: '出门散步', location: '附近' }, '15:30', 'idle', true],
    [{ start: '18:00', end: '18:45', activity: '下班回家', location: '路上', category: 'commute' }, '18:20', 'idle', true],
  ];
  for (const [item, hm, expectedAct, expectedAway] of cases) {
    const today = { date: DAY, dayType: { id: item.location === '书桌前' ? 'wfh' : 'restday' }, items: [item] };
    const out = resolveCottageState({ today, date: DAY, nowItem: item, nowMs: at(hm), tz: TZ });
    assert.equal(out.away, expectedAway, `${item.activity} (${item.location}) away 判别不对`);
    if (!expectedAway) assert.equal(out.activity, expectedAct, `${item.activity} 映射不对`);
    assert.equal(out.source, 'schedule');
  }
  assert.equal(isAwayScheduleItem({ activity: '在家处理工作', location: '书桌前', category: 'work' }, { dayType: { id: 'wfh' } }), false);
  assert.equal(isAwayScheduleItem({ activity: '上班', location: '公司', category: 'work' }, { dayType: { id: 'workday' } }), true);
});

test('忽略旧互动状态，临时活动换时段和超时自动失效', () => {
  const seg1 = { start: '14:00', end: '16:00', activity: '在家读书', location: '家' };
  const seg2 = { start: '16:00', end: '18:00', activity: '在家看剧', location: '家' };
  const today = { date: DAY, dayType: { id: 'restday' }, items: [seg1, seg2] };
  const seg1Key = scheduleSegmentKey(DAY, seg1);
  const temp = { activity: 'gaming', setAt: at('14:30'), expiresAt: at('15:15'), scheduleKey: seg1Key };

  const p1 = resolveCottageState({
    today, date: DAY, nowItem: seg1, nowMs: at('14:40'), tz: TZ,
    tempActivity: temp, interaction: { active: true, activity: 'cards' },
  });
  assert.equal(p1.source, 'temp');
  assert.equal(p1.activity, 'gaming');

  const p2 = resolveCottageState({ today, date: DAY, nowItem: seg1, nowMs: at('14:40'), tz: TZ, tempActivity: temp });
  assert.equal(p2.source, 'temp');
  assert.equal(p2.activity, 'gaming');
  assert.equal(p2.tempRemainingMin, 35);
  assert.equal(p2.environment.tvOn, true);
  assert.equal(p2.environment.consoleOn, true);
  assert.equal(p2.environment.hideTableController, true);

  // 超时自动恢复跟随日程
  const expiredByTime = resolveCottageState({ today, date: DAY, nowItem: seg1, nowMs: at('15:16'), tz: TZ, tempActivity: temp });
  assert.equal(expiredByTime.source, 'schedule');
  assert.equal(expiredByTime.activity, 'reading');
  assert.equal(expiredByTime.tempExpired, true);

  // 日程进入下一时段自动恢复跟随日程（即使尚未到 TTL）
  const tempNearEdge = { activity: 'gaming', setAt: at('15:50'), expiresAt: at('16:35'), scheduleKey: seg1Key };
  const expiredBySegment = resolveCottageState({ today, date: DAY, nowItem: seg2, nowMs: at('16:05'), tz: TZ, tempActivity: tempNearEdge });
  assert.equal(expiredBySegment.source, 'schedule');
  assert.equal(expiredBySegment.activity, 'watching');
  assert.equal(expiredBySegment.tempExpired, true);

  // 优先级 4：无日程时柔和回退默认行为（深夜睡、白天待机）
  const defNight = resolveCottageState({ today: null, date: DAY, nowMs: at('23:30'), tz: TZ });
  assert.equal(defNight.source, 'default');
  assert.equal(defNight.activity, 'sleeping');
  const defDay = resolveCottageState({ today: null, date: DAY, nowMs: at('15:00'), tz: TZ });
  assert.equal(defDay.source, 'default');
  assert.equal(defDay.activity, 'idle');
});

test('节律与环境表现：复用精力状态与喜欢美食反馈，准确映射晨/昼/昏/夜与晴/雨/雪/阴', () => {
  const seg = { start: '14:00', end: '16:00', activity: '在家看书', location: '家' };
  const today = { date: DAY, dayType: { id: 'restday' }, items: [seg] };
  const liked = [{ id: 'mapo-tofu', name: '麻婆豆腐', liked: true, at: at('13:30') }];
  const energized = resolveCottageState({
    today, date: DAY, nowItem: seg, nowMs: at('14:30'), tz: TZ,
    rhythm: { phase: 'afternoon', phaseLabel: '下午', energy: '饱满', vibe: '暖暖的', lateNight: false },
    todayReactions: liked,
  });
  assert.equal(energized.expression.energy, '饱满');
  assert.equal(energized.expression.tempo, 1.18);
  assert.equal(energized.expression.pleasedFood, '麻婆豆腐');
  assert.equal(energized.expression.cue, 'sparkle');
  assert.match(energized.expression.bubble, /麻婆豆腐/);

  const sleepy = resolveCottageState({
    today, date: DAY, nowItem: seg, nowMs: at('23:20'), tz: TZ,
    rhythm: { phase: 'lateNight', phaseLabel: '深夜', energy: '犯困', vibe: '困了', lateNight: true },
  });
  assert.equal(sleepy.expression.tempo, 0.68);
  assert.equal(sleepy.expression.cue, 'sleepy');
  assert.equal(sleepy.environment.timeOfDay, 'night');
  assert.equal(sleepy.environment.lampsOn, true);

  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'dawn' }, weather: { ok: true, code: 73, kind: 'rain' } }).timeOfDay, 'morning');
  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'dawn' }, weather: { ok: true, code: 73, kind: 'rain' } }).windowWeather, 'snow');
  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'evening' }, weather: { ok: true, code: 61, kind: 'rain' } }).timeOfDay, 'dusk');
  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'evening' }, weather: { ok: true, code: 61, kind: 'rain' } }).windowWeather, 'rain');
  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'afternoon' }, weather: { ok: true, code: 3, kind: 'mild' } }).windowWeather, 'cloudy');
  assert.equal(resolveCottageEnvironment({ rhythm: { phase: 'afternoon' }, weather: null }).windowWeather, 'sun');
});

test('独立存档、乐观锁、导出导入与旧版大冒险房间迁移，不污染饮食或日程', async () => {
  const dir = await tempDir('cottage-store-', TMP_ROOT);
  let now = at('15:00');
  const store = new CottageStore({ dataDir: dir, now: () => now });

  // 只读快照绝不写盘
  const initial = await store.snapshot();
  assert.equal(initial.revision, 0);
  assert.equal(initial.damaged, false);
  assert.equal(existsSync(store.roomFile()), false);

  // 保存修改后的 16 件布局 + 乐观锁拦截过期 revision
  const moved = defaultLayoutItems().map((it) => it.id === 'tv-cabinet' ? { ...it, x: it.x + 12, y: it.y - 6 } : it);
  const saved = await store.saveLayout({ items: moved, revision: 0 });
  assert.equal(saved.revision, 1);
  assert.equal(saved.layout.custom, true);
  assert.equal(saved.layout.items.find((x) => x.id === 'tv-cabinet').x, 554);
  await assert.rejects(() => store.saveLayout({ items: moved, revision: 0 }), /刚刚被改过/);

  // 备注、心愿、自定义图片与完整导出导入往返
  const meta = await store.updateMeta({ note: '晚风很舒服', wish: '去海边看日落', revision: 1 });
  assert.equal(meta.revision, 2);
  const withArt = await store.setCustomArt({ slot: 'painting', dataUrl: MINI_PNG_URL, revision: 2 });
  assert.ok(withArt.customArt.painting.endsWith('.png'));
  const bundle = await store.exportBundle();
  assert.equal(bundle.format, COTTAGE_EXPORT_FORMAT);
  assert.ok(bundle.embeddedArt[withArt.customArt.painting]);

  // 导出导入到新目录完整还原
  const dir2 = await tempDir('cottage-import-', TMP_ROOT);
  const store2 = new CottageStore({ dataDir: dir2, now: () => now });
  const imported = await store2.importBundle(bundle, { replace: false });
  assert.equal(imported.state.note, '晚风很舒服');
  assert.equal(imported.state.wish, '去海边看日落');
  assert.equal(imported.state.layout.items.find((x) => x.id === 'tv-cabinet').x, 554);
  assert.ok(await store2.readCustomArt(imported.state.customArt.painting));

  // 导入旧版「从0开始的肥鱼大冒险」导出格式（format: 1, version: 4），安全迁移备注/心愿并跳过旧 3D 坐标
  const legacyExport = {
    format: 1,
    exportedAt: now,
    room: {
      version: 4,
      revision: 9,
      room: { activity: 'reading', since: now, source: 'panel', note: '旧小屋的暖灯备注', plan: '' },
      art: { background: '', foreground: '', painting: 'a'.repeat(64) + '.png', characters: {} },
      placements: {},
      keepsakeSlots: {},
      wish: '想吃海盐冰淇淋',
      furniture: { bed: { x: 0, z: 0, turn: 0 } },
      updatedAt: now,
    },
    artRefs: ['a'.repeat(64) + '.png'],
    snapshots: [{ id: '1700000000000', data: {} }],
  };
  await assert.rejects(() => store2.importBundle(legacyExport, { replace: false }), /覆盖/);
  const migrated = await store2.importBundle(legacyExport, { replace: true });
  assert.equal(migrated.state.note, '旧小屋的暖灯备注');
  assert.equal(migrated.state.wish, '想吃海盐冰淇淋');
  assert.equal(migrated.unbundledArtRefs.length, 1);
  assert.ok(migrated.skipped.some((line) => line.includes('7 件格点')));

  // 拒收原始试玩布局 JSON 作为正式存档导入
  await assert.rejects(() => store2.importBundle({ canvas: { width: 1344, height: 756 }, room: { file: 'rooms/room-empty-day.png' }, items: [] }, { replace: true }), /试玩布局/);

  // 损坏文件保留原档，进入只读保护
  await writeFile(store2.roomFile(), '{corrupt-json', 'utf8');
  const damaged = await store2.snapshot();
  assert.equal(damaged.damaged, true);
  await assert.rejects(() => store2.updateMeta({ note: '覆盖测试' }), /损坏/);
  assert.equal(await readFile(store2.roomFile(), 'utf8'), '{corrupt-json');
});

test('World RPC 集成：切换临时活动绝不产生虚假实际记录，cottageEnabled=false 完全隔离不碰磁盘', async () => {
  const { world, dataDir, ui } = await makeWorld({ now: () => at('14:30') });
  try {
    await writeDay(dataDir, {
      date: DAY, dayType: { id: 'restday', name: '休息日' }, work: false, title: '悠闲周日', mood: '轻松',
      items: [
        { start: '00:00', end: '09:00', activity: '睡觉', location: '家', detail: '' },
        { start: '09:00', end: '16:00', activity: '在家读书', location: '家', detail: '' },
        { start: '16:00', end: '24:00', activity: '在家看剧', location: '家', detail: '' },
      ],
      mealSlots: [], source: 'manual', by: 'owner', generatedAt: at('08:00'), changes: [],
    });

    const first = await ui.invoke('today', 'list', []);
    assert.equal(first.cottage.enabled, true);
    assert.equal(first.cottage.state.activity, 'reading');
    assert.equal(first.cottage.state.source, 'schedule');
    assert.equal(first.actual.length, 0);

    // 点击家具发起临时活动（打游戏），不写入 actual 或 play.done！
    const setTemp = await ui.invoke('today', 'cottageTempActivity', [{ activity: 'gaming', revision: 0 }]);
    assert.equal(setTemp.ok, true);
    const second = await ui.invoke('today', 'list', []);
    assert.equal(second.cottage.state.activity, 'gaming');
    assert.equal(second.cottage.state.source, 'temp');
    assert.equal(second.cottage.state.environment.hideTableController, true);
    assert.equal(second.actual.length, 0, '切小屋姿势绝不能产生虚假实际记录');
    const play = await readPlay(dataDir, DAY);
    assert.equal(play?.done?.length ?? 0, 0);

    // 恢复跟随日程
    const back = await ui.invoke('today', 'cottageTempActivity', [{ followSchedule: true, revision: setTemp.revision }]);
    assert.equal(back.ok, true);
    const third = await ui.invoke('today', 'list', []);
    assert.equal(third.cottage.state.activity, 'reading');
    assert.equal(third.cottage.state.source, 'schedule');

    // 写方法不在 getMethods 里
    const todayPanelDecl = ui.panels.find((p) => p.id === 'today');
    assert.ok(todayPanelDecl.getMethods.includes('cottageAssets'));
    for (const writeMethod of ['cottageTempActivity', 'cottageSaveLayout', 'cottageUpdateMeta', 'cottageImport', 'cottageCustomArt']) {
      assert.ok(!todayPanelDecl.getMethods.includes(writeMethod), `${writeMethod} 不应开放 GET`);
    }

    // 独立清库只清小屋，不碰日程
    await ui.storage.find((s) => s.key === 'cottage').clear();
    assert.equal(existsSync(cottageRoomFile(dataDir)), false);
    assert.equal((await ui.invoke('today', 'list', [])).today.title, '悠闲周日');
  } finally {
    await world.stop();
  }

  // cottageEnabled=false：不读小屋目录，素材/写接口全部静默拒绝，日程与饮食照常运行
  const off = await makeWorld({ now: () => at('14:30'), cfg: { cottageEnabled: false } });
  try {
    await mkdir(join(off.dataDir, 'feast', 'cottage'), { recursive: true });
    await writeFile(cottageRoomFile(off.dataDir), '{broken-ignored-when-off', 'utf8');
    const data = await off.ui.invoke('today', 'list', []);
    assert.deepEqual(data.cottage, { enabled: false });
    assert.equal(data.storageIssues.some((i) => i.key === 'cottage'), false, '关闭小屋后不应读取或报告小屋存档');
    assert.equal((await off.ui.invoke('today', 'cottageAssets', [{}])).ok, false);
    assert.equal((await off.ui.invoke('today', 'cottageTempActivity', [{ activity: 'gaming' }])).ok, false);
  } finally {
    await off.world.stop();
  }
});

// R3-01：所有时钟固定，痕迹只由本次快照派生。
const traceInput = overrides => ({ nowMs: at('14:30'), tz: TZ, date: DAY, ...overrides });
const traces = overrides => deriveCottageTraces(traceInput(overrides));
const cups = overrides => traces(overrides).filter(item => item.kind === 'cup');
const homeDay = (slot = {}) => ({ date: DAY, items: [
  { start: '00:00', end: '24:00', activity: '自己的时间', location: '家', ...slot },
] });
const drink = (extra = {}) => ({ id: 'milk', name: '牛奶', at: at('14:00'), ...extra });
const toolHandlers = world => Object.fromEntries(world.tools().map(tool => [tool.name, tool.handler]));

// 对整个数据目录比较内容和写入时间，能发现同内容重写与新增旁路存档。
async function diskSnapshot(dir) {
  const result = {};
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result[entry.name] = await diskSnapshot(path);
    else {
      const info = await stat(path);
      result[entry.name] = { content: (await readFile(path)).toString('base64'), mtime: info.mtimeMs, ctime: info.ctimeMs };
    }
  }
  return result;
}

test('R3-01 纸条与留食二次防剧透，四处落点、收起、端桌去重与三盘上限', () => {
  const note = { id: 'n', at: at('14:00'), reveal: `${DAY} 14:30`, place: 'fridge', food: 'f', favorite: true };
  const food = { id: 'f', dish: 'cake', name: '蛋糕', at: note.at, reveal: note.reveal, place: 'shelf', revision: 'r', parts: 2 };
  const home = { notes: [note], foods: [food] };
  assert.deepEqual(traces({ nowMs: at('14:29'), home }), []);
  assert.deepEqual(traces({ nowMs: at('14:29'), home: null, pending: { leftItems: [{ id: food.dish, food }] } }), []);
  assert.deepEqual(traces({ home: { notes: [{ ...note, at: at('14:31') }], foods: [{ ...food, at: at('14:31') }] } }), []);
  const shown = traces({ home });
  assert.deepEqual(shown.map(x => [x.kind, x.furnitureId, x.slot]), [
    ['note', 'kitchenette', 'counter'], ['food', 'kitchen-wall-shelf', 'shelf'],
  ]);
  assert.deepEqual(shown[0].action, { type: 'open-note', id: 'n', foodId: 'f' });
  assert.deepEqual(shown[0].meta, { place: 'fridge', foodId: 'f', favorite: true, at: note.at });
  assert.deepEqual(shown[1].action, { type: 'open-food', id: 'f', revision: 'r' });
  assert.deepEqual(shown[1].meta, { id: 'f', dish: 'cake', name: '蛋糕', parts: 2, tasted: false, onTable: false, place: 'shelf', revision: 'r' });
  for (const [place, furnitureId, slot] of [['shelf', 'kitchen-wall-shelf', 'shelf'], ['table', 'coffee-table', 'table'], ['window', 'window', 'window']]) {
    const [trace] = traces({ home: { notes: [{ ...note, place }] } });
    assert.equal(trace.furnitureId, furnitureId);
    assert.equal(trace.slot, slot);
  }
  const pending = { leftItems: [{ id: 'cake', food: { id: 'f' } }, { id: 'other-id', food: { id: 'f' } },
    { id: 'soup', name: '汤', by: 'pet' }, { id: 'rice', name: '饭' }, { id: 'extra' }] };
  const moved = traces({ home: { notes: [{ ...note, folded: true }], foods: [{ ...food, onTable: true, tasted: true }] }, pending });
  assert.equal(moved.length, 3);
  assert.ok(moved.every(x => x.kind === 'plate' && x.furnitureId === 'coffee-table'));
  assert.deepEqual(moved.map(x => x.sourceId), ['f', 'soup', 'rice']);
  assert.equal(moved[0].id, shown[1].id, '搬到桌上仍是同一份留食');
  assert.deepEqual(moved[0].action, { type: 'open-table', foodId: 'f', revision: 'r' });
  assert.deepEqual(moved[1].meta, { dish: 'soup', name: '汤', by: 'pet' });
  assert.deepEqual(moved[1].action, { type: 'open-table', dish: 'soup' });
  assert.equal(traces({ home: { foods: Array.from({ length: 4 }, (_, n) => ({ ...food, id: `f${n}`, onTable: true })) }, pending }).length, 3);
  assert.deepEqual(traces({ home: { notes: [{ ...note, folded: true }], foods: [] }, pending: { leftItems: [] } }), []);
  assert.equal(traces({ language: 'en', home })[0].label, 'Note');
});

test('R3-01 旧档、空值、纯函数输入不变，计划、心愿、空桌邀请和试玩家具不造事实', () => {
  for (const value of [undefined, null, {}, { nowMs: null }, { nowMs: NaN }, { nowMs: at('14:30'), tz: 'invalid' }]) {
    assert.deepEqual(deriveCottageTraces(value), []);
  }
  assert.deepEqual(traces({ home: { notes: [null, {}], foods: [null, {}] }, eaten: [null, {}], play: { done: [null, {}] } }), []);
  assert.deepEqual(traces({ today: homeDay({ activity: '泡茶读书' }), home: { wish: { text: '想喝茶' } },
    together: { active: true }, mealIdea: { dishes: [drink()] }, cottageState: { source: 'temp', activity: 'reading', layout: defaultLayoutItems() } }), []);
  const input = traceInput({ home: { foods: [{ id: 'old', dish: 'cake', at: at('14:00'), place: 'fridge' }] },
    pending: { leftItems: [] }, eaten: [drink({ scene: 'home' })] });
  const before = structuredClone(input);
  const freeze = obj => { if (obj && typeof obj === 'object') { Object.values(obj).forEach(freeze); Object.freeze(obj); } };
  freeze(input);
  const first = deriveCottageTraces(input);
  assert.equal(first[0].meta.parts, undefined);
  assert.deepEqual(first, deriveCottageTraces(input));
  assert.deepEqual(input, before);
  for (const item of first) assert.deepEqual(Object.keys(item).sort(), ['id', 'kind', 'sourceType', 'sourceId', 'furnitureId', 'slot', 'label', 'action', 'meta'].sort());
});

test('R3-01 只有真实阅读 moment 生成书，结束、外出或只摆姿势不留书', () => {
  const moment = { at: at('14:00'), pose: 'reading', activity: '读书', fromDate: '2026-12-12', threadId: 'thread', thread: '接着读' };
  const [book] = traces({ moment });
  assert.equal(book.id, `book:${moment.at}`);
  assert.equal(book.sourceId, String(moment.at));
  assert.equal(book.sourceType, 'moment');
  assert.equal(book.furnitureId, 'bookshelf');
  assert.deepEqual(book.action, { type: 'open-journal' });
  assert.deepEqual(book.meta, { activity: '读书', resumed: true, threadId: 'thread', thread: '接着读' });
  assert.deepEqual(traces({ moment, cottageState: { away: true } }), []);
  for (const source of ['schedule', 'temp', 'interaction', 'table']) {
    assert.deepEqual(traces({ moment: null, cottageState: { activity: 'reading', source } }), []);
  }
  assert.deepEqual(traces({ moment: { ...moment, pose: 'sleeping' } }), []);
});

test('R3-01 在家饮品四种凭据、原时间淡出、单杯取最新、未来与跨日过滤', () => {
  assert.equal(COTTAGE_CUP_WINDOW_MS, 90 * 60_000);
  for (const evidence of [{ today: homeDay() }, { eaten: [drink({ scene: 'home' })] },
    { eaten: [drink({ food: 'fridge-food' })] }, { today: homeDay({ location: '', activity: '泡茶' }) },
    { today: homeDay({ location: '', scene: '客厅' }) }]) {
    assert.equal(cups({ eaten: [drink()], ...evidence }).length, 1);
  }
  const event = drink({ scene: 'home' });
  const initial = cups({ eaten: [event] })[0];
  for (const [minute, opacity] of [[0, 1], [59, 1], [60, 1], [61, 0.97], [75, 0.5], [89, 0.03]]) {
    const [cup] = cups({ eaten: [event], nowMs: event.at + minute * 60_000 });
    assert.equal(cup.meta.opacity, opacity);
    assert.equal(cup.meta.expiresAt, event.at + COTTAGE_CUP_WINDOW_MS);
    assert.equal(cup.id, initial.id);
    assert.equal(cup.sourceId, event.id);
  }
  assert.deepEqual(cups({ eaten: [event], nowMs: event.at + COTTAGE_CUP_WINDOW_MS }), []);
  assert.deepEqual(cups({ eaten: [event], nowMs: event.at - 1 }), []);
  assert.deepEqual(cups({ eaten: [drink({ at: at('23:50'), scene: 'home' })], nowMs: at('23:59') + 61_000, date: '2026-12-14' }), []);
  const play = { done: [{ at: at('14:20'), activity: '在家喝了杯茶' }, { at: at('14:25'), activity: '在家泡了杯咖啡' }] };
  const [latest] = cups({ eaten: [event], play });
  assert.equal(latest.sourceType, 'play');
  assert.equal(latest.sourceId, String(at('14:25')));
  assert.equal(latest.meta.at, at('14:25'));
  assert.equal(cups({ play: { done: [{ at: at('14:20'), activity: '喝了杯水' }] }, today: homeDay() }).length, 1);
  assert.equal(cups({ eaten: [drink({ id: 'custom', name: '特别调配', scene: 'home' })], dishesById: new Map([['custom', { category: '饮品' }]]) }).length, 1);
});

test('R3-01 杯子宁缺毋滥：外出一票否决、无来源、一口、非饮品和开始记录均不画', () => {
  for (const eaten of [[drink()], [drink({ bite: true, scene: 'home' })], [drink({ scene: 'out', food: 'f' })],
    [drink({ name: '炒饭', scene: 'home' })]]) assert.deepEqual(cups({ eaten }), []);
  assert.deepEqual(cups({ eaten: [drink({ name: '咖啡蛋糕', scene: 'home' })], dishesById: new Map([['milk', { category: '甜品' }]]) }), []);
  assert.deepEqual(cups({ eaten: [drink()], today: { ...homeDay(), date: '2026-12-12' } }), []);
  assert.deepEqual(cups({ eaten: [drink()], today: homeDay({ location: '', activity: '自己的时间' }) }), []);
  for (const place of ['咖啡馆', '咖啡店', '餐厅', '饭店', '商场', '公园', '街上', '外面']) {
    assert.deepEqual(cups({ eaten: [drink({ scene: 'home', food: 'f' })], today: homeDay({ location: place }) }), []);
  }
  for (const offset of [-30, 0, 30]) {
    assert.deepEqual(cups({ eaten: [drink({ scene: 'home' })], play: { done: [
      { at: at('14:00') + offset * 60_000, activity: '喝咖啡', note: '在咖啡馆坐着' },
    ] } }), []);
  }
  assert.equal(cups({ eaten: [drink({ scene: 'home' })], play: { done: [{ at: at('14:00'), activity: '离开咖啡馆，已经到家了' }] } }).length, 1);
  assert.equal(cups({ eaten: [drink({ scene: 'home' })], play: { done: [{ at: at('14:31'), activity: '在咖啡馆' }] } }).length, 1, '未来记录不参与否决');
  assert.equal(cups({ eaten: [drink({ scene: 'home' })], play: { done: [{ at: at('14:00'), activity: '咖啡馆', moment: {} }] } }).length, 1);
  for (const activity of ['喝了咖啡', '在咖啡馆喝了咖啡', '从咖啡馆回到家喝了咖啡', '在家看书']) {
    assert.deepEqual(cups({ play: { done: [{ at: at('14:00'), activity }] } }), []);
  }
  assert.deepEqual(cups({ play: { done: [{ at: at('14:00'), activity: '在家喝了茶', moment: {} }] } }), []);
  assert.deepEqual(cups({ play: { done: [{ at: at('14:00'), activity: '在家喝了茶' }] }, today: homeDay({ location: '餐厅' }) }), []);
  // 按事件时刻而非刷新时刻找日程：喝时在外，回来后也不能留下杯子。
  const today = { date: DAY, items: [
    { start: '13:00', end: '14:10', activity: '午饭', location: '咖啡馆' },
    { start: '14:10', end: '24:00', activity: '在家休息', location: '家' },
  ] };
  assert.deepEqual(cups({ today, eaten: [drink({ scene: 'home' })] }), []);
  assert.equal(cups({ today, eaten: [drink({ at: at('14:20') })] }).length, 1);
});

test('小屋不把回忆、设想、甜品或在外喝过的饮品画成家里的杯子', () => {
  const completed = (activity, note = '', today = homeDay()) => cups({
    today, play: { done: [{ at: at('14:00'), activity, note }] },
  });
  for (const [activity, note] of [
    ['在家整理书柜', '想起昨天在公司喝了杯咖啡。'],
    ['在公司喝了杯咖啡，回家后在客厅看书'],
    ['在家读书', '差点就以为自己喝了杯咖啡，其实没喝。'],
    ['在家看书', '明天要是喝了杯茶就好了'],
    ['在家泡了杯面'], ['在家喝了咖啡蛋糕'], ['在家倒了杯水，其实没有'],
  ]) assert.deepEqual(completed(activity, note), []);
  assert.deepEqual(completed('在家读书', '喝了杯茶', null), []);
  assert.deepEqual(completed('喝了杯茶，回到家里', '', null), []);
  assert.deepEqual(cups({ eaten: [drink({ name: '红茶饼干', scene: 'home' })] }), []);
  assert.equal(completed('在家倒了杯水').length, 1);
  assert.equal(completed('翻书', '在客厅泡了一杯热茶。', null).length, 1);
});

test('R3-01 外出优先，回家恢复临时动作、同桌、真实活动与饭后打盹', () => {
  const item = { start: '14:00', end: '16:00', activity: '吃午饭', scene: '咖啡店', location: '街区', category: 'meal' };
  const tempActivity = { activity: 'gaming', expiresAt: at('16:00'), scheduleKey: scheduleSegmentKey(DAY, item) };
  const interaction = { active: true, activity: 'cards' };
  const together = { active: true };
  const moment = { pose: 'reading', activity: '读书', at: at('14:00') };
  const base = { today: { date: DAY, items: [item] }, date: DAY, nowMs: at('14:30'), tz: TZ };
  for (const active of [{ tempActivity }, { interaction }, { together }, { moment }, { tempActivity, interaction, together, moment }]) {
    const state = resolveCottageState({ ...base, ...active });
    assert.equal(state.away, true);
    assert.equal(state.source, 'schedule');
    assert.equal(state.activity, 'idle');
    assert.equal(state.awayActivity, item.activity);
    assert.equal(state.awayPlace, item.scene);
    assert.equal(state.tempRemainingMin, null);
    assert.equal(state.environment.consoleOn, false);
  }
  assert.equal(resolveCottageState({ ...base, tempActivity }).tempExpired, false);
  for (const invalid of [{ ...tempActivity, expiresAt: at('14:00') }, { ...tempActivity, scheduleKey: 'yesterday' }]) {
    assert.equal(resolveCottageState({ ...base, tempActivity: invalid }).tempExpired, true);
  }
  const home = { ...base, today: homeDay(), tempActivity: { ...tempActivity, scheduleKey: '' } };
  assert.equal(resolveCottageState({ ...home, interaction, together, moment }).source, 'temp');
  assert.equal(resolveCottageState({ ...home, tempActivity: null, interaction, moment }).source, 'moment');
  assert.equal(resolveCottageState({ ...home, together, moment }).source, 'temp');
  assert.equal(resolveCottageState({ ...home, tempActivity: null, together, moment }).source, 'table');
  assert.equal(resolveCottageState({ ...home, tempActivity: null, moment }).source, 'moment');
  const nap = resolveCottageState({ ...home, tempActivity: null, moment: { pose: 'sleeping', activity: '饭后打个盹' } });
  assert.equal(nap.away, false);
  assert.equal(nap.activity, 'sleeping');
});

test('R3-01 RPC 定时惊喜与时区同步、重启、分食搬桌、吃完收起、刷新绝不写盘', async () => {
  let now = at('14:00');
  let env = await makeWorld({ now: () => now });
  try {
    let tools = toolHandlers(env.world);
    const keep = await tools.feast_together({ action: 'keep', dish: '黑森林蛋糕', half: true,
      note: '留了半块，回来一起尝。', when: `${DAY} 14:20` });
    assert.ok(!keep.failed, keep.text);
    const read = () => env.ui.invoke('today', 'list', []);
    const hiddenDisk = await diskSnapshot(env.dataDir);
    for (let i = 0; i < 3; i++) {
      const data = await read();
      assert.deepEqual(data.cottage.traces, []);
      assert.deepEqual(data.home.foods, []);
      assert.deepEqual(data.home.notes, []);
      assert.doesNotMatch(JSON.stringify(data.cottage), /黑森林|留了半块/);
    }
    assert.deepEqual(await diskSnapshot(env.dataDir), hiddenDisk);
    now = at('14:20');
    const revealed = await read();
    assert.deepEqual(revealed.cottage.traces.map(x => x.kind), ['note', 'food']);
    env.world.timezone = 'UTC';
    assert.deepEqual((await read()).cottage.traces, []);
    assert.deepEqual((await read()).home.foods, []);
    env.world.timezone = TZ;
    assert.deepEqual((await read()).cottage.traces, revealed.cottage.traces);
    const dir = env.dataDir;
    await env.world.stop();
    env = await makeWorld({ dataDir: dir, now: () => now });
    tools = toolHandlers(env.world);
    assert.deepEqual((await read()).cottage.traces, revealed.cottage.traces);
    const food = revealed.home.foods[0];
    const note = revealed.home.notes[0];
    assert.ok((await env.ui.invoke('today', 'home', [{ action: 'share', id: food.id, revision: food.revision }])).ok);
    const shared = await read();
    assert.equal(shared.pending.leftItems[0].food.id, food.id);
    assert.equal(shared.cottage.traces.filter(x => x.kind === 'plate').length, 1);
    assert.equal(shared.cottage.traces.some(x => x.kind === 'food'), false);
    assert.equal(shared.cottage.traces.find(x => x.kind === 'plate').furnitureId, 'coffee-table');
    env.world.timezone = 'UTC';
    assert.deepEqual((await read()).cottage.traces, [], '移到桌上也不能绕过时区下的揭晓过滤');
    env.world.timezone = TZ;
    const stableDisk = await diskSnapshot(dir);
    for (let i = 0; i < 4; i++) assert.deepEqual((await read()).cottage.traces, shared.cottage.traces);
    assert.deepEqual(await diskSnapshot(dir), stableDisk);
    assert.equal(existsSync(cottageRoomFile(dir)), false, '痕迹不新建 room.json');
    await env.world.stop();
    env = await makeWorld({ dataDir: dir, now: () => now });
    tools = toolHandlers(env.world);
    assert.deepEqual((await read()).cottage.traces, shared.cottage.traces);
    assert.ok(!(await tools.feast_eat({ dish: 'black-forest-cake' })).failed);
    assert.ok((await env.ui.invoke('today', 'home', [{ action: 'favorite', id: note.id, value: true }])).ok);
    assert.ok((await env.ui.invoke('today', 'home', [{ action: 'fold', id: note.id, value: true }])).ok);
    assert.deepEqual((await read()).cottage.traces, []);
    assert.equal((await read()).home.notes[0].favorite, true);
    now += 86_400_000;
    const next = await read();
    assert.equal(next.date, '2026-12-14');
    assert.deepEqual(next.cottage.traces, []);
    assert.equal(next.home.notes[0].folded, true);
  } finally { await env.world.stop(); }
});

test('R3-01 RPC 阅读开始与进展退出、临时姿势不造书，饮用清记录后杯子同步退出', async () => {
  let now = at('14:00');
  const { world, dataDir, ui } = await makeWorld({ now: () => now });
  const tools = toolHandlers(world);
  const read = () => ui.invoke('today', 'list', []);
  try {
    const plan = await tools.feast_life_plan({ date: 'today', items: [
      { start: '00:00', end: '08:00', activity: '睡觉', location: '家', category: 'sleep' },
      { start: '08:00', end: '24:00', activity: '自己的时间', location: '家', category: 'personal' },
    ] });
    assert.ok(!plan.failed, plan.text);
    assert.deepEqual((await read()).cottage.traces, []);
    const start = await tools.feast_life_start({ activity: '读书' });
    assert.ok(!start.failed, start.text);
    const reading = await read();
    assert.equal(reading.cottage.traces[0].kind, 'book');
    assert.equal(reading.cottage.traces[0].sourceId, String(reading.moment.at));
    now += 1000;
    assert.ok(!(await tools.feast_life_play({ activity: '读到第三章', note: '留待下次继续' })).failed);
    assert.equal((await read()).moment, null);
    assert.deepEqual((await read()).cottage.traces, []);
    assert.ok((await ui.invoke('today', 'cottageTempActivity', [{ activity: 'reading' }])).ok);
    assert.equal((await read()).cottage.state.source, 'temp');
    assert.deepEqual((await read()).cottage.traces, []);
    assert.ok((await ui.invoke('today', 'cottageTempActivity', [{ followSchedule: true }])).ok);
    const beverage = (await ui.invoke('menu', 'list', [{ category: '饮品', limit: 1 }])).items[0];
    assert.equal(beverage.category, '饮品');
    assert.ok(!(await tools.feast_eat({ dish: beverage.id })).failed);
    const drank = await read();
    assert.equal(drank.cottage.traces.find(x => x.kind === 'cup')?.sourceType, 'eaten', JSON.stringify({ today: drank.today, eaten: drank.eatenToday, traces: drank.cottage.traces }));
    await ui.storage.find(x => x.key === 'state').clear();
    assert.deepEqual((await read()).cottage.traces, []);
    now += 1000;
    assert.ok(!(await tools.feast_life_play({ activity: '在家喝了杯茶' })).failed);
    const original = (await read()).cottage.traces.find(x => x.kind === 'cup');
    assert.equal(original?.sourceType, 'play');
    const before = await diskSnapshot(dataDir);
    now += 75 * 60_000;
    for (let i = 0; i < 3; i++) {
      const cup = (await read()).cottage.traces.find(x => x.kind === 'cup');
      assert.equal(cup.meta.opacity, 0.5);
      assert.equal(cup.meta.expiresAt, original.meta.expiresAt);
    }
    assert.deepEqual(await diskSnapshot(dataDir), before);
    now += 15 * 60_000;
    assert.deepEqual((await read()).cottage.traces, [], '90 分钟到点退出，刷新不延长');
    now += 1000;
    assert.ok(!(await tools.feast_life_play({ activity: '在家倒了杯水' })).failed);
    assert.equal((await read()).cottage.traces.find(x => x.kind === 'cup')?.sourceType, 'play');
    await ui.storage.find(x => x.key === 'feast-life').clear();
    assert.deepEqual((await read()).cottage.traces, []);
  } finally { await world.stop(); }
});

test('R3-01 RPC 外出拒收临时动作且不写盘，允许恢复日程，回家后可切换', async () => {
  let now = at('14:30');
  const { world, dataDir, ui } = await makeWorld({ now: () => now });
  try {
    await writeDay(dataDir, { ...homeDay(), items: [
      { start: '00:00', end: '14:00', activity: '在家休息', location: '家' },
      { start: '14:00', end: '16:00', activity: '吃午饭', scene: '咖啡馆', location: '街区', category: 'meal' },
      { start: '16:00', end: '24:00', activity: '在家休息', location: '家' },
    ], mealSlots: [], source: 'manual', generatedAt: now });
    const before = await diskSnapshot(dataDir);
    assert.deepEqual(await ui.invoke('today', 'cottageTempActivity', [{ activity: 'reading' }]),
      { ok: false, code: 'AWAY_SCHEDULE', message: '她这会儿安排了外出，暂时不能在屋里切换动作。' });
    assert.deepEqual(await diskSnapshot(dataDir), before);
    assert.equal(existsSync(cottageRoomFile(dataDir)), false);
    const tool = toolHandlers(world);
    const beverage = (await ui.invoke('menu', 'list', [{ category: '饮品', limit: 1 }])).items[0];
    assert.equal(beverage.category, '饮品');
    assert.ok(!(await tool.feast_eat({ dish: beverage.id })).failed);
    const away = await ui.invoke('today', 'list', []);
    assert.equal(away.cottage.state.away, true);
    assert.deepEqual(away.cottage.traces, []);
    assert.ok((await ui.invoke('today', 'cottageTempActivity', [{ followSchedule: true }])).ok);
    now = at('16:00');
    assert.ok((await ui.invoke('today', 'cottageTempActivity', [{ activity: 'sleeping' }])).ok);
    const home = await ui.invoke('today', 'list', []);
    assert.equal(home.cottage.state.away, false);
    assert.equal(home.cottage.state.source, 'temp');
    assert.equal(home.cottage.state.activity, 'sleeping');
    assert.deepEqual(home.cottage.traces, []);
  } finally { await world.stop(); }
});

test('R3-01 RPC 读取中跨过揭晓与餐桌 TTL 边界仍统一用入口时刻', async () => {
  let now = at('14:00');
  let crossing = false;
  let calls = 0;
  const { world, ui, dataDir } = await makeWorld({
    now: () => crossing ? (++calls === 1 ? at('14:19') + 59_000 : at('14:21')) : now,
    cfg: { ownerFeedTTL: 1 },
  });
  const read = () => ui.invoke('today', 'list', []);
  try {
    const tools = toolHandlers(world);
    assert.ok(!(await tools.feast_together({ action: 'note', note: '到点才能看到', when: `${DAY} 14:20` })).failed);
    assert.ok((await ui.invoke('today', 'home', [{ action: 'keep', dish: 'black-forest-cake' }])).ok);
    const food = (await read()).home.foods[0];
    now = at('14:19');
    assert.ok((await ui.invoke('today', 'home', [{ action: 'bring', id: food.id, revision: food.revision }])).ok);
    const disk = await diskSnapshot(dataDir);
    crossing = true;
    const view = await read();
    crossing = false;
    assert.equal(view.nowHm, '14:19');
    assert.equal(view.pending.leftItems[0].food.id, food.id);
    assert.equal(view.home.foods[0].onTable, true);
    assert.deepEqual(view.home.notes, []);
    assert.deepEqual(view.cottage.traces.map(x => x.kind), ['plate']);
    assert.deepEqual(await diskSnapshot(dataDir), disk);
    now = at('14:21');
    const later = await read();
    assert.equal(later.pending, null);
    assert.equal(later.home.foods[0].onTable, false);
    assert.deepEqual(later.cottage.traces.map(x => x.kind), ['note', 'food']);
    assert.deepEqual(await diskSnapshot(dataDir), disk);
  } finally { await world.stop(); }
});

await report();
