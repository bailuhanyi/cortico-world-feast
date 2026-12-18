import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test, report, tempDir } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS } from '../src/config.js';
import { normalizeState } from '../src/state.js';
import { toolsLifeMethods } from '../src/world/tools-life.js';
import { readThreads, threadHint } from '../src/life/threads.js';
import { writeDay, templateDay } from '../src/life/store.js';

const start = Date.parse('2026-12-16T14:00:00+08:00');
const date = '2026-12-16';
const cake = 'black-forest-cake';
const foodAction = (action, food) => ({ action, id: food.id, revision: food.revision });

async function household({ dataDir, now = start, cfg = {}, push, pushDeferred } = {}) {
  const directory = dataDir ?? await tempDir('shared-home-');
  const events = [];
  const clock = { now };
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, mealReminder: false, lifeFreeSlots: '', ...cfg },
    dataDir: directory, timezone: 'Asia/Shanghai', now: () => clock.now, random: () => 0.4,
    timers: { setInterval() { return 1; }, clearInterval() {}, setTimeout() {} },
  });
  await world.start({ pushDeferred, log: { info() {}, warn() {}, debug() {} },
    async pushEvent(event) { events.push(event); return push ? push(event) : { ok: true }; } });
  const ui = world.webUi('zh');
  const tools = Object.fromEntries(world.tools().map(tool => [tool.name, tool.handler]));
  const invoke = (panel, method, ...args) => ui.invoke(panel, method, args);
  const today = () => invoke('today', 'list');
  const home = payload => invoke('today', 'home', payload);
  const table = (method, ...args) => invoke('together', method, ...args);
  const thread = payload => invoke('today', 'thread', payload);
  const raw = async () => JSON.parse(await readFile(world.stateFile(), 'utf8'));
  return { directory, clock, today, home, table, thread, invoke, raw, tools, events, ui, close: () => world.stop() };
}

test('1.5.0 旧档保留口味、想端清单、提醒、桌上菜和陪吃状态，不捏造历史', () => {
  const old = { day: date, wishlist: [cake], fired: { '12:00': start }, eaten: [{ id: cake, at: start, name: '黑森林蛋糕' }],
    counts: { [cake]: 4 }, reactions: [{ id: cake, liked: true, note: '喜欢樱桃', at: start }],
    served: { at: start, mark: 1, ids: [cake] }, together: { at: start, starter: 'owner', company: 'pet' } };
  const state = normalizeState(old, date);
  assert.deepEqual(state.home, { foods: [], tables: [], notes: [], wish: null });
  assert.deepEqual(state.wishlist, old.wishlist);
  assert.deepEqual(state.fired, old.fired);
  assert.equal(state.counts[cake], 4);
  assert.equal(state.reactions[0].note, '喜欢樱桃');
  assert.equal(state.together.company, 'pet');
  assert.deepEqual(state.served.ids, [cake]);
});

test('定时的半块蛋糕和纸条不剧透，重启后找到原物，两个人分吃只消耗这一份，次日能回看', async () => {
  let env = await household();
  try {
    const result = await env.tools.feast_together({ action: 'keep', dish: '黑森林蛋糕', half: true,
      note: '留了半块，回来一起尝。', when: `${date} 14:20` });
    assert.ok(!result.failed, result.text);
    assert.deepEqual((await env.today()).home, { foods: [], notes: [], wish: null });
    assert.deepEqual((await env.table('suggest')).home.foods, []);
    assert.deepEqual((await env.invoke('menu', 'list', { limit: 1 })).home.foods, []);
    assert.doesNotMatch((await env.tools.feast_together({ action: 'look' })).text, /蛋糕|一起尝/);
    assert.equal(env.events.length, 0);
    const dataDir = env.directory;
    await env.close();
    env = await household({ dataDir, now: start + 1200000 });
    const { foods, notes } = (await env.today()).home;
    assert.equal(foods[0].parts, 2);
    assert.equal(notes[0].food, foods[0].id);
    assert.match(notes[0].text, /一起尝/);
    assert.ok((await env.home({ action: 'favorite', id: notes[0].id, value: true })).ok);
    assert.equal(env.events.length, 0);
    assert.ok((await env.table('invite', { scene: 'tea', prepared: true })).ok);
    assert.match(env.events.at(-1).text, /已泡好茶/);
    const share = foodAction('share', foods[0]);
    const twice = await Promise.all([env.home(share), env.home(share)]);
    assert.equal(twice.filter(entry => entry.ok).length, 1);
    const half = await env.today();
    assert.equal(half.home.foods.length, 1);
    assert.equal(half.home.foods[0].onTable, true);
    assert.equal(half.pending.leftItems[0].food.parts, 4);
    assert.equal(half.together.ownerAte[0].parts, 4);
    assert.equal(half.eatenToday.length, 0);
    assert.deepEqual((await env.invoke('history', 'list')).shared, []);
    await env.close();
    env = await household({ dataDir, now: start + 1260000 });
    assert.equal((await env.today()).pending.leftItems[0].food.id, foods[0].id);
    assert.ok(!(await env.tools.feast_eat({ dish: cake })).failed);
    assert.equal((await env.today()).home.foods.length, 0);
    assert.equal((await env.home(share)).ok, false);
    assert.ok((await env.table('end')).ok);
    await env.close();
    env = await household({ dataDir, now: start + 86400000 });
    const after = await env.today();
    assert.equal(after.home.notes[0].favorite, true);
    assert.equal(after.home.notes[0].meal.shared, true);
    assert.deepEqual(after.eatenToday, []);
    const { shared } = await env.invoke('history', 'list');
    assert.equal(shared.length, 1);
    assert.equal(shared[0].scene, 'tea');
    assert.equal(shared[0].owner[0].food, shared[0].pet[0].food);
    assert.equal(shared[0].owner[0].parts, 4);
    assert.equal(shared[0].pet[0].parts, 4);
    assert.deepEqual((await env.invoke('today', 'review', date)).shared, shared);
    assert.equal((await env.raw()).counts[cake], 1);
  } finally { await env.close(); }
});

test('纸条只让主对话写，重复写入合并，用户能收藏、收起，清饮食不抹掉纸条和留食', async () => {
  const env = await household();
  try {
    const note = { action: 'note', note: '风小了。', place: 'window' };
    assert.equal((await env.home(note)).ok, false);
    for (let pass = 0; pass < 2; pass++) assert.ok(!(await env.tools.feast_together(note)).failed);
    const { notes } = (await env.today()).home;
    assert.equal(notes.length, 1);
    assert.ok((await env.home({ action: 'fold', id: notes[0].id, value: true })).ok);
    assert.ok((await env.home({ action: 'favorite', id: notes[0].id, value: true })).ok);
    assert.ok((await env.home({ action: 'keep', place: 'shelf', dish: cake })).ok);
    assert.ok((await env.tools.feast_together({ ...note, dish: '麻婆豆腐' })).failed);
    assert.ok((await env.tools.feast_together({ ...note, when: '2027-02-31 10:00' })).failed);
    await env.ui.storage.find(item => item.key === 'state').clear();
    const after = (await env.today()).home;
    assert.equal(after.notes[0].folded, true);
    assert.equal(after.notes[0].favorite, true);
    assert.equal(after.foods[0].place, 'shelf');
    assert.equal(env.events.length, 0);
  } finally { await env.close(); }
});

test('临时食欲只配预览，可换念头、转成小事、自然淡去，不能从菜单代写', async () => {
  const env = await household();
  try {
    const wish = { action: 'wish', dish: cake, note: '有点想吃带樱桃的蛋糕' };
    assert.equal((await env.home(wish)).ok, false);
    assert.ok(!(await env.tools.feast_together(wish)).failed);
    const first = (await env.today()).home.wish;
    const pair = await env.home({ action: 'pairWish', id: first.id });
    assert.equal(pair.items[0].id, cake);
    assert.equal(new Set(pair.items.map(item => item.id)).size, pair.items.length);
    assert.equal((await env.today()).pending, null);
    assert.ok(!(await env.tools.feast_together({ action: 'wish', dish: '麻婆豆腐' })).failed);
    assert.equal((await env.home({ action: 'dismissWish', id: first.id })).stale, true);
    const next = (await env.today()).home.wish;
    assert.ok((await env.home({ action: 'rememberWish', id: next.id })).ok);
    assert.equal((await env.today()).threads.items[0].text, '麻婆豆腐');
    assert.ok(!(await env.tools.feast_together(wish)).failed);
    env.clock.now += 4 * 3600000;
    assert.equal((await env.today()).home.wish, null);
    assert.deepEqual((await env.today()).eatenToday, []);
    assert.equal(env.events.length, 0);
  } finally { await env.close(); }
});

test('只留一句想吃面时提取菜单关键词，准确菜名优先，原话始终保留', async () => {
  const env = await household();
  try {
    const note = '今天有点冷，突然想吃碗热乎乎的面。';
    await env.tools.feast_together({ action: 'wish', note });
    const wish = (await env.today()).home.wish;
    assert.equal(wish.text, note);
    assert.equal(wish.dish, '面');
    const pair = await env.home({ action: 'pairWish', id: wish.id });
    assert.match(pair.items[0].name, /面$/);
    assert.doesNotMatch(pair.items[0].name, /冷|凉|冰/);
    const list = await env.invoke('menu', 'list', { query: wish.dish, limit: 1 });
    assert.match(list.items[0].name, /面/);
    await env.tools.feast_together({ action: 'wish', note: '想吃块黑森林蛋糕！' });
    assert.equal((await env.today()).home.wish.dish, cake);
    await env.tools.feast_eat({ dish: cake });
    assert.equal((await env.today()).home.wish, null);
  } finally { await env.close(); }
});

test('食欲原话可以没有对应菜单，配餐按钮按真实匹配显示，尝试失败不改桌', async () => {
  const env = await household();
  try {
    await env.tools.feast_together({ action: 'wish', dish: '没有收录的菜名', note: '有点想喝热牛奶。' });
    const wish = (await env.today()).home.wish;
    assert.equal(wish.text, '有点想喝热牛奶。');
    assert.equal(wish.canPair, false);
    assert.equal((await env.home({ action: 'pairWish', id: wish.id })).ok, false);
    assert.equal((await env.today()).pending, null);
    await env.tools.feast_together({ action: 'wish', dish: '热可可' });
    assert.equal((await env.today()).home.wish.canPair, true);
  } finally { await env.close(); }
});

test('餐桌留食与纸条一起定时揭晓，重启保留位置，取出和放回不会自动开饭或重复记账', async () => {
  let env = await household();
  try {
    const keep = { action: 'keep', dish: cake, place: 'table', half: true, note: '给你留了一半。', when: `${date} 14:20` };
    const invalid = await env.tools.feast_together({ ...keep, place: 'window' });
    assert.ok(invalid.failed);
    assert.match(invalid.text, /fridge\/shelf\/table/);
    const saved = await env.tools.feast_together(keep);
    assert.ok(!saved.failed, saved.text);
    assert.match(saved.text, /餐桌上/);
    assert.equal((await env.today()).home.foods.length, 0);
    assert.doesNotMatch((await env.tools.feast_together({ action: 'look' })).text, /黑森林/);
    const dataDir = env.directory;
    await env.close();
    env = await household({ dataDir, now: start + 1200000 });
    const view = await env.today();
    const food = view.home.foods[0];
    assert.equal(food.place, 'table');
    assert.equal(view.home.notes[0].place, 'table');
    assert.equal(view.home.notes[0].food, food.id);
    assert.equal(food.parts, 2);
    assert.equal(food.onTable, false);
    assert.equal(view.pending, null);
    assert.equal(view.together.active, false);
    assert.deepEqual(view.eatenToday, []);
    assert.equal(env.events.length, 0);
    assert.match((await env.tools.feast_together({ action: 'look' })).text, /餐桌上·半份黑森林蛋糕/);
    const trace = view.cottage.traces.find(item => item.sourceId === food.id);
    assert.equal(trace.furnitureId, 'coffee-table');
    assert.equal(trace.action.type, 'open-food');
    assert.ok((await env.home(foodAction('bring', food))).ok);
    const served = await env.today();
    assert.equal(served.cottage.traces.filter(item => item.sourceId === food.id).length, 1);
    assert.equal(served.cottage.traces.find(item => item.sourceId === food.id).action.type, 'open-table');
    assert.ok((await env.home(foodAction('putBack', served.home.foods[0]))).ok);
    assert.equal((await env.today()).home.foods[0].place, 'table');
    assert.equal((await env.raw()).home.foods.length, 1);
    assert.deepEqual((await env.today()).eatenToday, []);
  } finally { await env.close(); }
});

test('菜单留在餐桌的甜点和正在吃的菜分开，跨天提示指向餐桌，吃后只扣一次', async () => {
  const env = await household();
  try {
    assert.ok((await env.invoke('menu', 'feed', 'mapo-tofu')).ok);
    const keep = { action: 'keep', dish: cake, place: 'table', recipient: 'pet' };
    const saved = await env.invoke('menu', 'home', keep);
    assert.ok(saved.ok, saved.message);
    assert.deepEqual(saved.pending.leftItems.map(item => item.id), ['mapo-tofu']);
    assert.equal((await env.home(keep)).ok, false);
    env.clock.now += 86400000;
    assert.match((await env.tools.feast_life_now({})).text, /还在餐桌上/);
    assert.ok(!(await env.tools.feast_together({ action: 'bring', dish: cake })).failed);
    assert.ok(!(await env.tools.feast_eat({ dish: cake })).failed);
    assert.equal((await env.today()).home.foods.length, 0);
    assert.equal((await env.raw()).counts[cake], 1);
  } finally { await env.close(); }
});

test('混桌添菜、收回、超时都保留唯一的留食，旧操作不能再用', async () => {
  const env = await household({ cfg: { ownerFeedTTL: 2 } });
  try {
    const keep = { action: 'keep', dish: cake, place: 'shelf', half: true };
    assert.ok((await env.home(keep)).ok);
    assert.equal((await env.home(keep)).ok, false);
    const saved = (await env.today()).home.foods[0];
    const bring = foodAction('bring', saved);
    assert.ok((await env.home(bring)).ok);
    assert.ok((await env.table('feed', 'mapo-tofu')).ok);
    assert.equal((await env.today()).pending.leftItems[0].food.id, saved.id);
    assert.ok((await env.invoke('menu', 'retract')).ok);
    assert.equal((await env.home(bring)).stale, true);
    assert.ok(!(await env.tools.feast_together({ action: 'bring', dish: cake })).failed);
    env.clock.now += 180000;
    assert.equal((await env.table('list')).pending, null);
    const food = (await env.today()).home.foods[0];
    assert.equal(food.id, saved.id);
    assert.equal(food.parts, 2);
    assert.equal(food.onTable, false);
    assert.ok((await env.home(foodAction('bring', food))).ok);
    await env.tools.feast_eat({ dishes: [cake, 'mapo-tofu'] });
    assert.equal((await env.today()).home.foods.length, 0);
  } finally { await env.close(); }
});

test('喂一口保留余量，吃掉自己那份不替她记账，不能重复扣除', async () => {
  const env = await household();
  try {
    await env.table('invite');
    await env.table('feed', cake);
    const { pending } = await env.today();
    await env.table('bite', cake);
    const keep = await env.home({ action: 'keep', fromTable: true, at: pending.at, dish: cake });
    assert.ok(keep.ok, keep.message);
    assert.equal(keep.pending, null);
    const item = keep.home.foods[0];
    assert.equal(item.tasted, true);
    assert.equal((await env.home(foodAction('share', item))).ok, false);
    await env.home(foodAction('bring', item));
    const taken = { id: cake, portion: (await env.today()).home.foods[0].revision };
    assert.ok((await env.table('take', taken)).ok);
    assert.equal((await env.table('take', taken)).stale, true);
    assert.equal((await env.today()).home.foods.length, 0);
    assert.deepEqual((await env.invoke('history', 'list')).shared, []);
    assert.ok((await env.today()).eatenToday.every(entry => entry.bite));
    assert.ok((await env.table('end', { after: 'walk' })).ok);
    assert.match(env.events.at(-1).text, /还没出发/);
    assert.ok(!(await env.today()).actual.some(entry => entry.activity?.includes('走走')));
  } finally { await env.close(); }
});

test('饭后散桌直接结束或聊天，不强制走路，不把不同桌的菜合并', async () => {
  const env = await household();
  try {
    for (const scene of ['home', 'delivery', 'out', 'lunch', 'tea', 'feast', 'night']) {
      await env.table('invite', { scene });
      assert.equal((await env.today()).together.scene, scene);
      if (scene === 'tea') await env.table('take', { note: '柠檬水' });
      if (scene === 'night') await env.tools.feast_eat({ dish: cake });
      await env.table('end', scene === 'tea' ? { after: 'sit' } : {});
      if (scene === 'tea') assert.match(env.events.at(-1).text, /再坐一会儿/);
      else assert.doesNotMatch(env.events.at(-1).text, /再坐一会儿|走走/);
    }
    assert.deepEqual((await env.invoke('history', 'list')).shared, []);
  } finally { await env.close(); }
});

test('共同邀请必须双方确认，改期让旧答复失效，只有实际赴约才进回看', async () => {
  const env = await household();
  try {
    const text = '一起听雨';
    const proposed = await env.thread({ action: 'propose', when: 'rain', text });
    const id = proposed.threads.items[0].id;
    assert.equal((await env.thread({ action: 'agree', id })).ok, false);
    assert.equal((await env.thread({ status: 'done', id })).ok, false);
    assert.equal(threadHint(await readThreads(env.directory)), '');
    assert.equal((await env.today()).meetings[0].ready, false);
    assert.ok(!(await env.tools.feast_life_thread({ action: 'agree', id })).failed);
    assert.equal((await env.today()).meetings[0].confirmed, true);
    assert.ok(!(await env.tools.feast_life_thread({ action: 'move', id, when: `${date} 20:00` })).failed);
    assert.equal((await env.thread({ action: 'agree', id })).ok, false);
    const moved = (await env.today()).meetings[0];
    assert.equal(moved.confirmed, false);
    assert.ok((await env.tools.feast_life_thread({ action: 'agree', id: moved.id })).failed);
    assert.ok((await env.thread({ action: 'agree', id: moved.id })).ok);
    env.clock.now += 6 * 3600000;
    assert.equal((await env.today()).meetings[0].ready, true);
    assert.equal((await env.invoke('today', 'review', date)).met.length, 0);
    assert.equal(env.events.length, 0);
    assert.ok((await env.thread({ id: moved.id, status: 'done' })).ok);
    assert.equal((await env.invoke('today', 'review', date)).met[0].text, text);
    assert.equal((await env.today()).meetings.length, 0);
  } finally { await env.close(); }
});

test('工作冲突保留日程，取消没有惩罚，不接受无效日期', async () => {
  const env = await household();
  try {
    await writeDay(env.directory, templateDay(date, { dayTypeId: 'workday', now: start, work: true }));
    const before = (await env.today()).today;
    const slot = before.items.find(entry => entry.displayCategory === 'work' && entry.end > '14:01');
    assert.ok(slot);
    const propose = { action: 'propose', text: '喝杯咖啡' };
    assert.ok((await env.tools.feast_life_thread({ ...propose, when: '2026-12-31 25:31' })).failed);
    assert.ok(!(await env.tools.feast_life_thread({ ...propose, when: `${date} ${slot.start > '14:01' ? slot.start : '14:01'}` })).failed);
    const invitation = (await env.today()).meetings[0];
    assert.ok((await env.thread({ action: 'agree', id: invitation.id })).ok);
    assert.equal((await env.today()).meetings[0].conflict, slot.activity);
    assert.ok((await env.thread({ id: invitation.id, status: 'dropped' })).ok);
    assert.deepEqual((await env.today()).today, before);
    assert.equal((await env.invoke('today', 'review', date)).met.length, 0);
    assert.equal(env.events.length, 0);
  } finally { await env.close(); }
});

test('雨约只在新鲜实况下自然提示一次，雪、旧快照、换城和断网都不算雨', async () => {
  const env = await household();
  try {
    const proposed = await env.thread({ action: 'propose', when: 'rain', text: '下雨一起煮面' });
    const id = proposed.threads.items[0].id;
    await env.tools.feast_life_thread({ action: 'agree', id });
    const runtime = { ...toolsLifeMethods, dataDir: env.directory, timezone: 'Asia/Shanghai', weatherOn: () => true,
      cfg: { weatherCity: '海口' }, weatherVerifiedCity: '海口', weather: { ok: true, code: 71 }, weatherAt: start, weatherVerifiedAt: start };
    assert.equal(await runtime.meetingOpportunity(start), '');
    runtime.weather.code = 61;
    assert.equal(await runtime.meetingOpportunity(start + 7200000), '');
    runtime.cfg.weatherCity = '杭州';
    assert.equal(await runtime.meetingOpportunity(start), '');
    runtime.cfg.weatherCity = '海口';
    runtime.weatherAt = start + 100;
    assert.equal(await runtime.meetingOpportunity(start + 100), '');
    runtime.weatherVerifiedAt = runtime.weatherAt;
    assert.match(await runtime.meetingOpportunity(start + 100), /下雨一起煮面/);
    assert.equal(await runtime.meetingOpportunity(start + 101), '');
    assert.equal((await readThreads(env.directory)).items[0].status, 'active');
    assert.equal(env.events.length, 0);
  } finally { await env.close(); }
});

test('留食已取出但通知失败，只回读，不重复分享', async () => {
  const env = await household({ push: () => { throw new Error('offline'); } });
  try {
    const saved = await env.home({ action: 'keep', dish: cake });
    const share = foodAction('share', saved.home.foods[0]);
    const result = await env.home(share);
    assert.equal(result.saved, true);
    assert.equal((await env.home(share)).stale, true);
    const after = await env.today();
    assert.equal(after.together.ownerAte.length, 1);
    assert.equal(after.pending.leftItems[0].food.parts, 2);
    assert.equal(env.events.length, 1);
  } finally { await env.close(); }
});

test('下午茶推荐甜品、饮品和面点，桌上分点心不重复，放回冰箱只有余下半份', async () => {
  const env = await household();
  try {
    await env.table('invite', { scene: 'tea' });
    const { items, together } = await env.table('suggest');
    assert.equal(items.length, 6);
    assert.ok(items.every(item => ['甜品', '饮品', '面点'].includes(item.category)));
    await env.table('feed', cake);
    const { pending } = await env.today();
    const split = { action: 'splitPlate', dish: cake, at: pending.at, mealId: together.mealId };
    assert.equal((await env.home({ ...split, mealId: 'old' })).stale, true);
    const result = await env.home(split);
    assert.ok(result.ok, result.message);
    assert.equal((await env.home(split)).stale, true);
    assert.equal(result.pending.leftItems[0].food.parts, 2);
    assert.equal(result.together.ownerAte[0].parts, 2);
    const saved = await env.home(foodAction('putBack', result.home.foods[0]));
    assert.ok(saved.ok);
    assert.equal(saved.home.foods[0].parts, 2);
    assert.equal(saved.pending, null);
    assert.equal((await env.today()).eatenToday.length, 0);
  } finally { await env.close(); }
});

test('随原生对话传递一次邀请和到时机会，重启不重发，不额外发消息', async () => {
  const queue = [];
  const pushDeferred = (spec, options) => queue.push({ spec, options });
  const render = () => {
    const { spec, options } = queue.shift();
    assert.equal(options.trigger, 'piggyback');
    return spec.render();
  };
  let env = await household({ pushDeferred });
  try {
    const invitation = await env.thread({ action: 'propose', when: `${date} 20:00`, text: '一起散步' });
    assert.match(render(), /还没约好/);
    assert.doesNotMatch(render() ?? '', /共同邀请/);
    assert.ok(!(await env.tools.feast_life_thread({ action: 'agree', id: invitation.threads.items[0].id })).failed);
    env.clock.now += 6 * 3600000;
    assert.match(render(), /一起散步/);
    assert.doesNotMatch(render() ?? '', /一起散步/);
    assert.equal(env.events.length, 0);
    await env.close();
    queue.length = 0;
    env = await household({ dataDir: env.directory, now: env.clock.now, pushDeferred });
    assert.doesNotMatch(render() ?? '', /一起散步/);
    assert.equal((await env.today()).threads.items[0].status, 'active');
  } finally { await env.close(); }
});

test('已经散桌的上一顿不会被过时的实吃回执补成共同用餐', async () => {
  const env = await household({ cfg: { togetherTTLMin: 5 } });
  try {
    await env.table('invite', { scene: 'home' });
    await env.table('take', { note: '白粥' });
    env.clock.now += 10 * 60000;
    assert.ok(!(await env.tools.feast_eat({ dish: cake })).failed);
    assert.deepEqual((await env.invoke('history', 'list')).shared, []);
    assert.equal((await env.today()).together.active, false);
  } finally { await env.close(); }
});

test('普通纸条无关联食物时不误配冰箱里的其他菜，痕迹各自精确指向自身 ID', async () => {
  const env = await household();
  try {
    assert.ok((await env.home({ action: 'keep', dish: cake, place: 'fridge', half: true, recipient: 'pet' })).ok);
    const plain = await env.tools.feast_together({ action: 'note', place: 'window', note: '今晚海风很舒服，早点休息。' });
    assert.ok(!plain.failed, plain.text);
    const data = await env.today();
    assert.equal(data.home.foods.length, 1);
    assert.equal(data.home.notes.length, 1);
    assert.ok(!data.home.notes[0].food);
    const noteTrace = data.cottage.traces.find(tr => tr.kind === 'note');
    const foodTrace = data.cottage.traces.find(tr => tr.kind === 'food');
    assert.deepEqual(noteTrace.action, { type: 'open-note', id: data.home.notes[0].id });
    assert.deepEqual(foodTrace.action, { type: 'open-food', id: data.home.foods[0].id, revision: data.home.foods[0].revision });
  } finally { await env.close(); }
});

await report();
