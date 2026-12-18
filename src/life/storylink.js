/** Optional host-conversation guidance only. No foreign tool calls or business-file reads. */
import { placeLinks } from './places.js';
import { funMenuLine } from './funlink.js';

export function storyLinkOn(cfg = {}) {
  return placeLinks(cfg).story;
}

// Kept in event bodies, never the persistent environment prompt. No catalog is loaded here.
const TOOL_HINT = '仅在当前会话实际提供相应 fun_story_* 工具且获准使用时按需调用；enabled 与版本号不代表工具可用。工具缺失或查询失败时改用普通生活邀请，不推断成功。';
const SOURCE_HINT = '地点与故事选用从0开始的肥鱼大冒险，不改写用户配置。';
const QUERY_HINT = '按需用 fun_story_places / fun_story_candidates 查无剧透地点与候选，详情用 fun_story_detail，候选文案用 fun_story_schedule；查询不等于开局或排程，不在启动或每轮加载整库。';
const LAUNCH_HINT = '计划和自由时间只是邀请，不代表出发或游玩。用户明确确认后才用 fun_story_start / fun_story_act 开始或推进，不替用户编选择；缺工具时由用户在「出游」面板确认开始。';
const RECORD_HINT = '用 fun_story_current / fun_story_recap 按需核对目标行程 id/runId 与实际进度，不以最近行程冒充本局，不编完成或未来剧情。故事进度与收尾须由用户明确确认；用户明确同意记账后，才用 feast_life_play(activity,note,sourceRef) 记实际经历，sourceRef 传行程 id/runId 防止当日重复记账。保存成功才说已记录。';

export const STORY_RECORD_TAIL = '若决定马上出门，先用 feast_life_start 传 destination 改当段，不记账。其他生活活动做过了可以照常记；故事须由主人另行明确选择记录，才用 feast_life_play 记对应行程的实际经历。这条邀请不是记账授权。';

export function storyPlanHint() {
  return [
    '【可选故事协作 · 写计划】',
    SOURCE_HINT, TOOL_HINT, QUERY_HINT,
    '只用 feast_life_plan 写打算，不移动位置或记录经历；自由时间只是邀请，不代表出发或游玩。正式开局、故事进度与收尾须用户明确确认；用户明确同意记账后，才用 feast_life_play 记实际经历，sourceRef 传行程 id/runId 防重。',
  ].join('\n');
}

export function storyFreeHint() {
  return [
    '【可选故事协作 · 自由时间】', SOURCE_HINT, TOOL_HINT,
    QUERY_HINT, LAUNCH_HINT, RECORD_HINT,
  ].join('\n');
}

export function linkedMenu(menu, cfg = {}) {
  const base = typeof menu === 'string' ? menu : '';
  if (!storyLinkOn(cfg)) return base;
  const hint = storyFreeHint();
  return [base, funMenuLine(base, cfg), base.includes(hint) ? '' : hint].filter(Boolean).join('\n');
}
