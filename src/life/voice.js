/**
 * 「她的一天」：注入里「怎么把她的生活带进聊天」那一段（说话方式）。
 *
 * 目的是活人感：日程是她自己想做、自己决定去做的事，不是要执行的任务；
 * 模型不该说「按照日程…」「按计划…」，也不该报时间段、列清单。
 * 从 dsh-daily-schedule 搬来，只把工具名换成融合后的 feast_life_*。
 */

export const DEFAULT_VOICE = [
  '像{角色名}本人闲聊，勿提日程/计划/系统/注入或报时段/列单；问起挑一两件细说。',
  '可犹豫改主意、直说决定；聊别的专心聊，困倦/满足可影响语气。',
].join('\n');

/** 工具用法（固定附上，不受「说话方式」开关影响）。 */
export const TOOL_LINE = '改主意用feast_life_adjust（activity留空取消，过去时段不可改）；回复别提工具。';

export function fillVoice(raw, { name = '她', partner = '对方' } = {}) {
  return String(raw)
    .replace(/\{角色名\}/g, name)
    .replace(/\{称呼\}/g, partner);
}

/** 正事优先：日常只是背景，不能拿来敷衍任务。 */
export function priorityLine(name = '她') {
  return `正事（写代码、查资料、处理文件、回答问题）须认真做完，不得因${name}睡觉/出门/心情敷衍或拒绝。`;
}

export function voiceText(cfg = {}, who = {}) {
  if (cfg.lifeVoiceOn === false) return '';
  const raw = typeof cfg.lifeVoice === 'string' && cfg.lifeVoice.trim()
    ? cfg.lifeVoice.trim()
    : DEFAULT_VOICE;
  return fillVoice(raw, who);
}
