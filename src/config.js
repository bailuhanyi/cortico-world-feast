/**
 * 鱼的每一天的配置段与文案。
 *
 * 段名是 `config.json` 的 `worlds.feast`。WebUI 热改就地写这个对象，
 * World 每次用时现读，所以这里只有默认值与 schema，不持有副本。
 */

export const ID = 'feast';
export const LABEL = '鱼的每一天';

/** 饭点提醒用的事件类型；也是 describe 里对外的名字。 */
export const EVENT_MEAL = 'feast.meal';
/** 主人端了一道菜过来。 */
export const EVENT_FEED = 'feast.feed';
/** 0.6.0：主人端了一桌菜过来（几道，不是一道）。 */
export const EVENT_TABLE = 'feast.table';
/** 0.6.0：「陪主人吃饭」的一切——邀请、喂一口、主人自己吃了什么、回喂的回应、散桌。 */
export const EVENT_TOGETHER = 'feast.together';
/** 0.7.0：「她的一天」——每晚请她自己写明天。 */
export const EVENT_LIFE_PLAN = 'feast.life.plan';
/** 0.7.0：时段切换时搭车补一句「这会儿在做什么」。 */
export const EVENT_LIFE_MOMENT = 'feast.life.moment';
/** 0.7.0：到她自己的时间——叫醒她，让她挑一件事做。 */
export const EVENT_LIFE_FREE = 'feast.life.free';

/** `worlds.feast` 段的默认值；`enabled` 由框架的 World 开关管理。 */
export const DEFAULTS = Object.freeze({
  enabled: false,
  /** 饭点提醒总开关。关掉只管"主人投喂 + 她自己想吃"，不再按点叫她。 */
  mealReminder: true,
  /** 饭点档位，24 小时制 HH:MM，逗号分隔。`mealSlotsByHer` 开着时这一项只是兜底。 */
  mealSlots: '11:30,18:00',
  /**
   * 0.10.0：饭点档位让 AI 助手自己按这一天的日程定。
   *
   * 开着时，她写的每一天可以在日程文件里自带 `mealSlots`（见 feast_life_day），
   * 那一天就按她定的叫；她没定（或没写日程、用模板兜底）时仍走上面的 mealSlots。
   * 关掉 = 她定过也不采用，一律按配置的档位叫。
   */
  mealSlotsByHer: true,
  /** 到点后多少分钟内还算这一档（应用刚启动/短暂卡顿的容错）。 */
  mealGraceMin: 20,
  /** 叫过之后没见她吃，隔多少分钟再叫一次。 */
  mealRetryMin: 40,
  /** 一档最多催几次；催完还没吃就放掉。 */
  mealMaxRetries: 0,
  /** 多久看一次表；30 秒足够。 */
  tickSec: 30,
  /** 吃完回执里要不要提醒她跟主人说一句。 */
  askReaction: true,
  /** 自己选的菜是否按「她亲手做的」来讲；主人投喂不受影响。 */
  selfCooked: false,
  /** 吃到不喜欢的概率（百分比）。0 = 每道都合口味。 */
  dislikeChance: 0,
  /** 同一道菜连着吃要不要拦一下，劝她换一道。 */
  avoidRepeat: true,
  /** 主人端来的菜几分钟内有效。 */
  ownerFeedTTL: 30,
  /** feast_menu 不带筛选时给几道。 */
  menuSize: 5,
  /** feast_combo 没指定套餐时，现配几道。 */
  comboSize: 4,
  /** 高频工具回执是否使用紧凑格式（省 token；默认关闭）。 */
  feastTerseReceipts: false,
  /** 她挂的那条"想和你一起吃"留多少分钟；到点自己放掉，不催。 */
  togetherInviteMin: 20,
  /** 她自己一天最多主动邀请几次（0 = 不主动邀请）。主人的邀请不受这个限制。 */
  togetherMaxInvites: 2,
  /** 一顿"一起吃饭"最多挂多少分钟，到点自动散桌。 */
  togetherTTLMin: 60,
  /**
   * 她那份吃完、桌上空了之后还留多久（分钟），留给她/主人再加一道；
   * 0 = 空了就收（0.15 及以前的行为）。
   */
  togetherEmptyGraceMin: 15,

  // ---- 「她的一天」（0.7.0 融合自 dsh-daily-schedule）----
  /** 总开关。关掉后不生成、不注入、不推时段事件；鱼的每一天的饭点照旧。 */
  lifeEnabled: true,
  /** 每晚几点请她自己写明天（24 小时制 HH:MM）。 */
  lifeGenerateAt: '22:00',
  /** 此刻文本与时段事件的时间精度：minute / halfhour / block。 */
  lifePrecision: 'halfhour',
  /** 「待会儿想做」列几件。 */
  lifeUpcoming: 1,
  /** 傍晚几点之后，环境提示词里附上明天的打算。 */
  lifeTomorrowAfter: '18:00',
  /** 时段切换时搭车推一条轻量事件（debounce，不打断）。 */
  lifeMomentEvents: false,
  /** 工作日如何上班：默认通勤，与旧行为一致；wfh 只影响之后新挑的日型。 */
  lifeWorkStyle: 'commute',
  /** 叫她时是否顺手提醒「可以按此刻穿着/场景生一张图」（默认关）。 */
  lifePhotoHint: false,
  /** 强制日型（id 或名字）；留空按星期加权随机。 */
  lifeDayType: '',
  /** 要不要附上「怎么把这些带进聊天」那段说话方式。 */
  lifeVoiceOn: true,
  /** 一天最多几段（Coo 交回时也按这个上限裁）。 */
  lifeMaxItems: 24,
  /** 允许她自己改「今天已经过完」的时段（默认不允许：那是事实，不是计划）。 */
  lifeAdjustPast: false,
  /**
   * 按日型给她备的「能做的事」，进「请她写明天」那条事件的正文：让她写出来的每一段
   * 是真能做的一件事，而不是「在家玩」这种空白。留空 = 不生效（跟以前一样由她自己编）。
   * 格式与容错规则见 life/doings.js。
   */
  lifeDoings: '',
  // ---- 自由时间（0.7.0 从 playtime World 并进来）----
  /** 自由时间总开关。默认每天只在一个时段提醒；工具和面板始终可用。 */
  lifeFreeEnabled: true,
  /** 她自己的时间：几点说那句话。留空 = 不叫（但工具和面板还在）。**档数 = 一天最多叫几次**。 */
  lifeFreeSlots: '21:00',
  /** 到点后多少分钟内还算这一档（应用刚启动或卡住时的追赶窗口）。 */
  lifeFreeGraceMin: 20,
  /** 日程说她这会儿在上班/通勤/开会时叫不叫：false = 不叫、面板留一行；true = 照样叫，但说成「报备」。睡觉永远不叫。 */
  lifeFreeBusyCall: false,
  /** 叫醒时贴给她的例子，原样进事件；默认只给通用说法，不点名别的扩展的工具。 */
  lifeFreeMenu: [
    '- 出去转转，走一小段路，看看外面现在什么样',
    '- 找点想看的东西看一会儿（视频、番、随便什么都行）',
    '- 发一条自己的动态，写一两句今天的心情',
    '- 就在家待着，听点东西、发会儿呆',
  ].join('\n'),
  /** 做完要不要提醒她跟主人说一句。 */
  lifeFreeAskReport: false,
  /** null preserves old switches when hosts pre-merge defaults; runtime resolves the source before persisting it. */
  lifePlaceSource: null,
  // ---- 生图工作室联动（0.7.1）----
  /** 联动总开关：扫素材库、列给 Coo、自动补 outfit、注入指向句。关掉=纯文本日程，不碰库。 */
  lifeWardrobeOn: true,
  /** 素材库目录；留空 = 用默认路径 <数据目录>/imggen-library（和生图工作室默认一致）。 */
  lifeWardrobeDir: '',
  /** 自动补 outfit：模型没填时按「情境穿搭 > 情境默认 > 延续上一段 > 场景默认 > 默认服饰」补。关掉只列库不补。 */
  lifeWardrobeAutoOutfit: true,
  // ---- 天气（0.7.3）----
  /** 总开关。默认关：不填城市就不提天气，也就不向任何第三方发请求。 */
  weatherEnabled: false,
  /** 每个安装者各自填的城市名（中文即可，如「上海」「贵阳」），经 geocoding 转经纬度。
   *  留空 = 不提天气。绝不自动探测 IP、不内置城市表——这是发给所有人的包，写死哪个城市都错。 */
  weatherCity: '',
  /** 多久刷一次真实天气（分钟）。一天变一两次就够，别把 open-meteo 当心跳打。 */
  weatherRefreshMin: 30,

  // ---- 鱼的家（2.5D 分层海边小屋模块）----
  /** 可选小屋模块总开关。关闭后不加载小屋素材、不渲染画布、不增加提示词开销，原日程与饮食功能不受影响。 */
  cottageEnabled: true,
  /** 是否启用小屋内的走动与柔和动态光效（关闭后按静态事件驱动重绘，省 CPU）。 */
  cottageMotion: true,
  /** 主人临时点家具切换活动后的自动恢复时长（分钟）；到时或日程切换时段后自动恢复跟随日程。 */
  cottageTempActivityMin: 45,
});

const ZH = {
  label: '鱼的每一天',
  units: { minute: ' 分钟', second: ' 秒', percent: ' %', dish: ' 道', times: ' 次' },
  lamp: '鱼的每一天',
  stopped: '未启动',
  badgeToday: '今天',
  badgeNext: '下一顿',
  prompt: '鱼的每一天 World 的环境说明：这里有一张会端菜的桌子，也有她自己过的一天。主人可以端一道菜过来，她也能自己挑；每道菜都有味道档案，吃完可以记一句自己的反应。她的一天由她自己写，写在饭点之外的那些时段里。',
  /** 配置卡片标题：0.7.2 把原来一张 35 项的巨卡拆成 5 张。 */
  groups: {
    meal: '饭点',
    together: '一起吃饭',
    life: '她的一天',
    free: '她自己的时间',
    wardrobe: '生图联动',
    weather: '天气',
    cottage: '鱼的家',
  },
  config: {
    title: '鱼的每一天',
    mealReminder: '饭点提醒',
    mealReminderDesc: '关掉之后不再按点叫她吃饭，只剩「主人端菜过来」和「她自己想吃」。想自己挑时间就开着这里、改下面的档位。',
    mealSlots: '饭点档位',
    mealSlotsDesc: '24 小时制 HH:MM，逗号分隔。到点叫一次；错过超过「容错」分钟就跳过这一档。她自己在日程里定了这一天的饭点时，以她定的为准（见下一项）。',
    mealSlotsByHer: '饭点由她自己定',
    mealSlotsByHerDesc: '开着时，她可以在写那一天的时候顺手定下当天几点吃（`feast_life_day` 的 mealSlots，最多 4 档），也能白天临时改。她没定的日子、以及她还没写日程时，仍用上面那组档位兜底。关掉 = 她定过也不采用，一律按上面那组叫，免得日子过得零零碎碎又不好查。',
    mealGraceMin: '档位容错',
    mealGraceMinDesc: '到点后多少分钟内还算这一档；应用刚启动或短暂卡顿时不至于直接跳过。',
    mealRetryMin: '没吃就催',
    mealRetryMinDesc: '叫过之后没见她吃，隔多少分钟再叫她一次。',
    mealMaxRetries: '最多催几次',
    mealMaxRetriesDesc: '一档催完还没吃就放掉，等下一顿；0 = 不催。',
    tickSec: '看表间隔',
    tickSecDesc: '多久检查一次是否到点；30 秒足够，改小没有意义。',
    askReaction: '吃完说一句',
    askReactionDesc: '开启时，吃饭回执和主人端菜的正文里都会带一句「跟主人说说你吃到了什么」。',
    selfCooked: '自己选的菜当作自己做的',
    selfCookedDesc: '开启后，她自己选的一道菜、套餐或搭配的几道菜，都按「自己亲手做的」来讲；关闭时只表示自己选来吃，不指定是谁做的。主人从面板端来的菜、一起吃饭时喂她的一口仍按主人投喂处理。改完后的饭点提醒和工具回执立即采用当前设置，吃过的记录不重写。',
    dislikeChance: '不合口味的概率',
    dislikeChanceDesc: '吃到不喜欢的百分比。0 = 每道都合口味（陪伴向默认）；调高会偶尔出现"这一口不太对付"。',
    avoidRepeat: '别连着吃同一道',
    avoidRepeatDesc: '开启时，随机挑菜会避开上一次吃过的那道；她点名要同一道仍然给。',
    ownerFeedTTL: '端来的菜留多久',
    ownerFeedTTLDesc: '主人从面板端过来的菜，多少分钟内有效；过期就撤掉，免得半天后突然回一句。',
    menuSize: '随机给几道',
    menuSizeDesc: 'feast_menu 不带筛选时给出几道候选。',
    comboSize: '来一桌配几道',
    comboSizeDesc: '没指定套餐时，「来一桌」配几道菜。四道是正餐的量；一个人吃可以调到 2。',
    feastTerseReceipts: '紧凑工具回执',
    feastTerseReceiptsDesc: '开启后，feast_eat / feast_menu / feast_combos / feast_life_view 使用单行紧凑回执以节省上下文 token；默认关闭，保持完整描写。',
    togetherInviteMin: '她说一起吃的邀请留多久',
    togetherInviteMinDesc: '她在面板上挂一条「想和你一起吃」，多久没人应就自己收掉。到点不催、不重发。',
    togetherMaxInvites: '她一天主动邀请几次',
    togetherMaxInvitesDesc: '她自己主动开口邀请你一起吃的次数上限；0 = 她不再主动邀请（你仍然可以邀请她）。',
    togetherTTLMin: '一起吃饭最多挂多久',
    togetherTTLMinDesc: '一顿「一起吃饭」最多挂多久，到点自动散桌，免得面板上一直写着"正一起吃"。',
    togetherEmptyGraceMin: '空桌后再留多久',
    togetherEmptyGraceMinDesc: '她那份吃完、桌上空了之后还留多久，方便再加一道菜；0 = 空了就收（0.15 及以前的行为）。总时长仍受上面「最多挂多久」限制。',
    lifeEnabled: '她的一天',
    lifeEnabledDesc: '总开关。关掉后不再生成日程、不再往系统提示里放她的日子，也不推时段事件；鱼的每一天的饭点照旧。',
    lifeGenerateAt: '请她写明天的时间',
    lifeGenerateAtDesc: '每晚几点推一条事件，请她自己写明天怎么过。她交回之前先放一个占位，不会重复叫；她没写就第二天用模板兜底。',
    lifePrecision: '时间精度',
    lifePrecisionDesc: '她查「此刻在干嘛」时说的是精确时刻、约到半小时，还是只说这一阵。只影响工具和事件，不进系统前缀。',
    lifeUpcoming: '待会儿列几件',
    lifeUpcomingDesc: '「她待会儿想做」最多列几件，也用于时段事件里那句轻轻的预告。',
    lifeTomorrowAfter: '几点之后提明天',
    lifeTomorrowAfterDesc: '傍晚过了这个点，环境提示词里会附上明天的打算。一天只变一次，不会打穿前缀缓存。',
    lifeMomentEvents: '换事情时补一句',
    lifeMomentEventsDesc: '时段切换时搭车推一条很轻的事件（默认关闭以减少唤醒）；打开后 debounce、不打断、睡觉时不推。',
    lifePhotoHint: '顺便提醒可以配图',
    lifePhotoHintDesc: '开启后，自由时间叫醒和饭点提醒末尾多一行 📸：按此刻的穿着、场景、道具提醒她可以生一张图。默认关闭，关着时正文与以前一字不差。',
    lifeWorkStyle: '工作日上班方式',
    lifeWorkStyleDesc: 'commute（默认）= 传统通勤；wfh = 居家轻办公，只影响新挑选的工作日日型。已写好的居家轻办公日不会因切回 commute 改判；固定日型优先于上班方式。',
    lifeDayType: '固定日型',
    lifeDayTypeDesc: '留空 = 按工作日/周末加权挑一种；填 id 或名字（workday / restday / outing / homebody / overtime / slacking / wfh）就固定用它。固定日型优先于工作方式。',
    lifeVoiceOn: '带上说话方式',
    lifeVoiceOnDesc: '附上「怎么把这些带进聊天」：别把日子说成任务清单、别报时间段、别提「日程」。',
    lifeMaxItems: '一天最多几段',
    lifeMaxItemsDesc: '她提交或修改日程时的段数上限；补齐全天后若超限，会请她合并后重新提交，原日程保留。内置兜底模板完整保留。',
    lifeAdjustPast: '允许她改过去',
    lifeAdjustPastDesc: '默认关着：今天已经过完的时段她不能改——日程是计划，过去的应该是事实，回头篡改就等于编自己做过什么。打开后她也能改今天早上的安排（主人从面板改不受这个开关限制）。',
    lifeDoings: '她能做的事（按日型填）',
    lifeDoingsDesc: '按日型给写明日日程备选，选不选都行。用实际配置的名称或 ID 开节（如「休息日：」），每行一件。匹配到非空专属候选时，取代首节前的通用兜底。留空则由她自己想。工具只在当前会话确实提供时使用。',
    lifeFreeEnabled: '她自己的时间',
    lifeFreeEnabledDesc: '自由时间总开关。关掉后不再按点叫醒她，工具和面板照旧可用（想自己开始随时能开始）。',
    lifeFreeSlots: '几点的档',
    lifeFreeSlotsDesc: '24 小时制 HH:MM，逗号分隔。默认每天 21:00 提醒一次；档数就是一天最多叫几次。日程说睡觉就不叫；忙时按下面的开关处理。留空 = 不叫（工具和面板照样能用）。',
    lifeFreeGraceMin: '档位容错',
    lifeFreeGraceMinDesc: '到点后多少分钟内还算这一档；应用刚启动或短暂卡顿时不至于直接跳过。',
    lifeFreeBusyCall: '忙着的时候也叫',
    lifeFreeBusyCallDesc: '开启时，到点发现她日程里正在上班/通勤/开会，也照样说一句，只是不说「现在是你自己的时间」，而说「这会儿你在上班，想记就随手记一笔」——拍照报备那种用法打开它，六档就都会到。关掉时这些档不叫，只在面板上留一行「没叫：她那会儿在上班」。**睡觉永远不叫**，这一项不管睡不睡。',
    lifeFreeMenu: '叫醒时给的例子',
    lifeFreeMenuDesc: '自由时间邀请时给的例子，选不选都行，不会自动写进日程。默认用通用说法。工具只在当前会话确实提供时使用。',
    lifeFreeAskReport: '做完说一声',
    lifeFreeAskReportDesc: '开启时，叫醒和记账回执都会提醒她「跟主人说一句你刚才玩了什么」。',
    lifePlaceSource: '地点与故事来源（默认关闭）',
    lifePlaceSourceDesc: '默认关闭（off），不自动追加地点与故事提示。装有「从0开始的肥鱼大冒险」并需要计划与自由时间邀请的地点与故事提示时，请在此手动切为 story。手写内容保留，工具是否可用以当前会话为准。',
    lifeWardrobeOn: '生图联动',
    lifeWardrobeOnDesc: '扫鱼的生图包的素材库（<数据目录>/imggen-library），写日程时列出衣柜/场景/道具和穿搭习惯，模型没填 outfit 时按习惯自动补，并在提示词里加一句指向鱼的生图包。关掉=纯文本日程，不碰库、不联动。库读不到时自动静默降级，不影响她的一天。',
    lifeWardrobeDir: '素材库目录（可手动指定）',
    lifeWardrobeDirDesc: '留空默认使用 <dataDir>/imggen-library。如需指向生图工作室的自定义素材库目录，请在此手动填写路径。',
    lifeWardrobeAutoOutfit: '自动补穿着',
    lifeWardrobeAutoOutfitDesc: '模型没写 outfit 时按这个顺序补：情境穿搭（睡前→睡衣这种她自己配的）> 情境默认（内置常识表，库里找得到才用）> 延续上一段（睡觉那段不延续、不硬猜）> 场景默认 > 她的默认服饰。关掉=只列库不补，写成什么就是什么。',
    weatherEnabled: '让她知道外面的天气',
    weatherEnabledDesc: '开之前先填下面的城市。开启后按点取真实天气，写进她的背景、饭点候选和「自己的时间」那句提醒里；大太阳偏清爽口、下雨偏热乎的。没填城市、联网失败、接口没数据时一律「不提天气」——宁可不说，也绝不按季节编一个，免得外面大太阳她却说下雨。关掉=完全不联网、不提天气。',
    weatherCity: '你所在的城市',
    weatherCityDesc: '填你自己的城市名，中文就行（如「上海」「贵阳」「成都」），鱼的每一天会去查经纬度再取当地天气。这是每个人各自的配置，不影响别人。留空 = 不提天气；填错查不到也静默跳过。不会自动探测你的 IP，也不会向外发你的位置以外的东西。',
    weatherRefreshMin: '多久看一次天气',
    weatherRefreshMinDesc: '隔多少分钟重取一次真实天气。30 分钟足够，改小没有意义还费接口。取不到就沿用上一次的；一次都没取到就一直不提天气。',
    cottageEnabled: '启用「鱼的家」分层小屋',
    cottageEnabledDesc: '在「今天」面板顶部展示 Q 版海边分层小屋，跟随日程与生活节律自主活动并支持家具布置与陪伴互动。关闭后不加载小屋素材与画布，原有日程、饮食和记录功能照常使用。',
    cottageMotion: '小屋走动与动态光效',
    cottageMotionDesc: '开启时，小鱼会在家具之间平滑走动并保留轻柔呼吸与窗外雨雪微动；关闭（或系统开启减少动态效果）时仅在状态变化时静态重绘，更省 CPU。',
    cottageTempActivityMin: '临时活动自动恢复时间',
    cottageTempActivityMinDesc: '点家具临时切换活动后，最长保持多少分钟；超时或日程进入下一时段时自动恢复跟随日程，避免永久覆盖。',
  },
  storage: {
    label: '吃过的记录',
    note: '清掉之后她不记得吃过什么、口味画像也会重来，正在一起吃的这一顿也会收摊（喂过的口、主人吃的那份都清了）。菜品库和主人攒的套餐都不受影响。',
    combosLabel: '主人攒的套餐',
    combosNote: '这是主人自己攒的桌。清掉之后套餐面板只剩内置的那几套；她吃过的记录不受影响。',
    lifeLabel: '她的一天',
    lifeNote: '清掉之后今天和往期的日程、她写过的标题和心情都会重来；吃过的记录、口味画像和主人攒的套餐都不受影响。',
    cottageLabel: '鱼的家布置与心愿',
    cottageNote: '清掉之后家具恢复默认 16 件布置，房间备注、心愿和导入的自定义图片会一并清掉；吃过的记录、套餐与日程都不受影响。',
  },
};

const EN = {
  // 显示名跟着 package.json 的 en displayName 走（0.7.2 改名：一桌菜 → 食时 / Mealtime）。
  // 只改中文会把英文面板标题留在旧名字上，和市场里那一页对不上。
  label: 'Fish Every Day',
  units: { minute: ' min', second: ' sec', percent: '%', dish: ' dishes', times: ' times' },
  lamp: 'Fish Every Day',
  stopped: 'not running',
  badgeToday: 'Today',
  badgeNext: 'Next meal',
  prompt: 'The Fish Every Day world: a day of her own, and a table that serves food. The owner can put a dish down, she can also pick one herself; every dish carries a full flavour profile, and she can log how it landed. She writes her own day, in the hours between meals.',
  groups: {
    meal: 'Meals',
    together: 'Eating together',
    life: 'Her day',
    free: 'Her own time',
    wardrobe: 'Image-gen link',
    weather: 'Weather',
    cottage: 'Fish Cottage',
  },
  config: {
    title: 'Fish Every Day',
    mealReminder: 'Meal reminders',
    mealReminderDesc: 'When off, scheduled meal reminders stop. She can still eat on her own and owner-served dishes still arrive; change the slots below to pick another time.',
    mealSlots: 'Meal slots',
    mealSlotsDesc: '24-hour HH:MM, comma separated. One call per slot; a slot missed by more than the grace period is skipped. When she set her own meal times for that day, hers win (see the next switch).',
    mealSlotsByHer: 'Let her set the meal times',
    mealSlotsByHerDesc: 'When on, she can settle that day\'s meal times while writing the day (feast_life_day, up to 4 slots), and can change them later in the day. Days she left alone — and days she has not written yet — fall back to the slots above. Off: her choice is ignored and the slots above are always used.',
    mealGraceMin: 'Slot grace',
    mealGraceMinDesc: 'How many minutes after a slot still count as that slot; keeps a restart from skipping it.',
    mealRetryMin: 'Retry after',
    mealRetryMinDesc: 'If she has not eaten, wait this many minutes before calling again.',
    mealMaxRetries: 'Max retries',
    mealMaxRetriesDesc: 'Give up on a slot after this many calls; 0 = never retry.',
    tickSec: 'Tick interval',
    tickSecDesc: 'How often to check the clock; 30 seconds is plenty.',
    askReaction: 'Tell the owner',
    askReactionDesc: 'When on, the eating receipt and owner-served dishes both ask her to say one line about how it tasted.',
    selfCooked: 'Treat her own choices as home-cooked',
    selfCookedDesc: 'When on, dishes she chooses herself, including set meals and generated selections, are described as cooked by her. When off, choosing food does not specify who cooked it. Owner-served dishes and bites remain from the owner. New reminders and tool receipts use the current setting immediately; eating history is unchanged.',
    dislikeChance: 'Chance of a miss',
    dislikeChanceDesc: 'Percentage chance a dish just does not land. 0 = everything lands.',
    avoidRepeat: 'Avoid repeats',
    avoidRepeatDesc: 'When on, random picks skip the previous dish; asking for it by name still works.',
    ownerFeedTTL: 'Served dish TTL',
    ownerFeedTTLDesc: 'How many minutes an owner-served dish stays pending before it is withdrawn.',
    menuSize: 'Picks per menu',
    menuSizeDesc: 'How many candidates feast_menu offers when no filter is given.',
    comboSize: 'Dishes per table',
    comboSizeDesc: 'How many dishes an unspecified "set the table" gets. Four is a proper meal; 2 suits eating alone.',
    feastTerseReceipts: 'Terse tool receipts',
    feastTerseReceiptsDesc: 'When on, feast_eat, feast_menu, feast_combos, and feast_life_view return compact receipts to save tokens while keeping key facts. Off by default.',
    togetherInviteMin: 'Her invite stays for',
    togetherInviteMinDesc: 'How long an invitation of hers hangs on the panel before it drops itself. No nudging, no repeats.',
    togetherMaxInvites: 'Invites per day',
    togetherMaxInvitesDesc: 'How many times a day she may ask you to eat together; 0 = she never asks (you still can).',
    togetherTTLMin: 'A shared meal lasts',
    togetherTTLMinDesc: 'How long a shared meal may stay open before it closes itself, so the panel never says "eating together" forever.',
    togetherEmptyGraceMin: 'Keep the empty table',
    togetherEmptyGraceMinDesc: 'How long the table stays open after she finishes and it is empty, so you can add one more dish. 0 restores the old "close as soon as it is empty" behaviour. Still capped by the total duration above.',
    lifeEnabled: 'Her day',
    lifeEnabledDesc: 'Master switch. Off: no generation, no day in the system prefix, no moment events. Meal reminders are unaffected.',
    lifeGenerateAt: 'When to ask for tomorrow',
    lifeGenerateAtDesc: 'The nightly event asking her to write tomorrow herself. A placeholder prevents repeat asks; if she never replies, a template fills the day.',
    lifePrecision: 'Time precision',
    lifePrecisionDesc: 'How precise "right now" is in tools and events: exact minute, half hour, or just the block. Never enters the system prefix.',
    lifeUpcoming: 'Upcoming items',
    lifeUpcomingDesc: 'How many things "she wants to do next" lists, also used in the light moment events.',
    lifeTomorrowAfter: 'Mention tomorrow after',
    lifeTomorrowAfterDesc: 'After this hour the environment note adds tomorrow. Changes once a day, so the prefix cache stays intact.',
    lifeMomentEvents: 'Nudge on a switch',
    lifeMomentEventsDesc: 'A very light debounced event on activity changes; off by default to reduce wakeups. When on, it never fires while asleep.',
    lifePhotoHint: 'Add a photo nudge',
    lifePhotoHintDesc: 'When on, free-time wake-ups and meal prompts end with one 📸 line suggesting she could generate a picture from her current outfit, scene and props. Off by default; while off the text is byte-for-byte unchanged.',
    lifeWorkStyle: 'Work-from-home style',
    lifeWorkStyleDesc: 'commute (default) keeps the traditional commute. wfh only affects newly picked workday types. Existing work-from-home days are not reclassified when switching back to commute; a fixed day type takes priority.',
    lifeDayType: 'Fixed day type',
    lifeDayTypeDesc: 'Blank = weighted pick by weekday/weekend. Set an id or name to always use that type, including wfh. A fixed day type takes priority over work style.',
    lifeVoiceOn: 'Include the voice note',
    lifeVoiceOnDesc: 'Adds "how to bring this into chat": never a task list, never clock times, never the word schedule.',
    lifeMaxItems: 'Max items per day',
    lifeMaxItemsDesc: 'Upper bound for submitted or adjusted days after filling 00:00–24:00. Over-limit changes are rejected with a request to merge activities; the existing day is preserved. Built-in fallback templates stay complete.',
    lifeAdjustPast: 'Let her edit the past',
    lifeAdjustPastDesc: 'Off by default: hours of today that are already over cannot be changed by her. The schedule is a plan; the past should be what happened. Turning this on lets her edit this morning too (edits you make from the panel are never restricted).',
    lifeDoings: 'Things she can actually do (by day type)',
    lifeDoingsDesc: 'Optional ideas for planning tomorrow, grouped by day type. Use the configured name or ID as a heading (for example, "Rest day:"), then one idea per line. A matching non-empty section replaces the fallback above the first heading. Leave blank to let her choose her own ideas. Use tools only when available in the current session.',
    lifeFreeEnabled: 'Her own time',
    lifeFreeEnabledDesc: 'Master switch for her own time. Off: no scheduled wake-ups; the tools and the panel still work (she can always start something herself).',
    lifeFreeSlots: 'Wake-up slots',
    lifeFreeSlotsDesc: '24-hour HH:MM, comma separated. Default is one reminder at 21:00; the number of slots is the daily maximum. Never while asleep; busy periods follow the switch below. Blank = never wake her (tools and panel still work).',
    lifeFreeGraceMin: 'Slot grace',
    lifeFreeGraceMinDesc: 'How many minutes after a slot still count as that slot; keeps a restart from skipping it.',
    lifeFreeBusyCall: 'Call her while she is busy',
    lifeFreeBusyCallDesc: 'When on, a slot that lands while her schedule says she is at work / commuting / in a meeting still speaks — but it does not say "this is your own time", it says "you are at work right now; log something if you want to". Turn it on for the photo-report rhythm (then all six slots land). When off those slots stay silent and the panel shows one line: "skipped: she was at work". **Never while asleep** — this switch has nothing to do with sleep.',
    lifeFreeMenu: 'Example ideas',
    lifeFreeMenuDesc: 'Optional examples for free-time invitations. They are never added to the schedule automatically. The default uses generic ideas. Use tools only when available in the current session.',
    lifeFreeAskReport: 'Tell the owner',
    lifeFreeAskReportDesc: 'When on, both the wake-up and the logging receipt remind her to say one sentence about what she just did.',
    lifePlaceSource: 'Place and story source (off by default)',
    lifePlaceSourceDesc: 'Off by default: no automatic place or story hints. If Adventures of Fat Fish from Scratch is installed and you want place and story hints for plans and free time, manually select story here. Handwritten text is preserved; tool availability depends on the current session.',
    lifeWardrobeOn: 'Image-gen link',
    lifeWardrobeOnDesc: 'Scans the image-gen studio library (<dataDir>/imggen-library), lists wardrobe/scene/props and outfit habits when she writes her day, auto-fills outfit from habits when the model leaves it blank, and adds one line in the prompt pointing at the studio. Off = plain-text schedule, no library, no link. Degrades silently when the library is missing; her day is never affected.',
    lifeWardrobeDir: 'Library root (manual override)',
    lifeWardrobeDirDesc: 'Leave blank to use <dataDir>/imggen-library. To use a custom directory from the image-gen studio, enter that path here manually.',
    lifeWardrobeAutoOutfit: 'Auto-fill outfit',
    lifeWardrobeAutoOutfitDesc: 'When the model omits outfit, fill it in this order: context habit (bedtime→pyjamas, the habits she wrote) > situation default (built-in common sense, only when the wardrobe has that outfit) > carry the previous slot (never carried into sleep, never guessed there) > scene default > her default outfit. Off = list the library but do not fill; whatever she wrote stays.',
    weatherEnabled: 'Let her know the weather',
    weatherEnabledDesc: 'Fill in your city below before turning this on. When on, real weather goes into her background note, meal candidates and the own-time nudge: hot/sunny leans towards cool dishes, rainy/cold towards warm ones. No city, no network, or no data means she simply never mentions the weather — better silent than invented, so she never says it is raining under a clear sky. Off = no network calls at all, no weather.',
    weatherCity: 'Your city',
    weatherCityDesc: 'Your own city name, Chinese works fine (e.g. 上海, 贵阳, 成都); Fish Every Day resolves it to coordinates and fetches local weather. This is per-install config and does not affect other users. Blank = no weather; an unknown city is skipped silently. Your IP is never probed and nothing else about your location is sent.',
    weatherRefreshMin: 'Weather refresh interval',
    weatherRefreshMinDesc: 'How often to re-fetch real weather, in minutes. 30 is plenty; lower only wastes the API. A failure keeps the last snapshot; if none ever succeeded, weather stays unmentioned.',
    cottageEnabled: 'Enable Fish Cottage',
    cottageEnabledDesc: 'Show the 2.5D layered seaside cottage at the top of the Today panel, synced with her schedule and life rhythm with furniture placement and companion play. Turning it off skips loading cottage assets and canvas while keeping schedules, meals and records intact.',
    cottageMotion: 'Cottage motion and ambient effects',
    cottageMotionDesc: 'When on, she walks smoothly between furniture with gentle idle motion and window weather; when off (or with reduced motion), the canvas only redraws on state changes to save CPU.',
    cottageTempActivityMin: 'Temporary activity auto-return',
    cottageTempActivityMinDesc: 'Maximum minutes a clicked temporary activity lasts before automatically returning to follow her schedule (also resets when the next schedule block begins).',
  },
  storage: {
    label: 'Eating history',
    note: 'Clearing this erases what she has eaten and the taste profile, and closes any shared meal in progress (the bites and your own food go too). The dish library and your saved set meals are untouched.',
    combosLabel: 'Your saved set meals',
    combosNote: 'Set meals you put together yourself. Clearing this leaves only the built-in sets; her eating history is untouched.',
    lifeLabel: 'Her day',
    lifeNote: 'Clearing this erases today and all past days, including titles and moods she wrote. Eating history, taste profile and your saved set meals are untouched.',
    cottageLabel: 'Fish Cottage layout & notes',
    cottageNote: 'Clearing this resets the 16 furniture pieces to default and clears cottage notes, wishes, and imported custom art. Eating history, set meals, and schedules are untouched.',
  },
};

export function text(language = 'zh') {
  return language === 'en' ? EN : ZH;
}

/** 全部配置项；路径必须落在 `worlds.feast.` 段内。怎么分卡片见 CONFIG_GROUPS。 */
function configProperties(language = 'zh') {
  const labels = text(language);
  const t = labels.config;
  const units = labels.units;
  const K = `worlds.${ID}`;
  return {
        [`${K}.mealReminder`]: {
          type: 'boolean',
          title: t.mealReminder,
          description: t.mealReminderDesc,
          'x-hot': true,
        },
        [`${K}.mealSlots`]: {
          type: 'string',
          title: t.mealSlots,
          description: t.mealSlotsDesc,
          'x-hot': true,
        },
        [`${K}.mealSlotsByHer`]: {
          type: 'boolean',
          title: t.mealSlotsByHer,
          description: t.mealSlotsByHerDesc,
          'x-hot': true,
        },
        [`${K}.mealGraceMin`]: {
          type: 'integer',
          title: t.mealGraceMin,
          description: t.mealGraceMinDesc,
          minimum: 1,
          maximum: 180,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.mealRetryMin`]: {
          type: 'integer',
          title: t.mealRetryMin,
          description: t.mealRetryMinDesc,
          minimum: 5,
          maximum: 240,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.mealMaxRetries`]: {
          type: 'integer',
          title: t.mealMaxRetries,
          description: t.mealMaxRetriesDesc,
          minimum: 0,
          maximum: 5,
          'x-hot': true,
        },
        [`${K}.tickSec`]: {
          type: 'integer',
          title: t.tickSec,
          description: t.tickSecDesc,
          minimum: 10,
          maximum: 600,
          'x-suffix': units.second,
          'x-hot': true,
        },
        [`${K}.askReaction`]: {
          type: 'boolean',
          title: t.askReaction,
          description: t.askReactionDesc,
          'x-hot': true,
        },
        [`${K}.selfCooked`]: {
          type: 'boolean',
          title: t.selfCooked,
          description: t.selfCookedDesc,
          'x-hot': true,
        },
        [`${K}.dislikeChance`]: {
          type: 'integer',
          title: t.dislikeChance,
          description: t.dislikeChanceDesc,
          minimum: 0,
          maximum: 100,
          'x-suffix': units.percent,
          'x-hot': true,
        },
        [`${K}.avoidRepeat`]: {
          type: 'boolean',
          title: t.avoidRepeat,
          description: t.avoidRepeatDesc,
          'x-hot': true,
        },
        [`${K}.ownerFeedTTL`]: {
          type: 'integer',
          title: t.ownerFeedTTL,
          description: t.ownerFeedTTLDesc,
          minimum: 1,
          maximum: 240,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.menuSize`]: {
          type: 'integer',
          title: t.menuSize,
          description: t.menuSizeDesc,
          minimum: 1,
          maximum: 12,
          'x-suffix': units.dish,
          'x-hot': true,
        },
        [`${K}.comboSize`]: {
          type: 'integer',
          title: t.comboSize,
          description: t.comboSizeDesc,
          minimum: 1,
          maximum: 12,
          'x-suffix': units.dish,
          'x-hot': true,
        },
        [`${K}.feastTerseReceipts`]: {
          type: 'boolean',
          title: t.feastTerseReceipts,
          description: t.feastTerseReceiptsDesc,
          'x-hot': true,
        },
        [`${K}.togetherInviteMin`]: {
          type: 'integer',
          title: t.togetherInviteMin,
          description: t.togetherInviteMinDesc,
          minimum: 1,
          maximum: 240,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.togetherMaxInvites`]: {
          type: 'integer',
          title: t.togetherMaxInvites,
          description: t.togetherMaxInvitesDesc,
          minimum: 0,
          maximum: 5,
          'x-suffix': units.times,
          'x-hot': true,
        },
        [`${K}.togetherTTLMin`]: {
          type: 'integer',
          title: t.togetherTTLMin,
          description: t.togetherTTLMinDesc,
          minimum: 1,
          maximum: 600,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.togetherEmptyGraceMin`]: {
          type: 'integer',
          title: t.togetherEmptyGraceMin,
          description: t.togetherEmptyGraceMinDesc,
          minimum: 0,
          maximum: 240,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.lifeEnabled`]: {
          type: 'boolean',
          title: t.lifeEnabled,
          description: t.lifeEnabledDesc,
          'x-hot': true,
        },
        [`${K}.lifeGenerateAt`]: {
          type: 'string',
          title: t.lifeGenerateAt,
          description: t.lifeGenerateAtDesc,
          'x-hot': true,
        },
        [`${K}.lifePrecision`]: {
          type: 'string',
          title: t.lifePrecision,
          description: t.lifePrecisionDesc,
          enum: ['minute', 'halfhour', 'block'],
          'x-hot': true,
        },
        [`${K}.lifeUpcoming`]: {
          type: 'integer',
          title: t.lifeUpcoming,
          description: t.lifeUpcomingDesc,
          minimum: 0,
          maximum: 6,
          'x-hot': true,
        },
        [`${K}.lifeTomorrowAfter`]: {
          type: 'string',
          title: t.lifeTomorrowAfter,
          description: t.lifeTomorrowAfterDesc,
          'x-hot': true,
        },
        [`${K}.lifeMomentEvents`]: {
          type: 'boolean',
          title: t.lifeMomentEvents,
          description: t.lifeMomentEventsDesc,
          'x-hot': true,
        },
        [`${K}.lifePhotoHint`]: {
          type: 'boolean',
          title: t.lifePhotoHint,
          description: t.lifePhotoHintDesc,
          'x-hot': true,
        },
        [`${K}.lifeWorkStyle`]: {
          type: 'string',
          title: t.lifeWorkStyle,
          description: t.lifeWorkStyleDesc,
          enum: ['commute', 'wfh'],
          'x-hot': true,
        },
        [`${K}.lifeDayType`]: {
          type: 'string',
          title: t.lifeDayType,
          description: t.lifeDayTypeDesc,
          'x-hot': true,
        },
        [`${K}.lifeVoiceOn`]: {
          type: 'boolean',
          title: t.lifeVoiceOn,
          description: t.lifeVoiceOnDesc,
          'x-hot': true,
        },
        [`${K}.lifeMaxItems`]: {
          type: 'integer',
          title: t.lifeMaxItems,
          description: t.lifeMaxItemsDesc,
          minimum: 8,
          maximum: 40,
          'x-hot': true,
        },
        [`${K}.lifeAdjustPast`]: {
          type: 'boolean',
          title: t.lifeAdjustPast,
          description: t.lifeAdjustPastDesc,
          'x-hot': true,
        },
        [`${K}.lifeDoings`]: {
          type: 'string',
          title: t.lifeDoings,
          description: t.lifeDoingsDesc,
          'x-multiline': true,
          'x-hot': true,
        },
        [`${K}.lifeFreeEnabled`]: {
          type: 'boolean',
          title: t.lifeFreeEnabled,
          description: t.lifeFreeEnabledDesc,
          'x-hot': true,
        },
        [`${K}.lifeFreeSlots`]: {
          type: 'string',
          title: t.lifeFreeSlots,
          description: t.lifeFreeSlotsDesc,
          'x-hot': true,
        },
        [`${K}.lifeFreeGraceMin`]: {
          type: 'integer',
          title: t.lifeFreeGraceMin,
          description: t.lifeFreeGraceMinDesc,
          minimum: 1,
          maximum: 180,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.lifeFreeBusyCall`]: {
          type: 'boolean',
          title: t.lifeFreeBusyCall,
          description: t.lifeFreeBusyCallDesc,
          'x-hot': true,
        },
        [`${K}.lifeFreeMenu`]: {
          type: 'string',
          title: t.lifeFreeMenu,
          description: t.lifeFreeMenuDesc,
          'x-multiline': true,
          'x-hot': true,
        },
        [`${K}.lifeFreeAskReport`]: {
          type: 'boolean',
          title: t.lifeFreeAskReport,
          description: t.lifeFreeAskReportDesc,
          'x-hot': true,
        },
        [`${K}.lifePlaceSource`]: {
          type: 'string',
          enum: ['story', 'off'],
          title: t.lifePlaceSource,
          description: t.lifePlaceSourceDesc,
          'x-hot': true,
        },
        [`${K}.lifeWardrobeOn`]: {
          type: 'boolean',
          title: t.lifeWardrobeOn,
          description: t.lifeWardrobeOnDesc,
          'x-hot': true,
        },
        [`${K}.lifeWardrobeDir`]: {
          type: 'string',
          title: t.lifeWardrobeDir,
          description: t.lifeWardrobeDirDesc,
          // 手打 Windows 路径太容易错；宿主认 x-path，给个原生选目录。
          'x-path': { kind: 'directory' },
          'x-hot': true,
        },
        [`${K}.lifeWardrobeAutoOutfit`]: {
          type: 'boolean',
          title: t.lifeWardrobeAutoOutfit,
          description: t.lifeWardrobeAutoOutfitDesc,
          'x-hot': true,
        },
        [`${K}.weatherEnabled`]: {
          type: 'boolean',
          title: t.weatherEnabled,
          description: t.weatherEnabledDesc,
          'x-hot': true,
        },
        [`${K}.weatherCity`]: {
          type: 'string',
          title: t.weatherCity,
          description: t.weatherCityDesc,
          'x-hot': true,
        },
        [`${K}.weatherRefreshMin`]: {
          type: 'integer',
          title: t.weatherRefreshMin,
          description: t.weatherRefreshMinDesc,
          minimum: 5,
          maximum: 360,
          'x-suffix': units.minute,
          'x-hot': true,
        },
        [`${K}.cottageEnabled`]: {
          type: 'boolean',
          title: t.cottageEnabled,
          description: t.cottageEnabledDesc,
          'x-hot': true,
        },
        [`${K}.cottageMotion`]: {
          type: 'boolean',
          title: t.cottageMotion,
          description: t.cottageMotionDesc,
          'x-hot': true,
        },
        [`${K}.cottageTempActivityMin`]: {
          type: 'integer',
          title: t.cottageTempActivityMin,
          description: t.cottageTempActivityMinDesc,
          minimum: 5,
          maximum: 240,
          'x-suffix': units.minute,
          'x-hot': true,
        },
  };
}

/**
 * 配置怎么分成几张卡。
 *
 * 0.7.1 及以前是一张 35 项、说明合计 1700 多字的巨卡，找「穿什么」要滚很久。
 * 宿主支持一个 World 交多组（`cortico-world-desktop-pet` 就交了三组），
 * 这里按**主人脑子里的事**切：吃饭 / 一起吃饭 / 她的一天 / 她自己的时间 / 生图联动。
 * 组 id 后缀固定、不随语言变，配置键不变——拆卡不动任何一项的存储位置。
 */
export const CONFIG_GROUPS = Object.freeze([
  {
    key: 'meal',
    pick: (k) => k === 'mealReminder' || k === 'mealSlots' || k === 'mealSlotsByHer' || k === 'mealGraceMin'
      || k === 'mealRetryMin' || k === 'mealMaxRetries' || k === 'tickSec'
      || k === 'askReaction' || k === 'selfCooked' || k === 'dislikeChance' || k === 'avoidRepeat'
      || k === 'ownerFeedTTL' || k === 'menuSize' || k === 'feastTerseReceipts',
  },
  {
    key: 'together',
    pick: (k) => k === 'togetherInviteMin' || k === 'togetherMaxInvites'
      || k === 'togetherTTLMin' || k === 'togetherEmptyGraceMin' || k === 'comboSize',
  },
  {
    key: 'life',
    pick: (k) => k.startsWith('life') && !k.startsWith('lifeFree') && !k.startsWith('lifeWardrobe') && k !== 'lifePlaceSource',
  },
  {
    key: 'free',
    pick: (k) => k.startsWith('lifeFree') || k === 'lifePlaceSource',
  },
  {
    key: 'wardrobe',
    pick: (k) => k.startsWith('lifeWardrobe'),
  },
  {
    key: 'weather',
    pick: (k) => k.startsWith('weather'),
  },
  {
    key: 'cottage',
    pick: (k) => k.startsWith('cottage'),
  },
]);

/**
 * WebUI 的配置组。返回**数组**：一份 6 张卡（0.7.2 拆 5 张，0.7.3 加了「天气」）。
 *
 * 每一项仍然只声明一次（键就是 `worlds.feast.<key>`），拆的是卡片不是配置——
 * 所以老 config.json 不用迁移，配置表里变红的风险只在于「某一项被漏进任何一张卡」，
 * 那由 test/world.test.mjs 的「每项都得在某张卡里」钉住。
 */
export function configGroups(language = 'zh') {
  const t = text(language);
  const props = configProperties(language);
  const K = `worlds.${ID}`;
  const out = [];
  const used = new Set();
  for (const g of CONFIG_GROUPS) {
    const properties = {};
    for (const [path, prop] of Object.entries(props)) {
      const key = path.slice(K.length + 1);
      if (!g.pick(key)) continue;
      properties[path] = prop;
      used.add(path);
    }
    if (!Object.keys(properties).length) continue;
    out.push({
      // 第一张沿用老 id（`world:feast`），别的加后缀：宿主按 id 认领，改第一张的 id 会让老书签失效。
      id: out.length === 0 ? `world:${ID}` : `world:${ID}:${g.key}`,
      owner: `world:${ID}`,
      schema: { type: 'object', title: t.groups[g.key], properties },
    });
  }
  // 保险：万一哪天加了新键却忘了归类，宁可多一张「其他」也不让配置项凭空消失。
  const rest = Object.fromEntries(Object.entries(props).filter(([p]) => !used.has(p)));
  if (Object.keys(rest).length) {
    out.push({
      id: `world:${ID}:more`,
      owner: `world:${ID}`,
      schema: { type: 'object', title: t.groups.more ?? '其他', properties: rest },
    });
  }
  return out;
}

/** 兼容老调用方：只要第一组。新代码用 configGroups()。 */
export function configGroup(language = 'zh') {
  return configGroups(language)[0];
}

/** 面板文案。客户端产物不 import 服务端模块，所以面板自己的文案在 dist/webui.js 里另有一份。 */
export function panelText(language = 'zh') {
  if (language === 'en') {
    return {
      menu: { title: 'Menu', description: 'Browse dishes, read a full flavour profile, put one on her table, or share a meal with her.' },
      together: { title: 'Eating together', description: 'The shared meal: invite her, feed her a bite, log what you are eating, add one more dish, and close the table when you are done.' },
      combo: { title: 'Set meals', description: 'Serve a whole table: a ready-made set, or pick a few dishes and save your own.' },
      history: { title: 'What she ate', description: 'What she has eaten, and the taste profile that has accumulated.' },
      today: { title: 'Today', description: 'Her life at a glance: plans, logged activities, what comes next, small intentions, and record recovery.' },
    };
  }
  return {
    menu: { title: '菜单', description: '翻菜品、看完整的味道档案，端起一道放到她面前，或者和她一起吃一顿。' },
    together: { title: '一起吃饭', description: '这一顿：邀请她、喂她一口、记下你在吃什么、再来一道，吃完了再散桌。' },
    combo: { title: '套餐', description: '一桌一桌地端：现成的套餐，或者勾几道自己攒一桌存下来。' },
    history: { title: '吃过什么', description: '她吃过的东西，以及攒出来的口味画像。' },
    today: { title: '今天', description: '生活首页：此刻的安排、实际留下的事、接下来和还想继续的小事；记录异常也在这里恢复。' },
  };
}
