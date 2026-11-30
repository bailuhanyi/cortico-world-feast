/**
 * 鱼的每一天 World。
 *
 * 做的是"让她真的吃到东西"这件事：
 *
 *   · 库里 824 道菜（28 个菜系组，含特别餐食 25 道），每道带九维口味分值 + 香气/口感/余韵 + 实吃描写；
 *     cuisine 只说地域/传统，形态一律看 category；
 *     唯一允许的非地域组是 `staples`（特别餐食）= 白米饭 + 四家连锁各 6 道，上限 25，有守门测试钉死；
 *   · feast_eat 不是把档案贴出来，而是叠一层"这一口"（温度、状态、配的那口），
 *     同一道菜连着吃三次说的不一样；
 *   · 主人可以从 WebUI 面板点一道菜"端给她"，那是一条约她来吃的 internal 事件；
 *   · 到点（默认 11:30 / 18:00）用 internal 事件叫她吃饭，催一次就放掉，不刷屏；
 *   · 吃过什么、对什么反应、口味画像，攒在 state.json 里，跨天不清。
 *
 * 状态是纯 JSON，落在 <dataDir>/feast/state.json。
 */
import { readFileSync, readdirSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { readStoredJson, writeStoredJson, inspectStoredJson, restoreStoredJson } from './storage.js';
import { readThreads, writeThreads, addThread, updateThread, threadHint } from './life/threads.js';
import { actualForDate } from './life/actual.js';
import { readCalendarMonth, isValidCalendarMonth } from './life/calendar.js';
import { LIFE_PRESETS, lifePresetPreview, assertLifePresetRevision } from './life/presets.js';
import { fileURLToPath } from 'node:url';

import { resolvePlaceSource, placeLinks } from './life/places.js';
import {
  DEFAULTS, EVENT_FEED, EVENT_LIFE_FREE, EVENT_LIFE_MOMENT, EVENT_LIFE_PLAN, EVENT_MEAL, EVENT_TABLE,
  EVENT_TOGETHER, ID, configGroups, panelText, text,
} from './config.js';
import {
  addDays, applyChange, classifyItem, cleanDay, cleanMealSlots, clearDays, clearPlays, dateLabel, dayTypesFor,
  dayText, doingsFor, envBlock, findItem, freeEventText, photoHintLine, isAsleepActivity, isDateKey, isWorkDayType,
  LIFE_KEEP_DAYS, lifeDir, listDays, MAX_OWN_MEAL_SLOTS, markFreeNudged, markFreeSkipped,
  momentLine, newPlay, nextFreeSlotText, normalizePlan, nowText, parseClock, parseDoings, parseSlots, pendingDay,
  pickDayType, planEventText, planFreeTick, playDoneText, readDay, readFunEnabled, readMapEnabled, readPlay,
  removeWorkEvents, isWorkEvent, workScheduleKey, categoryOf, validCategory, ACTIVITY_CATEGORIES, clock,
  recentSummary, recordPlay, segmentKey, skipFreeToday, templateDay, linkedMenu, storyLinkOn, STORY_RECORD_TAIL, writeDay, writePlay,
  zonedNow,
} from './life/index.js';
import {
  autoOutfit, clearWardrobeCache, emptyWardrobe, enrichItems, loadWardrobe,
  wardrobeHintLine, wardrobeText,
} from './life/wardrobe.js';
import { briefLine, filterDishes, filterMenuDishes, recommendMenuDishes, findDish, findDishExact, loadDishes, pickFew, pickOne, tasteProfile, topTasteTags } from './dishes.js';
import {
  MAX_TABLE, PRESETS, adhocCombo, comboIdFrom, comboProblem, comboSize, findCombo, findPreset,
  normalizeCombo, resolveCombo, tableLine, tableTaste,
} from './combos.js';
import { renderBite, renderProfile } from './eat.js';
import {
  EMPTY_WEATHER, fetchWeather, weatherDishFilter, weatherFreeHint, weatherLine,
  weatherPickHint, weatherShort,
} from './weather.js';
import {
  dayIn, eatenMarkOf, eatenSince, eatenTodayText, eatCount, effectiveMealSlots, hmIn, lastEaten, markNudged,
  newState, nextMealText, normalizeState, planTick, recentEaten, recordEat, recordReaction, rollover,
  servedRemaining, servedStillFresh, setServed, skipToday, statusLine,
} from './state.js';
import {
  addBack, addBite, answerBack, biteCount, clearInvite, clearTableEmpty, dropStaleInvite, finishTogether,
  markTableEmpty,
  inviteLeftMin, isTogether, lastOwnerAte, makeInvite, pendingBack, setOwnerAte, startTogether,
  togetherView, togetherWhy,
} from './together.js';

const ENV_PROMPT = fileURLToPath(new URL('./ENV_PROMPT.md', import.meta.url));
const msg = (err) => (err instanceof Error ? err.message : String(err));

const ACTIONS = ['like', 'ok', 'dislike'];

/** 「重新想想」同一份明天的冷却窗口：连点不该连推（她还没回，催第二遍没意义）。 */
const REWRITE_COOLDOWN_MS = 10 * 60_000;

/** 端来的菜还剩多久（四舍五入到分钟；不到一分钟就说不到一分钟）。 */
function shelfLifeText(remainMs) {
  const min = Math.round(remainMs / 60_000);
  return min >= 1 ? `还剩约 ${min} 分钟` : '只剩不到一分钟';
}

function clampInt(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** 工具声明（不含 handler）；describe 与 tools() 共用。 */
export const FEAST_TOOL_DECLS = [
  {
    name: 'feast_menu',
    tags: ['read', 'snapshot'],
    description: '看菜单：按菜系、类别、标签或名字/产地/食材筛选；不带条件随机给几道。',
    parameters: {
      type: 'object',
      properties: {
        cuisine: { type: 'string', description: '地域/传统菜系，如川菜、日料；菜品形态用category。' },
        category: { type: 'string', description: '类别，例如 热菜 / 汤羹 / 甜品 / 饮品。' },
        keyword: { type: 'string', description: '标签，例如 下饭 / 解腻 / 滚烫 / 夏天。' },
        query: { type: 'string', description: '自由搜：菜名、产地、食材都行，例如 花椒 / 潮汕 / 芝士。' },
        quick: { type: 'string', enum: ['all', 'liked', 'untried', 'recent'], description: '快捷看全部/明确喜欢/未尝过/近7天吃过。' },
        recommend: { type: 'boolean', description: '换口味：在筛选内推荐最多3道，避开明确讨厌，降低近期重复。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_eat',
    tags: ['write'],
    description: '吃一道并记账。dish 留空先吃桌上未吃的下一道，没有才随机；多道先 feast_combo。回执给关键味道，完整档案查 feast_taste。',
    parameters: {
      type: 'object',
      properties: {
        dish: { type: 'string', description: '要吃哪一道：菜名或 id 都行。留空就见下面两个筛选。' },
        cuisine: { type: 'string', description: '不想点名：限定菜系随机挑一道，例如 川菜。' },
        keyword: { type: 'string', description: '不想点名：限定标签随机挑一道，例如 解腻。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_taste',
    tags: ['read'],
    description: '查一道菜的完整档案与实吃描写，只看不记吃过；真吃用 feast_eat。',
    parameters: {
      type: 'object',
      properties: {
        dish: { type: 'string', description: '查哪一道：菜名或 id。' },
      },
      required: ['dish'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_history',
    tags: ['read', 'snapshot'],
    description: '查饮食记录、吃过的口味均值与明确喜欢的偏好；吃过不代表喜欢。',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'feast_reaction',
    tags: ['write'],
    description: '记录真实口味反应；dish 留空评刚吃的菜，note 写具体感受。最新意见覆盖旧偏好。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'like / ok / dislike。', enum: ACTIONS },
        note: { type: 'string', description: '一句具体的反应，例如「麻得正好」「太甜了，两口就够」。' },
        dish: { type: 'string', description: '评哪一道；留空就是刚吃过的那道。' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_skip',
    tags: ['write'],
    description: '跳过今天剩余饭点提醒；主人端菜仍通知，想吃仍可吃。',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: '为什么不想吃，可选。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_combos',
    tags: ['read', 'snapshot'],
    description: '看内置和主人保存的套餐；默认现配具体菜名，resolve=false 只列套餐。',
    parameters: {
      type: 'object',
      properties: {
        resolve: { type: 'boolean', description: '要不要把每套现配成具体菜名（默认 true；只看名字时可以关掉，省得一屏全是菜名）。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_combo',
    tags: ['write'],
    description: '自选一餐：combo 选套餐、dishes 点名多道，或 size/cuisine 现配，三选一。摆桌不算吃过，再 feast_eat 逐道吃。',
    parameters: {
      type: 'object',
      properties: {
        combo: { type: 'string', description: '哪一套：套餐名或 id。留空 = 现配一桌。' },
        dishes: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 12, description: '自己搭配：1–12 道准确菜名或 id，例如 ["麻婆豆腐","宫保鸡丁"]。与 combo、size、cuisine 不同时填写；不自动保存成套餐。' },
        size: { type: 'integer', description: '留空且没给 combo 时，现配几道（1–12，默认按配置）。', minimum: 1, maximum: 12 },
        cuisine: { type: 'string', description: '想"一桌同一个菜系"时填，例如 川菜 / 日料。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_together',
    tags: ['write'],
    description: '一起吃：invite 挂邀请并自己在聊天里开口；feed 分主人一口；end 散桌。自己吃仍用 feast_eat，分出去不记自己吃过。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'invite / feed / end。', enum: ['invite', 'feed', 'end'] },
        dish: { type: 'string', description: 'action=feed 时要分他的那道：菜名或 id。' },
        note: { type: 'string', description: '一句话，可选；invite 时是"想一起吃什么"的由头，end 时是为什么先收了。' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_now',
    tags: ['read', 'snapshot'],
    description: '查此刻安排、接下来的打算和早些时候的安排；计划不代表实际完成。',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'feast_life_view',
    tags: ['read'],
    description: '查今天、明天或指定日期的全天计划；不是完成记录。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'today / tomorrow / YYYY-MM-DD；留空 = 今天。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_plan',
    tags: ['write'],
    description: '交回一天的打算：items 覆盖00:00–24:00，连续不重叠，每段写具体活动。可参考邀请的例子，也可另想；不是任务，记好无需复述。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD；留空 = 明天。' },
        dayType: { type: 'string', description: '日型的 id 或名字，例如 restday / 休息日；留空按事件里给的那个。' },
        work: { type: 'boolean', description: '这天要不要上班；可选。写 false 会把日程里的工作事件改成自由安排。' },
        mealSlots: {
          type: 'array',
          description: '这天想几点吃，HH:MM，1–4 档，例如 ["12:10","19:00"]；可选，不写就用默认档位。',
          maxItems: 4,
          items: { type: 'string' },
        },
        title: { type: 'string', description: '给这一天起一句话，可选。' },
        mood: { type: 'string', description: '这一天的心情，可选。' },
        items: {
          type: 'array',
          description: '从 00:00 到 24:00 连续的几段，每段 { start, end, activity, location, detail }。',
          minItems: 2,
          items: {
            type: 'object',
            properties: {
              start: { type: 'string', description: 'HH:MM，例如 09:30。' },
              end: { type: 'string', description: 'HH:MM；最后一段写 24:00。' },
              activity: { type: 'string', description: '这会儿在做什么，一句短的。' },
              category: { type: 'string', enum: ACTIVITY_CATEGORIES, description: '可选分类：sleep睡眠/work工作/commute通勤/meal用餐/personal个人安排；不填自动判断，个人活动也可能忙碌。' },
              location: { type: 'string', description: '在哪儿，可选。' },
              detail: { type: 'string', description: '一个小细节，可选。' },
              scene: { type: 'string', maxLength: 40, description: '场景，40 字以内的文本，可选。' },
              outfit: { type: 'string', description: '穿着，纯文本，可选。' },
              props: { type: 'array', description: '手边的东西，可选。', items: { type: 'string' } },
              with: { type: 'array', description: '和谁在一起，可选。', items: { type: 'string' } },
            },
            required: ['start', 'end', 'activity'],
          },
        },
      },
      required: ['items'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_adjust',
    tags: ['write'],
    description: '用新活动覆盖指定时段；activity 留空取消。默认不能改今天已过去的时段。修改计划不代表做过，改完直接说决定。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD；留空 = 今天。' },
        start: { type: 'string', description: '从几点开始，HH:MM。' },
        end: { type: 'string', description: '到几点结束，HH:MM，要晚于 start。' },
        activity: { type: 'string', description: '改成做什么。留空 = 不做了（取消这一段），不是必填。' },
        category: { type: 'string', enum: ['', ...ACTIVITY_CATEGORIES], description: '可选分类；空字符串清除分类并自动判断。分类只用于活动分组，不保证空闲。' },
        fillRequest: { type: 'string', description: '仅回应补充空闲安排邀请时，原样带回邀请中的请求编号；只允许修改邀请列出的时段。' },
        location: { type: 'string', description: '在哪儿，可选。' },
        detail: { type: 'string', description: '一个小细节，可选。' },
        scene: { type: 'string', maxLength: 40, description: '场景，40 字以内的文本，可选。' },
      },
      required: ['start', 'end'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_play',
    tags: ['write'],
    description: '记录刚做的事和细节，任何活动都能记，不限提醒的例子；记录可选，不影响继续活动。',
    parameters: {
      type: 'object',
      properties: {
        activity: { type: 'string', description: '你做了什么，例如「出去走走」「看了会儿视频」「在窗边发呆」。' },
        note: { type: 'string', description: '一句细节，例如「在楼下看见一只三花猫」。' },
      },
      required: ['activity'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_thread',
    tags: ['write'],
    description: '跨天小事：list 默认看进行中摘要，add 明确留下打算，done/drop 按id完成/放下；不自动从日程推断完成，不催促。',
    parameters: {
      type: 'object', properties: {
        action: { type: 'string', enum: ['list', 'add', 'done', 'drop'], description: '查看进行中的小事、留下、明确完成或放下；list 默认不含历史。' },
         history: { type: 'boolean', description: 'action=list 时为 true 才包含已完成/放下的历史。' },
        text: { type: 'string', maxLength: 120, description: 'action=add 时要留下的明确打算，最多120字。' },
        id: { type: 'string', description: 'done/drop 时填 list 返回的 id。' },
      }, required: ['action'], additionalProperties: false,
    },
  },
  {
    name: 'feast_life_skip',
    tags: ['write'],
    description: '跳过今天剩余自由时间提醒；仍可主动活动。',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: '为什么不想玩，可选，写给自己看。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_start',
    tags: ['write'],
    description: '主动开始活动，获取例子和记账方法；不等提醒，跳过后也能用。忙碌或睡觉时照实说明。',
    parameters: {
      type: 'object',
      properties: {
        mood: { type: 'string', description: '这会儿大概想干嘛，可选，一句话。只是帮你开口，不必照着做。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_day',
    tags: ['write'],
    description: '定今天怎么过：上不上班、几点吃饭。不上班会移除日程中的工作事件并替换成自由安排，其余安排保留；不写日期就是今天。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'today / tomorrow / YYYY-MM-DD；留空 = 今天。' },
        work: { type: 'boolean', description: '今天上不上班。写 false 会把日程里的工作事件改成自由安排，保留其他安排。' },
        mealSlots: {
          type: 'array',
          description: '今天几点吃，HH:MM，1–4 档，例如 ["12:10","19:00"]。只写今天想改的那几档；留空数组 = 不自己定，用默认档位。',
          maxItems: 4,
          items: { type: 'string' },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_style', tags: ['read', 'write'],
    description: '生活提醒预设：list查询，preview查看差异；仅按用户明确要求apply并带回预览revision。保留工作规则与日程。',
    parameters: { type: 'object', properties: {
      action: { type: 'string', enum: ['list', 'preview', 'apply'] },
      preset: { type: 'string', enum: ['quiet', 'daily', 'lively'], description: '安静/日常/多一点互动。' },
      revision: { type: 'string', description: 'apply时填最近preview返回的revision。' },
    }, required: ['action'], additionalProperties: false },
  },
];

export class FeastWorld {
  #host = null;
  #state = null;
  #stateLoaded = false;
  #lib = null;
  #started = false;
  #timer = null;
  #queue = Promise.resolve();
  #now;
  #setInterval;
  #clearInterval;
  #setTimeout;
  #random;
  /** 主人攒的桌（懒加载，见 #loadCombos）。 */
  #combos = null;
  /** 「她的一天」的内存快照：envPromptVars() 是同步的，不能去读盘。 */
  #lifeToday = null;
  #lifeTomorrow = null;
  /** 上次看到的时段（启动首拍只记不推，免得开机补一条旧消息）。 */
  #lifeSegment = null;
  /** 今天的自由时间记录（叫醒过哪几档、记了几笔）。懒加载，见 #freePlay。 */
  #play = null;
  #freePendingSave = null;
  /** 生图素材库快照：envPromptVars() 是同步的，不能 await，读这里。tick 里刷新（见 #lifeEnsure）。 */
  #wardrobe = emptyWardrobe();
  /** 真实天气快照：同样同步读、tick 里异步刷新。envPromptVars() 绝不能联网。
   *  取不到就一直是 EMPTY_WEATHER —— 「宁可不说天气，也绝不编一个」。 */
  #weather = EMPTY_WEATHER;
  /** 娱乐时间（cortico-world-fun）装没装并启用：叫醒事件拼例子时同步读，
   *  所以和素材库、天气一样在 tick 里刷新成快照。没装/读不到一律 false。 */
  #funInstalled = false;
  /** 小地图（cortico-world-map）装没装并启用：同样在 tick 里刷新成快照。
   *  和 #funInstalled 各存各的——两行例子互不牵连，一个没装不影响另一个。 */
  #mapInstalled = false;
  /** 上次真正去取天气的时刻（ms）：按 weatherRefreshMin 节流，别把接口当心跳打。 */
  #weatherAt = 0;
  /** 上次「重新想想」推给她的时间（按 date）：连点不该连推，免得刷屏。 */
  #lifeRewriteAt = {};
  /** 宿主的 persist：深合并进 worlds.feast 并落盘（dry-mount 时没有）。 */
  #persist = null;
  /** 天气联网实现注入（仅测试用；生产走 weather.js 的全局 fetch）。 */
  #weatherFetch = null;
  /** 宿主传入的配置段，可能已合并默认值。 */
  #inputCfg = null;
  /** 宿主部署目录：可选联动配置的权威来源，不交给前端或其他 World。 */
  #botDir;
  #promptOverrideHint = '';
  /** UI 只读上下文隔离标识：只返回 hash，不把 dataDir 暴露给前端。 */
  #uiScope;
  /** 月历摘要按月缓存 30 秒；写入相关日期时精准失效。 */
  #calendarCache = new Map();

  constructor(opts = {}) {
    this.id = ID;
    // 配置段可能是手写的、只补了半截：和默认值合并一层，缺的键按默认值走，
    // 不让一个漏写的 mealReminder 悄悄把饭点关掉。
    this.#inputCfg = opts.cfg ?? {};
    this.cfg = { ...DEFAULTS, ...this.#inputCfg };
    this.cfg.lifePlaceSource = resolvePlaceSource(this.cfg);
    this.dataDir = opts.dataDir ?? process.cwd();
    this.#botDir = opts.botDir;
    this.#uiScope = createHash('sha256').update(`${resolve(this.dataDir)}\u0000${this.id}`).digest('hex');
    this.language = 'zh';
    this.timezone = opts.timezone || 'Asia/Shanghai';
    this.#now = typeof opts.now === 'function' ? opts.now : () => Date.now();
    this.#random = typeof opts.random === 'function' ? opts.random : Math.random;
    this.#setInterval = opts.timers?.setInterval ?? ((fn, ms) => setInterval(fn, ms));
    this.#clearInterval = opts.timers?.clearInterval ?? ((t) => clearInterval(t));
    this.#setTimeout = opts.timers?.setTimeout ?? ((fn, ms) => setTimeout(fn, ms));
    this.#persist = typeof opts.persist === 'function' ? opts.persist : null;
    // 测试注入：让天气联网可替换（生产不传，用全局 fetch）。和 random/timers 同构。
    this.#weatherFetch = typeof opts.weatherFetch === 'function' ? opts.weatherFetch : null;
  }

  /**
   * 对宿主传入的稀疏配置补充默认值，不覆盖已有值。
   * lifePlaceSource 的 null 是旧配置迁移哨兵：将解析后的单选值写回，避免升级后每次启动都重复推导。
   */
  async #ensureConfigSection() {
    if (!this.#persist) return;
    try {
      const input = this.#inputCfg ?? {};
      const patch = {};
      for (const [key, value] of Object.entries(DEFAULTS)) {
        // enabled 归宿主管（部署决定），不在这里写。
        if (key === 'enabled') continue;
        if (key === 'lifePlaceSource' && input[key] == null) patch[key] = this.cfg[key];
        else if (!(key in input)) patch[key] = value;
      }
      const keys = Object.keys(patch);
      if (!keys.length) return;
      const result = await this.#persist(patch);
      if (result === false || result?.ok === false) throw new Error(result?.message || '配置保存被拒绝');
      // 活对象同步一次：persist 会深合并进同一份 cfg，这里只是保险。
      Object.assign(this.cfg, patch);
      Object.assign(input, patch);
      this.#host?.log?.info?.('鱼的每一天：配置段补齐了缺失的键', { keys });
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：配置默认值未写入（运行时仍使用默认值）', { err: msg(err) });
    }
  }

  // -------------------------------------------------------------------------
  // 配置（热改：每次用时现读）
  // -------------------------------------------------------------------------

  #cfgNumber(key, min, max) {
    return clampInt(this.cfg?.[key], min, max, Number(DEFAULTS[key]));
  }

  #cfgBool(key) {
    const v = this.cfg?.[key];
    return v === undefined || v === null ? Boolean(DEFAULTS[key]) : Boolean(v);
  }

  #menuSize() {
    return this.#cfgNumber('menuSize', 1, 12);
  }

  #askReaction() {
    return this.#cfgBool('askReaction');
  }

  /** 只改变自选饭菜的生活设定，实际来源仍用 self / owner 区分。回执现读配置，支持热改。 */
  #mealOriginHint() {
    return this.#cfgBool('selfCooked')
      ? '饭菜来源：你自己选的一道菜、套餐或搭配的几道菜，都视为你亲手做的，可以自然地说自己做了什么。主人端来的菜、主人喂你的一口仍是主人投喂，不能说成自己做的。'
      : '饭菜来源：自己选菜只表示自己选来吃，不指定是谁做的，不要仅凭自选就说成自己亲手做的。主人端来的菜、主人喂你的一口仍是主人投喂。';
  }

  #avoidRepeat() {
    return this.#cfgBool('avoidRepeat');
  }

  /** 这一口合不合口味：按 dislikeChance 掷一次。 */
  #rollMiss() {
    const pct = this.#cfgNumber('dislikeChance', 0, 100);
    if (pct <= 0) return false;
    return this.#random() * 100 < pct;
  }

  #tickMs() {
    return this.#cfgNumber('tickSec', 10, 600) * 1000;
  }

  stateFile() {
    return join(this.dataDir, 'feast', 'state.json');
  }

  /**
   * 自定义套餐单独一个文件，**不进 state.json**。
   *
   * 因为它是主人写的内容，不是"她吃过什么"的记录：面板上点「清空吃过的记录」
   * 不该顺手把主人攒的桌一起删掉。
   */
  combosFile() {
    return join(this.dataDir, 'feast', 'combos.json');
  }

  /** 她的一天：每天一个文件，和吃过的记录分开清。 */
  lifeDirectory() {
    return lifeDir(this.dataDir);
  }

  #lifeMaxItems() {
    return clampInt(this.cfg?.lifeMaxItems, 8, 40, Number(DEFAULTS.lifeMaxItems));
  }

  #lifeDayType() {
    return typeof this.cfg?.lifeDayType === 'string' ? this.cfg.lifeDayType.trim() : '';
  }

  #workPolicyFile() {
    return join(this.dataDir, 'feast', 'work-policy.json');
  }

  async #workSchedulingEnabled() {
    const policy = await readStoredJson(this.#workPolicyFile());
    if (policy === null) return true;
    if (typeof policy.enabled !== 'boolean') throw new Error('工作排程设置损坏。');
    return policy.enabled;
  }

  async #workBlocked(date, now) {
    return date >= dayIn(this.timezone, now) && !(await this.#workSchedulingEnabled());
  }

  #isScheduledWork(item) {
    return isWorkEvent(item) || isWorkEvent({ ...item, category: undefined });
  }

  #workBlockedResult() {
    return { text: '主人已关闭工作排程。请从日程中去掉上班、加班和工作通勤，再提交。', failed: true };
  }

  #lifeDayTypes() {
    return dayTypesFor(this.cfg?.lifeWorkStyle === 'wfh' ? 'wfh' : 'commute');
  }

  #pickLifeDayType(date, noWork) {
    const types = this.#lifeDayTypes();
    const forced = this.#lifeDayType();
    const type = pickDayType(types, date, forced, this.#random, noWork ? false : null);
    return noWork && isWorkDayType(type)
      ? pickDayType(types, date, '', this.#random, false)
      : type;
  }

  #lifeOn() {
    return this.cfg?.lifeEnabled !== false;
  }

  /**
   * 今天真正生效的饭点档位（给 planTick / nextMealText / 面板共用）。
   *
   * 0.10.0：她可以在日程里定这一天的饭点，`mealSlotsByHer` 开着时优先采用；
   * 关掉、或者她那一天没定，就退回配置里的 mealSlots（交给 state.js 自己 parse）。
   */
  #ownMealSlots() {
    if (this.cfg?.mealSlotsByHer === false) return null;
    const slots = this.#lifeToday?.mealSlots;
    return Array.isArray(slots) && slots.length ? slots : null;
  }

  /** 生图联动总开关。lifeWardrobeOn 关掉=不扫库、不列、不补、不注入。 */
  #wardrobeOn() {
    return this.#lifeOn() && this.cfg?.lifeWardrobeOn !== false;
  }

  #wardrobeAutoOutfit() {
    return this.cfg?.lifeWardrobeAutoOutfit !== false;
  }

  /**
   * 刷新素材库快照（tick 里调，每拍一次；缓存命中时只 stat 不重扫）。
   * 开关关着、或库读不到，都让 #wardrobe 停在空库——envBlock / planEventText 判 empty 就跳过。
   *
   * 库目录由 loadWardrobe 内部解析（优先级：lifeWardrobeDir > imggen 的 libraryRoot > 默认），
   * 这里只传 dataDir 和手动覆盖。
   */
  async #refreshWardrobe() {
    if (!this.#wardrobeOn()) { this.#wardrobe = emptyWardrobe(); return; }
    try {
      this.#wardrobe = await loadWardrobe(this.dataDir, { cfgDir: this.cfg?.lifeWardrobeDir, botDir: this.#botDir });
    } catch {
      this.#wardrobe = emptyWardrobe();
    }
  }

  /** 天气总开关：默认关；没填城市也等于关（不联网、不提天气）。 */
  #weatherOn() {
    return this.cfg?.weatherEnabled === true
      && typeof this.cfg?.weatherCity === 'string'
      && this.cfg.weatherCity.trim().length > 0;
  }

  /** 娱乐时间联动总开关。关掉=不管装没装都不往「例子」里加那一行。 */
  #funLinkOn() {
    const links = placeLinks(this.cfg);
    return this.#freeOn() && (links.story || links.fun);
  }

  /** 小地图联动总开关。关掉=不管装没装都不往「例子」里加那一行。 */
  #mapLinkOn() {
    return this.#freeOn() && placeLinks(this.cfg).map;
  }

  /**
   * 刷新「娱乐时间装没装并启用」的快照（tick 里调）。
   *
   * 为什么要快照：`freeEventText()` 是**同步**拼的（和 envPromptVars 同理），
   * 没法在里面 await 读 config；而叫醒那一拍本来是异步的，顺手刷一次就够了。
   *
   * 读不到、没这个段、`enabled` 不是 true——一律 false，那一行整段不出现。
   * 绝不抛错：联动没了不影响她的一天。
   */
  async #refreshFunInstalled() {
    if (!this.#funLinkOn()) { this.#funInstalled = false; return; }
    try {
      this.#funInstalled = await readFunEnabled(this.dataDir, { botDir: this.#botDir });
    } catch {
      this.#funInstalled = false;
    }
  }

  /**
   * 刷新「小地图装没装并启用」的快照（tick 里调）。
   *
   * 和 `#refreshFunInstalled` 同构，各刷各的：两个插件装没装互不牵连，
   * 一个读失败不该把另一个也变成「没装」。
   */
  async #refreshMapInstalled() {
    if (!this.#mapLinkOn()) { this.#mapInstalled = false; return; }
    try {
      this.#mapInstalled = await readMapEnabled(this.dataDir, { botDir: this.#botDir });
    } catch {
      this.#mapInstalled = false;
    }
  }

  /**
   * 刷新真实天气（tick 里调，按 weatherRefreshMin 节流）。
   * fetchWeather 自己绝不抛错，这里也不额外抛：失败只是让快照停在「不提天气」。
   * 成功才覆盖旧快照；一次都没成功过就一直不提天气，不拿季节糊弄。
   */
  async #refreshWeather(now = this.#now()) {
    if (!this.#weatherOn()) { this.#weather = EMPTY_WEATHER; return; }
    const everyMs = Math.max(5, Math.min(360, Number(this.cfg?.weatherRefreshMin) || 30)) * 60_000;
    if (this.#weatherAt && now - this.#weatherAt < everyMs) return; // 没到点，沿用上次
    this.#weatherAt = now;
    try {
      const snap = await fetchWeather({
        city: this.cfg.weatherCity,
        timezone: this.timezone,
        ...(this.#weatherFetch ? { fetchImpl: this.#weatherFetch } : {}),
      });
      // 只在成功时覆盖；失败保留上一次的有效快照，免得网络一抖天气就没了。
      if (snap && snap.ok) this.#weather = snap;
      else if (!this.#weather?.ok) this.#weather = EMPTY_WEATHER;
    } catch {
      // fetchWeather 契约上不抛，这层只是保险：绝不让天气把 tick 带崩。
    }
  }

  /** envPromptVars / 事件里都用它：当前天气那一行，取不到返回 ''。 */
  #weatherLine() {
    return weatherLine(this.#weather);
  }

  /**
   * 天气联动的候选池：用现有 category/keywords 粗筛，只影响「随手给的几道」，
   * 不影响点名要某道菜、也不影响筛选结果。取不到天气 / 筛出来太少 → 返回 null（退回全库）。
   * @returns {Array|null}
   */
  #weatherPool() {
    const kind = this.#weather?.ok ? this.#weather.kind : null;
    const filter = weatherDishFilter(kind);
    if (!filter) return null;
    const narrowed = this.#lib.dishes.filter(filter);
    return narrowed.length >= 3 ? narrowed : null;
  }

  #weatherKindForHint() {
    return this.#weatherPool() ? this.#weather.kind : null;
  }

  // -------------------------------------------------------------------------
  // 提示词
  // -------------------------------------------------------------------------

  /**
   * 只放「一天变一两次」的东西进系统前缀：今天是哪种日子、全天打算、傍晚后的明天。
   *
   * Coo 只在前缀重建时重算 envPromptVars()，把「此刻在做什么」放这里会滞后几小时，
   * 所以精确状态改由 feast_life_now 工具与时段切换的 debounce 事件提供。
   * 这个方法绝不能抛错：契约里抛错会把整个 World 卸载掉。
   */
  /** 部署覆盖整份替换包内模板；这里只读并提示，不替用户合并或删除。 */
  #promptOverrideNotice() {
    if (!this.#botDir) return '';
    try {
      const file = join(this.#botDir, 'worlds', this.id, 'ENV_PROMPT.md');
      let text;
      try { text = readFileSync(file, 'utf8'); }
      catch (err) { if (err?.code === 'ENOENT') return ''; throw err; }
      const missing = ['feast_life_block', 'feast_meal_origin_block', 'feast_weather_block']
        .filter((key) => !new RegExp(`\\{\\{\\s*${key}\\s*(?:\\|[^}]*?)?\\}\\}`).test(text));
      const revOf = (s) => s.match(/<!--\s*feast-env-prompt\s+rev=([^\s>]+)\s*-->/)?.[1];
      const bundledRev = revOf(readFileSync(ENV_PROMPT, 'utf8'));
      const reasons = [
        ...missing.map((key) => `缺 {{${key}}}`),
        /食时|一桌菜/.test(text) ? '仍使用旧名称「食时 / 一桌菜」' : '',
        /默认\s*11:30/.test(text) ? '饭点写死默认 11:30' : '',
        bundledRev && revOf(text) !== bundledRev ? `覆盖基于旧版（当前模板 ${bundledRev}）` : '',
      ].filter(Boolean);
      return reasons.length ? `提示词覆盖已过期：${reasons.join('；')}。请保留自定义段手动合并，改完请重启 Coo。` : '';
    } catch (err) {
      return `提示词覆盖自检失败：${msg(err)}。未改写覆盖文件。`;
    }
  }

  envPromptVars() {
    // 天气是独立的：哪怕「她的一天」整个关着，也该让鱼知道外面什么天气。
    const weather = this.#weatherLine();
    const mealOrigin = this.#mealOriginHint();
    const slots = this.cfg?.mealReminder === false ? [] : effectiveMealSlots(this.cfg, this.#ownMealSlots());
    const mealSlots = slots.length ? slots.join(' / ') : '已关闭';
    try {
      if (!this.#lifeOn()) return { feast_life_block: '', feast_weather_block: weather, feast_meal_origin_block: mealOrigin, feast_meal_slots: mealSlots };
      const now = this.#now();
      const z = zonedNow(this.timezone, now);
      const today = this.#lifeToday?.date === z.date ? this.#lifeToday : null;
      const tomorrow = this.#lifeTomorrow?.items?.length ? this.#lifeTomorrow : null;
      const wardrobe = this.#wardrobeOn() ? wardrobeHintLine(this.#wardrobe) : '';
      return {
        feast_life_block: envBlock({ today, tomorrow, cfg: this.cfg, tz: this.timezone, nowMs: now, wardrobe }),
        feast_weather_block: weather,
        feast_meal_origin_block: mealOrigin,
        feast_meal_slots: mealSlots,
      };
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：她的一天环境提示词算不出来', { err: msg(err) });
      return { feast_life_block: '', feast_weather_block: weather, feast_meal_origin_block: mealOrigin, feast_meal_slots: mealSlots };
    }
  }

  // -------------------------------------------------------------------------
  // 工具
  // -------------------------------------------------------------------------

  tools() {
    return FEAST_TOOL_DECLS.map((decl) => ({
      ...decl,
      handler: (args) => this.#runTool(decl.name, args ?? {}),
    }));
  }

  #runTool(name, args) {
    return this.#serial(async () => {
      try {
        return await this.#tool(name, args);
      } catch (err) {
        return { text: `[${name} 失败] ${msg(err)}`, failed: true };
      }
    });
  }

  async #tool(name, args) {
    this.#ensureStarted();
    if (!this.#stateLoaded && !name.startsWith('feast_life_') && name !== 'feast_taste') {
      throw new Error('吃过的记录读取失败，原档已保留；请在今天面板重新读取或从备份恢复后再操作。');
    }
    switch (name) {
      case 'feast_menu': return this.#menuTool(args);
      case 'feast_eat': return await this.#eatTool(args);
      case 'feast_taste': return this.#tasteTool(args);
      case 'feast_history': return this.#historyTool();
      case 'feast_reaction': return await this.#reactionTool(args);
      case 'feast_skip': return await this.#skipTool(args);
      case 'feast_combos': return await this.#combosTool(args);
      case 'feast_combo': return await this.#comboTool(args);
      case 'feast_together': return await this.#togetherTool(args);
      case 'feast_life_now': return this.#lifeNowTool();
      case 'feast_life_view': return await this.#lifeViewTool(args);
      case 'feast_life_plan': return await this.#lifePlanTool(args);
      case 'feast_life_adjust': return await this.#lifeAdjustTool(args);
      case 'feast_life_play': return await this.#lifePlayTool(args);
      case 'feast_life_thread': {
        if (!this.#lifeOn()) return { failed: true, text: '「她的一天」现在关着。' };
        if (args.action === 'list') {
          const state = await readThreads(this.dataDir);
          return { text: JSON.stringify({ items: state.items
            .filter((item) => args.history === true || item.status === 'active')
            .map(({ id, text, status, source, sourceDate }) => ({ id, text, status, source, sourceDate })) }) };
        }
        if (!['add', 'done', 'drop'].includes(args.action)) return { failed: true, text: 'action 要用 list/add/done/drop。' };
        if (args.action !== 'add' && !args.id) return { failed: true, text: '完成或放下时请填写已有小事的 id。' };
        const out = await this.#threadAction(args.action === 'add' ? { text: args.text } : { id: args.id, status: args.action === 'done' ? 'done' : 'dropped' }, 'coo');
        return { text: out.message };
      }
      case 'feast_life_skip': return await this.#lifeFreeSkipTool(args);
      case 'feast_life_start': return await this.#lifeFreeStartTool(args);
      case 'feast_life_day': return await this.#lifeDayTool(args);
      case 'feast_life_style': {
        const out = await this.#styleAction(args);
        return { text: JSON.stringify(out), ...(out.ok ? {} : { failed: true }) };
      }
      default: return { text: `[${name} 失败] 不认识这个工具。`, failed: true };
    }
  }

  #menuTool(args) {
    const lib = this.#lib;
    if (!lib.dishes.length) return { text: '菜品库是空的（src/data 下没有可读的菜品）。' };

    if (args.recommend === true) {
      const picks = recommendMenuDishes(lib, this.#state, { ...args, nowMs: this.#now(), rng: this.#random });
      return { text: picks.length ? ['换换口味，可以从这些里挑（挑选不等于吃过）：', ...picks.map((dish) => '- ' + briefLine(dish))].join('\n') : '当前筛选下没有可推荐的菜。' };
    }
    const filtered = filterMenuDishes(lib, this.#state, args, this.#now());
    const filteredOut = Boolean(args.cuisine || args.category || args.keyword || args.query || (args.quick && args.quick !== 'all'));
    const pool = filteredOut ? filtered : lib.dishes;

    const lines = [];
    const index = `库里共 ${lib.dishes.length} 道，${lib.cuisines.length} 个菜系：${lib.cuisines.join('、')}。`;

    if (!pool.length) {
      return { text: `${index}\n没有符合这个条件的菜。换个菜系或去掉筛选再看看。` };
    }

    if (filteredOut) {
      lines.push(`按条件找到 ${pool.length} 道${pool.length > 12 ? '，先列 12 道' : ''}：`);
      for (const d of pool.slice(0, 12)) lines.push(`- ${briefLine(d)}`);
    } else {
      // 不带筛选时也让天气带一带：外面热偏清爽、下雨偏热乎。池子太小就退回全库。
      const wpool = this.#weatherPool();
      const picks = pickFew(lib, this.#menuSize(), { rng: this.#random, ...(wpool ? { pool: wpool } : {}) });
      lines.push('今天这几道可以考虑（随机给的，不喜欢就换个筛选）：');
      for (const d of picks) lines.push(`- ${briefLine(d)}`);
      const whint = weatherPickHint(this.#weatherKindForHint());
      if (whint) lines.push(whint);
    }
    lines.push('', index);
    lines.push('吃哪道就用 feast_eat，dish 填菜名或 id；想先闻闻味儿不动筷子就用 feast_taste。');
    return { text: lines.join('\n') };
  }

  async #eatTool(args) {
    const lib = this.#lib;
    if (!lib.dishes.length) return { text: '菜品库是空的，没什么可吃。', failed: true };

    const now = this.#now();
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);

    let dish = null;
    let by = 'self';
    let why = '';

    let servedAt = 0;
    let servedTtlMin = 0;
    const asked = typeof args.dish === 'string' ? args.dish.trim() : '';
    if (asked) {
      dish = findDish(lib, asked);
      if (!dish) {
        const near = filterDishes(lib, { query: asked }).slice(0, 6);
        const hint = near.length
          ? `库里接近的有：${near.map((d) => d.name).join('、')}。`
          : `库里没有叫「${asked}」的菜。用 feast_menu 看看有什么。`;
        return { text: `没找到这道菜。${hint}`, failed: true };
      }
    } else {
      servedTtlMin = this.#cfgNumber('ownerFeedTTL', 1, 240);
      if (servedStillFresh(state, now, servedTtlMin)) {
        // 端来的可能是一桌：吃这一桌里**还没吃的那道**。
        const remaining = servedRemaining(state);
        dish = remaining.length ? (lib.byId.get(remaining[0]) ?? null) : null;
      }
    }

    if (!dish && (args.cuisine || args.keyword)) {
      const pool = filterDishes(lib, { cuisine: args.cuisine, keyword: args.keyword });
      if (!pool.length) {
        return { text: `这个筛选下没有菜（${args.cuisine ?? ''}${args.keyword ?? ''}）。` , failed: true };
      }
      dish = pickOne(lib, { rng: this.#random, pool });
    }

    if (!dish) {
      const last = lastEaten(state);
      dish = pickOne(lib, {
        rng: this.#random,
        avoidId: this.#avoidRepeat() ? last?.id : undefined,
      });
    }
    if (!dish) return { text: '挑不出菜来。', failed: true };

    const miss = this.#rollMiss();
    const nth = eatCount(state, dish.id);
    // 吃掉之前先记下这一桌还剩几道（recordEat 之后 served 可能已经收了）。
    servedTtlMin = this.#cfgNumber('ownerFeedTTL', 1, 240);
    const currentTable = servedStillFresh(state, now, servedTtlMin)
      && servedRemaining(state).includes(dish.id) ? state.served : null;
    if (currentTable) {
      by = currentTable.by === 'self' ? 'self' : 'owner';
      why = by === 'self' ? '自己选的' : '主人端来的';
      servedAt = currentTable.at;
    }
    const tableBefore = currentTable?.ids.length > 1 ? currentTable : null;
    if (by === 'self' && this.#cfgBool('selfCooked')) why = '你亲手做的';
    const entry = recordEat(state, { nowMs: now, dish, by, miss });
    await this.#save(state);

    const body = renderBite(dish, { nth, day, miss, compact: true });
    const tail = [];
    tail.push(`——${why ? `${why}：${dish.name}。` : `这是你第 ${nth + 1} 次吃${dish.name}。`}${miss ? '这一口不太合口味。' : ''}`);
    if (by === 'self') tail.push(this.#mealOriginHint());
    if (this.#askReaction()) {
      tail.push(`吃完用 feast_reaction 记一句（action 填 ${ACTIONS.join(' / ')}，note 一句具体的），然后跟主人说一句你尝到了什么——一句话就够。`);
    } else {
      tail.push('吃完用 feast_reaction 记一句自己的反应（可选）。');
    }
    if (tableBefore) {
      // 一桌：说清还剩哪几道，不然她不知道还有没有下一道。
      const left = servedRemaining(state);
      const leftNames = left.map((id) => lib.byId.get(id)?.name ?? id);
      if (leftNames.length) {
        tail.push(`（这一桌${tableBefore.name ? `「${tableBefore.name}」` : ''}共 ${tableBefore.ids.length} 道，还剩 ${leftNames.length} 道：${leftNames.join('、')}。）`);
      } else {
        tail.push('（这一桌吃完了。）');
      }
    }
    if (by === 'owner') {
      const left = servedAt + servedTtlMin * 60_000 - now;
      tail.push(`（${hmIn(this.timezone, entry.at)} 吃掉的；端来时${shelfLifeText(left)}。）`);
    }

    this.#host?.log?.info?.('鱼的每一天：吃了一顿', { dish: dish.id, nth: nth + 1, by, miss });
    return { text: [body, '', tail.join('')].join('\n') };
  }

  #tasteTool(args) {
    const dish = findDish(this.#lib, args.dish);
    if (!dish) {
      const near = filterDishes(this.#lib, { query: args.dish }).slice(0, 6);
      const hint = near.length ? `库里接近的有：${near.map((d) => d.name).join('、')}。` : '用 feast_menu 看看有什么。';
      return { text: `没找到这道菜。${hint}`, failed: true };
    }
    return { text: renderProfile(dish) };
  }

  #historyTool() {
    const now = this.#now();
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);
    const profile = tasteProfile(this.#lib, state);

    const lines = [`吃过 ${state.eaten.length} 回，其中认识的菜 ${Object.keys(state.counts).length} 道。`];
    lines.push(`今天：${eatenTodayText(state, this.timezone, now)}。`);

    const recent = recentEaten(state, 6);
    if (recent.length) {
      lines.push('最近几口：');
      for (const e of recent) {
        lines.push(`- ${dayIn(this.timezone, e.at)} ${hmIn(this.timezone, e.at)} ${e.name || e.id}${eatenMarkOf(e)}${e.miss ? '（那次不太对付）' : ''}`);
      }
    }

    const top = Object.entries(state.counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (top.length) {
      lines.push(`吃得最多的：${top.map(([id, n]) => `${this.#lib.byId.get(id)?.name ?? id}×${n}`).join('、')}。`);
    }

    const latestNotes = new Map();
    for (const reaction of state.reactions ?? []) {
      if (this.#lib.byId.has(reaction?.id) && [true, false, null].includes(reaction.liked)) {
        latestNotes.delete(reaction.id);
        latestNotes.set(reaction.id, reaction);
      }
    }
    const lastNotes = [...latestNotes.values()].slice(-4).reverse();
    if (lastNotes.length) {
      lines.push('你最近记下的：');
      for (const r of lastNotes) {
        const word = r.liked === true ? '合口味' : r.liked === false ? '不太对付' : '一般';
        lines.push(`- ${r.name || r.id}：${word}${r.note ? `——${r.note}` : ''}`);
      }
    }

    lines.push('', '口味画像：');
    for (const l of profile.lines) lines.push(`- ${l}`);
    if (profile.likes?.length) lines.push(`说过好吃：${profile.likes.join('、')}。`);
    if (profile.dislikes?.length) lines.push(`说过不太对付：${profile.dislikes.join('、')}。`);
    return { text: lines.join('\n') };
  }

  async #reactionTool(args) {
    const now = this.#now();
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);

    const action = typeof args.action === 'string' ? args.action.trim() : '';
    if (!ACTIONS.includes(action)) return { text: `action 只能是 ${ACTIONS.join(' / ')}。`, failed: true };

    const asked = typeof args.dish === 'string' ? args.dish.trim() : '';
    const dish = asked ? findDish(this.#lib, asked) : null;
    const fallback = lastEaten(state);
    const id = dish?.id ?? fallback?.id;
    const name = dish?.name ?? fallback?.name ?? '';
    if (!id) return { text: '还没吃过什么，没什么可记的。先 feast_eat 吃一道。', failed: true };

    const entry = recordReaction(state, {
      nowMs: now,
      id,
      name,
      liked: action === 'like' ? true : action === 'dislike' ? false : null,
      note: args.note,
    });
    await this.#save(state);

    const word = action === 'like' ? '合口味' : action === 'dislike' ? '不太对付' : '一般';
    this.#host?.log?.info?.('鱼的每一天：记了一句反应', { dish: id, action });
    return { text: `记下了：${entry.name || entry.id}——${word}${entry.note ? `，${entry.note}` : ''}。` };
  }

  async #skipTool(args) {
    const now = this.#now();
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);
    skipToday(state, day);
    await this.#save(state);
    const reason = typeof args.reason === 'string' && args.reason.trim() ? `（${args.reason.trim().slice(0, 80)}）` : '';
    this.#host?.log?.info?.('鱼的每一天：今天不吃', { reason });
    return { text: `好，今天剩下的饭点不叫你了${reason}。主人端菜过来还是会告诉你；想吃随时自己来。` };
  }

  // -------------------------------------------------------------------------
  // 定时器：饭点
  // -------------------------------------------------------------------------

  async #tick() {
    if (!this.#started || !this.#state) return;
    if (this.cfg?.enabled === false) return;
    const now = this.#now();
    // 主状态损坏期间保留恢复入口，不运行可能写回空记录的饭点流程。
    if (!this.#stateLoaded) return;
    // 天气在每拍最前面刷（内部按 weatherRefreshMin 节流，不会真的一拍一次请求）。
    // 单独兜住，天气出问题不该连饭点也不叫了。
    try {
      await this.#refreshWeather(now);
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：天气这一拍没刷成', { err: msg(err) });
    }
    // 「她的一天」必须在饭点判定之前跑：非饭点那一拍会 return，不能把它跳过去。
    // 单独兜住异常，日程出问题不该连饭点也不叫了。
    try {
      await this.#lifeEnsure(now);
      await this.#lifeMoment(now);
      await this.#freeTick(now);
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：她的一天这一拍没跑完', { err: msg(err) });
    }
    // 一起吃饭这一顿到点也自己散（面板没开着也得散）。
    await this.#togetherSettle();

    // 收摊可能已经提交新状态；饭点从这份最新快照计算。
    const state = this.#stateDraft();
    const before = JSON.stringify(state);
    servedStillFresh(state, now, this.#cfgNumber('ownerFeedTTL', 1, 240));
    const plan = planTick(state, this.cfg, now, this.timezone, this.#ownMealSlots());
    if (plan.action === 'none') {
      if (JSON.stringify(state) !== before) await this.#save(state);
      return;
    }

    if (plan.action === 'drop') {
      state.pending = null;
      await this.#save(state);
      this.#host?.log?.info?.('鱼的每一天：放掉这一顿', { reason: plan.reason });
      return;
    }

    try {
      await this.#pushMeal(plan, state);
    } catch (err) {
      // 发不出去就不记账，下一拍再试。
      this.#host?.log?.warn?.('鱼的每一天：叫饭失败', { err: msg(err) });
      return;
    }
    markNudged(state, now, plan.slot, plan.action === 'retry');
    await this.#save(state);
    this.#host?.log?.info?.('鱼的每一天：叫饭', {
      slot: plan.slot,
      retry: plan.action === 'retry',
      ...(plan.dropped ? { dropped: plan.dropped } : {}),
    });
  }

  async #pushMeal(plan, state = this.#state) {
    const host = this.#host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const now = this.#now();

    const head = plan.action === 'retry'
      ? `【鱼的每一天 · 再问一句】${plan.slot} 那顿你还没吃。`
      : `【鱼的每一天 · ${plan.slot}】到饭点了。不是主人找你，也不是待办，是你自己该吃了。`;

    const lines = [head, `今天已经吃过：${eatenTodayText(state, this.timezone, now)}。`];
    // 天气就在这一口旁边：外面大太阳就别端出一碗「下雨天」的话来。
    const wshort = weatherShort(this.#weather);
    if (wshort) lines.push(`外面这会儿：${wshort}。`);
    // 融合点：饭点本来就在她的一天里，顺带说清她这会儿原本在做什么。
    const life = this.#lifeNowBrief(now);
    if (life) lines.push(life);
    // 配图提醒：默认关；开着时按此刻日程里的穿着/场景给一句，没有就退回通用说法。
    if (this.cfg?.lifePhotoHint === true) lines.push(photoHintLine(this.#lifeNow(now).item));
    lines.push('这顿吃一道、选套餐还是自己搭配几道，由你按胃口决定。先给几道候选：');
    lines.push(this.#mealOriginHint());

    // 天气联动：大太阳/热 → 偏清爽，下雨/冷 → 偏热乎。只用现成的 category/keywords
    // 粗筛，不改菜品契约；筛不到东西或天气没取到就退回全库，不硬凑。
    const pool = this.#weatherPool();
    const picks = pickFew(this.#lib, Math.min(3, this.#menuSize()), {
      rng: this.#random,
      avoidId: this.#avoidRepeat() ? lastEaten(state)?.id : undefined,
      ...(pool ? { pool } : {}),
    });
    for (const d of picks) lines.push(`- ${briefLine(d)}`);
    const whint = weatherPickHint(this.#weatherKindForHint());
    if (whint) lines.push(whint);
    lines.push(`以上是随手给的几道；想换就用 feast_menu（能按 ${this.#lib.cuisines.slice(0, 6).join('/')} 这类菜系筛）。`);

    const tail = ['想吃一道就 feast_eat；想吃套餐先 feast_combos 看看，再 feast_combo（combo 填套餐名）；想自己搭配就 feast_combo（dishes 填几道菜名或 id），或填 size / cuisine 按口味现配。摆好后再用 feast_eat 逐道吃，不用为凑一桌勉强多吃。'];
    if (this.#askReaction()) {
      tail.push('吃完用 feast_reaction 记一句你自己觉得怎么样，然后跟主人说一句你吃到了什么——一句话就够，不用汇报。');
    }
    tail.push('不想吃就 feast_skip，今天剩下的饭点就不再叫你了。');
    lines.push(tail.join(''));

    const result = await host.pushEvent({
      type: EVENT_MEAL,
      source: this.id,
      senderKey: 'feast-meal',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: lines.join('\n'),
      meta: { slot: plan.slot, retry: plan.action === 'retry', catchup: plan.catchup === true },
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认饭点推送成功');
  }

  // -------------------------------------------------------------------------
  // 主人投喂
  // -------------------------------------------------------------------------

  /** 面板点「端给她」：记下这道菜，并推一条 internal 事件请她来吃。 */
  async feedDish(id) {
    this.#ensureStarted();
    const dish = this.#lib.byId.get(String(id));
    if (!dish) return { ok: false, message: `库里没有这道菜：${id}` };

    const now = this.#now();
    const ttlMin = this.#cfgNumber('ownerFeedTTL', 1, 240);
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);
    setServed(state, { nowMs: now, id: dish.id });
    await this.#save(state);

    const lines = [
      `【主人端来一道菜 · ${dish.name}】`,
      `主人把${dish.name}放在你面前了${dish.region ? `（${dish.region}的）` : ''}。`,
      dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`,
    ];
    if (dish.serving) lines.push('', dish.serving);
    if (dish.aroma) lines.push(`闻到的：${dish.aroma}`);
    lines.push('', `用 feast_eat 尝（dish 可以留空，端来的这道会先吃到）。${this.#askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    // 只写"放 30 分钟"她不知道还剩多久；把到点的那一刻写出来，她才能自己看表决定先吃哪个。
    lines.push(`（现在刚端过来，${hmIn(this.timezone, now + ttlMin * 60_000)} 之前吃掉都算数；过了就收了。）`);

    const host = this.#host;
    try {
      if (host?.pushEvent) {
        const result = await host.pushEvent({
        type: EVENT_FEED,
        source: this.id,
        senderKey: 'feast-feed',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: lines.join('\n'),
        meta: { dish: dish.id, name: dish.name },
        }, { deliver: true, trigger: 'flush' });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认投喂推送成功');
      } else {
        throw new Error('宿主没有 pushEvent，端不过去');
      }
    } catch (error) {
      return this.#savedPushFailure('端菜', error, { pending: true });
    }

    this.#host?.log?.info?.('鱼的每一天：主人端了一道菜', { dish: dish.id });
    return { ok: true, message: `端过去了：${dish.name}`, dish: this.#panelDish(dish), pending: this.#servedView() };
  }

  /**
   * 面板点「端这一桌」：把一桌子菜一起端过去。
   *
   * 和 feedDish 分开而不是合成一个：两者的正文不一样（一道菜说"尝这一道"，
   * 一桌要说清几道、怎么个吃法、还剩几道），事件类型也不一样。
   */
  async feedCombo(combo, dishes, seed, { by = 'owner' } = {}) {
    this.#ensureStarted();
    if (!dishes?.length) return { ok: false, message: '这一桌配不出菜来。' };

    const now = this.#now();
    const ttlMin = this.#cfgNumber('ownerFeedTTL', 1, 240);
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);
    setServed(state, {
      nowMs: now,
      ids: dishes.map((d) => d.id),
      name: combo?.name ?? '一桌菜',
      comboId: combo?.id ?? '',
      by,
    });
    await this.#save(state);

    const name = combo?.name ?? '一桌菜';
    if (by === 'self') {
      this.#host?.log?.info?.('鱼的每一天：她自己选了一餐', { combo: combo?.id, n: dishes.length });
      return { ok: true, pending: this.#servedView() };
    }
    const lines = [
      `【主人端来一桌菜 · ${name}】`,
      `主人摆了${dishes.length}道菜在你面前：`,
      ...dishes.map((d, i) => `${i + 1}. ${d.name}${d.cuisine === d.category ? `（${d.cuisine}）` : `（${d.cuisine} · ${d.category}）`}`),
    ];
    const taste = tableTaste(dishes);
    if (taste) lines.push('', `这一桌合起来${tableLine(taste)}。`);
    lines.push('', `用 feast_eat 一道一道吃（dish 留空就吃这一桌里还没吃的那道）。${this.#askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    lines.push(`（现在刚摆上，${hmIn(this.timezone, now + ttlMin * 60_000)} 之前吃掉都算数；过了就收了。）`);

    const host = this.#host;
    try {
      if (host?.pushEvent) {
        const result = await host.pushEvent({
        type: EVENT_TABLE,
        source: this.id,
        senderKey: 'feast-table',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: lines.join('\n'),
        meta: { combo: combo?.id ?? '', name, ids: dishes.map((d) => d.id), seed: seed ?? '', by },
        }, { deliver: true, trigger: 'flush' });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认投喂推送成功');
      } else {
        throw new Error('宿主没有 pushEvent，端不过去');
      }
    } catch (error) {
      return this.#savedPushFailure('摆桌', error, { pending: true });
    }

    this.#host?.log?.info?.('鱼的每一天：主人端了一桌', { combo: combo?.id, n: dishes.length });
    return {
      ok: true,
      message: `端过去了：${name}（${dishes.length} 道）`,
      combo: { id: combo?.id ?? '', name, size: dishes.length },
      dishes: dishes.map((d) => ({ id: d.id, name: d.name, cuisine: d.cuisine, category: d.category })),
      pending: this.#servedView(),
    };
  }

  /** 主人端来的那道/那桌还等着吗。ttlMin 给面板自己算还剩多久。 */
  #servedView() {
    const now = this.#now();
    const ttlMin = this.#cfgNumber('ownerFeedTTL', 1, 240);
    const state = this.#stateDraft();
    const fresh = servedStillFresh(state, now, ttlMin);
    if (!fresh) return null;
    const s = state.served;
    const remaining = servedRemaining(state);
    const named = remaining
      .map((id) => this.#lib.byId.get(id))
      .filter(Boolean);
    // 还剩一道而且端来时就一道：保持 0.6.0 的形状（面板上那行"端来的一道菜"不用改）。
    const single = !s.name && s.ids.length === 1;
    return {
      id: s.ids[0],
      name: named[0]?.name ?? s.ids[0],
      at: s.at,
      ttlMin,
      // 一桌的额外信息。面板按 total 判断是不是一桌，单道时这些也填着，不影响旧渲染。
      total: s.ids.length,
      remaining: remaining.length,
      left: named.map((d) => d.name),
      tableName: s.name || '',
      comboId: s.comboId || '',
      isTable: !single,
      by: s.by === 'self' ? 'self' : 'owner',
    };
  }

  // -------------------------------------------------------------------------
  // 陪主人吃饭
  //
  // 两条方向天生不对称：主人 → 她走 pushEvent（这里所有 #pushTogether）；
  // 她 → 主人没有通道，只能"面板上挂一条待回应 + 她自己说出口"。
  // 账要分清：喂的一口进 eaten（带 bite），她回喂和主人自己吃的不进（见 together.js）。
  // -------------------------------------------------------------------------

  #togetherTtlMin() {
    return this.#cfgNumber('togetherTTLMin', 1, 600);
  }

  #togetherInviteMin() {
    return this.#cfgNumber('togetherInviteMin', 1, 240);
  }

  #togetherMaxInvites() {
    return this.#cfgNumber('togetherMaxInvites', 0, 5);
  }

  /** 空桌之后还留多久等她/主人加菜；0 = 空了就收（旧行为）。 */
  #togetherEmptyGraceMin() {
    return this.#cfgNumber('togetherEmptyGraceMin', 0, 240);
  }

  /**
   * 惰性收摊：把到点的邀请放掉、把该散的一顿散掉。
   * 面板一读就顺手做（不用等下一拍），饭点那一拍也会调它。
   */
  async #togetherSettle() {
    const now = this.#now();
    const state = this.#stateDraft();
    const t = state.together;
    const servedBefore = state.served;
    servedStillFresh(state, now, this.#cfgNumber('ownerFeedTTL', 1, 240));
    const expired = dropStaleInvite(t, now, this.#togetherInviteMin()) || servedBefore !== state.served;
    if (!isTogether(t)) {
      if (expired) await this.#save(state);
      return false;
    }
    const ateSince = eatenSince(state, t.at);
    const tableEmpty = servedRemaining(state).length === 0;
    // 空桌不再立即散：先记下开始等的时刻，宽限内加一道就继续。
    // 状态有变化才落盘（面板每读一次都会经过这里）。
    const dirty = ateSince > 0 && tableEmpty
      ? markTableEmpty(t, now)
      : clearTableEmpty(t);
    if (dirty || expired) await this.#save(state);
    const why = togetherWhy(t, {
      nowMs: now,
      ttlMin: this.#togetherTtlMin(),
      ateSince,
      tableEmpty,
      emptyGraceMin: this.#togetherEmptyGraceMin(),
    });
    if (!why) return false;
    // 「吃完了」不另发一条：她刚在 feast_eat 的回执里看到"这一桌吃完了"。
    await this.#finishTogether(why, { push: why === 'ttl', state });
    return true;
  }

  /** 面板会话条要的那一份。 */
  #togetherView() {
    return togetherView(this.#state.together, {
      nowMs: this.#now(),
      ttlMin: this.#togetherTtlMin(),
      inviteWindowMin: this.#togetherInviteMin(),
      emptyGraceMin: this.#togetherEmptyGraceMin(),
    });
  }

  /** 收摊：记 lastEnd、存盘，必要时告诉她。 */
  async #finishTogether(why, { push = false, state = this.#state } = {}) {
    const candidate = structuredClone(state);
    const ended = finishTogether(candidate.together, { nowMs: this.#now(), why });
    if (!ended) return null;
    await this.#save(candidate);
    this.#host?.log?.info?.('鱼的每一天：这一顿散了', { why, bites: ended.bites });
    if (push) {
      try {
        await this.#pushTogether(this.#endLines(ended), { kind: 'end', why });
      } catch (error) {
        throw Object.assign(new Error(msg(error)), { stateSaved: true, cause: error });
      }
    }
    return ended;
  }

  #endLines(ended) {
    const why = ended.why === 'finished' ? '你那份吃完了'
      : ended.why === 'ttl' ? '这顿挂得有点久，到点收摊了'
        : ended.why === 'her' ? '你先说收了' : '主人说散了';
    const lines = [`【一起吃饭 · 这顿散了】${why}。`];
    if (ended.bites) lines.push(`（这一顿他一共喂了你 ${ended.bites} 口。）`);
    lines.push('想吃随时自己来：feast_menu 挑一道，或者 feast_combo 开一桌。');
    return lines;
  }

  /** 一起吃饭这一条通道：邀请 / 喂一口 / 主人自己吃什么 / 回喂的回应 / 散桌。 */
  async #pushTogether(lines, meta = {}) {
    const host = this.#host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent，说不过去');
    const result = await host.pushEvent({
      type: EVENT_TOGETHER,
      source: this.id,
      senderKey: 'feast-together',
      origin: 'internal',
      ts: new Date(this.#now()).toISOString(),
      text: lines.filter(Boolean).join('\n'),
      meta,
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认一起吃饭推送成功');
  }

  #savedPushFailure(action, error, { together = false, pending = false } = {}) {
    this.#host?.log?.warn?.(`鱼的每一天：${action}已保存，但推送失败`, { error: msg(error) });
    const result = { ok: false, saved: true };
    result.message = action === '开席'
      ? '已记下开席状态，但通知她失败，请稍后重试或直接在聊天里叫她。'
      : `已记下${action}状态，但通知她失败，请稍后重试或直接在聊天里告诉她。`;
    if (together) result.together = this.#togetherView();
    if (pending) result.pending = this.#servedView();
    return result;
  }

  /** 面板点「一起吃」：主人邀请她。 */
  async inviteTogether(note = '') {
    this.#ensureStarted();
    const state = this.#stateDraft();
    const t = state.together;
    if (isTogether(t)) return { ok: false, message: '你们已经在一起吃了。' };
    const said = typeof note === 'string' ? note.trim().slice(0, 120) : '';
    startTogether(t, { nowMs: this.#now(), starter: 'owner' });
    await this.#save(state);

    try {
      await this.#pushTogether([
        '【一起吃饭 · 主人问你】主人问你要不要一起吃点什么。',
        said ? `他说：${said}` : '',
        '',
        '想一起就应一声，然后 feast_eat 吃（dish 留空就吃桌上还没吃的那道，桌上没有就先挑一道）；也可以 feast_together（action 填 feed，dish 填菜名）分他一口。',
        '他喂你一口、或者他自己吃了什么，都会告诉你。不想吃就直说——feast_skip 管的是饭点提醒，不管这个。',
      ], { kind: 'invite' });
    } catch (error) {
      return this.#savedPushFailure('开席', error, { together: true });
    }

    this.#host?.log?.info?.('鱼的每一天：邀请她一起吃');
    return { ok: true, message: '问她了：一起吃点？', together: this.#togetherView() };
  }

  /** 面板点「喂她一口」：夹一筷子递过去。进 eaten（所以 nth 接着数），但不消耗桌上的菜。 */
  async biteTogether(id) {
    this.#ensureStarted();
    const dish = this.#lib.byId.get(String(id ?? ''));
    if (!dish) return { ok: false, message: `库里没有这道菜：${id}` };
    const state = this.#stateDraft();
    const t = state.together;
    if (!isTogether(t)) return { ok: false, message: '现在没在一起吃；先点「一起吃」邀请她。' };

    const now = this.#now();
    const day = dayIn(this.timezone, now);
    rollover(state, day);
    const nth = eatCount(state, dish.id);
    const miss = this.#rollMiss();
    recordEat(state, { nowMs: now, dish, by: 'owner', miss, bite: true });
    addBite(t, { nowMs: now, dish, nth });
    await this.#save(state);

    const count = biteCount(t, dish.id);
    try {
      await this.#pushTogether([
      `【一起吃饭 · 主人喂你一口】主人夹了${dish.name}递到你嘴边。`,
      '',
      renderBite(dish, { nth, day, miss }),
      '',
      `（这一顿他喂你的第 ${count} 口${miss ? '，这一口不太合口味' : ''}；${dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`}。）`,
      this.#askReaction() ? '说一句这一口什么味儿——一句话就够。' : '',
      ], { kind: 'bite', dish: dish.id, name: dish.name });
    } catch (error) {
      return this.#savedPushFailure('喂她一口', error, { together: true });
    }

    this.#host?.log?.info?.('鱼的每一天：喂了她一口', { dish: dish.id, nth });
    return { ok: true, message: `喂了一口：${dish.name}`, together: this.#togetherView() };
  }

  /**
   * 面板记「主人也在吃」：库里点一道（`id`），或者写一句（`note`）。
   *
   * 那一句**先当菜名查一次库**（只认精确匹配，见 findDishExact）：主人写「麻婆豆腐」时，
   * 回一句"库里没有这道"是不实的——库里明明有。查中了就按库里那道记（带菜系、进她的口味账），
   * 查不中才是自由文本（这时如实说明"这条没进库、只按他说的这句写"）。
   */
  async takeTogether({ id = '', note = '' } = {}) {
    this.#ensureStarted();
    const state = this.#stateDraft();
    const t = state.together;
    if (!isTogether(t)) return { ok: false, message: '现在没在一起吃；先点「一起吃」邀请她。' };

    const want = String(id ?? '').trim();
    let dish = want ? (this.#lib.byId.get(want) ?? null) : null;
    if (want && !dish) return { ok: false, message: `库里没有这道菜：${want}` };

    let text = String(note ?? '').trim();
    let matched = false;
    if (!dish && text) {
      dish = findDishExact(this.#lib, text);
      if (dish) {
        matched = true;
        text = '';
      }
    }

    const entry = setOwnerAte(t, { nowMs: this.#now(), dish, note: text });
    if (!entry) return { ok: false, message: '要说清你吃的是哪道，或者写一句你在吃什么。' };
    await this.#save(state);

    const lines = entry.kind === 'dish'
      ? [
        `【一起吃饭 · 主人也在吃】主人说他这会儿也在吃：${dish.name}（${dish.cuisine === dish.category ? dish.cuisine : `${dish.cuisine} · ${dish.category}`}）。`,
        dish.serving ? `他那份的样子：${dish.serving}` : '',
        matched ? '（他没点名，是照他写的那句对上了库里这一道。）' : '',
        '（你们在吃同一道/同一桌东西——可以顺势聊聊这一口。）',
      ]
      : [
        `【一起吃饭 · 主人也在吃】主人说他${entry.note}。`,
        '（**这条没进库**：只按他说的这句话写，别拿库里别的菜替他形容。）',
      ];
    try {
      await this.#pushTogether(lines, { kind: 'owner-ate', ...(dish ? { dish: dish.id, name: dish.name } : {}) });
    } catch (error) {
      return this.#savedPushFailure('记录同桌用餐', error, { together: true });
    }

    this.#host?.log?.info?.('鱼的每一天：主人也吃了点什么', { kind: entry.kind, matched });
    const said = entry.kind === 'dish'
      ? (matched
        ? `记下了：你在吃${dish.name}——这句正好是库里那道，按它记了。`
        : `记下了：他也在吃${dish.name}。`)
      : '记下了：他也在吃他自己那份（只按你说的这句记）。';
    return { ok: true, message: said, together: this.#togetherView() };
  }

  /** 面板点「好，一起吃」：接住她的邀请。这对她来说也是主人开口了，所以要推事件。 */
  async acceptTogether() {
    this.#ensureStarted();
    const state = this.#stateDraft();
    const t = state.together;
    if (isTogether(t)) return { ok: false, message: '你们已经在一起吃了。' };
    if (dropStaleInvite(t, this.#now(), this.#togetherInviteMin())) await this.#save(state);
    if (!t.invite) return { ok: false, message: '她现在没有挂着邀请。' };

    startTogether(t, { nowMs: this.#now(), starter: 'her' });
    await this.#save(state);

    try {
      await this.#pushTogether([
        '【一起吃饭 · 主人应了】你刚才问他要不要一起吃，他应了：好，一起吃。',
        '那就 feast_eat 吃起来（dish 留空就吃桌上还没吃的那道）；也可以 feast_together（action 填 feed）分他一口。',
      ], { kind: 'invite', accepted: true });
    } catch (error) {
      return this.#savedPushFailure('接下邀请', error, { together: true });
    }

    this.#host?.log?.info?.('鱼的每一天：接住了一起吃的邀请');
    return { ok: true, message: '应了：这顿一起吃。', together: this.#togetherView() };
  }

  /** 面板点「今天不了」：把她的邀请收掉。**不推事件**——回绝请直接在她聊天里说。 */
  async declineTogether() {
    this.#ensureStarted();
    const state = this.#stateDraft();
    if (!clearInvite(state.together)) return { ok: false, message: '她现在没有挂着邀请。' };
    await this.#save(state);
    return {
      ok: true,
      message: '收掉了。她不会收到提示——要回绝就直接在聊天里跟她说一句。',
      together: this.#togetherView(),
    };
  }

  /** 面板点「接过来 / 下次吧」：回应她的回喂。 */
  async replyTogether(ok = true) {
    this.#ensureStarted();
    const state = this.#stateDraft();
    const g = answerBack(state.together, { ok: ok === true });
    if (!g) return { ok: false, message: '没有等着回应的——她还没分你什么。' };
    await this.#save(state);

    try {
      await this.#pushTogether(ok === true
      ? [
        `【一起吃饭 · 主人接住了】你刚才分他的${g.name || g.id}，他接过去吃了。`,
        '（他也在吃你爱吃的东西——这顿算两个人的。）',
      ]
      : [
        `【一起吃饭 · 主人这次没要】你刚才分他的${g.name || g.id}，他这次没要。`,
        '（大概是客气或者吃不下，不是不喜欢。别追问，也别往心里去。）',
      ], { kind: 'back', dish: g.id, name: g.name, accepted: ok === true });
    } catch (error) {
      return this.#savedPushFailure('回应回喂', error, { together: true });
    }

    this.#host?.log?.info?.('鱼的每一天：回喂的回应', { dish: g.id, accepted: ok === true });
    return {
      ok: true,
      message: ok === true ? `记下了：他吃了${g.name || g.id}。` : '记下了：这次没要。',
      together: this.#togetherView(),
    };
  }

  /** 面板点「散桌」。 */
  async endTogether() {
    this.#ensureStarted();
    if (!isTogether(this.#state.together)) return { ok: false, message: '现在没在一起吃。' };
    let ended;
    try {
      ended = await this.#finishTogether('owner', { push: true });
    } catch (error) {
      if (error?.stateSaved !== true) throw error;
      return this.#savedPushFailure('散桌', error, { together: true });
    }
    return {
      ok: true,
      message: `散了${ended?.bites ? `（他一共喂了她 ${ended.bites} 口）` : ''}。`,
      together: this.#togetherView(),
    };
  }

  /** feast_together：她自己这一边的三个动作。 */
  async #togetherTool(args) {
    const now = this.#now();
    const day = dayIn(this.timezone, now);
    const state = this.#stateDraft();
    rollover(state, day);
    const action = typeof args?.action === 'string' ? args.action.trim() : '';
    const note = typeof args?.note === 'string' ? args.note.trim().slice(0, 200) : '';

    if (action === 'invite') return await this.#togetherInviteTool(note, now, day, state);
    if (action === 'feed') return await this.#togetherFeedTool(args, now, state);
    if (action === 'end') return await this.#togetherEndTool(note, state);
    return { text: 'action 只能是 invite（问主人要不要一起吃）/ feed（分他一口）/ end（这顿先收了）。', failed: true };
  }

  async #togetherInviteTool(note, now, day, state) {
    const t = state.together;
    if (isTogether(t)) {
      return { text: '你们已经在一起吃了——直接 feast_eat 吃，或者 feast_together（action 填 feed）分他一口。' };
    }
    const max = this.#togetherMaxInvites();
    const win = this.#togetherInviteMin();
    const r = makeInvite(t, { nowMs: now, day, max, windowMin: win });
    if (!r.ok) {
      if (r.reason === 'hanging') {
        return {
          text: `你已经挂了一条在等他回应（还剩约 ${r.leftMin} 分钟），别急着问第二遍。真想说，就在聊天里顺口提一句。`,
          failed: true,
        };
      }
      return {
        text: `今天主动邀请的次数用完了（配置里是一天 ${max} 次）。他要是自己在聊天里问起，你当然可以答应；但别再硬凑一个由头。`,
        failed: true,
      };
    }

    await this.#save(state);
    return {
      text: [
        '挂上了：主人一开面板就看得见你问过。',
        '**但他听不到这句话**——你得自己在聊天里跟他说一句（"今晚一起吃点什么？"这样，一句就够）。',
        note ? `你记下的由头：${note}` : '',
        `这条挂 ${win} 分钟，他没回应就自己收掉，不会再催你；今天还能主动邀请 ${Math.max(0, max - r.used)} 次。`,
      ].filter(Boolean).join('\n'),
    };
  }

  async #togetherFeedTool(args, now, state) {
    const asked = typeof args?.dish === 'string' ? args.dish.trim() : '';
    if (!asked) return { text: '要分主人一口，得说清是哪一道：dish 填菜名或 id。', failed: true };
    const dish = findDish(this.#lib, asked);
    if (!dish) {
      const near = filterDishes(this.#lib, { query: asked }).slice(0, 6);
      const hint = near.length ? `库里接近的有：${near.map((d) => d.name).join('、')}。` : '用 feast_menu 看看有什么。';
      return { text: `没找到这道菜。${hint}`, failed: true };
    }

    const t = state.together;
    // 分他一口就是一起吃的开始——不用先走一遍邀请。
    if (!isTogether(t)) startTogether(t, { nowMs: now, starter: 'her' });
    addBack(t, { nowMs: now, dish });
    await this.#save(state);

    const mine = eatCount(state, dish.id);
    return {
      text: [
        `分过去了：${dish.name}${dish.serving ? `（${dish.serving}）` : ''}。`,
        mine ? `你自己吃过 ${mine} 回，这一口是熟客推荐。` : '你自己还没吃过这道，那就是"我也刚发现"的语气。',
        '面板上他看得见；接不接由他，他接过去（或者没要）之后会告诉你——不用追问。',
        '你那份还在，接着 feast_eat 吃就行。',
      ].join('\n'),
    };
  }

  async #togetherEndTool(note, state) {
    const t = state.together;
    if (!isTogether(t)) return { text: '现在没在一起吃（没有开着的这一顿）。', failed: true };
    const ended = await this.#finishTogether('her', { push: false, state });
    return {
      text: [
        `好，这顿到这儿了${ended?.bites ? `（他一共喂了你 ${ended.bites} 口）` : ''}。`,
        note ? `你自己记一句：${note}` : '',
        '面板上他会看到收摊了。自己想吃随时再开一桌。',
      ].filter(Boolean).join('\n'),
    };
  }

  /**
   * 面板上那张套餐卡。
   *
   * `seed` 由面板给（见 combo/list 的 opts.seeds）：**卡上列出来的几道，和
   * 「端这一桌」端过去的必须是同一颗种子配出来的那一桌**。缺省仍是
   * `<comboId>|panel`，别的调用方（feast_combos / combo/pick）行为不变。
   */
  #panelCombo(combo, resolve = true, seed = '') {
    const size = comboSize(combo);
    const view = {
      id: combo.id,
      name: combo.name,
      desc: combo.desc ?? '',
      kind: combo.kind ?? 'preset',
      size,
      slots: (combo.slots ?? []).map((s) => s.label ?? ''),
      dishes: [],
      missing: [],
      line: '',
      taste: null,
    };
    if (resolve) {
      const { dishes, missing, line, taste } = this.#resolve(combo, seed || `${combo.id}|panel`);
      view.dishes = dishes.map((d) => ({
        id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
      }));
      view.missing = missing;
      view.line = line;
      view.taste = taste;
    }
    // 固定桌（主人攒的）要能回面板上"改"：把勾选的原样给出去。
    if (Array.isArray(combo.dishes) && combo.dishes.length) view.picked = combo.dishes.slice();
    return view;
  }

  #panelDish(d) {
    return {
      id: d.id,
      name: d.name,
      alias: d.alias,
      cuisine: d.cuisine,
      category: d.category,
      region: d.region,
      ingredients: d.ingredients,
      method: d.method,
      serving: d.serving,
      taste: d.taste,
      texture: d.texture,
      aroma: d.aroma,
      finish: d.finish,
      prose: d.prose,
      keywords: d.keywords,
      eaten: this.#state ? eatCount(this.#state, d.id) : 0,
    };
  }

  // -------------------------------------------------------------------------
  // 存取
  // -------------------------------------------------------------------------

  async #load() {
    const day = dayIn(this.timezone, this.#now());
    const raw = await readStoredJson(this.stateFile());
    return raw === null ? newState(day) : normalizeState(raw, day);
  }

  #invalidateCalendar(date = null) {
    if (!date) {
      this.#calendarCache.clear();
      return;
    }
    this.#calendarCache.delete(String(date).slice(0, 7));
  }

  async #calendarState() {
    try {
      const raw = await readStoredJson(this.stateFile());
      const validEntry = (entry) => entry && typeof entry.id === 'string' && entry.id.trim()
        && Number.isSafeInteger(entry.at) && Math.abs(entry.at) <= 8_640_000_000_000_000;
      const recordsAvailable = raw === null || (Array.isArray(raw.eaten) && raw.eaten.every(validEntry));
      return { eaten: raw === null ? [] : normalizeState({ ...raw,
        eaten: Array.isArray(raw.eaten) ? raw.eaten.filter(validEntry) : [],
      }, dayIn(this.timezone, this.#now())).eaten, recordsAvailable };
    } catch {
      return { eaten: [], recordsAvailable: false };
    }
  }

  #calendarMealKey(eaten, month) {
    return JSON.stringify(eaten.filter((entry) => Number.isSafeInteger(entry.at)
      && Math.abs(entry.at) <= 8_640_000_000_000_000
      && dayIn(this.timezone, entry.at).startsWith(`${month}-`)));
  }

  async #calendarMonth(rawMonth) {
    const nowMs = this.#now();
    const today = dayIn(this.timezone, nowMs);
    const month = rawMonth === undefined ? today.slice(0, 7) : rawMonth;
    if (!isValidCalendarMonth(month)) throw new Error('月份必须是严格合法的 YYYY-MM。');
    const cached = this.#calendarCache.get(month);
    if (cached && cached.today === today && cached.timezone === this.timezone
      && nowMs >= cached.at && nowMs - cached.at < 30_000) return structuredClone(cached.value);
    const records = await this.#calendarState();
    const value = await readCalendarMonth(this.dataDir, month, {
      ...records, nowMs, timezone: this.timezone,
    });
    // Bound memory while keeping the common adjacent-month navigation warm.
    if (this.#calendarCache.size >= 12) this.#calendarCache.delete(this.#calendarCache.keys().next().value);
    this.#calendarCache.set(month, { at: nowMs, today, timezone: this.timezone,
      meals: this.#calendarMealKey(records.eaten, month), recordsAvailable: records.recordsAvailable, value });
    return structuredClone(value);
  }

  #stateDraft() {
    return structuredClone(this.#state);
  }

  async #save(state = this.#state) {
    if (!state || !this.#stateLoaded) throw new Error('吃过的记录读取失败，请先恢复后再保存。');
    const file = this.stateFile();
    await mkdir(dirname(file), { recursive: true });
    await writeStoredJson(file, state);
    // Candidate state becomes visible only after the durable write succeeds.
    this.#state = state;
    for (const [month, cached] of this.#calendarCache) {
      if (!cached.recordsAvailable || cached.meals !== this.#calendarMealKey(state.eaten, month)) {
        this.#calendarCache.delete(month);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 套餐（自定义的存取）
  // -------------------------------------------------------------------------

  /** 读主人攒的桌。坏文件/坏条目跳过，不抛——一个手改坏的 json 不该让整页打不开。 */
  async #loadCombos() {
    if (Array.isArray(this.#combos)) return this.#combos;
    const raw = await readStoredJson(this.combosFile(), { allowArray: true });
    const list = Array.isArray(raw?.combos) ? raw.combos : Array.isArray(raw) ? raw : [];
    const out = [];
    const seen = new Set();
    for (const item of list) {
      const c = normalizeCombo(item);
      if (!c) continue;
      // 没有 id 的（手写的）补一个；撞了加序号。
      if (!c.id) c.id = comboIdFrom(c.name, seen);
      if (seen.has(c.id)) c.id = comboIdFrom(`${c.id}-2`, seen);
      seen.add(c.id);
      out.push(c);
    }
    this.#combos = out;
    return out;
  }

  async #saveCombos(list) {
    const file = this.combosFile();
    await mkdir(dirname(file), { recursive: true });
    await writeStoredJson(file, { combos: list }, { allowArray: true });
    this.#combos = list;
  }

  /** 预设 + 自定义，合成一份给面板和工具用。预设排在前面。 */
  async #allCombos() {
    const custom = await this.#loadCombos();
    return [...PRESETS.map((c) => ({ ...c, kind: 'preset' })), ...custom];
  }

  /**
   * 把一张桌配成具体的菜。
   *
   * 口味画像现算；她标记过 dislike 的菜不进桌；上一顿吃过的那道降到最后。
   */
  #resolve(combo, seed = '') {
    const profile = tasteProfile(this.#lib, this.#state);
    const dislikes = profile.dislikedIds;
    const last = lastEaten(this.#state);
    return resolveCombo(this.#lib, combo, {
      preferenceAvg: profile.preferenceAvg,
      seed,
      exclude: dislikes,
      demote: this.#avoidRepeat() ? last?.id ?? null : null,
    });
  }

  async #combosTool(args) {
    const withDishes = args?.resolve !== false;
    const all = await this.#allCombos();

    const lines = [`共 ${all.length} 套（内置 ${PRESETS.length} 套，你自己攒的 ${all.length - PRESETS.length} 套）：`];
    for (const c of all) {
      const size = comboSize(c);
      const head = `- ${c.name}（${size} 道${c.kind === 'custom' ? '，主人攒的' : ''}）${c.desc ? `：${c.desc}` : ''}`;
      if (!withDishes) { lines.push(head); continue; }
      const { dishes, missing } = this.#resolve(c, c.id);
      lines.push(`${head}\n  现配：${dishes.map((d) => d.name).join('、') || '（配不出来）'}`);
      if (missing.length) lines.push(`  说明：${missing.join('；')}`);
    }
    lines.push('', '用 feast_combo 开一桌（combo 填名字或 id，留空就按你的口味现配）。');
    return { text: lines.join('\n') };
  }

  async #comboTool(args) {
    const ref = typeof args?.combo === 'string' ? args.combo.trim() : '';
    const explicit = args?.dishes !== undefined;
    if (explicit && (ref || args?.size !== undefined || args?.cuisine)) {
      return { text: 'dishes 点名搭配时，不要同时填写 combo、size 或 cuisine。', failed: true };
    }
    if (ref && (args?.size !== undefined || args?.cuisine)) {
      return { text: 'combo 选择现成套餐时，不要同时填写 size 或 cuisine；想按口味现配请留空 combo。', failed: true };
    }
    let combo;
    let seed = '';

    if (explicit) {
      if (!Array.isArray(args.dishes) || !args.dishes.length || args.dishes.length > MAX_TABLE
        || args.dishes.some((dish) => typeof dish !== 'string' || !dish.trim())) {
        return { text: 'dishes 请填写 1–12 道准确菜名或 id。', failed: true };
      }
      const selected = args.dishes.map((dish) => findDishExact(this.#lib, dish));
      const unknown = args.dishes.filter((dish, index) => !selected[index]);
      if (unknown.length) return { text: `没找到这些菜：${unknown.join('、')}。先用 feast_menu 查准确菜名，原来的桌子没有改动。`, failed: true };
      combo = { id: 'self-selected', name: '自己搭配的一餐', kind: 'custom', dishes: [...new Set(selected.map((dish) => dish.id))] };
      seed = `${combo.id}|${dayIn(this.timezone, this.#now())}`;
    } else if (ref) {
      const all = await this.#allCombos();
      const found = findCombo(all, ref) ?? findPreset(ref);
      if (!found) {
        const names = all.map((c) => c.name).join('、');
        return { text: `没有这套餐：「${ref}」。现有的有：${names}。也可以不给 combo，让我按你的口味现配一桌。`, failed: true };
      }
      combo = found;
      // 同一天同一套配出来一样，隔天换一桌。端哪桌都是这一桌，所以种子带上日期。
      seed = `${combo.id}|${dayIn(this.timezone, this.#now())}`;
    } else {
      combo = adhocCombo({
        size: args?.size ?? this.#cfgNumber('comboSize', 1, 12),
        cuisine: typeof args?.cuisine === 'string' ? args.cuisine.trim() : '',
      });
      seed = `${combo.id}|${dayIn(this.timezone, this.#now())}`;
    }

    const { dishes, missing, line } = this.#resolve(combo, seed);
    if (!dishes.length) {
      return { text: `这一桌配不出菜来${missing.length ? `：${missing.join('；')}` : ''}。换个菜系或去掉条件试试。`, failed: true };
    }

    const result = await this.feedCombo(combo, dishes, seed, { by: 'self' });
    if (!result.ok) return { text: result.message, failed: true };

    const lines = [
      `${this.#cfgBool('selfCooked') ? '你亲手做好了' : '摆好了'}：${combo.name}，${dishes.length} 道${line ? `（${line}）` : ''}。`,
      ...dishes.map((d, i) => `${i + 1}. ${d.name}（${d.cuisine} · ${d.category}）`),
    ];
    if (missing.length) lines.push('', `少配的：${missing.join('；')}`);
    lines.push('', this.#mealOriginHint());
    lines.push('', `用 feast_eat 一道一道吃（dish 留空就吃还没吃的那道）。${this.#askReaction() ? '吃完跟主人说一句你尝到了什么。' : ''}`);
    return { text: lines.join('\n') };
  }

  // -------------------------------------------------------------------------
  // 她的一天
  // -------------------------------------------------------------------------

  /** 今天没有日程（或还停在占位）就模板兜底；到点请 Coo 自己写明天。 */
  async #lifeEnsure(now) {
    if (!this.#lifeOn()) return;
    // 先刷新素材库快照：envBlock / planEventText / enrichItems 都读它。缓存命中时只 stat。
    await this.#refreshWardrobe();
    // 娱乐时间装没装：叫醒事件拼例子要用，顺手刷新（读不到就是没装）。
    await this.#refreshFunInstalled();
    // 小地图同理，各刷各的。
    await this.#refreshMapInstalled();
    const z = zonedNow(this.timezone, now);
    const today = await readDay(this.dataDir, z.date);
    if (!today || today.source === 'pending' || !today.items.length) {
      let filled = templateDay(z.date, {
        types: this.#lifeDayTypes(),
        dayTypeId: this.#pickLifeDayType(z.date, await this.#workBlocked(z.date, now)).id, now,
        by: 'catch-up', maxItems: this.#lifeMaxItems(),
      });
      // 模板日程也补 outfit（库非空时）——否则模板兜底的日子永远没穿着，联动断在兜底上。
      if (this.#wardrobeOn() && this.#wardrobeAutoOutfit()) {
        filled = { ...filled, items: enrichItems(filled.items, this.#wardrobe) };
      }
      await writeDay(this.dataDir, filled);
      this.#lifeToday = filled;
    } else {
      this.#lifeToday = today;
    }

    const tomorrowDate = addDays(z.date, 1);
    const tomorrow = await readDay(this.dataDir, tomorrowDate);
    this.#lifeTomorrow = tomorrow;

    const at = parseClock(this.cfg?.lifeGenerateAt ?? DEFAULTS.lifeGenerateAt);
    if (at === null || z.minute < at || tomorrow) return;
    // 先落占位再推：重启、tick 重入都不会重复叫她写同一天。
    const noWork = await this.#workBlocked(tomorrowDate, now);
    const type = this.#pickLifeDayType(tomorrowDate, noWork);
    try {
      await writeDay(this.dataDir, pendingDay(tomorrowDate, type, now, { types: this.#lifeDayTypes() }));
      this.#lifeTomorrow = await readDay(this.dataDir, tomorrowDate);
      await this.#pushLifePlan(tomorrowDate, type, z.date, now, { noWork });
    } catch (err) {
      // 发不出去就撤掉占位，下一拍再试；不然这一天会永远停在「等她写」。
      this.#lifeTomorrow = null;
      try { await unlink(join(this.lifeDirectory(), `${tomorrowDate}.json`)); } catch { /* 没写进去就算了 */ }
      throw err;
    }
  }

  async #pushLifePlan(date, type, fromDate, now, { rewrite = false, noWork = false } = {}) {
    const host = this.#host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const recent = await recentSummary(this.dataDir, fromDate, 3);
    const slots = typeof this.cfg?.mealSlots === 'string' ? this.cfg.mealSlots : DEFAULTS.mealSlots;
    const wardrobe = this.#wardrobeOn() ? wardrobeText(this.#wardrobe) : '';
    // 主人按日型备的「能做的事」：留空就是空数组，那段整段不出现。
    const doings = doingsFor(parseDoings(this.cfg?.lifeDoings), type);
    // 写日程的地点联动不依赖自由时间提醒。
    const links = placeLinks(this.cfg);
    const [mapOn, funOn] = await Promise.all([
      links.map && readMapEnabled(this.dataDir, { botDir: this.#botDir }),
      (links.story || links.fun) && readFunEnabled(this.dataDir, { botDir: this.#botDir }),
    ]);
    let continuation = '';
    try { continuation = threadHint(await readThreads(this.dataDir)); }
    catch (err) { host.log?.warn?.('鱼的每一天：小事记录未读到，邀请仍正常发送', { err: msg(err) }); }
    const result = await host.pushEvent({
      type: EVENT_LIFE_PLAN,
      source: this.id,
      senderKey: 'feast-life-plan',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: [planEventText({
        date, type, recent, mealSlots: slots, wardrobe, doings, rewrite, noWork, mapOn, funOn,
        storyOn: storyLinkOn(funOn, this.cfg),
        mealByHer: this.cfg?.mealSlotsByHer !== false && this.#lifeOn(),
      }), continuation].filter(Boolean).join('\n\n'),
      meta: { date, dayType: type.id, ...(rewrite ? { rewrite: true } : {}) },
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) {
      throw new Error(result?.message || '宿主未确认邀请推送成功');
    }
  }

  /**
   * 主人从面板点「请她写明天」／「重写明天」。
   *
   * 0.7.2 修：以前这里无条件 `pendingDay()` 覆盖，于是她**已经写好**的明天会被点一下就清空
   * （实测：source coo、3 段 → 点一下 → source pending、0 段，写的东西全没了）。
   * 现在的规矩：
   *   · 还没写（没文件 / 空 items）：落占位再推，和原来一样；
   *   · 已经是 pending：**不重写、不重复推**，只回一句「已经在等她了」——连点三下本来会推 3 条事件；
   *   · 她已经写好了（有内容且 source != pending）：只推一条「重写」的邀请，
   *     **先不落盘**。她真交回了才由 feast_life_plan 覆盖；她不理会，明天原样还在。
   */
  async #lifeAskAgain(now, { retry = false } = {}) {
    const z = zonedNow(this.timezone, now);
    const date = addDays(z.date, 1);
    const existing = await readDay(this.dataDir, date);
    const written = Boolean(existing?.items?.length) && existing.source !== 'pending';
    const noWork = await this.#workBlocked(date, now);

    if (existing?.source === 'pending') {
      const last = Math.max(existing.generatedAt || 0, this.#lifeRewriteAt[date] || 0);
      if (!retry || now - last < REWRITE_COOLDOWN_MS) {
        return `已经在等她想 ${dateLabel(date)} 了；十分钟后可以手动重新发送，她不写时仍用模板兜底。`;
      }
      const type = noWork && isWorkDayType(existing.dayType)
        ? this.#pickLifeDayType(date, true) : existing.dayType;
      await this.#pushLifePlan(date, type, z.date, now, { noWork });
      this.#lifeRewriteAt[date] = now;
      return `已重新发送 ${dateLabel(date)} 的邀请，原来的记录已保留。`;
    }

    const type = this.#pickLifeDayType(date, noWork);
    let placeholder = false;
    if (!written) {
      // 没东西可覆盖才落占位：占位是为了防重复叫她，不是用来抹掉她已经写好的。
      await writeDay(this.dataDir, pendingDay(date, type, now, { types: this.#lifeDayTypes() }));
      placeholder = true;
      this.#lifeTomorrow = await readDay(this.dataDir, date);
    } else {
      // 「重新想想」是邀请，不是命令：连点不该连推。窗口内直接告诉她已经在等了。
      const last = Number(this.#lifeRewriteAt[date]) || 0;
      if (last && now - last < REWRITE_COOLDOWN_MS) {
        return `刚跟她说过，她还没回。再等等——她不理会的话，明天这一版就留着。`;
      }
    }
    try {
      await this.#pushLifePlan(date, type, z.date, now, { rewrite: written, noWork });
    } catch (err) {
      if (placeholder) {
        this.#lifeTomorrow = null;
        try { await unlink(join(this.lifeDirectory(), `${date}.json`)); } catch { /* 没写进去就算了 */ }
      }
      throw err;
    }
    this.#lifeRewriteAt[date] = now;
    return written
      ? `已经请她重新想想 ${dateLabel(date)} 了。她想好了才会盖掉现在这一版；不想改就留着。`
      : `已经请她想想 ${dateLabel(date)} 怎么过了。`;
  }

  /** 时段切换时搭车推一句，不打断、睡觉不推；启动首拍只记不推。 */
  async #lifeMoment(now) {
    if (!this.#lifeOn() || this.cfg?.lifeMomentEvents === false) return;
    const today = this.#lifeToday;
    if (!today?.items?.length) return;
    const key = segmentKey({ today, tz: this.timezone, nowMs: now });
    if (this.#lifeSegment === null) { this.#lifeSegment = key; return; }
    if (this.#lifeSegment === key) return;
    this.#lifeSegment = key;
    const line = momentLine({ today, cfg: this.cfg, tz: this.timezone, nowMs: now });
    if (!line) return;
    await this.#host?.pushEvent?.({
      type: EVENT_LIFE_MOMENT,
      source: this.id,
      senderKey: 'feast-life-moment',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: line,
      meta: { date: today.date },
    }, { deliver: true, trigger: 'debounce' });
  }

  /** 饭点事件里顺带的一句：她这会儿本来在做什么。 */
  #lifeNowBrief(now) {
    if (!this.#lifeOn() || !this.#lifeToday?.items?.length) return '';
    const z = zonedNow(this.timezone, now);
    const i = findItem(this.#lifeToday, z.minute);
    const cur = this.#lifeToday.items[i];
    if (!cur || isAsleepActivity(cur)) return '';
    const where = cur.scene || cur.location ? `（${cur.scene || cur.location}）` : '';
    return `你这会儿本来在${cur.activity}${where}，正好到饭点了。`;
  }

  #lifeNowTool() {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。' };
    return {
      text: nowText({ today: this.#lifeToday, cfg: this.cfg, tz: this.timezone, nowMs: this.#now() }),
    };
  }

  /** 工具 / 面板共用的日期解析：today / tomorrow / YYYY-MM-DD。 */
  #lifeDate(raw, now) {
    const z = zonedNow(this.timezone, now);
    const key = String(raw ?? '').trim();
    if (!key || key === 'today') return z.date;
    if (key === 'tomorrow') return addDays(z.date, 1);
    return isDateKey(key) ? key : null;
  }

  #presentDay(day) {
    if (!day) return null;
    return { ...day, items: day.items.map((item) => ({ ...item, displayCategory: categoryOf(item) })) };
  }

  #freePlanSlots(day, now) {
    const z = zonedNow(this.timezone, now);
    if (!day || day.date !== z.date || day.source === 'pending') return [];
    return day.items.filter((item) => item.workFreed === true && !isWorkEvent(item)
      && item.activity === '自由安排' && parseClock(item.end) > z.minute)
      .map((item) => ({ start: clock(Math.max(parseClock(item.start), z.minute)), end: item.end }));
  }

  async #lifeFillFree() {
    if (!this.#lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
    const now = this.#now();
    const date = zonedNow(this.timezone, now).date;
    const day = await readDay(this.dataDir, date);
    const slots = this.#freePlanSlots(day, now);
    if (!slots.length) return { ok: false, message: '今天没有因关闭上班而腾出的未来时段。' };
    if (day.freePlanRequest && now - day.freePlanRequest.at < REWRITE_COOLDOWN_MS) {
      return { ok: false, message: '已经请她想想了，十分钟内不重复发送。她也可以选择不补充。' };
    }
    const request = { id: randomUUID(), at: now, slots };
    const next = { ...day, freePlanRequest: request };
    await writeDay(this.dataDir, next);
    try {
      if (!this.#host?.pushEvent) throw new Error('宿主没有 pushEvent');
      const result = await this.#host.pushEvent({
        type: EVENT_LIFE_PLAN, source: this.id, senderKey: 'feast-life-fill-free', origin: 'internal',
        ts: new Date(now).toISOString(),
        text: [
          `【鱼的每一天 · 空出来的时间】主人请你想想 ${date} 空出来的时段，想补充就补，不想也可以。`,
          `可调整的区间：${slots.map((slot) => `${slot.start}–${slot.end}`).join('、')}。`,
          `用 feast_life_adjust 逐段交回，date="${date}"，fillRequest="${request.id}"，并写 start/end/activity，可加 category。`,
          '只改上述区间内尚未过去的部分，不改其他计划，不重写整天。只是安排，不表示已经做过；不需要汇报或解释。',
        ].join('\n'),
        meta: { date, reason: 'fill-free', requestId: request.id },
      }, { deliver: true, trigger: 'flush' });
      if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认邀请推送成功');
    } catch (err) {
      await writeDay(this.dataDir, day);
      return { ok: false, message: `邀请未发送：${msg(err)}。可以重新尝试。` };
    }
    this.#cacheLifeDay(next, now);
    return { ok: true, message: '已请她想想空出来的时间；她想好了才会修改，也可以保留自由安排。' };
  }

  async #lifeViewTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。' };
    const date = this.#lifeDate(args?.date, this.#now());
    if (!date) return { text: '日期用 today / tomorrow 或 YYYY-MM-DD。', failed: true };
    return { text: dayText(await readDay(this.dataDir, date)) };
  }

  async #lifePlanTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    const date = this.#lifeDate(args?.date ?? 'tomorrow', now);
    if (!date) return { text: 'date 要用 YYYY-MM-DD。', failed: true };
    let raw = args;
    // 有的模型会把整份 JSON 塞进字符串里，这里认一下，别让她白写一遍。
    if (typeof args?.items === 'string') {
      try { raw = { ...args, items: JSON.parse(args.items) }; } catch { /* 下面会给出清楚的报错 */ }
    }
    if (Array.isArray(raw?.items) && raw.items.some((item) => item?.category !== undefined && !validCategory(item.category))) {
      return { text: '[记日程失败] category 用 sleep/work/commute/meal/personal，不确定就省略。原日程没动。', failed: true };
    }
    if (Array.isArray(raw?.items) && raw.items.some((item) => item?.scene !== undefined
      && (typeof item.scene !== 'string' || item.scene.length > 40))) {
      return { text: '[记日程失败] scene 必须是 40 字以内的文本；原日程没动。', failed: true };
    }
    let day;
    try {
      const noWork = await this.#workBlocked(date, now);
      const requestedType = raw?.dayType?.id ?? raw?.dayType ?? raw?.dayTypeId;
      const requestsWork = this.#lifeDayTypes().some((type) => isWorkDayType(type)
        && (type.id === requestedType || type.name === requestedType));
      if (noWork && (raw?.work === true || requestsWork
        || (Array.isArray(raw?.items) && raw.items.some((item) => this.#isScheduledWork(item))))) {
        return this.#workBlockedResult();
      }
      day = normalizePlan(noWork ? { ...raw, work: false } : raw, date,
        { maxItems: this.#lifeMaxItems(), rand: this.#random, types: this.#lifeDayTypes() });
    } catch (err) {
      return { text: `[记日程失败] ${msg(err)}`, failed: true };
    }
    // 生图联动：库非空且开关开着时，按习惯补 outfit / 归一 scene 正名。
    // 只补空槽，不覆盖她自己填的；库读不到就是空库，enrichItems 直接原样返回。
    if (this.#wardrobeOn() && this.#wardrobeAutoOutfit()) {
      day = { ...day, items: enrichItems(day.items, this.#wardrobe) };
    }
    // 0.10.0：这一天的饭点和上不上班可以一起交回（她写的时候顺手定，比事后再改省一次往返）。
    // 写歪了就整份拒掉并说清楚——静默丢掉她定的档位，她不会知道那天其实按默认叫的。
    if (args?.mealSlots !== undefined) {
      const slots = cleanMealSlots(args.mealSlots);
      const wrote = Array.isArray(args.mealSlots) ? args.mealSlots.length : String(args.mealSlots ?? '').trim();
      if (!slots.length && wrote) {
        return {
          text: `[记日程失败] mealSlots 用 HH:MM，最多 ${MAX_OWN_MEAL_SLOTS} 档，例如 ["12:10","19:00"]。原日程没动。`,
          failed: true,
        };
      }
      day = cleanDay({ ...day, mealSlots: slots }, date, { maxItems: this.#lifeMaxItems(), types: this.#lifeDayTypes() });
    }
    if (typeof args?.work === 'boolean') {
      day = cleanDay({
        ...day,
        work: args.work,
        items: args.work ? day.items : removeWorkEvents(day.items),
      }, date, { maxItems: this.#lifeMaxItems(), rand: this.#random, types: this.#lifeDayTypes() });
    }
    day.by = 'coo';
    await this.#commitLifeDay(day, now);
    const notes = [];
    if (day.mealSlots.length) notes.push(`饭点 ${day.mealSlots.join('、')}`);
    if (!isWorkDayType(day.dayType)) notes.push('这天按不上班过');
    return {
      text: `记好了，${dateLabel(day.date)}这一天是你自己想过的样子${notes.length ? `（${notes.join('；')}）` : ''}。不用跟主人复述。`,
    };
  }

  /**
   * 临时改主意。
   *
   * `activity` 留空 = 不做了（取消这一段），由 applyChange 挖洞。
   * `fromOwner` 是面板那条路：主人可修正过去的计划；日程仍是计划，不作为实际记录。
   * 模型默认不能改已经结束的时段；补空闲邀请另有更严格的范围和时效限制。
   */
  async #lifeAdjustTool(args, { fromOwner = false } = {}) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    const date = this.#lifeDate(args?.date, now);
    if (!date) return { text: 'date 要用 today / tomorrow 或 YYYY-MM-DD。', failed: true };
    const day = await readDay(this.dataDir, date);
    if (!day?.items?.length) return { text: '这一天还没有日程，等她写好再改。', failed: true };

    const z = zonedNow(this.timezone, now);
    const cancel = !String(args?.activity ?? '').trim();
    if (args?.category !== undefined && args.category !== '' && !validCategory(args.category)) {
      return { text: 'category 用 sleep/work/commute/meal/personal，或空字符串自动判断。', failed: true };
    }
    if (args?.scene !== undefined && (typeof args.scene !== 'string' || args.scene.length > 40)) {
      return { text: 'scene 必须是 40 字以内的文本。', failed: true };
    }
    if (args?.fillRequest !== undefined) {
      const request = day.freePlanRequest;
      const s = parseClock(args.start), e = parseClock(args.end);
      const coverage = this.#freePlanSlots(day, now);
      const contained = (list) => list.some((slot) => parseClock(slot.start) <= s && e <= parseClock(slot.end));
      if (!request || args.fillRequest !== request.id || date !== z.date
        || now - request.at > 24 * 60 * 60_000 || s === null || e === null || e <= s
        || !contained(request.slots) || !contained(coverage) || cancel
        || (day.work === false && (isWorkEvent(args) || isWorkEvent({ ...args, category: undefined })))) {
        return { text: '这次补充只能修改邀请中仍空着、尚未过去的时段；原日程没动。请重新查看日程。', failed: true };
      }
    }
    // 锁过去：只锁「今天且这一段已经过完」。明天的、往期的（她自己回看补记）不管。
    if (!fromOwner && this.cfg?.lifeAdjustPast !== true && date === z.date) {
      const endMin = parseClock(args?.end);
      if (endMin !== null && endMin <= z.minute) {
        return {
          text: `${args.end} 这一截已经过去了，就留在今天里吧——那会儿你在做什么，你自己记得。真忘了就用 feast_life_now 看一眼。`,
          failed: true,
        };
      }
    }

    // 同一时段同一活动只修正分类时，保留地点、穿着、备注等原信息。
    const categoryOnly = args?.category !== undefined && !cancel
      ? day.items.find((item) => item.start === args.start && item.end === args.end
        && item.activity === String(args.activity).trim()) : null;
    const change = categoryOnly ? { ...categoryOnly, ...args } : args;
    if (!cancel && this.#isScheduledWork(change) && await this.#workBlocked(date, now)) {
      return this.#workBlockedResult();
    }
    let items;
    try {
      items = applyChange(day.items, change);
    } catch (err) {
      return { text: `[改主意失败] ${msg(err)}`, failed: true };
    }
    const note = cancel
      ? `${args.start}–${args.end} 不去了`
      : `${args.start}–${args.end} 改成${args.activity}`;
    const changed = cleanDay({
      ...day,
      items,
      source: day.source === 'pending' ? 'manual' : day.source,
      by: fromOwner ? 'owner' : 'coo',
      changes: [...(day.changes ?? []), { at: now, by: fromOwner ? 'owner' : 'coo', note }],
    }, date, { maxItems: this.#lifeMaxItems(), types: this.#lifeDayTypes() });
    await this.#commitLifeDay(changed, now);

    if (cancel) return { text: `记下了：${args.start}–${args.end} 不去了。就这样，不用说成「调整计划」。` };
    return { text: `记下了：${args.start}–${args.end} 改成${args.activity}。跟人说起时直接说决定本身，别提「调整日程」。` };
  }

  /**
   * 日程被改过之后，让「此刻」这条线立刻跟上。
   *
   * #lifeMoment 靠 #lifeSegment 做 debounce；改完日程那一刻它还停在旧段上，
   * 于是「换了一件事」这件事被吃掉，要等下一次真跨段才补得回来。
   * 这里主动推一条并重置基线，让她改完就已经在新状态里。
   */
  async #lifeResync(now) {
    const today = this.#lifeToday;
    if (!today?.items?.length) return;
    const key = segmentKey({ today, tz: this.timezone, nowMs: now });
    if (this.#lifeSegment === key) return;
    this.#lifeSegment = key;
    if (!this.#lifeOn() || this.cfg?.lifeMomentEvents === false) return;
    const line = momentLine({ today, cfg: this.cfg, tz: this.timezone, nowMs: now });
    if (!line) return;
    try {
      await this.#host?.pushEvent?.({
        type: EVENT_LIFE_MOMENT,
        source: this.id,
        senderKey: 'feast-life-moment',
        origin: 'internal',
        ts: new Date(now).toISOString(),
        text: line,
        meta: { date: today.date, reason: 'adjust' },
      }, { deliver: true, trigger: 'debounce' });
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：改完日程后补的时段事件没发出去', { err: msg(err) });
    }
  }

  async #commitLifeDay(day, now) {
    await writeDay(this.dataDir, day);
    this.#cacheLifeDay(day, now);
    await this.#lifeResync(now);
    return day;
  }

  #cacheLifeDay(day, now) {
    const z = zonedNow(this.timezone, now);
    if (day.date === z.date) this.#lifeToday = day;
    if (day.date === addDays(z.date, 1)) this.#lifeTomorrow = day;
  }

  // -------------------------------------------------------------------------
  // 自由时间（0.7.0 从 playtime World 并进来）
  // -------------------------------------------------------------------------

  #freeOn() {
    return this.#lifeOn() && this.cfg?.lifeFreeEnabled !== false;
  }

  /**
   * 今天的自由时间记录。
   *
   * 单独一份文件（play-YYYY-MM-DD.json），不写进日程：日程是 Coo 交回的内容
   * （feast_life_plan 会整个重写一天），把「实际玩了什么」塞进去她下次交回就覆盖了。
   */
  async #freePlay(now) {
    const z = zonedNow(this.timezone, now);
    if (this.#play?.date === z.date) return this.#play;
    this.#play = (await readPlay(this.dataDir, z.date)) ?? newPlay(z.date);
    return this.#play;
  }

  /**
   * 日程里此刻那一段 + 它算什么（一段、一次取，全扩展唯一一处判据）。
   *
   * 0.8.0 收拢：以前是 #lifeAsleepNow / #lifeWhereNow / #lifeItemNow 三个方法，
   * 每拍把同一段查三遍、各自用不同的正则表，谁也不知道谁。
   *
   * @returns {{ item: object|null, kind: 'asleep'|'busy'|'free'|'none', where: string }}
   */
  #lifeNow(now) {
    const today = this.#lifeToday;
    if (!today?.items?.length) return { item: null, kind: 'none', where: '' };
    const z = zonedNow(this.timezone, now);
    const item = today.items[findItem(today, z.minute)] ?? null;
    const kind = classifyItem(item);
    if (!item || kind === 'asleep') return { item, kind, where: '' };
    const place = item.scene || item.location;
    return { item, kind, where: `${item.activity}${place ? `（${place}）` : ''}` };
  }

  async #flushFreeReminder() {
    if (!this.#freePendingSave) return true;
    try {
      await writePlay(this.dataDir, this.#freePendingSave);
      this.#invalidateCalendar(this.#freePendingSave.date);
      this.#freePendingSave = null;
      return true;
    } catch (err) {
      this.#host?.log?.warn?.('鱼的每一天：提醒档位记录未写入，下一拍只重试保存', { err: msg(err) });
      return false;
    }
  }

  /** 这一拍要不要说话；说哪种话由日程决定（见 #lifeNow / freeEventText）。 */
  async #freeTick(now) {
    if (!await this.#flushFreeReminder()) return;
    if (!this.#freeOn()) return;
    const slots = parseSlots(this.cfg?.lifeFreeSlots ?? DEFAULTS.lifeFreeSlots);
    if (!slots.length) return;
    const play = await this.#freePlay(now);
    if (play.skipped) return;
    const z = zonedNow(this.timezone, now);
    const { item, kind, where } = this.#lifeNow(now);
    const plan = planFreeTick(play, this.cfg, { nowMin: z.minute, kind });
    if (plan.action === 'none') return;

    // 日程说这会儿她在上班/通勤/开会，而配置说忙时不叫：记下这一档、留痕、不推事件。
    // 0.7.1 这里是纯静默，面板上只看到「今天没有了」，用户以为功能坏了——所以留痕。
    // 打开 lifeFreeBusyCall 之后这里不会再走到，忙时改用「报备」的说法。
    if (plan.action === 'skip') {
      markFreeSkipped(play, now, plan.slot, String(item?.activity ?? ''), plan.mergedSlots);
      this.#freePendingSave = play;
      await this.#flushFreeReminder();
      this.#host?.log?.info?.('鱼的每一天：这一档不算她的自由时间', {
        slot: plan.slot, doing: item?.activity, kind,
      });
      return;
    }

    try {
      await this.#pushFree(plan, play, now, { kind, where, item });
    } catch (err) {
      // 发不出去就不记账，下一拍再试。
      this.#host?.log?.warn?.('鱼的每一天：叫醒她过自己的时间失败', { err: msg(err) });
      return;
    }
    markFreeNudged(play, now, plan.slot, plan.mergedSlots);
    this.#freePendingSave = play;
    await this.#flushFreeReminder();
    this.#host?.log?.info?.('鱼的每一天：她自己的时间', {
      slot: plan.slot, kind, done: play.done.length,
    });
  }

  /**
   * 推一条 EVENT_LIFE_FREE。
   *
   * `kind` 决定说什么、给不给例子：空着（或还没写日程）才贴菜单
   * （`lifeFreeMenu` + fun/map 两行）；被占着时只报备，不贴「出去转转」这种例子。
   */
  async #pushFree(plan, play, now, { kind = 'free', where = '', item = null } = {}) {
    const host = this.#host;
    if (!host?.pushEvent) throw new Error('宿主没有 pushEvent');
    const z = zonedNow(this.timezone, now);
    let menu = '';
    const storyOn = kind !== 'busy' && storyLinkOn(this.#funInstalled, this.cfg);
    if (kind !== 'busy') {
      const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
        ? this.cfg.lifeFreeMenu
        : String(DEFAULTS.lifeFreeMenu);
      // 新路径仅在明确选择时引导主会话核对能力；旧路径保留各自的自动行和去重。
      menu = linkedMenu(rawMenu, this.#funInstalled, this.#mapInstalled, this.cfg);
    }
    const result = await host.pushEvent({
      type: EVENT_LIFE_FREE,
      source: this.id,
      senderKey: 'feast-life-free',
      origin: 'internal',
      ts: new Date(now).toISOString(),
      text: freeEventText({
        slot: plan.slot,
        kind,
        play,
        cfg: this.cfg,
        where,
        menu,
        storyOn,
        item,
        nowHm: z.hm,
        tz: this.timezone,
        // 天气：出门那句提醒跟着真实天气走，取不到就整段不出现。忙着的时候不提出门。
        weatherShort: kind === 'busy' ? '' : weatherShort(this.#weather),
        weatherHint: kind === 'busy' ? '' : weatherFreeHint(this.#weather?.ok ? this.#weather.kind : null),
      }),
      meta: { slot: plan.slot, kind, done: play.done.length },
    }, { deliver: true, trigger: 'flush' });
    if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认自由时间推送成功');
  }

  /** feast_life_play：记一笔她刚做完的事。 */
  async #lifePlayTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    const z = zonedNow(this.timezone, now);
    const current = await this.#freePlay(now);
    let entry;
    let next;
    try {
      // Build a detached candidate first: a failed atomic write must not mutate the live cache.
      next = { ...current, done: [...(current.done ?? [])] };
      entry = recordPlay(next, { nowMs: now, activity: args?.activity, note: args?.note });
      await writePlay(this.dataDir, next);
    } catch (err) {
      return { text: `[记账失败] ${msg(err)}`, failed: true };
    }
    this.#play = next;
    if (this.#freePendingSave === current) this.#freePendingSave = null;
    this.#invalidateCalendar(z.date);
    return { text: playDoneText({ entry, play: next, cfg: this.cfg, nowHm: z.hm }) };
  }

  async #skipFreeReminder(now) {
    const current = await this.#freePlay(now);
    const next = structuredClone(current);
    skipFreeToday(next);
    await writePlay(this.dataDir, next);
    this.#play = next;
    if (this.#freePendingSave === current) this.#freePendingSave = null;
    this.#invalidateCalendar(next.date);
  }

  /** feast_life_skip：今天剩下的档不叫了。 */
  async #lifeFreeSkipTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    await this.#skipFreeReminder(now);
    const reason = typeof args?.reason === 'string' && args.reason.trim()
      ? `（${args.reason.trim().slice(0, 80)}）` : '';
    this.#host?.log?.info?.('鱼的每一天：今天不玩了', { reason });
    return { text: `好，今天剩下的档不叫了${reason}。想玩随时可以自己来。` };
  }

  /**
   * 她现在就想干点什么，不等叫醒。
   *
   * 这是「想开始随时能开始」那个入口：跳过了今天也能用，做够数了也能用，
   * 没到档也能用。只给例子和记账办法，不派任务。
   */
  async #lifeFreeStartTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    const z = zonedNow(this.timezone, now);
    // 走 #freePlay 而不是内存缓存：lifeFreeSlots 留空时 #freeTick 会提前 return，
    // 这个缓存就永远不会加载，回执会一直说「今天已经记了 0 件」。
    const play = await this.#freePlay(now);
    const { item, kind, where } = this.#lifeNow(now);
    const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
      ? this.cfg.lifeFreeMenu
      : String(DEFAULTS.lifeFreeMenu);
    // 和叫醒事件同一条路径：装了娱乐时间才加那一行。这里是工具调用（异步），
    // 现读一次比等 tick 更稳——刚装完娱乐时间她就能看到它。
    await this.#refreshFunInstalled();
    await this.#refreshMapInstalled();
    const menu = linkedMenu(rawMenu, this.#funInstalled, this.#mapInstalled, this.cfg);
    const done = play.done.length;
    const mood = typeof args?.mood === 'string' && args.mood.trim() ? `（${args.mood.trim().slice(0, 60)}）` : '';
    const wshort = weatherShort(this.#weather);
    const whint = weatherFreeHint(this.#weather?.ok ? this.#weather.kind : null);
    // 她有主动入口，但**不能撒谎**：上班时说「现在是你自己的时间」和日程自相矛盾。
    // 这里不拦她（想动随时能动是承诺），只是把此刻的事实说出来。
    const at = where || (item?.activity ? item.activity : '');
    const head = kind === 'free' || kind === 'none'
      ? `行，现在就是你自己的时间${mood}——不用等下一档。`
      : kind === 'asleep'
        ? `行，这会儿你在${item?.activity ?? '睡觉'}${mood}——想记就记一句，不记也没关系，不用等下一档。`
        : `行，这会儿你在${at || '忙'}${mood}——想动随时能动，不用等下一档。`;
    const lines = [
      head,
      `今天已经记了 ${done} 件。`,
      ...(wshort ? [`外面这会儿：${wshort}。`] : []),
      '下面只是个例子，不照着也行；想到什么就做什么，什么都不做也可以：',
      menu,
      ...(whint ? [whint] : []),
      storyLinkOn(this.#funInstalled, this.cfg) ? STORY_RECORD_TAIL : '做完随手用 feast_life_play 记一笔。不记也没关系，记只是给你自己攒。',
    ];
    return { text: lines.join('\n') };
  }

  /**
   * feast_life_day：定这一天的两件事——上不上班、几点吃饭。
   *
   * 为什么单独一个工具：这两件事原先都只能靠「改日程正文」或「改配置」。
   * 前者是把一整天的 items 重写一遍（她只想说「今天不上班」，不该重写 13 段），
   * 后者是主人的事，她伸不到。所以给一个只改上班状态（并清理工作事件）和饭点的窄口子。
   *
   * 两条都不写 = 什么都不改，如实说，不落盘。
   * 日程还没有（还没写这一天）时也**不凭空造一天**：只回一句「等这天有了日程再来定」，
   * 因为 schedule 文件里没有 items 的一天在面板上就是「还没想好」，硬写一份会像她写过。
   */
  async #lifeDayTool(args) {
    if (!this.#lifeOn()) return { text: '「她的一天」现在关着。', failed: true };
    const now = this.#now();
    const date = this.#lifeDate(args?.date ?? 'today', now);
    if (!date) return { text: 'date 要用 today / tomorrow 或 YYYY-MM-DD。', failed: true };

    const wantWork = typeof args?.work === 'boolean' ? args.work : null;
    if (wantWork === true && await this.#workBlocked(date, now)) return this.#workBlockedResult();
    const rawSlots = args?.mealSlots;
    const touched = wantWork !== null || rawSlots !== undefined;
    if (!touched) {
      return { text: '没说要改什么：work 写今天上不上班，mealSlots 写今天几点吃。', failed: true };
    }

    const day = await readDay(this.dataDir, date);
    if (!day?.items?.length) {
      return {
        text: `${dateLabel(date)}还没有日程，没有可定的东西。等这一天排好了再来定上不上班和几点吃。`,
        failed: true,
      };
    }

    const next = { ...day };
    const said = [];

    if (wantWork !== null) {
      next.work = wantWork;
      // 标记和日型对不上时 cleanDay 会换一个同类的日型；这里把那件事说出来，
      // 免得她下次看日程发现日型被换了还以为是自己写错了。
      if (isWorkDayType(day.dayType) !== wantWork) {
        next.dayType = pickDayType(this.#lifeDayTypes(), date, '', this.#random, wantWork);
      }
      if (!wantWork) next.items = removeWorkEvents(day.items);
      said.push(wantWork ? '今天按上班过' : '今天不上班，已把工作事件改为自由安排');
    }

    if (rawSlots !== undefined) {
      const slots = cleanMealSlots(rawSlots);
      // 非空但一个都认不出来 = 写错了，明确拒绝，别静默退回默认档位。
      if (!slots.length && (Array.isArray(rawSlots) ? rawSlots.length : String(rawSlots ?? '').trim())) {
        return {
          text: `时间看不懂：mealSlots 用 HH:MM，最多 ${MAX_OWN_MEAL_SLOTS} 档，例如 ["12:10","19:00"]。这次没改。`,
          failed: true,
        };
      }
      next.mealSlots = slots;
      said.push(slots.length ? `今天 ${slots.join('、')} 吃` : '饭点用默认档位');
    }

    const written = cleanDay({
      ...next,
      by: 'coo',
      changes: [...(day.changes ?? []), {
        at: now, by: 'coo', note: said.join('，'),
      }],
    }, date, { maxItems: this.#lifeMaxItems(), rand: this.#random, types: this.#lifeDayTypes() });
    if (wantWork === false && workScheduleKey(written) !== workScheduleKey(day)) {
      written.workUndo = {
        work: day.work, dayType: day.dayType, items: day.items,
        expected: workScheduleKey(written),
      };
    }
    await this.#commitLifeDay(written, now);

    const lines = [`记下了：${said.join('；')}。`];
    if (rawSlots !== undefined) {
      lines.push(this.cfg?.mealSlotsByHer === false
        ? '（饭点现在归主人那边定，你写的还没生效；想自己定可以请主人打开「饭点由她自己定」。）'
        : '到点会按这个叫你；想改随时再说一句。');
    }
    lines.push(wantWork === false
      ? '明确的通勤、上班、加班等工作事件已改成自由安排，其余日程保留。'
      : '日程正文没动，只是定下这两件事。');
    return { text: lines.join('\n') };
  }

  #serial(task) {
    const run = () => task();
    const result = this.#queue.then(run, run);
    this.#queue = result.then(() => {}, () => {});
    return result;
  }

  #ensureStarted() {
    if (!this.#started || !this.#state) throw new Error('鱼的每一天还没启动；等它启用后再试。');
  }

  // -------------------------------------------------------------------------
  // WebUI
  // -------------------------------------------------------------------------

  webUi(language = 'zh') {
    this.language = language === 'en' ? 'en' : 'zh';
    const t = text(this.language);
    const p = panelText(this.language);
    const now = this.#now();
    const state = this.#state ?? newState(dayIn(this.timezone, now));
    const eatenToday = state.eaten.filter((e) => dayIn(this.timezone, e.at) === dayIn(this.timezone, now)).length;
    const total = this.#lib?.dishes.length ?? 0;

    return {
      label: t.label,
      lamps: [{
        label: t.lamp,
        state: this.#started ? 'online' : 'offline',
        hint: this.#started ? [statusLine(state, this.cfg, now, this.timezone, this.#ownMealSlots()), this.#promptOverrideHint].filter(Boolean).join(' ') : t.stopped,
      }],
      badges: [
        { label: t.badgeToday, value: eatenToday, tone: eatenToday > 0 ? 'on' : 'plain' },
        { label: t.badgeNext, value: nextMealText(state, this.cfg, now, this.timezone, this.#ownMealSlots()), tone: 'plain' },
      ],
      panels: [
        { id: 'today', title: p.today.title, description: p.today.description, getMethods: ['list', 'day', 'work', 'workPolicy', 'review', 'calendar', 'viewState'] },
        { id: 'menu', title: p.menu.title, description: p.menu.description, getMethods: ['list', 'dish', 'random', 'recommend', 'pending', 'together', 'viewState'] },
        { id: 'together', title: p.together.title, description: p.together.description, getMethods: ['list', 'feed', 'invite', 'bite', 'take', 'accept', 'decline', 'reply', 'end', 'viewState'] },
        { id: 'combo', title: p.combo.title, description: p.combo.description, getMethods: ['list', 'viewState'] },
        { id: 'history', title: p.history.title, description: p.history.description, getMethods: ['list', 'viewState'] },
      ],
      invoke: (panel, method, args) => this.#serial(() => this.#invoke(panel, method, args ?? [])),
      config: configGroups(this.language),
      promptDocs: [{
        key: `worlds.${ID}.env`,
        title: t.label,
        description: t.prompt,
        path: ENV_PROMPT,
        role: 'envPrompt',
      }],
      storage: [{
        key: 'state',
        label: t.storage.label,
        kind: 'disk',
        location: this.stateFile(),
        danger: true,
        note: t.storage.note,
        stat: () => (this.#lib
          ? `${state.eaten.length} 回吃过的 · ${state.reactions.length} 条反应 · 库里 ${this.#lib.dishes.length} 道菜`
          : '菜品库还没载入（世界未启动）'),
        clear: () => this.#serial(() => this.#clearState()),
      }, {
        // 自定义套餐单独一项：它是主人写的内容，不该跟着"吃过的记录"一起被清掉。
        key: 'combos',
        label: t.storage.combosLabel,
        kind: 'disk',
        location: this.combosFile(),
        danger: true,
        note: t.storage.combosNote,
        stat: () => `${(this.#combos ?? []).length} 桌（内置的 ${PRESETS.length} 套不算在这里）`,
        clear: () => this.#serial(() => this.#clearCombos()),
      }, {
        // 她写下的那些日子独立一项：清「吃过的记录」不该把她的日子一起抹掉。
        key: 'feast-life',
        label: t.storage.lifeLabel,
        kind: 'disk',
        location: this.lifeDirectory(),
        danger: true,
        note: t.storage.lifeNote,
        stat: () => {
          try {
            const n = readdirSync(this.lifeDirectory()).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).length;
            return `${n} 天日程${this.#lifeToday ? `（今天：${this.#lifeToday.dayType?.name ?? ''}）` : ''}`;
          } catch {
            return '还没有日程';
          }
        },
        clear: () => this.#serial(() => this.#clearLife()),
      }],
    };
  }

  async #clearLife() {
    const n = await clearDays(this.dataDir);
    const p = await clearPlays(this.dataDir);
    this.#invalidateCalendar();
    this.#lifeToday = null;
    this.#lifeTomorrow = null;
    this.#lifeSegment = null;
    this.#play = null;
    this.#freePendingSave = null;
    this.#host?.log?.info?.('鱼的每一天：她的一天已清空', { days: n, plays: p });
    return `她的 ${n} 天日程${p ? `和 ${p} 天的自由时间记录` : ''}清了（含这些记录的备份）；吃过的记录、口味画像和主人攒的套餐都没动。`;
  }

  async #clearCombos() {
    await this.#saveCombos([]);
    await unlink(`${this.combosFile()}.bak`).catch((err) => { if (err?.code !== 'ENOENT') throw err; });
    this.#host?.log?.info?.('鱼的每一天：自定义套餐已清空');
    return '主人攒的桌清了；内置的套餐和她吃过的记录都没动。';
  }

  async #clearState() {
    const day = dayIn(this.timezone, this.#now());
    const fresh = newState(day);
    // 今天叫过哪几顿留着：清了记录不该让她马上又被叫一次。
    fresh.fired = this.#state?.fired ?? {};
    fresh.pending = this.#state?.pending ?? null;
    fresh.skippedDay = this.#state?.skippedDay ?? '';
    await this.#save(fresh);
    this.#invalidateCalendar();
    await unlink(`${this.stateFile()}.bak`).catch((err) => { if (err?.code !== 'ENOENT') throw err; });
    this.#host?.log?.info?.('鱼的每一天：吃过的记录已清空');
    return '吃过的记录清了；菜单、菜品库和主人攒的套餐都没动。';
  }

  #recordTargets() {
    const date = zonedNow(this.timezone, this.#now()).date;
    return [
      { key: 'state', label: '吃过的记录', file: this.stateFile() },
      { key: 'combos', label: '保存的套餐', file: this.combosFile(), allowArray: true },
      { key: 'workPolicy', label: '工作排程设置', file: this.#workPolicyFile() },
      { key: 'today', label: '今天的安排', file: join(this.lifeDirectory(), `${date}.json`) },
      { key: 'tomorrow', label: '明天的安排', file: join(this.lifeDirectory(), `${addDays(date, 1)}.json`) },
      { key: 'play', label: '今天留下的事', file: join(this.lifeDirectory(), `play-${date}.json`) },
      { key: 'threads', label: '还想继续的小事', file: join(this.dataDir, 'feast', 'threads.json') },
    ];
  }

  async #recovery(opts) {
    const target = this.#recordTargets().find((item) => item.key === opts?.key);
    if (!target || !['reload', 'restore'].includes(opts?.action)) return { ok: false, message: '请选择可恢复的记录和操作。' };
    try {
      if (opts.action === 'restore') {
        await restoreStoredJson(target.file, { allowArray: target.allowArray === true });
        if (['state', 'play'].includes(target.key)) {
          this.#invalidateCalendar(target.key === 'state' ? null : zonedNow(this.timezone, this.#now()).date);
        }
      }
      if (target.key === 'state') {
        const loaded = await this.#load();
        this.#state = loaded;
        this.#stateLoaded = true;
        this.#invalidateCalendar();
      } else if (target.key === 'combos') {
        this.#combos = null;
        await this.#loadCombos();
      } else if (target.key === 'play') {
        const loaded = await readPlay(this.dataDir, zonedNow(this.timezone, this.#now()).date);
        this.#play = loaded ?? newPlay(zonedNow(this.timezone, this.#now()).date);
        if (opts.action === 'restore') this.#freePendingSave = null;
        else await this.#flushFreeReminder();
      } else if (target.key === 'workPolicy') {
        await this.#workSchedulingEnabled();
      } else if (target.key === 'threads') {
        await readThreads(this.dataDir);
      } else {
        const date = zonedNow(this.timezone, this.#now()).date;
        const day = await readDay(this.dataDir, target.key === 'today' ? date : addDays(date, 1));
        if (target.key === 'today') this.#lifeToday = day;
        else this.#lifeTomorrow = day;
      }
      if (opts.action === 'reload' && ['state', 'play'].includes(target.key)) {
        this.#invalidateCalendar(target.key === 'state' ? null : zonedNow(this.timezone, this.#now()).date);
      }
      return { ok: true, message: opts.action === 'restore' ? '已从备份恢复，原文件已另存保留。' : '已重新读取记录。' };
    } catch (err) {
      return { ok: false, message: msg(err) };
    }
  }

  async #threadAction(opts, source = 'owner') {
    const now = this.#now();
    const state = await readThreads(this.dataDir);
    const next = opts?.id
      ? updateThread(state, { id: opts.id, status: opts.status, now })
      : addThread(state, {
        text: opts?.text,
        sourceDate: zonedNow(this.timezone, now).date,
        sourceActivity: source === 'owner' ? '主人明确留下的想法' : '她明确留下的打算',
        source, now,
      });
    if (next !== state) await writeThreads(this.dataDir, next);
    return { ok: true, message: opts?.id ? '已记下这件小事的新状态。' : '已留下这件小事；是否安排、什么时候继续都可以再决定。', threads: next };
  }

  async #reviewDay(date) {
    const issues = [];
    const read = async (key, task, fallback) => {
      try { return await task(); } catch (err) { issues.push({ key, message: msg(err) }); return fallback; }
    };
    const day = await read('plan', () => readDay(this.dataDir, date), null);
    const play = await read('play', () => readPlay(this.dataDir, date), newPlay(date));
    if (!this.#stateLoaded) issues.push({ key: 'meals', message: '饮食记录读取失败；请到首页恢复。' });
    const actual = actualForDate(this.#stateLoaded ? this.#state.eaten : [], play, date, this.timezone)
      .filter((entry) => entry.at <= this.#now());
    return { date, day: this.#presentDay(day), actual, issues };
  }

  async #styleAction(opts = {}) {
    try {
      if (opts.action === 'list') return { ok: true, presets: LIFE_PRESETS, canApply: Boolean(this.#persist) };
      const preview = lifePresetPreview(this.cfg, opts.preset);
      if (opts.action === 'preview') return { ok: true, ...preview, canApply: Boolean(this.#persist) };
      if (opts.action !== 'apply') throw new Error('action 用 list/preview/apply。');
      if (!this.#persist) throw new Error('当前宿主没有提供保存配置的接口，预设尚未应用。');
      const patch = assertLifePresetRevision(this.cfg, opts.preset, opts.revision);
      if (Object.keys(patch).length) {
        const result = await this.#persist({ ...patch });
        if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未能保存生活设置。');
        Object.assign(this.cfg, patch);
        if (this.#inputCfg && typeof this.#inputCfg === 'object') Object.assign(this.#inputCfg, patch);
      }
      return { ok: true, preset: opts.preset, changed: Object.keys(patch), message: '生活设置已保存。已有日程和工作规则保持原样。' };
    } catch (err) { return { ok: false, message: msg(err), stale: err.code === 'LIFE_PRESET_REVISION_MISMATCH' }; }
  }

  async #todayData() {
    const now = this.#now();
    const z = zonedNow(this.timezone, now);
    const issues = [];
    const safeRead = async (key, load, fallback) => {
      try { return await load(); }
      catch (err) {
        const target = this.#recordTargets().find((item) => item.key === key);
        const inspected = target ? await inspectStoredJson(target.file, { allowArray: target.allowArray === true }) : {};
        issues.push({ key, label: target?.label ?? key, ...inspected, status: 'error', message: msg(err) });
        return fallback;
      }
    };
    const workSchedulingEnabled = await safeRead('workPolicy', () => this.#workSchedulingEnabled(), false);
    const today = await safeRead('today', () => readDay(this.dataDir, z.date), null);
    const tomorrow = await safeRead('tomorrow', () => readDay(this.dataDir, addDays(z.date, 1)), null);
    const play = await safeRead('play', async () => {
      const value = await readPlay(this.dataDir, z.date);
      return this.#freePendingSave?.date === z.date ? this.#freePendingSave : value ?? newPlay(z.date);
    }, newPlay(z.date));
    const threads = await safeRead('threads', () => readThreads(this.dataDir), { items: [] });
    for (const target of this.#recordTargets().filter((item) => ['state', 'combos'].includes(item.key))) {
      const status = await inspectStoredJson(target.file, { allowArray: target.allowArray === true });
      if (status.status === 'error' || (target.key === 'state' && !this.#stateLoaded)) {
        issues.push({ key: target.key, label: target.label, ...status, status: 'error' });
      }
    }
    let dates = [];
    try { dates = await listDays(this.dataDir, LIFE_KEEP_DAYS); }
    catch (err) { this.#host?.log?.warn?.('鱼的每一天：往期目录读取失败', { err: msg(err) }); }
    const recent = [];
    for (const date of dates) {
      try {
        const day = await readDay(this.dataDir, date);
        if (day) recent.push({ date, dayType: day.dayType?.name ?? '', title: day.title, mood: day.mood, count: day.items.length, source: day.source });
      } catch { /* 单个损坏往期不遮住整个生活首页；打开时仍会明确报错。 */ }
    }
    const i = findItem(today, z.minute);
    const slots = parseSlots(this.cfg?.lifeFreeSlots ?? DEFAULTS.lifeFreeSlots);
    // 用刚读到的 today，不用 #lifeToday 快照：面板这条路上日程可能刚被改过，
    // 拿旧快照会把「她刚定的饭点」显示成配置那组。
    const ownMeal = this.cfg?.mealSlotsByHer === false || !today?.mealSlots?.length ? null : today.mealSlots;
    const mealSlots = this.cfg?.mealReminder === false ? [] : effectiveMealSlots(this.cfg, ownMeal);
    const skippedSlots = Object.entries(play.skippedSlots ?? {});
    const freeEnabled = this.#freeOn() && !issues.some((issue) => issue.key === 'play');
    const todayWorkEvents = today?.items.filter(isWorkEvent) ?? [];
    // 复用调度判据，只在快照上试算：读首页既不消耗档位，也不清除真实 pending。
    const mealSnapshot = { ...this.#state, fired: { ...this.#state.fired }, pending: this.#state.pending ? { ...this.#state.pending } : null };
    const mealPlan = planTick(mealSnapshot, this.cfg, now, this.timezone, ownMeal);
    const nextMealSlot = parseSlots(mealSlots.join(',')).find(({ hm, min }) => min > z.minute && !mealSnapshot.fired[hm]);
    const mealSlot = ['fire', 'retry'].includes(mealPlan.action) ? mealPlan.slot
      : mealSnapshot.pending?.slot ?? nextMealSlot?.hm ?? '';
    // 先找仍可处理的档位，再用这一刻/那一档的日程解释睡眠或忙碌。
    const freePlan = planFreeTick(play, this.cfg, { nowMin: z.minute, kind: 'free' });
    const freeSlot = freePlan.action === 'fire' ? { hm: freePlan.slot, min: z.minute }
      : slots.find(({ hm, min }) => min > z.minute && !(hm in play.fired));
    const freeItem = freeSlot ? today?.items[findItem(today, freeSlot.min)] : null;
    const freeKind = classifyItem(freeItem);
    const latestFreeSkip = skippedSlots.reduce((latest, entry) =>
      !latest || entry[1].at >= latest[1].at ? entry : latest, null);
    const mealStatus = this.cfg?.mealReminder === false ? 'off'
      : !this.#stateLoaded ? 'unavailable'
      : this.#state.skippedDay === z.date ? 'paused'
      : !mealSlots.length ? 'unconfigured'
      : mealPlan.action === 'fire' ? (mealPlan.catchup ? 'catchUp' : 'due')
      : mealPlan.action === 'retry' ? 'retry'
      : mealSnapshot.pending ? 'waiting'
      : mealSlot ? 'scheduled' : 'finished';
    const freeStatus = !this.#freeOn() ? 'off'
      : !freeEnabled ? 'unavailable'
      : play.skipped ? 'paused'
      : !slots.length ? 'unconfigured'
      : !freeSlot ? 'finished'
      : freeKind === 'asleep' ? 'asleep'
      : freeKind === 'busy' ? (this.cfg?.lifeFreeBusyCall === true ? 'checkIn' : 'busy')
      : freePlan.action === 'fire' ? (freePlan.slot === '补' ? 'catchUp' : 'due')
      : 'scheduled';
    const eaten = this.#stateLoaded ? this.#state.eaten.filter((e) => dayIn(this.timezone, e.at) === z.date) : [];
    const actual = actualForDate(eaten, play, z.date, this.timezone).filter((entry) => entry.at <= now);
    return {
      enabled: this.#lifeOn(), date: z.date, tomorrowDate: addDays(z.date, 1), nowMinute: z.minute, nowHm: z.hm,
      timezone: this.timezone,
      nowItem: i >= 0 ? { ...today.items[i], displayCategory: categoryOf(today.items[i]) } : null,
      nowKind: classifyItem(i >= 0 ? today.items[i] : null),
      today: this.#presentDay(today), tomorrow: this.#presentDay(tomorrow), recent,
      upcoming: (today?.items ?? []).slice(i < 0 ? 0 : i + 1, (i < 0 ? 0 : i + 1) + 3)
        .map((item) => ({ ...item, displayCategory: categoryOf(item) })),
      freePlanSlots: this.#freePlanSlots(today, now),
      fillFreePending: Boolean(today?.freePlanRequest && now - today.freePlanRequest.at < REWRITE_COOLDOWN_MS
        && this.#freePlanSlots(today, now).length),
      fillFreeAvailable: this.#freePlanSlots(today, now).length > 0
        && (!today?.freePlanRequest || now - today.freePlanRequest.at >= REWRITE_COOLDOWN_MS),
      actual, threads, lifePresets: LIFE_PRESETS, canApplyLifePreset: Boolean(this.#persist), storageIssues: issues,
      pending: this.#stateLoaded ? this.#servedView() : null,
      together: this.#stateLoaded ? this.#togetherView() : null,
      planRetryAvailable: tomorrow?.source === 'pending' && now - tomorrow.generatedAt >= REWRITE_COOLDOWN_MS
        && now - (this.#lifeRewriteAt[tomorrow.date] ?? 0) >= REWRITE_COOLDOWN_MS,
      mealSlots,
      mealSlotsByHer: ownMeal !== null,
      reminders: {
        meal: { status: mealStatus, slot: mealSlot, source: ownMeal ? 'her' : 'config' },
        free: {
          status: freeStatus,
          slot: freeSlot?.hm ?? '',
          lastSkipped: freeEnabled && latestFreeSkip ? { slot: latestFreeSkip[0], doing: latestFreeSkip[1].doing } : null,
        },
      },
      workSchedulingEnabled,
      workSchedulingError: issues.some((issue) => issue.key === 'workPolicy'),
      work: today?.work === true,
      workConflicts: today?.work === false ? todayWorkEvents : [],
      retainedWork: {
        today: Boolean(today?.items.length && (today.work || todayWorkEvents.length)),
        tomorrow: Boolean(tomorrow?.items.length && (tomorrow.work || tomorrow.items.some(isWorkEvent))),
      },
      workUndoAvailable: Boolean(today?.workUndo && today.workUndo.expected === workScheduleKey(today)),
      tomorrowWritten: Boolean(tomorrow?.items?.length),
      eatenToday: eaten.map((e) => ({ at: e.at, name: e.name || e.id, by: e.by, bite: e.bite === true })),
      free: {
        enabled: this.#freeOn() && !issues.some((issue) => issue.key === 'play'),
        manualAvailable: this.#lifeOn() && !issues.some((issue) => issue.key === 'play'),
        slots: slots.map((s) => s.hm), done: play.done,
        skipped: play.skipped, next: this.#freeOn() ? nextFreeSlotText(play, this.cfg, z.minute) : '',
        busyCall: this.cfg?.lifeFreeBusyCall === true,
        skippedSlots: Object.entries(play.skippedSlots ?? {}).map(([slot, v]) => ({ slot, doing: v.doing })).sort((a, b) => a.slot.localeCompare(b.slot)),
      },
    };
  }

  async #invoke(panel, method, args) {
    this.#ensureStarted();
    if (method === 'viewState' && ['today', 'menu', 'together', 'combo', 'history'].includes(panel)) {
      const now = this.#now();
      return { ok: true, scope: this.#uiScope, date: dayIn(this.timezone, now), timezone: this.timezone };
    }
    if (!this.#stateLoaded && panel !== 'today') throw new Error('吃过的记录读取失败；请到今天面板恢复。');
    const p = panelText(this.language);

    if (panel === 'combo') {
      switch (method) {
        case 'list': {
          const all = await this.#allCombos();
          const [opts] = args;
          const resolve = !opts || opts.resolve !== false;
          // 面板把每张卡的种子先算好、整张表传进来（`{ [comboId]: seed }`）：
          // 它预览时用的和「端这一桌」用的是同一颗。缺省（不给 seeds）仍走
          // `<comboId>|panel`，feast_combos 这类只读调用方行为不变。
          const seeds = opts && typeof opts === 'object' && opts.seeds && typeof opts.seeds === 'object'
            ? opts.seeds
            : null;
          const card = (c) => this.#panelCombo(c, resolve, typeof seeds?.[c.id] === 'string' ? seeds[c.id] : '');
          // items 是给"攒一桌"那块用的：勾选要按名字搜全库，所以和菜单面板一样给全量。
          // 不带 items 的话攒桌区只能按类别翻，搜不了「花椒」这种。
          return {
            pending: this.#servedView(),
            presets: all.filter((c) => c.kind === 'preset').map(card),
            custom: all.filter((c) => c.kind === 'custom').map(card),
            max: MAX_TABLE,
            total: this.#lib.dishes.length,
            cuisines: this.#lib.cuisines,
            categories: this.#lib.categories,
            categoryCuisines: this.#lib.categoryCuisines,
            items: filterMenuDishes(this.#lib, this.#state, {}, this.#now()).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              region: d.region, keywords: d.keywords, tasteTags: topTasteTags(d.taste, 2),
            })),
          };
        }
        case 'save': {
          const [raw] = args;
          // 先按原始输入查"同一道菜出现两次"——normalizeCombo 会去重，
          // 等它跑完就永远看不出重复了，那成了替主人悄悄改桌。
          const rawIds = Array.isArray(raw?.dishes) ? raw.dishes : [];
          if (new Set(rawIds).size !== rawIds.length) {
            return { ok: false, message: '同一道菜在一桌里出现了两次。' };
          }
          const c = normalizeCombo(raw);
          const problem = c ? comboProblem(c, this.#lib) : '这一桌得起个名字。';
          if (problem) return { ok: false, message: problem };
          const list = await this.#loadCombos();
          const taken = new Set([...list.map((x) => x.id), ...PRESETS.map((x) => x.id)]);
          const now = this.#now();
          const existing = raw?.id ? list.find((x) => x.id === raw.id) : null;
          if (existing) {
            const changed = { ...existing, name: c.name, desc: c.desc, dishes: c.dishes, updatedAt: now };
            await this.#saveCombos(list.map((item) => item === existing ? changed : item));
            return { ok: true, message: `改好了：${c.name}`, combo: this.#panelCombo(changed, true) };
          }
          const id = comboIdFrom(c.name, taken);
          const made = { ...c, id, createdAt: now, updatedAt: now };
          await this.#saveCombos([...list, made]);
          return { ok: true, message: `存下来了：${c.name}`, combo: this.#panelCombo(made, true) };
        }
        case 'remove': {
          const [id] = args;
          const list = await this.#loadCombos();
          const left = list.filter((c) => c.id !== String(id ?? ''));
          if (left.length === list.length) return { ok: false, message: '没有这一桌。' };
          await this.#saveCombos(left);
          return { ok: true, message: '删掉了。' };
        }
        case 'serve': {
          // 端一张桌：预设 / 自定义 / 面板上现勾的几道，都走这里。
          const [opts] = args;
          const o = opts && typeof opts === 'object' ? opts : {};
          let combo = null;
          let dishes = null;
          const missing = [];

          // 面板上现勾的那几道：直接按 id 端，不走槽位现配。
          // 勾选是主人当场定的，再按槽位重配一遍就成了"端过去跟你挑的不一样"。
          const hand = Array.isArray(o.dishes) ? o.dishes.filter((x) => typeof x === 'string') : [];
          if (hand.length) {
            const picked = hand.map((id) => this.#lib.byId.get(id)).filter(Boolean);
            if (!picked.length) return { ok: false, message: '这几道菜库里都没有。' };
            combo = {
              id: o.id ?? 'hand-picked',
              name: typeof o.name === 'string' && o.name.trim() ? o.name.trim() : '现勾的一桌',
              kind: 'custom',
              dishes: picked.map((d) => d.id),
            };
            dishes = picked;
          } else {
            if (o.id) {
              const all = await this.#allCombos();
              combo = findCombo(all, o.id) ?? findPreset(o.id);
            }
            if (!combo) {
              combo = adhocCombo({
                size: o.size ?? this.#cfgNumber('comboSize', 1, 12),
                cuisine: o.cuisine ?? '',
              });
            }
            // 种子由面板给（它预览时用的同一个），这样"看到的就是端过去的"。
            const seed = typeof o.seed === 'string' && o.seed ? o.seed
              : `${combo.id}|${dayIn(this.timezone, this.#now())}`;
            const r = this.#resolve(combo, seed);
            dishes = r.dishes;
            missing.push(...r.missing);
          }

          if (!dishes.length) {
            return { ok: false, message: `这一桌配不出菜来${missing.length ? `：${missing.join('；')}` : ''}。` };
          }
          const r = await this.feedCombo(combo, dishes, '');
          return { ...r, missing };
        }
        default:
          return { ok: false, message: `套餐面板没有这个方法：${method}` };
      }
    }

    if (panel === 'together') {
      switch (method) {
        case 'list': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const items = filterMenuDishes(this.#lib, this.#state, f, this.#now());
          const cap = clampInt(f.limit, 1, 60, 24);
          const offset = clampInt(f.offset, 0, items.length, 0);
          await this.#togetherSettle();
          return {
            together: this.#togetherView(),
            pending: this.#servedView(),
            total: this.#lib.dishes.length,
            matched: items.length,
            offset,
            cuisines: this.#lib.cuisines,
            categories: this.#lib.categories,
            items: items.slice(offset, offset + cap).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              tasteTags: topTasteTags(d.taste, 2),
            })),
          };
        }
        case 'suggest': {
          const [options] = args;
          const opts = options && typeof options === 'object' ? options : {};
          await this.#togetherSettle();
          const onTable = servedRemaining(this.#state);
          const excludeIds = [
            ...onTable,
            ...(Array.isArray(opts.exclude) ? opts.exclude.slice(0, 24).map(String) : []),
          ];
          const items = recommendMenuDishes(this.#lib, this.#state, {
            limit: clampInt(opts.count, 1, 6, 6),
            cap: 6,
            nowMs: this.#now(),
            rng: this.#random,
            excludeIds,
            maxPerCategory: 2,
          }).map((d) => ({
            id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
            tasteTags: topTasteTags(d.taste, 2),
            eaten: eatCount(this.#state, d.id),
          }));
          return {
            ok: true,
            together: this.#togetherView(),
            pending: this.#servedView(),
            total: this.#lib.dishes.length,
            items,
          };
        }
        case 'feed': {
          const [id] = args;
          return await this.feedDish(id);
        }
        case 'invite': {
          const [opts] = args;
          return await this.inviteTogether(opts && typeof opts === 'object' ? opts.note ?? '' : '');
        }
        case 'bite': {
          const [id] = args;
          return await this.biteTogether(id);
        }
        case 'take': {
          const [opts] = args;
          return await this.takeTogether(opts && typeof opts === 'object' ? opts : {});
        }
        case 'accept': return await this.acceptTogether();
        case 'decline': return await this.declineTogether();
        case 'reply': {
          const [opts] = args;
          const ok = !opts || typeof opts !== 'object' ? true : opts.ok !== false;
          return await this.replyTogether(ok);
        }
        case 'end': return await this.endTogether();
        default:
          return { ok: false, message: `一起吃饭面板没有这个方法：${method}` };
      }
    }

    if (panel === 'menu') {
      switch (method) {
        case 'list': {
          const [filter] = args;
          const f = filter && typeof filter === 'object' ? filter : {};
          const items = filterMenuDishes(this.#lib, this.#state, f, this.#now());
          // 上限跟着库走：面板一次要全部菜，库涨到 200/300 道时不该有一截被悄悄截掉。
          // 那个 400 是硬顶（面板一屏画不下这么多卡），不是默认值。
          const cap = clampInt(f.limit, 1, Math.max(400, items.length), items.length);
          // 顺手把到点的邀请/该散的一顿收掉（惰性）：面板一读就是新的。
          await this.#togetherSettle();
          return {
            total: this.#lib.dishes.length,
            matched: items.length,
            cuisines: this.#lib.cuisines,
            categories: this.#lib.categories,
            categoryCuisines: this.#lib.categoryCuisines,
            items: items.slice(0, cap).map((d) => ({
              id: d.id, name: d.name, cuisine: d.cuisine, category: d.category,
              region: d.region, keywords: d.keywords, serving: d.serving,
              tasteTags: topTasteTags(d.taste, 2),
              // 0.7.2：不再带 taste。卡片画不出九维条，只有详情页用，
              // 800 道一次性带上是 61KB 的死重量，每翻一次菜单都付一遍。
              eaten: eatCount(this.#state, d.id),
            })),
            pending: this.#servedView(),
            together: this.#togetherView(),
          };
        }
        case 'dish': {
          const [id] = args;
          const d = this.#lib.byId.get(String(id ?? ''));
          if (!d) return { ok: false, message: `没有这道菜：${id}` };
          return { ok: true, dish: this.#panelDish(d), pending: this.#servedView() };
        }
        case 'recommend': {
          const [filter] = args;
          const dishes = recommendMenuDishes(this.#lib, this.#state, { ...(filter && typeof filter === 'object' ? filter : {}), nowMs: this.#now(), rng: this.#random });
          return { ok: true, items: dishes.map((dish) => ({ id: dish.id, name: dish.name, cuisine: dish.cuisine, category: dish.category })) };
        }
        case 'random': {
          const [filter] = args;
          const pool = filterMenuDishes(this.#lib, this.#state, filter && typeof filter === 'object' ? filter : {}, this.#now());
          const d = pickOne(this.#lib, { rng: this.#random, pool });
          if (!d) return { ok: false, message: '这个筛选下没有菜。' };
          return { ok: true, dish: this.#panelDish(d) };
        }
        case 'pending': {
          return { pending: this.#servedView() };
        }
        case 'retract': {
          // 端错了能收回：0.7.1 只能等 ownerFeedTTL 到点自己收走。
          // 不推事件——她要是不在，撤回本身就是无声的；她真要问，主人自己在聊天里说一句。
          const state = this.#stateDraft();
          const s = state.served;
          if (!s?.ids?.length) return { ok: false, message: '现在没有摆在她面前的菜。' };
          const names = s.ids.map((id) => this.#lib.byId.get(id)?.name ?? id);
          state.served = null;
          await this.#save(state);
          this.#host?.log?.info?.('鱼的每一天：主人把端过去的菜收回去了', { ids: s.ids });
          return {
            ok: true,
            message: `收回来了：${names.join('、')}`,
            pending: this.#servedView(),
          };
        }
        case 'feed': {
          const [id] = args;
          return await this.feedDish(id);
        }
        // ---- 陪主人吃饭（会话条上那几个动作都在菜单面板上） ----
        case 'together': {
          await this.#togetherSettle();
          return { together: this.#togetherView() };
        }
        case 'invite': {
          const [opts] = args;
          return await this.inviteTogether(opts && typeof opts === 'object' ? opts.note ?? '' : '');
        }
        case 'bite': {
          const [id] = args;
          return await this.biteTogether(id);
        }
        case 'take': {
          const [opts] = args;
          return await this.takeTogether(opts && typeof opts === 'object' ? opts : {});
        }
        case 'accept': {
          return await this.acceptTogether();
        }
        case 'decline': {
          return await this.declineTogether();
        }
        case 'reply': {
          const [opts] = args;
          const ok = !opts || typeof opts !== 'object' ? true : opts.ok !== false;
          return await this.replyTogether(ok);
        }
        case 'end': {
          return await this.endTogether();
        }
        default:
          return { ok: false, message: `菜单面板没有这个方法：${method}` };
      }
    }

    if (panel === 'today') {
      switch (method) {
        case 'list': return await this.#todayData();
        case 'calendar': {
          try { return await this.#calendarMonth(args[0]); }
          catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'review': return { ok: true, ...await this.#reviewDay(this.#lifeDate(args[0] ?? 'today', this.#now())) };
        case 'style': return await this.#styleAction(args[0]);
        case 'fillFree': return await this.#lifeFillFree();
        case 'recovery': return await this.#recovery(args[0]);
        case 'thread': {
          try { return await this.#threadAction(args[0]); }
          catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'day': {
          const [raw] = args;
          const date = this.#lifeDate(raw, this.#now());
          if (!date) return { ok: false, message: '日期用 today / tomorrow 或 YYYY-MM-DD。' };
          return { ok: true, day: this.#presentDay(await readDay(this.dataDir, date)) };
        }
        case 'plan': {
          if (!this.#lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          try {
            return { ok: true, message: await this.#lifeAskAgain(this.#now(), { retry: args[0]?.retry === true }) };
          } catch (err) {
            return { ok: false, message: `邀请未发送：${msg(err)}。可以重新尝试。` };
          }
        }
        case 'adjust': {
          const [opts] = args;
          // 主人可修正过去的计划；此操作不写入实际活动记录。
          const out = await this.#lifeAdjustTool(opts ?? {}, { fromOwner: true });
          return { ok: !out.failed, message: out.text };
        }
        case 'workPolicy': {
          const enabled = args[0]?.enabled;
          if (typeof enabled !== 'boolean') return { ok: false, message: '请指定是否启用工作排程。' };
          try {
            // 规则与每日记录分开保存：跨天、重启和清空日程都不会重置。
            await this.#workSchedulingEnabled();
            await mkdir(dirname(this.#workPolicyFile()), { recursive: true });
            await writeStoredJson(this.#workPolicyFile(), { enabled });
            return { ok: true, message: enabled
              ? '已恢复工作类日型的原有权重，之后按原规则安排。'
              : '已关闭工作排程：之后所有上班类日型（上班日、加班日、摸鱼日、居家轻办公日）的权重为 0，直到重新开启。已有日程保留。' };
          } catch (err) { return { ok: false, message: msg(err) }; }
        }
        case 'work': {
          // 面板上翻「今天上不上班」。走的是和她同一个窄口子（feast_life_day 那条路），
          // 所以规矩只有一份：日程没有就不凭空造一天、只动 work 和 mealSlots 两件事。
          const [opts] = args;
          const raw = opts && typeof opts === 'object' ? opts : {};
          const date = this.#lifeDate(raw.date ?? 'today', this.#now());
          if (!date) return { ok: false, message: '日期用 today / tomorrow 或 YYYY-MM-DD。' };
          if (!this.#lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          const day = await readDay(this.dataDir, date);
          if (!day?.items?.length) return { ok: false, message: `${dateLabel(date)}还没有日程，可以先请她写，或等她写。` };
          if (raw.action === 'undo') {
            if (await this.#workBlocked(date, this.#now())
              && (day.workUndo?.work || day.workUndo?.items?.some((item) => this.#isScheduledWork(item)))) {
              return { ok: false, message: '工作排程已关闭，请先重新开启，再恢复工作安排。' };
            }
            if (!day.workUndo || day.workUndo.expected !== workScheduleKey(day)) {
              return { ok: false, message: '日程已有后续修改或没有可撤销的关闭操作，不能覆盖现在的安排。' };
            }
            const restored = cleanDay({
              ...day, work: day.workUndo.work, dayType: day.workUndo.dayType,
              items: day.workUndo.items, workUndo: null,
              changes: [...day.changes, { at: this.#now(), by: 'owner', note: '撤销关闭上班' }],
            }, date, { types: this.#lifeDayTypes() });
            await this.#commitLifeDay(restored, this.#now());
            return { ok: true, message: '已撤销关闭上班，饭点及其他记录保留。' };
          }
          if (typeof raw.work !== 'boolean') return { ok: false, message: '要说清今天上不上班。' };
          if (raw.action === 'preview') {
            return { ok: true, affected: raw.work ? [] : day.items.filter(isWorkEvent), revision: workScheduleKey(day) };
          }
          if (raw.revision !== undefined && raw.revision !== workScheduleKey(day)) {
            return { ok: false, message: '日程已经变化，请重新预览后再关闭上班。' };
          }
          const out = await this.#lifeDayTool({ date, work: raw.work });
          if (out.failed) return { ok: false, message: out.text };
          this.#host?.log?.info?.('鱼的每一天：主人改了今天上不上班', { date, work: raw.work });
          return { ok: true, message: raw.work ? '好了，今天按上班过。' : '好了，今天按不上班过。' };
        }
        case 'freeSkip': {
          // 面板上替她说「今天先别叫了」。以前只有 feast_life_skip 工具，主人点不到。
          if (!this.#lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          try {
            await this.#skipFreeReminder(this.#now());
          } catch (err) {
            return { ok: false, message: msg(err) };
          }
          this.#host?.log?.info?.('鱼的每一天：主人替她把今天剩下的档停了');
          return { ok: true, message: '好了，今天剩下的档不叫了。她随时能自己动。' };
        }
        case 'freeStart': {
          // 面板上替她说「现在就想动」。回执就是她开始用那套例子，不派任务。
          if (!this.#lifeOn()) return { ok: false, message: '「她的一天」现在关着。' };
          const now = this.#now();
          const play = await this.#freePlay(now);
          const { item, kind, where } = this.#lifeNow(now);
          const rawMenu = typeof this.cfg?.lifeFreeMenu === 'string' && this.cfg.lifeFreeMenu.trim()
            ? this.cfg.lifeFreeMenu
            : String(DEFAULTS.lifeFreeMenu);
          // 面板这条通道也不等 tick：现读一次再拼，免得刚装完娱乐时间这里还没刷新。
          await this.#refreshFunInstalled();
          await this.#refreshMapInstalled();
          const menu = linkedMenu(rawMenu, this.#funInstalled, this.#mapInstalled, this.cfg);
          const wshort = weatherShort(this.#weather);
          const whint = weatherFreeHint(this.#weather?.ok ? this.#weather.kind : null);
          // 主人替她开口，也不能替她撒谎：周一下午三点说「现在是你自己的时间」，
          // 和日程里写的「上班」自相矛盾。这里只把此刻的事实说出来，不拦她。
          const at = where || (item?.activity ?? '');
          const head = kind === 'free' || kind === 'none'
            ? '【鱼的每一天 · 你自己的时间】主人说，这会儿你想干点什么就去吧。'
            : kind === 'asleep'
              ? `【鱼的每一天 · 你自己的时间】主人说，这会儿你想干点什么就去吧。（日程里这会儿你在${item?.activity ?? '睡觉'}）`
              : `【鱼的每一天 · 有点儿空】主人说，这会儿你想干点什么就去吧。（日程里这会儿你在${at || '忙'}，手头的事不用撂下）`;
          if (!this.#host?.pushEvent) throw new Error('宿主没有 pushEvent');
          const result = await this.#host.pushEvent({
            type: EVENT_LIFE_FREE,
            source: this.id,
            senderKey: 'feast-life-free',
            origin: 'internal',
            ts: new Date(now).toISOString(),
            text: [
              head,
              `今天已经记了 ${play.done.length} 件。`,
              ...(wshort ? [`外面这会儿：${wshort}。`] : []),
              '想做什么都行，下面只是个例子，不照着也行：',
              menu,
              ...(whint ? [whint] : []),
              storyLinkOn(this.#funInstalled, this.cfg) ? STORY_RECORD_TAIL : '做完随手用 feast_life_play 记一笔。',
            ].join('\n'),
            meta: { reason: 'owner-start', kind },
          }, { deliver: true, trigger: 'flush' });
          if (result === false || result?.ok === false) throw new Error(result?.message || '宿主未确认自由时间推送成功');
          return { ok: true, message: '行，这会儿就由她自己安排。' };
        }
        default:
          return { ok: false, message: `今天面板没有这个方法：${method}` };
      }
    }

    if (panel === 'history') {
      switch (method) {
        case 'list': {
          const state = this.#state;
          const profile = tasteProfile(this.#lib, state);
          // 「尝过的菜」要的是**认识多少道**，不是「吃得最多的前 12 道」。
          // 0.7.2 修：面板拿 top.length 当这个数，于是永远最多显示 12（实测吃 20 道也只显示 12）。
          const known = Object.keys(state.counts).length;
          const top = Object.entries(state.counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 12)
            .map(([id, n]) => ({ id, name: this.#lib.byId.get(id)?.name ?? id, n }));
          return {
            total: state.eaten.length,
            today: state.eaten.filter((e) => dayIn(this.timezone, e.at) === dayIn(this.timezone, this.#now())).length,
            known,
            recent: recentEaten(state, 40).map((e) => ({
              id: e.id, name: e.name || e.id, at: e.at, by: e.by, miss: e.miss === true,
              bite: e.bite === true,
            })),
            top,
            profile,
            reactions: state.reactions.slice(-12).reverse(),
          };
        }
        default:
          return { ok: false, message: `历史面板没有这个方法：${method}` };
      }
    }

    throw new Error(`鱼的每一天没有这个面板：${panel}`);
  }

  // -------------------------------------------------------------------------
  // 生命周期
  // -------------------------------------------------------------------------

  async start(host) {
    if (this.#started) return;
    this.#host = host;
    await this.#ensureConfigSection();
    this.#lib = await loadDishes(host?.log);
    try {
      this.#state = await this.#load();
      this.#stateLoaded = true;
    } catch (err) {
      this.#stateLoaded = false;
      this.#state = newState(dayIn(this.timezone, this.#now()));
      host?.log?.warn?.('鱼的每一天：吃过的记录读取失败，已停用吃饭写入，请到今天面板恢复', { err: msg(err) });
    }
    this.#started = true;
    this.#promptOverrideHint = this.#promptOverrideNotice();
    if (this.#promptOverrideHint) host?.log?.warn?.(this.#promptOverrideHint);
    // envPromptVars() 是同步的：启动就得把今天/明天读进内存。
    // 落占位与推事件在 #lifeEnsure 里，重启幂等，不会重复叫她写同一天。
    try {
      await this.#lifeEnsure(this.#now());
      // 自由时间的记录也先读进来：状态行和面板要用，别等到第一拍 tick 才读。
      await this.#freePlay(this.#now());
    } catch (err) {
      host?.log?.warn?.('鱼的每一天：她的一天没读进来', { err: msg(err) });
    }
    // 娱乐时间装没装也先看一次：feast_life_start 是同步工具，等不到 tick 那一拍。
    // 「她的一天」关着时 #lifeEnsure 会提前 return，所以这里单独补一次。
    try {
      await this.#refreshFunInstalled();
      await this.#refreshMapInstalled();
    } catch (err) {
      host?.log?.warn?.('鱼的每一天：娱乐时间/小地图联动没读到', { err: msg(err) });
    }
    // 启动就先取一次真实天气：envPromptVars() 是同步的，前缀重建时得有内存快照可读。
    // 取不到就保持「不提天气」，下一拍 tick 再试。
    try {
      await this.#refreshWeather(this.#now());
    } catch (err) {
      host?.log?.warn?.('鱼的每一天：启动时天气没取到', { err: msg(err) });
    }
    host?.log?.info?.('鱼的每一天已启动', {
      dishes: this.#lib.dishes.length,
      cuisines: this.#lib.cuisines.length,
      bad: this.#lib.bad,
      eaten: this.#state.eaten.length,
    });
    if (this.#lib.bad) host?.log?.warn?.(`鱼的每一天：跳过了 ${this.#lib.bad} 条坏数据`);

    // 启动后先看一拍（应用可能刚过饭点），之后按 tickSec 看表。
    this.#timer = this.#setInterval(() => { void this.#serial(() => this.#tick()); }, this.#tickMs());
    this.#setTimeout(() => { void this.#serial(() => this.#tick()); }, 2000);
  }

  async stop() {
    if (this.#timer) {
      this.#clearInterval(this.#timer);
      this.#timer = null;
    }
    this.#started = false;
    this.#lifeSegment = null;
    await this.#serial(async () => {
      await this.#flushFreeReminder();
      try { await this.#save(); } catch { /* 停的时候存不上就算了 */ }
    });
    this.#host = null;  }
}
