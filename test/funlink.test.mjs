/**
 * 「她自己的时间」↔ 娱乐时间（cortico-world-fun）联动测试。
 *
 * 宿主、定时器、时钟都是假的，照 life-world.test.mjs 的做法。
 * 临时目录由 harness 登记，文件结束时只清理本次创建的独立目录。
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { tempDir, test, report } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS, EVENT_LIFE_FREE } from '../src/config.js';
import { FUN_LINE, funMenuLine, withFunLine } from '../src/life/funlink.js';
import { LIFE_PLACE_SOURCES, placeLinks, resolvePlaceSource } from '../src/life/places.js';
import { linkedMenu, storyFreeHint } from '../src/life/storylink.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const TMP_ROOT = join(HERE, '.tmp');

const TZ = 'Asia/Shanghai';
const DAY = '2026-11-05';
/**
 * 21:05 落在模板「上班日」的 19:45–23:00「自己的时间」里，默认那一档会叫醒她。
 * 别用 14:05——那时模板写的是「上班」，`#freeTick` 会按设计判成「不算她的自由时间」
 * 而不叫（那是 0.7.1 为了避免把休息硬塞给正在上班的她加的）。
 */
const FREE_SLOT = Date.parse(`${DAY}T21:05:00+08:00`);

/**
 * 造一个「数据目录」：`<root>/data/home/companion`。
 *
 * 故意在旧读取路径放入外部配置，确认它不能控制本包提示。
 */
async function makeDataDir(configWorlds = null) {
  const root = await tempDir('funlink-', TMP_ROOT);
  const dataDir = join(root, 'data', 'home', 'companion');
  await mkdir(dataDir, { recursive: true });
  if (configWorlds !== null) {
    await writeFile(join(dataDir, '..', 'config.json'), JSON.stringify({ worlds: configWorlds }, null, 2), 'utf8');
  }
  return dataDir;
}

async function makeWorld({ now = () => FREE_SLOT, cfg = {}, dataDir } = {}) {
  const events = [];
  const ticks = [];
  const host = {
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(e, opts) {
      events.push({ ...e, opts });
      return { ...e, cursor: events.length };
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
      setTimeout: () => 1,
    },
  });
  await world.start(host);
  const tools = Object.fromEntries(world.tools().map((t) => [t.name, t.handler]));
  const runTick = async () => {
    for (const fn of ticks) await fn();
    await tools.feast_history({});
  };
  const freeEvents = () => events.filter((e) => e.type === EVENT_LIFE_FREE);
  return { world, host, events, tools, dataDir, runTick, freeEvents };
}

// --------------------------------------------------------------------------
// 纯函数
// --------------------------------------------------------------------------

test('funMenuLine：只由本包的 story/off 控制，默认关闭', () => {
  assert.equal(funMenuLine('a\nb', { lifePlaceSource: 'story' }), FUN_LINE);
  assert.equal(funMenuLine('a\nb'), '');
  assert.equal(funMenuLine('a\nb', { lifePlaceSource: 'off' }), '');
});

test('funMenuLine：菜单里已经有 fun_* 就不再叠一条', () => {
  const menu = '- 出去玩（fun_go）';
  assert.equal(funMenuLine(menu, { lifePlaceSource: 'story' }), '');
});

test('withFunLine：只追加，不改写用户原有的例子', () => {
  const menu = '- 出去转转\n- 发条动态';
  const out = withFunLine(menu, { lifePlaceSource: 'story' });
  assert.ok(out.startsWith(menu), '原有内容必须原样保留在前面');
  assert.ok(out.endsWith(FUN_LINE));
  // 结尾空白会被收掉，别出现空行
  assert.ok(!/\n\n/.test(out), `不该出现空行：${JSON.stringify(out)}`);
  assert.equal(withFunLine(menu), menu);
  assert.equal(withFunLine(menu, { lifePlaceSource: 'off' }), menu);
});

test('withFunLine：空菜单也不会拼出以换行开头的东西', () => {
  assert.equal(withFunLine('', { lifePlaceSource: 'story' }), FUN_LINE);
});

test('地点来源兼容旧开关，明确选择优先，非法值安全关闭', () => {
  assert.deepEqual(LIFE_PLACE_SOURCES, ['story', 'off']);
  assert.equal(resolvePlaceSource({ ...DEFAULTS, lifeStoryOn: true }), 'story');
  for (const lifePlaceSource of ['legacy', undefined, null]) {
    for (const [oldCfg, expected] of [
      [{}, 'off'],
      [{ lifeFreeFunOn: false }, 'off'],
      [{ lifeFreeFunOn: true }, 'off'],
      [{ lifeFreeMapOn: false }, 'off'],
      [{ lifeFreeFunOn: false, lifeFreeMapOn: false }, 'off'],
      [{ lifeStoryOn: true }, 'story'],
      [{ lifeStoryOn: false }, 'off'],
      [{ lifeStoryOn: 'true' }, 'off'],
      [{ lifeStoryOn: 1 }, 'off'],
      [{ lifeFreeFunOn: false, lifeStoryOn: true }, 'story'],
    ]) {
      const cfg = { lifePlaceSource, ...oldCfg };
      const before = { ...cfg };
      assert.equal(resolvePlaceSource(cfg), expected);
      assert.deepEqual(placeLinks(cfg), { story: expected === 'story', fun: expected === 'story' });
      assert.deepEqual(cfg, before);
    }
  }
  assert.deepEqual(placeLinks({ lifePlaceSource: 'story', lifeFreeFunOn: false }), { story: true, fun: true });
  assert.deepEqual(placeLinks({ lifePlaceSource: 'off', lifeStoryOn: true }), { story: false, fun: false });
  for (const lifePlaceSource of ['unknown', '', false, 0]) {
    assert.equal(resolvePlaceSource({ lifePlaceSource, lifeStoryOn: true }), 'off');
    assert.deepEqual(placeLinks({ lifePlaceSource, lifeStoryOn: true }), { story: false, fun: false });
  }
});

test('故事来源追加提示，保留旧用户手写工具且不重复地点路线', () => {
  const menu = '  - 手写 fun_go 与 map_look\n  ';
  const cfg = { lifePlaceSource: 'story', lifeFreeFunOn: false, lifeFreeMapOn: false };
  const linked = linkedMenu(menu, cfg);
  assert.equal(linked, `${menu}\n${storyFreeHint()}`);
  assert.equal(linkedMenu(linked, cfg), linked);
  assert.ok(!linked.includes(FUN_LINE));
  assert.equal(linkedMenu(menu), menu);
  assert.equal(linkedMenu(menu, { lifePlaceSource: 'off' }), menu);
});

test('故事来源在通用菜单后追加 FUN_LINE 与故事提示，重复拼接不叠加', () => {
  const menu = '  - 在家听歌\n  ';
  const cfg = { lifePlaceSource: 'story' };
  const linked = linkedMenu(menu, cfg);
  assert.equal(linked, `${menu}\n${FUN_LINE}\n${storyFreeHint()}`);
  assert.equal(linkedMenu(linked, cfg), linked);
});

// --------------------------------------------------------------------------
// 接缝：叫醒事件里到底有没有那一行
// --------------------------------------------------------------------------

test('手动选择 story：即使外部 fun 禁用也输出 FUN_LINE 与故事提示', async () => {
  const dataDir = await makeDataDir({ fun: { enabled: false }, feast: { enabled: true } });
  const { world, runTick, freeEvents } = await makeWorld({ dataDir, cfg: { lifePlaceSource: 'story' } });
  await runTick();
  const ev = freeEvents().at(-1);
  assert.ok(ev, '这一档应该叫醒她');
  assert.ok(ev.text.includes(storyFreeHint()), ev.text);
  assert.ok(ev.text.includes(FUN_LINE), ev.text);
  assert.doesNotMatch(ev.text, /\b(?:map_places|map_look)\b/);
  await world.stop();
});

test('新用户默认：即使外部 fun 启用也不输出 fun_* 或 story_* 提示', async () => {
  const dataDir = await makeDataDir({ fun: { enabled: true }, feast: { enabled: true } });
  const { world, runTick, freeEvents } = await makeWorld({ dataDir });
  await runTick();
  const ev = freeEvents().at(-1);
  assert.ok(ev, '这一档应该叫醒她');
  assert.equal(world.cfg.lifePlaceSource, 'off');
  assert.doesNotMatch(ev.text, /\b(?:fun_|story_)\w*|可选故事协作/);
  await world.stop();
});

test('外部 fun 禁用且本包未选择 story：也不出现 fun_*', async () => {
  const dataDir = await makeDataDir({ fun: { enabled: false } });
  const { world, runTick, freeEvents } = await makeWorld({ dataDir });
  await runTick();
  const ev = freeEvents().at(-1);
  assert.ok(ev);
  assert.ok(!/fun_[a-z]+/.test(ev.text), `停用的世界不该出现在例子里：\n${ev.text}`);
  await world.stop();
});

test('地点来源 off：装了娱乐时间也不加那一行', async () => {
  const dataDir = await makeDataDir({ fun: { enabled: true } });
  const { world, runTick, freeEvents } = await makeWorld({ dataDir, cfg: { lifePlaceSource: 'off' } });
  await runTick();
  const ev = freeEvents().at(-1);
  assert.ok(ev);
  assert.ok(!/fun_[a-z]+/.test(ev.text), `关掉开关就不该加：\n${ev.text}`);
  await world.stop();
});

test('用户自己抄过 fun_*：不重复加第二条', async () => {
  const dataDir = await makeDataDir({ fun: { enabled: true } });
  const menu = '- 出去转转\n- 去逛逛（fun_go 进门）';
  const { world, runTick, freeEvents } = await makeWorld({ dataDir, cfg: { lifePlaceSource: 'story', lifeFreeMenu: menu } });
  await runTick();
  const ev = freeEvents().at(-1);
  assert.ok(ev);
  const hits = ev.text.split('\n').filter((l) => l.includes('fun_go'));
  assert.equal(hits.length, 1, `该只有一条 fun_go，实际 ${hits.length} 条：\n${ev.text}`);
  await world.stop();
});

test('feast_life_start 手动选择 story：没有外部配置也带地点与故事提示', async () => {
  const dataDir = await makeDataDir(null);
  const { world, tools } = await makeWorld({ dataDir, cfg: { lifePlaceSource: 'story' } });
  const r = await tools.feast_life_start({});
  assert.ok(!r.failed, r.text);
  assert.ok(r.text.includes(storyFreeHint()), r.text);
  assert.ok(r.text.includes(FUN_LINE), r.text);
  assert.doesNotMatch(r.text, /\b(?:map_places|map_look)\b/);
  await world.stop();
});

test('feast_life_start：默认不带地点与故事提示', async () => {
  const dataDir = await makeDataDir(null);
  const { world, tools } = await makeWorld({ dataDir });
  const r = await tools.feast_life_start({});
  assert.ok(!r.failed, r.text);
  assert.ok(!/fun_[a-z]+/.test(r.text), `没装就不该带：\n${r.text}`);
  await world.stop();
});

await report();
