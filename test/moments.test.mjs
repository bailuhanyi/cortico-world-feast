import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test, report, tempDir } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { playPath, readPlay, readDay, writePlay } from '../src/life/store.js';
import { canChoose, chooseMoment } from '../src/life/moments.js';
import { repeatedChoices } from '../src/life/album.js';
import { DEFAULTS } from '../src/config.js';

const start = Date.parse('2026-12-14T14:00:00+08:00');
const date = '2026-12-14';
const nextDate = '2026-12-15';
const openSlot = { start: '14:00', end: '17:00', activity: '自己的时间', category: 'personal', location: '家' };
const plans = slot => [
  { start: '00:00', end: '13:00', activity: '写完五千字' },
  { start: '13:00', end: '14:00', activity: '午睡' },
  { ...openSlot, ...slot },
  { start: '17:00', end: '24:00', activity: '晚餐', category: 'meal' },
];

async function fixture({ dataDir, now = start, cfg, random = () => 0.5, slot, pushDeferred } = {}) {
  const directory = dataDir || await tempDir('warmth-');
  const events = [];
  const warnings = [];
  const clock = { now };
  let tick;
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, mealReminder: false, lifeFreeSlots: '', lifeWardrobeOn: false, ...cfg },
    dataDir: directory, timezone: 'Asia/Shanghai', now: () => clock.now, random,
    timers: { setInterval(callback) { tick = callback; return 1; }, clearInterval() {}, setTimeout() {} },
  });
  await world.start({ pushDeferred, log: { info() {}, warn(...args) { warnings.push(args); } },
    async pushEvent(event) { events.push(event); return { ok: true }; } });
  const ui = world.webUi();
  const tools = Object.fromEntries(world.tools().map(tool => [tool.name, tool.handler]));
  const invoke = (method, ...args) => ui.invoke('today', method, args);
  const today = () => invoke('list');
  const pulse = async (minutes = 0) => {
    for (let step = 0; step <= minutes; step++) {
      if (step) clock.now += 60000;
      tick();
      await invoke('viewState');
    }
  };
  if (!dataDir) {
    const result = await tools.feast_life_plan({ date: 'today', items: plans(slot) });
    assert.ok(!result.failed, result.text);
  }
  return { directory, clock, world, today, invoke, pulse, tools, events, warnings };
}

async function loadLegacyJoin(dataDir, joinedAt, now = joinedAt) {
  const play = await readPlay(dataDir, date);
  play.done.at(-1).moment.joinedAt = joinedAt;
  await writePlay(dataDir, play);
  return fixture({ dataDir, now });
}

async function lunchFixture() {
  const pending = [];
  const setup = await fixture({
    now: Date.parse(`${date}T12:00:09+08:00`), cfg: { lifePlaceSource: 'story' },
    pushDeferred: (spec, options) => pending.push({ spec, options }),
  });
  const plan = await setup.tools.feast_life_plan({
    date, dayType: 'outing', work: false, mealSlots: ['12:10', '18:40'],
    items: [
      { start: '00:00', end: '12:00', activity: '自己的时间' },
      { start: '12:00', end: '13:30', activity: '吃午饭', category: 'meal', scene: '咖啡店', location: '街区', props: ['围巾'] },
      { start: '13:30', end: '18:40', activity: '去公园走走', location: '公园' },
      { start: '18:40', end: '24:00', activity: '在家' },
    ],
  });
  assert.ok(!plan.failed, plan.text);
  const render = () => {
    assert.equal(pending.length, 1);
    const { spec, options } = pending.shift();
    assert.equal(options.trigger, 'piggyback');
    return spec.render();
  };
  return { ...setup, pending, render };
}

test('请她陪吃只呈现邀请，主对话和小屋不代答也不添加用餐经历', async () => {
  const { world, today, tools } = await fixture();
  try {
    const original = await today();
    await world.webUi().invoke('together', 'invite', [{ company: 'pet' }]);
    const view = await today();
    assert.equal(view.together.company, 'pet');
    assert.equal(view.cottage.state.expression.bubble, '你请她陪你吃');
    assert.deepEqual(view.actual, original.actual);
    assert.deepEqual(view.today, original.today);
    const info = (await tools.feast_life_now({})).text;
    assert.match(info, /问你愿不愿意陪一会儿/);
    assert.doesNotMatch(info, /同桌用餐中/);
    await world.endTogether();
    assert.doesNotMatch((await tools.feast_life_now({})).text, /愿不愿意陪/);
  } finally { await world.stop(); }
});

test('外出时陪她吃不把人拉回小屋，随对话附带的近况保留确认地点且不重复', async () => {
  const { world, today, tools, render } = await lunchFixture();
  try {
    await tools.feast_life_play({ activity: '到了餐厅', nowLocation: '餐厅', sourceRef: 'dinner-company' });
    await world.webUi().invoke('together', 'invite', [{ company: 'owner' }]);
    const view = await today();
    assert.equal(view.cottage.state.awayPlace, '餐厅');
    assert.match(render(), /确认地点：餐厅.*主人说已经吃过了，想陪你吃/);
    assert.equal(render(), null);
    assert.deepEqual(view.eatenToday, []);
  } finally { await world.stop(); }
});

test('用餐中换店只改剩余地点，保留餐段、原来的前半段和后续安排', async () => {
  const { world, clock, today, tools } = await lunchFixture();
  try {
    clock.now += 5 * 60000;
    const log = { activity: '到了餐厅', nowLocation: '餐厅', sourceRef: 'lunch-stop' };
    assert.ok(!(await tools.feast_life_play(log)).failed);
    const view = await today();
    assert.equal(view.nowItem.category, 'meal');
    assert.equal(view.nowItem.scene, undefined);
    assert.equal(view.nowItem.location, '餐厅');
    assert.deepEqual(view.nowItem.props, ['围巾']);
    assert.equal(view.today.items.find(item => item.start === '12:00').scene, '咖啡店');
    assert.equal(view.cottage.state.awayPlace, '餐厅');
    assert.match((await tools.feast_life_now({})).text, /吃午饭（餐厅）/);
    assert.deepEqual(view.today.mealSlots, ['12:10', '18:40']);
    assert.equal(view.upcoming[0].activity, '去公园走走');
    assert.equal((await tools.feast_life_play(log)).deduped, true);
    assert.equal((await today()).actual.length, 1);
  } finally { await world.stop(); }
});

test('同轮回家与店名冲突时只记经历，确认到家后再同步，明确打盹才显示睡姿', async () => {
  const { world, clock, today, tools, directory, events, render } = await lunchFixture();
  try {
    assert.ok(!(await tools.feast_eat({ dish: '麻婆豆腐' })).failed);
    world.onRunPhase({ state: 'tools', running: ['fun_home'] });
    world.onRunPhase({ state: 'tools', running: [] });
    const log = { activity: '在餐厅吃午饭', nowLocation: '餐厅', sourceRef: 'trip-one' };
    const conflict = await tools.feast_life_play(log);
    assert.equal(conflict.saved, true);
    assert.match(conflict.text, /fun_home.*feast_life_start.*家/);
    assert.equal((await today()).cottage.state.away, true);
    const returned = await tools.feast_life_start({ destination: '家' });
    assert.ok(!returned.failed, returned.text);
    world.onTurnEnded();
    clock.now += 40 * 60000;
    const home = await today();
    assert.equal(home.nowItem.activity, '在家');
    assert.equal(home.nowItem.scene, undefined);
    assert.equal(home.cottage.state.away, false);
    assert.equal(home.moment, null);
    assert.equal(home.actual.length, 2);
    assert.equal((await tools.feast_life_play(log)).deduped, true);
    const report = (await tools.feast_life_now({})).text;
    assert.match(report, /在餐厅吃午饭/);
    assert.match(report, /12:00 确认地点：家/);
    assert.doesNotMatch(report, /咖啡店|正在：/);
    assert.match(render(), /在餐厅吃午饭.*确认地点：家.*没有.*活动/);
    assert.equal(render(), null);
    assert.ok(!(await tools.feast_life_start({ activity: '打个盹' })).failed);
    const nap = await today();
    assert.equal(nap.moment.pose, 'sleeping');
    assert.equal(nap.cottage.state.activity, 'sleeping');
    assert.equal(nap.rhythm.energy, '犯困');
    assert.match(render(), /确认地点：家.*正在：打个盹/);
    assert.match((await tools.feast_life_now({})).text, /精力犯困[\s\S]*正在：打个盹/);
    assert.equal((await readPlay(directory, date)).done.length, 2);
    clock.now = Date.parse(`${date}T13:30:00+08:00`);
    assert.equal((await today()).nowItem.location, '公园');
    assert.equal((await today()).moment, null);
    assert.notEqual((await today()).rhythm.energy, '犯困');
    assert.doesNotMatch((await tools.feast_life_now({})).text, /确认地点：家/);
    assert.doesNotMatch(render() ?? '', /打个盹|正在：/);
    assert.deepEqual(events, []);
  } finally { await world.stop(); }
});

test('同一分钟明确到家留住实吃记录，不把原场景并回来，重启后状态仍一致', async () => {
  const { world, tools, today, directory, clock } = await lunchFixture();
  try {
    await tools.feast_eat({ dish: '麻婆豆腐' });
    await tools.feast_life_play({ activity: '在餐厅吃午饭', nowLocation: '家', sourceRef: 'trip-two' });
    const view = await today();
    assert.equal(view.nowItem.location, '家');
    assert.equal(view.nowItem.end, '13:30');
    assert.equal(view.actual.length, 2);
    assert.deepEqual(view.today.mealSlots, ['12:10', '18:40']);
  } finally { await world.stop(); }
  const resumed = await fixture({ dataDir: directory, now: clock.now + 600000 });
  try {
    assert.equal((await resumed.today()).cottage.state.away, false);
    const report = (await resumed.tools.feast_life_now({})).text;
    assert.match(report, /确认地点：家/);
    assert.doesNotMatch(report, /咖啡店|正在：/);
  } finally { await resumed.world.stop(); }
});

test('用餐计划、仅尝一口和未核实的去向不能触发饭后活动，停用后不附带事实', async () => {
  const { world, tools, today, render, pending } = await lunchFixture();
  try {
    assert.equal(render(), null);
    assert.equal((await tools.feast_life_start({ activity: '午睡' })).failed, true);
    assert.ok((await world.inviteTogether()).ok);
    assert.ok((await world.biteTogether('mapo-tofu')).ok);
    assert.ok((await world.endTogether()).ok);
    assert.equal(render(), null);
    await tools.feast_life_play({ activity: '午饭时看了会儿窗外' });
    const view = await today();
    assert.equal(view.nowItem.scene, '咖啡店');
    assert.equal(view.moment, null);
    await tools.feast_life_play({ activity: '到家了', nowLocation: '家' });
    assert.equal((await today()).nowItem.category, 'meal');
    world.cfg.lifeEnabled = false;
    assert.equal(render(), null);
    world.cfg.lifeEnabled = true;
    assert.equal(pending.length, 1);
  } finally { await world.stop(); }
  assert.equal(render(), null);
  assert.equal(pending.length, 0);
});

test('居家选择只在定时器中发生，日程与月历、对话、手账和小屋一致，不新增唤醒', async () => {
  const { directory, world, today, invoke, pulse, tools, events } = await fixture();
  try {
    const plan = await readDay(directory, date);
    const first = await today();
    assert.deepEqual(first.actual, []);
    assert.equal(first.moment, null);
    const query = await tools.feast_life_now({});
    assert.doesNotMatch(query.text, /写完五千字|午睡|正在：/);
    assert.match(query.text, /原安排.*自己的时间/);
    assert.equal(await readPlay(directory, date), null);
    await pulse(5);
    const active = await today();
    assert.equal(active.moment.source, 'local');
    assert.equal(active.moment.pose, 'looking_outside');
    assert.equal(active.cottage.state.source, 'moment');
    assert.equal(active.cottage.state.activity, active.moment.pose);
    assert.equal(active.cottage.state.expression.bubble, active.moment.activity);
    assert.equal(active.actual.length, 1);
    assert.equal(active.actual[0].phase, 'started');
    assert.equal(active.actual[0].text, active.moment.activity);
    assert.equal(active.nowItem.activity, openSlot.activity);
    assert.deepEqual(await readDay(directory, date), plan);
    assert.ok((await tools.feast_life_now({})).text.includes(`正在：${active.moment.activity}`));
    assert.deepEqual((await invoke('review', date)).actual, active.actual);
    assert.equal((await invoke('calendar', '2026-12')).days.find(day => day.date === date).hasActual, true);
    await pulse(2);
    assert.equal((await today()).actual.length, 1);
    assert.equal(events.length, 0);
  } finally { await world.stop(); }
});

test('昨天留下的真实进度可以再续，不凭时间捏造页码或完结，放下后立即退出', async () => {
  const { world, clock, tools, today, pulse, directory } = await fixture();
  try {
    const added = await tools.feast_life_thread({ action: 'add', text: '明天继续读那本海边的散文集' });
    const [thread] = (await today()).threads.items;
    assert.ok(added.text.includes(thread.id));
    const action = { activity: '读书', threadId: thread.id };
    assert.ok(!(await tools.feast_life_start(action)).failed);
    assert.equal((await tools.feast_life_start(action)).unchanged, true);
    const record = { activity: '读到第三章', note: '停在第三章开头', threadId: thread.id, sourceRef: 'chapter-3' };
    clock.now += 5000;
    assert.ok(!(await tools.feast_life_play(record)).failed);
    assert.equal((await tools.feast_life_play(record)).deduped, true);
    assert.equal((await today()).moment, null);
    assert.equal((await readPlay(directory, date)).done.length, 2);
    await tools.feast_life_plan({ date: 'tomorrow', items: plans() });
    clock.now = start + 86400000;
    await pulse(6);
    const resumed = await today();
    assert.equal(resumed.moment.fromDate, date);
    assert.equal(resumed.moment.threadId, thread.id);
    assert.equal(resumed.moment.lastNote.text, record.note);
    assert.equal(resumed.cottage.state.activity, 'reading');
    assert.equal(resumed.actual.length, 1);
    assert.equal(resumed.actual[0].fromDate, date);
    assert.equal(resumed.actual[0].note, '');
    assert.equal(resumed.threads.items[0].status, 'active');
    const listed = JSON.parse((await tools.feast_life_thread({ action: 'list' })).text);
    assert.equal(listed.items[0].last.startedOnly, true);
    assert.deepEqual(listed.items[0].last.lastNote, { date, text: record.note });
    assert.match((await tools.feast_life_start({})).text, /停在第三章开头/);
    assert.match((await tools.feast_life_now({})).text, /停在第三章开头/);
    assert.equal((await readPlay(directory, nextDate)).done.length, 1);
    await tools.feast_life_thread({ action: 'drop', id: thread.id });
    assert.equal((await today()).moment, null);
    assert.equal((await tools.feast_life_start(action)).failed, true);
    assert.equal((await tools.feast_life_play(record)).failed, true);
    assert.equal((await today()).actual.length, 1);
  } finally { await world.stop(); }
});

test('旧互动请求不会阻塞自主活动，主对话可以改主意，临时姿势和日程调整仍然生效', async () => {
  const { world, tools, clock, today, pulse, invoke } = await fixture();
  try {
    await pulse(3);
    assert.equal((await today()).actual.length, 0);
    assert.equal((await invoke('companion', { active: true })).ok, false);
    await pulse(1);
    assert.equal((await today()).actual.length, 1);
    const choice = await tools.feast_life_start({ activity: '画画' });
    assert.ok(!choice.failed, choice.text);
    assert.equal((await today()).cottage.state.activity, 'painting');
    clock.now += 1000;
    await tools.feast_life_start({ activity: '读书' });
    const reading = await today();
    assert.equal(reading.moment.activity, '读书');
    assert.equal(reading.actual.length, 3);
    const temp = await invoke('cottageTempActivity', { activity: 'gaming', revision: reading.cottage.revision });
    assert.equal(temp.ok, true);
    assert.equal((await today()).moment, null);
    assert.equal((await tools.feast_life_start({ activity: '画画' })).failed, true);
    assert.equal((await today()).cottage.state.source, 'temp');
    await invoke('adjust', { start: '14:00', end: '17:00', activity: '在家休息', location: '家' });
    await pulse(6);
    assert.equal((await today()).actual.length, 3);
    assert.equal((await today()).nowItem.activity, '在家休息');
  } finally { await world.stop(); }
});

test('重启后主对话与小屋接续同一个居家活动，沿用原截止时间，不补写或重发', async () => {
  const at = time => Date.parse(`${date}T${time}+08:00`);
  const first = await fixture({ now: at('12:20:10'), random: () => 0.93 });
  const action = { activity: '窝沙发追剧' };
  const file = playPath(first.directory, date);
  let before, saved;
  try {
    const plan = await first.tools.feast_life_plan({ date, work: false, items: [
      { start: '00:00', end: '12:15', activity: '午饭', category: 'meal' },
      { start: '12:15', end: '13:30', activity: '在家', location: '家', category: 'personal' },
      { start: '13:30', end: '24:00', activity: '出门', location: '咖啡馆' },
    ] });
    assert.ok(!plan.failed, plan.text);
    assert.ok(!(await first.tools.feast_life_start(action)).failed);
    before = await first.today();
    assert.equal(before.moment.pose, 'watching');
    assert.equal((await readPlay(first.directory, date)).done[0].moment.until, at('13:25:10'));
    saved = await readFile(file, 'utf8');
  } finally { await first.world.stop(); }
  const pending = [];
  const second = await fixture({ dataDir: first.directory, now: at('13:08:23'), pushDeferred: spec => pending.push(spec) });
  try {
    const restored = await second.today();
    assert.deepEqual(restored.moment, before.moment);
    assert.deepEqual(restored.actual, before.actual);
    assert.deepEqual(restored.nowItem, before.nowItem);
    assert.equal(restored.cottage.state.source, 'moment');
    assert.equal(restored.cottage.state.spot, '双人沙发');
    assert.equal(restored.cottage.state.environment.tvOn, true);
    assert.match(pending.shift().render(), /正在：窝沙发追剧/);
    assert.equal(pending.shift().render(), null);
    assert.equal((await second.tools.feast_life_start(action)).unchanged, true);
    await second.pulse(2);
    assert.match((await second.tools.feast_life_now({})).text, /正在：窝沙发追剧/);
    assert.equal((await second.today()).cottage.state.activity, 'watching');
    await second.pulse(14);
    second.clock.now = at('13:25:09');
    assert.equal((await second.today()).moment.activity, action.activity);
    second.clock.now = at('13:25:10');
    assert.equal((await second.today()).moment, null);
    assert.doesNotMatch((await second.tools.feast_life_now({})).text, /正在：/);
    assert.equal((await second.today()).cottage.state.environment.tvOn, false);
    assert.deepEqual(second.events, []);
    assert.equal(await readFile(file, 'utf8'), saved);
  } finally { await second.world.stop(); }
  const expired = await fixture({ dataDir: first.directory, now: at('13:25:11') });
  try {
    assert.equal((await expired.today()).moment, null);
    assert.deepEqual((await expired.today()).actual, before.actual);
    expired.clock.now = at('13:30:00');
    assert.equal((await expired.today()).cottage.state.awayPlace, '咖啡馆');
  } finally { await expired.world.stop(); }
});

test('只是端来一道菜不打断阅读，关掉小屋也能接续同一件小事', async () => {
  const first = await fixture();
  let original;
  try {
    await first.tools.feast_life_thread({ action: 'add', text: '读那本散文集' });
    const [thread] = (await first.today()).threads.items;
    assert.ok(!(await first.tools.feast_life_start({ activity: '读书', threadId: thread.id })).failed);
    original = (await first.today()).moment;
    first.clock.now += 60000;
    const plate = await first.world.webUi().invoke('menu', 'serveSelection', [{ dishes: ['mapo-tofu'] }]);
    assert.ok(plate.ok, plate.message);
    assert.deepEqual((await first.today()).moment, original);
  } finally { await first.world.stop(); }
  const second = await fixture({ dataDir: first.directory, now: start + 120000, cfg: { cottageEnabled: false } });
  try {
    const view = await second.today();
    assert.ok(view.pending);
    assert.equal(view.cottage.enabled, false);
    assert.deepEqual(view.moment, original);
    assert.match((await second.tools.feast_life_now({})).text, /正在：读书[\s\S]*读那本散文集/);
    second.world.cfg.cottageEnabled = true;
    assert.equal((await second.today()).cottage.state.activity, 'reading');
  } finally { await second.world.stop(); }
});

test('重启不恢复被进食、同桌、改动、临时动作、放下或后续记录打断的活动', async () => {
  for (const reason of ['meal', 'table', 'afterTable', 'away', 'temp', 'follow', 'thread', 'progress', 'disabled', 'future']) {
    const first = await fixture();
    let count;
    try {
      let threadId;
      if (reason === 'thread') {
        await first.tools.feast_life_thread({ action: 'add', text: '这两天在读的书' });
        threadId = (await first.today()).threads.items[0].id;
      }
      const result = await first.tools.feast_life_start({ activity: '读书', threadId });
      assert.ok(!result.failed, result.text);
      first.clock.now += 60000;
      if (reason === 'meal') assert.ok(!(await first.tools.feast_eat({ dish: '麻婆豆腐' })).failed);
      if (reason === 'table' || reason === 'afterTable') assert.ok((await first.world.inviteTogether()).ok);
      if (reason === 'afterTable') await first.world.endTogether();
      if (reason === 'away') assert.ok(!(await first.tools.feast_life_start({ destination: '咖啡馆' })).failed);
      if (reason === 'temp' || reason === 'follow') {
        const revision = (await first.today()).cottage.revision;
        const temp = await first.invoke('cottageTempActivity', { activity: 'gaming', revision });
        assert.ok(temp.ok);
        if (reason === 'follow') assert.ok((await first.invoke('cottageTempActivity', { followSchedule: true, revision: temp.revision })).ok);
      }
      if (reason === 'thread') await first.tools.feast_life_thread({ action: 'drop', id: threadId });
      if (reason === 'progress') await first.tools.feast_life_play({ activity: '读完两章' });
      count = (await first.today()).actual.length;
    } finally { await first.world.stop(); }
    const second = await fixture({ dataDir: first.directory, now: reason === 'future' ? start - 1 : start + 90000,
      cfg: { lifeEnabled: reason !== 'disabled' } });
    try {
      const view = await second.today();
      assert.equal(view.moment, null, reason);
      assert.doesNotMatch((await second.tools.feast_life_now({})).text, /正在：读书/, reason);
      if (reason !== 'future') assert.equal(view.actual.length, count, reason);
      if (reason === 'table') assert.equal(view.cottage.state.source, 'table');
      if (reason === 'away') assert.equal(view.cottage.state.away, true);
      if (reason === 'temp') assert.equal(view.cottage.state.source, 'temp');
    } finally { await second.world.stop(); }
  }
});

test('重启与长时间休眠不补写，不复活本地自动活动，跨时段只回到计划', async () => {
  const first = await fixture();
  try {
    await first.pulse(5);
    assert.equal((await first.today()).actual.length, 1);
  } finally { await first.world.stop(); }
  const second = await fixture({ dataDir: first.directory, now: first.clock.now + 60000 });
  try {
    await second.pulse(6);
    assert.equal((await second.today()).moment, null);
    assert.equal((await second.today()).actual.length, 1);
    second.clock.now = start + 180 * 60000;
    await second.pulse(8);
    const after = await second.today();
    assert.equal(after.actual.length, 1);
    assert.equal(after.nowItem.activity, '晚餐');
    assert.equal(after.moment, null);
    assert.equal(after.cottage.state.source, 'schedule');
  } finally { await second.world.stop(); }
});

test('定时器暂停后，明确开始的活动按原时限持续，设备唤醒不延长也不补写', async () => {
  const { world, tools, clock, pulse, today, directory } = await fixture();
  try {
    const action = { activity: '在沙发上看剧' };
    assert.ok(!(await tools.feast_life_start(action)).failed);
    const file = playPath(directory, date);
    const saved = await readFile(file, 'utf8');
    const original = (await today()).moment;
    clock.now += 15 * 60000;
    assert.deepEqual((await today()).moment, original);
    assert.match((await tools.feast_life_now({})).text, /正在：在沙发上看剧/);
    await pulse();
    assert.deepEqual((await today()).moment, original);
    assert.ok((await tools.feast_life_start(action)).unchanged);
    clock.now = (await readPlay(directory, date)).done.at(-1).moment.until;
    await pulse();
    assert.equal((await today()).moment, null);
    assert.equal((await today()).cottage.state.environment.tvOn, false);
    assert.equal(await readFile(file, 'utf8'), saved);
  } finally { await world.stop(); }
});

test('保护睡眠、约定、忙碌、外出、用餐、关闭及今日暂停，允许安静地什么也不做', async () => {
  for (const slot of [{ activity: '午休' }, { activity: '上班' }, { activity: '一起读书' }, { category: 'meal' },
    { activity: '看书', location: '公园' }, { activity: '返程' }, { activity: '自由活动', with: ['朋友'] },
    { category: 'sleep' }, { activity: '自习' }, { activity: '自己的时间', detail: '已经约好' }]) {
    assert.equal(canChoose({ source: 'coo' }, { ...openSlot, ...slot }, 842), false, JSON.stringify(slot));
  }
  assert.equal(chooseMoment({ item: openSlot, recent: [], previous: [], random: () => 0 }), null);
  for (const mode of ['off', 'paused', 'together', 'disabled']) {
    const { world, today, pulse, invoke } = await fixture();
    try {
      if (mode === 'off') world.cfg.lifeFreeEnabled = false;
      if (mode === 'disabled') world.cfg.lifeEnabled = false;
      if (mode === 'paused') await invoke('freeSkip');
      if (mode === 'together') assert.equal((await world.inviteTogether()).ok, true);
      await pulse(7);
      const result = await today();
      assert.deepEqual(result.actual, [], mode);
      assert.equal(result.moment, null, mode);
      if (mode === 'together') assert.equal(result.cottage.state.source, 'table');
    } finally { await world.stop(); }
  }
});

test('没有小屋时生活照常，换计划保留经历，关闭自主活动后不再显示进行中', async () => {
  const { world, today, pulse, tools } = await fixture({ cfg: { cottageEnabled: false } });
  try {
    await pulse(6);
    const view = await today();
    assert.equal(view.cottage.enabled, false);
    assert.ok(view.moment);
    world.cfg.lifeFreeEnabled = false;
    assert.equal((await today()).moment, null);
    await tools.feast_life_adjust({ start: '14:00', end: '17:00', activity: '开会', category: 'work' });
    world.cfg.lifeFreeEnabled = true;
    await pulse(6);
    assert.deepEqual((await today()).actual, view.actual);
    assert.equal((await today()).moment, null);
    assert.equal((await tools.feast_life_start({ activity: '看书' })).failed, true);
  } finally { await world.stop(); }
});

test('写入失败时不发布新活动，不覆盖损坏的记录', async () => {
  const { directory, world, pulse, today, tools } = await fixture();
  try {
    const file = playPath(directory, date);
    await writeFile(file, '{broken', 'utf8');
    await mkdir(`${file}.bak`);
    await pulse(5);
    const broken = await today();
    assert.equal(broken.moment, null);
    assert.ok(broken.storageIssues.some(issue => issue.key === 'play'));
    assert.equal((await tools.feast_life_start({ activity: '看书' })).failed, true);
    assert.equal(await readFile(file, 'utf8'), '{broken');
  } finally { await world.stop(); }
});

test('不把计划或建议记为事实，拒绝改写结构损坏的活动记录', async () => {
  const { directory, tools, today, world, pulse } = await fixture();
  try {
    for (const activity of ['想看电影', '明天继续读书', '计划晚上画画', '准备去书店']) {
      assert.equal((await tools.feast_life_start({ activity })).failed, true);
      assert.equal((await tools.feast_life_play({ activity })).failed, true);
    }
    assert.deepEqual((await today()).actual, []);
    const file = playPath(directory, date);
    const broken = JSON.stringify({ date, done: '原记录' });
    await writeFile(file, broken);
    await pulse(5);
    assert.ok((await today()).storageIssues.some(issue => issue.key === 'play'));
    assert.equal((await tools.feast_life_play({ activity: '读书' })).failed, true);
    assert.equal(await readFile(file, 'utf8'), broken);
  } finally { await world.stop(); }
});

test('同一天休眠后可以明确开始新活动，换段、关闭再开都不复活旧活动', async () => {
  const { tools, today, world, pulse, clock } = await fixture();
  try {
    await pulse(6);
    clock.now += 15 * 60000;
    assert.equal((await today()).moment, null);
    assert.ok(!(await tools.feast_life_start({ activity: '读书' })).failed);
    assert.equal((await today()).moment.activity, '读书');
    world.cfg.enabled = false;
    await pulse(1);
    world.cfg.enabled = true;
    await pulse(2);
    assert.equal((await today()).moment, null);
    assert.equal((await today()).actual.length, 2);
    clock.now += 86400000;
    assert.equal((await tools.feast_life_start({ activity: '读书' })).failed, true);
    assert.doesNotMatch((await tools.feast_life_now({})).text, /正在：|原安排/);
  } finally { await world.stop(); }
});

test('居家空档不接管有条件、共同或外部的小事，也不重复选同一句', () => {
  const choose = (text, options = {}) => chooseMoment({
    item: openSlot, date: nextDate, minute: 900, recent: [], random: () => 0.5,
    previous: [{ thread: { id: 'book', source: 'coo', sourceDate: date, text }, pose: 'reading', activity: '看书' }],
    ...options,
  });
  for (const text of ['等你回来一起看书', '周末读完这本书', '暂停看书', '如果下雨就看书', '看完读书视频']) {
    assert.equal(choose(text).prior, undefined);
  }
  assert.equal(choose('明天继续看书', { date }).prior, undefined);
  assert.equal(choose('明天继续看书').prior.thread.id, 'book');
  assert.equal(choose('如果下雨就看书', { weather: 'rain' }).activity, '在窗边听雨');
  const recent = [{ activity: '在窗边看海', moment: { pose: 'looking_outside' } }];
  assert.equal(choose('暂停看书', { recent, lastMealMinutes: 20 }).activity, '饭后在客厅坐一会儿');
});

test('用餐和损坏日程不会触发本地活动，原来的自由提醒只按可用时间发', async () => {
  const meal = await fixture({ slot: { category: 'meal', activity: '午餐' }, cfg: { lifeFreeSlots: '14:01', lifeFreeBusyCall: false } });
  try {
    await meal.pulse(6);
    assert.equal(meal.events.length, 0);
    assert.deepEqual((await meal.today()).actual, []);
  } finally { await meal.world.stop(); }
  const home = await fixture();
  try {
    await home.pulse(1);
    await writeFile(`${home.directory}/feast/life/${date}.json`, '{broken');
    await home.pulse(6);
    assert.equal(await readPlay(home.directory, date), null);
    assert.equal((await home.today()).moment, null);
  } finally { await home.world.stop(); }
});

test('旧版陪看记录保留一次，追剧进度可接续，暂停重启不复活，次日保留原进度', async () => {
  const original = await fixture();
  const activity = '窝沙发追剧';
  let threadId;
  try {
    await original.tools.feast_life_thread({ action: 'add', text: '接着看海边的电影' });
    threadId = (await original.today()).threads.items[0].id;
    await original.tools.feast_life_plan({ date: 'tomorrow', items: plans() });
    await original.tools.feast_life_start({ activity, threadId });
    const file = playPath(original.directory, date);
    const before = await readFile(file, 'utf8');
    assert.equal((await original.invoke('companion', { active: true, at: start, pose: 'watching' })).ok, false);
    assert.equal(await readFile(file, 'utf8'), before);
    assert.equal((await original.today()).moment.joinedAt, undefined);
    assert.equal((await original.invoke('album')).items.length, 0);
  } finally { await original.world.stop(); }
  const first = await loadLegacyJoin(original.directory, start + 20 * 60000);
  try {
    assert.equal((await first.today()).actual[0].joinedAt, start + 20 * 60000);
    assert.match((await first.tools.feast_life_now({})).text, /主人曾加入/);
    first.clock.now = start + 45 * 60000;
    for (const args of [{ activity: '读书' }, { nowLocation: '家' }, { threadId: 'bad' }, { phase: 'made-up' }]) {
      assert.ok((await first.tools.feast_life_play({ activity, phase: 'continue', ...args })).failed);
    }
    const progress = { activity, phase: 'continue', note: '看到第 23 分钟', sourceRef: 'minute-23' };
    const result = await first.tools.feast_life_play(progress);
    assert.ok(!result.failed, result.text);
    assert.equal((await first.tools.feast_life_play(progress)).deduped, true);
    const today = await first.today();
    assert.equal(today.moment.hm, '14:00');
    assert.equal(today.moment.lastNote.text, progress.note);
    assert.equal(today.moment.threadId, threadId);
    assert.equal(today.actual.length, 2);
    assert.equal(today.diary.facts.at(-1).kind, 'continue');
    assert.equal(today.cottage.state.environment.tvOn, true);
    assert.equal((await first.invoke('album')).items.length, 1);
  } finally { await first.world.stop(); }
  const second = await fixture({ dataDir: first.directory, now: start + 60 * 60000 });
  try {
    const current = (await second.today()).moment;
    assert.equal(current.activity, activity);
    assert.equal(current.joinedAt, start + 20 * 60000);
    assert.equal((await second.invoke('companion', { active: true, at: current.at, pose: 'watching' })).ok, false);
    await second.tools.feast_life_play({ activity, phase: 'pause', note: '停在第 26 分钟' });
    assert.equal((await second.today()).moment, null);
    assert.match((await second.tools.feast_life_now({})).text, /暂停窝沙发追剧/);
    assert.ok((await second.tools.feast_life_play({ activity, phase: 'continue' })).failed);
  } finally { await second.world.stop(); }
  const third = await fixture({ dataDir: first.directory, now: start + 61 * 60000 });
  try {
    assert.equal((await third.today()).moment, null);
    third.clock.now = start + 86400000;
    await third.pulse(6);
    assert.notEqual((await third.today()).moment?.pose, 'watching');
    await third.tools.feast_life_start({ activity, threadId });
    const current = (await third.today()).moment;
    assert.equal(current.fromDate, date);
    assert.equal(current.lastNote.text, '停在第 26 分钟');
    assert.ok(!(await third.tools.feast_life_play({ activity, phase: 'end' })).failed);
    assert.equal((await third.today()).moment, null);
    assert.equal((await third.today()).threads.items[0].status, 'active');
    assert.equal((await third.invoke('album')).items.length, 1);
  } finally { await third.world.stop(); }
});

test('作品集按经历收录，拦截空作品、候选纪念品、无效相片，读取不唤醒模型', async () => {
  const setup = await fixture({ cfg: { lifePlaceSource: 'story' } });
  try {
    const { tools, invoke, today, directory } = setup;
    const writing = { piece: 'writing', activity: '潮汐', note: '潮水退了，\n窗边还有一盏灯。' };
    const souvenir = { piece: 'souvenir', activity: '去了水族馆', note: '鲸鱼挂件', sourceRef: 'trip-1' };
    for (const args of [{ ...writing, note: '' }, { ...writing, note: '长'.repeat(301) },
      { ...souvenir, sourceRef: '' }, { ...souvenir, note: '候选纪念品' }]) {
      assert.ok((await tools.feast_life_play(args)).failed);
    }
    assert.equal((await invoke('album')).items.length, 0);
    for (const args of [writing, souvenir]) assert.ok(!(await tools.feast_life_play(args)).failed);
    assert.ok((await tools.feast_life_play(souvenir)).deduped);
    const original = await readFile(playPath(directory, date), 'utf8');
    const entries = (await invoke('album')).items;
    assert.equal(entries.length, 2);
    assert.equal(entries.find(item => item.kind === 'writing').detail, writing.note);
    assert.equal(entries.find(item => item.kind === 'souvenir').title, souvenir.note);
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aL8AAAAASUVORK5CYII=';
    const photo = { action: 'add', date, sourceId: (await today()).actual[0].id, dataUrl };
    for (const invalid of [{ sourceId: 'unknown' }, { dataUrl: 'file:///local' }, { date: nextDate }]) {
      assert.equal((await invoke('albumPhoto', { ...photo, ...invalid })).ok, false);
    }
    assert.ok((await invoke('albumPhoto', photo)).ok);
    assert.equal((await invoke('albumPhoto', photo)).ok, false);
    const saved = (await invoke('album')).items.find(item => item.kind === 'photo');
    assert.equal(saved.title, writing.activity);
    assert.ok((await invoke('albumPhoto', { ...saved, action: 'remove' })).ok);
    assert.equal((await invoke('album')).items.length, 2);
    for (const suffix of ['', '.bak']) {
      assert.deepEqual(JSON.parse(await readFile(`${directory}/feast/life/album.json${suffix}`, 'utf8')).items, []);
    }
    assert.equal(await readFile(playPath(directory, date), 'utf8'), original);
    assert.equal(setup.events.length, 0);
  } finally { await setup.world.stop(); }
});

test('近期规律按不同日计数，忽略本地动作、同日重复、进度和未来记录', () => {
  const day = (offset, extra) => {
    const at = start + offset * 86400000;
    const entry = { at, activity: '捏陶土', ...extra };
    return { date: new Date(at).toISOString().slice(0, 10), done: [entry, entry] };
  };
  const recent = [day(-14), day(-13), day(-9), day(-6, { phase: 'pause' }),
    day(-5, { moment: { source: 'local' } }), day(0, { at: start + 10 }), day(1)];
  assert.deepEqual(repeatedChoices(recent, start, 'Asia/Shanghai'), []);
  assert.deepEqual(repeatedChoices([...recent, day(0)], start, 'Asia/Shanghai'), [{ title: '捏陶土', days: 3, date }]);
});

test('快到双方约好的时间不插入随机活动，也不自动算作赴约', async () => {
  const setup = await fixture();
  try {
    const proposed = await setup.invoke('thread', { action: 'propose', when: `${date} 14:10`, text: '一起喝茶' });
    const id = proposed.threads.items[0].id;
    assert.ok(!(await setup.tools.feast_life_thread({ action: 'agree', id })).failed);
    await setup.pulse(12);
    const result = await setup.today();
    assert.equal(result.meetings[0].confirmed, true);
    assert.equal(result.moment, null);
    assert.deepEqual(result.actual, []);
    assert.deepEqual((await setup.invoke('review', date)).met, []);
  } finally { await setup.world.stop(); }
});

test('同名英文追剧日程暂停后关闭电视，回拨时间不提前显示陪伴', async () => {
  const activity = 'Watching a movie';
  const original = await fixture({ slot: { activity } });
  try {
    assert.ok(!(await original.tools.feast_life_start({ activity })).failed);
  } finally { await original.world.stop(); }
  const setup = await loadLegacyJoin(original.directory, start + 60000, start + 30000);
  try {
    const previous = await setup.today();
    assert.equal(previous.actual[0].joinedAt, undefined);
    assert.equal(previous.moment?.joinedAt, undefined);
    setup.clock.now = start + 120000;
    assert.equal((await setup.today()).moment.joinedAt, start + 60000);
    assert.ok(!(await setup.tools.feast_life_play({ activity, phase: 'pause', note: 'At 2 minutes' })).failed);
    const paused = await setup.today();
    assert.equal(paused.cottage.state.environment.tvOn, false);
    assert.equal(paused.moment, null);
    assert.equal(paused.nowItem.activity, activity);
  } finally { await setup.world.stop(); }
});

test('跨周小事能略过读不到的历史日，保留原档并找回书签', async () => {
  const setup = await fixture();
  try {
    await setup.tools.feast_life_thread({ action: 'add', text: '继续读游记' });
    const threadId = (await setup.today()).threads.items[0].id;
    await setup.tools.feast_life_start({ activity: '读书', threadId });
    setup.clock.now += 60000;
    await setup.tools.feast_life_play({ activity: '读书', phase: 'pause', note: '读到第二章' });
    const damaged = playPath(setup.directory, nextDate);
    await writeFile(damaged, '{broken');
    setup.clock.now = start + 10 * 86400000;
    const result = await setup.today();
    assert.equal(result.lastByThread[0].lastNote.text, '读到第二章');
    assert.equal(result.lastByThread[0].pose, 'reading');
    assert.equal(await readFile(damaged, 'utf8'), '{broken');
    assert.equal((await setup.invoke('album')).incomplete, true);
  } finally { await setup.world.stop(); }
});

await report();
