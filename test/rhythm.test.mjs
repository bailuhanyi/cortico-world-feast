import assert from 'node:assert/strict';
import { test, report } from './harness.mjs';
import { lifeRhythm, nowText, envBlock, momentLine, freeEventText, freeRhythmLine, planEventText } from '../src/life/index.js';
import { DEFAULTS } from '../src/config.js';

const date = '2026-12-02';
const at = (hm) => Date.parse(`${date}T${hm}:00+08:00`);
const day = (dayType = 'restday', items = []) => ({ date, dayType: { id: dayType }, items });
const item = (start, end, activity, category) => ({ start, end, activity, category });
const rhythmAt = (hm, options = {}) => lifeRhythm({ nowMs: at(hm), ...options });

test('日型与时刻共同划分清晨、上午、午间、下午和傍晚', () => {
  for (const [type, morning, noon, evening] of [
    ['workday', '08:00', '11:30', '18:00'],
    ['wfh', '09:00', '12:00', '17:00'],
    ['restday', '10:00', '12:00', '17:00'],
  ]) {
    const today = day(type);
    for (const [hm, phase, label] of [
      ['05:00', 'dawn', '清晨'], [morning, 'morning', '上午'], [noon, 'noon', '午间'],
      ['14:00', 'afternoon', '下午'], [evening, 'evening', '傍晚'],
      ['20:00', 'night', '夜间'], ['23:00', 'lateNight', '深夜'], ['04:59', 'lateNight', '深夜'],
    ]) {
      const result = rhythmAt(hm, { today });
      assert.equal(result.phase, phase, `${type} ${hm}`);
      assert.equal(result.phaseLabel, label);
    }
  }
  assert.equal(rhythmAt('08:30', { today: day('wfh') }).phase, 'dawn');
  assert.equal(rhythmAt('09:30', { today: day('restday') }).phase, 'dawn');
  assert.equal(rhythmAt('17:30', { today: day('workday') }).phase, 'afternoon');
});

test('本地时区决定日期和时段，老字符串日型与 work=false 可安全兼容', () => {
  assert.equal(rhythmAt('08:30', { today: { dayType: 'workday' } }).phase, 'morning');
  assert.equal(rhythmAt('08:30', { today: { dayType: 'workday', work: false } }).phase, 'dawn');
  const result = rhythmAt('08:30', { tz: 'UTC', actual: [{ at: at('08:10'), activity: '看书' }] });
  assert.equal(result.phase, 'lateNight');
  assert.equal(result.lateNight, true);
});

test('深夜睡眠与非睡眠活动分开判别，不把睡着当熬夜', () => {
  const sleeping = day('restday', [item('00:00', '06:00', '回笼觉')]);
  assert.equal(rhythmAt('02:00', { today: sleeping }).lateNight, false);
  assert.equal(rhythmAt('02:00', { today: sleeping }).energy, '犯困');
  const awake = day('restday', [item('00:00', '06:00', '睡前看书')]);
  assert.equal(rhythmAt('02:00', { today: awake }).lateNight, true);
  const actual = [{ kind: 'activity', text: '赶稿', at: at('01:40') }];
  assert.equal(rhythmAt('02:00', { today: sleeping, actual }).lateNight, true);
  assert.equal(rhythmAt('09:00', { actual }).energy, '有点累');
  assert.equal(rhythmAt('09:00', { actual: [{ activity: '午睡', at: at('01:40') }] }).energy, '平稳');
});

test('连续忙碌会累，日程中的休息与实际小憩能缓和', () => {
  const today = day('workday', [item('08:00', '10:00', '办公'), item('10:00', '13:00', '开会')]);
  assert.equal(rhythmAt('12:30', { today }).energy, '有点累');
  assert.equal(rhythmAt('12:30', { today, actual: [{ at: at('12:00'), text: '休息一会儿' }] }).energy, '平稳');
  const withBreak = day('workday', [item('08:00', '10:00', '办公'), item('10:00', '11:00', '散步'), item('11:00', '13:00', '办公')]);
  assert.equal(rhythmAt('12:30', { today: withBreak }).energy, '平稳');
});

test('近期吃饭和反馈可影响节奏，文案只引用事实，不代写心情', () => {
  const todayMeals = [{ at: at('12:00'), id: 'rice' }];
  const actual = [{ at: at('12:20'), kind: 'activity', text: '画画', note: '很开心' }];
  const happy = rhythmAt('13:00', { todayMeals, actual });
  assert.equal(happy.energy, '饱满');
  assert.equal(happy.vibe, '近三小时有用餐记录。');
  const todayReactions = [{ at: at('12:10'), liked: true }];
  assert.match(rhythmAt('13:00', { todayMeals, todayReactions }).vibe, /反馈为喜欢/);
  assert.equal(rhythmAt('13:00', { todayMeals, todayReactions }).energy, '饱满');
  assert.equal(rhythmAt('18:00', { todayMeals, todayReactions, actual }).energy, '平稳');
  const unhappy = rhythmAt('13:00', { todayMeals, todayReactions: [{ at: at('12:10'), liked: false }] });
  assert.equal(unhappy.energy, '平稳');
  assert.match(unhappy.vibe, /反馈为不喜欢/);
  assert.doesNotMatch(rhythmAt('13:00', { todayMeals, actual: [{ ...actual[0], note: '不开心' }] }).vibe, /开心/);
});

test('积极反馈不会盖过深夜困意或连续忙碌', () => {
  const today = day('workday', [item('08:00', '24:00', '加班')]);
  for (const [hm, energy] of [['13:00', '有点累'], ['23:30', '犯困']]) {
    const result = rhythmAt(hm, { today, todayMeals: [{ at: at(hm) }], todayReactions: [{ at: at(hm), liked: true }] });
    assert.equal(result.energy, energy);
  }
});

test('同一餐多道菜按九十分钟窗口归并，尝一口不算一顿，活动单独计数', () => {
  const result = rhythmAt('20:00', {
    todayMeals: [{ at: at('08:00') }, { at: at('12:00') }, { at: at('12:10') }, { at: at('18:00') }, { at: at('20:00'), bite: true }],
    actual: [{ at: at('12:00'), kind: 'meal' }, { at: at('15:00'), kind: 'activity', text: '画画' }],
  });
  assert.equal(result.mealCount, 3);
  assert.equal(result.actualCount, 1);
});

test('同桌标识优先于间隔，跨日共同用餐只在双方都有记录的一天计数', () => {
  const todayMeals = [
    { at: at('00:02') - 3_600_000, mealId: 'late' },
    { at: at('00:09'), mealId: 'late' },
    { at: at('12:00'), mealId: 'soup' }, { at: at('14:10'), mealId: 'soup' },
    { at: at('14:10'), mealId: 'rice' }, { at: at('17:00'), bite: true, mealId: 'tea' },
  ];
  const shared = [{ id: 'late', at: at('00:04'), owner: [{}], pet: [{}] }];
  assert.equal(rhythmAt('18:00', { todayMeals, shared }).mealCount, 3);
  assert.equal(rhythmAt('18:00', { todayMeals }).mealCount, 2);
  assert.equal(rhythmAt('18:00', { todayMeals: [todayMeals.at(-1)] }).mealCount, 0);
});

test('未来、昨天与无效时间的记录不参与此刻状态，过期日程不沿用', () => {
  const records = [null, {}, { at: NaN }, { at: Infinity }, { at: at('14:00') }, { at: at('01:00') - 86400000 }];
  const result = rhythmAt('13:00', { actual: records, todayMeals: records, todayReactions: records });
  assert.equal(result.actualCount, 0);
  assert.equal(result.mealCount, 0);
  assert.equal(result.energy, '平稳');
  assert.equal(rhythmAt('09:30', { today: { ...day('workday'), date: '2026-12-01' } }).phase, 'dawn');
});

test('小事支持数量摘要与存量 items，仅当天完成带来余韵', () => {
  assert.match(rhythmAt('18:00', { threads: { done: 1, active: 2 } }).vibe, /完成了 1 件/);
  assert.match(rhythmAt('18:00', { threads: { active: 2 } }).vibe, /还有 2 件/);
  const thread = { status: 'done', updatedAt: at('12:00') };
  assert.match(rhythmAt('18:00', { threads: { items: [thread] } }).vibe, /完成了 1 件/);
  assert.equal(rhythmAt('18:00', { threads: { items: [{ ...thread, updatedAt: at('12:00') - 86400000 }] } }).vibe, '');
});

test('缺字段和空老数据安全兜底，结果确定且不修改输入', () => {
  assert.deepEqual(lifeRhythm(), lifeRhythm());
  for (const options of [{}, { actual: null, todayMeals: {}, todayReactions: null, threads: null }, { tz: 'invalid', nowMs: NaN, today: { items: [null, {}] } }]) {
    const result = lifeRhythm(options);
    assert.equal(typeof result.vibe, 'string');
    assert.ok(['饱满', '平稳', '有点累', '犯困'].includes(result.energy));
  }
  const input = { today: day('wfh', [item('08:00', '20:00', '办公')]), nowMs: at('13:00'), actual: [{ at: at('12:30'), text: '散步' }] };
  const before = structuredClone(input);
  assert.deepEqual(lifeRhythm(input), lifeRhythm(input));
  assert.deepEqual(input, before);
});

test('nowText 与 momentLine 追加自然状态，保留原有结构和睡眠静默', () => {
  const today = day('restday', [item('00:00', '24:00', '看书')]);
  const afternoon = nowText({ today, nowMs: at('15:00') });
  const night = nowText({ today, nowMs: at('23:30') });
  assert.match(afternoon, /原安排.*看书（仅计划）/);
  assert.doesNotMatch(afternoon, /正在：看书/);
  assert.match(afternoon, /下午，精力平稳/);
  assert.match(night, /深夜，精力犯困/);
  assert.match(momentLine({ today, nowMs: at('23:30') }), /犯困.*不用回这条/);
  assert.equal(momentLine({ today: day('restday', [item('00:00', '24:00', '睡觉')]), nowMs: at('23:30') }), '');
});

test('自由时间午后轻放松、深夜慢收尾，自主权与手写菜单优先保留', () => {
  const afternoon = rhythmAt('15:00');
  const night = rhythmAt('23:30');
  assert.match(freeEventText({ rhythm: afternoon, menu: DEFAULTS.lifeFreeMenu }), /午后可以/);
  assert.match(freeEventText({ rhythm: night, menu: DEFAULTS.lifeFreeMenu }), /早点休息.*由你/);
  const menu = '  - 今晚想练吉他\n- 或者出门看星星  ';
  const custom = freeEventText({ rhythm: night, cfg: { lifeFreeMenu: menu }, menu });
  assert.ok(custom.includes(menu));
  assert.doesNotMatch(custom, /早点休息|听点轻音乐/);
  assert.match(custom, /什么都不做也可以/);
  assert.doesNotMatch(freeRhythmLine({ rhythm: afternoon, kind: 'busy' }), /午后可以/);
});

test('晚间邀请带记录小结，只提供灵感', () => {
  const rhythm = rhythmAt('22:00', { todayMeals: [{ at: at('12:00') }], actual: [{ at: at('18:00'), text: '画画' }] });
  const output = planEventText({ date: '2026-12-03', rhythm });
  assert.match(output, /吃过 1 顿，记了 1 件事/);
  assert.match(output, /明天想延续一点，或换个节奏，都由你/);
});

test('envBlock 同一天不随分钟、精力、实际记录与反应变化', () => {
  const today = day('workday', [item('08:00', '20:00', '办公')]);
  const first = envBlock({ today, nowMs: at('08:00'), rhythm: rhythmAt('08:00') });
  const second = envBlock({ today, nowMs: at('23:30'), rhythm: rhythmAt('23:30'), actual: [{ at: at('22:00'), text: '看书' }], todayMeals: [{ at: at('12:00') }] });
  assert.equal(first, second);
  assert.doesNotMatch(second, /精力|犯困|饱满|此刻是|mealCount|actualCount|lateNight/);
});

await report();
