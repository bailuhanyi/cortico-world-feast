import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, report, tempDir } from './harness.mjs';
import { assessBalance, seasonContext, foodContext, scoreDishForContext, dishInsightTags } from '../src/insights.js';
import { filterMenuDishes, loadDishes, pickFew, recommendMenuDishes, TASTE_FIELDS } from '../src/dishes.js';
import { tempClass } from '../src/eat.js';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS } from '../src/config.js';

const TZ = 'Asia/Shanghai';
const NOW = Date.parse('2026-07-05T12:00:00+08:00');
const DAY = 24 * 3600_000;
const lib = await loadDishes();
const baseTaste = Object.fromEntries(TASTE_FIELDS.map((key) => [key, 20]));
const fixtureDish = (id, category, taste = {}) => ({
  ...lib.dishes[0], id, name: id, alias: '', category, cuisine: '川菜',
  keywords: [], taste: { ...baseTaste, ...taste },
});
const spicy = fixtureDish('heavy', '热菜', { 辣: 90, 麻: 70, 油: 85, 咸: 70 });
const soup = fixtureDish('soup', '汤羹');
const cool = fixtureDish('cool', '凉菜');
const sweet = fixtureDish('sweet', '甜品', { 甜: 90, 油: 60 });
const rice = fixtureDish('rice', '主食');
const drink = fixtureDish('drink', '饮品');
const dishes = [spicy, soup, cool, sweet, rice, drink];
const fixture = { dishes, byId: new Map(dishes.map((dish) => [dish.id, dish])) };
const eatenState = (...ids) => ({ eaten: ids.map((id, index) => ({ id, at: NOW - (ids.length - index) * 1000 })) });
const contextFor = (state = {}, options = {}) => foodContext(state, fixture.byId, { tz: TZ, nowMs: NOW, ...options });
const idsOf = (items) => items.map((dish) => dish.id);

test('全年十二个月按真实本地月份划分四季', () => {
  const keys = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
  const names = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
  for (let month = 1; month <= 12; month += 1) {
    const season = seasonContext(Date.UTC(2026, month - 1, 15), TZ, null);
    assert.equal(season.key, keys[month - 1]);
    assert.equal(season.name, names[season.key]);
    assert.equal(season.weatherKind, 'unknown');
    assert.ok(season.hint);
    assert.doesNotMatch(season.hint, /外面|下雨|晴天/);
  }
});

test('季节边界使用调用者时区，非法日期和时区有稳定兜底', () => {
  const boundary = Date.parse('2026-02-28T16:30:00Z');
  assert.equal(seasonContext(boundary, TZ).key, 'spring');
  assert.equal(seasonContext(boundary, 'UTC').key, 'winter');
  assert.deepEqual(seasonContext(boundary, 'bad-zone'), seasonContext(boundary, TZ));
  assert.deepEqual(seasonContext(NaN, TZ), seasonContext(0, TZ));
});

test('天气温和叠加：冬日炎热、夏日寒冷与阴雨都能覆盖月份倾向', () => {
  const hot = seasonContext(Date.UTC(2026, 11, 2), TZ, { ok: true, code: 0, tempC: 32 });
  assert.equal(hot.key, 'winter');
  assert.equal(hot.prefersCool, true);
  assert.equal(hot.prefersWarm, false);
  assert.match(hot.hint, /清爽/);
  for (const weather of [{ ok: true, code: 0, tempC: 5 }, { ok: true, code: 61, tempC: 18 }, { ok: true, code: 3, tempC: 20 }]) {
    const season = seasonContext(NOW, TZ, weather);
    assert.equal(season.key, 'summer');
    assert.equal(season.prefersWarm, true);
    assert.equal(season.prefersCool, false);
  }
  assert.equal(seasonContext(NOW, TZ, { ok: true, code: 0, tempC: 20 }).weatherKind, 'clear');
  assert.equal(seasonContext(NOW, TZ, { ok: true, code: 61, tempC: 33 }).prefersCool, true);
  assert.deepEqual(seasonContext(NOW, TZ, { ok: false, code: 61, tempC: -10 }), seasonContext(NOW, TZ));
  assert.equal(seasonContext(NOW, TZ, { ok: true, code: 0, tempC: null }).tempC, null);
  assert.notEqual(seasonContext(NOW, TZ, { ok: true, code: 0, tempC: null }).weatherKind, 'cold');
});

test('重油重辣后给出定性小结、九维均值与温和搭配建议', () => {
  const balance = assessBalance(eatenState('heavy', 'heavy'), fixture.byId, { tz: TZ, nowMs: NOW });
  assert.equal(balance.status, '偏重口');
  assert.equal(balance.needsLight, true);
  assert.equal(balance.avg.辣, 90);
  assert.equal(balance.avg.油, 85);
  assert.equal(Object.keys(balance.avg).length, 9);
  assert.equal(balance.categories['热菜'], 2);
  assert.match(balance.summary, /清淡|热汤/);
  assert.doesNotMatch(balance.summary, /必须|禁止|不能|不准|热量|卡路里|千卡/);
});

test('均衡评估涵盖缺汤水、甜腻、凉口、汤菜搭配和刚开吃', () => {
  const assess = (...ids) => contextFor(eatenState(...ids)).balance;
  assert.equal(assess().status, '刚开吃');
  assert.equal(assess('heavy').needsLight, false);
  assert.equal(assess('rice', 'rice', 'rice').status, '缺汤水');
  assert.equal(assess('rice', 'rice', 'drink').needsSoup, false);
  assert.equal(assess('sweet', 'sweet').status, '偏甜腻');
  assert.equal(assess('sweet', 'sweet').needsLight, true);
  assert.equal(assess('cool', 'cool').needsWarm, true);
  assert.equal(assess('rice', 'soup', 'cool').status, '均衡');
  assert.equal(assess('rice', 'soup', 'cool').needsSoup, false);
  assert.match(assess('rice', 'soup', 'cool').summary, /汤水搭配/);
});

test('当天统计按时区切日，忽略未来、坏时间、旧记录和已下架菜', () => {
  const nowMs = Date.parse('2026-07-05T16:30:00Z');
  const state = { eaten: [
    { id: 'rice', at: Date.parse('2026-07-05T16:00:00Z') },
    { id: 'heavy', at: Date.parse('2026-07-05T15:59:59Z') },
    { id: 'heavy', at: nowMs + 1 }, { id: 'heavy', at: nowMs - DAY * 2 },
    { id: 'unknown', at: nowMs }, { id: 'heavy', at: null }, { id: 'heavy', at: String(nowMs) },
    { id: 'heavy', at: NaN }, { id: 'heavy', at: -1e20 }, null,
  ] };
  const local = assessBalance(state, fixture.byId, { tz: TZ, nowMs });
  assert.equal(local.count, 1);
  assert.equal(local.avg.辣, 20);
  assert.equal(assessBalance(state, fixture.byId, { tz: 'UTC', nowMs }).count, 2);
});

test('空记录、旧结构、缺字段和普通对象菜库安全兜底', () => {
  for (const state of [undefined, null, {}, { counts: { heavy: 50 } }, { eaten: 'broken', reactions: {} }]) {
    assert.equal(contextFor(state).balance.status, '刚开吃');
    assert.ok(Number.isFinite(scoreDishForContext(soup, contextFor(state))));
  }
  assert.equal(assessBalance(eatenState('rice'), Object.fromEntries(fixture.byId), { nowMs: NOW }).count, 1);
  assert.equal(assessBalance(eatenState('rice'), null, { nowMs: NOW }).count, 0);
  assert.deepEqual(dishInsightTags(null), []);
  assert.equal(scoreDishForContext(null), 1);
});

test('喜欢加权、讨厌降权但为正，按最后有效反馈撤销或反转', () => {
  const neutral = scoreDishForContext(soup, contextFor());
  const liked = scoreDishForContext(soup, contextFor({ reactions: [{ id: 'soup', liked: true }] }));
  const disliked = scoreDishForContext(soup, contextFor({ reactions: [{ id: 'soup', liked: false }] }));
  assert.ok(liked > neutral && neutral > disliked && disliked > 0);
  const state = { reactions: [{ id: 'soup', liked: false }, { id: 'soup', liked: true }, { id: 'soup', liked: 'false' }, null] };
  assert.equal(scoreDishForContext(soup, contextFor(state)), liked);
  state.reactions.push({ id: 'soup', liked: null });
  assert.equal(scoreDishForContext(soup, contextFor(state)), neutral);
  assert.equal(scoreDishForContext(soup, { state: { reactions: [{ id: 'soup', liked: true }] } }), 1.5);
});

test('近期重复逐步降权，未来、过期和终身计数不制造重复惩罚', () => {
  const original = scoreDishForContext(soup, contextFor());
  const once = scoreDishForContext(soup, contextFor(eatenState('soup')));
  const repeated = scoreDishForContext(soup, contextFor(eatenState('soup', 'soup')));
  assert.ok(original > once && once > repeated && repeated > 0);
  assert.equal(scoreDishForContext(soup, contextFor({ counts: { soup: 99 }, eaten: [
    { id: 'soup', at: NOW - 8 * DAY }, { id: 'soup', at: NOW + 1 },
  ] })), original);
});

test('均衡、冬夏与天气分别影响加权，标签最多两个且不改变菜档案', () => {
  const plain = contextFor();
  const heavy = contextFor(eatenState('heavy', 'heavy'));
  assert.ok(scoreDishForContext(soup, heavy) > scoreDishForContext(soup, plain));
  const summer = { season: seasonContext(NOW, TZ) };
  const winter = { season: seasonContext(Date.UTC(2026, 11, 1), TZ) };
  assert.ok(scoreDishForContext(cool, summer) > scoreDishForContext(cool, winter));
  assert.ok(scoreDishForContext(spicy, winter) > scoreDishForContext(spicy, summer));
  const rain = { season: seasonContext(NOW, TZ, { ok: true, code: 61, tempC: 18 }) };
  assert.ok(scoreDishForContext(spicy, rain) > scoreDishForContext(spicy, summer));
  const ctx = contextFor({ ...eatenState('heavy', 'heavy'), reactions: [{ id: 'soup', liked: true }] }, { nowMs: Date.UTC(2026, 11, 1) });
  ctx.balance = heavy.balance;
  assert.deepEqual(dishInsightTags(soup, ctx), ['她偏爱', '解腻']);
  assert.ok(dishInsightTags(soup, winter).includes('暖胃'));
  assert.ok(dishInsightTags(cool, summer).includes('应季'));
  assert.equal(Object.hasOwn(soup, 'insightTags'), false);
});

test('场景筛选和旧筛选求交，省略或空筛选保留默认排序', () => {
  const state = { ...eatenState('heavy'), reactions: [{ id: 'heavy', liked: false }, { id: 'soup', liked: true }] };
  const ctx = contextFor(state);
  const list = (filter) => filterMenuDishes(fixture, state, filter, NOW, ctx);
  assert.deepEqual(list({}), dishes);
  assert.deepEqual(list({ quickFilter: '' }), dishes);
  assert.deepEqual(list({ quickFilter: 'unknown' }), dishes);
  assert.deepEqual(idsOf(list({ quickFilter: 'favorite' })), ['soup']);
  assert.deepEqual(idsOf(list({ moodFilter: 'favorite' })), ['soup']);
  assert.deepEqual(idsOf(list({ quickFilter: 'light' })), ['soup', 'cool', 'rice', 'drink']);
  assert.deepEqual(idsOf(list({ quickFilter: 'light', category: '汤羹', quick: 'untried' })), ['soup']);
  assert.ok(list({ quickFilter: 'warm' }).every((dish) => ['hot', 'warm', 'warmSweet'].includes(tempClass(dish))));
  assert.ok(list({ quickFilter: 'seasonal' }).includes(cool));
  assert.ok(list({}).includes(spicy));
  assert.deepEqual(filterMenuDishes(lib, state, {}, NOW, ctx), filterMenuDishes(lib, state, {}, NOW));
});

test('加权随机确实改变分布，同时保留默认随机路径和 dislike 可被抽中', () => {
  const pair = { dishes: [soup, rice], byId: new Map([['soup', soup], ['rice', rice]]) };
  const state = { reactions: [{ id: 'soup', liked: true }] };
  const context = foodContext(state, pair.byId, { nowMs: NOW });
  assert.equal(pickFew(pair, 1, { rng: () => 0.55 })[0].id, 'rice');
  assert.equal(pickFew(pair, 1, { rng: () => 0.55, context })[0].id, 'soup');
  assert.equal(recommendMenuDishes(pair, state, { limit: 1, nowMs: NOW, rng: () => 0.55, context })[0].id, 'soup');
  assert.equal(recommendMenuDishes(pair, state, { limit: 1, nowMs: NOW, rng: () => 0.55 })[0].id, 'rice');
  const disliked = foodContext({ reactions: [{ id: 'soup', liked: false }] }, pair.byId, { nowMs: NOW });
  assert.equal(pickFew(pair, 1, { rng: () => 0, context: disliked })[0].id, 'soup');
});

test('纯函数计算不改写任何已有 state、库、反馈或日期顺序', () => {
  const state = { ...eatenState('heavy', 'heavy'), counts: { heavy: 20 }, reactions: [{ id: 'soup', liked: true }] };
  const before = structuredClone({ state, fixture });
  const ctx = contextFor(state);
  for (const dish of dishes) { scoreDishForContext(dish, ctx); dishInsightTags(dish, ctx); }
  filterMenuDishes(fixture, state, { quickFilter: 'favorite' }, NOW, ctx);
  recommendMenuDishes(fixture, state, { nowMs: NOW, context: ctx, rng: () => 0.5 });
  assert.deepEqual({ state, fixture }, before);
});

async function withWorld(run, { legacy = null, cfg = {}, weatherFetch = undefined } = {}) {
  const dataDir = await tempDir('insights-', join(dirname(fileURLToPath(import.meta.url)), '.tmp'));
  const world = new FeastWorld({
    dataDir, timezone: TZ, now: () => NOW, random: () => 0.5,
    cfg: { ...DEFAULTS, enabled: true, lifeEnabled: false, weatherEnabled: false, ...cfg },
    weatherFetch,
    timers: { setInterval: () => 1, clearInterval() {}, setTimeout: () => 1 },
  });
  if (legacy) {
    await mkdir(dirname(world.stateFile()), { recursive: true });
    await writeFile(world.stateFile(), JSON.stringify(legacy), 'utf8');
  }
  await world.start({ log: { info() {}, warn() {}, debug() {} }, pushEvent: async () => ({ ok: true }) });
  try {
    const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
    await run({ world, tools, ui: world.webUi('zh') });
  } finally { await world.stop(); }
}

test('menu/list 场景筛选返回最多两个标签，默认顺序与旧函数完全一致', async () => {
  await withWorld(async ({ tools, ui }) => {
    await tools.feast_reaction({ dish: 'mapo-tofu', action: 'like' });
    const all = await ui.invoke('menu', 'list', []);
    assert.deepEqual(idsOf(all.items), idsOf(filterMenuDishes(lib, {}, {}, NOW)));
    assert.ok(all.items.every((dish) => Array.isArray(dish.insightTags) && dish.insightTags.length <= 2));
    assert.ok(all.items.every((dish) => Array.isArray(dish.tasteTags) && !Object.hasOwn(dish, 'taste')));
    const favorite = await ui.invoke('menu', 'list', [{ quickFilter: 'favorite' }]);
    assert.deepEqual(idsOf(favorite.items), ['mapo-tofu']);
    assert.ok(favorite.items[0].insightTags.includes('她偏爱'));
    for (const quickFilter of ['seasonal', 'light', 'warm']) {
      const result = await ui.invoke('menu', 'list', [{ quickFilter, category: '汤羹' }]);
      const ctx = foodContext({}, lib.byId, { nowMs: NOW, tz: TZ });
      assert.deepEqual(idsOf(result.items), idsOf(filterMenuDishes(lib, {}, { quickFilter, category: '汤羹' }, NOW, ctx)));
      assert.ok(result.items.length > 0);
    }
  });
});

test('一起吃饭六道加权推荐仍分散类别、避开桌上与 dislike，端菜吃菜不受限制', async () => {
  await withWorld(async ({ tools, ui, world }) => {
    await tools.feast_reaction({ dish: 'mapo-tofu', action: 'dislike' });
    const all = await ui.invoke('menu', 'list', []);
    assert.ok(all.items.some((dish) => dish.id === 'mapo-tofu'));
    const onTable = lib.dishes.find((dish) => dish.id !== 'mapo-tofu');
    assert.equal((await world.feedDish(onTable.id)).ok, true);
    const first = await ui.invoke('together', 'suggest', []);
    assert.equal(first.items.length, 6);
    assert.equal(new Set(idsOf(first.items)).size, 6);
    assert.ok(first.items.every((dish) => !['mapo-tofu', onTable.id].includes(dish.id)));
    for (const category of new Set(first.items.map((dish) => dish.category))) {
      assert.ok(first.items.filter((dish) => dish.category === category).length <= 2);
    }
    const second = await ui.invoke('together', 'suggest', [{ exclude: idsOf(first.items) }]);
    assert.ok(second.items.every((dish) => !idsOf(first.items).includes(dish.id) && dish.insightTags.length <= 2));
    for (let turn = 0; turn < 3; turn += 1) {
      assert.equal((await world.feedDish('mapo-tofu')).ok, true);
      assert.notEqual((await tools.feast_eat({ dish: 'mapo-tofu' })).failed, true);
    }
    const summary = await ui.invoke('history', 'summary', []);
    assert.equal(summary.balance.status, '偏重口');
    assert.equal(summary.total, 3);
  });
});

test('history/summary、history/list 和 feast_history 附带洞察，旧档逐字保留', async () => {
  const legacy = { day: '2026-07-05', eaten: [{ id: 'mapo-tofu', at: NOW - 1000, name: '麻婆豆腐', by: 'self' }], counts: { 'mapo-tofu': 12 } };
  await withWorld(async ({ world, ui, tools }) => {
    const before = await readFile(world.stateFile(), 'utf8');
    const summary = await ui.invoke('history', 'summary', []);
    const list = await ui.invoke('history', 'list', []);
    assert.deepEqual(summary, list);
    for (const key of ['total', 'today', 'known', 'recent', 'top', 'profile', 'reactions']) assert.ok(Object.hasOwn(summary, key));
    assert.equal(summary.total, 1);
    assert.equal(summary.today, 1);
    assert.equal(summary.known, 1);
    assert.equal(summary.top[0].n, 12);
    assert.equal(summary.balance.status, '刚开吃');
    assert.equal(summary.season.name, '夏');
    const receipt = await tools.feast_history({});
    assert.match(receipt.text, /吃过 1 回/);
    assert.deepEqual(receipt.balance, summary.balance);
    assert.deepEqual(receipt.season, summary.season);
    assert.ok(receipt.text.includes(receipt.balance.summary));
    assert.ok(receipt.text.includes(receipt.season.hint));
    await ui.invoke('menu', 'list', [{ quickFilter: 'light' }]);
    await tools.feast_menu({});
    assert.equal(await readFile(world.stateFile(), 'utf8'), before);
    assert.ok(world.webUi('zh').panels.find((panel) => panel.id === 'history').getMethods.includes('summary'));
  }, { legacy });
});

test('真实天气缓存进入历史季节与菜单，应季筛选随雨天偏温热', async () => {
  await withWorld(async ({ ui, tools }) => {
    const summary = await ui.invoke('history', 'summary', []);
    assert.equal(summary.season.key, 'summer');
    assert.equal(summary.season.weatherKind, 'rain');
    assert.equal(summary.season.prefersWarm, true);
    const seasonal = await ui.invoke('menu', 'list', [{ quickFilter: 'seasonal' }]);
    assert.ok(seasonal.items.length > 0);
    assert.ok(seasonal.items.every((dish) => tempClass(lib.byId.get(dish.id)) !== 'cold'));
    assert.match((await tools.feast_menu({})).text, /热乎/);
  }, {
    cfg: { weatherEnabled: true, weatherCity: '测试城市' },
    weatherFetch: async (url) => ({ ok: true, json: async () => String(url).includes('geocoding')
      ? { results: [{ name: '测试城市', latitude: 30, longitude: 120 }] }
      : { current: { weather_code: 61, temperature_2m: 18, is_day: 1 } } }),
  });
});

await report();
