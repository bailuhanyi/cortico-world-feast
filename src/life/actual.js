/**
 * 「实际记录」：只从吃过（state.eaten）和她记下的事（play.done）提取事实。
 *
 * 这条原则在别处也写着：计划不是事实；实际记录只反映当前仍保存的原始记录。
 * 这里不写盘、不碰宿主，纯函数。
 */
import { createHash } from 'node:crypto';
import { dayIn, hmIn } from '../state.js';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u;

function invalid(message) {
  return Object.assign(new Error(`实际记录无效：${message}`), { status: 400 });
}

// Date.parse 会把 2 月 30 日滚到三月；必须逐字往返检查。
function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000-')) {
    throw invalid('日期必须是合法的 YYYY-MM-DD');
  }
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date) {
    throw invalid('日期必须是合法的 YYYY-MM-DD');
  }
  return date;
}

function validTimezone(timezone) {
  if (typeof timezone !== 'string' || !timezone.trim()) throw invalid('时区无效');
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone });
  } catch {
    throw invalid('时区无效');
  }
  return timezone;
}

function isTimestamp(at) {
  return Number.isSafeInteger(at) && Math.abs(at) <= 8_640_000_000_000_000;
}

function sourceText(value, max) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\s+/gu, ' ').trim();
  return CONTROL.test(text) || [...text].length > max ? '' : text;
}

/**
 * 仅提取 eaten 与 play.done 的事实，严格按指定 date/timezone 过滤。
 * ID = 完整源记录语义的 SHA-256 + 同项重复序号；裁掉无关记录不会改变剩余项的 ID。
 * 完全相同的重复记录无持久身份，只能在当前同项组内区分其序号。
 */
export function actualForDate(eaten, play, date, timezone = DEFAULT_TIMEZONE, now = Infinity) {
  validDate(date);
  validTimezone(timezone);
  const actual = [];
  const counts = new Map();
  const add = (kind, source, at, text, note, extra = {}) => {
    if (!isTimestamp(at) || dayIn(timezone, at) !== date) return;
    const hash = createHash('sha256').update(JSON.stringify([kind, at, ...source])).digest('hex');
    const occurrence = (counts.get(hash) ?? 0) + 1;
    counts.set(hash, occurrence);
    actual.push({ id: `${kind}-${hash}-${occurrence}`, at, hm: hmIn(timezone, at), kind, text, note, ...extra });
  };
  for (const entry of Array.isArray(eaten) ? eaten : []) {
    if (!entry || typeof entry !== 'object') continue;
    const sourceId = sourceText(entry.id, 80);
    const name = sourceText(entry.name, 60);
    if (!sourceId) continue;
    const bite = entry.bite === true;
    const table = sourceText(entry.table, 60);
    const mealId = sourceText(entry.mealId, 80);
    const foodId = sourceText(entry.food, 80);
    add('meal', [sourceId, name, entry.by === 'owner' ? 'owner' : 'self', entry.miss === true, bite],
      entry.at, name || sourceId, bite ? '尝了一口' : '吃过', {
        ...(table ? { table } : {}),
        ...(bite ? { bite: true } : {}),
        ...(mealId ? { mealId } : {}),
        ...(foodId ? { food: foodId } : {}),
        ...([1, 2, 4].includes(entry.parts) ? { parts: entry.parts } : {}),
      });
  }
  for (const entry of Array.isArray(play?.done) ? play.done : []) {
    if (!entry || typeof entry !== 'object') continue;
    const activity = sourceText(entry.activity, 80);
    const note = entry.piece === 'writing' && typeof entry.note === 'string' && entry.note.length <= 300
      ? entry.note : sourceText(entry.note ?? '', 300);
    if (!activity || (entry.note && !note)) continue;
    const extra = entry.moment ? { phase: 'started', source: entry.moment.source,
      ...(entry.moment.fromDate ? { fromDate: entry.moment.fromDate } : {}) } : {};
    if (entry.phase) extra.phase = entry.phase;
    if (entry.piece) extra.piece = entry.piece;
    const joinedAt = entry.moment?.joinedAt;
    if (isTimestamp(joinedAt) && joinedAt >= entry.at && joinedAt <= now && dayIn(timezone, joinedAt) === date) extra.joinedAt = joinedAt;
    if (entry.threadId) extra.threadId = entry.threadId;
    add('activity', [activity, note], entry.at, activity, note, extra);
  }
  // Node 支持稳定排序：同毫秒保持 eaten 原序，再保持 play.done 原序。
  return actual.sort((a, b) => a.at - b.at);
}
