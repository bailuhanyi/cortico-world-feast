/**
 * 统一手账后端：跨午夜同桌归属、本地事实日记、可溯源轻量收藏与核验。
 *
 * 原则：
 * - 只消费真实已发生并按插件时区归属到所选日期的证据，计划绝不算入摘要或日记；
 * - 轻量收藏只存源记录指针（不缓存摘要正文），每次读取按源记录实时核验；
 * - 客观摘要绝不编造第一人称感受，绝不使用需要完整历史才能成立的判断。
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { mealScenes, sharedTables } from '../household.js';
import { dayIn, hmIn } from '../state.js';
import { readStoredJson, writeStoredJson } from '../storage.js';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const JOURNAL_FAVORITES_VERSION = 1;
const JOURNAL_FAVORITES_LIMIT = 200;
const JOURNAL_FAVORITES_FILE = 'journal-favorites.json';
const SOURCE_TYPES = new Set(['shared', 'met', 'thread']);
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u;

const SCENE_LABELS_EN = {
  home: 'Home cooking',
  delivery: 'Delivery',
  out: 'Dining out',
  lunch: 'Work lunch',
  tea: 'Afternoon tea',
  feast: 'Big meal',
  night: 'Late-night snack',
};

const NOTE_PLACES_ZH = {
  table: '餐桌纸条',
  window: '窗边纸条',
  fridge: '冰箱纸条',
  shelf: '零食柜纸条',
};

const NOTE_PLACES_EN = {
  table: 'Table note',
  window: 'Window note',
  fridge: 'Fridge note',
  shelf: 'Shelf note',
};

function isTimestamp(at) {
  return Number.isSafeInteger(at) && Math.abs(at) <= 8_640_000_000_000_000;
}

function isPositiveTimestamp(at) {
  return Number.isSafeInteger(at) && at > 0 && at <= 8_640_000_000_000_000;
}

function isValidDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000-')) return false;
  const ms = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date;
}

function assertDate(date) {
  if (!isValidDate(date)) throw new TypeError('日期必须是合法的 YYYY-MM-DD');
  return date;
}

function assertTimezone(timezone) {
  if (typeof timezone !== 'string' || !timezone.trim()) throw new TypeError('时区无效');
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone });
  } catch {
    throw new TypeError('时区无效');
  }
  return timezone;
}

function cleanText(value, max = 240) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\s+/gu, ' ').trim();
  if (!text || CONTROL.test(text)) return '';
  const chars = [...text];
  return chars.length > max ? chars.slice(0, max).join('') : text;
}

function cleanSourceId(value) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\s+/gu, ' ').trim();
  if (!text || CONTROL.test(text) || [...text].length > 120) return '';
  return text;
}

function timestampOf(now) {
  const value = now === undefined ? Date.now() : (now instanceof Date ? now.getTime() : Number(now));
  if (!isPositiveTimestamp(value)) throw new TypeError('时间戳无效');
  return value;
}

function favoriteKey(entry) {
  return `${entry.date}\u0000${entry.sourceType}\u0000${entry.sourceId}`;
}

function normalizeFavoritesState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new TypeError('手账收藏结构无效：必须是 JSON 对象');
  }
  if (raw.version !== JOURNAL_FAVORITES_VERSION) {
    throw new TypeError(`手账收藏版本无效：必须为 ${JOURNAL_FAVORITES_VERSION}`);
  }
  if (!Array.isArray(raw.items)) {
    throw new TypeError('手账收藏结构无效：items 必须是数组');
  }
  if (raw.items.length > JOURNAL_FAVORITES_LIMIT) {
    throw new RangeError(`手账收藏超限：最多保留 ${JOURNAL_FAVORITES_LIMIT} 条`);
  }
  const items = [];
  const seen = new Set();
  for (const [index, entry] of raw.items.entries()) {
    const fail = (detail) => {
      throw new TypeError(`手账收藏第 ${index + 1} 项（items[${index}]）${detail}`);
    };
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) fail('必须是对象');
    if (!isValidDate(entry.date)) fail('date 必须是合法的 YYYY-MM-DD');
    if (!SOURCE_TYPES.has(entry.sourceType)) fail('sourceType 必须是 shared、met 或 thread');
    const sourceId = cleanSourceId(entry.sourceId);
    if (!sourceId || sourceId !== entry.sourceId) fail('sourceId 必须是 1-120 字符的非空有效标识');
    if (!isPositiveTimestamp(entry.at)) fail('at 必须是有效的正整数时间戳');
    const clean = { date: entry.date, sourceType: entry.sourceType, sourceId, at: entry.at };
    const key = favoriteKey(clean);
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(clean);
  }
  return { version: JOURNAL_FAVORITES_VERSION, items };
}

export function journalFavoritesFile(dataDir) {
  return join(dataDir, 'feast', JOURNAL_FAVORITES_FILE);
}

export async function readJournalFavorites(dataDir) {
  const file = journalFavoritesFile(dataDir);
  const stored = await readStoredJson(file);
  if (stored === null) return { version: JOURNAL_FAVORITES_VERSION, items: [] };
  try {
    return normalizeFavoritesState(stored);
  } catch (err) {
    throw new Error(`手账收藏记录损坏，原文件已保留：${file}（${err.message}）`, { cause: err });
  }
}

export async function writeJournalFavorites(dataDir, state) {
  const clean = normalizeFavoritesState(state);
  const file = journalFavoritesFile(dataDir);
  await readJournalFavorites(dataDir);
  await mkdir(dirname(file), { recursive: true });
  return writeStoredJson(file, clean);
}

export function toggleJournalFavorite(state, { date, sourceType, sourceId, favorite, now } = {}) {
  const current = normalizeFavoritesState(state ?? { version: JOURNAL_FAVORITES_VERSION, items: [] });
  const validDate = assertDate(date);
  if (!SOURCE_TYPES.has(sourceType)) throw new TypeError('sourceType 必须是 shared、met 或 thread');
  const validSourceId = cleanSourceId(sourceId);
  if (!validSourceId) throw new TypeError('sourceId 必须是 1-120 字符的非空标识');
  if (favorite !== undefined && typeof favorite !== 'boolean') {
    throw new TypeError('favorite 必须是布尔值');
  }
  const targetKey = favoriteKey({ date: validDate, sourceType, sourceId: validSourceId });
  const exists = current.items.some((item) => favoriteKey(item) === targetKey);
  const shouldAdd = typeof favorite === 'boolean' ? favorite : !exists;
  const remaining = current.items.filter((item) => favoriteKey(item) !== targetKey);
  if (!shouldAdd) {
    return { version: JOURNAL_FAVORITES_VERSION, items: remaining };
  }
  const at = timestampOf(now);
  const next = [{ date: validDate, sourceType, sourceId: validSourceId, at }, ...remaining]
    .slice(0, JOURNAL_FAVORITES_LIMIT);
  return { version: JOURNAL_FAVORITES_VERSION, items: next };
}

export function sharedDateMap(allShared, timezone = DEFAULT_TIMEZONE) {
  assertTimezone(timezone);
  const map = new Map();
  for (const entry of Array.isArray(allShared) ? allShared : []) {
    if (!entry || typeof entry !== 'object') continue;
    const id = cleanSourceId(entry.id);
    if (!id || !isTimestamp(entry.at)) continue;
    if (!Array.isArray(entry.owner) || !entry.owner.length || !Array.isArray(entry.pet) || !entry.pet.length) continue;
    if (!map.has(id)) map.set(id, dayIn(timezone, entry.at));
  }
  return map;
}

export function annotateActualSharedDates(actual, allShared, timezone = DEFAULT_TIMEZONE) {
  assertTimezone(timezone);
  const list = Array.isArray(actual) ? actual : [];
  const byId = sharedDateMap(allShared, timezone);
  if (!byId.size) return list;
  return list.map((entry) => {
    if (!entry || entry.kind !== 'meal' || entry.bite === true || !entry.mealId) return entry;
    const sharedDate = byId.get(entry.mealId);
    return sharedDate ? { ...entry, sharedDate } : entry;
  });
}

function uniqueNames(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const text = cleanText(item, 80);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    result.push(text);
  }
  return result;
}

function joinNames(names, max, lang) {
  const list = uniqueNames(names);
  if (!list.length) return '';
  const head = list.slice(0, max);
  const sep = lang === 'en' ? ', ' : '、';
  if (list.length <= max) return head.join(sep);
  return lang === 'en' ? `${head.join(sep)} and ${list.length - max} more` : `${head.join(sep)}等 ${list.length} 项`;
}

function sceneLabelOf(scene, lang) {
  if (typeof scene !== 'string' || !scene) return '';
  if (lang === 'en') return SCENE_LABELS_EN[scene] ?? '';
  return mealScenes[scene]?.[0] ?? '';
}

function describeSharedTable(entry, lang) {
  const petNames = uniqueNames((entry.pet ?? []).map((item) => item?.text));
  const ownerNames = uniqueNames((entry.owner ?? []).map((item) => item?.text));
  const allNames = uniqueNames([...petNames, ...ownerNames]);
  const sceneLabel = sceneLabelOf(entry.scene, lang);
  const dishText = joinNames(allNames, 4, lang) || (lang === 'en' ? 'a meal' : '一顿饭');
  const title = lang === 'en'
    ? (sceneLabel ? `Shared (${sceneLabel}): ${dishText}` : `Shared: ${dishText}`)
    : (sceneLabel ? `同桌（${sceneLabel}）：${dishText}` : `同桌：${dishText}`);
  let detail = '';
  if (petNames.length && ownerNames.length) {
    const petList = joinNames(petNames, 3, lang);
    const ownerList = joinNames(ownerNames, 3, lang);
    detail = lang === 'en' ? `Her: ${petList}; Host: ${ownerList}` : `她：${petList}；主人：${ownerList}`;
  }
  return { title, detail, dishNames: allNames };
}

function meetingWhenLabel(when, lang) {
  if (when === 'rain') return lang === 'en' ? 'Rainy-day meetup' : '雨天约定';
  if (when === 'later') return lang === 'en' ? 'Flexible meetup' : '改天之约';
  if (typeof when === 'string' && when.trim()) {
    return lang === 'en' ? `Scheduled ${when.trim()}` : `约定时间 ${when.trim()}`;
  }
  return '';
}

function noteLabelOf(note, lang) {
  const base = lang === 'en'
    ? (NOTE_PLACES_EN[note.place] ?? 'Note')
    : (NOTE_PLACES_ZH[note.place] ?? '纸条');
  const mealName = cleanText(note.meal?.name, 60);
  return mealName ? `${base} · ${mealName}` : base;
}

function buildSummary(facts, quotes, sharedDishPool, lang) {
  const sentences = [];

  const sharedFacts = facts.filter((item) => item.kind === 'shared');
  const mealFacts = facts.filter((item) => item.kind === 'meal');
  const biteFacts = facts.filter((item) => item.kind === 'bite');
  const diningClauses = [];
  if (sharedFacts.length) {
    const names = joinNames(sharedDishPool, 3, lang);
    if (lang === 'en') {
      diningClauses.push(names ? `Shared ${names}` : `Shared ${sharedFacts.length} meal(s)`);
    } else {
      diningClauses.push(names ? `同桌吃了${names}` : `同桌用餐 ${sharedFacts.length} 次`);
    }
  }
  if (mealFacts.length) {
    const names = joinNames(mealFacts.map((item) => item._rawName), 3, lang);
    if (names) diningClauses.push(lang === 'en' ? `Ate ${names}` : `吃了${names}`);
  }
  if (biteFacts.length) {
    const names = joinNames(biteFacts.map((item) => item._rawName), 2, lang);
    if (names) diningClauses.push(lang === 'en' ? `Tasted ${names}` : `尝了一口${names}`);
  }
  if (diningClauses.length) {
    sentences.push(lang === 'en' ? `${diningClauses.join('; ')}.` : `${diningClauses.join('；')}。`);
  }

  const completedFacts = facts.filter((item) => item.kind === 'completed');
  const resumedFacts = facts.filter((item) => item.kind === 'resumed');
  const startedFacts = facts.filter((item) => item.kind === 'started');
  const threadDoneFacts = facts.filter((item) => item.kind === 'threadDone');
  const activityClauses = [];
  if (completedFacts.length) {
    const names = joinNames(completedFacts.map((item) => item._rawName), 3, lang);
    if (names) activityClauses.push(lang === 'en' ? `Did ${names}` : `做了${names}`);
  }
  if (resumedFacts.length) {
    const names = joinNames(resumedFacts.map((item) => item._rawName), 2, lang);
    if (names) activityClauses.push(lang === 'en' ? `Continued ${names}` : `继续了${names}`);
  }
  if (startedFacts.length) {
    const names = joinNames(startedFacts.map((item) => item._rawName), 2, lang);
    if (names) activityClauses.push(lang === 'en' ? `Started ${names}` : `开始了${names}`);
  }
  if (threadDoneFacts.length) {
    const names = joinNames(threadDoneFacts.map((item) => item._rawName), 2, lang);
    if (names) activityClauses.push(lang === 'en' ? `Finished "${names}"` : `完成了「${names}」`);
  }
  if (activityClauses.length) {
    sentences.push(lang === 'en' ? `${activityClauses.join(', ')}.` : `${activityClauses.join('，')}。`);
  }

  const metFacts = facts.filter((item) => item.kind === 'met');
  if (metFacts.length) {
    const names = joinNames(metFacts.map((item) => item._rawName), 2, lang);
    if (names) {
      sentences.push(lang === 'en' ? `Kept meetup "${names}".` : `赴约了「${names}」。`);
    }
  }

  if (!sentences.length && quotes.length) {
    const noteCount = quotes.filter((q) => q.source === 'note').length;
    const reactionCount = quotes.filter((q) => q.source === 'reaction').length;
    if (noteCount && !reactionCount) {
      sentences.push(lang === 'en'
        ? `Left ${noteCount} note${noteCount === 1 ? '' : 's'}.`
        : `留下 ${noteCount} 张纸条。`);
    } else if (reactionCount && !noteCount) {
      sentences.push(lang === 'en'
        ? `Left ${reactionCount} meal note${reactionCount === 1 ? '' : 's'}.`
        : `留下 ${reactionCount} 条餐后感受。`);
    } else {
      sentences.push(lang === 'en'
        ? `Left ${quotes.length} recorded note${quotes.length === 1 ? '' : 's'}.`
        : `留下 ${quotes.length} 条记录摘录。`);
    }
  }

  return sentences.slice(0, 3).join(lang === 'en' ? ' ' : '');
}

export function buildDayDiary({
  date,
  timezone = DEFAULT_TIMEZONE,
  actual = [],
  shared = [],
  met = [],
  doneThreads = [],
  reactions = [],
  notes = [],
  language = 'zh',
} = {}) {
  assertDate(date);
  assertTimezone(timezone);
  const lang = language === 'en' ? 'en' : 'zh';
  const facts = [];
  const quotes = [];
  const sharedIds = new Set();
  const sharedDishPool = [];

  for (const entry of Array.isArray(shared) ? shared : []) {
    if (!entry || typeof entry !== 'object' || !isTimestamp(entry.at) || dayIn(timezone, entry.at) !== date) continue;
    if (!Array.isArray(entry.owner) || !entry.owner.length || !Array.isArray(entry.pet) || !entry.pet.length) continue;
    const id = cleanSourceId(entry.id);
    if (id) sharedIds.add(id);
    const { title, detail, dishNames } = describeSharedTable(entry, lang);
    sharedDishPool.push(...dishNames);
    facts.push({
      kind: 'shared',
      at: entry.at,
      hm: hmIn(timezone, entry.at),
      text: title,
      ...(detail ? { detail } : {}),
      ...(id ? { sourceId: id, mealId: id } : {}),
      _rawName: dishNames[0] ?? '',
    });
  }

  for (const entry of Array.isArray(actual) ? actual : []) {
    if (!entry || typeof entry !== 'object' || !isTimestamp(entry.at) || dayIn(timezone, entry.at) !== date) continue;
    if (entry.kind === 'meal') {
      const dishName = cleanText(entry.text, 80);
      if (!dishName) continue;
      const mealId = cleanSourceId(entry.mealId);
      const sourceId = cleanSourceId(entry.id);
      if (entry.bite === true) {
        facts.push({
          kind: 'bite',
          at: entry.at,
          hm: hmIn(timezone, entry.at),
          text: lang === 'en' ? `Had a bite of ${dishName}` : `尝了一口${dishName}`,
          ...(sourceId ? { sourceId } : {}),
          ...(mealId ? { mealId } : {}),
          _rawName: dishName,
        });
        continue;
      }
      if (mealId && sharedIds.has(mealId)) continue;
      const sharedDate = isValidDate(entry.sharedDate) ? entry.sharedDate : '';
      const tableName = cleanText(entry.table, 60);
      const detail = sharedDate && sharedDate !== date
        ? (lang === 'en' ? `Shared table dated ${sharedDate}` : `同桌归属 ${sharedDate}`)
        : (tableName ? (lang === 'en' ? `Table: ${tableName}` : `桌名：${tableName}`) : '');
      facts.push({
        kind: 'meal',
        at: entry.at,
        hm: hmIn(timezone, entry.at),
        text: lang === 'en' ? `Ate ${dishName}` : `吃了${dishName}`,
        ...(detail ? { detail } : {}),
        ...(sourceId ? { sourceId } : {}),
        ...(mealId ? { mealId } : {}),
        ...(sharedDate ? { sharedDate } : {}),
        _rawName: dishName,
      });
    } else if (entry.kind === 'activity') {
      const activity = cleanText(entry.text, 80);
      if (!activity) continue;
      const note = cleanText(entry.note, 300);
      const sourceId = cleanSourceId(entry.id);
      const fromDate = isValidDate(entry.fromDate) ? entry.fromDate : '';
      if (['continue', 'pause', 'end'].includes(entry.phase)) {
        const labels = lang === 'en' ? { continue: 'Continuing', pause: 'Paused', end: 'Ended session' }
          : { continue: '继续', pause: '暂停', end: '这次先到这里' };
        facts.push({ kind: entry.phase, at: entry.at, hm: hmIn(timezone, entry.at),
          text: `${labels[entry.phase]} · ${activity}`, ...(note ? { detail: note } : {}),
          ...(sourceId ? { sourceId } : {}), _rawName: activity });
      } else if (entry.phase === 'resumed' || fromDate) {
        const fromDetail = fromDate ? (lang === 'en' ? `From ${fromDate}` : `承接 ${fromDate}`) : '';
        const detail = [fromDetail, note].filter(Boolean).join(' · ');
        facts.push({
          kind: 'resumed',
          at: entry.at,
          hm: hmIn(timezone, entry.at),
          text: lang === 'en' ? `Continued ${activity}` : `继续了${activity}`,
          ...(detail ? { detail } : {}),
          ...(sourceId ? { sourceId } : {}),
          _rawName: activity,
        });
      } else if (entry.phase === 'started') {
        facts.push({
          kind: 'started',
          at: entry.at,
          hm: hmIn(timezone, entry.at),
          text: lang === 'en' ? `Started ${activity}` : `开始了${activity}`,
          ...(note ? { detail: note } : {}),
          ...(sourceId ? { sourceId } : {}),
          _rawName: activity,
        });
      } else {
        facts.push({
          kind: 'completed',
          at: entry.at,
          hm: hmIn(timezone, entry.at),
          text: activity,
          ...(note ? { detail: note } : {}),
          ...(sourceId ? { sourceId } : {}),
          _rawName: activity,
        });
      }
      if (entry.joinedAt >= entry.at && dayIn(timezone, entry.joinedAt) === date) {
        const fact = facts.at(-1);
        fact.detail = [fact.detail, `${hmIn(timezone, entry.joinedAt)} ${lang === 'en' ? 'You joined in' : '你也加入了'}`].filter(Boolean).join(' · ');
      }
    }
  }

  for (const item of Array.isArray(met) ? met : []) {
    if (!item || typeof item !== 'object') continue;
    if (item.meeting?.confirmed !== true || item.status !== 'done') continue;
    if (!isTimestamp(item.updatedAt) || dayIn(timezone, item.updatedAt) !== date) continue;
    const text = cleanText(item.text, 120);
    if (!text) continue;
    const sourceId = cleanSourceId(item.id);
    const detail = meetingWhenLabel(item.meeting.when, lang);
    facts.push({
      kind: 'met',
      at: item.updatedAt,
      hm: hmIn(timezone, item.updatedAt),
      text: lang === 'en' ? `Met up: ${text}` : `赴约：${text}`,
      ...(detail ? { detail } : {}),
      ...(sourceId ? { sourceId } : {}),
      _rawName: text,
    });
  }

  for (const item of Array.isArray(doneThreads) ? doneThreads : []) {
    if (!item || typeof item !== 'object') continue;
    if (item.meeting || item.status !== 'done') continue;
    if (!isTimestamp(item.updatedAt) || dayIn(timezone, item.updatedAt) !== date) continue;
    const text = cleanText(item.text, 120);
    if (!text) continue;
    const sourceId = cleanSourceId(item.id);
    const detail = isValidDate(item.sourceDate) && item.sourceDate !== date
      ? (lang === 'en' ? `Started ${item.sourceDate}` : `始于 ${item.sourceDate}`)
      : '';
    facts.push({
      kind: 'threadDone',
      at: item.updatedAt,
      hm: hmIn(timezone, item.updatedAt),
      text: lang === 'en' ? `Finished: ${text}` : `完成小事：${text}`,
      ...(detail ? { detail } : {}),
      ...(sourceId ? { sourceId } : {}),
      _rawName: text,
    });
  }

  for (const reaction of Array.isArray(reactions) ? reactions : []) {
    if (!reaction || typeof reaction !== 'object') continue;
    if (!isTimestamp(reaction.at) || dayIn(timezone, reaction.at) !== date) continue;
    const note = cleanText(reaction.note, 240);
    if (!note) continue;
    const label = cleanText(reaction.name || reaction.id, 60) || (lang === 'en' ? 'Meal note' : '餐后感受');
    quotes.push({
      at: reaction.at,
      hm: hmIn(timezone, reaction.at),
      source: 'reaction',
      label,
      text: note,
    });
  }

  for (const note of Array.isArray(notes) ? notes : []) {
    if (!note || typeof note !== 'object') continue;
    if (!isTimestamp(note.at) || dayIn(timezone, note.at) !== date) continue;
    const text = cleanText(note.text, 240);
    if (!text) continue;
    quotes.push({
      at: note.at,
      hm: hmIn(timezone, note.at),
      source: 'note',
      label: noteLabelOf(note, lang),
      text,
    });
  }

  if (!facts.length && !quotes.length) return null;

  facts.sort((first, second) => first.at - second.at);
  quotes.sort((first, second) => first.at - second.at);

  const summary = buildSummary(facts, quotes, sharedDishPool, lang);
  const cleanFacts = facts.map(({ _rawName, ...rest }) => rest);
  return { date, summary, facts: cleanFacts, quotes };
}

export function resolveJournalFavorites({
  storedItems = [],
  state = null,
  stateLoaded = false,
  threads = null,
  nowMs = Date.now(),
  timezone = DEFAULT_TIMEZONE,
  language = 'zh',
} = {}) {
  assertTimezone(timezone);
  const now = timestampOf(nowMs);
  const lang = language === 'en' ? 'en' : 'zh';
  const sharedList = stateLoaded && state ? sharedTables(state, now) : [];
  const sharedById = new Map(sharedList.map((entry) => [entry.id, entry]));
  const threadItems = Array.isArray(threads?.items) ? threads.items : [];
  const threadById = new Map(threadItems.map((item) => [item.id, item]));

  const resolved = [];
  const seen = new Set();

  for (const item of Array.isArray(storedItems) ? storedItems : []) {
    if (!item || typeof item !== 'object') continue;
    if (!isValidDate(item.date) || !SOURCE_TYPES.has(item.sourceType)) continue;
    const sourceId = cleanSourceId(item.sourceId);
    if (!sourceId) continue;
    const key = favoriteKey({ date: item.date, sourceType: item.sourceType, sourceId });
    if (seen.has(key)) continue;
    seen.add(key);

    if (item.sourceType === 'shared') {
      const entry = sharedById.get(sourceId);
      if (!entry || !isTimestamp(entry.at) || entry.at > now || dayIn(timezone, entry.at) !== item.date) continue;
      const { title, detail } = describeSharedTable(entry, lang);
      resolved.push({
        date: item.date,
        sourceType: 'shared',
        sourceId,
        at: entry.at,
        hm: hmIn(timezone, entry.at),
        title,
        detail,
        _favAt: isPositiveTimestamp(item.at) ? item.at : entry.at,
      });
    } else if (item.sourceType === 'met') {
      const entry = threadById.get(sourceId);
      if (!entry || entry.meeting?.confirmed !== true || entry.status !== 'done') continue;
      if (!isTimestamp(entry.updatedAt) || entry.updatedAt > now || dayIn(timezone, entry.updatedAt) !== item.date) continue;
      const title = cleanText(entry.text, 120);
      if (!title) continue;
      const whenLabel = meetingWhenLabel(entry.meeting.when, lang);
      const detail = lang === 'en'
        ? (whenLabel ? `Meetup kept · ${whenLabel}` : 'Meetup kept')
        : (whenLabel ? `已赴约 · ${whenLabel}` : '已赴约');
      resolved.push({
        date: item.date,
        sourceType: 'met',
        sourceId,
        at: entry.updatedAt,
        hm: hmIn(timezone, entry.updatedAt),
        title,
        detail,
        _favAt: isPositiveTimestamp(item.at) ? item.at : entry.updatedAt,
      });
    } else if (item.sourceType === 'thread') {
      const entry = threadById.get(sourceId);
      if (!entry || entry.meeting || entry.status !== 'done') continue;
      if (!isTimestamp(entry.updatedAt) || entry.updatedAt > now || dayIn(timezone, entry.updatedAt) !== item.date) continue;
      const title = cleanText(entry.text, 120);
      if (!title) continue;
      const detail = isValidDate(entry.sourceDate) && entry.sourceDate !== item.date
        ? (lang === 'en' ? `Finished thread · from ${entry.sourceDate}` : `已完成小事 · 始于 ${entry.sourceDate}`)
        : (lang === 'en' ? 'Finished thread' : '已完成小事');
      resolved.push({
        date: item.date,
        sourceType: 'thread',
        sourceId,
        at: entry.updatedAt,
        hm: hmIn(timezone, entry.updatedAt),
        title,
        detail,
        _favAt: isPositiveTimestamp(item.at) ? item.at : entry.updatedAt,
      });
    }
  }

  resolved.sort((first, second) => (second._favAt - first._favAt) || (second.at - first.at));
  return resolved.map(({ _favAt, ...entry }) => entry);
}
