/**
 * 「她的一天」：把日程变成给模型看的文字。
 *
 * 三层，各管各的时机（这是融合版最关键的取舍）：
 *   · envBlock()  —— 只放一天变一两次的东西（今天什么日子、全天打算、傍晚后的明天），
 *                    进 ENV_PROMPT.md 的 {{feast_life_block}}。Coo 只在前缀重建时重算
 *                    envPromptVars()，所以这里绝不写「此刻几点 / 正在做什么」。
 *   · nowText()   —— 精确到时段的「此刻」，给 feast_life_now 工具用（主动查询）。
 *   · momentLine()—— 时段切换时搭车推的一条轻量事件（被动变化），不重复整段说话方式。
 *
 * 所有进系统前缀的文本都过 safe()：内容里万一出现 {{...}} 不能被当成模板变量。
 */
import { isAsleepActivity } from './free.js';
import { isReturnTrip } from './kind.js';
import { findItem } from './schedule.js';
import { clock, dateLabel, parseClock, zonedNow } from './time.js';
import { TOOL_LINE, priorityLine, voiceText } from './voice.js';
import { lifeRhythm } from './rhythm.js';
import { phaseLabel } from './moments.js';

const safe = (s) => String(s).replace(/\{\{/g, '{').replace(/\}\}/g, '}');
// 睡觉的判据和「她自己的时间」共用一处，别各写一份 /睡/ —— 那样「回笼觉」会被当成醒着。
const isSleep = (it) => isAsleepActivity(it);

function timeLabel(precision, minute) {
  if (precision === 'minute') return clock(minute);
  if (precision === 'halfhour') return `约 ${clock(Math.floor(minute / 30) * 30)}`;
  return '';
}

const placeOf = (it) => (it.scene || it.location ? `（${it.scene || it.location}）` : '');

/** 环境提示词里那一整段；关掉「她的一天」时返回空字符串。 */
export function envBlock({ today, tomorrow = null, cfg = {}, tz = 'Asia/Shanghai', nowMs = Date.now(), who = {}, wardrobe = '' } = {}) {
  if (cfg.lifeEnabled === false) return '';
  const z = zonedNow(tz, nowMs);
  const lines = [
    `${dateLabel(z.date)}（${tz}）；仅生活背景非待办/事实，勿提说明。`,
  ];
  if (today && Array.isArray(today.items) && today.items.length) {
    lines.push(`${today.dayType?.name || '普通的一天'}${today.title ? `·${today.title}` : ''}${today.mood ? `·${today.mood}` : ''}`);
    const main = today.items.filter((it) => !isSleep(it)).slice(0, 12).map((it) => it.activity).join('→');
    if (main) lines.push(`自拟：${main}。`);
    const after = parseClock(cfg.lifeTomorrowAfter ?? '18:00');
    if (after !== null && z.minute >= after && tomorrow && Array.isArray(tomorrow.items) && tomorrow.items.length) {
      const tmain = tomorrow.items.filter((it) => !isSleep(it)).slice(0, 6).map((it) => it.activity).join('、');
      lines.push(`明天（${dateLabel(tomorrow.date)}，${tomorrow.dayType?.name || ''}）：${tomorrow.title || ''}${tmain ? `；${tmain}` : ''}`);
    }
  } else {
    lines.push('今天还没想好，实际经历以记录为准。');
  }
  const voice = voiceText(cfg, who);
  if (voice) lines.push(voice);
  if (wardrobe) lines.push(wardrobe);
  lines.push(priorityLine(who.name));
  lines.push(TOOL_LINE);
  return safe(lines.join('\n'));
}

/** feast_life_now 的回执：此刻在做什么、待会儿想做什么、早些时候做过什么。 */
export function nowText({ today, cfg = {}, tz = 'Asia/Shanghai', nowMs = Date.now(), who = {}, actual, moment, todayMeals, todayReactions, threads, rhythm = lifeRhythm({ today, tz, nowMs, actual, moment, todayMeals, todayReactions, threads }) } = {}) {
  const z = zonedNow(tz, nowMs);
  const lines = ['# 她此刻的生活（背景，别在回复里提到这段说明本身）'];
  const t = timeLabel(cfg.lifePrecision ?? 'halfhour', z.minute);
  lines.push(`现在：${dateLabel(z.date)}${t ? ` ${t}` : ''}（${tz}）`);
  lines.push(`作息参考：${rhythm.phaseLabel}，精力${rhythm.energy}。${rhythm.vibe}`);
  if (!today || !Array.isArray(today.items) || !today.items.length) {
    lines.push('今天还没有安排。');
  } else {
    lines.push(`今日打算：${today.dayType?.name || '普通的一天'}${today.title ? `——${today.title}` : ''}`);
    const i = findItem(today, z.minute);
    const cur = today.items[i];
    if (cur) {
      lines.push(isReturnTrip(cur)
        ? `原计划 ${cur.start} 到 ${cur.end} 返程，实际位置以本人为准。已到家可用 feast_life_play 记下到家，nowLocation 填「家」。`
        : `原安排 ${cur.start}–${cur.end}：${cur.activity}${placeOf(cur)}（仅计划）。`);
    }
    const upcoming = Math.max(0, Math.min(6, Number(cfg.lifeUpcoming) || 3));
    const next = today.items.slice(i + 1, i + 1 + upcoming);
    if (next.length) lines.push(`她待会儿想做：${next.map((it) => `${it.start} ${it.activity}${placeOf(it)}`).join('；')}`);
  }
  if (moment) lines.push(`正在：${moment.activity}${moment.fromDate ? `（接续 ${moment.fromDate}）` : ''}。`);
  const facts = (actual ?? []).filter(entry => entry.at <= nowMs && zonedNow(tz, entry.at).date === z.date
    && !(entry.phase === 'started' && entry.at === moment?.at)).slice(-3);
  if (facts.length) lines.push(`今天已记录：${facts.map(entry => {
    const prefix = entry.kind === 'meal' ? (entry.bite ? '尝了' : '吃了') : phaseLabel(entry);
    const note = entry.kind === 'activity' && entry.note && !entry.piece ? `（${entry.note.slice(0, 64)}）` : '';
    return `${entry.hm} ${prefix}${entry.text}${note}`;
  }).join('；')}`);
  if (!moment && facts.length) lines.push('记录只说明当时发生的事。此后在哪、在做什么须另有依据，别从计划或困意推断。');
  // 这里**不再附 voiceText / priorityLine / TOOL_LINE**：那三段都已经在系统前缀的
  // {{feast_life_block}} 里了，工具回执再贴一遍纯属重复——实测这一下把回执从 508
  // token 降到约 110。她只要能看到这个回执，就一定能看到那段前缀（日期/日程都靠它），
  // 所以不存在「回执有了、前缀没有」的情况。
  return safe(lines.join('\n'));
}

/** 时段切换时搭车推的一句，不重复整段提示词。 */
export function momentLine({ today, cfg = {}, tz = 'Asia/Shanghai', nowMs = Date.now(), actual, todayMeals, todayReactions, threads, rhythm = lifeRhythm({ today, tz, nowMs, actual, todayMeals, todayReactions, threads }) } = {}) {
  if (!today || !Array.isArray(today.items) || !today.items.length) return '';
  const z = zonedNow(tz, nowMs);
  const i = findItem(today, z.minute);
  const cur = today.items[i];
  if (!cur || isSleep(cur)) return '';
  const t = timeLabel(cfg.lifePrecision ?? 'halfhour', z.minute);
  const upcoming = Math.max(0, Math.min(3, Number(cfg.lifeUpcoming) || 3));
  const next = today.items.slice(i + 1, i + 1 + upcoming).map((it) => it.activity).join('、');
  const doing = isReturnTrip(cur) ? '原计划这会儿返程，实际位置以你知道的为准'
    : `原安排是${cur.activity}${placeOf(cur)}，实际以行动为准`;
  const head = `【鱼的每一天 · 她的一天】${t ? `${t}，` : ''}${doing}`;
  const tail = next ? `；接下来的安排是${next}` : '';
  return safe(`${head}${tail}。作息参考：精力${rhythm.energy}。${rhythm.vibe}（不用回这条。）`);
}

/** 时段标识：跨段就变，用来避免同一段里反复推事件。 */
export function segmentKey({ today, tz = 'Asia/Shanghai', nowMs = Date.now() } = {}) {
  const z = zonedNow(tz, nowMs);
  if (!today || !Array.isArray(today.items) || !today.items.length) return `${z.date}|none`;
  const i = findItem(today, z.minute);
  const current = today.items[i];
  return `${z.date}|${i}|${current?.start ?? ''}|${current?.activity ?? ''}|${current?.scene || current?.location || ''}`;
}

/** 全天时间线：feast_life_view 的回执文本。 */
export function dayText(day, { terse = false } = {}) {
  if (!day) return '这一天还没有日程。';
  if (!day.items?.length) return `${dateLabel(day.date)}：她还没想好这一天怎么过。`;
  const lines = [`${dateLabel(day.date)} · ${day.dayType?.name || ''}${day.title ? ` · ${day.title}` : ''}${day.mood ? `（${terse ? day.mood : `心情：${day.mood}`}）` : ''}`];
  for (const it of day.items) {
    if (terse) {
      lines.push(`- ${it.start}–${it.end} ${it.activity}${placeOf(it)}`);
      continue;
    }
    const tags = [
      it.situation ? `情境：${it.situation}` : '',
      it.outfit ? `穿着：${it.outfit}` : '',
      it.props?.length ? `物品：${it.props.join('、')}` : '',
      it.with?.length ? `和：${it.with.join('、')}` : '',
    ].filter(Boolean);
    lines.push(`- ${it.start}–${it.end} ${it.activity}${placeOf(it)}${it.detail ? `：${it.detail}` : ''}${tags.length ? ` [${tags.join('；')}]` : ''}`);
  }
  if (day.changes?.length) {
    lines.push(`${terse ? '改过' : '临时改过'} ${day.changes.length} 次${terse ? '' : '主意'}：${day.changes.slice(-3).map((c) => c.note).join('；')}`);
  }
  if (!terse) {
    lines.push('（这是她自己记着的打算。跟人说起时用自己的话挑着说，别提「日程」「计划」，也别报时间段。）');
  }
  return safe(lines.join('\n'));
}
