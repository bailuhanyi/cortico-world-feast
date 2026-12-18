/**
 * 统一的「鱼的家」房间活动、生活节律表现与环境光照解析模块（纯函数）。
 *
 * 设计原则：
 *   1. 不再建立与日程竞争的固定时段作息表；日程决定鱼在做什么，节律影响鱼做这件事时的表现。
 *   2. 外出日程优先。在家时依次考虑临时动作、同桌、实际活动、活动暂停、日程和默认表现。
 *   3. 严格区分「计划」「房间当前展示」「真实发生过的经历」：
 *      本模块纯计算，绝不写入 actual / play.done / state.eaten，也不创建大冒险行程。
 */
import { classifyItem, categoryOf, isReturnTrip, isWorkEvent } from '../life/kind.js';
import { lifeRhythm } from '../life/rhythm.js';
import { findItem } from '../life/schedule.js';
import { zonedNow } from '../life/time.js';
import { COTTAGE_ACTIVITIES, COTTAGE_ACTIVITY_META } from './catalog.js';

const HOME_PLACE_RE = /(?:^|[\s，、/])(?:家|家里|家中|在家|小屋|海边小屋|房间|卧室|客厅|厨房|书房|书桌|书桌前|床|沙发|窗边|阳台|自宅)/;
const AWAY_PLACE_RE = /公司|办公室|工位|路上|市中心|公园|餐馆|餐厅|饭店|书店|商场|步行街|街上|咖啡|电影院|影院|外面|户外|附近|地铁|车站|学校|图书馆|医院|健身房|游乐场|美术馆|展览|博物馆|景点|超市|菜市场|城里|商业街|小吃街|海滩|公园里/;
const AWAY_ACTIVITY_RE = /通勤|下班回家|上班路上|回家路上|逛街|出门散步|出门走走|出门逛|去逛|到处逛|看展|逛公园|约会|出差|去趟|买菜|购物|户外|散步|去.*(?:书店|公园|商场|餐馆|餐厅|超市|公司|医院|学校|电影院|咖啡|展|馆|店)/;
const COMMUTE_RE = /通勤|下班回家|上班路上|回家路上|坐地铁|坐公交|赶车/;

const NON_SLEEP_RE = /睡前|睡后|睡醒|睡不着|(?:不想|不打算|不准备|不再|不)睡(?:觉|了)?/g;
const SLEEP_RE = /睡|午睡|小憩|打盹|回笼觉|补觉|赖床|眯一会/;
const WATCHING_RE = /看剧|追剧|看电影|看番|看视频|刷视频|看电视|电影|动漫|综艺|番剧|纪录片|直播|追番|\b(?:watch(?:ing)?|stream(?:ing)?)\b.{0,36}\b(?:tv|movies?|films?|videos?|series|shows?|episodes?|anime|documentar(?:y|ies))\b/i;
const GAMING_RE = /打游戏|玩游戏|游戏|开黑|手柄|主机|通关|联机|掌机|switch|ps5|\b(?:gaming|play(?:ing)? (?:an? |the )?(?:video )?games?)\b/i;
const CARDS_RE = /打牌|扑克|桌游|棋牌|纸牌|斗地主|麻将/;
const PAINTING_RE = /画画|素描|涂鸦|手绘|插画|写生|画板|画架|水彩|上色|临摹|\b(?:draw|paint|sketch)(?:ing)?\b/i;
const COOKING_RE = /做饭|煮|炒|下厨|烘焙|泡茶|煮咖啡|做甜点|洗碗|厨房|吃(?:早|午|晚|夜|早午)?饭|用餐|早餐|午餐|晚餐|早午饭|夜宵|点心|下午茶|吃东西|倒了杯水|热牛奶|宵夜/;
const READING_RE = /读书|看书|阅读|学习|写字|写日记|笔记|整理资料|书桌|处理工作|继续工作|居家.*办公|办公|工作|赶稿|画稿|翻.*书|看资料|\bread(?:ing)?\b/i;
const CHATTING_RE = /聊天|说话|陪主人|一起聊|谈心|语音|视频通话/;
const WINDOW_RE = /发呆|看海|看窗外|吹风|透气|开窗|晒太阳|听歌|听音乐|放空|看云|吹海风/;

const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);

/** 生成当前日程片段键：换时段、改当前活动或跨天时自动变化，用于让临时活动及时恢复。 */
export function scheduleSegmentKey(date, nowItem) {
  const day = typeof date === 'string' && date ? date : 'unknown';
  if (!nowItem || typeof nowItem !== 'object') return `${day}|none`;
  return `${day}|${nowItem.start ?? ''}|${nowItem.end ?? ''}|${nowItem.activity ?? ''}`;
}

/** 判别一条日程此刻是否表示「外出 / 不在家」（不创建行程，仅用于房间无人展示）。 */
export function isAwayScheduleItem(nowItem, today = null) {
  if (!nowItem || typeof nowItem !== 'object') return false;
  const kind = classifyItem(nowItem);
  if (kind === 'asleep') return false;
  const activity = String(nowItem.activity ?? '').trim();
  const location = String(nowItem.scene || nowItem.location || '').trim();
  const cat = categoryOf(nowItem);
  if (/^(?:准备出门|出门|出门去.+)$/.test(activity)) return true;

  // 明确通勤一定是外出。
  if (cat === 'commute' || COMMUTE_RE.test(activity) || isReturnTrip(nowItem)) return true;

  // 明确写着「在家…」或处于居家轻办公日且地点非外出地 → 在家。
  const saysAtHome = /^在家|在家(?:里|中)?(?:处理|继续|工作|办公|休息|玩|看|读|睡|吃|做|画|听|躺)/.test(activity)
    || /居家.*办公/.test(activity);
  const locIsHome = HOME_PLACE_RE.test(location);
  const locIsAway = AWAY_PLACE_RE.test(location) || /猫咖|街道/.test(location);

  if (locIsAway && !locIsHome) return true;
  if (AWAY_ACTIVITY_RE.test(activity) && !saysAtHome && !locIsHome) return true;

  // 工作类事件：居家轻办公（wfh）或明确写在家/书桌前 → 在家；否则视为去公司上班。
  if (cat === 'work' || isWorkEvent(nowItem)) {
    const dayTypeId = typeof today?.dayType === 'string' ? today.dayType : (today?.dayType?.id ?? '');
    if (saysAtHome || locIsHome || (dayTypeId === 'wfh' && !locIsAway)) return false;
    return true;
  }

  return false;
}

function matchActivityText(text) {
  const raw = String(text ?? '').trim();
  if (!raw) return null;
  const sleepScan = raw.replace(NON_SLEEP_RE, '');
  if (SLEEP_RE.test(sleepScan)) return 'sleeping';
  if (GAMING_RE.test(raw)) return 'gaming';
  if (WATCHING_RE.test(raw)) return 'watching';
  if (CARDS_RE.test(raw)) return 'cards';
  if (PAINTING_RE.test(raw)) return 'painting';
  if (COOKING_RE.test(raw)) return 'cooking';
  if (CHATTING_RE.test(raw)) return 'chatting';
  if (READING_RE.test(raw)) return 'reading';
  if (WINDOW_RE.test(raw)) return 'looking_outside';
  return null;
}

/** 结合生活节律为通用居家段（如「自己的时间」「在家休息」）挑选自然动作，不另建固定作息表。 */
function rhythmPreferredActivity(rhythm, { together = null, nowItem = null } = {}) {
  if (together?.active) return 'chatting';
  if (/起床|洗漱/.test(nowItem?.activity) || rhythm?.phase === 'dawn') return 'looking_outside';
  return 'idle';
}

/** 将一条「在家的日程段」映射到小屋 10 种活动之一。 */
export function mapScheduleItemToActivity(nowItem, nowKind, { rhythm = null, together = null, fallback } = {}) {
  if (!nowItem || typeof nowItem !== 'object') return null;
  if (nowKind === 'asleep' || nowItem.category === 'sleep') return 'sleeping';

  const byAct = matchActivityText(nowItem.activity);
  if (byAct) return byAct;

  if (categoryOf(nowItem) === 'meal') return 'cooking';

  const byDetail = !/^(自己的时间|自由安排|在家玩|在家休息)$/.test(nowItem.activity) && matchActivityText(nowItem.detail);
  if (byDetail) return byDetail;

  return fallback ?? rhythmPreferredActivity(rhythm, { together, nowItem });
}

/** 将天气快照与节律时段映射到小屋环境光照与窗外天气表现。 */
export function resolveCottageEnvironment({ rhythm = null, nowMinute = 720, weather = null, activity = 'idle', away = false } = {}) {
  const phase = rhythm?.phase ?? '';
  let timeOfDay = 'day';
  if (phase === 'dawn') timeOfDay = 'morning';
  else if (phase === 'evening') timeOfDay = 'dusk';
  else if (phase === 'night' || phase === 'lateNight') timeOfDay = 'night';
  else if (phase === 'morning' || phase === 'noon' || phase === 'afternoon') timeOfDay = 'day';
  else {
    const m = Number.isFinite(nowMinute) ? nowMinute : 720;
    if (m < 300 || m >= 1200) timeOfDay = 'night';
    else if (m < 540) timeOfDay = 'morning';
    else if (m < 1020) timeOfDay = 'day';
    else timeOfDay = 'dusk';
  }

  let windowWeather = 'sun';
  if (weather?.ok) {
    const code = Number(weather.code);
    if (SNOW_CODES.has(code)) windowWeather = 'snow';
    else if (weather.kind === 'rain' || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99)) windowWeather = 'rain';
    else if (code === 2 || code === 3 || code === 45 || code === 48) windowWeather = 'cloudy';
    else windowWeather = 'sun';
  }

  const lampsOn = timeOfDay === 'dusk' || timeOfDay === 'night';
  const tvOn = !away && (activity === 'watching' || activity === 'gaming');
  const consoleOn = !away && activity === 'gaming';
  const hideTableController = !away && activity === 'gaming';

  return {
    timeOfDay,
    minute: nowMinute,
    windowWeather,
    weatherText: weather?.ok && weather.text ? weather.text : '',
    lampsOn,
    tvOn,
    consoleOn,
    hideTableController,
  };
}

/**
 * 复用现有 lifeRhythm 与近期饮食反馈，推导小屋内的动作节奏、气泡与轻视觉提示。
 * 绝不额外维护独立情绪/饥饿/疲劳/好感数值，也不伪造真实经历。
 */
export function deriveCottageExpression({
  activity = 'idle',
  away = false,
  awayActivity = '',
  awayPlace = '',
  scheduleActivity = '',
  source = 'schedule',
  rhythm = null,
  nowMs = Date.now(),
  todayReactions = [],
  together = null,
  note = '',
  language = 'zh',
} = {}) {
  const en = language === 'en';
  const energy = ['饱满', '平稳', '有点累', '犯困'].includes(rhythm?.energy) ? rhythm.energy : '平稳';
  const tempo = energy === '饱满' ? 1.18 : energy === '有点累' ? 0.82 : energy === '犯困' ? 0.68 : 1.0;

  // 最近 2 小时内有明确喜欢过的菜 → 出现愉快反馈。
  const recentLiked = (Array.isArray(todayReactions) ? todayReactions : [])
    .filter((entry) => entry && entry.liked === true && Number.isFinite(entry.at) && entry.at <= nowMs && nowMs - entry.at <= 2 * 3_600_000)
    .sort((a, b) => a.at - b.at)
    .at(-1);
  const pleasedFood = recentLiked ? String(recentLiked.name || recentLiked.id || '').trim() : '';

  if (away) {
    const place = awayPlace ? (en ? ` (${awayPlace})` : `（${awayPlace}）`) : '';
    const bubble = en ? `Planned outing · ${awayActivity}${place}` : `外出安排 · ${awayActivity}${place}`;
    return { energy, tempo: 1.0, pleasedFood: '', cue: 'none', bubble, vibe: rhythm?.vibe ?? '' };
  }

  let cue = 'none';
  if (activity === 'sleeping' || energy === '犯困') cue = 'sleepy';
  else if (activity === 'cooking') cue = 'steam';
  else if (pleasedFood && energy !== '有点累') cue = 'sparkle';
  else if (energy === '有点累') cue = 'tired';
  else if (activity === 'watching' || activity === 'gaming') cue = 'screen';

  let bubble = '';
  if (source === 'table') {
    if (together?.company === 'owner') bubble = en ? 'You’re keeping her company' : '你来陪她吃';
    else if (together?.company === 'pet') bubble = en ? 'You asked her to join you' : '你请她陪你吃';
    else bubble = en ? 'The table is still open' : '餐桌还开着';
  } else if (note) {
    bubble = note;
  } else if (source === 'schedule' && scheduleActivity) {
    bubble = en ? `On the schedule · ${scheduleActivity}` : `原安排 · ${scheduleActivity}`;
    if (pleasedFood) bubble += en ? ` · Enjoyed ${pleasedFood} earlier` : ` · 刚才喜欢的菜是${pleasedFood}`;
  } else if (pleasedFood) {
    bubble = en ? `Recently liked · ${pleasedFood}` : `刚才喜欢的菜 · ${pleasedFood}`;
  }

  return {
    energy,
    tempo,
    pleasedFood,
    cue,
    bubble,
    vibe: rhythm?.vibe ?? '',
  };
}

/**
 * 统一解析小屋当前状态（活动、来源、剩余临时时长、节律表现、环境光照）。
 */
export function resolveCottageState({
  today = null,
  date = '',
  nowItem = null,
  nowKind = 'none',
  nowMinute = null,
  nowMs = Date.now(),
  tz = 'Asia/Shanghai',
  rhythm = null,
  weather = null,
  todayReactions = [],
  together = null,
  tempActivity = null,
  moment = null,
  released = false,
  roomNote = '',
  language = 'zh',
} = {}) {
  const z = zonedNow(tz, nowMs);
  const effectiveDate = date || z.date;
  const minute = Number.isFinite(nowMinute) ? nowMinute : z.minute;
  const item = nowItem ?? (today?.items?.length ? today.items[findItem(today, minute)] ?? null : null);
  const kind = nowItem ? nowKind : classifyItem(item);
  const effectiveRhythm = rhythm ?? lifeRhythm({ today, tz, nowMs, todayReactions });
  const segmentKey = scheduleSegmentKey(effectiveDate, item);
  const itemAway = Boolean(item && item.activity && isAwayScheduleItem(item, today));
  const validTemp = tempActivity
    && typeof tempActivity === 'object'
    && COTTAGE_ACTIVITIES.includes(tempActivity.activity)
    && Number.isFinite(tempActivity.expiresAt);
  const sameSegment = !tempActivity?.scheduleKey || tempActivity.scheduleKey === segmentKey;
  const notExpired = nowMs < tempActivity?.expiresAt;

  let activity = 'idle';
  let source = 'default';
  let away = false;
  let awayActivity = '';
  let awayPlace = '';
  let tempRemainingMin = null;
  let tempExpired = false;
  let activeTempNote = '';

  if (itemAway) {
    away = true;
    awayActivity = item.activity;
    awayPlace = item.scene || item.location || '';
    source = 'schedule';
    tempExpired = Boolean(validTemp && (!sameSegment || !notExpired));
  } else {
    if (validTemp) {
      if (sameSegment && notExpired) {
        activity = tempActivity.activity;
        source = 'temp';
        tempRemainingMin = Math.max(1, Math.ceil((tempActivity.expiresAt - nowMs) / 60_000));
        activeTempNote = typeof tempActivity.note === 'string' ? tempActivity.note : '';
      } else {
        tempExpired = true;
      }
    }

    if (source !== 'temp') {
      if (together?.active) {
        activity = 'chatting';
        source = 'table';
      } else if (moment && COTTAGE_ACTIVITIES.includes(moment.pose)) {
        activity = moment.pose;
        source = 'moment';
      } else if (released) {
        source = 'released';
      } else if (item && item.activity) {
        activity = mapScheduleItemToActivity(item, kind, { rhythm: effectiveRhythm, together }) ?? 'idle';
        source = 'schedule';
      } else {
        source = 'default';
        if (effectiveRhythm.phase === 'lateNight' || effectiveRhythm.energy === '犯困') activity = 'sleeping';
        else if (effectiveRhythm.energy === '有点累') activity = 'looking_outside';
        else if (together?.active) activity = 'chatting';
        else if (effectiveRhythm.energy === '饱满') activity = 'looking_outside';
        else activity = 'idle';
      }
    }
  }

  const meta = COTTAGE_ACTIVITY_META[activity] ?? COTTAGE_ACTIVITY_META.idle;
  const en = language === 'en';
  let label = en ? meta.en : meta.label;
  let spot = en ? meta.spotEn : meta.spot;
  if (away) {
    label = awayActivity;
    spot = awayPlace;
  } else if (source === 'released') {
    label = en ? 'At home' : '在家';
    spot = '';
  } else if (source === 'default') {
    label = en ? 'Cottage view' : '小屋一角';
    spot = '';
  } else if (activity === 'idle' && (source === 'schedule' || source === 'moment')) {
    label = source === 'moment' ? moment.activity : item.activity;
    if (en && source === 'schedule') {
      if (/^在家(?:里|中)?$/.test(label)) label = 'At home';
      if (/^(自己的时间|自由时间|自由安排)$/.test(label)) label = 'Free time';
    }
    spot = '';
  }
  const environment = resolveCottageEnvironment({ rhythm: effectiveRhythm, nowMinute: minute, weather, activity, away });
  const expression = deriveCottageExpression({
    activity,
    scheduleActivity: item?.activity,
    away,
    awayActivity,
    awayPlace,
    source,
    rhythm: effectiveRhythm,
    nowMs,
    todayReactions,
    together,
    note: source === 'moment' ? moment.activity : activeTempNote || roomNote,
    language,
  });

  return {
    activity,
    label,
    spot,
    source,
    away,
    awayActivity,
    awayPlace,
    scheduleKey: segmentKey,
    scheduleActivity: item?.activity ?? '',
    scheduleRange: item?.start && item?.end ? `${item.start}–${item.end}` : '',
    tempRemainingMin,
    tempExpired,
    environment,
    expression,
  };
}
