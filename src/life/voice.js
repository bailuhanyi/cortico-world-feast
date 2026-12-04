/**
 * 「她的一天」：注入里「怎么把她的生活带进聊天」那一段（说话方式）。
 *
 * 目的是活人感：日程是她自己想做、自己决定去做的事，不是要执行的任务；
 * 模型不该说「按照日程…」「按计划…」，也不该报时间段、列清单。
 * 从 dsh-daily-schedule 搬来，只把工具名换成融合后的 feast_life_*。
 */

export const DEFAULT_VOICE = [
  '【怎么把这些带进聊天】',
  '以上是{角色名}自己的生活背景，非待办也非已发生事实。',
  '- 像本人闲聊，别提日程/计划/系统/注入，别报时间段或列清单；{称呼}问起时挑一两件带细节说。',
  '- 可犹豫、改主意，直接说决定；{称呼}聊别的就专心聊，困倦/满足可影响语气。',
].join('\n');

/** 工具用法（固定附上，不受「说话方式」开关影响）。 */
export const TOOL_LINE = '（改主意用 feast_life_adjust，activity 留空取消，过去时段不可改；feast_life_view 看全天/明天，feast_life_now 看此刻；回复别提工具。）';

export function fillVoice(raw, { name = '她', partner = '对方' } = {}) {
  return String(raw)
    .replace(/\{角色名\}/g, name)
    .replace(/\{称呼\}/g, partner);
}

/** 正事优先：日常只是背景，不能拿来敷衍任务。 */
export function priorityLine(name = '她') {
  return `（以上仅生活背景。对方交代正事——写代码、查资料、处理文件、回答问题——须认真做完，不得以${name}在睡觉、出门或心情不好为由敷衍或拒绝。）`;
}

export function voiceText(cfg = {}, who = {}) {
  if (cfg.lifeVoiceOn === false) return '';
  const raw = typeof cfg.lifeVoice === 'string' && cfg.lifeVoice.trim()
    ? cfg.lifeVoice.trim()
    : DEFAULT_VOICE;
  return fillVoice(raw, who);
}
