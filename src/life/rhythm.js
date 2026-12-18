import { classifyItem } from './kind.js';
import { parseClock, zonedNow } from './time.js';
import { mealTotals } from '../meal-summary.js';
import { dayIn } from '../state.js';

const entries = (value) => Array.isArray(value) ? value.filter((entry) => entry && typeof entry === 'object') : [];
const count = (value) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
const activityOf = (entry) => ({ ...entry, activity: entry.activity ?? entry.text ?? '' });

export function lifeRhythm({ today, tz = 'Asia/Shanghai', nowMs = 0, actual = [], moment, todayMeals = [], shared = [], todayReactions = [], threads = {} } = {}) {
  const now = Number.isFinite(nowMs) && Math.abs(nowMs) <= 8_640_000_000_000_000 ? nowMs : 0;
  let zone = tz;
  let local;
  try { local = zonedNow(zone, now); }
  catch { zone = 'Asia/Shanghai'; local = zonedNow(zone, now); }
  const onDate = (at) => Number.isFinite(at) && at <= now && Math.abs(at) <= 8_640_000_000_000_000
    && dayIn(zone, at) === local.date;
  const recorded = (value) => entries(value).filter((entry) => onDate(entry.at)).sort((left, right) => left.at - right.at);
  const day = today?.date && today.date !== local.date ? null : today;
  const type = typeof day?.dayType === 'string' ? day.dayType : day?.dayType?.id ?? day?.dayType?.name ?? '';
  const home = day?.work !== false && /wfh|居家.*办公/.test(type);
  const work = day?.work !== false && (day?.work === true || /workday|overtime|slacking|上班|工作日|加班|摸鱼/.test(type));
  const morning = home ? 540 : work ? 480 : 600;
  const noon = work && !home ? 690 : 720;
  const evening = work && !home ? 1080 : 1020;
  const minute = local.minute;
  const [phase, phaseLabel] = minute < 300 || minute >= 1380 ? ['lateNight', '深夜']
    : minute < morning ? ['dawn', '清晨']
    : minute < noon ? ['morning', '上午']
    : minute < 840 ? ['noon', '午间']
    : minute < evening ? ['afternoon', '下午']
    : minute < 1200 ? ['evening', '傍晚'] : ['night', '夜间'];
  const items = entries(day?.items).map((item) => ({ ...item, from: parseClock(item.start), to: parseClock(item.end) }))
    .filter((item) => item.from !== null && item.to !== null && item.to > item.from)
    .sort((left, right) => left.from - right.from);
  const current = items.find((item) => item.from <= minute && minute < item.to);
  const activities = recorded(actual).filter((entry) => entry.kind !== 'meal');
  const mealCount = mealTotals(todayMeals, shared, at => dayIn(zone, at), local.date, local.date, now).meals;
  const recent = (entry, hours = 2) => entry && now - entry.at <= hours * 3_600_000;
  const lastActivity = activities.at(-1);
  const lastReaction = recorded(todayReactions).at(-1);
  const earlyActivity = activities.some((entry) => zonedNow(zone, entry.at).minute < 300
    && !['asleep', 'none'].includes(classifyItem(activityOf(entry))));
  const recentAwake = recent(lastActivity, 1) && !['asleep', 'none'].includes(classifyItem(activityOf(lastActivity)));
  const lateNight = phase === 'lateNight' && (recentAwake || ['free', 'busy'].includes(classifyItem(current)));
  let busyStart = minute;
  if (classifyItem(current) === 'busy') {
    busyStart = current.from;
    for (const item of items.filter((item) => item.to <= current.from).reverse()) {
      if (item.to !== busyStart || classifyItem(item) !== 'busy') break;
      busyStart = item.from;
    }
  }
  const rested = recent(lastActivity, 1) && /休息|放松|散步|小憩|午睡/.test(`${lastActivity.text ?? lastActivity.activity ?? ''}`);
  const tired = !rested && (minute - busyStart >= 240 || (earlyActivity && minute < 720));
  const pleased = recent(lastReaction) && lastReaction.liked === true;
  const disappointed = recent(lastReaction) && lastReaction.liked === false;
  const enjoyable = recent(lastActivity) && !/不喜欢|不开心|不愉快|不满足|没意思/.test(lastActivity.note ?? '')
    && /喜欢|开心|愉快|满足|很有意思/.test(lastActivity.note ?? '');
  const fed = entries(todayMeals).some(entry => entry.bite !== true && recent(entry, 3) && onDate(entry.at));
  const sleepy = moment?.pose === 'sleeping' || phase === 'lateNight' || classifyItem(current) === 'asleep';
  const energy = sleepy ? '犯困' : tired ? '有点累' : fed && (pleased || enjoyable) && !disappointed ? '饱满' : '平稳';
  const threadItems = entries(threads?.items ?? threads);
  const completed = threadItems.filter((item) => item.status === 'done' && onDate(item.updatedAt)).length || count(threads?.done);
  const active = threadItems.filter((item) => item.status === 'active').length || count(threads?.active);
  const vibe = disappointed ? '最近一次口味反馈为不喜欢。'
    : pleased ? '最近一次口味反馈为喜欢。'
    : completed ? `今天完成了 ${completed} 件小事。`
    : active ? `还有 ${active} 件小事可以接着做。`
    : fed ? '近三小时有用餐记录。' : '';
  return { phase, phaseLabel, energy, vibe, lateNight: Boolean(lateNight), mealCount, actualCount: activities.length };
}
