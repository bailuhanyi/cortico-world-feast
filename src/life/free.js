/**
 * 「她的一天」里的自由时间：到点说一句话，让她自己挑一件事做，做完用 feast_life_play 记一笔。
 *
 * 从 dsh 那边的 playtime World 并进来，只保留「叫醒 + 记账」两件事。与那边的区别：
 *
 *   1. **菜单是可配置文本**。默认只给通用说法（「出去转转」「找个视频看一会儿」），
 *      不点名任何别的扩展的工具——World 契约不允许一个 World 直接依赖另一个扩展，
 *      认证也会卡这一条。想让她用上具体工具，自己在配置里填。
 *   2. **跟日程交叉，而且说的是那一类该说的话**：到点时先按 classifyItem 看日程里
 *      此刻那一段，睡着就不叫；被占着（上班/通勤/开会）按 lifeFreeBusyCall 决定
 *      「不叫只留痕」还是「叫，但说成报备」；空着才说「现在是你自己的时间」。
 *
 * 0.8.0 起没有配额：**档位就是一天最多叫几次**。不数她记了几件、不催第二遍、不重叫。
 * 那条「记到 N 件就不再叫」的线删掉了，因为它数的是记录、管的是呼叫，越投入越早被掐。
 *
 * 纯函数，不碰文件、不碰定时器、不碰宿主。
 */
import { hmIn } from '../state.js';
import { classifyItem, isReturnTrip, categoryOf } from './kind.js';
import { STORY_RECORD_TAIL } from './storylink.js';
import { DEFAULTS } from '../config.js';
import { cleanMoment, phaseLabel } from './moments.js';

const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const playSourceRef = (value) => (typeof value === 'string' ? value.trim() : '');
const clampInt = (v, min, max, fallback) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

/** 一天最多记几笔（防脏文件把内存撑爆）。 */
export const PLAY_MAX_DONE = 50;

/**
 * 解析档位：`10:00,14:00` → [{ hm, min }]，去重、排序、丢掉非法项。
 * 中文逗号和空白也认。
 */
export function parseSlots(raw) {
  const seen = new Set();
  const out = [];
  for (const part of String(raw ?? '').split(/[,，\s]+/)) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(part.trim());
    if (!m) continue;
    const h = Number(m[1]);
    const mi = Number(m[2]);
    if (h > 23 || mi > 59) continue;
    const hm = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
    if (seen.has(hm)) continue;
    seen.add(hm);
    out.push({ hm, min: h * 60 + mi });
  }
  return out.sort((a, b) => a.min - b.min);
}

/** 空的一天：还没叫过、还没记过、今天没跳过。 */
export function newPlay(date) {
  return { date, done: [], fired: {}, skipped: false, skippedSlots: {} };
}

/**
 * 不信任盘上的内容。
 *
 * 0.7.x 的 play 文件里有 `pending`（挂着的这一档 + 催了几次）。0.8.0 不再催，
 * 读的时候**认它、忽略它**：不迁移、不报错、不因为多一个字段就判脏。
 */
export function cleanPlay(raw, date) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const play = newPlay(date ?? text(src.date, 10));
  if (Array.isArray(src.done)) {
    play.done = src.done
      .filter((d) => d && typeof d === 'object' && text(d.activity, 80))
      .slice(-PLAY_MAX_DONE)
      .map((d) => {
        const sourceRef = playSourceRef(d.sourceRef);
        const at = Number(d.at) || 0;
        const moment = cleanMoment(d.moment, at);
        const threadId = typeof d.threadId === 'string' ? text(d.threadId, 120) : '';
        const phase = (d.phase === 'continue' && moment?.since) || (!moment && ['pause', 'end'].includes(d.phase)) ? d.phase : '';
        const piece = !phase && !moment && (d.piece === 'writing' || (d.piece === 'souvenir' && sourceRef)) ? d.piece : '';
        const note = piece === 'writing' && typeof d.note === 'string' ? d.note.trim().slice(0, 300) : text(d.note, 300);
        return { at, activity: text(d.activity, 80), note, ...(sourceRef ? { sourceRef } : {}),
          ...(phase ? { phase } : {}), ...(piece ? { piece } : {}),
          ...(moment ? { moment } : {}), ...(threadId ? { threadId } : {}) };
      });
  }
  if (src.fired && typeof src.fired === 'object') {
    for (const [k, v] of Object.entries(src.fired)) {
      if (/^\d{2}:\d{2}$/.test(k) || k === '补') play.fired[k] = Number(v) || 0;
    }
  }
  // 到点了但日程说她被占着、所以没叫的那几档（lifeFreeBusyCall 关着时才有）。
  // 留着是为了在面板上解释「为什么这一档没叫我」——那是唯一会出现的沉默了。
  if (src.skippedSlots && typeof src.skippedSlots === 'object') {
    for (const [k, v] of Object.entries(src.skippedSlots)) {
      // '补' 也要能读回来：忙时跳过可能落在「补一档」上，丢了面板就不解释了。
      if ((!/^\d{2}:\d{2}$/.test(k) && k !== '补') || !v || typeof v !== 'object') continue;
      play.skippedSlots[k] = { at: Number(v.at) || 0, doing: text(v.doing, 40) };
    }
  }
  play.skipped = src.skipped === true;
  return play;
}

/**
 * 这一拍该做什么：
 *  - fire  ：到某一档（或今天还一次没处理过，补一档），该说话了
 *  - skip  ：到档了，但日程说她这会儿被占着，而配置说忙时不叫 → 记下这一档、不推事件
 *  - none  ：安静
 *
 * `kind` 是 classifyItem 的结果（'free' | 'busy' | 'asleep' | 'none'）。
 * 睡着时永远不叫，**也不记档**：那一档还在容错窗口里、她醒了就还能叫。
 */
export function planFreeTick(play, cfg, { nowMin = 0, kind = 'free' } = {}) {
  if (play.skipped) return { action: 'none' };
  if (kind === 'asleep') return { action: 'none' };

  const grace = clampInt(cfg?.lifeFreeGraceMin, 1, 180, 20);
  const busyCall = cfg?.lifeFreeBusyCall === true;
  const verdict = (slot) => (kind === 'busy' && !busyCall
    ? { action: 'skip', slot, reason: 'busy' }
    : { action: 'fire', slot, kind });

  const slots = parseSlots(cfg?.lifeFreeSlots);
  // 用「键在不在」而不是真假值：`fired` 里存的是时刻，0 也是合法值，`!fired[hm]` 会把它当成没叫过。
  const pending = slots.filter((slot) => !(slot.hm in play.fired) && nowMin >= slot.min && nowMin - slot.min <= grace);
  const due = pending.at(-1);
  if (due) {
    const plan = verdict(due.hm);
    if (pending.length > 1) plan.mergedSlots = pending.slice(0, -1).map((slot) => slot.hm);
    return plan;
  }

  // 今天一次都没处理过（应用下午才开）：补一档，别让一整天白过。
  if (slots.length && Object.keys(play.fired).length === 0
    && nowMin >= slots[0].min && nowMin <= slots[slots.length - 1].min + grace) {
    return verdict('补');
  }
  return { action: 'none' };
}

/** 记下这一档已经处理过（叫过）。 */
export function markFreeNudged(play, nowMs, slot, mergedSlots = []) {
  for (const handledSlot of [...mergedSlots, slot]) play.fired[handledSlot] = nowMs;
}

/** 记下这一档没叫（她那时候被占着），留给面板解释。 */
export function markFreeSkipped(play, nowMs, slot, doing = '', mergedSlots = []) {
  markFreeNudged(play, nowMs, slot, mergedSlots);
  play.skippedSlots ??= {};
  for (const handledSlot of [...mergedSlots, slot]) {
    play.skippedSlots[handledSlot] = { at: nowMs, doing: text(doing, 40) };
  }
}

/** 记一笔做过的事。 */
export function recordPlay(play, { nowMs, activity, note = '', sourceRef = '', moment, threadId }) {
  const name = text(activity, 80);
  if (!name) throw Object.assign(new Error('activity 不能为空：写清楚你玩了哪一件'), { status: 400 });
  const ref = playSourceRef(sourceRef);
  if (ref) {
    const existing = play.done.find((entry) => entry.sourceRef === ref);
    if (existing) return existing;
  }
  const entry = { at: nowMs, activity: name, note: text(note, 300), ...(ref ? { sourceRef: ref } : {}) };
  if (moment) entry.moment = moment;
  if (threadId) entry.threadId = threadId;
  play.done.push(entry);
  if (play.done.length > PLAY_MAX_DONE) play.done = play.done.slice(-PLAY_MAX_DONE);
  return entry;
}

const arrivedHome = /^我?(?:现在|早就|早|刚刚|刚|已经|已|现在已经)?(?:(?:回到家[里中]?|到家|回家了|回到小屋|在家里?|在家中)(?:了|啦|了呀|了哦)?|从(?:猫咖|书店|公园|外面|商场|超市)(?:回来了|回到家了|回家了))$/u;
const outing = /^(?:我)?(?:去|到了|正在|在)(猫咖|猫咖啡馆|咖啡馆|咖啡店|书店|图书馆|公园|商场|超市|电影院|美术馆|博物馆|菜市场|健身房)$/u;

export function outingDestination(value) {
  if (typeof value !== 'string' || /[\r\n]/.test(value)) return '';
  const place = value.trim().replace(/\s+/g, ' ');
  if (!place || place.length > 30) return '';
  return /^(家|家里|家中|小屋|在家)$/.test(place) ? '家' : place;
}

export function departureChange(current, place, hm) {
  if (!place || classifyItem(current) !== 'free' || categoryOf(current) !== 'personal') return null;
  const activity = place === '家' ? '在家' : '出门';
  if (current.activity === activity && current.location === place && !current.scene) return null;
  return { start: hm, end: current.end, activity, location: place, category: 'personal' };
}

export function mealLocationChange(current, following, place, hm, ate) {
  if (!place || classifyItem(current) !== 'free' || categoryOf(current) !== 'meal') return null;
  const previous = current.scene || current.location;
  if (place === '家' && ate && previous && outingDestination(previous) !== '家') {
    return { start: hm, end: isReturnTrip(following) ? following.end : current.end,
      activity: '在家', location: '家', category: 'personal' };
  }
  if (place === '家' && isReturnTrip(following)) {
    return { start: following.start, end: following.end, activity: '在家', location: '家', category: 'personal' };
  }
  if (place === outingDestination(previous) || (place === '家' && !previous)) return null;
  return { ...current, start: hm, location: place, scene: '' };
}

export function scheduleForPlay(entry, nowLocation, current, following, hm, ate = false) {
  if (!current || classifyItem(current) !== 'free') return null;
  const location = typeof nowLocation === 'string' ? nowLocation.trim() : '';
  const activity = entry.activity.replace(/[！。!]+$/u, '');
  const lastNote = entry.note.split(/[，,；;。！!]/u).map((part) => part.trim()).filter(Boolean).at(-1) || '';
  const home = location ? /^(家|家里|家中|小屋|在家)$/.test(location)
    : arrivedHome.test(activity) || (outing.test(activity) && arrivedHome.test(lastNote));
  if (categoryOf(current) === 'meal') {
    if (!location && !(home && isReturnTrip(following))) return null;
    return mealLocationChange(current, following, home ? '家' : outingDestination(location), hm, ate);
  }
  if (categoryOf(current) !== 'personal') return null;
  const place = home ? '家' : location || outing.exec(activity)?.[1];
  if (!place) return null;
  if (!home && current.activity === '出门' && current.location === place) return null;
  const nextActivity = home ? '在家' : location ? `在${place}` : activity;
  const end = home && isReturnTrip(following) ? following.end : current.end;
  if (end === current.end && current.activity === nextActivity && current.location === place) return null;
  return { start: hm, end, activity: nextActivity, location: place, category: 'personal' };
}

/** 今天不想玩了：剩下的档位不再叫。 */
export function skipFreeToday(play) {
  play.skipped = true;
}

/** 今天做过什么（一行话）。tz 给定时按本地时刻显示。 */
export function freeDoneText(play, tz = 'Asia/Shanghai') {
  if (!play?.done?.length) return '还没';
  return play.done.slice(-4).map(entry => `${hmIn(tz, entry.at)} ${phaseLabel(entry)}${entry.activity}`).join('；');
}

/** 下一档是几点（给人看）。 */
export function nextFreeSlotText(play, cfg, nowMin) {
  const slots = parseSlots(cfg?.lifeFreeSlots);
  if (!slots.length) return '没排档';
  const next = slots.find((s) => !(s.hm in play.fired) && s.min > nowMin);
  return next ? next.hm : '今天没有了';
}

/** 这一段是不是在睡觉（判据在 kind.js，这里只留一个老名字）。 */
export function isAsleepActivity(item) {
  return classifyItem(item) === 'asleep';
}

/** 日程里这一段算不算「她自己的时间」（判据在 kind.js，这里只留一个老名字）。 */
export function isFreeActivity(item) {
  return classifyItem(item) === 'free';
}

export function invitationKind(item) {
  const kind = classifyItem(item);
  return kind === 'free' && categoryOf(item) === 'meal' ? 'busy' : kind;
}

export function photoHintLine() {
  return '📸 想画下这一刻的话，可以自由选穿搭，按需用已有绘图工具。';
}

export function freeRhythmLine({ rhythm, cfg = {}, kind = 'free' } = {}) {
  if (!rhythm) return '';
  const state = `作息参考：此刻是${rhythm.phaseLabel}，精力${rhythm.energy}。${rhythm.vibe}`;
  const custom = typeof cfg.lifeFreeMenu === 'string' && cfg.lifeFreeMenu.trim()
    && cfg.lifeFreeMenu.trim() !== String(DEFAULTS.lifeFreeMenu).trim();
  if (custom || kind === 'busy' || kind === 'asleep') return state;
  const suggestion = rhythm.lateNight || rhythm.energy === '犯困'
    ? '想放松的话，可以听点轻音乐、慢慢收尾，或早点休息；还想做点什么也由你。'
    : rhythm.energy === '有点累' ? '有空时可以伸伸懒腰、安静坐一会儿，想怎么放松都好。'
    : rhythm.phase === 'afternoon' ? '午后可以看看窗外、轻轻松松歇一会儿，随心就好。'
    : rhythm.phase === 'noon' ? '午间可以给自己留一点空白，坐一会儿、看看窗外都好。'
    : rhythm.phase === 'night' || rhythm.phase === 'evening' ? '想的话，可以留一点时间翻翻书，慢慢享受今晚。'
    : '想的话，可以从一件喜欢的小事开始，慢慢来。';
  return `${state}${suggestion}`;
}

/**
 * 叫醒/报备事件的正文。
 *
 * - `kind = 'free'`  ：空着，说「现在是你自己的时间」+ 例子 + 可选 fun 行
 * - `kind = 'busy'`  ：被占着，说成报备：「这会儿你在上班」，不给例子、不给天气
 * - `kind = 'none'`  ：还没有日程，说「有点空档」，例子照给
 * - `kind = 'asleep'`：不叫（调用方不会走到这里）
 *
 * `where` 是日程里此刻那一段（活动名 + 地点），拼进来让这句话有落点。
 * `menu` 是可配置文本，原样贴进去。
 */
export function freeEventText({
  slot, kind = 'free', play, cfg = {}, where = '', menu = '', nowHm = '', tz = 'Asia/Shanghai',
  weatherShort = '', weatherHint = '', storyOn = false, item = null, rhythm,
} = {}) {
  const tag = slot === '补' ? '' : ` · ${slot}`;
  const done = `今天已记：${freeDoneText(play, tz)}。`;
  const logged = play?.done?.length ?? 0;
  const askReport = cfg?.lifeFreeAskReport !== false;
  const nowLine = (freeNow) => (freeNow
    ? `（现在 ${nowHm}。这是你自己的时间，做不做、做什么都由你。）`
    : `（现在 ${nowHm}。手头这点空档，做不做都由你。）`);

  // 被占着（上班/通勤/开会）：不假装这是她的时间，也不给「出去转转」这种例子。
  if (kind === 'busy') {
    const doing = String(where || '在忙');
    const short = doing.replace(/（[^）]*）\s*$/, '') || doing;
    const lines = [
      `【鱼的每一天 · 原安排是${short}${tag}】不用停下手里的，也不用回这条。`,
      logged ? `今天已记：${freeDoneText(play, tz)}。` : '今天还没记东西。',
      '想记就用 feast_life_play；不记也没关系。',
    ];
    if (rhythm) lines.push(freeRhythmLine({ rhythm, cfg, kind }));
    if (askReport) lines.push('聊到时告诉主人一句即可。');
    if (nowHm) lines.push(`（${nowHm}，不是待办；忙就先忙。）`);
    return lines.join('\n');
  }

  const freeNow = kind === 'free';
  const head = freeNow
    ? `【鱼的每一天 · 你自己的时间${tag}】现在是你自己的时间，不是主人找你，也不是待办。`
    : `【鱼的每一天 · 有点空档${tag}】这会儿手头没事，想做什么都可以，不是主人找你，也不是待办。`;

  const lines = [head];
  if (where) {
    // 新故事路径不能把一段计划当成外部世界中的实际位置。
    if (isReturnTrip(item)) {
      lines.push('原计划这会儿返程，实际位置以你知道的为准。如果已经到家，用 feast_life_play 记下到家，nowLocation 填「家」。');
    } else {
      lines.push(`日程原本安排：${where}；实际所在地点以核实为准。`);
    }
  }
  lines.push(done);
  if (weatherShort) lines.push(`外面这会儿：${weatherShort}。`);
  if (menu) {
    lines.push('想做的话，下面这些只是个例子，不照着也行；想到什么就做什么，什么都不做也可以：');
    lines.push(menu);
    if (weatherHint) lines.push(weatherHint);
  }
  // 配图提醒：默认关，关着时这段一个字都不会出现。
  if (rhythm) lines.push(freeRhythmLine({ rhythm, cfg, kind }));
  if (cfg?.lifePhotoHint === true) lines.push(photoHintLine());
  const tail = [];
  tail.push(storyOn ? STORY_RECORD_TAIL : '想记就用 feast_life_play 记一笔；不记也没关系。');
  if (askReport) tail.push('聊到时告诉主人一句即可。');
  tail.push('不想动就忽略这条，今天不再催。');
  lines.push(tail.join(''));
  if (nowHm) lines.push(nowLine(freeNow));
  return lines.join('\n');
}

/** feast_life_play 的回执。 */
export function playDoneText({ entry, play, cfg = {}, nowHm = '' }) {
  const lines = [
    `记下了：${nowHm ? `${nowHm} ` : ''}${entry.activity}${entry.note ? `——${entry.note}` : ''}。`,
    `今天记了 ${play?.done?.length ?? 0} 件。想再动随时动，不用等下一次叫醒。`,
  ];
  if (cfg?.lifeFreeAskReport !== false) lines.push('跟主人说一句刚才做了什么——一句话就够，不用汇报。');
  return lines.join('\n');
}
