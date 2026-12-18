import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { test, report, tempDir } from './harness.mjs';
import { FeastWorld } from '../src/world.js';
import { DEFAULTS } from '../src/config.js';
import { actualForDate } from '../src/life/actual.js';
import {
  annotateActualSharedDates,
  buildDayDiary,
  journalFavoritesFile,
  readJournalFavorites,
  resolveJournalFavorites,
  toggleJournalFavorite,
} from '../src/life/journal.js';
import { newPlay, recordPlay } from '../src/life/free.js';
import { writeDay, writePlay, templateDay } from '../src/life/store.js';
import { addThread, arrangeMeeting, updateThread, writeThreads } from '../src/life/threads.js';
import { sharedTables } from '../src/household.js';
import { dayIn, newState } from '../src/state.js';
import { writeStoredJson } from '../src/storage.js';

const TZ = 'Asia/Shanghai';
const YESTERDAY = '2026-12-15';
const TODAY = '2026-12-16';
const DAY1 = '2026-12-14';
const CAKE = 'black-forest-cake';
const TOFU = 'mapo-tofu';

async function makeJournalWorld({ dataDir, now = Date.parse('2026-12-16T14:00:00+08:00'), timezone = TZ, language = 'zh', cfg = {}, weatherFetch } = {}) {
  const directory = dataDir ?? await tempDir('journal-world-');
  const events = [];
  const clock = { now };
  const world = new FeastWorld({
    cfg: { ...DEFAULTS, enabled: true, weatherEnabled: false, mealReminder: false, lifeFreeSlots: '', ...cfg },
    dataDir: directory,
    timezone,
    language,
    now: () => clock.now,
    random: () => 0.4,
    weatherFetch,
    timers: { setInterval() { return 1; }, clearInterval() {}, setTimeout() {} },
  });
  await world.start({
    log: { info() {}, warn() {}, debug() {} },
    async pushEvent(event) { events.push(event); return { ok: true }; },
  });
  const ui = world.webUi(language);
  const tools = Object.fromEntries(world.tools().map((tool) => [tool.name, tool.handler]));
  const invoke = (panel, method, ...args) => ui.invoke(panel, method, args);
  return {
    directory,
    clock,
    world,
    ui,
    tools,
    events,
    invoke,
    close: () => world.stop(),
  };
}

test('1. actualForDate 透传真实 mealId/food/parts 且完全不改变原有 SHA-256 id', () => {
  const at = Date.parse('2026-12-16T12:15:00+08:00');
  const legacyEntry = { id: 'braised-pork', name: '红烧肉', at, by: 'owner', miss: false, bite: false, table: '午饭' };
  const enrichedEntry = {
    ...legacyEntry,
    mealId: 'meal-abc-123',
    food: 'food-xyz-999',
    parts: 2,
  };
  const legacyActual = actualForDate([legacyEntry], null, TODAY, TZ);
  const enrichedActual = actualForDate([enrichedEntry], null, TODAY, TZ);

  assert.equal(legacyActual.length, 1);
  assert.equal(enrichedActual.length, 1);
  assert.equal(enrichedActual[0].id, legacyActual[0].id, '补足 mealId/food/parts 绝不能改变原有 SHA-256 id');
  assert.equal(enrichedActual[0].mealId, 'meal-abc-123');
  assert.equal(enrichedActual[0].food, 'food-xyz-999');
  assert.equal(enrichedActual[0].parts, 2);
  assert.equal(legacyActual[0].mealId, undefined);
  assert.equal(legacyActual[0].food, undefined);
  assert.equal(legacyActual[0].parts, undefined);

  const invalidParts = actualForDate([{ ...legacyEntry, parts: 3 }], null, TODAY, TZ);
  assert.equal(invalidParts[0].parts, undefined, '非法 parts 不透传');
});

test('2. 跨午夜同桌只归属唯一一天且按 mealId 精确合并，同名两餐绝不误合并', () => {
  const t1 = Date.parse('2026-12-15T23:55:00+08:00');
  const t2 = Date.parse('2026-12-16T00:05:00+08:00');
  const t3 = Date.parse('2026-12-16T00:07:00+08:00');
  const now = Date.parse('2026-12-16T10:00:00+08:00');

  const state = newState(TODAY);
  state.eaten = [
    { id: 'ramen', name: '豚骨拉面', at: t1, by: 'self', miss: false, bite: false, mealId: 'meal-cross' },
    { id: 'gyoza', name: '煎饺', at: t2, by: 'self', miss: false, bite: false, mealId: 'meal-cross' },
    { id: 'gyoza', name: '煎饺', at: t3, by: 'self', miss: false, bite: false, mealId: 'meal-other' },
    { id: 'gyoza', name: '煎饺', at: t3 + 60_000, by: 'self', miss: false, bite: false },
  ];
  state.home.tables = [
    { id: 'meal-cross', at: t1, scene: 'night', owner: [{ at: t2, text: '关东煮', food: '', parts: 0 }] },
  ];

  const allShared = sharedTables(state, now);
  assert.equal(allShared.length, 1);
  assert.equal(dayIn(TZ, allShared[0].at), TODAY, '跨午夜同桌以 Math.max(meals[0].at, owner[0].at) 唯一归属次日');

  const day1Shared = allShared.filter((s) => dayIn(TZ, s.at) === YESTERDAY);
  const day2Shared = allShared.filter((s) => dayIn(TZ, s.at) === TODAY);
  assert.equal(day1Shared.length, 0, '跨午夜同桌不在前一天重复计算');
  assert.equal(day2Shared.length, 1, '跨午夜同桌只归属唯一一天');

  const day1Actual = annotateActualSharedDates(actualForDate(state.eaten, null, YESTERDAY, TZ), allShared, TZ);
  const day2Actual = annotateActualSharedDates(actualForDate(state.eaten, null, TODAY, TZ), allShared, TZ);

  assert.equal(day1Actual[0].mealId, 'meal-cross');
  assert.equal(day1Actual[0].sharedDate, TODAY, '跨午夜前一日的关联餐食标记 sharedDate 指向同桌归属日');

  assert.equal(day2Actual[0].mealId, 'meal-cross');
  assert.equal(day2Actual[0].sharedDate, TODAY);
  assert.equal(day2Actual[1].sharedDate, undefined, '不同 mealId 的同名菜不标记 sharedDate');
  assert.equal(day2Actual[2].sharedDate, undefined, '无 mealId 的同名菜不标记 sharedDate');

  const day1Diary = buildDayDiary({ date: YESTERDAY, timezone: TZ, actual: day1Actual, shared: day1Shared });
  const day2Diary = buildDayDiary({ date: TODAY, timezone: TZ, actual: day2Actual, shared: day2Shared });

  assert.equal(day1Diary.facts.filter((f) => f.kind === 'shared').length, 0, '前一天日记不记为同桌');
  assert.equal(day2Diary.facts.filter((f) => f.kind === 'shared').length, 1, '次日日记仅一条同桌');
  assert.equal(day2Diary.facts.filter((f) => f.kind === 'meal').length, 2, '同日另两份同名煎饺保留为独立 meal，不被误合并');
});

test('3. 只尝一口、开始未完成、继续、到期未赴约均不被误写成完成或同桌，且按时区归属', () => {
  const at1 = Date.parse('2026-12-16T09:00:00+08:00');
  const at2 = Date.parse('2026-12-16T10:00:00+08:00');
  const at3 = Date.parse('2026-12-16T11:00:00+08:00');
  const at4 = Date.parse('2026-12-16T12:00:00+08:00');

  const eaten = [
    { id: CAKE, name: '黑森林蛋糕', at: at1, by: 'owner', miss: false, bite: true, mealId: 'meal-shared-1' },
  ];
  const play = newPlay(TODAY);
  recordPlay(play, {
    nowMs: at2,
    activity: '看海边散文集',
    moment: { key: 'k1', source: 'coo', pose: 'reading', until: at2 + 1800_000 },
  });
  recordPlay(play, {
    nowMs: at3,
    activity: '画灯塔水彩',
    moment: { key: 'k2', source: 'local', pose: 'painting', until: at3 + 1800_000, fromDate: YESTERDAY },
  });
  recordPlay(play, {
    nowMs: at4,
    activity: '整理书桌',
    note: '摆好了明信片',
  });

  const shared = [
    { id: 'meal-shared-1', at: at1 + 60_000, scene: 'tea', owner: [{ at: at1 + 60_000, text: '红茶' }], pet: [{ text: '司康' }] },
  ];
  const actual = annotateActualSharedDates(actualForDate(eaten, play, TODAY, TZ), shared, TZ);
  assert.equal(actual[0].bite, true);
  assert.equal(actual[0].sharedDate, undefined, '尝一口即使带 mealId 也绝不算同桌');

  const activeMeeting = {
    id: 'meet-pending',
    text: '去看海边晚霞',
    source: 'owner',
    sourceDate: TODAY,
    sourceActivity: '我提的邀请',
    status: 'active',
    createdAt: at1,
    updatedAt: at2,
    meeting: { proposedBy: 'owner', when: `${TODAY} 11:30`, confirmed: true },
  };
  const activeThread = {
    id: 'thread-active',
    text: '写完海边笔记',
    source: 'coo',
    sourceDate: YESTERDAY,
    sourceActivity: '写笔记',
    status: 'active',
    createdAt: at1,
    updatedAt: at3,
  };

  const diary = buildDayDiary({
    date: TODAY,
    timezone: TZ,
    actual,
    shared,
    met: [activeMeeting],
    doneThreads: [activeThread],
  });

  assert.ok(diary);
  assert.equal(diary.facts.filter((f) => f.kind === 'bite').length, 1, '尝一口保留为 bite，不被吞进 shared');
  assert.equal(diary.facts.filter((f) => f.kind === 'started').length, 1, '开始活动标为 started');
  assert.equal(diary.facts.filter((f) => f.kind === 'resumed').length, 1, '承接昨日的活动标为 resumed');
  assert.equal(diary.facts.filter((f) => f.kind === 'completed').length, 1, '显式进展标为 completed');
  assert.equal(diary.facts.filter((f) => f.kind === 'met').length, 0, '到期未赴约的 active 约定绝不进入 met');
  assert.equal(diary.facts.filter((f) => f.kind === 'threadDone').length, 0, '未完成小事绝不进入 threadDone');
  assert.match(diary.summary, /尝了一口黑森林蛋糕/);
  assert.match(diary.summary, /开始了看海边散文集/);
  assert.match(diary.summary, /继续了画灯塔水彩/);
  assert.doesNotMatch(diary.summary, /晚霞|完成了「写完海边笔记」/);

  const utcMidnightEdge = Date.parse('2026-12-15T18:30:00Z');
  const utcActual = actualForDate([{ id: 'tea', name: '热茶', at: utcMidnightEdge }], null, YESTERDAY, 'UTC');
  const shActual = actualForDate([{ id: 'tea', name: '热茶', at: utcMidnightEdge }], null, TODAY, TZ);
  assert.equal(utcActual.length, 1);
  assert.equal(shActual.length, 1);
  assert.equal(buildDayDiary({ date: YESTERDAY, timezone: TZ, actual: utcActual }), null, '防御性时区过滤拦下非该日条目');
});

test('4. 旧档缺 mealId / 缺 journal-favorites.json 正常兼容且只读绝不写盘', async () => {
  const dir = await tempDir('journal-legacy-');
  const favFile = journalFavoritesFile(dir);
  assert.equal(existsSync(favFile), false);

  const emptyFavs = await readJournalFavorites(dir);
  assert.deepEqual(emptyFavs, { version: 1, items: [] });
  assert.equal(existsSync(favFile), false, '缺失文件只读绝不写盘');

  const legacyState = newState(TODAY);
  legacyState.eaten.push({ id: CAKE, name: '黑森林蛋糕', at: Date.parse('2026-12-16T11:00:00+08:00'), by: 'self', miss: false, bite: false });
  await mkdir(`${dir}/feast`, { recursive: true });
  await writeStoredJson(`${dir}/feast/state.json`, legacyState);

  const env = await makeJournalWorld({ dataDir: dir });
  try {
    const todayView = await env.invoke('today', 'list');
    assert.ok(todayView.diary);
    assert.deepEqual(todayView.journalFavorites, []);
    assert.equal(todayView.actual[0].mealId, undefined);

    const review = await env.invoke('today', 'review', TODAY);
    assert.equal(review.ok, true);
    assert.ok(review.diary);
    assert.deepEqual(review.favorites, []);

    const favRes = await env.invoke('today', 'journalFavorites');
    assert.equal(favRes.ok, true);
    assert.deepEqual(favRes.items, []);
    assert.deepEqual(favRes.notes, []);

    assert.equal(existsSync(favFile), false, 'todayData / reviewDay / journalFavorites 只读均不创建收藏文件');
  } finally {
    await env.close();
  }
});

test('5. 历史为空（含只有计划）时 diary 为 null 留白；损坏文件保留原文件并上报 issues', async () => {
  const dir = await tempDir('journal-empty-corrupt-');
  const env = await makeJournalWorld({ dataDir: dir });
  try {
    await writeDay(dir, templateDay(YESTERDAY, { now: Date.parse('2026-12-15T08:00:00+08:00'), dayTypeId: 'restday' }));
    const emptyReview = await env.invoke('today', 'review', YESTERDAY);
    assert.equal(emptyReview.ok, true);
    assert.ok(emptyReview.day?.items?.length > 0, '昨天确实有计划项');
    assert.equal(emptyReview.diary, null, '只有计划没有真实记录时 diary 必须留白（null）');
    assert.deepEqual(emptyReview.issues, []);

    const favFile = journalFavoritesFile(dir);
    await mkdir(dirname(favFile), { recursive: true });
    const corruptRaw = '{"version":1,"items":[{"date":"not-a-date","sourceType":"bad"}]}';
    await writeFile(favFile, corruptRaw, 'utf8');

    const reviewWithCorrupt = await env.invoke('today', 'review', YESTERDAY);
    assert.equal(reviewWithCorrupt.ok, true);
    assert.ok(reviewWithCorrupt.issues.some((i) => i.key === 'journalFavorites'), 'reviewDay 必须保留 journalFavorites 读取错误');

    const homeWithCorrupt = await env.invoke('today', 'list');
    assert.ok(homeWithCorrupt.storageIssues.some((i) => i.key === 'journalFavorites'), 'todayData 必须把损坏收藏记入 storageIssues 而不崩首页');

    const writeRejected = await env.invoke('today', 'journalFavorite', {
      date: YESTERDAY, sourceType: 'thread', sourceId: 'any', favorite: false,
    });
    assert.equal(writeRejected.ok, false, '损坏文件存在时写操作必须拒绝覆盖');
    assert.equal(await readFile(favFile, 'utf8'), corruptRaw, '损坏原文件必须完整保留');
  } finally {
    await env.close();
  }
});

test('6. 本地日记客观句不含第一人称与绝对历史判断，只有主对话真实感受/纸条进 quotes（中英文均核验）', () => {
  const at1 = Date.parse('2026-12-16T12:00:00+08:00');
  const at2 = Date.parse('2026-12-16T12:20:00+08:00');
  const at3 = Date.parse('2026-12-16T15:00:00+08:00');

  const input = {
    date: TODAY,
    timezone: TZ,
    actual: actualForDate(
      [{ id: 'noodles', name: '阳春面', at: at1, by: 'self' }],
      { date: TODAY, done: [{ at: at3, activity: '整理书架', note: '按颜色排好了' }] },
      TODAY,
      TZ,
    ),
    shared: [
      { id: 'm1', at: at2, scene: 'home', owner: [{ at: at2, text: '番茄炒蛋' }], pet: [{ text: '白米饭' }] },
    ],
    reactions: [
      { id: 'noodles', name: '阳春面', liked: true, note: '', at: at1 + 1000 },
      { id: 'noodles', name: '阳春面', liked: true, note: '汤头清甜，我今天喝完一整碗。', at: at1 + 2000 },
    ],
    notes: [
      { id: 'n1', at: at3 + 1000, place: 'window', text: '风很轻，书架也清清爽爽。', meal: null },
      { id: 'n2', at: Date.parse('2026-12-15T20:00:00+08:00'), place: 'table', text: '昨天的纸条不该混入今天', meal: null },
    ],
  };

  const zhDiary = buildDayDiary({ ...input, language: 'zh' });
  assert.ok(zhDiary);
  assert.doesNotMatch(zhDiary.summary, /我|咱|俺|第一次|首次|最喜欢|最爱|常吃/);
  for (const fact of zhDiary.facts) {
    assert.doesNotMatch(fact.text, /我|咱|俺|第一次|最喜欢|常吃/);
    if (fact.detail) assert.doesNotMatch(fact.detail, /我|咱|俺|第一次|最喜欢|常吃/);
  }
  assert.equal(zhDiary.quotes.length, 2, '空 note 的 reaction 与非当日纸条均不进入 quotes');
  assert.equal(zhDiary.quotes[0].source, 'reaction');
  assert.equal(zhDiary.quotes[0].text, '汤头清甜，我今天喝完一整碗。');
  assert.equal(zhDiary.quotes[1].source, 'note');
  assert.equal(zhDiary.quotes[1].text, '风很轻，书架也清清爽爽。');

  const enDiary = buildDayDiary({ ...input, language: 'en' });
  assert.ok(enDiary);
  assert.doesNotMatch(enDiary.summary, /\b(i|me|my|we|our|first time|favorite|favourite|always|usually)\b/i);
  assert.equal(enDiary.quotes.length, 2);
});

test('7. 收藏同桌/已赴约/已完成小事，重启可找回；clearState 后同桌失效而留食/纸条/小事保留', async () => {
  const tNow = Date.parse('2026-12-16T15:00:00+08:00');
  let env = await makeJournalWorld({ now: tNow });
  const dir = env.directory;
  try {
    const todayPanel = env.ui.panels.find((p) => p.id === 'today');
    assert.ok(todayPanel.getMethods.includes('journalFavorites'), 'journalFavorites 应加入 today.getMethods');
    assert.ok(!todayPanel.getMethods.includes('journalFavorite'), '写方法 journalFavorite 绝不能加入 getMethods');

    const keepRes = await env.tools.feast_together({
      action: 'keep',
      dish: '黑森林蛋糕',
      half: true,
      note: '给你留了半块蛋糕，晚点再吃。',
    });
    assert.ok(!keepRes.failed, keepRes.text);
    const homeBefore = (await env.invoke('today', 'list')).home;
    assert.equal(homeBefore.foods.length, 1);
    assert.equal(homeBefore.notes.length, 1);
    const noteId = homeBefore.notes[0].id;
    assert.equal((await env.invoke('today', 'home', { action: 'favorite', id: noteId, value: true })).ok, true);

    assert.equal((await env.invoke('together', 'invite', { scene: 'lunch' })).ok, true);
    assert.equal((await env.invoke('together', 'feed', TOFU)).ok, true);
    assert.equal((await env.invoke('together', 'take', { note: '米饭' })).ok, true);
    const eatRes = await env.tools.feast_eat({ dish: TOFU });
    assert.ok(!eatRes.failed, eatRes.text);
    assert.equal((await env.invoke('together', 'end')).ok, true);

    const reviewAfterMeal = await env.invoke('today', 'review', TODAY);
    assert.equal(reviewAfterMeal.shared.length, 1);
    const sharedId = reviewAfterMeal.shared[0].id;

    const day1At = Date.parse('2026-12-14T16:00:00+08:00');
    const day2At = Date.parse('2026-12-15T16:00:00+08:00');
    let threadState = { items: [] };
    threadState = addThread(threadState, {
      id: 'thread-book',
      text: '读完海边短篇集',
      sourceDate: DAY1,
      sourceActivity: '看书',
      source: 'coo',
      now: day1At,
    });
    const playDay1 = newPlay(DAY1);
    recordPlay(playDay1, { nowMs: day1At + 60_000, activity: '读第一章', threadId: 'thread-book' });
    await writePlay(dir, playDay1);

    const playDay2 = newPlay(YESTERDAY);
    recordPlay(playDay2, {
      nowMs: day2At,
      activity: '接着读书',
      threadId: 'thread-book',
      moment: { key: 'k-book', source: 'local', pose: 'reading', until: day2At + 1800_000, fromDate: DAY1 },
    });
    await writePlay(dir, playDay2);

    threadState = updateThread(threadState, { id: 'thread-book', status: 'done', now: tNow - 120_000 });

    threadState = arrangeMeeting(threadState, {
      action: 'propose',
      text: '傍晚一起散步',
      when: 'later',
      source: 'owner',
      now: day2At,
      date: YESTERDAY,
      hm: '16:00',
    });
    const meetingId = threadState.items.find((item) => item.meeting)?.id;
    threadState = arrangeMeeting(threadState, {
      action: 'agree',
      id: meetingId,
      source: 'coo',
      now: day2At + 60_000,
      date: YESTERDAY,
      hm: '16:01',
    });
    threadState = updateThread(threadState, { id: meetingId, status: 'done', now: tNow - 60_000 });
    await writeThreads(dir, threadState);

    const rDay1 = await env.invoke('today', 'review', DAY1);
    assert.equal(rDay1.doneThreads.length, 0, 'DAY1 未完成，不提前标完成');
    assert.equal(rDay1.diary.facts.filter((f) => f.kind === 'completed').length, 1);

    const rDay2 = await env.invoke('today', 'review', YESTERDAY);
    assert.equal(rDay2.doneThreads.length, 0, 'YESTERDAY 仍在继续，不标完成');
    assert.equal(rDay2.diary.facts.filter((f) => f.kind === 'resumed').length, 1);

    const fav1 = await env.invoke('today', 'journalFavorite', { date: TODAY, sourceType: 'shared', sourceId: sharedId, favorite: true });
    assert.equal(fav1.ok, true);
    const fav2 = await env.invoke('today', 'journalFavorite', { date: TODAY, sourceType: 'met', sourceId: meetingId, favorite: true });
    assert.equal(fav2.ok, true);
    const fav3 = await env.invoke('today', 'journalFavorite', { date: TODAY, sourceType: 'thread', sourceId: 'thread-book', favorite: true });
    assert.equal(fav3.ok, true);
    assert.equal(fav3.favorites.length, 3);

    const diskJson = JSON.parse(await readFile(journalFavoritesFile(dir), 'utf8'));
    assert.equal(diskJson.version, 1);
    assert.equal(diskJson.items.length, 3);
    for (const item of diskJson.items) {
      assert.deepEqual(Object.keys(item).sort(), ['at', 'date', 'sourceId', 'sourceType']);
    }

    await env.close();
    env = await makeJournalWorld({ dataDir: dir, now: tNow + 60_000 });

    const afterRestartFavs = await env.invoke('today', 'journalFavorites');
    assert.equal(afterRestartFavs.ok, true);
    assert.equal(afterRestartFavs.items.length, 3);
    assert.deepEqual(
      afterRestartFavs.items.map((item) => item.sourceType).sort(),
      ['met', 'shared', 'thread'],
    );
    assert.equal(afterRestartFavs.notes.length, 1);
    assert.equal(afterRestartFavs.notes[0].id, noteId);

    const todayAfterRestart = await env.invoke('today', 'list');
    assert.equal(todayAfterRestart.journalFavorites.length, 3);
    assert.equal(todayAfterRestart.doneThreads.length, 1);
    assert.equal(todayAfterRestart.met.length, 1);
    assert.equal(todayAfterRestart.shared.length, 1);
    assert.ok(todayAfterRestart.diary);

    const stateStorage = env.ui.storage.find((entry) => entry.key === 'state');
    assert.ok(stateStorage?.clear, 'ui.storage 应提供 state.clear');
    await stateStorage.clear();

    const afterClearFavs = await env.invoke('today', 'journalFavorites');
    assert.equal(afterClearFavs.ok, true);
    assert.equal(afterClearFavs.items.some((item) => item.sourceType === 'shared'), false, '清除饮食记录后同桌收藏必须同步失效');
    assert.deepEqual(
      afterClearFavs.items.map((item) => item.sourceType).sort(),
      ['met', 'thread'],
      '小事与赴约收藏保留',
    );
    assert.equal(afterClearFavs.notes.length, 1, '已收藏纸条保留');

    const afterClearToday = await env.invoke('today', 'list');
    assert.equal(afterClearToday.shared.length, 0);
    assert.equal(afterClearToday.home.foods.length, 1, '独立留食保留');
    assert.equal(afterClearToday.home.notes.length, 1, '纸条保留');
    assert.equal(afterClearToday.diary.facts.some((f) => f.kind === 'shared'), false, '日记中同桌摘要同步失效');

    const unfav = await env.invoke('today', 'journalFavorite', { date: TODAY, sourceType: 'thread', sourceId: 'thread-book', favorite: false });
    assert.equal(unfav.ok, true);
    assert.deepEqual(unfav.favorites.map((item) => item.sourceType), ['met']);
  } finally {
    await env.close();
  }
});

test('8. 翻到昨天绝不带入今天的天气、今天的实时 moment 或今天刚写的纸条', async () => {
  const now = Date.parse('2026-12-16T15:30:00+08:00');
  const dir = await tempDir('journal-yesterday-');
  const seedState = newState(TODAY);
  seedState.eaten.push({ id: CAKE, name: '黑森林蛋糕', at: Date.parse('2026-12-15T15:00:00+08:00'), by: 'self', miss: false, bite: false });
  seedState.home.notes.push(
    { id: 'note-yesterday', at: Date.parse('2026-12-15T18:00:00+08:00'), text: '昨晚风很舒服', place: 'window', food: '', reveal: '', favorite: false, folded: false },
    { id: 'note-today', at: now - 60_000, text: '今天刚写下的新纸条', place: 'table', food: '', reveal: '', favorite: true, folded: false },
  );
  seedState.reactions.push(
    { id: CAKE, name: '黑森林蛋糕', liked: true, note: '今天写的反应不应混到昨天', at: now - 30_000 },
  );
  await mkdir(`${dir}/feast`, { recursive: true });
  await writeStoredJson(`${dir}/feast/state.json`, seedState);

  const todayDay = templateDay(TODAY, { now: Date.parse('2026-12-16T08:00:00+08:00'), dayTypeId: 'restday' });
  todayDay.items = [
    { start: '14:00', end: '17:00', activity: '自由时间', category: 'personal', location: '家', scene: '客厅', with: [], detail: '' },
  ];
  await writeDay(dir, todayDay);

  const weatherFetch = async (url) => ({
    ok: true,
    async json() {
      if (String(url).includes('geocoding')) {
        return { results: [{ name: '上海', latitude: 31.23, longitude: 121.47 }] };
      }
      return { current: { temperature_2m: 12, weather_code: 61 } };
    },
  });

  const env = await makeJournalWorld({
    dataDir: dir,
    now,
    cfg: { weatherEnabled: true, weatherCity: '上海' },
    weatherFetch,
  });
  try {
    const startRes = await env.tools.feast_life_start({ activity: '画海边素描' });
    assert.ok(!startRes.failed, startRes.text);

    const todayView = await env.invoke('today', 'list');
    assert.equal(todayView.weather?.kind, 'rain', '今天视图确实有实时雨天');
    assert.equal(todayView.moment?.activity, '画海边素描', '今天视图确实有实时 moment');

    const yesterdayReview = await env.invoke('today', 'review', YESTERDAY);
    assert.equal(yesterdayReview.ok, true);
    assert.equal(yesterdayReview.weather, undefined, '翻到昨天绝不带入今天的天气');
    assert.equal(yesterdayReview.moment, undefined, '翻到昨天绝不带入今天的实时 moment');
    assert.deepEqual(yesterdayReview.notes.map((n) => n.id), ['note-yesterday'], '昨天只含昨天的纸条，不含今天刚写的纸条');
    assert.ok(yesterdayReview.diary);
    assert.equal(yesterdayReview.diary.quotes.some((q) => q.text.includes('今天刚写下的新纸条')), false);
    assert.equal(yesterdayReview.diary.quotes.some((q) => q.text.includes('今天写的反应')), false);
    assert.equal(yesterdayReview.diary.facts.some((f) => f.text.includes('画海边素描')), false);
  } finally {
    await env.close();
  }
});

test('9. 未完成小事、未赴约/未确认约定、仅尝一口及伪造 ID 尝试收藏全部被拒绝', async () => {
  const now = Date.parse('2026-12-16T16:00:00+08:00');
  const dir = await tempDir('journal-reject-');
  const seedState = newState(TODAY);
  seedState.eaten.push({ id: CAKE, name: '黑森林蛋糕', at: now - 200_000, by: 'owner', miss: false, bite: true, mealId: 'bite-only-meal' });
  seedState.home.tables.push({ id: 'bite-only-meal', at: now - 240_000, scene: 'tea', owner: [{ at: now - 220_000, text: '红茶', food: '', parts: 0 }] });
  await mkdir(`${dir}/feast`, { recursive: true });
  await writeStoredJson(`${dir}/feast/state.json`, seedState);

  const env = await makeJournalWorld({ dataDir: dir, now });
  try {
    let threadState = { items: [] };
    threadState = addThread(threadState, {
      id: 'thread-open',
      text: '还没做完的手工',
      sourceDate: TODAY,
      sourceActivity: '做手工',
      source: 'coo',
      now: now - 600_000,
    });
    threadState = arrangeMeeting(threadState, {
      action: 'propose',
      text: '周末去看展',
      when: 'later',
      source: 'owner',
      now: now - 500_000,
      date: TODAY,
      hm: '15:50',
    });
    const confirmedActiveId = threadState.items.find((item) => item.meeting)?.id;
    threadState = arrangeMeeting(threadState, {
      action: 'agree',
      id: confirmedActiveId,
      source: 'coo',
      now: now - 400_000,
      date: TODAY,
      hm: '15:52',
    });
    threadState = arrangeMeeting(threadState, {
      action: 'propose',
      text: '还没答应的夜宵约',
      when: 'rain',
      source: 'coo',
      now: now - 300_000,
      date: TODAY,
      hm: '15:55',
    });
    const unconfirmedId = threadState.items.find((item) => item.meeting && !item.meeting.confirmed)?.id;
    await writeThreads(env.directory, threadState);

    const cases = [
      { date: TODAY, sourceType: 'thread', sourceId: 'thread-open', favorite: true },
      { date: TODAY, sourceType: 'met', sourceId: confirmedActiveId, favorite: true },
      { date: TODAY, sourceType: 'met', sourceId: unconfirmedId, favorite: true },
      { date: TODAY, sourceType: 'shared', sourceId: 'bite-only-meal', favorite: true },
      { date: TODAY, sourceType: 'shared', sourceId: 'forged-shared-id', favorite: true },
      { date: TODAY, sourceType: 'thread', sourceId: 'forged-thread-id', favorite: true },
      { date: YESTERDAY, sourceType: 'met', sourceId: 'forged-met-id', favorite: true },
    ];

    for (const payload of cases) {
      const res = await env.invoke('today', 'journalFavorite', payload);
      assert.equal(res.ok, false, `非法/未完成记录不应允许收藏：${JSON.stringify(payload)}`);
      assert.match(res.message, /找不到对应的真实记录/);
    }

    assert.equal(existsSync(journalFavoritesFile(env.directory)), false, '全部被拒时绝不落盘收藏文件');
  } finally {
    await env.close();
  }
});

test('10. toggleJournalFavorite 与 resolveJournalFavorites 纯函数边界行为校验', () => {
  const base = { version: 1, items: [] };
  const t1 = Date.parse('2026-12-16T10:00:00+08:00');
  const added = toggleJournalFavorite(base, {
    date: TODAY,
    sourceType: 'thread',
    sourceId: 't-1',
    favorite: true,
    now: t1,
  });
  assert.equal(added.items.length, 1);
  assert.deepEqual(added.items[0], { date: TODAY, sourceType: 'thread', sourceId: 't-1', at: t1 });

  const removed = toggleJournalFavorite(added, {
    date: TODAY,
    sourceType: 'thread',
    sourceId: 't-1',
    favorite: false,
    now: t1 + 1000,
  });
  assert.equal(removed.items.length, 0);

  const threads = {
    items: [{
      id: 't-1',
      text: '整理老照片',
      source: 'coo',
      sourceDate: YESTERDAY,
      sourceActivity: '整理照片',
      status: 'done',
      createdAt: t1 - 86_400_000,
      updatedAt: t1,
    }],
  };
  const resolved = resolveJournalFavorites({
    storedItems: [
      { date: TODAY, sourceType: 'shared', sourceId: 'm-1', at: t1 + 10 },
      { date: TODAY, sourceType: 'thread', sourceId: 't-1', at: t1 },
    ],
    state: null,
    stateLoaded: false,
    threads,
    nowMs: t1 + 5000,
    timezone: TZ,
  });
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].sourceType, 'thread');
  assert.equal(resolved[0].title, '整理老照片');
  assert.equal(resolved[0].hm, '10:00');
});

report();
