import { ACTIVITY_CATEGORIES } from '../life/kind.js';
import { notePlaces } from '../household.js';

const ACTIONS = ['like', 'ok', 'dislike'];

export const FEAST_TOOL_DECLS = [
  {
    name: 'feast_menu',
    tags: ['read', 'snapshot'],
    description: '筛菜，留空看套餐和分类。',
    parameters: {
      type: 'object',
      properties: {
        cuisine: { type: 'string' },
        category: { type: 'string' },
        keyword: { type: 'string' },
        query: { type: 'string' },
        quick: { type: 'string', enum: ['all', 'liked', 'untried', 'recent'] },
        recommend: { type: 'boolean', description: 'true=换口味推荐最多3道' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_eat',
    tags: ['write'],
    description: '吃菜记账；留空吃桌上下一道或随机。',
    parameters: {
      type: 'object',
      properties: {
        dish: { type: 'string', description: '菜名/id' },
        dishes: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 12, description: '一次吃多道（与dish互斥）' },
        cuisine: { type: 'string' },
        keyword: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_taste',
    tags: ['read'],
    description: '查菜品，不记账。',
    parameters: {
      type: 'object',
      properties: {
        dish: { type: 'string', description: '菜名/id' },
      },
      required: ['dish'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_history',
    tags: ['read', 'snapshot'],
    description: '查饮食记录、口味均值与明确偏好。',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'feast_reaction',
    tags: ['write'],
    description: '记吃完的真实反应；dish留空评刚吃的，新意见覆盖旧偏好。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ACTIONS },
        note: { type: 'string' },
        dish: { type: 'string' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_skip',
    tags: ['write'],
    description: '跳过今天剩余饭点提醒（仍可自吃）。',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_combos',
    tags: ['read', 'snapshot'],
    description: '看内置与保存的套餐。',
    parameters: {
      type: 'object',
      properties: {
        resolve: { type: 'boolean', description: 'false=只列套餐名' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_combo',
    tags: ['write'],
    description: '选套餐或搭桌：默认摆桌，eat:true直接吃完；combo/dishes/size+cuisine三选一。',
    parameters: {
      type: 'object',
      properties: {
        combo: { type: 'string' },
        dishes: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 12 },
        size: { type: 'integer', minimum: 1, maximum: 12 },
        cuisine: { type: 'string' },
        eat: { type: 'boolean' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_together',
    tags: ['write'],
    description: 'invite聊天邀请，feed分一口，end散桌。look查留食，wish写想吃的dish，keep留dish可附note，bring取用，note留纸条。window仅纸条。when本地YYYY-MM-DD HH:mm揭晓。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['invite', 'feed', 'end', 'look', 'wish', 'keep', 'bring', 'note'] },
        dish: { type: 'string' },
        note: { type: 'string' },
        place: { type: 'string', enum: notePlaces },
        half: { type: 'boolean' },
        when: { type: 'string' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_now',
    tags: ['read', 'snapshot'],
    description: '核对当前活动、计划与经历。',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'feast_life_view',
    tags: ['read'],
    description: '查某日全天计划（非完成记录）。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_plan',
    tags: ['write'],
    description: '提交全天计划：items连续覆盖00:00–24:00；非任务，无需复述。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD，默认明天' },
        dayType: { type: 'string' },
        work: { type: 'boolean' },
        mealSlots: { type: 'array', maxItems: 4, items: { type: 'string' } },
        title: { type: 'string' },
        mood: { type: 'string' },
        items: {
          type: 'array',
          minItems: 2,
          items: {
            type: 'object',
            properties: {
              start: { type: 'string' },
              end: { type: 'string' },
              activity: { type: 'string' },
              category: { type: 'string', enum: ACTIVITY_CATEGORIES },
              location: { type: 'string' },
              detail: { type: 'string' },
              scene: { type: 'string', maxLength: 40 },
              outfit: { type: 'string' },
              props: { type: 'array', items: { type: 'string' } },
              with: { type: 'array', items: { type: 'string' } },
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
    description: '覆盖未过时段，直接说决定。切换活动时如有fun_home_room可同步姿势与短备注，不重复调。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD，默认今天' },
        start: { type: 'string' },
        end: { type: 'string' },
        activity: { type: 'string', description: '留空=取消' },
        category: { type: 'string', enum: ['', ...ACTIVITY_CATEGORIES] },
        fillRequest: { type: 'string', description: '补充空闲请求编号' },
        location: { type: 'string' },
        detail: { type: 'string' },
        scene: { type: 'string', maxLength: 40 },
      },
      required: ['start', 'end'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_play',
    tags: ['write'],
    description: '记实，可带threadId。phase续/暂停/结束当次。piece用note存原文或实得纪念品名。',
    parameters: {
      type: 'object',
      properties: {
        activity: { type: 'string' },
        note: { type: 'string' },
        threadId: { type: 'string' },
        phase: { type: 'string', enum: ['continue', 'pause', 'end'] },
        piece: { type: 'string', enum: ['writing', 'souvenir'] },
        nowLocation: { type: 'string', maxLength: 30, description: '实际地点，到家填「家」' },
        sourceRef: { type: 'string', description: '行程id/runId防重' },
      },
      required: ['activity'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_thread',
    tags: ['write'],
    description: 'list查小事，add记打算。propose邀请，when用本地YYYY-MM-DD HH:mm/rain/later。按id：agree答应主人，move改期待确认，done确实完成，drop放下。',
    parameters: {
      type: 'object', properties: {
        action: { type: 'string', enum: ['list', 'add', 'done', 'drop', 'propose', 'agree', 'move'] },
        history: { type: 'boolean' },
        when: { type: 'string' },
        text: { type: 'string', maxLength: 120 },
        id: { type: 'string' },
      }, required: ['action'], additionalProperties: false,
    },
  },
  {
    name: 'feast_life_skip',
    tags: ['write'],
    description: '跳过今天剩余自由时间提醒（仍可自发活动）。',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_start',
    tags: ['write'],
    description: '居家开始或换活动填activity，可带threadId。出发或到家只填destination。留空给建议。可同步fun_home_room。',
    parameters: {
      type: 'object',
      properties: {
        mood: { type: 'string' },
        activity: { type: 'string', maxLength: 80 },
        threadId: { type: 'string' },
        destination: { type: 'string', minLength: 1, maxLength: 30 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_day',
    tags: ['write'],
    description: '定某天上不上班与几点吃；不上班将工作段转为自由安排。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string' },
        work: { type: 'boolean' },
        mealSlots: { type: 'array', maxItems: 4, items: { type: 'string' }, description: 'HH:MM，空数组=默认' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_style', tags: ['read', 'write'],
    description: '生活提醒预设：list/preview，仅按用户要求apply(带revision)。',
    parameters: { type: 'object', properties: {
      action: { type: 'string', enum: ['list', 'preview', 'apply'] },
      preset: { type: 'string', enum: ['quiet', 'daily', 'lively'] },
      revision: { type: 'string' },
    }, required: ['action'], additionalProperties: false },
  },
];
