/**
 * World 的测试：挂载、六个工具、饭点事件、主人端菜、面板数据面、清库。
 *
 * 宿主是假的：只实现 log 和 pushEvent，把事件收进一个数组。
 * 定时器也是假的：把回调抓出来手动触发，不真的等 30 秒。
 */
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tempDir, test, report } from './harness.mjs';
import { FeastWorld, FEAST_TOOL_DECLS } from '../src/world.js';
import { feastDefinition } from '../src/definition.js';
import { loadDishes, topTasteTags } from '../src/dishes.js';
import { DEFAULTS } from '../src/config.js';
import * as config from '../src/config.js';
import { newState, normalizeState, WISHLIST_LIMIT } from '../src/state.js';
import { panelsRpcMethods } from '../src/world/panels-rpc.js';
import { toolsFoodMethods } from '../src/world/tools-food.js';
import { eventsMethods } from '../src/world/events.js';
import { runtimeMethods } from '../src/world/runtime.js';
import { foodToolFailure } from '../src/world/tool-errors.js';
import { dishInsightTags, foodContext } from '../src/insights.js';
import { PRESETS, comboSize, tableLine, tableTaste } from '../src/combos.js';

const lib = await loadDishes();

test('轻量主导风味标签只取阈值以上最高两项', () => {
  assert.deepEqual(topTasteTags({ 辣: 44, 麻: 45, 咸: 60, 鲜: 90, 甜: 45 }), ['鲜', '咸']);
  assert.deepEqual(topTasteTags({ 辣: 45, 麻: 45 }, 1), ['辣']);
  assert.deepEqual(topTasteTags({ 辣: 44, 麻: 0 }), []);
});

const HERE = dirname(fileURLToPath(import.meta.url));
const TMP_ROOT = join(HERE, '.tmp');
const TZ = 'Asia/Shanghai';
const NOON = Date.parse('2026-11-05T12:05:00+08:00');
const MEAL_TIME = Date.parse('2026-11-05T11:35:00+08:00');

async function makeWorld({ now = () => NOON, cfg = {}, dataDir: reuse = null, pushEvent = null } = {}) {
  // 给 dataDir 就复用（模拟"重启后读到同一个目录"）；不给就新开一个。
  const dataDir = reuse ?? await tempDir('w-', TMP_ROOT);
  const events = [];
  const ticks = [];
  const timeouts = [];
  const host = {
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(e, opts) {
      if (pushEvent) return pushEvent(e, opts, events);
      events.push({ ...e, opts });
      return { ...e, cursor: events.length, origin: e.origin ?? 'external' };
    },
  };
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, ...cfg },
    dataDir,
    timezone: TZ,
    now,
    random: () => 0.5,
    timers: {
      setInterval: (fn) => { ticks.push(fn); return ticks.length; },
      clearInterval() {},
      setTimeout: (fn) => { timeouts.push(fn); return timeouts.length; },
    },
  });
  await world.start(host);
  const tools = Object.fromEntries(world.tools().map((t) => [t.name, t.handler]));
  /** 触发定时器那一拍，然后借一次工具调用把串行队列排空。
*/
  const runTick = async () => {
    for (const fn of ticks) await fn();
    await tools.feast_history({});
  };
  return { world, host, events, tools, dataDir, runTick };
}

test('挂载：菜品库读进来了，工具都在（清单从声明算，不写死数量）', async () => {
  const { world, tools } = await makeWorld();
  const declared = FEAST_TOOL_DECLS.map((d) => d.name).sort();
  assert.deepEqual(Object.keys(tools).sort(), declared,
    '实际注册的工具和声明对不上');
  // 0.6.0 起有 8 个（新增 feast_combos / feast_combo）。
  for (const must of ['feast_eat', 'feast_menu', 'feast_combos', 'feast_combo']) {
    assert.ok(tools[must], `少了 ${must}`);
  }
  const eat = FEAST_TOOL_DECLS.find((decl) => decl.name === 'feast_eat').parameters;
  assert.deepEqual(eat.properties.dishes, {
    type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 12, description: '一次吃多道（与dish互斥）',
  });
  const combo = FEAST_TOOL_DECLS.find((decl) => decl.name === 'feast_combo').parameters;
  assert.equal(combo.properties.eat.type, 'boolean');
  assert.ok(!combo.required?.includes('eat'));
  const menu = await tools.feast_menu({});
  assert.ok(menu.text.includes(`库里共 ${lib.dishes.length} 道`), menu.text.slice(0, 80));
  assert.ok(menu.text.includes('川菜'));
  await world.stop();
});

test('feast_menu：筛选说得出找到了几道，说不通时不当真', async () => {
  const { world, tools } = await makeWorld();
  const chuan = await tools.feast_menu({ cuisine: '川菜' });
  // 别写死数字：菜会一直加，跟库里实际数对上就行。
  const chuanCount = lib.dishes.filter((d) => d.cuisine === '川菜').length;
  assert.ok(chuan.text.includes(`找到 ${chuanCount} 道`), chuan.text.slice(0, 140));
  assert.ok(chuan.text.includes('麻婆豆腐'));
  const none = await tools.feast_menu({ cuisine: '不存在的菜系' });
  assert.ok(none.text.includes('没有符合这个条件'), none.text);
  await world.stop();
});

test('feast_menu：无筛选展示两套完整套餐与有菜类别的单点，保持只读', async () => {
  for (const terse of [false, true]) {
    const { world, tools, events } = await makeWorld({ cfg: { feastTerseReceipts: terse } });
    try {
      await tools.feast_reaction({ action: 'dislike', dish: '麻婆豆腐' });
      const before = await readFile(world.stateFile(), 'utf8');
      const result = await tools.feast_menu({ quick: 'all' });
      const [sets, singles] = result.text.split('【单点推荐】');
      assert.match(sets, /【今日推荐套餐】/);
      const comboLines = sets.split('\n').filter((line) => line.startsWith('- '));
      assert.equal(comboLines.length, 2);
      const comboNames = comboLines.map((line) => line.slice(2).split('：')[0]);
      assert.equal(new Set(comboNames).size, 2);
      for (const line of comboLines) {
        const [name, names] = line.slice(2).split('：');
        const combo = PRESETS.find((combo) => combo.name === name);
        assert.ok(combo);
        assert.equal(names.split('、').length, comboSize(combo), line);
        for (const dishName of names.split('、')) assert.ok(lib.dishes.some((dish) => dish.name === dishName), dishName);
      }
      for (const category of new Set(lib.dishes.map((dish) => dish.category))) {
        assert.ok(singles.includes(`〔${category}〕`), category);
        const group = singles.split(`〔${category}〕\n`)[1].split(/\n〔|\n[^\s-]/)[0];
        const names = group.split('\n').filter((line) => line.startsWith('- ')).map((line) => line.slice(2).split(/[（｜]/)[0]);
        assert.ok(names.length >= 1 && names.length <= 3, group);
        for (const name of names) assert.ok(lib.dishes.some((dish) => dish.name === name && dish.category === category), name);
      }
      assert.doesNotMatch(result.text, /麻婆豆腐/);
      assert.match(result.text, /eat: true/);
      assert.match(result.text, /dishes/);
      assert.equal(await readFile(world.stateFile(), 'utf8'), before);
      assert.equal(events.length, 0);
      const filtered = await tools.feast_menu({ category: '汤羹' });
      const recommended = await tools.feast_menu({ recommend: true });
      assert.doesNotMatch(filtered.text, /【今日推荐套餐】/);
      assert.doesNotMatch(recommended.text, /【今日推荐套餐】/);
    } finally { await world.stop(); }
  }
});

test('feast_eat：给出这一口，并且真的记进账里', async () => {
  const { world, tools } = await makeWorld();
  const r = await tools.feast_eat({ dish: '麻婆豆腐' });
  assert.ok(!r.failed);
  assert.ok(r.text.includes('麻婆豆腐'));
  assert.ok(r.text.includes('口感：'));
  assert.ok(r.text.includes('feast_reaction'), '该提醒她记一次');

  const h = await tools.feast_history({});
  assert.ok(h.text.includes('吃过 1 回'));
  assert.ok(h.text.includes('今天：'));
  await world.stop();
});

test('feast_eat：同一道菜第二次吃，说的不一样', async () => {
  const { world, tools } = await makeWorld();
  const a = await tools.feast_eat({ dish: 'mapo-tofu' });
  const b = await tools.feast_eat({ dish: 'mapo-tofu' });
  assert.notEqual(a.text, b.text);
  const h = await tools.feast_history({});
  assert.ok(h.text.includes('麻婆豆腐×2'));
  await world.stop();
});

test('feast_eat：点名的菜不在库里时给候选，不硬凑', async () => {
  const { world, tools } = await makeWorld();
  const r = await tools.feast_eat({ dish: '佛跳墙炒饭' });
  assert.equal(r.failed, true);
  assert.ok(r.text.includes('没找到'));
  const h = await tools.feast_history({});
  assert.ok(h.text.includes('吃过 0 回'), '失败的那次不该记进去');
  await world.stop();
});

test('feast_eat：多道按输入顺序同刻记账，单元素不标桌名且重启可读', async () => {
  const { world, tools, dataDir, events } = await makeWorld();
  try {
    const result = await tools.feast_eat({ dishes: ['麻婆豆腐', 'dongpo-pork'] });
    assert.ok(!result.failed, result.text);
    assert.match(result.text, /1\. 麻婆豆腐[\s\S]*2\. 东坡肉/);
    assert.match(result.text, /feast_reaction/);
    assert.ok(result.text.includes(tableLine(tableTaste(['mapo-tofu', 'dongpo-pork'].map((id) => lib.byId.get(id))))));
    const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    assert.deepEqual(state.eaten.map(({ id, at, table, by }) => ({ id, at, table, by })), [
      { id: 'mapo-tofu', at: NOON, table: '自选一桌', by: 'self' },
      { id: 'dongpo-pork', at: NOON, table: '自选一桌', by: 'self' },
    ]);
    assert.equal(state.counts['mapo-tofu'], 1);
    assert.equal(state.counts['dongpo-pork'], 1);
    assert.equal(state.served, null);
    const single = await tools.feast_eat({ dishes: ['mapo-tofu'] });
    assert.ok(!single.failed, single.text);
    const afterSingle = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    assert.equal(Object.hasOwn(afterSingle.eaten.at(-1), 'table'), false);
    const reaction = await tools.feast_reaction({ action: 'like', note: '这一口很香' });
    assert.ok(!reaction.failed, reaction.text);
    assert.equal(JSON.parse(await readFile(world.stateFile(), 'utf8')).reactions.at(-1).id, 'mapo-tofu');
    assert.equal(events.length, 0);
    const restarted = await makeWorld({ dataDir });
    try { assert.ok((await restarted.tools.feast_history({})).text.includes('吃过 3 回')); }
    finally { await restarted.world.stop(); }
  } finally { await world.stop(); }
});

test('feast_eat：dishes 支持十二道上限，保存失败时整单不进入内存或磁盘', async () => {
  const { world, tools } = await makeWorld();
  try {
    const dishes = lib.dishes.slice(0, 12).map((dish) => dish.id);
    assert.ok(!(await tools.feast_eat({ dishes })).failed);
    const disk = await readFile(world.stateFile(), 'utf8');
    assert.equal(JSON.parse(disk).eaten.length, dishes.length);
    const backup = `${world.stateFile()}.bak`;
    await rm(backup, { force: true });
    await mkdir(backup);
    const result = await tools.feast_eat({ dishes: ['麻婆豆腐', '东坡肉'] });
    assert.equal(result.failed, true);
    assert.match(result.text, /当前最新状态/);
    assert.ok((await tools.feast_history({})).text.includes('吃过 12 回'));
    assert.equal(await readFile(world.stateFile(), 'utf8'), disk);
    await rmdir(backup);
  } finally { await world.stop(); }
});

test('整桌直吃：套餐和多道单点都只提交一次完整状态', async () => {
  for (const [method, args, expectedTable] of [
    ['eatTool', { dishes: ['麻婆豆腐', 'dongpo-pork'] }, '自选一桌'],
    ['comboTool', { combo: '四菜一汤', eat: true }, '四菜一汤'],
  ]) {
    const saved = [];
    const runtime = Object.assign({}, toolsFoodMethods, runtimeMethods, {
      state: newState('2026-11-05'), stateLoaded: true, lib, cfg: { ...DEFAULTS, dislikeChance: 0 }, timezone: TZ,
      now: () => NOON, random: () => 0.5,
      stateDraft() { return structuredClone(this.state); },
      async save(state) { saved.push(structuredClone(state)); this.state = state; },
      allCombos: async () => PRESETS,
      feedCombo() { throw new Error('不应摆待吃桌'); },
    });
    const result = await runtime[method](args);
    assert.ok(!result.failed, result.text);
    assert.equal(saved.length, 1);
    assert.ok(saved[0].eaten.length >= 2);
    assert.ok(saved[0].eaten.every((entry) => entry.at === NOON && entry.table === expectedTable));
    assert.equal(saved[0].served, null);
  }
});

test('feast_taste：只看不吃，不记进账', async () => {
  const { world, tools } = await makeWorld();
  const r = await tools.feast_taste({ dish: 'tonkotsu-ramen' });
  assert.ok(r.text.includes('味道：'));
  const h = await tools.feast_history({});
  assert.ok(h.text.includes('吃过 0 回'));
  await world.stop();
});

test('feast_reaction：记一句，进画像', async () => {
  const { world, tools } = await makeWorld();
  await tools.feast_eat({ dish: '麻婆豆腐' });
  const r = await tools.feast_reaction({ action: 'like', note: '麻得正好，豆腐有点碎' });
  assert.ok(r.text.includes('合口味'));
  const bad = await tools.feast_reaction({ action: '很好吃' });
  assert.equal(bad.failed, true);
  const h = await tools.feast_history({});
  assert.ok(h.text.includes('麻得正好'));
  assert.ok(h.text.includes('口味画像'));
  await world.stop();
});

test('饭点：到点推一条 internal 事件，催一次之后放掉', async () => {
  const { world, events, runTick } = await makeWorld({ now: () => MEAL_TIME });
  await runTick();
  assert.equal(events.filter((e) => e.type === 'feast.meal').length, 1);
  const ev = events.find((e) => e.type === 'feast.meal');
  assert.equal(ev.origin, 'internal');
  assert.equal(ev.senderKey, 'feast-meal');
  assert.ok(ev.text.includes('11:30'));
  assert.ok(ev.text.includes('feast_eat'));
  assert.ok(ev.text.includes('feast_combos'));
  assert.ok(ev.text.includes('feast_combo'));
  assert.ok(ev.text.includes('dishes'));
  assert.match(ev.text, /【推荐套餐】\n- .+：.+\n【单点推荐】/);
  const singles = ev.text.split('【单点推荐】')[1].split('\n').filter((line) => line.startsWith('- '));
  assert.ok(singles.length >= 3 && singles.length <= 4);
  assert.match(ev.text, /eat: true/);
  assert.ok(ev.text.includes('feast_skip'));
  await world.stop();

  // 时钟自己走：41 分钟后催一次，再 41 分钟放掉。
  const clock = { t: MEAL_TIME };
  const { world: w2, events: e2, runTick: tick2 } = await makeWorld({ now: () => clock.t, cfg: { mealMaxRetries: 1 } });
  // 只数饭点事件：别的线（她的一天）也会往 events 里推东西，
  // 用 e2[n] 按下标取会拿到别人的事件——这条测试就变成碰运气。
  const meals = () => e2.filter((e) => e.type === 'feast.meal');
  await tick2();                                   // 11:35 → 叫一次
  assert.equal(meals().length, 1);
  clock.t += 41 * 60_000;                          // 12:16
  await tick2();                                   // 催一次
  assert.equal(meals().length, 2);
  assert.ok(meals()[1].text.includes('再问一句'));
  clock.t += 41 * 60_000;                          // 12:57
  await tick2();                                   // 放掉，不再叫
  assert.equal(meals().length, 2);
  await w2.stop();
});

const dinnerAt = (hm) => Date.parse(`2026-11-05T${hm}:00+08:00`);
const dinnerConfig = { lifeEnabled: false, mealSlots: '18:40,20:00', mealGraceMin: 20, mealMaxRetries: 1, mealRetryMin: 40 };

test('饭点：发送当下已持久化，18:40 送达即中断也不会在 18:45 重启补发', async () => {
  let atDelivery;
  const setup = await makeWorld({ now: () => dinnerAt('18:40'), cfg: dinnerConfig,
    pushEvent: async (event) => {
      if (event.type === 'feast.meal') {
        atDelivery = await readFile(setup.world.stateFile(), 'utf8').catch(() => '');
      }
      return event;
    } });
  await setup.runTick();
  await setup.world.stop();
  assert.ok(atDelivery);
  assert.equal(JSON.parse(atDelivery).fired['18:40'], dinnerAt('18:40'));
  await writeFile(setup.world.stateFile(), atDelivery);
  const clock = { now: dinnerAt('18:45') };
  const resumed = await makeWorld({ now: () => clock.now, cfg: dinnerConfig, dataDir: setup.dataDir });
  try {
    await resumed.runTick();
    assert.equal(resumed.events.length, 0);
    clock.now = dinnerAt('19:20');
    await resumed.runTick();
    assert.equal(resumed.events.length, 1);
    assert.equal(resumed.events[0].meta.retry, true);
    clock.now = dinnerAt('20:00');
    await resumed.runTick();
    assert.equal(resumed.events.at(-1).meta.slot, '20:00');
  } finally { await resumed.world.stop(); }
});

test('饭点：拒绝后撤回占位可重试，漏掉的 18:40 只在 18:45 补一次并写清两个时间', async () => {
  for (const failure of [false, { ok: false }, 'throw']) {
    let attempts = 0;
    const setup = await makeWorld({ now: () => dinnerAt('18:45'), cfg: dinnerConfig,
      pushEvent: async (event, options, events) => {
        attempts += 1;
        if (attempts === 1) {
          if (failure === 'throw') throw new Error('host offline');
          return failure;
        }
        events.push(event);
        return event;
      } });
    try {
      await setup.runTick();
      const restored = JSON.parse(await readFile(setup.world.stateFile(), 'utf8'));
      assert.deepEqual(restored.fired, {});
      assert.equal(restored.pending, null);
      await setup.runTick();
      await setup.runTick();
      assert.equal(setup.events.length, 1);
      assert.match(setup.events[0].text.split('\n')[0], /18:40/);
      assert.match(setup.events[0].text.split('\n')[0], /18:45/);
      assert.equal(setup.events[0].meta.catchup, true);
    } finally { await setup.world.stop(); }
  }
});

test('饭点：在档位后已经吃过正餐就不补发，尝一口不算，下一顿仍能提醒', async () => {
  for (const bite of [false, true]) {
    const setup = await makeWorld({ now: () => dinnerAt('18:45'), cfg: dinnerConfig });
    await setup.world.stop();
    const saved = JSON.parse(await readFile(setup.world.stateFile(), 'utf8'));
    saved.eaten.push({ id: 'rice', name: '米饭', by: 'self', bite, at: dinnerAt('18:41') });
    await writeFile(setup.world.stateFile(), JSON.stringify(saved));
    let now = dinnerAt('18:45');
    const resumed = await makeWorld({ now: () => now, dataDir: setup.dataDir, cfg: dinnerConfig });
    try {
      await resumed.runTick();
      assert.equal(resumed.events.length, bite ? 1 : 0);
      if (!bite) {
        now = dinnerAt('20:00');
        await resumed.runTick();
        assert.equal(resumed.events.at(-1).meta.slot, '20:00');
      }
    } finally { await resumed.world.stop(); }
  }
});

test('饭点：低 menuSize 仍给三道多样单点，遵从天气池、明确讨厌和避重', async () => {
  const { world, tools, events } = await makeWorld({ cfg: { menuSize: 1, avoidRepeat: true } });
  try {
    await tools.feast_eat({ dish: '麻婆豆腐' });
    await tools.feast_reaction({ action: 'dislike', dish: '东坡肉' });
    const pool = ['凉菜', '汤羹', '主食'].map((category) => lib.dishes.find((dish) => dish.category === category));
    const before = await readFile(world.stateFile(), 'utf8');
    const state = JSON.parse(before);
    const runtime = Object.assign({}, toolsFoodMethods, runtimeMethods, eventsMethods, {
      lib, state, cfg: world.cfg, timezone: TZ, now: () => NOON, random: () => 0.5,
      host: { async pushEvent(event) { events.push(event); } },
      allCombos: async () => PRESETS,
      foodContext: () => foodContext(state, lib.byId, { nowMs: NOON, tz: TZ }),
      lifeNowBrief: () => '',
      weatherPool: () => [...pool, lib.byId.get('mapo-tofu'), lib.byId.get('dongpo-pork')],
      weatherKindForHint: () => null,
    });
    await runtime.pushMeal({ action: 'new', slot: '23:00 夜宵' });
    const meal = events.find((event) => event.type === 'feast.meal');
    const singles = meal.text.split('【单点推荐】')[1].split('\n').filter((line) => line.startsWith('- '));
    assert.equal(singles.length, 3);
    for (const dish of pool) assert.ok(singles.some((line) => line.startsWith(`- ${dish.name}｜`)), meal.text);
    assert.doesNotMatch(meal.text.split('【推荐套餐】')[1].split('【单点推荐】')[0], /东坡肉/);
    assert.equal(await readFile(world.stateFile(), 'utf8'), before);
  } finally { await world.stop(); }
});

test('配图提醒：默认关着饭点正文没有 📸，开了才多一行', async () => {
  const off = await makeWorld({ now: () => MEAL_TIME });
  await off.runTick();
  const offMeal = off.events.find((e) => e.type === 'feast.meal');
  assert.ok(offMeal, '没推到饭点事件');
  assert.ok(!offMeal.text.includes('📸'), '默认关着却出现了配图提醒');
  await off.world.stop();

  const on = await makeWorld({ now: () => MEAL_TIME, cfg: { lifePhotoHint: true } });
  await on.runTick();
  const onMeal = on.events.find((e) => e.type === 'feast.meal');
  assert.ok(onMeal, '开了配图提醒反而没推饭点');
  assert.ok(onMeal.text.includes('📸'), onMeal.text);
  await on.world.stop();
});

test('提醒开关关掉：一拍都不叫', async () => {
  const { world, events, runTick } = await makeWorld({ now: () => MEAL_TIME, cfg: { mealReminder: false } });
  await runTick();
  assert.equal(events.filter((e) => e.type === 'feast.meal').length, 0);
  await world.stop();
});

test('feast_skip：今天不再叫，第二天照常', async () => {
  const { world, events, tools, runTick } = await makeWorld({ now: () => MEAL_TIME });
  await tools.feast_skip({ reason: '不饿' });
  await runTick();
  assert.equal(events.filter((e) => e.type === 'feast.meal').length, 0);
  await world.stop();
});

test('主人端菜：推一条事件，接着吃到的就是端来的那道', async () => {
  const { world, events, tools } = await makeWorld();
  const r = await tools.feast_menu({});
  assert.ok(r.text);

  const served = await world.feedDish('creme-brulee');
  assert.equal(served.ok, true);
  const ev = events.find((e) => e.type === 'feast.feed');
  assert.ok(ev, '没推出 feast.feed');
  assert.equal(ev.origin, 'internal');
  assert.ok(ev.text.includes('焦糖布丁'));
  assert.ok(ev.text.includes('主人'));

  // 不带参数的 feast_eat 应该先吃端来的那道
  const ate = await tools.feast_eat({});
  assert.ok(ate.text.includes('焦糖布丁'), ate.text.slice(0, 60));
  assert.ok(ate.text.includes('主人端来的'));

  const h = await tools.feast_history({});
  assert.ok(h.text.includes('（主人端的）'));
  await world.stop();
});

test('主人端菜：端来的那道还写着她还剩多久', async () => {
  const clock = { now: MEAL_TIME };
  const { world, events, tools } = await makeWorld({ now: () => clock.now });
  await world.feedDish('mapo-tofu');
  const ev = events.find((e) => e.type === 'feast.feed');
  // 11:35 端的，默认留 30 分钟 → 12:05 之前吃掉都算数。
  assert.ok(ev.text.includes('12:05'), `气泡里该写清到几点为止：${ev.text.split('\n').at(-1)}`);
  assert.ok(ev.text.includes('过了就收了'));

  clock.now += 10 * 60_000;
  const ate = await tools.feast_eat({});
  assert.ok(ate.text.includes('还剩约 20 分钟'), `吃的时候该知道还剩多久：${ate.text.split('\n').at(-1)}`);
  await world.stop();
});

test('主人端菜：快过期的那道，回执说得出只剩不到一分钟', async () => {
  const clock = { now: MEAL_TIME };
  const { world, tools } = await makeWorld({ now: () => clock.now });
  await world.feedDish('mapo-tofu');
  clock.now += 30 * 60_000 - 20_000;
  const ate = await tools.feast_eat({});
  assert.ok(ate.text.includes('不到一分钟'), ate.text.split('\n').at(-1));
  await world.stop();
});

// --- 0.6.0：套餐 / 端一桌 ------------------------------------------------

test('feast_combos：列得出预设，每套现配出具体菜名', async () => {
  const { world, tools } = await makeWorld();
  const r = await tools.feast_combos({});
  assert.ok(r.text.includes('四菜一汤'), r.text.slice(0, 200));
  assert.ok(r.text.includes('现配：'), '该把每套配成具体菜名');
  assert.ok(r.text.includes('内置'), '该说清有几套是内置的');

  // resolve:false 只看名字，不列菜名。
  const brief = await tools.feast_combos({ resolve: false });
  assert.ok(!brief.text.includes('现配：'), '关掉 resolve 就不该列菜名');
  assert.ok(brief.text.includes('四菜一汤'));
  await world.stop();
});

test('feast_combo：鱼自选套餐，不伪装主人端菜，逐道吃', async () => {
  const { world, events, tools } = await makeWorld();
  const r = await tools.feast_combo({ combo: '四菜一汤' });
  assert.ok(!r.failed, r.text ?? '');
  assert.ok(r.text.includes('四菜一汤'), r.text.slice(0, 120));
  assert.ok(r.text.includes('7 道'), `该说清几道：${r.text.slice(0, 120)}`);

  assert.equal(events.some((e) => e.type === 'feast.table'), false, '鱼自选不应伪装成主人端菜');

  // 吃一道，回执说得出还剩哪几道。
  const ate = await tools.feast_eat({});
  assert.ok(ate.text.includes('还剩 6 道'), `该报进度：${ate.text.split('\n').at(-1)}`);
  await world.stop();
});

test('feast_combo：eat:true 直接吃完整套，一次记账且不摆待吃桌', async () => {
  const { world, tools, events } = await makeWorld({ cfg: { selfCooked: true } });
  try {
    world.feedCombo = async () => { throw new Error('整桌直吃不应调用 feedCombo'); };
    const result = await tools.feast_combo({ combo: '四菜一汤', eat: true });
    assert.ok(!result.failed, result.text);
    const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    assert.equal(state.eaten.length, 7);
    assert.equal(state.served, null);
    assert.equal(state.pending, null);
    assert.match(result.text, /吃完了：四菜一汤，7 道/);
    assert.match(result.text, /亲手做/);
    assert.match(result.text, /feast_reaction/);
    assert.equal(new Set(state.eaten.map((entry) => entry.id)).size, 7);
    for (const entry of state.eaten) {
      assert.equal(entry.table, '四菜一汤');
      assert.equal(entry.at, NOON);
      assert.equal(entry.by, 'self');
      assert.ok(result.text.includes(entry.name), entry.name);
      assert.equal(state.counts[entry.id], 1);
    }
    assert.ok((await tools.feast_history({})).text.includes('吃过 7 回'));
    assert.equal(events.length, 0);
  } finally { await world.stop(); }
});

test('feast_combo：eat:false 保留摆桌，直吃自选桌沿用来源与可选反应契约', async () => {
  const { world, tools } = await makeWorld({ cfg: { askReaction: false, selfCooked: false } });
  try {
    const pending = await tools.feast_combo({ dishes: ['麻婆豆腐', '东坡肉'], eat: false });
    assert.ok(!pending.failed, pending.text);
    const pendingState = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    assert.equal(pendingState.eaten.length, 0);
    assert.equal(pendingState.served.ids.length, 2);
    const result = await tools.feast_combo({ dishes: ['麻婆豆腐', '东坡肉'], eat: true });
    assert.ok(!result.failed, result.text);
    const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    assert.equal(state.eaten.length, 2);
    assert.equal(state.served, null);
    assert.ok(state.eaten.every((entry) => entry.table === '自己搭配的一餐'));
    assert.match(result.text, /不指定谁做/);
    assert.doesNotMatch(result.text, /跟主人/);
    assert.match(result.text, /feast_reaction/);
  } finally { await world.stop(); }
});

test('feast_combo：点名多道菜按顺序吃，点菜不等于吃过', async () => {
  const { world, events, tools } = await makeWorld();
  const result = await tools.feast_combo({ dishes: ['麻婆豆腐', 'dongpo-pork'] });
  assert.ok(!result.failed, result.text);
  assert.ok(result.text.includes('1. 麻婆豆腐'), result.text);
  assert.ok(result.text.includes('2. 东坡肉'), result.text);
  assert.equal(events.some((event) => event.type === 'feast.table'), false);
  const history = await tools.feast_history({});
  assert.ok(history.text.includes('吃过 0 回'), history.text);
  const first = await tools.feast_eat({});
  assert.ok(first.text.includes('自己选的：麻婆豆腐'), first.text);
  assert.ok(first.text.includes('还剩 1 道：东坡肉'), first.text);
  const second = await tools.feast_eat({});
  assert.ok(second.text.includes('自己选的：东坡肉'), second.text);
  assert.ok(second.text.includes('这一桌吃完了'), second.text);
  const entries = await world.webUi('zh').invoke('history', 'list', []);
  assert.deepEqual(entries.recent.map((entry) => entry.by), ['self', 'self']);
  await world.stop();
});

test('feast_combo：点名先吃后一道，重启后仍记得自选餐桌和剩菜', async () => {
  const { world, tools, dataDir } = await makeWorld();
  await tools.feast_combo({ dishes: ['麻婆豆腐', 'dongpo-pork'] });
  const second = await tools.feast_eat({ dish: '东坡肉' });
  assert.ok(second.text.includes('还剩 1 道：麻婆豆腐'), second.text);
  await world.stop();
  const restarted = await makeWorld({ dataDir });
  const menu = await restarted.world.webUi('zh').invoke('menu', 'list', [{}]);
  assert.equal(menu.pending.by, 'self');
  assert.deepEqual(menu.pending.left, ['麻婆豆腐']);
  const first = await restarted.tools.feast_eat({});
  assert.ok(first.text.includes('自己选的：麻婆豆腐'), first.text);
  assert.ok(first.text.includes('这一桌吃完了'), first.text);
  await restarted.world.stop();
});

test('feast_combo：坏菜名、错误数量和混合选法不覆盖已有餐桌', async () => {
  const { world, tools } = await makeWorld();
  await tools.feast_combo({ dishes: ['麻婆豆腐', 'dongpo-pork'] });
  for (const args of [
    { dishes: ['麻婆豆腐', '不存在的菜'] },
    { dishes: [] },
    { dishes: '麻婆豆腐' },
    { dishes: [''] },
    { dishes: [null] },
    { dishes: Array(13).fill('麻婆豆腐') },
    { dishes: ['麻婆豆腐'], combo: '四菜一汤' },
    { dishes: ['麻婆豆腐'], size: 2 },
    { dishes: ['麻婆豆腐'], cuisine: '川菜' },
    { combo: '四菜一汤', size: 2 },
  ]) {
    const result = await tools.feast_combo(args);
    assert.equal(result.failed, true, JSON.stringify(args));
    const menu = await world.webUi('zh').invoke('menu', 'list', [{}]);
    assert.deepEqual(menu.pending.left, ['麻婆豆腐', '东坡肉']);
  }
  await world.stop();
});

test('feast_combo：同一道菜用名字和 id 重复点，只摆一份', async () => {
  const { world, tools } = await makeWorld();
  const result = await tools.feast_combo({ dishes: ['麻婆豆腐', 'mapo-tofu'] });
  assert.ok(!result.failed, result.text);
  const menu = await world.webUi('zh').invoke('menu', 'list', [{}]);
  assert.equal(menu.pending.total, 1);
  await world.stop();
});

test('feast_combo：一桌吃到只剩最后一道，回执说「这一桌吃完了」', async () => {
  const { world, tools } = await makeWorld();
  await tools.feast_combo({ combo: '一个人吃' }); // 4 道
  const a = await tools.feast_eat({});
  assert.ok(a.text.includes('还剩 3 道'), a.text.split('\n').at(-1));
  await tools.feast_eat({});
  await tools.feast_eat({});
  const b = await tools.feast_eat({});
  assert.ok(b.text.includes('这一桌吃完了'), b.text.split('\n').at(-1));
  await world.stop();
});

test('feast_combo：不给 combo 就现配一桌，条数跟得上课配置', async () => {
  const { world, tools } = await makeWorld({ cfg: { ...DEFAULTS, enabled: true, comboSize: 3 } });
  const r = await tools.feast_combo({});
  assert.ok(!r.failed, r.text ?? '');
  assert.ok(r.text.includes('3 道'), `该按 comboSize 配 3 道：${r.text.slice(0, 120)}`);
  await world.stop();
});

test('feast_combo：不存在的套餐名，给出现有的，不硬端', async () => {
  const { world, events, tools } = await makeWorld();
  const r = await tools.feast_combo({ combo: '满汉全席' });
  assert.equal(r.failed, true, '不该端一套不存在的');
  assert.ok(r.text.includes('没有这套餐'));
  assert.ok(r.text.includes('四菜一汤'), '该告诉她现有哪些');
  assert.ok(!events.some((e) => e.type === 'feast.table'), '失败时不该推事件');
  await world.stop();
});

test('feast_combo：限了菜系，一桌都在那个菜系里', async () => {
  const { world, tools } = await makeWorld();
  const r = await tools.feast_combo({ size: 3, cuisine: '川菜' });
  assert.ok(!r.failed, r.text ?? '');
  // 正文每行都写着「菜名（菜系 · 类别）」，逐行核。
  const rows = r.text.split('\n').filter((l) => /^\d+\. /.test(l));
  assert.ok(rows.length >= 2, `该配出几道：${r.text}`);
  for (const row of rows) assert.ok(row.includes('川菜'), `混进了别的菜系：${row}`);
  await world.stop();
});

test('自己做饭：默认关闭，日程关掉也保留来源说明，热改时立即切换', async () => {
  const { world, tools } = await makeWorld({ cfg: { lifeEnabled: false } });
  assert.equal(DEFAULTS.selfCooked, false);
  assert.ok(world.envPromptVars().feast_meal_origin_block.includes('自选仅表示选来吃，不指定谁做，别说亲手做'));
  const selected = await tools.feast_combo({ dishes: ['麻婆豆腐', '东坡肉'] });
  assert.ok(selected.text.startsWith('摆好了：'), selected.text);
  assert.ok(!selected.text.includes('你亲手做好了'));

  // 同一桌不用重摆：开关热改后，下一道回执采用当前设置。
  world.cfg.selfCooked = true;
  assert.ok(world.envPromptVars().feast_meal_origin_block.includes('自选单菜/套餐/搭配均视为亲手做'));
  const first = await tools.feast_eat({});
  assert.ok(first.text.includes('你亲手做的：麻婆豆腐'), first.text);
  world.cfg.selfCooked = false;
  const second = await tools.feast_eat({});
  assert.ok(second.text.includes('自己选的：东坡肉'), second.text);
  assert.ok(!second.text.includes('你亲手做的：'), second.text);
  assert.ok(second.text.includes('自选仅表示选来吃，不指定谁做，别说亲手做'), second.text);
  const history = await world.webUi('zh').invoke('history', 'list', []);
  assert.deepEqual(history.recent.map((entry) => entry.by), ['self', 'self']);
  await world.stop();
});

test('自己做饭：单点、随机和按菜系挑菜的回执都采用自己做的设定', async () => {
  const { world, tools } = await makeWorld({ cfg: { selfCooked: true } });
  for (const args of [{ dish: '麻婆豆腐' }, {}, { cuisine: '川菜' }]) {
    const result = await tools.feast_eat(args);
    assert.ok(!result.failed, result.text);
    assert.ok(result.text.includes('你亲手做的：'), result.text);
  }
  const history = await world.webUi('zh').invoke('history', 'list', []);
  assert.equal(history.total, 3);
  assert.ok(history.recent.every((entry) => entry.by === 'self'));
  await world.stop();
});

test('自己做饭：三种选餐方式都按自己做的讲，摆桌不记吃过，也不发送主人端菜事件', async () => {
  for (const args of [{ combo: '一个人吃' }, { dishes: ['麻婆豆腐', '东坡肉'] }, { size: 2, cuisine: '川菜' }]) {
    const { world, events, tools } = await makeWorld({ cfg: { selfCooked: true } });
    const result = await tools.feast_combo(args);
    assert.ok(!result.failed, result.text);
    assert.ok(result.text.startsWith('你亲手做好了：'), result.text);
    assert.equal(events.some((event) => event.type === 'feast.table'), false);
    const history = await tools.feast_history({});
    assert.ok(history.text.includes('吃过 0 回'), history.text);
    const menu = await world.webUi('zh').invoke('menu', 'list', [{}]);
    const initialLeft = menu.pending.left.length;
    const named = await tools.feast_eat({ dish: menu.pending.left.at(-1) });
    assert.ok(named.text.includes('你亲手做的：'), named.text);
    let finalEat = named;
    for (let remaining = initialLeft - 1; remaining > 0; remaining -= 1) {
      finalEat = await tools.feast_eat({});
      assert.ok(finalEat.text.includes('你亲手做的：'), finalEat.text);
    }
    assert.ok(finalEat.text.includes('这一桌吃完了'), finalEat.text);
    await world.stop();
  }
});

test('自己做饭：重启后按当前配置讲剩菜，来源仍为自选', async () => {
  const { world, tools, dataDir } = await makeWorld({ cfg: { selfCooked: true } });
  await tools.feast_combo({ dishes: ['麻婆豆腐', '东坡肉'] });
  await tools.feast_eat({ dish: '东坡肉' });
  await world.stop();
  const restarted = await makeWorld({ dataDir, cfg: { selfCooked: true } });
  const result = await restarted.tools.feast_eat({});
  assert.ok(result.text.includes('你亲手做的：麻婆豆腐'), result.text);
  assert.ok(result.text.includes('这一桌吃完了'), result.text);
  const history = await restarted.world.webUi('zh').invoke('history', 'list', []);
  assert.deepEqual(history.recent.map((entry) => entry.by), ['self', 'self']);
  await restarted.world.stop();
});

test('自己做饭：主人端同一道、面板端一桌和喂一口仍算主人投喂', async () => {
  const { world, tools, events } = await makeWorld({ cfg: { selfCooked: true } });
  await tools.feast_combo({ dishes: ['麻婆豆腐', '东坡肉'] });
  await world.feedDish('mapo-tofu');
  const single = await tools.feast_eat({ dish: '麻婆豆腐' });
  assert.ok(single.text.includes('主人端来的：麻婆豆腐'), single.text);
  assert.ok(!single.text.includes('你亲手做的：'), single.text);

  const ui = world.webUi('zh');
  const table = await ui.invoke('combo', 'serve', [{ dishes: ['mapo-tofu', 'dongpo-pork'] }]);
  assert.equal(table.ok, true, table.message);
  const first = await tools.feast_eat({});
  const second = await tools.feast_eat({ dish: '东坡肉' });
  for (const result of [first, second]) {
    assert.ok(result.text.includes('主人端来的：'), result.text);
    assert.ok(!result.text.includes('你亲手做的：'), result.text);
  }
  assert.equal(events.filter((event) => event.type === 'feast.feed').length, 1);
  assert.equal(events.filter((event) => event.type === 'feast.table').length, 1);

  await world.inviteTogether();
  const bite = await world.biteTogether('mapo-tofu');
  assert.equal(bite.ok, true, bite.message);
  assert.ok(events.find((event) => event.type === 'feast.together' && event.meta.kind === 'bite').text.includes('主人喂你一口'));
  const history = await ui.invoke('history', 'list', []);
  assert.equal(history.total, 4);
  assert.ok(history.recent.every((entry) => entry.by === 'owner'));
  await world.stop();
});

test('自己做饭：饭点提醒及催饭按当前开关说明来源', async () => {
  let t = MEAL_TIME;
  const { world, events, runTick } = await makeWorld({ now: () => t, cfg: { selfCooked: true, mealMaxRetries: 1 } });
  await runTick();
  assert.ok(events.find((event) => event.type === 'feast.meal').text.includes('自选单菜/套餐/搭配均视为亲手做'));
  world.cfg.selfCooked = false;
  t += 41 * 60_000;
  await runTick();
  const retry = events.filter((event) => event.type === 'feast.meal').at(-1);
  assert.equal(retry.meta.retry, true);
  assert.ok(retry.text.includes('自选仅表示选来吃，不指定谁做，别说亲手做'), retry.text);
  await world.stop();
});

test('套餐面板：list 给出预设和自定义，每套都现配出菜', async () => {
  const { world } = await makeWorld();
  const ui = world.webUi('zh');
  const list = await ui.invoke('combo', 'list', [{}]);
  assert.ok(list.presets.length >= 8, `预设该有 8 套：${list.presets.length}`);
  assert.deepEqual(list.custom, [], '还没攒过，该是空的');
  assert.equal(list.max, 12);
  for (const p of list.presets) {
    assert.ok(p.name && p.size >= 1, `${p.id} 的数据不全`);
    assert.ok(Array.isArray(p.dishes) && p.dishes.length, `${p.name} 没现配出菜`);
    assert.ok(p.line, `${p.name} 缺一句口味话`);
  }
  // 「看看会配出什么」在面板里走的是换种子重新 list（预览 = 端过去的），
  // 服务端的 pick 方法从来没人调，已删——这里不再测它。
  await world.stop();
});

test('套餐面板：攒一桌 → 存 → 重启后还在（走 combos.json，不走 state.json）', async () => {
  const { world, tools } = await makeWorld();
  const ui = world.webUi('zh');
  const save = await ui.invoke('combo', 'save', [{
    name: '我的周末桌',
    dishes: ['mapo-tofu', 'dongpo-pork'],
  }]);
  assert.equal(save.ok, true, save.message ?? '');
  assert.ok(save.combo.id, '该有个 id');
  assert.equal(save.combo.size, 2);

  const list = await ui.invoke('combo', 'list', [{}]);
  assert.equal(list.custom.length, 1);
  assert.equal(list.custom[0].name, '我的周末桌');

  // 换一个 World 实例（模拟重启）读同一个目录。
  const { world: again } = await makeWorld({ dataDir: world.dataDir });
  const list2 = await again.webUi('zh').invoke('combo', 'list', [{}]);
  assert.equal(list2.custom.length, 1, '重启后该还在');
  assert.deepEqual(list2.custom[0].picked, ['mapo-tofu', 'dongpo-pork'], '勾选要原样回来');

  // 自定义的桌也能端。
  const r = await again.webUi('zh').invoke('combo', 'serve', [{ id: save.combo.id }]);
  assert.equal(r.ok, true, r.message ?? '');
  assert.equal(r.dishes.length, 2);

  await world.stop();
  await again.stop();
});

test('套餐面板：清「吃过的记录」不会把攒的桌一起删了', async () => {
  const { world } = await makeWorld();
  const ui = world.webUi('zh');
  await ui.invoke('combo', 'save', [{ name: '要留住的桌', dishes: ['mapo-tofu'] }]);

  const st = world.webUi('zh').storage;
  // 不写死存储项数（不变式 3）：按 key 找，加一项不该让这条红。
  assert.ok(st.length >= 2, '至少该有「吃过的记录」和「主人攒的套餐」两项');
  const stateItem = st.find((s) => s.key === 'state');
  await stateItem.clear();

  const after = await world.webUi('zh').invoke('combo', 'list', [{}]);
  assert.equal(after.custom.length, 1, '清吃过的记录不该动自定义套餐');

  // 反过来，清套餐也不动吃过的记录。
  await st.find((s) => s.key === 'combos').clear();
  const gone = await world.webUi('zh').invoke('combo', 'list', [{}]);
  assert.equal(gone.custom.length, 0);
  const hist = await world.webUi('zh').invoke('history', 'list', []);
  assert.equal(typeof hist.total, 'number', '历史面板还该能用');
  await world.stop();
});

test('套餐面板：存一桌时坏输入被拦下，不写盘', async () => {
  const { world } = await makeWorld();
  const ui = world.webUi('zh');
  for (const [raw, why] of [
    [{ name: '', dishes: ['mapo-tofu'] }, '没名字'],
    [{ name: '空桌', dishes: [] }, '没菜'],
    [{ name: '重复', dishes: ['mapo-tofu', 'mapo-tofu'] }, '重复'],
    [{ name: '库里没有', dishes: ['no-such-dish'] }, '库外 id'],
  ]) {
    const r = await ui.invoke('combo', 'save', [raw]);
    assert.equal(r.ok, false, `${why} 该被拦住`);
    assert.ok(r.message, `${why} 该说清原因`);
  }
  const list = await ui.invoke('combo', 'list', [{}]);
  assert.equal(list.custom.length, 0, '一条都不该存下来');
  await world.stop();
});

test('主人端菜：端不存在的菜会被拒', async () => {
  const { world } = await makeWorld();
  const bad = await world.feedDish('no-such-dish');
  assert.equal(bad.ok, false);
  await world.stop();
});

test('面板数据面：菜单、单道、历史', async () => {
  const { world } = await makeWorld();
  const ui = world.webUi('zh');
  // 生活首页排在第一；菜单按 id 查找，写操作不能混进 GET。
  const ids = ui.panels.map((p) => p.id);
  assert.equal(ids[0], 'today', `第一个面板应为生活首页，现在是 ${ids[0]}`);
  assert.deepEqual(ids, ['today', 'menu', 'together', 'history']);
  assert.equal(new Set(ids).size, ids.length, '面板 id 有重复');
  const menuPanel = ui.panels.find((panel) => panel.id === 'menu');
  assert.ok(menuPanel.getMethods.includes('list'));
  assert.ok(menuPanel.getMethods.includes('mealSets'));
  assert.ok(!menuPanel.getMethods.some((method) => ['saveSet', 'removeSet', 'serveSelection'].includes(method)));
  assert.ok(!menuPanel.getMethods.includes('feed'), 'feed 是写操作，不该允许 GET');

  const list = await ui.invoke('menu', 'list', [{}]);
  assert.equal(list.total, lib.dishes.length);
  assert.ok(list.items.length >= lib.dishes.length);
  assert.ok(list.cuisines.includes('川菜'));
  // 面板是「先形态、后菜系」：每个类别要带出它自己那一份菜系名单。
  assert.ok(list.categoryCuisines?.['汤羹']?.length > 0, '汤羹下面该有菜系可筛');
  assert.ok(!list.categoryCuisines['汤羹'].includes('甜品'), '甜品里没有汤羹，不该出现在汤羹的菜系名单里');

  const filtered = await ui.invoke('menu', 'list', [{ cuisine: '甜品' }]);
  assert.ok(filtered.items.every((d) => d.cuisine === '甜品'));

  const one = await ui.invoke('menu', 'dish', ['mapo-tofu']);
  assert.equal(one.ok, true);
  assert.equal(one.dish.name, '麻婆豆腐');
  assert.ok(one.dish.taste.麻 >= 70, `麻婆豆腐的麻只有 ${one.dish.taste.麻}`);

  const rand = await ui.invoke('menu', 'random', [{ cuisine: '粤菜' }]);
  assert.equal(rand.dish.cuisine, '粤菜');

  const fed = await ui.invoke('menu', 'feed', ['mapo-tofu']);
  assert.equal(fed.ok, true);
  assert.equal(fed.pending.id, 'mapo-tofu');
  const pending = await ui.invoke('menu', 'pending', []);
  assert.equal(pending.pending.name, '麻婆豆腐');

  const hist = await ui.invoke('history', 'list', []);
  assert.ok(hist.profile);

  await assert.rejects(() => ui.invoke('nope', 'list', []));
  await world.stop();
});

test('存下来的状态：重启之后还记得吃过什么', async () => {
  const { world, tools, dataDir } = await makeWorld();
  await tools.feast_eat({ dish: '麻婆豆腐' });
  await tools.feast_reaction({ action: 'like', note: '麻得正好' });
  await world.stop();

  const host = { log: { info() {}, warn() {} }, async pushEvent(e) { return { ...e, cursor: 1 }; } };
  const again = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true }, dataDir, timezone: TZ, now: () => NOON,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
  });
  await again.start(host);
  const h = await again.tools().find((t) => t.name === 'feast_history').handler({});
  assert.ok(h.text.includes('吃过 1 回'));
  assert.ok(h.text.includes('麻得正好'));
  await again.stop();
});

test('清库：吃过的记录没了，今天叫过的那几顿不会被重叫', async () => {
  const { world, tools, runTick, events } = await makeWorld({ now: () => MEAL_TIME });
  await tools.feast_eat({ dish: '麻婆豆腐' });
  await runTick();
  assert.equal(events.filter((e) => e.type === 'feast.meal').length, 1, '已叫过 11:30 这一顿');

  const storage = world.webUi('zh').storage[0];
  assert.ok(storage.stat().includes('1 回'));
  const said = await storage.clear();
  assert.ok(typeof said === 'string');

  const h = await tools.feast_history({});
  assert.ok(h.text.includes('吃过 0 回'));
  await runTick();
  assert.equal(events.filter((e) => e.type === 'feast.meal').length, 1, '清了记录不该让她马上又被叫一次');
  await world.stop();
});

// ---------------------------------------------------------------------------
// 陪主人吃饭
// ---------------------------------------------------------------------------

/** 面板方法都挂在菜单面板上（不新增面板）。
*/
const panel = (world, method, args = []) => world.webUi('zh').invoke('menu', method, args);
const togetherPanel = (world, method, args = []) => world.webUi('zh').invoke('together', method, args);
const mealState = async world => JSON.parse(await readFile(world.stateFile(), 'utf8'));

test('刚吃过就请她陪吃，重启后仍是这一桌，不续记上一顿，也不重复通知', async () => {
  const cfg = { togetherEmptyGraceMin: 0 };
  const first = await makeWorld({ cfg });
  const note = '阳台上风好凉快';
  const dish = lib.byId.get('mapo-tofu');
  assert.ok(!(await first.tools.feast_eat({ dish: dish.id })).failed);
  const { eaten, counts } = await mealState(first.world);
  const result = await togetherPanel(first.world, 'invite', [{ company: 'pet', note }]);
  assert.equal(result.together.company, 'pet');
  assert.deepEqual(result.together.ownerAte, []);
  const notices = first.events.filter(event => event.type === 'feast.together');
  assert.equal(notices.length, 1);
  assert.equal(notices[0].meta.company, 'pet');
  assert.match(notices[0].text, /愿不愿意陪/);
  assert.ok(notices[0].text.includes(note) && notices[0].text.includes(`12:05 吃过${dish.name}`));
  assert.doesNotMatch(notices[0].text, /feast_eat|已经答应/);
  await first.world.stop();
  const { world, tools, events } = await makeWorld({ dataDir: first.dataDir, cfg });
  try {
    const table = (await togetherPanel(world, 'list')).together;
    assert.equal(table.company, 'pet');
    assert.equal(table.empty, false);
    const restored = await mealState(world);
    assert.deepEqual(restored.eaten, eaten);
    assert.deepEqual(restored.counts, counts);
    assert.equal(events.filter(event => event.type === 'feast.together').length, 0);
    const record = await togetherPanel(world, 'take', [{ note: '家里带的便当' }]);
    assert.equal(record.together.ownerAte[0].note, '家里带的便当');
    assert.deepEqual((await mealState(world)).eaten, eaten);
    assert.ok(!(await tools.feast_eat({ dish: 'creme-brulee' })).failed);
    const ended = (await togetherPanel(world, 'list')).together;
    assert.equal(ended.active, false);
    assert.equal(ended.lastEnd.why, 'finished');
    assert.equal(ended.company, '');
    assert.equal((await mealState(world)).eaten.length, eaten.length + 1);
  } finally { await world.stop(); }
});

test('我吃过了陪她吃，接一口或婉拒都不记为整餐，散桌后不能再回应旧的一口', async () => {
  const { world, tools, events } = await makeWorld();
  try {
    const result = await togetherPanel(world, 'invite', [{ company: 'owner' }]);
    assert.equal(result.together.company, 'owner');
    assert.match(events.at(-1).text, /已经吃过了，想陪你吃/);
    for (const ok of [true, false]) {
      const feed = await tools.feast_together({ action: 'feed', dish: 'mapo-tofu' });
      assert.doesNotMatch(feed.text, /你那份还在|feast_eat/);
      const reply = await togetherPanel(world, 'reply', [{ ok }]);
      assert.equal(reply.together.back[0].ok, ok);
      assert.deepEqual(reply.together.ownerAte, []);
      assert.doesNotMatch(events.at(-1).text, /这顿算|吃不下|爱吃的东西/);
    }
    await tools.feast_together({ action: 'feed', dish: 'mapo-tofu' });
    await togetherPanel(world, 'end');
    assert.equal((await togetherPanel(world, 'reply', [{ ok: true }])).ok, false);
    assert.equal(events.filter(event => event.meta?.kind === 'back').length, 2);
    const next = await togetherPanel(world, 'invite');
    assert.equal(next.together.company, '');
    assert.deepEqual(next.together.back, []);
    assert.deepEqual((await mealState(world)).eaten, []);
  } finally { await world.stop(); }
});

test('她的邀请可以陪吃回应，过期或已换一条时不会误接新邀请', async () => {
  let now = NOON;
  const { world, tools, events } = await makeWorld({ now: () => now });
  try {
    await tools.feast_together({ action: 'invite' });
    const accept = at => togetherPanel(world, 'accept', [{ company: 'owner', at }]);
    now += 21 * 60000;
    assert.equal((await accept(NOON)).stale, true);
    await tools.feast_together({ action: 'invite' });
    assert.equal((await accept(NOON)).stale, true);
    assert.equal((await togetherPanel(world, 'list')).together.invite.at, now);
    const result = await accept(now);
    assert.equal(result.together.starter, 'her');
    assert.equal(result.together.company, 'owner');
    assert.equal(result.together.invite, null);
    assert.equal((await accept(now)).ok, false);
    const invitations = events.filter(event => event.meta?.kind === 'invite');
    assert.equal(invitations.length, 1);
    assert.equal(invitations[0].meta.accepted, true);
    assert.match(invitations[0].text, /愿意陪你吃/);
    const saved = await mealState(world);
    assert.deepEqual(saved.eaten, []);
    assert.deepEqual(saved.together.ownerAte, []);
  } finally { await world.stop(); }
});

test('陪吃邀请送达失败仍保存选择，刷新页面不会再推送或记菜', async () => {
  let sent = 0;
  const { world } = await makeWorld({ pushEvent(event) {
    if (event.type === 'feast.together') sent++;
    return false;
  } });
  try {
    const result = await togetherPanel(world, 'invite', [{ company: 'pet', note: '麻婆豆腐' }]);
    assert.equal(result.ok, false);
    assert.equal(result.saved, true);
    const table = (await togetherPanel(world, 'suggest')).together;
    assert.equal(table.company, 'pet');
    assert.deepEqual(table.ownerAte, []);
    assert.deepEqual((await mealState(world)).eaten, []);
    assert.equal(sent, 1);
  } finally { await world.stop(); }
});

test('一起吃饭：主人邀请她 → 开席 + 推一条 invite；她已经挂着邀请时不能再开席', async () => {
  const { world, events } = await makeWorld();
  const inv = await world.inviteTogether();
  assert.equal(inv.ok, true, inv.message);
  assert.equal(inv.together.active, true);
  assert.equal(inv.together.starter, 'owner');

  const ev = events.find((e) => e.type === 'feast.together');
  assert.ok(ev, '没推出 feast.together');
  assert.equal(ev.origin, 'internal');
  assert.equal(ev.meta.kind, 'invite');
  assert.ok(ev.text.includes('一起'), ev.text.slice(0, 80));

  const again = await world.inviteTogether();
  assert.equal(again.ok, false, '正在一起吃的时候不该再开一次席');
  await world.stop();
});

test('一起吃饭：她邀请主人只挂待回应、**不发事件**，而且回执催她自己开口', async () => {
  const { world, events, tools } = await makeWorld();
  const r = await tools.feast_together({ action: 'invite' });
  assert.ok(!r.failed, r.text);
  assert.ok(r.text.includes('聊天'), `该教她自己说出口：${r.text}`);
  assert.ok(r.text.includes('不'), r.text);
  assert.ok(!events.some((e) => e.type === 'feast.together'), '她邀请主人不该推事件（没有那个通道）');

  const tog = (await panel(world, 'together')).together;
  assert.ok(tog.invite, '面板上该挂着一条待回应');
  assert.ok(tog.invite.leftMin > 0, '该告诉主人还剩几分钟');

  // 已经挂着一条时再邀请：如实拒绝，且不偷偷多记一次
  const again = await tools.feast_together({ action: 'invite' });
  assert.equal(again.failed, true);
  assert.ok(again.text.includes('等'), again.text);
  await world.stop();
});

test('一起吃饭：她自己一天最多主动邀请两次，用完如实拒绝，跨天又是新的', async () => {
  let t = NOON;
  const { world, tools, events } = await makeWorld({ now: () => t, cfg: { togetherMaxInvites: 2 } });

  assert.ok(!(await tools.feast_together({ action: 'invite' })).failed);
  await panel(world, 'decline');            // 主人收掉这条（不占新名额）
  assert.ok(!(await tools.feast_together({ action: 'invite' })).failed);
  await panel(world, 'decline');
  const third = await tools.feast_together({ action: 'invite' });
  assert.equal(third.failed, true, '今天的名额用完了');
  assert.ok(third.text.includes('2'), `该说清上限：${third.text}`);

  // 换成第二天：又是新的
  t = NOON + 24 * 3600_000;
  const tomorrow = await tools.feast_together({ action: 'invite' });
  assert.ok(!tomorrow.failed, `跨天该重新有两次：${tomorrow.text}`);
  assert.ok(!events.some((e) => e.type === 'feast.together'), '她邀请主人始终不该推事件');
  await world.stop();
});

test('一起吃饭：喂一口走上桌事件，正文是「这一口」的样子，而且一口不等于一道', async () => {
  const { world, events, tools } = await makeWorld();
  await world.inviteTogether();
  const dish = lib.dishes[0];
  const bite = await world.biteTogether(dish.id);
  assert.equal(bite.ok, true, bite.message);

  const evs = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'bite');
  assert.equal(evs.length, 1, `该推一条 bite：${events.map((e) => e.meta?.kind).join(',')}`);
  assert.ok(evs[0].text.includes(dish.name), evs[0].text.slice(0, 120));
  assert.ok(evs[0].text.length > 60, '正文该带上这一口的描写');
  assert.equal(bite.together.biteCount, 1);

  // 同一道再喂一口：nth 接着数（第几口说得不一样），但仍不算"吃掉一道"
  const second = await world.biteTogether(dish.id);
  assert.equal(second.together.biteCount, 2, '同一道喂了两口');
  assert.equal(second.together.active, true, '喂一口不该把这一顿结束');

  // 她"吃过"，但桌上没有因为这一口少菜：feast_eat 仍能吃端来的那道
  const hist = await tools.feast_history({});
  assert.ok(hist.text.includes(dish.name), hist.text.slice(0, 120));
  assert.ok(hist.text.includes('喂的一口'), `吃过记录该标出是喂的：${hist.text.slice(0, 200)}`);
  await world.stop();
});

test('一起吃饭：主人自己吃什么——库里点一道给菜名，写的那句正好是菜名也按库里那道记', async () => {
  const { world, events } = await makeWorld();
  await world.inviteTogether();
  const dish = lib.dishes[0];

  const r1 = await world.takeTogether({ id: dish.id });
  assert.equal(r1.ok, true, r1.message);
  const ev1 = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'owner-ate').at(-1);
  assert.ok(ev1.text.includes(dish.name), ev1.text.slice(0, 120));
  assert.ok(!ev1.text.includes('没进库'), '库里点的那道不该说"没进库"');
  assert.doesNotMatch(ev1.text, /你们在吃同一道|主人也在吃/);
  assert.match(ev1.text, /只记了主人那份/);

  // 写的那句**正好**是库里一道菜的名字：不该回一句"库里没有"
  const r2 = await world.takeTogether({ note: dish.name });
  assert.equal(r2.ok, true, r2.message);
  const ev2 = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'owner-ate').at(-1);
  assert.ok(ev2.text.includes(dish.name), ev2.text.slice(0, 120));
  assert.ok(ev2.text.includes(dish.cuisine), `按库里那道记就该带上菜系：${ev2.text.slice(0, 160)}`);
  assert.ok(!ev2.text.includes('库里没有'), `库里有的菜名不能说"库里没有"：${ev2.text.slice(0, 200)}`);
  assert.ok(!ev2.text.includes('没进库'), `对上了就不算自由文本：${ev2.text.slice(0, 200)}`);
  const v = (await panel(world, 'together')).together;
  assert.equal(v.ownerAte[0].kind, 'dish', '面板上该记成库里那道');
  assert.equal(v.ownerAte[0].id, dish.id);

  // 用 id 写也一样
  const r3 = await world.takeTogether({ note: dish.id });
  assert.ok((await panel(world, 'together')).together.ownerAte[0].kind === 'dish', 'id 也该认');
  assert.equal(r3.ok, true, r3.message);

  await world.stop();
});

test('一起吃饭：写的那句不是菜名才按自由文本记，而且只认精确匹配（不做模糊）', async () => {
  const { world, events } = await makeWorld();
  await world.inviteTogether();

  const r = await world.takeTogether({ note: '在啃面包' });
  assert.equal(r.ok, true, r.message);
  const ev = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'owner-ate').at(-1);
  assert.ok(ev.text.includes('在啃面包'), ev.text.slice(0, 120));
  // 不变式 6：这条只按他说的写，别拿库里别的菜替他形容。
  assert.ok(ev.text.includes('没进库'), `自由文本要如实说明没进库：${ev.text.slice(0, 200)}`);
  assert.ok(ev.text.includes('别拿库里别的菜'), ev.text.slice(0, 200));
  const v = (await panel(world, 'together')).together;
  assert.equal(v.ownerAte[0].kind, 'note');
  assert.equal(v.ownerAte[0].note, '在啃面包');

  // 「面包」是库里好几道菜名的一部分，但自由文本**不做模糊匹配**：
  // 把"在啃面包"当成"蒜香面包"就是替他编（这是 findDishExact 存在的理由）。
  const partial = await world.takeTogether({ note: '面包' });
  assert.equal(partial.ok, true, partial.message);
  assert.equal((await panel(world, 'together')).together.ownerAte[0].kind, 'note',
    '名字的一部分不算命中');

  const bad = await world.takeTogether({});
  assert.equal(bad.ok, false, '什么都没说就不该记');
  await world.stop();
});

test('一起吃饭：她分主人一口只记 gesture，不进她自己的吃过记录，也不推事件', async () => {
  const { world, events, tools } = await makeWorld();
  const dish = lib.dishes[1];
  const r = await tools.feast_together({ action: 'feed', dish: dish.id });
  assert.ok(!r.failed, r.text);
  assert.ok(r.text.includes(dish.name), r.text);

  const v = (await panel(world, 'together')).together;
  assert.ok(v, '面板该给出这一顿');
  assert.equal(v.backPending.id, dish.id, '面板上该看见她分过来的那口');

  const hist = await tools.feast_history({});
  assert.ok(!hist.text.includes(dish.name), `回喂不是她吃，不该进她自己的账：${hist.text.slice(0, 200)}`);
  assert.ok(!events.some((e) => e.type === 'feast.together' && e.meta.kind === 'feed'), '她这边扣的动作没有事件');

  // 主人回应：接过来 → 推一条 back，让**她**知道
  const ok = await world.replyTogether(true);
  assert.equal(ok.ok, true, ok.message);
  const ev = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'back').at(-1);
  assert.ok(ev, '接住了要告诉她');
  assert.equal(ev.meta.accepted, true);
  assert.ok(ev.text.includes(dish.name), ev.text.slice(0, 120));

  const none = await world.replyTogether(false);
  assert.equal(none.ok, false, '没有等着回应的那条了');
  await world.stop();
});

test('一起吃饭：接住她的邀请会开席并告诉她；「今天不了」只是收条子、不推事件', async () => {
  const { world, events, tools } = await makeWorld();
  await tools.feast_together({ action: 'invite' });
  const acc = await world.acceptTogether();
  assert.equal(acc.ok, true, acc.message);
  assert.equal(acc.together.active, true);
  assert.equal(acc.together.starter, 'her', '这顿是她起的头');

  const ev = events.filter((e) => e.type === 'feast.together').at(-1);
  assert.equal(ev.meta.kind, 'invite');
  assert.equal(ev.meta.accepted, true);
  assert.ok(ev.text.includes('应'), `该告诉她主人应了：${ev.text.slice(0, 80)}`);
  await world.stop();
});

test('一起吃饭：她先收摊 / 主人散桌，都记下为什么', async () => {
  const { world, events, tools } = await makeWorld();
  await world.inviteTogether();
  const end = await world.endTogether();
  assert.equal(end.ok, true, end.message);
  assert.equal(end.together.active, false);
  assert.equal(end.together.lastEnd.why, 'owner');
  const ev = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'end').at(-1);
  assert.ok(ev, '散桌要告诉她');
  assert.ok(ev.text.includes('散'), ev.text.slice(0, 80));

  // 她那边收：不发事件（面板轮询看得到）
  await world.inviteTogether();
  const before = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'end').length;
  const her = await tools.feast_together({ action: 'end' });
  assert.ok(!her.failed, her.text);
  assert.equal(events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'end').length, before);
  await world.stop();
});

test('一起吃饭：到点自己散桌（主人没点、她也忘了），并告诉她一声', async () => {
  let t = NOON;
  const { world, events, runTick } = await makeWorld({ now: () => t, cfg: { togetherTTLMin: 5 } });
  await world.inviteTogether();
  t = NOON + 6 * 60_000;
  await runTick();

  const v = (await panel(world, 'together')).together;
  assert.equal(v.active, false, '到点该自己散桌');
  assert.equal(v.lastEnd.why, 'ttl');
  const ev = events.filter((e) => e.type === 'feast.together' && e.meta.kind === 'end').at(-1);
  assert.ok(ev, '到点收摊也该告诉她一声');
  assert.equal(ev.meta.why, 'ttl');
  await world.stop();
});

test('一起吃饭面板：随机推荐六道、排除桌上和本批菜，全部菜单可筛选分页', async () => {
  const { world } = await makeWorld();
  await world.inviteTogether();
  await world.feedDish('mapo-tofu');
  const first = await togetherPanel(world, 'suggest', [{ count: 6 }]);
  assert.equal(first.items.length, 6, '全库足够时推荐六道');
  assert.ok(!first.items.some((dish) => dish.id === 'mapo-tofu'), '桌上已有的菜不出现在推荐');
  assert.equal(new Set(first.items.map((dish) => dish.id)).size, 6, '推荐不重复');
  assert.ok(first.items.every((dish) => Number.isInteger(dish.eaten)), '带上吃过次数供标签显示');
  for (const category of new Set(first.items.map((dish) => dish.category))) {
    assert.ok(first.items.filter((dish) => dish.category === category).length <= 2, `类别 ${category} 不超过两道`);
  }
  const second = await togetherPanel(world, 'suggest', [{ count: 6, exclude: first.items.map((dish) => dish.id) }]);
  assert.ok(second.items.every((dish) => !first.items.some((old) => old.id === dish.id)), '换一批排除上一批');

  const query = await togetherPanel(world, 'list', [{ query: '麻婆豆腐', limit: 5, offset: 0 }]);
  assert.ok(query.items.some((dish) => dish.name === '麻婆豆腐'));
  assert.equal(query.offset, 0);
  const pageSize = lib.cuisines.length;
  const page1 = await togetherPanel(world, 'list', [{ limit: pageSize, offset: 0 }]);
  const page2 = await togetherPanel(world, 'list', [{ limit: pageSize, offset: page1.items.length }]);
  assert.equal(page1.items.length, pageSize);
  assert.equal(page2.items.length, pageSize);
  assert.equal(page2.offset, page1.items.length);
  assert.ok(!page1.items.some((dish) => dish.id === page2.items[0].id), '翻页不重复第一道');
  assert.ok(page1.items.every((dish) => Array.isArray(dish.tasteTags) && dish.tasteTags.length <= 2));
  assert.ok(page1.items.every((dish) => !Object.hasOwn(dish, 'taste')));
  await world.stop();
});

test('默认菜单顺序按日期稳定混排并优先日常菜系，分页连续无重复漏项', async () => {
  let now = NOON;
  const { world } = await makeWorld({ now: () => now });
  const readAll = async () => {
    const result = [];
    for (let offset = 0; offset < lib.dishes.length; offset += 53) {
      result.push(...(await togetherPanel(world, 'list', [{ limit: 53, offset }])).items);
    }
    return result;
  };
  const first = await readAll();
  const repeated = await readAll();
  assert.deepEqual(first.map((dish) => dish.id), repeated.map((dish) => dish.id), '同日分页顺序必须确定');
  assert.equal(new Set(first.map((dish) => dish.id)).size, lib.dishes.length, '分页结果完整且无重复');
  assert.ok(first.slice(0, 80).every((dish) => !['非洲菜', '南欧菜', '东欧菜', '中欧菜'].includes(dish.cuisine)));
  assert.ok(first.every((dish) => Array.isArray(dish.tasteTags) && dish.tasteTags.length <= 2));
  now += 24 * 60 * 60_000;
  const nextDay = await readAll();
  assert.notDeepEqual(first.map((dish) => dish.id), nextDay.map((dish) => dish.id), '跨日应轮换同菜系顺序');
  const african = await togetherPanel(world, 'list', [{ cuisine: '非洲菜', limit: 60 }]);
  assert.ok(african.items.length > 0 && african.items.every((dish) => dish.cuisine === '非洲菜'));
  const exact = await togetherPanel(world, 'list', [{ query: '麻婆豆腐', limit: 5 }]);
  assert.equal(exact.items[0].name, '麻婆豆腐');
  await world.stop();
});

test('一起吃饭推送失败时明确回报状态已保存', async () => {
  let fail = false;
  const { world, events } = await makeWorld({ pushEvent: async (event, opts, seen) => {
    if (fail) return false;
    seen.push({ ...event, opts });
    return event;
  } });
  fail = true;
  const invited = await world.inviteTogether();
  assert.deepEqual({ ok: invited.ok, saved: invited.saved }, { ok: false, saved: true });
  assert.equal(invited.message, '已记下开席状态，但通知她失败，请稍后重试或直接在聊天里叫她。');
  assert.equal(invited.together.active, true);
  assert.equal(events.length, 0);
  await world.stop();

  fail = false;
  const second = await makeWorld({ pushEvent: async (event, opts, seen) => {
    if (fail) return { ok: false, message: 'test rejection' };
    seen.push({ ...event, opts });
    return event;
  } });
  await second.tools.feast_together({ action: 'invite' });
  fail = true;
  const accepted = await second.world.acceptTogether();
  assert.equal(accepted.ok, false);
  assert.equal(accepted.saved, true);
  assert.match(accepted.message, /已记下.*状态，但通知她失败/);
  assert.equal(accepted.together.active, true);
  await second.world.stop();
});

test('端菜推送失败时返回已保存的待吃状态', async () => {
  const { world } = await makeWorld({ pushEvent: async () => { throw new Error('offline'); } });
  const failed = await world.feedDish('mapo-tofu');
  assert.equal(failed.ok, false);
  assert.equal(failed.saved, true);
  assert.match(failed.message, /已记下.*状态，但通知她失败/);
  assert.equal(failed.pending?.id, 'mapo-tofu');
  await world.stop();
});

test('一起吃饭：她那份吃完不再立刻散桌，空桌留宽限可以再加一道', async () => {
  let t = NOON;
  const { world, events, tools, runTick } = await makeWorld({ now: () => t, cfg: { togetherEmptyGraceMin: 15 } });
  await world.inviteTogether();
  await world.feedDish(lib.dishes[0].id);   // 桌上摆一道（复用 served）
  await tools.feast_eat({});                // 吃掉这唯一一道

  t = NOON + 60_000;
  await runTick();
  let v = (await panel(world, 'together')).together;
  assert.equal(v.active, true, '刚吃完不该立刻散桌');
  assert.equal(v.empty, true, '空桌应进入等她/等主人加菜的状态');
  assert.ok(v.emptyLeftMin > 0, '宽限还剩几分钟');

  // 宽限内再加一道：这一顿继续，空桌状态撤掉。
  await world.feedDish(lib.dishes[1].id);
  v = (await panel(world, 'together')).together;
  assert.equal(v.active, true);
  assert.equal(v.empty, false, '加菜后不该还挂着空桌等待');

  // 再吃掉、等过宽限：这时才散，而且是 finished。
  await tools.feast_eat({});
  t = NOON + 2 * 60_000;
  await runTick();                          // 这一拍才记下空桌起点
  v = (await panel(world, 'together')).together;
  assert.equal(v.active, true, '空桌起点刚记下，不该马上散');
  t = NOON + 18 * 60_000;                   // 空桌之后过了 16 分钟
  await runTick();
  v = (await panel(world, 'together')).together;
  assert.equal(v.active, false, '宽限过了该散桌');
  assert.equal(v.lastEnd.why, 'finished');
  assert.ok(!events.some((e) => e.type === 'feast.together' && e.meta.kind === 'end'),
    '吃完了不重复推一条（她刚在吃菜的回执里看到了）');
  await world.stop();
});

test('一起吃饭：没开席时，喂/自己吃/摊牌这几件事都不该静默地做出效果', async () => {
  const { world } = await makeWorld();
  const dish = lib.dishes[0];
  assert.equal((await world.biteTogether(dish.id)).ok, false, '没开席不该能喂');
  assert.equal((await world.takeTogether({ note: '在啃面包' })).ok, false, '没开席不该能记自己吃的');
  assert.equal((await world.endTogether()).ok, false, '没开席没什么可散的');
  assert.equal((await world.replyTogether(true)).ok, false, '她还没分过什么');
  assert.equal((await world.acceptTogether()).ok, false, '她没有挂着邀请');
  await world.stop();
});

test('启动时只补宿主传入配置中缺失的键，已有值不覆盖', async () => {
  const { FeastWorld } = await import('../src/world.js');
  const dir = await tempDir('cfgfill-', TMP_ROOT);
  // 只给两个键，模拟一份「历来没补齐」的老配置。
  const cfg = { enabled: true, mealSlots: '9:00' };
  const persisted = [];
  const world = new FeastWorld({
    cfg,
    dataDir: dir,
    timezone: 'Asia/Shanghai',
    now: () => Date.parse('2026-11-05T12:05:00+08:00'),
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
    persist: (patch) => { persisted.push(patch); Object.assign(cfg, patch); },
  });
  await world.start({ log: { info() {}, warn() {} }, async pushEvent(e) { return e; } });

  assert.equal(persisted.length, 1, '该 persist 一次（只补不缺的时候不该调）');
  const patch = persisted[0];
  const missing = Object.keys(DEFAULTS).filter((k) => k !== 'enabled' && !(k in { enabled: true, mealSlots: '9:00' }));
  assert.deepEqual(Object.keys(patch).sort(), missing.sort(),
    `该只补缺的那 ${missing.length} 个键`);
  // 用户已有的值不能被覆盖
  assert.ok(!('mealSlots' in patch), '用户填过的 mealSlots 不该被写回去');
  assert.ok(!('enabled' in patch), 'enabled 归部署管，不在这里写');
  // 补进去的值就是默认值
  assert.equal(patch.lifeEnabled, DEFAULTS.lifeEnabled);
  assert.equal(patch.lifeWardrobeOn, DEFAULTS.lifeWardrobeOn);
  await world.stop();

  // 已经齐了的情况：再起一个 World，不该再 persist。
  assert.equal(patch.lifePlaceSource, 'off');
  const full = { ...DEFAULTS, ...patch, enabled: true };
  const more = [];
  const w2 = new FeastWorld({
    cfg: full,
    dataDir: dir,
    timezone: 'Asia/Shanghai',
    now: () => Date.parse('2026-11-05T12:05:00+08:00'),
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
    persist: (p) => { more.push(p); },
  });
  await w2.start({ log: { info() {}, warn() {} }, async pushEvent(e) { return e; } });
  assert.equal(more.length, 0, '配置已经齐全时不该写盘');
  await w2.stop();

  // 没有 persist（dry-mount / describe 生成）也不能炸。
  const w3 = new FeastWorld({
    cfg: { enabled: true },
    dataDir: dir,
    timezone: 'Asia/Shanghai',
    now: () => Date.now(),
    random: () => 0.5,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
  });
  await w3.start({ log: { info() {}, warn() {} }, async pushEvent(e) { return e; } });
  assert.equal(w3.cfg.lifeEnabled, DEFAULTS.lifeEnabled, '没有 persist 时照样按默认值跑');
  assert.equal(w3.cfg.lifePlaceSource, 'off');
  await w3.stop();
});

test('宿主已合并默认值时不补写配置，保留 false、零和空字符串', async () => {
  const dataDir = await tempDir('mergedcfg-', TMP_ROOT);
  const cfg = { ...DEFAULTS, enabled: true, lifePlaceSource: 'off', lifeFreeGraceMin: 0, lifeFreeMenu: '' };
  const writes = [];
  const world = feastDefinition.create({
    cfg, dataDir, timezone: TZ,
    persist: (patch) => writes.push(patch),
  });
  await world.start({ log: { info() {}, warn() {} }, async pushEvent(event) { return event; } });
  assert.equal(writes.length, 0);
  assert.equal(world.cfg.lifePlaceSource, 'off');
  assert.equal(world.cfg.lifeFreeGraceMin, 0);
  assert.equal(world.cfg.lifeFreeMenu, '');
  assert.equal(world.cfg.lifeEnabled, DEFAULTS.lifeEnabled);
  await world.stop();
});

test('默认值持久化失败仍可启动，不把磁盘缺键误报为界面故障', async () => {
  const dataDir = await tempDir('failedcfg-', TMP_ROOT);
  const warnings = [];
  const world = new FeastWorld({
    cfg: { enabled: true, lifePlaceSource: 'off' }, dataDir, timezone: TZ,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
    persist: async () => { throw new Error('模拟配置写入失败'); },
  });
  await world.start({ log: { info() {}, warn(message) { warnings.push(message); } }, async pushEvent(event) { return event; } });
  assert.equal(world.cfg.lifePlaceSource, 'off');
  assert.equal(world.cfg.lifeEnabled, DEFAULTS.lifeEnabled);
  assert.ok(warnings.some((message) => message.includes('运行时仍使用默认值')));
  assert.ok(!warnings.some((message) => message.includes('界面')));
  await world.stop();
});

test('面板与配置声明齐全', async () => {
  const { world } = await makeWorld();
  const zh = world.webUi('zh');
  assert.equal(zh.label, '鱼的每一天');
  assert.ok(zh.config[0].schema.properties['worlds.feast.mealReminder'], '缺饭点开关');
  assert.ok(zh.config[0].schema.properties['worlds.feast.mealSlots']);
  for (const language of ['zh', 'en']) {
    const groups = world.webUi(language).config;
    const props = groups.flatMap(g => Object.entries(g.schema.properties));
    const properties = Object.fromEntries(props);
    for (const [key, zhUnit, enUnit] of [
      ['mealGraceMin', '分钟', 'min'], ['tickSec', '秒', 'sec'],
      ['menuSize', '道', 'dishes'], ['togetherMaxInvites', '次', 'times'],
    ]) {
      assert.equal(properties[`worlds.feast.${key}`]['x-suffix'].trim(), language === 'en' ? enUnit : zhUnit);
    }
    if (language === 'en') {
      const zhProperties = Object.fromEntries(zh.config.flatMap((group) => Object.entries(group.schema.properties)));
      const translatedUnits = { 分钟: 'min', 秒: 'sec', '%': '%', 道: 'dishes', 次: 'times' };
      for (const [key, field] of props.filter(([, field]) => field['x-suffix'])) {
        assert.doesNotMatch(field['x-suffix'], /[\u3400-\u9fff]/, `${key} still has a Chinese unit`);
        assert.equal(field['x-suffix'].trim(), translatedUnits[zhProperties[key]['x-suffix'].trim()], key);
      }
    }
    const freeGroup = groups.find(g => g.id.endsWith(':free'));
    assert.ok(freeGroup?.schema.properties['worlds.feast.lifePlaceSource']);
    const sourceField = freeGroup.schema.properties['worlds.feast.lifePlaceSource'];
    assert.deepEqual([...sourceField.enum].sort(), ['off', 'story']);
    assert.equal(sourceField['x-hot'], true);
    assert.ok(!props.some(([key]) => /\.(lifeFreeFunOn|lifeFreeMapOn|lifeStoryOn)$/.test(key)));
    const field = world.webUi(language).config[0].schema.properties['worlds.feast.selfCooked'];
    assert.equal(field.type, 'boolean');
    assert.equal(field['x-hot'], true);
    assert.ok(field.title && field.description);
  }
  assert.ok(zh.promptDocs[0].role === 'envPrompt');
  // 每个 DEFAULTS 键（enabled 除外，它归宿主管）都必须出现在某一张配置卡里，
  // 且卡里不许冒出 DEFAULTS 没有的键。config.js 的注释一直声称有这条守门，
  // 其实没写——0.7.3 补上，免得以后加配置项漏归类还以为会被拦。
  const K = 'worlds.feast.';
  const cardPaths = new Set();
  for (const g of zh.config) for (const p of Object.keys(g.schema.properties)) cardPaths.add(p);
  const defaultPaths = Object.keys(DEFAULTS).filter((k) => k !== 'enabled').map((k) => `${K}${k}`);
  for (const p of defaultPaths) assert.ok(cardPaths.has(p), `${p} 没进任何一张配置卡`);
  for (const p of cardPaths) assert.ok(defaultPaths.includes(p), `${p} 在卡里但 DEFAULTS 没有`);
  const desc = await import('../src/definition.js');
  assert.equal(desc.feastDefinition.id, 'feast');
  // 工具数从声明算：加工具时这里不该再红一次。
  assert.equal(desc.feastDefinition.describe.tools.length, FEAST_TOOL_DECLS.length,
    'describe 里的工具数和声明对不上（跑 node tools/make-describe.mjs 重生）');
  // 事件清单也从 config.js 的 EVENT_* 常量算：再加事件时这里不该再红一次（不变式 3）。
  // 之前这里手写了 4 个常量，等于没算——加 feast.life.* 就红了一次。
  const declared = Object.entries(config).filter(([k]) => k.startsWith('EVENT_'))
    .map(([, v]) => v).sort();
  assert.deepEqual([...desc.feastDefinition.describe.events.map((e) => e.type)].sort(), declared,
    'describe 里的事件和 config.js 声明的对不上');
  await world.stop();
});

test('损坏的主记录保留生活首页恢复入口，停止不会用空记录覆盖原档', async () => {
  const dataDir = await tempDir('broken-state-', TMP_ROOT);
  await mkdir(join(dataDir, 'feast'), { recursive: true });
  const file = join(dataDir, 'feast', 'state.json');
  const broken = '{"eaten": [broken';
  await writeFile(file, broken, 'utf8');
  const { world, tools } = await makeWorld({ dataDir });
  const home = await world.webUi().invoke('today', 'list', []);
  assert.ok(home.storageIssues.some((issue) => issue.key === 'state'));
  const eat = await tools.feast_eat({ dish: '麻婆豆腐' });
  assert.equal(eat.failed, true);
  assert.match(eat.text, /今天面板/);
  await world.stop();
  assert.equal(await readFile(file, 'utf8'), broken);
});

test('主记录损坏后清库失败保留原档和有效备份，仍可从首页恢复', async () => {
  const seeded = await makeWorld();
  const eaten = await seeded.tools.feast_eat({ dish: '麻婆豆腐' });
  assert.ok(!eaten.failed, eaten.text);
  await seeded.world.stop();
  const file = seeded.world.stateFile();
  const backup = `${file}.bak`;
  const beforeBackup = await readFile(backup, 'utf8');
  const broken = '{"eaten": [broken';
  await writeFile(file, broken, 'utf8');

  const { world, tools } = await makeWorld({ dataDir: seeded.dataDir });
  try {
    const storage = world.webUi('zh').storage.find((item) => item.key === 'state');
    await assert.rejects(() => storage.clear());
    assert.equal(await readFile(file, 'utf8'), broken);
    assert.equal(await readFile(backup, 'utf8'), beforeBackup, '清库失败不能删掉唯一有效备份');
    const home = await world.webUi('zh').invoke('today', 'list', []);
    assert.equal(home.storageIssues.find((issue) => issue.key === 'state')?.backupAvailable, true);
    const restored = await world.webUi('zh').invoke('today', 'recovery', [{ key: 'state', action: 'restore' }]);
    assert.equal(restored.ok, true, restored.message);
    assert.ok((await tools.feast_history({})).text.includes('吃过 1 回'));
  } finally {
    await world.stop();
  }
});

test('损坏的自定义套餐不会被当成空清单覆盖', async () => {
  const { world, dataDir } = await makeWorld();
  const file = join(dataDir, 'feast', 'combos.json');
  const broken = '{broken';
  await writeFile(file, broken, 'utf8');
  await assert.rejects(() => world.webUi().invoke('combo', 'list', []), /记录损坏/);
  await world.stop();
  assert.equal(await readFile(file, 'utf8'), broken);
});

test('state.json 备份被目录挡住时，工具和面板写操作失败不改状态，修复后只记一次', async () => {
  const cases = [
    {
      name: 'feast_eat', mode: 'tool',
      attempt: ({ tools }) => tools.feast_eat({ dish: 'dongpo-pork' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.eaten.filter((entry) => entry.id === 'dongpo-pork').length, 1);
        assert.equal(state.counts['dongpo-pork'], 1);
      },
    },
    {
      name: 'feast_reaction', mode: 'tool',
      attempt: ({ tools }) => tools.feast_reaction({ action: 'like', note: '备份恢复后只记一遍' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.reactions.filter((entry) => entry.note === '备份恢复后只记一遍').length, 1);
      },
    },
    {
      name: 'feast_skip', mode: 'tool',
      attempt: ({ tools }) => tools.feast_skip({ reason: '今天不饿' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.skippedDay, '2026-11-05');
      },
    },
    {
      name: 'feedDish', mode: 'reject',
      attempt: ({ world }) => world.feedDish('creme-brulee'),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.deepEqual(state.served.ids, ['creme-brulee']);
        assert.equal(events.filter((event) => event.type === 'feast.feed').length, 1);
      },
    },
    {
      name: 'menu.retract', mode: 'reject',
      setup: async ({ world }) => { await world.feedDish('mapo-tofu'); },
      attempt: ({ world }) => panel(world, 'retract'),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.served, null);
        assert.equal(events.filter((event) => event.type === 'feast.feed').length, 1,
          '撤回不应重复发送端菜事件');
      },
    },
    {
      name: 'feast_together invite', mode: 'tool',
      attempt: ({ tools }) => tools.feast_together({ action: 'invite' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.ok(state.together.invite);
        assert.deepEqual(state.together.invites, { day: '2026-11-05', n: 1 }, '失败那次不能先扣邀请名额');
      },
    },
    {
      name: 'feast_together feed', mode: 'tool',
      attempt: ({ tools }) => tools.feast_together({ action: 'feed', dish: 'mapo-tofu' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.back.filter((entry) => entry.id === 'mapo-tofu').length, 1);
        assert.equal(state.together.at > 0, true);
      },
    },
    {
      name: 'feast_together end', mode: 'tool',
      setup: async ({ world, tools }) => {
        await tools.feast_together({ action: 'invite' });
        await world.acceptTogether();
      },
      attempt: ({ tools }) => tools.feast_together({ action: 'end', note: '先收摊' }),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.at, 0);
        assert.equal(state.together.lastEnd.why, 'her');
        assert.equal(state.together.invites.n, 1, '结束不应额外消耗邀请名额');
      },
    },
    {
      name: 'menu.invite', mode: 'reject',
      attempt: ({ world }) => panel(world, 'invite', [{ note: '一起吃点' }]),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.at > 0, true);
        assert.equal(state.together.starter, 'owner');
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.kind === 'invite').length, 1);
      },
    },
    {
      name: 'menu.bite', mode: 'reject',
      setup: async ({ world }) => { await world.inviteTogether(); },
      attempt: ({ world }) => panel(world, 'bite', ['mapo-tofu']),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.eaten.filter((entry) => entry.id === 'mapo-tofu' && entry.bite).length, 1);
        assert.equal(state.together.bites.filter((entry) => entry.id === 'mapo-tofu').length, 1);
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.kind === 'bite').length, 1);
      },
    },
    {
      name: 'menu.take', mode: 'reject',
      setup: async ({ world }) => { await world.inviteTogether(); },
      attempt: ({ world }) => panel(world, 'take', [{ note: '在啃面包' }]),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.ownerAte.filter((entry) => entry.note === '在啃面包').length, 1);
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.kind === 'owner-ate').length, 1);
      },
    },
    {
      name: 'menu.accept', mode: 'reject',
      setup: async ({ tools }) => { await tools.feast_together({ action: 'invite' }); },
      attempt: ({ world }) => panel(world, 'accept'),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.at > 0, true);
        assert.equal(state.together.invite, null);
        assert.equal(state.together.invites.n, 1);
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.accepted === true).length, 1);
      },
    },
    {
      name: 'menu.decline', mode: 'reject',
      setup: async ({ tools }) => { await tools.feast_together({ action: 'invite' }); },
      attempt: ({ world }) => panel(world, 'decline'),
      verify: async ({ world }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.invite, null);
        assert.equal(state.together.invites.n, 1, '收掉邀请不应释放或重复扣名额');
      },
    },
    {
      name: 'menu.reply', mode: 'reject',
      setup: async ({ tools }) => { await tools.feast_together({ action: 'feed', dish: 'mapo-tofu' }); },
      attempt: ({ world }) => panel(world, 'reply', [{ ok: true }]),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.back.filter((entry) => entry.id === 'mapo-tofu' && entry.ok === true).length, 1);
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.kind === 'back').length, 1);
      },
    },
    {
      name: 'menu.end', mode: 'reject',
      setup: async ({ world }) => { await world.inviteTogether(); },
      attempt: ({ world }) => panel(world, 'end'),
      verify: async ({ world, events }) => {
        const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
        assert.equal(state.together.at, 0);
        assert.equal(state.together.lastEnd.why, 'owner');
        assert.equal(events.filter((event) => event.type === 'feast.together' && event.meta.kind === 'end').length, 1);
      },
    },
  ];

  for (const entry of cases) {
    let now = NOON;
    const fixture = await makeWorld({ now: () => now, cfg: { togetherMaxInvites: 1 } });
    const { world, tools } = fixture;
    try {
      // Seed a valid state file before blocking its adjacent backup path.
      const seed = await tools.feast_eat({ dish: '麻婆豆腐' });
      assert.ok(!seed.failed, seed.text);
      now += 1; // Keep the seed meal strictly before any together session.
      await entry.setup?.(fixture);
      const beforeViews = await stateViews(world, tools);
      const beforeDisk = await readFile(world.stateFile(), 'utf8');
      const beforeEvents = structuredClone(fixture.events);
      const backup = `${world.stateFile()}.bak`;
      await rm(backup, { recursive: true, force: true });
      await mkdir(backup);

      if (entry.mode === 'reject') {
        await assert.rejects(() => entry.attempt(fixture), /备份/, `${entry.name} must expose the failed durable write`);
      } else {
        const failed = await entry.attempt(fixture);
        assert.equal(failed?.failed, true, `${entry.name} should report the blocked write as failed`);
        assert.match(failed.text, /备份/, `${entry.name}: failure should be the blocked backup`);
      }
      assert.equal(await readFile(world.stateFile(), 'utf8'), beforeDisk, `${entry.name}: disk changed on failure`);
      assert.deepEqual(await stateViews(world, tools), beforeViews, `${entry.name}: tool/panel view changed on failure`);
      assert.deepEqual(fixture.events, beforeEvents, `${entry.name}: failed write emitted an event`);

      await rm(backup, { recursive: true, force: true });
      const retried = await entry.attempt(fixture);
      assert.notEqual(retried?.failed, true, `${entry.name}: retry still failed: ${retried?.text}`);
      if (entry.mode === 'reject') assert.equal(retried.ok, true, `${entry.name}: retry was refused`);
      await entry.verify(fixture);
    } finally {
      await rm(`${world.stateFile()}.bak`, { recursive: true, force: true });
      await world.stop();
    }
  }
});

async function stateViews(world, tools) {
  const today = await world.webUi('zh').invoke('today', 'list', []);
  return {
    history: (await tools.feast_history({})).text,
    pending: (await panel(world, 'pending')).pending ?? null,
    together: (await panel(world, 'together')).together,
    mealStatus: today.reminders.meal.status,
  };
}

test('套餐面板：编辑时备份被挡不污染缓存或磁盘，修复后更新一次', async () => {
  const { world } = await makeWorld();
  try {
    const ui = world.webUi('zh');
    const saved = await ui.invoke('combo', 'save', [{ name: '原来的桌', dishes: ['mapo-tofu'] }]);
    assert.equal(saved.ok, true, saved.message);
    const file = join(world.dataDir, 'feast', 'combos.json');
    const beforeDisk = await readFile(file, 'utf8');
    const beforeList = await ui.invoke('combo', 'list', [{}]);
    const backup = `${file}.bak`;
    await rm(backup, { recursive: true, force: true });
    await mkdir(backup);

    await assert.rejects(() => ui.invoke('combo', 'save', [{
      id: saved.combo.id, name: '编辑后的桌', dishes: ['mapo-tofu', 'dongpo-pork'],
    }]));
    assert.equal(await readFile(file, 'utf8'), beforeDisk);
    const afterFailure = await ui.invoke('combo', 'list', [{}]);
    assert.deepEqual(afterFailure.custom, beforeList.custom, '失败的编辑不应污染内存中的套餐');

    await rm(backup, { recursive: true, force: true });
    const edited = await ui.invoke('combo', 'save', [{
      id: saved.combo.id, name: '编辑后的桌', dishes: ['mapo-tofu', 'dongpo-pork'],
    }]);
    assert.equal(edited.ok, true, edited.message);
    const afterRetry = await ui.invoke('combo', 'list', [{}]);
    assert.equal(afterRetry.custom.length, 1);
    assert.equal(afterRetry.custom[0].name, '编辑后的桌');
    assert.deepEqual(afterRetry.custom[0].picked, ['mapo-tofu', 'dongpo-pork']);
    const stored = JSON.parse(await readFile(file, 'utf8'));
    assert.equal(stored.combos.filter((combo) => combo.id === saved.combo.id).length, 1);
    assert.equal(stored.combos[0].name, '编辑后的桌');
  } finally {
    await rm(join(world.dataDir, 'feast', 'combos.json.bak'), { recursive: true, force: true });
    await world.stop();
  }
});

test('askReaction 关闭时，吃饭和主人端菜正文不要求她告诉主人味道', async () => {
  const { world, tools, events } = await makeWorld({ cfg: { askReaction: false } });
  const ate = await tools.feast_eat({ dish: '麻婆豆腐' });
  assert.ok(!ate.failed, ate.text);
  assert.ok(!ate.text.includes('跟主人说'), ate.text);
  const selected = await tools.feast_combo({ dishes: ['mapo-tofu', 'dongpo-pork'] });
  assert.ok(!selected.failed, selected.text);
  assert.ok(!selected.text.includes('跟主人说'), selected.text);

  await world.feedDish('mapo-tofu');
  const feedText = events.find((event) => event.type === 'feast.feed')?.text ?? '';
  assert.ok(feedText, '主人端菜事件缺失');
  assert.ok(!feedText.includes('跟主人说'), feedText);

  await world.feedCombo({ id: 'test-table', name: '测试桌' }, [lib.byId.get('mapo-tofu'), lib.byId.get('dongpo-pork')], 'ask-off');
  const tableText = events.find((event) => event.type === 'feast.table')?.text ?? '';
  assert.ok(tableText, '主人端桌事件缺失');
  assert.ok(!tableText.includes('跟主人说'), tableText);
  await world.stop();
});

test('紧凑吃饭回执保留自选与亲手做区分，主人投喂不受 selfCooked 影响', async () => {
  const { world, tools } = await makeWorld({ cfg: { feastTerseReceipts: true, selfCooked: false } });
  try {
    const selected = await tools.feast_eat({ dish: '麻婆豆腐' });
    assert.ok(selected.text.includes('麻婆豆腐'), selected.text);
    assert.ok(selected.text.includes('自己选菜只表示选来吃，不代表亲手做'), selected.text);

    world.cfg.selfCooked = true;
    const cooked = await tools.feast_eat({ dish: '东坡肉' });
    assert.ok(cooked.text.includes('你亲手做的：东坡肉'), cooked.text);
    assert.ok(!cooked.text.includes('不代表亲手做'), cooked.text);

    await world.feedDish('mapo-tofu');
    const owner = await tools.feast_eat({});
    assert.ok(owner.text.includes('主人端来的：麻婆豆腐'), owner.text);
    assert.ok(!owner.text.includes('亲手做'), owner.text);
  } finally {
    await world.stop();
  }
});

test('feastTerseReceipts 默认关闭；开启后 feast_eat/menu/combos/life_view 回执明显缩短且保留关键事实', async () => {
  assert.equal(DEFAULTS.feastTerseReceipts, false);

  const schemaChars = FEAST_TOOL_DECLS.reduce(
    (sum, decl) => sum + JSON.stringify({ name: decl.name, description: decl.description, parameters: decl.parameters }).length,
    0,
  );
  assert.equal(new Set(FEAST_TOOL_DECLS.map((d) => d.name)).size, FEAST_TOOL_DECLS.length);
  assert.ok(schemaChars < 6400, `Schema 总长应低于 6400，实测 ${schemaChars}`);

  const off = await makeWorld({ cfg: { feastTerseReceipts: false } });
  const on = await makeWorld({ cfg: { feastTerseReceipts: true } });
  try {
    const eatOff = await off.tools.feast_eat({ dish: '麻婆豆腐' });
    const eatOn = await on.tools.feast_eat({ dish: '麻婆豆腐' });
    assert.ok(!eatOff.failed && !eatOn.failed);
    assert.ok(eatOn.text.length < eatOff.text.length * 0.65, `eat 紧凑版未明显缩短：${eatOn.text.length} vs ${eatOff.text.length}`);
    assert.ok(eatOn.text.includes('麻婆豆腐') && eatOn.text.includes('主味：'));

    const menuOff = await off.tools.feast_menu({ cuisine: '川菜' });
    const menuOn = await on.tools.feast_menu({ cuisine: '川菜' });
    assert.ok(menuOn.text.length < menuOff.text.length * 0.6, `menu 紧凑版未明显缩短：${menuOn.text.length} vs ${menuOff.text.length}`);
    assert.ok(menuOn.text.includes('川菜'));

    const combosOff = await off.tools.feast_combos({});
    const combosOn = await on.tools.feast_combos({});
    assert.ok(combosOn.text.length < combosOff.text.length * 0.75, `combos 紧凑版未明显缩短：${combosOn.text.length} vs ${combosOff.text.length}`);

    const viewOff = await off.tools.feast_life_view({ date: 'today' });
    const viewOn = await on.tools.feast_life_view({ date: 'today' });
    assert.ok(viewOn.text.length < viewOff.text.length * 0.85, `life_view 紧凑版未明显缩短：${viewOn.text.length} vs ${viewOff.text.length}`);
  } finally {
    await off.world.stop();
    await on.world.stop();
  }
});

test('ENV 提示为 fun_home_room 保留可选同步时机与约束，activity 依赖会话 schema', async () => {
  const prompt = await readFile(join(HERE, '..', 'src', 'ENV_PROMPT.md'), 'utf8');
  assert.match(prompt, /fun_home_room/);
  assert.match(prompt, /会话有fun_home_room时，主对话开启\/切换日常活动或回应feast.life.moment时同步姿势与短备注/);
  assert.match(prompt, /无工具跳过/);
  assert.match(prompt, /同一活动延续不重复调/);
  for (const activity of ['sleeping', 'reading', 'watching', 'gaming', 'painting', 'cooking', 'cards', 'chatting', 'looking_outside', 'idle']) {
    assert.ok(!prompt.includes(`\`${activity}\``), `不应复读 activity: ${activity}`);
  }
});

test('life moment 与活动工具描述温和引导可选房间姿势同步', async () => {
  const event = feastDefinition.describe.events.find(({ type }) => type === 'feast.life.moment');
  assert.ok(event);
  assert.match(event.description.zh, /fun_home_room/);
  assert.match(event.description.en, /fun_home_room/);
  for (const name of ['feast_life_start', 'feast_life_adjust']) {
    const tool = FEAST_TOOL_DECLS.find((item) => item.name === name);
    assert.ok(tool);
    assert.match(tool.description, /fun_home_room/);
  }

  const describe = JSON.parse(await readFile(join(HERE, '..', 'describe.json'), 'utf8'));
  const describedEvent = describe.events.find(({ type }) => type === 'feast.life.moment');
  assert.match(describedEvent.description.zh, /fun_home_room/);
  assert.match(describedEvent.description.en, /fun_home_room/);
  for (const name of ['feast_life_start', 'feast_life_adjust']) {
    const tool = describe.tools.find((item) => item.name === name);
    assert.ok(tool);
    assert.match(tool.description, /fun_home_room/);
  }
});

test('姿势同步引导不探测或读写其他扩展目录', async () => {
  for (const relativePath of ['src/ENV_PROMPT.md', 'src/world/tool-decls.js', 'src/definition.js']) {
    const content = await readFile(join(HERE, '..', relativePath), 'utf8');
    assert.doesNotMatch(content, /cortico-world-fun/i, relativePath);
  }
});

function historyResponse(state, method = 'list', { timezone = TZ, now = NOON } = {}) {
  return panelsRpcMethods.invoke.call({
    ensureStarted() {}, stateLoaded: true, state, lib, language: 'zh', timezone,
    now: () => now, foodContext: () => ({}),
  }, 'history', method, []);
}

test('history 热力手账：全量 14 天聚合不受 recent 40 条和 reactions 12 条截断，保留旧字段', async () => {
  const state = newState('2026-11-05');
  const first = Date.parse('2026-10-22T16:00:00Z');
  state.eaten = Array.from({ length: 55 }, (_, index) => ({
    id: 'mapo-tofu', name: '麻婆豆腐', at: index < 15 ? first + index : NOON - index,
    by: index % 2 ? 'owner' : 'self', miss: index === 0, bite: index === 1,
  }));
  state.counts = { 'mapo-tofu': 55 };
  state.reactions = Array.from({ length: 20 }, (_, index) => ({
    id: 'mapo-tofu', name: '麻婆豆腐', at: first + index, liked: index % 2 === 0, note: `感受 ${index}`,
  }));
  const before = structuredClone(state);
  const result = await historyResponse(state);
  assert.equal(result.total, 55);
  assert.equal(result.today, 40);
  assert.equal(result.known, 1);
  const recentLimit = 40;
  const heatmapWindow = 14;
  assert.equal(result.recent.length, recentLimit);
  assert.deepEqual(result.recent.map((entry) => entry.at), state.eaten.slice(-40).reverse().map((entry) => entry.at));
  assert.deepEqual(result.reactions, state.reactions.slice(-12).reverse());
  assert.ok(result.profile && result.top && result.favorites);
  assert.ok('balance' in result && 'season' in result);
  assert.equal(result.heatmapTimezone, TZ);
  assert.equal(result.heatmapDays.length, heatmapWindow);
  assert.deepEqual(result.heatmapDays.map((day) => day.date), [
    '2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29',
    '2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05',
  ]);
  assert.equal(result.heatmapDays[0].count, 15);
  assert.equal(result.heatmapDays[13].count, 40);
  assert.equal(result.heatmapDays.reduce((sum, day) => sum + day.count, 0), 55);
  assert.deepEqual(result.heatmapDays[0].meals, state.eaten.slice(0, 15));
  assert.deepEqual(result.heatmapDays[0].notes, state.reactions);
  assert.deepEqual(result.heatmapDays[1], { date: '2026-10-24', count: 0, meals: [], notes: [] });
  assert.deepEqual(await historyResponse(state, 'summary'), result);
  assert.deepEqual(state, before);
});

test('history 热力手账：世界时区午夜、夏令时与未来和非法时间过滤，独立感受按当日收录', async () => {
  for (const { timezone, now, first, midnight } of [
    { timezone: TZ, now: NOON, first: '2026-10-22T16:00:00Z', midnight: '2026-11-04T16:00:00Z' },
    { timezone: 'America/New_York', now: Date.parse('2026-11-05T12:00:00-05:00'), first: '2026-10-23T04:00:00Z', midnight: '2026-11-05T05:00:00Z' },
  ]) {
    const state = newState('2026-11-05');
    const timestamps = [Date.parse(first) - 1, Date.parse(first), Date.parse(midnight) - 1, Date.parse(midnight), now, now + 1,
      NaN, Infinity, -Infinity, 8_640_000_000_000_001, null, undefined, '', 'invalid', String(now)];
    state.eaten = timestamps.map((at, index) => ({ id: `meal-${index}`, name: '饭', at, by: 'self' }));
    state.reactions = timestamps.map((at, index) => ({ id: `note-${index}`, name: '汤', at, liked: null, note: '  原话  ' }));
    state.reactions.push({ id: 'blank', at: now, note: ' \n\t ' }, { id: 'missing', at: now });
    const result = await historyResponse(state, 'list', { timezone, now });
    assert.equal(result.heatmapDays[0].date, '2026-10-23');
    assert.equal(result.heatmapDays[13].date, '2026-11-05');
    assert.deepEqual(result.heatmapDays.map((day) => day.count), [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2]);
    assert.deepEqual(result.heatmapDays.flatMap((day) => day.meals).map((meal) => meal.id), ['meal-1', 'meal-2', 'meal-3', 'meal-4']);
    assert.deepEqual(result.heatmapDays.flatMap((day) => day.notes).map((note) => note.id), ['note-1', 'note-2', 'note-3', 'note-4']);
    assert.equal(result.heatmapDays[13].notes[0].note, '  原话  ');
  }
});

test('history 记忆留声：最新有效喜欢、真实原话与累计次数，缺库菜不伪造口味', async () => {
    const dishes = lib.dishes.slice(0, 4);
    const state = newState('2026-11-05');
    state.eaten = dishes.map((dish, index) => ({ id: dish.id, name: dish.name, at: NOON - index * 1000, by: 'self', bite: false, miss: false }));
    state.eaten.push({ id: 'retired-dish', name: '旧时的汤', at: NOON, by: 'owner', bite: false, miss: false });
    state.counts = Object.fromEntries(dishes.map((dish) => [dish.id, 12]));
    state.reactions = dishes.map((dish) => ({ id: dish.id, name: dish.name, liked: true, note: '最初的一句', at: NOON - 100 }));
    state.reactions.push(
      { id: dishes[0].id, liked: false, note: '今天不太合口味', at: NOON },
      { id: dishes[1].id, liked: null, note: '现在一般', at: NOON },
      { id: dishes[2].id, liked: true, note: '这口热汤让我想起了家', at: NOON - 200 },
      { id: dishes[2].id, liked: 'invalid', note: '不该盖掉有效记录', at: NOON + 1 },
      { id: 'retired-dish', name: '', liked: true, note: '', at: NOON },
      { id: 'never-eaten', liked: true, note: '没有吃过的依据', at: NOON },
    );
    const before = structuredClone(state);
    const history = await historyResponse(state);
    assert.deepEqual(history.favorites.map((entry) => entry.id), ['retired-dish', dishes[2].id, dishes[3].id]);
    assert.deepEqual(history.favorites[0], { id: 'retired-dish', name: '旧时的汤', cuisine: '', count: 1, note: '', at: NOON });
    assert.deepEqual(history.favorites[1], { id: dishes[2].id, name: dishes[2].name, cuisine: dishes[2].cuisine,
      count: 12, note: '这口热汤让我想起了家', at: NOON - 200 });
    assert.deepEqual(history.recent.find((entry) => entry.id === dishes[2].id).taste, dishes[2].taste);
    assert.equal('taste' in history.recent.find((entry) => entry.id === 'retired-dish'), false);
    assert.deepEqual(state, before);
    assert.deepEqual((await historyResponse(state, 'summary')).favorites, history.favorites);
});

test('history 记忆留声：最多六道、每道只出现一次，没有喜欢时为空', async () => {
    const state = newState('2026-11-05');
    assert.deepEqual((await historyResponse(state)).favorites, []);
    const dishes = lib.dishes.slice(0, 9);
    state.eaten = dishes.map((dish) => ({ id: dish.id, name: dish.name, at: NOON, by: 'self' }));
    state.reactions = dishes.map((dish, index) => ({ id: dish.id, liked: true, note: `真实原话 ${index}`, at: NOON + index }));
    state.reactions.push({ ...state.reactions.at(-1), note: '最近的一句' });
    const favorites = (await historyResponse(state)).favorites;
    assert.deepEqual(favorites.map((entry) => entry.id), dishes.slice(-6).reverse().map((dish) => dish.id));
    assert.equal(favorites[0].note, '最近的一句');
    assert.equal(favorites[0].count, 1);
});

test('menu 心愿单：旧档迁移、幂等切换持久化、交集筛选与详情，写操作不开放 GET', async () => {
  const first = await makeWorld();
  let restarted;
  try {
    await first.tools.feast_eat({ dish: 'mapo-tofu' });
    await first.tools.feast_reaction({ action: 'like', note: '原有的口味记忆' });
    await first.world.stop();
    const legacy = JSON.parse(await readFile(first.world.stateFile(), 'utf8'));
    delete legacy.wishlist;
    await writeFile(first.world.stateFile(), JSON.stringify(legacy), 'utf8');
    restarted = await makeWorld({ dataDir: first.dataDir });
    const { world, events } = restarted;
    const ui = world.webUi('zh');
    assert.ok(!ui.panels.find((panel) => panel.id === 'menu').getMethods.includes('wishlist'));
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, []);
    const before = normalizeState(legacy, '2026-11-05');
    const beforeEvents = events.length;
    const dish = lib.byId.get('mapo-tofu');
    for (let attempt = 0; attempt < 2; attempt += 1) {
      assert.deepEqual(await ui.invoke('menu', 'wishlist', [{ dishId: dish.id, wanted: true }]),
        { ok: true, wishlist: [dish.id], wishlisted: true });
    }
    const list = await ui.invoke('menu', 'list', [{ quick: 'wishlist', query: '豆腐', category: dish.category, cuisine: dish.cuisine }]);
    assert.deepEqual(list.items.map((entry) => entry.id), [dish.id]);
    assert.deepEqual(list.wishlist, [dish.id]);
    assert.equal(list.items[0].wishlisted, true);
    assert.equal(list.total, lib.dishes.length);
    const detail = await ui.invoke('menu', 'dish', [dish.id]);
    assert.equal(detail.dish.wishlisted, true);
    assert.deepEqual(detail.wishlist, [dish.id]);
    assert.deepEqual((await ui.invoke('menu', 'recommend', [{ quick: 'wishlist' }])).items.map((entry) => entry.id), [dish.id]);
    assert.equal((await ui.invoke('menu', 'random', [{ quick: 'wishlist' }])).dish.id, dish.id);
    assert.equal((await ui.invoke('menu', 'list', [{ quick: 'wishlist', cuisine: '粤菜' }])).matched, 0);
    assert.deepEqual(JSON.parse(await readFile(world.stateFile(), 'utf8')), { ...before, wishlist: [dish.id] });
    const reloaded = await ui.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }]);
    assert.equal(reloaded.ok, true);
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, [dish.id]);
    for (const opts of [{ dishId: dish.id }, { dishId: 'missing', wanted: true }, { dishId: dish.id, wanted: 'false' }, null]) {
      assert.equal((await ui.invoke('menu', 'wishlist', [opts])).ok, false);
    }
    await ui.storage.find((item) => item.key === 'state').clear();
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, [dish.id]);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      assert.equal((await ui.invoke('menu', 'wishlist', [{ dishId: dish.id, wanted: false }])).wishlisted, false);
    }
    assert.deepEqual(JSON.parse(await readFile(world.stateFile(), 'utf8')).wishlist, []);
    assert.equal((await ui.invoke('menu', 'list', [{ quick: 'wishlist' }])).matched, 0);
    assert.equal((await ui.invoke('menu', 'random', [{ quick: 'wishlist' }])).ok, false);
    assert.deepEqual((await ui.invoke('menu', 'recommend', [{ quick: 'wishlist' }])).items, []);
    assert.equal(events.length, beforeEvents);
  } finally { await first.world.stop(); await restarted?.world.stop(); }
});

test('menu 心愿单：保存失败不改内存或磁盘，100 道上限可移出再加入', async () => {
  const { world, tools } = await makeWorld();
  try {
    const ui = world.webUi('zh');
    await tools.feast_eat({ dish: 'mapo-tofu' });
    const before = await ui.invoke('history', 'list', []);
    const disk = await readFile(world.stateFile(), 'utf8');
    const backup = `${world.stateFile()}.bak`;
    await rm(backup, { force: true });
    await mkdir(backup);
    await assert.rejects(ui.invoke('menu', 'wishlist', [{ dishId: 'mapo-tofu', wanted: true }]));
    assert.deepEqual(await ui.invoke('history', 'list', []), before);
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, []);
    assert.equal(await readFile(world.stateFile(), 'utf8'), disk);
    await rmdir(backup);
    const state = JSON.parse(disk);
    state.wishlist = lib.dishes.slice(0, WISHLIST_LIMIT).map((dish) => dish.id);
    await writeFile(world.stateFile(), JSON.stringify(state), 'utf8');
    assert.equal((await ui.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }])).ok, true);
    const extra = lib.dishes[WISHLIST_LIMIT].id;
    assert.equal((await ui.invoke('menu', 'wishlist', [{ dishId: extra, wanted: true }])).ok, false);
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, state.wishlist);
    assert.equal((await ui.invoke('menu', 'wishlist', [{ dishId: state.wishlist[0], wanted: true }])).ok, true);
    assert.equal((await ui.invoke('menu', 'wishlist', [{ dishId: state.wishlist[0], wanted: false }])).ok, true);
    assert.equal((await ui.invoke('menu', 'wishlist', [{ dishId: extra, wanted: true }])).ok, true);
    assert.equal((await ui.invoke('menu', 'list', [{}])).wishlist.length, WISHLIST_LIMIT);
  } finally { await world.stop(); }
});

test('together 心愿单：list/suggest 保留原始顺序与失效项，菜单收藏可直接移出并持久化', async () => {
  const { world, tools, events } = await makeWorld();
  try {
    const ui = world.webUi('zh');
    assert.ok(!ui.panels.find((entry) => entry.id === 'together').getMethods.includes('wishlist'));
    for (const method of ['list', 'suggest']) {
      const result = await ui.invoke('together', method, []);
      assert.deepEqual(result.wishlist, []);
      assert.deepEqual(result.wishlistItems, []);
    }
    await tools.feast_eat({ dish: 'mapo-tofu' });
    const dish = lib.byId.get('mapo-tofu');
    await ui.invoke('menu', 'wishlist', [{ dishId: dish.id, wanted: true }]);
    const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    state.wishlist = ['retired-dish', dish.id];
    state.eaten.push({ id: 'retired-dish', name: '以前的菜', at: NOON, by: 'self', miss: false, bite: false });
    state.counts['retired-dish'] = 1;
    await writeFile(world.stateFile(), JSON.stringify(state), 'utf8');
    assert.equal((await ui.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }])).ok, true);
    const beforeEvents = events.length;
    const context = foodContext(state, lib.byId, { nowMs: NOON, tz: TZ });
    let wishlistItems;
    for (const [method, opts] of [['list', { query: '不存在的菜', limit: 1 }], ['suggest', { exclude: [dish.id], count: 1 }]]) {
      const result = await ui.invoke('together', method, [opts]);
      assert.deepEqual(result.wishlist, state.wishlist);
      assert.equal(result.wishlistItems.length, 2);
      assert.deepEqual(result.wishlistItems[0], {
        id: 'retired-dish', name: 'retired-dish', cuisine: '', category: '', tasteTags: [], insightTags: [],
        eaten: 1, unavailable: true,
      });
      assert.deepEqual(result.wishlistItems[1], {
        id: dish.id, name: dish.name, cuisine: dish.cuisine, category: dish.category,
        tasteTags: topTasteTags(dish.taste, 2), insightTags: dishInsightTags(dish, context),
        eaten: 1, unavailable: false,
      });
      assert.ok(Array.isArray(result.wishlistItems[1].insightTags));
      if (wishlistItems) assert.deepEqual(result.wishlistItems, wishlistItems);
      wishlistItems = result.wishlistItems;
      assert.ok(!result.items.some((entry) => entry.id === dish.id), '清单不受列表筛选和推荐排除影响');
      result.wishlist.push('local-only');
    }
    for (const opts of [null, { dishId: dish.id }, { dishId: dish.id, wanted: 'false' }, { dishId: 'retired-dish', wanted: true }]) {
      assert.equal((await ui.invoke('together', 'wishlist', [opts])).ok, false);
    }
    for (let attempt = 0; attempt < 2; attempt += 1) {
      assert.deepEqual(await ui.invoke('together', 'wishlist', [{ dishId: 'retired-dish', wanted: false }]),
        { ok: true, wishlist: [dish.id], wishlisted: false });
    }
    assert.deepEqual(JSON.parse(await readFile(world.stateFile(), 'utf8')), { ...state, wishlist: [dish.id] });
    assert.deepEqual((await ui.invoke('menu', 'list', [{}])).wishlist, [dish.id]);
    assert.deepEqual(await ui.invoke('together', 'wishlist', [{ dishId: dish.id, wanted: false }]),
      { ok: true, wishlist: [], wishlisted: false });
    assert.deepEqual((await ui.invoke('together', 'suggest', [])).wishlistItems, []);
    assert.equal(events.length, beforeEvents);
  } finally { await world.stop(); }
});

test('together 心愿单：复用菜单的添加上限、幂等与保存失败回滚契约', async () => {
  const { world } = await makeWorld();
  try {
    const ui = world.webUi('zh');
    const ids = lib.dishes.slice(0, WISHLIST_LIMIT).map((dish) => dish.id);
    await ui.invoke('together', 'wishlist', [{ dishId: ids[0], wanted: true }]);
    const state = JSON.parse(await readFile(world.stateFile(), 'utf8'));
    state.wishlist = ids;
    await writeFile(world.stateFile(), JSON.stringify(state), 'utf8');
    await ui.invoke('today', 'recovery', [{ key: 'state', action: 'reload' }]);
    const extra = lib.dishes[WISHLIST_LIMIT].id;
    assert.equal((await ui.invoke('together', 'wishlist', [{ dishId: extra, wanted: true }])).ok, false);
    assert.equal((await ui.invoke('together', 'wishlist', [{ dishId: ids[0], wanted: true }])).ok, true);
    const disk = await readFile(world.stateFile(), 'utf8');
    const backup = `${world.stateFile()}.bak`;
    await rm(backup, { force: true });
    await mkdir(backup);
    await assert.rejects(ui.invoke('together', 'wishlist', [{ dishId: ids[0], wanted: false }]));
    assert.deepEqual((await ui.invoke('together', 'list', [])).wishlist, ids);
    assert.equal(await readFile(world.stateFile(), 'utf8'), disk);
    await rmdir(backup);
    assert.equal((await ui.invoke('together', 'wishlist', [{ dishId: ids[0], wanted: false }])).ok, true);
    assert.equal((await ui.invoke('together', 'wishlist', [{ dishId: extra, wanted: true }])).ok, true);
    assert.deepEqual((await ui.invoke('menu', 'list', [])).wishlist, [...ids.slice(1), extra]);
  } finally { await world.stop(); }
});

test('饮食失败自包含候选、餐桌和可执行参数，未知 reaction 不回落且不写盘', async () => {
  const { world, tools, events } = await makeWorld();
  try {
    await tools.feast_eat({ dish: '麻婆豆腐' });
    await tools.feast_combo({ dishes: ['东坡肉', '焦糖布丁'] });
    const before = await readFile(world.stateFile(), 'utf8');
    const backup = await readFile(`${world.stateFile()}.bak`, 'utf8');
    const count = events.length;
    for (const [name, args] of [
      ['feast_reaction', { action: 'like', dish: '不存在的菜名' }],
      ['feast_reaction', { action: 'like', dish: '' }],
      ['feast_reaction', { action: 'wrong' }],
      ['feast_eat', { dish: '不存在的菜名' }],
      ['feast_eat', { dishes: ['麻婆豆腐', '不存在的菜名'] }],
      ['feast_eat', { dishes: '麻婆豆腐' }],
      ['feast_eat', { dishes: null }],
      ['feast_eat', { dishes: [] }],
      ['feast_eat', { dishes: Array(13).fill('麻婆豆腐') }],
      ['feast_eat', { dishes: ['麻婆豆腐', '  '] }],
      ['feast_eat', { dishes: ['麻婆豆腐', 1] }],
      ['feast_eat', { dishes: ['麻婆豆腐'], dish: '东坡肉' }],
      ['feast_eat', { dishes: ['麻婆豆腐'], dish: '' }],
      ['feast_eat', { dishes: ['麻婆豆腐'], cuisine: '川菜' }],
      ['feast_eat', { dishes: ['麻婆豆腐'], keyword: '辣' }],
      ['feast_taste', { dish: '不存在的菜名' }],
      ['feast_combo', { dishes: ['不存在的菜名'] }],
      ['feast_combo', { dishes: '麻婆豆腐' }],
      ['feast_combo', { dishes: [] }],
      ['feast_combo', { dishes: Array(13).fill('麻婆豆腐') }],
      ['feast_combo', { dishes: ['麻婆豆腐'], size: 2 }],
      ['feast_combo', { combo: '不存在的套餐' }],
      ['feast_combo', { cuisine: '不存在的菜系' }],
      ['feast_together', { action: 'feed' }],
      ['feast_together', { action: 'feed', dish: '不存在的菜名' }],
    ]) {
      const out = await tools[name](args);
      assert.equal(out.failed, true, name);
      assert.match(out.text, /失败原因：.*\n当前最新状态：.*\n下一步：/);
      assert.doesNotMatch(out.text, /feast_menu|重新查询|重新查看/);
      assert.ok(out.current.candidates.length > 0 && out.current.candidates.length <= 3);
      assert.deepEqual(out.current.table.map((dish) => dish.name), ['东坡肉', '焦糖布丁']);
      assert.equal(out.current.recentEaten.name, '麻婆豆腐');
      assert.ok(out.nextActions.length >= 1 && out.nextActions.length <= 2);
      for (const candidate of out.current.candidates) assert.equal(lib.byId.get(candidate.id).name, candidate.name);
      assert.equal(await readFile(world.stateFile(), 'utf8'), before);
      assert.equal(await readFile(`${world.stateFile()}.bak`, 'utf8'), backup);
    }
    assert.equal(events.length, count);
    const next = (await tools.feast_reaction({ action: 'like', dish: '不存在' })).nextActions[0];
    assert.ok(!(await tools[next.tool](next.args)).failed);
  } finally { await world.stop(); }
  const empty = await makeWorld();
  try {
    const out = await empty.tools.feast_reaction({ action: 'like' });
    assert.equal(out.failed, true);
    assert.equal(out.current.recentEaten, null);
    assert.equal(out.nextActions[0].tool, 'feast_eat');
    assert.ok(!(await empty.tools.feast_eat(out.nextActions[0].args)).failed);
    const filter = await empty.tools.feast_eat({ cuisine: '不存在的菜系' });
    assert.equal(filter.failed, true);
    assert.ok(!(await empty.tools.feast_eat(filter.nextActions[0].args)).failed);
  } finally { await empty.world.stop(); }
});

test('同吃冲突纯读且不建议撤邀请或绕过限额，失效邀请摘要不结算', async () => {
  const clock = { now: NOON };
  const { world, tools, events } = await makeWorld({ now: () => clock.now, cfg: { togetherMaxInvites: 1 } });
  try {
    await tools.feast_combo({ dishes: ['麻婆豆腐'] });
    await tools.feast_together({ action: 'invite' });
    const before = await readFile(world.stateFile(), 'utf8');
    const memory = JSON.parse(before);
    const count = events.length;
    const runtime = Object.assign({}, toolsFoodMethods, runtimeMethods, {
      state: structuredClone(memory), stateLoaded: true, lib, cfg: world.cfg, timezone: TZ,
      now: () => clock.now, random: () => 0.5,
      stateDraft() { return structuredClone(this.state); },
      save() { throw new Error('失败摘要禁止写盘'); },
      togetherSettle() { throw new Error('摘要禁止结算'); },
    });
    for (const action of ['invite', 'end', 'wrong']) {
      const out = await tools.feast_together({ action });
      assert.equal(out.failed, true);
      assert.match(out.current.together.status, /挂着邀请/);
      assert.equal(out.current.together.inviteLeftMin, world.cfg.togetherInviteMin);
      assert.equal(out.current.table[0].name, '麻婆豆腐');
      assert.equal(out.nextActions[0].action, 'chat');
      assert.ok(out.nextActions.every((next) => !next.tool));
      const direct = await runtime.togetherTool({ action });
      assert.equal(direct.failed, true);
      assert.equal(direct.nextActions[0].action, 'chat');
    }
    assert.equal(await readFile(world.stateFile(), 'utf8'), before);
    assert.deepEqual(runtime.state, memory);
    clock.now += (world.cfg.togetherInviteMin + 1) * 60_000;
    const capped = await tools.feast_together({ action: 'invite' });
    assert.equal(capped.failed, true);
    assert.equal(capped.current.together.invitedToday, 1);
    assert.equal(capped.current.together.maxInvites, 1);
    assert.equal(capped.current.together.status, '未开席');
    assert.match(capped.text, /今日不再主动发起，可等待或由主人问起/);
    assert.equal(capped.nextActions[0].action, 'wait');
    assert.equal(await readFile(world.stateFile(), 'utf8'), before);
    assert.equal((await runtime.togetherTool({ action: 'invite' })).nextActions[0].action, 'wait');
    assert.deepEqual(runtime.state, memory);
    assert.equal(events.length, count);
  } finally { await world.stop(); }
});

test('饮食读档失败不伪造空桌，saved 回执不提供普通重试', async () => {
  const dataDir = await tempDir('self-contained-broken-', TMP_ROOT);
  await mkdir(join(dataDir, 'feast'));
  const file = join(dataDir, 'feast', 'state.json');
  await writeFile(file, '{broken');
  const { world, tools } = await makeWorld({ dataDir });
  try {
    for (const name of ['feast_eat', 'feast_reaction', 'feast_together', 'feast_taste']) {
      const out = await tools[name]({ dish: '不存在', action: 'feed' });
      assert.equal(out.failed, true);
      assert.equal(out.current.available, false);
      assert.equal(out.current.table, undefined);
      assert.equal(out.current.recentEaten, undefined);
      assert.match(out.text, /读取失败/);
      if (name !== 'feast_taste') assert.equal(out.nextActions[0].action, 'recover');
    }
    assert.equal(await readFile(file, 'utf8'), '{broken');
  } finally { await world.stop(); }
  const healthy = await makeWorld();
  try {
    const { world, tools } = healthy;
    world.feedCombo = async () => ({ ok: false, saved: true, message: '推送失败，请稍后重试' });
    const saved = await tools.feast_combo({ dishes: ['麻婆豆腐'] });
    assert.equal(saved.failed, true);
    assert.equal(saved.saved, true);
    assert.equal(saved.ok, false);
    assert.equal(saved.current.saved, true);
    assert.equal(saved.nextActions[0].action, 'chat');
    assert.doesNotMatch(saved.text, /稍后重试/);
  } finally { await healthy.world.stop(); }
});

test('套餐修复候选遵守不喜欢过滤，空库和全排除时不伪造可调用菜品', async () => {
  const { world, tools } = await makeWorld();
  try {
    await tools.feast_combo({ dishes: ['麻婆豆腐'] });
    await tools.feast_reaction({ action: 'dislike', dish: '麻婆豆腐' });
    const out = await tools.feast_combo({ dishes: ['不存在'] });
    assert.ok(out.current.candidates.every((dish) => dish.id !== 'mapo-tofu'));
    assert.ok(!out.nextActions[0].args.dishes.includes('麻婆豆腐'));
    assert.ok(!(await tools.feast_combo(out.nextActions[0].args)).failed);
    const state = newState('2026-11-05');
    state.reactions.push({ id: 'mapo-tofu', liked: false, at: NOON, name: '麻婆豆腐' });
    const runtime = Object.assign({}, runtimeMethods, {
      state, stateLoaded: true, cfg: world.cfg, timezone: TZ, now: () => NOON, random: () => 0.5,
      lib: { ...lib, dishes: [lib.byId.get('mapo-tofu')] },
    });
    const excluded = foodToolFailure(runtime, 'feast_combo', {}, '配不出菜');
    assert.deepEqual(excluded.current.candidates, []);
    assert.equal(excluded.nextActions[0].action, 'wait');
    runtime.lib = { ...lib, dishes: [], byId: new Map() };
    const empty = foodToolFailure(runtime, 'feast_eat', {}, '菜品库是空的');
    assert.deepEqual(empty.current.candidates, []);
    assert.equal(empty.nextActions[0].action, 'wait');
  } finally { await world.stop(); }
});

await report();
