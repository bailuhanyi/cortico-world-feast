import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempDir, test, report } from './harness.mjs';
import { DEFAULTS, EVENT_LIFE_FREE, EVENT_LIFE_PLAN } from '../src/config.js';
import { FeastWorld } from '../src/world.js';
import * as funlink from '../src/life/funlink.js';
import * as wardrobe from '../src/life/wardrobe.js';
import { storyFreeHint, storyPlanHint } from '../src/life/storylink.js';

const TMP = fileURLToPath(new URL('./.tmp/', import.meta.url));
const DAY = '2026-11-05';
const at = (hm) => Date.parse(`${DAY}T${hm}:00+08:00`);

test('跨 World 配置读取器不再导出，linked-config 实现已移除', async () => {
  assert.equal('readFunEnabled' in funlink, false);
  assert.equal('readImggenRoot' in wardrobe, false);
  await assert.rejects(fsPromises.access(new URL('../src/life/linked-config.js', import.meta.url)), { code: 'ENOENT' });
});

for (const [label, cfg, raw, expected] of [
  ['新用户默认关闭', {}, true, false],
  ['null 默认关闭', { lifePlaceSource: null }, true, false],
  ['legacy 默认关闭', { lifePlaceSource: 'legacy' }, true, false],
  ['旧 fun 开启不能迁移为故事', { lifeFreeFunOn: true }, true, false],
  ['旧故事显式开启可以迁移', { lifeStoryOn: true }, false, true],
  ['明确 off 优先于旧故事开启', { lifePlaceSource: 'off', lifeStoryOn: true }, true, false],
  ['明确 story 不受外部停用影响', { lifePlaceSource: 'story' }, false, true],
  ['明确 story 不受损坏配置影响', { lifePlaceSource: 'story' }, '{写入未完成', true],
]) {
  test(`所有生活入口不读取任何位置的 config.json：${label}`, async () => {
    const root = await tempDir('no-linked-config-', TMP);
    const dataDir = join(root, 'data');
    const botDir = join(root, 'deployment');
    const foreignLib = join(root, 'foreign-library');
    const defaultLib = join(dataDir, 'imggen-library');
    await fsPromises.mkdir(botDir);
    for (const [library, name] of [[defaultLib, '本包默认人物'], [foreignLib, '外部配置人物']]) {
      const entryDir = join(library, 'characters', name);
      await fsPromises.mkdir(entryDir, { recursive: true });
      await fsPromises.writeFile(join(entryDir, 'entry.json'), JSON.stringify({ name }));
    }
    const content = typeof raw === 'string' ? raw : JSON.stringify({ worlds: {
      fun: { enabled: raw }, imggen: { enabled: true, libraryRoot: foreignLib },
    } });
    const configPaths = [join(botDir, 'config.json'), join(dataDir, 'config.json'), join(root, 'config.json')];
    for (const path of configPaths) await fsPromises.writeFile(path, content);

    const reads = [];
    const readFile = fsPromises.readFile;
    const readFileSync = fs.readFileSync;
    fsPromises.readFile = async (path, ...args) => {
      if (basename(String(path)) === 'config.json' || String(path).includes(defaultLib) || String(path).includes(foreignLib)) reads.push(String(path));
      return readFile(path, ...args);
    };
    fs.readFileSync = (path, ...args) => {
      if (basename(String(path)) === 'config.json' || String(path).includes(defaultLib) || String(path).includes(foreignLib)) reads.push(String(path));
      return readFileSync(path, ...args);
    };
    syncBuiltinESMExports();

    let now = at('20:55');
    const events = [], ticks = [];
    const world = new FeastWorld({
      cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, lifeDayType: 'workday',
        lifeGenerateAt: '20:56', lifeFreeSlots: '21:00', ...cfg },
      dataDir, botDir, timezone: 'Asia/Shanghai', now: () => now, random: () => 0.5,
      timers: { setInterval(fn) { ticks.push(fn); return ticks.length; }, clearInterval() {}, setTimeout() {} },
    });
    try {
      await world.start({ log: { info() {}, warn() {} }, async pushEvent(event) { events.push(event); return event; } });
      assert.equal(world.cfg.lifePlaceSource, expected ? 'story' : 'off');
      const tools = Object.fromEntries(world.tools().map(({ name, handler }) => [name, handler]));
      now = at('21:02');
      for (const tick of ticks) await tick();
      await tools.feast_history({});
      const plan = events.find(({ type }) => type === EVENT_LIFE_PLAN);
      const reminder = events.find(({ type }) => type === EVENT_LIFE_FREE);
      assert.ok(plan);
      assert.ok(reminder);
      const tool = await tools.feast_life_start({});
      assert.ok(!tool.failed, tool.text);
      const panel = await world.webUi('zh').invoke('today', 'freeStart', []);
      assert.equal(panel.ok, true, panel.message);
      const panelEvent = events.find(({ meta }) => meta?.reason === 'owner-start');
      assert.ok(panelEvent);
      assert.equal(plan.text.includes(storyPlanHint()), expected);
      for (const { text } of [reminder, tool, panelEvent]) {
        assert.equal(text.includes(funlink.FUN_LINE), expected, text);
        assert.equal(text.includes(storyFreeHint()), expected, text);
      }
      if (!expected) {
        for (const { text } of [plan, reminder, tool, panelEvent]) assert.doesNotMatch(text, /\b(?:fun_|story_)\w*|可选故事协作/);
      }
      const vars = world.envPromptVars();
      assert.ok(!vars.feast_life_block.includes('本包默认人物'));
      assert.ok(!vars.feast_life_block.includes('外部配置人物'));
      assert.doesNotMatch(JSON.stringify(vars), /fun_story_|可选故事协作/);
    } finally {
      try { await world.stop(); }
      finally {
        fsPromises.readFile = readFile;
        fs.readFileSync = readFileSync;
        syncBuiltinESMExports();
      }
    }
    assert.deepEqual(reads, [], '包括启动、tick、计划邀请、工具、面板与停止，全程不得读取宿主配置');
    for (const path of configPaths) assert.equal(await fsPromises.readFile(path, 'utf8'), content);
  });
}

await report();
