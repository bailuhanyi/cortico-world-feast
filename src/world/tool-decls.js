import { ACTIVITY_CATEGORIES } from '../life/kind.js';

const ACTIONS = ['like', 'ok', 'dislike'];

export const FEAST_TOOL_DECLS = [
  {
    name: 'feast_menu',
    tags: ['read', 'snapshot'],
    description: '看菜单：按条件筛选，无条件给两套套餐和分类单点。',
    parameters: {
      type: 'object',
      properties: {
        cuisine: { type: 'string', description: '菜系' },
        category: { type: 'string', description: '类别' },
        keyword: { type: 'string', description: '标签' },
        query: { type: 'string', description: '搜菜名/产地/食材' },
        quick: { type: 'string', enum: ['all', 'liked', 'untried', 'recent'] },
        recommend: { type: 'boolean', description: 'true=换口味推荐最多3道' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_eat',
    tags: ['write'],
    description: '吃菜记账；dishes一次多道，dish留空吃桌上下一道或随机。',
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
    description: '查菜品完整档案（不记吃过）。',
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
        note: { type: 'string', description: '具体感受' },
        dish: { type: 'string', description: '留空=刚吃的' },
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
        combo: { type: 'string', description: '套餐名/id' },
        dishes: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 12, description: '1–12道准确菜名/id，互斥其他' },
        size: { type: 'integer', minimum: 1, maximum: 12 },
        cuisine: { type: 'string' },
        eat: { type: 'boolean', description: 'true=整桌直接吃完记账，默认false仅摆桌' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'feast_together',
    tags: ['write'],
    description: 'invite聊天开口(日限按配置0–5次)；feed分一口不算自己吃；end散桌。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['invite', 'feed', 'end'] },
        dish: { type: 'string', description: 'feed菜名/id' },
        note: { type: 'string' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_now',
    tags: ['read', 'snapshot'],
    description: '查此刻安排与前后打算（非完成记录）。',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'feast_life_view',
    tags: ['read'],
    description: '查某日全天计划（非完成记录）。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'today/tomorrow/YYYY-MM-DD' },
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
    description: '覆盖指定时段；activity留空取消。禁改已过时段，改完直接说决定。开启或切换当下活动时，若当前会话存在 fun_home_room 工具，可顺手同步对应姿势与简短备注；同一活动延续不重复调，无该工具则跳过。',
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
    description: '记录刚做的事与细节（任意活动，可选）。',
    parameters: {
      type: 'object',
      properties: {
        activity: { type: 'string' },
        note: { type: 'string' },
        sourceRef: { type: 'string', description: '可选来源键，如行程 id/runId；trim 后非空时，对当日仍保留的同来源记录去重，空值照常追加。' },
      },
      required: ['activity'],
      additionalProperties: false,
    },
  },
  {
    name: 'feast_life_thread',
    tags: ['write'],
    description: '跨天小事：list看进行中，add记打算，done/drop按id结束；不从日程推断完成。',
    parameters: {
      type: 'object', properties: {
        action: { type: 'string', enum: ['list', 'add', 'done', 'drop'] },
        history: { type: 'boolean', description: 'list时true含历史' },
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
    description: '主动开始活动，获取例子与记账法（跳过后可用）。开启或切换当下活动时，若当前会话存在 fun_home_room 工具，可顺手同步对应姿势与简短备注；同一活动延续不重复调，无该工具则跳过。',
    parameters: {
      type: 'object',
      properties: {
        mood: { type: 'string' },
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
        date: { type: 'string', description: 'today/tomorrow/YYYY-MM-DD' },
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
