/**
 * 「鱼的家」2.5D 分层海边小屋后端测试：
 *   1. 目录与 16 件默认家具校验（含父子联动元数据与试玩 JSON 拒收）
 *   2. 统一房间活动解析优先级（interaction > temp > schedule > default）与自动恢复
 *   3. 外出识别（含 wfh 居家办公不误判外出）与计划/展示/真实经历隔离
 *   4. 生活节律（饱满/平稳/有点累/犯困）与饮食喜欢反馈联动
 *   5. 四时段光照 + 晴/雨/雪/阴窗外天气 + 灯光/电视光效映射
 *   6. 独立存档、乐观锁、损坏保护、独立清库、备份导出与旧版大冒险房间导入
 *   7. cottageEnabled=false 模块隔离（不读磁盘、不加载素材、原有功能零影响）
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import {
  COTTAGE_ACTIVITIES,
  COTTAGE_EXPORT_FORMAT,
  COTTAGE_SCHEMA,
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

test('活动优先级与临时活动自动恢复：interaction > temp > schedule > default，换时段和超时自动失效', () => {
  const seg1 = { start: '14:00', end: '16:00', activity: '在家读书', location: '家' };
  const seg2 = { start: '16:00', end: '18:00', activity: '在家看剧', location: '家' };
  const today = { date: DAY, dayType: { id: 'restday' }, items: [seg1, seg2] };
  const seg1Key = scheduleSegmentKey(DAY, seg1);
  const temp = { activity: 'gaming', setAt: at('14:30'), expiresAt: at('15:15'), scheduleKey: seg1Key };

  // 优先级 1：主动陪伴互动覆盖临时活动与日程
  const p1 = resolveCottageState({
    today, date: DAY, nowItem: seg1, nowMs: at('14:40'), tz: TZ,
    tempActivity: temp, interaction: { active: true, activity: 'cards' },
  });
  assert.equal(p1.source, 'interaction');
  assert.equal(p1.activity, 'cards');

  // 优先级 2：有效临时活动（在 TTL 内且同一日程段）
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

await report();
