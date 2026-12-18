import { categoryOf, classifyItem, isReturnTrip } from './kind.js';
import { isDateKey, parseClock } from './time.js';

const poses = ['idle', 'looking_outside', 'reading', 'painting', 'watching', 'gaming', 'cards', 'chatting', 'cooking', 'sleeping'];
const home = /^(?:在?家(?:里|中)?|小屋|海边小屋|房间|卧室|客厅|书房|书桌前?|阳台|沙发|窗边|自宅|home|living room|study)$/i;
const flexible = /^(?:自己的时间|自由(?:时间|活动|安排)?|个人时间|空闲(?:时间)?|在家(?:里)?(?:玩|放松|休息|待着|歇着)?|放松(?:一下)?|休息(?:一下)?|随便做点什么|闲着|发呆|看海|free time|relax(?: at home)?|at home)$/i;
const reserved = /一起|约好|约定|等你|等主人|等我|陪同|见面|约会|上课|学习|自习|复习|作业|考试|练习|送医|医院|吃饭|用餐|出门|外出|返程|午休|睡|旅行|通话|会议|预约|work|sleep|lunch|dinner|breakfast|study|appointment|together|commute/i;
const deferred = /放下|暂停|先不|不想|等到|下周|周末|后天|改天|以后再|有空再|如果|等.*再|约定|视频|电影|剧集|网课|教程|直播|游戏|出游|旅行|冒险|周[一二三四五六日天]|星期|午后|明早|明晚|\d+[点时:]|(?:video|film|movie|game|later|weekend|next week)/i;

export function intentionOnly(activity) {
  return /^(?:我)?(?:还没|没有开始|想要|想去|想看|想读|打算|计划|准备去|准备要|也许|可能会|待会|等会|明天|希望|有空再|稍后|如果|要不要|(?:i )?(?:plan to|want to|might|will)\b|tomorrow\b)/i.test(String(activity ?? '').trim());
}

export function localPose(activity) {
  if (/^(?:在家|在沙发上|在床上)?(?:打个?盹儿?|午睡|睡午觉|睡个午觉|小憩|眯|小睡)(?:一会儿?|一下|片刻)?$|^(?:take a nap|napping|nap)$/i.test(activity)) return 'sleeping';
  if (/看书|读书|阅读|翻(?:开|了)?.{0,8}书|读《|\bread(?:ing)?\b/i.test(activity)) return 'reading';
  if (/画画|画稿|素描|手绘|涂鸦|水彩|速写|画《|\b(draw|paint)(ing)?\b/i.test(activity)) return 'painting';
  if (/窗边|望海|看海|看窗外|听雨|看云|window/i.test(activity)) return 'looking_outside';
  return 'idle';
}

export function momentKey(item) {
  return JSON.stringify([item.start, item.end, item.activity, item.location, item.scene, item.category, item.with, item.detail]);
}

export function cleanMoment(value, at) {
  if (!value || !['local', 'coo'].includes(value.source) || !poses.includes(value.pose)
    || (value.pose === 'sleeping' && value.source !== 'coo')
    || typeof value.key !== 'string' || value.key.length > 1000 || !Number.isSafeInteger(at)
    || !Number.isSafeInteger(value.until) || value.until <= at || value.until - at > 120 * 60000) return null;
  return {
    source: value.source, pose: value.pose, key: value.key, until: value.until,
    ...(Number.isSafeInteger(value.since) && value.since > 0 && value.since <= at ? { since: value.since } : {}),
    ...(Number.isSafeInteger(value.joinedAt) && value.joinedAt >= at && value.joinedAt < value.until ? { joinedAt: value.joinedAt } : {}),
    ...(value.interrupted === true ? { interrupted: true } : {}),
    ...(isDateKey(value.fromDate) ? { fromDate: value.fromDate } : {}),
  };
}

export function personalTime(item) {
  if (!item || classifyItem(item) !== 'free' || categoryOf(item) !== 'personal' || isReturnTrip(item)) return false;
  if (item.with?.length || reserved.test(item.activity) || reserved.test(item.detail)) return false;
  return [item.location, item.scene].every(place => !place || home.test(place));
}

export function canChoose(day, item, minute) {
  if (!personalTime(item) || minute < 360 || minute >= 1380 || parseClock(item.end) - minute < 6) return false;
  if (day.source === 'manual' || day.by === 'owner' && !day.changes?.length) return false;
  if (day.changes?.some(change => {
    if (change.by !== 'owner') return false;
    const range = /^(\d\d:\d\d)[–-](\d\d:\d\d)/.exec(change.note);
    return range && parseClock(range[1]) <= minute && minute < parseClock(range[2]);
  })) return false;
  return flexible.test(item.activity) || /^(?:在家)?(?:读书|看书|阅读|画画|素描|看窗外|听雨|reading|drawing)$/i.test(item.activity);
}

export function chooseMoment({ item, previous, recent, weather, minute, date, lastMealMinutes, random }) {
  const planned = localPose(item.activity);
  const open = flexible.test(item.activity);
  const continuations = previous.filter(({ pose, thread, activity, lastNote, phase }) =>
    phase !== 'end' && thread.source === 'coo' && ['reading', 'painting'].includes(pose) && (open || planned === pose)
    && !reserved.test(thread.text) && !deferred.test(`${thread.text} ${activity} ${lastNote?.text ?? ''}`)
    && (!/明天|tomorrow/i.test(thread.text) || date > thread.sourceDate)
    && !/已(?:经)?(?:读完|看完|画完|完成)|读完了|画完了|完结|不再继续|finished/i.test(`${activity} ${lastNote?.text ?? ''}`)
    && !recent.some(entry => entry.threadId === thread.id));
  if (continuations.length && random() < 0.78) {
    const prior = continuations[0];
    return { pose: prior.pose, activity: prior.pose === 'reading' ? '接着读书' : '继续画画', prior };
  }
  if (!open && planned !== 'idle') return random() < 0.84 ? { pose: planned, activity: item.activity } : null;
  const choices = recent.filter(entry => entry.moment?.source === 'local').length;
  const restChance = 0.16 + choices * 0.12 + (minute >= 1260 ? 0.22 : 0);
  if (random() < restChance) return null;
  const last = recent.at(-1)?.moment?.pose;
  const byWindow = last === 'idle' || (last !== 'looking_outside' && (weather === 'rain' || random() < 0.65));
  const seen = new Set(recent.map(entry => entry.activity));
  if (byWindow) {
    const activity = weather === 'rain' ? '在窗边听雨' : weather === 'snow' ? '在窗边看雪'
      : weather === 'cloudy' ? '靠在窗边看云' : minute >= 1140 ? '在窗边看夜色'
      : minute < 660 ? '到窗边透透气' : '在窗边看海';
    if (!seen.has(activity)) return { pose: 'looking_outside', activity };
  }
  const activity = lastMealMinutes < 45 ? '饭后在客厅坐一会儿'
    : last === 'reading' ? '放下书，歇歇眼睛' : last === 'painting' ? '停下画笔，坐一会儿'
    : minute >= 1260 ? '在灯下放空一会儿' : '在客厅歇一会儿';
  return seen.has(activity) ? null : { pose: 'idle', activity };
}

export function momentView(play, item, now, activeAt) {
  const entry = play?.done?.at(-1);
  if (!entry?.moment || entry.moment.interrupted || activeAt !== entry.at || entry.at > now || entry.moment.until <= now
    || !item || entry.moment.key !== momentKey(item)) return null;
  const { joinedAt: recordedJoin, ...moment } = entry.moment;
  const joinedAt = recordedJoin ?? (entry.moment.since && play.done.find(previous =>
    previous.at >= entry.moment.since && previous.at <= entry.at && previous.activity === entry.activity
    && previous.moment?.joinedAt && (previous.moment.since ?? previous.at) === entry.moment.since)?.moment.joinedAt);
  return { ...moment, at: entry.at, activity: entry.activity, threadId: entry.threadId,
    ...(joinedAt && joinedAt <= now ? { joinedAt } : {}),
    ...(entry.phase === 'continue' && entry.note ? { checkpoint: entry.note } : {}) };
}

export function phaseLabel(entry) {
  if (entry.phase === 'continue') return '继续';
  if (entry.phase === 'pause') return '暂停';
  if (entry.phase === 'end') return '结束本次';
  return entry.moment || entry.phase === 'started' ? '开始' : '';
}

export function sessionUpdate(live, entry, args, boundary) {
  if (!live || !['continue', 'pause', 'end'].includes(args.phase) || args.nowLocation !== undefined
    || args.piece !== undefined || entry.activity !== live.activity
    || (args.threadId !== undefined && args.threadId !== live.threadId)) {
    throw new Error('请先用 feast_life_now 核对当前居家活动，phase 只用于同名活动，不能同时改地点或存作品。未在进行时可直接记实际经历。');
  }
  entry.phase = args.phase;
  if (live.threadId) entry.threadId = live.threadId;
  if (args.phase !== 'continue') return;
  const minutes = live.pose === 'sleeping' ? 10 : 30;
  const until = Math.min(boundary, Math.max(live.until, entry.at + minutes * 60000));
  entry.moment = { source: 'coo', key: live.key, pose: live.pose, until, since: live.since ?? live.at,
    ...(live.fromDate ? { fromDate: live.fromDate } : {}) };
}
