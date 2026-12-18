import { CSS } from './styles.js';
export const TABLE = {
  zh: {
    mealTableCount: (count) => `一桌 ${count} 道`,
    daylightRibbon: '24 小时日程 · 00:00–24:00',
    currentBadge: { moon: '月色 · 慢慢休息', sun: '晨光 · 新的一天', cup: '茶歇 · 从容片刻' },
    historyHeatmap: '近 14 天饮食',
    historyHeatmapHint: '按世界时区汇总近 14 天留存的用餐记录，每条计一次；点选日期翻看当日食记。空格不代表当天没有吃饭。',
    historyHeatmapFallbackHint: '按当前可用的最近记录与设备时区统计，每条计一次；点选日期翻看食记。空格不代表当天没有吃饭。',
    historyDayTitle: '当日食记',
    historyDayEmpty: '这一天还没有留下食记，留一页空白也很好。',
    historyDayMeals: '吃过的菜',
    historyDayNotes: '她的感受',
    historyDayNoNotes: '这一天还没有留下感受。',
    historyDayOwner: '你端的',
    historyDaySelf: '她自己选的',
    historyDayBite: '共餐 · 喂她一口',
    historyDayTimeHint: '时间按世界时区显示',
    historyMealCount: (date, count) => `${date} · ${count} 条记录`,
    historyHeatLevels: ['0 条', '1–2 条', '3+ 条'],
    historyTasteAll: '累计口味',
    historyTasteRecent: '近 7 天口味',
    historyTasteCompare: '累计口味与近 7 天口味对比',
    togetherSuggestDish: '邀她尝这道',
    closeFeedback: '关闭反馈',
    rerollMenu: '换一批',
    togetherPreview: '想约她尝哪道？',
    inviteDish: (name) => `想和你一起尝尝${name}`,
    comboPresetTab: '现成套餐',
    comboCustomTab: '我攒的桌',
    historyExpandTop: '展开全部',
    historyCollapseTop: '收起为前四道',
    uiActionUncertain: "暂未确认操作结果，请先重试读取。",
    uiReadUpdated: "显示已更新，请核对操作结果。",
    historyRefresh: "刷新记录",
    historyUpdated: "记录已更新。",
    historyLoadFailed: "吃过的记录暂时无法读取，请重试。",
    historyOverview: "吃过的记录",
    historyStart: "从第一口开始",
    historyEmpty: "这里还没有吃过的记录。",
    historyEmptyMenu: "打开「菜单」面板，选一道菜并端给她。",
    historyEmptyReturn: "等她实际吃过，再回到这里点「刷新记录」。只端上桌还不算吃过。",
    historyEatenChart: "吃过的口味均值 · 0–100",
    historyExperienceSummary: "图表描述吃过的经历，每道菜最多按三次计入；吃过不代表喜欢。",
    historyNoGraph: "当前没有可用的口味均值；吃过与明确喜欢是两种记录。",
    historyExplicitLikes: "按每道菜的最新有效反馈，目前明确喜欢 {count} 道。",
    historyProfileDetails: "展开完整画像与原始数值",
    historyMostEatenHint: "最多列出十二道；次数只表示吃过，不代表喜欢。",
    historyRecentHint: "按原记录顺序由近及远，日期和时间按当前设备时区显示。",
    historyRecentCount: "显示当前可用的 {total} 条记录中的 {shown} 条。",
    historyExpandRecent: "展开全部可用记录",
    historyCollapseRecent: "收起为最近 10 条",
    historyReactionsHint: "以下是最近记录的反应；画像按每道菜的最新有效反馈归纳。",
    historyUnknownDate: "日期未知",
    historyUnknownTime: "时间未知",
    historyTasteLabels: {"辣":"辣","麻":"麻","咸":"咸","鲜":"鲜","甜":"甜","酸":"酸","苦":"苦","油":"油","香":"香"},
    uiInitialFailed: "暂时无法读取，请重试。",
    uiActionFailed: "操作未完成，请稍后再试。",
    uiActionDone: "✓ 操作已完成。",
    todayStartLabel: "开始时间（HH:MM）",
    todayEndLabel: "结束时间（HH:MM）",
    todayActivityLabel: "临时安排的活动（可留空）",
    todayTomorrowReady: "明天已安排好",
    todayTomorrowEdit: "调整明天",
    todayTodayOpen: "展开完整时间线",
    todayTodayClose: "收起完整时间线",
    todayTomorrowOpen: "展开明天的时间线",
    todayTomorrowClose: "收起明天的时间线",
    togetherDeclineHint: "「今天不了」只收起这条邀请，不会通知她。",
    togetherIntro: '饭点错开了，也能坐一会儿。',
    togetherQuickNotes: '快捷留言',
    togetherCompany: { owner: '我吃过了，陪你吃', pet: '我在吃，陪陪我' },
    togetherCompanyTitle: { owner: '你来陪她吃', pet: '你请她陪你吃' },
    togetherCompanyHint: '可以回聊天里边吃边聊，想记下这顿再写。',
    togetherOwnerMore: '我也想吃一点',
    togetherStale: '餐桌有变化，已刷新。',
    todayInviteHint: "请在「一起吃饭」面板回应。",
    uiContentLanguage: "界面使用英文，菜品与日程保留原文。",
    outfitLabel: "穿着",
    allCuisines: '全部菜系',
    uiUpdating: "正在更新…",
    uiRefreshFailed: "暂未刷新，原内容已保留。",
    uiSavedRefreshFailed: "操作已完成，显示暂未更新；可重试读取。",
    uiDetailFailed: "菜品详情暂未读取，原页面已保留。",
    uiRetry: "重试读取",
    uiSearch: '搜索',
    uiInviteSent: "邀请已发出，等待她回应。",
    uiServeWaiting: (name) => `${name || "餐点"}已上桌，等待她来吃。`,
    uiPresetSaved: (name) => `已应用${name}，已有日程保持原样。`,
    uiReviewTitle: (date) => `${date}的回顾`,
    uiReviewLoading: (date) => `正在读取${date}的回顾…`,
    uiPreviousDay: "上一天",
    uiNextDay: "下一天",
    uiReturnToday: "回到今天",
    uiOpenCalendar: "选择日期",
    uiPreviousMonth: "上个月",
    uiNextMonth: "下个月",
    uiCalendarLoading: "正在读取这个月的记录标记…",
    uiCalendarFailed: "日期标记暂未更新，仍可选择日期。",
  uiCalendarLegend: "● 有实际记录；无标记不代表当天没有活动。",
    uiHasActual: "有可用实际记录",
    uiUnknownRecords: "部分记录暂时无法读取",
    uiNoAvailableRecords: "当前没有可用记录标记",
    uiNewDay: "已经进入新的一天，当前阅读内容和草稿仍保留。",
    uiPlanSent: "邀请已发出，原计划保留，等待她回应。",
    uiRecordsUpdated: "有新记录，已更新实际记录列表。",
    uiExpandRecords: "展开全部实际记录",
    uiCollapseRecords: "收起较早记录",
    uiHistoryPlan: "当时的计划",
    uiHistoryActual: "这一天留下的实际记录",
  actualEmpty: "这一天没有可用的实际记录。",
  actualCoverage: "日程只是打算。这里收着还保留的记录，没记下来的时光就留白。",
  momentNow: '这一刻', momentStarted: '开始', momentResumed: '续上', momentTable: '餐桌还开着',
  momentSince: hm => `${hm} 开始`, momentFrom: date => `接着${date}的小事`,
  momentLast: date => `${date} 记下`, momentYesterday: '昨天', momentToday: '今天',
  momentEarlier: count => `再往前看 ${count} 条`, momentTemp: '小屋临时动作',
  journalFavsCount: n => (n ? `收藏 · ${n}` : '收藏'),
  journalFavsEmpty: '还没有收藏的片段。',
  journalFav: '收藏', journalUnfav: '取消收藏',
  journalDiaryLabel: '今日小记', journalDiaryHistoryLabel: '当日小记',
  journalSharedLabel: '同桌', journalMetLabel: '赴约', journalDoneLabel: '完成',
  journalSharedOn: date => `同桌归属 ${date}`,
  journalNotesTitle: '当日纸条',
  journalThreadsFold: '小事与约定',
  journalYou: '我', journalHer: '她',
    uiNothingSelected: "请选择日期查看回顾。",
    quickAll: "全部",
    quickLiked: "她喜欢的",
    quickUntried: "还没尝过",
    quickRecent: "最近吃过",
    menuFilterGroup: "筛选菜单",
    discoverTitle: "给你几道推荐",
    discover: "今天换换口味",
    discoverEmpty: "当前筛选下没有可推荐的菜。",
    discoverHint: "点菜名看做法，喜欢的可以加到这桌。",
    saving: "正在保存…",
    saved: "已保存",
    previewing: "正在预览…",
    controlsTitle: "生活设置与调整",
    pastTitle: "生活回顾与往期",
    presetTitle: "生活提醒预设",
    presetHint: "只调整下面列出的提醒设置，不改工作规则、饭点时刻、联动或已有日程。应用后仍能单独调整。",
    presetQuiet: "安静陪伴",
    presetDaily: "日常生活",
    presetLively: "多一点互动",
    presetPreview: "预览修改",
    presetApply: "确认应用这套设置",
    presetCancel: "取消预览",
    presetCurrent: "当前",
    presetAfter: "应用后",
    presetNoChanges: "已经是这套设置，无需修改。",
    presetUnavailable: "当前宿主未提供保存配置接口，只能预览。",
    presetOn: "开启",
    presetOff: "关闭",
    presetEmpty: "未设置",
    presetFields: {"mealReminder":"饭点提醒","mealMaxRetries":"每顿最多再催几次","lifeFreeEnabled":"自由时间提醒","lifeFreeSlots":"自由时间档位","lifeFreeBusyCall":"忙着的时候也叫","lifeMomentEvents":"时段切换事件","lifeFreeAskReport":"提醒她报备"},
    allCats: '全部类别',
    search: '搜菜名 / 产地 / 食材',
    random: '随机一道',
    serve: '端给她',
    serving: '端过去了…',
    back: '← 回菜单',
    pending: '还在她面前',
    pendingHint: '等她慢慢尝',
    pendingLeft: (m) => (m > 0 ? `还剩约 ${m} 分钟` : '就快收了'),
    pendingGone: '已经收走了',
    matched: (n, total) => `筛出 ${n} 道 / 共 ${total} 道`,
    all: (n) => `共 ${n} 道菜`,
    eatenTimes: (n) => (n ? `吃过 ${n} 回` : '还没吃过'),
    ingredients: '食材',
    method: '做法',
    servingLabel: '上桌',
    taste: '味道',
    texture: '口感',
    aroma: '香气',
    finish: '余韵',
    prose: '这一道吃下去',
    tags: '标签',
    statTotal: '留存记录',
    statToday: '今天的记录',
    statKnown: '尝过的菜',
    profile: '口味画像',
    noProfile: '还没吃过什么，画像还是空的。',
    top: '吃得最多',
    recent: '最近几口',
    reactions: '她记过的反应',
    miss: '那次不太对付',
    owner: '主人端的',
    ownerBite: '主人喂的一口',
    like: '好吃',
    dislike: '不对付',
    ok: '一般',
    empty: '没有符合条件的菜。',
    loading: '翻菜单…',
    failed: (e) => `取不到数据：${e}`,
    served: (n) => `端过去了：${n}`,
    /* --- 通用回执（0.7.2：以前这些是散在各处的硬编码中文，切英文也不变） --- */
    sayOk: '记下了',
    sayNo: '不行',
    sayCancel: '取消',
    retract: '收回',
    retracted: (n) => `收回来了：${n}`,
    retractNone: '现在没有摆在她面前的菜。',
    more: (n) => `再看 ${n} 道`,
    shownOf: (a, b) => `画了 ${a} / ${b} 道`,
    /* --- 套餐面板 --- */
    comboPresets: '现成的套餐',
    comboCustom: '你自己攒的',
    comboNone: '还没攒过。下面勾几道，起个名字存下来。',
    comboBuild: '攒一桌',
    comboNamePh: '给这一桌起个名字',
    comboSearchPh: '搜菜名 / 菜系 / 关键词',
    comboCandidates: '候选菜',
    comboSelected: '已选内容',
    comboRemoveOne: '移除',
    comboNoSelected: '还没选菜；搜索后点候选加入。',
    comboNoCandidates: '没有符合条件的候选菜。',
    comboCandidateCount: (n, total) => `候选 ${n} / ${total} 道`,
    comboRemoveDish: (name) => `移除 ${name}`,
    comboLimit: (max) => `一桌最多 ${max} 道。`,
    comboSize: (n) => `${n} 道`,
    comboSaved: (name) => `存下来了：${name}`,
    comboUpdated: (name) => `改好了：${name}`,
    comboDeleted: '删掉了。',
    comboPicked: (n, max) => `已选 ${n} / ${max} 道`,
    comboPick: '换一桌',
    comboServe: '端这一桌',
    comboPicking: '配菜中…',
    comboSaving: '存…',
    comboRemove: '删',
    comboConfirmRemove: '再点一次就删掉',
    comboEdit: '改',
    comboEmpty: '这一桌配不出菜来。',
    comboHint: '搜索或筛选候选，点选加入；已选区可移除。可以直接端桌，也能起名保存。',
    comboTable: '这一桌',
    comboLeft: (n, t) => `还剩 ${n} / ${t} 道`,
    comboMissing: (s) => `少配了：${s}`,
    comboNoDish: '这一桌一道菜都选上',
    /* --- 一起吃饭（菜单面板顶部那条） --- */
    togetherNow: (min, title = '这一桌') => `${title}${min ? ` · ${min} 分钟` : ''}`,
    togetherMoreFood: '再添点什么',
    togetherSharedBite: (name, count) => count > 1 ? `喂了她 ${count} 口，刚才是${name}` : `喂了她一口${name}`,
    togetherYourPlate: (name) => `你这边 · ${name}`,
    togetherInvite: '🍽 一起吃',
    togetherInvitePh: '捎句话给她（可留空）',
    togetherHerAsk: (m) => `🍽 她说想和你一起吃饭（还剩约 ${m} 分钟）`,
    togetherAccept: '好，一起吃',
    togetherDecline: '今天不了',
    togetherEnd: '散桌',
    togetherOwnerAte: '我在吃什么',
    togetherNoDish: '只按你说的这句记',
    togetherBack: (n) => `她分了你一口 ${n}`,
    togetherBackOk: '接过来',
    togetherBackNo: '下次吧',
    togetherBackYes: '接过去了',
    togetherBackNoDone: '这次没要',
    togetherTakePh: '我在吃…（一句话就行）',
    togetherTake: '记下来',
    togetherTakeThis: '我也吃这道',
    togetherBiteThis: '喂她一口',
    togetherLastEnd: (why) => `刚才那顿：${why}`,
    togetherEndWhyFinished: '她那份吃完了',
    togetherEndWhyOwner: '主人说散了',
    togetherEndWhyTtl: '放太久了，收了',
    togetherEndWhyHer: '她先收了',
    /* --- 一起吃饭页（0.16.0 独立面板） --- */
    togetherPageIdle: '要一起坐坐吗？',
    togetherPageEmpty: (m) => `桌上空了，还能再加一道（约 ${m} 分钟）`,
    togetherAddTitle: '再来一道',
    togetherSearchPh: '搜菜名 / 食材 / 口味',
    togetherFeedThis: '端进这桌',
    togetherNoResult: '没搜到菜',
    togetherOnTable: (n) => `桌上还有 ${n} 道`,
    togetherRecommendTab: '推荐',
    togetherRecommendTitle: '先挑几道',
    togetherAllTab: (n) => `全部菜单 · ${n}`,
    togetherRecommendHint: '随口挑了几道；不合口味就换一批。',
    togetherReroll: '换一批',
    togetherUntried: '还没吃过，尝个新味道',
    togetherEaten: (n) => `吃过 ${n} 回`,
    togetherRecommendEmpty: '这批没挑出来，去全部菜单慢慢选。',
    togetherAllCount: (n) => `当前筛出 ${n} 道`,
    togetherMore: (n) => `再看 ${n} 道`,
    togetherShown: (shown, total) => `已显示 ${shown} / ${total} 道`,
    togetherBackRecommend: '回到推荐',
    togetherGoPage: '完整操作在「一起吃饭」页',
    /* --- 今天（她的一天）面板 --- */
    dayNow: '此刻',
    dayNowAt: (hm) => `现在是 ${hm}`,
    daySleeping: '她睡着了',
    dayNothingNow: '这会儿没有安排',
    dayToday: '今天',
    dayTomorrow: '明天',
    dayPast: '往期',
    dayNoDay: '这一天她还没想好怎么过。',
    dayOff: '「她的一天」现在关着。到世界配置 →「她的一天」打开总开关。',
    dayAsk: '请她写明天',
    dayAsking: '已经跟她说了…',
    dayAskAgain: '请她重新想想',
    dayAskAgainHint: '她写好了才会盖掉现在这一版；不想改就留着。',
    dayRewriteConfirm: '明天她已经写好了。要请她重写吗？她想好了才会盖掉现在这一版。',
    dayWaiting: '在等她写。她没写的话，会先按一份简单安排过这一天。',
    daySourceCoo: '她自己写的',
    daySourceTemplate: '系统先排的',
    daySourcePending: '等她写',
    daySourceManual: '改过的',
    dayChange: '临时改主意',
    dayChangePh: '做什么（留空 = 不做了）',
    dayChangeGo: '改这一段时间',
    dayChangeHint: '填一段时间和一件事；不想做了就把「做什么」留空，那一段时间会空出来。原来压在这段上的安排会被截断或拆开。已经过去的时间改不了（那是事实）。点时间线上任意一段，会把它填进这里。',
    dayChangePicked: (s, e, a) => `已填入 ${s}–${e} ${a}，改完按「改这一段时间」。`,
    dayChanges: (n) => `临时改过 ${n} 次`,
    dayCount: (n) => `${n} 段`,
    dayClickHint: '点这一段改主意',
    dayNoPast: '还没有往期的那一天。',
    dayBack: '← 收起',
    dayMeal: '饭点',
    todayPlanTitle: '此刻的安排', todayActualTitle: '今天留下的事', todayNextTitle: '接下来',
    todayPlanDisclaimer: '这是计划，不代表事情已经发生。', todayActualEmpty: '还没有记下事情。',
    todayUpcoming: '接下来', todayPendingMeal: '有一份餐点还在等她', todayTogetherInvite: '她邀请你一起吃饭',
    todayDate: '日期', todayMood: (m) => `心情：${m}`, todayWorking: '今天上班', todayNotWorking: '今天不上班', todayWorkUnknown: '还没安排',
    todayWorkReadError: '今天的安排读取失败', todayWorkRetained: '新日程不再安排工作。今天原定的工作仍保留。',
    tomorrowWorkRetained: '已关闭后续排班，明天的工作安排仍保留。',
    reminderMeal: '饭点提醒', reminderFree: '自由时间提醒', reminderOff: '提醒已关闭', reminderUnavailable: '记录读取失败',
    reminderMealPaused: '她说今天不吃了', reminderFreePaused: '今天先别叫了', reminderUnconfigured: '未设置档位', reminderFinished: '今天没有下一档',
    reminderHer: '她自己定的', reminderConfig: '来自设置', reminderBusy: '按当前安排，这一档忙时不提醒',
    reminderAsleep: '按当前安排，这一档睡着时不提醒', reminderCheckIn: '按当前安排，这一档忙时只报备',
    reminderDue: '已到时间，等待下一次检查', reminderCatchUp: '待补提醒', reminderRetry: '待再次提醒',
    reminderWaiting: '这一档已提醒，等待回应', reminderCatchUpSlot: '补一档',
    reminderFreeSkipped: (slot, doing) => `${slot === '补' ? '补提醒' : slot} 没提醒 · ${doing ? `当时在${doing}` : '当时正忙'}`,
    todayCategory: { sleep: '睡眠', work: '工作', commute: '通勤', meal: '用餐', personal: '个人' },
    todayTomorrowEmpty: '明天还没有计划。', todayTomorrowPending: '已经请求她写明天，仍在等待回应。', todaySourceMissing: '尚未生成',
    todayTomorrowPendingAt: (s) => `请求发出于 ${s}`, todayTomorrowRequestAt: (s) => `请求时间：${s}`, todayTomorrowUpdatedAt: (s) => `更新时间：${s}`, todayTomorrowSummary: '明天摘要', todayTomorrowNoActivities: '还没有主要活动。', homeLabel: '家', todayTomorrowCoo: '明天的计划由她写下。', todayTomorrowTemplate: '明天暂由日程模板安排。',
    todayFreePlan: '请她想想空出来的时间', todayFreePending: '已经请她看看空出来的时间。', todayFreeNone: '今天没有明确留出的时间段。',
    workCompareTitle: '确认今天不上班', workBefore: '当前安排', workAfter: '不上班后', workNoChanges: '没有识别到工作或通勤时段；只会更新上班状态。',
    workCancel: '取消', workConfirm: '确认修改', workConflictNote: (n) => `仍有 ${n} 段工作安排未清理。`, workUndo: '撤销关闭上班', workUndoing: '正在撤销…',
    todayPlanSendAt: (s) => `请求时间：${s}`, todayPlanUpdatedAt: (s) => `更新时间：${s}`, todayTimelineLabel: '分类时间轴', todayTimelineOpen: '展开完整时间线', todayTimelineClose: '收起完整时间线', todayCategoryAuto: '自动分类', todayCategoryLabel: '活动分类', workPreviewTitle: '原安排与自由安排', workPreviewCancel: '取消', workPreviewConfirm: '确认今天不上班',
    workCategory: '工作', sleepCategory: '睡眠', commuteCategory: '通勤', mealCategory: '用餐', personalCategory: '个人',
    workActivity: '上班', sleepActivity: '睡觉', commuteActivity: '通勤', mealActivity: '吃饭', personalActivity: '自己的时间',
    workPreviewStale: '预览已过期，请重新预览后确认。',
    todayActualMeal: '餐食', todayActualActivity: '活动',
    todayStorage: '存储问题', todayReload: '重新读取', todayRestore: '从备份恢复', todayRestoreConfirm: (n) => `确认从备份恢复「${n}」？当前内容会被替换。`,
    todayThreadTitle: '还想继续的小事', todayThreadPh: '记下一个想法…', todayThreadAdd: '记下想法', todayThreadOwner: '主人记下', todayThreadCoo: '她留下', todayThreadDone: '做过了', todayThreadDrop: '先放下', todayThreadDoneLabel: '做过了', todayThreadDropLabel: '先放下',
    todayPlanRetry: '重新发送', todayPlanRetryConfirm: '明天的计划还在等待中。要重新发送请求吗？',
    /* --- 长期工作排程 / 仅修改今天的安排 --- */
    workTitle: '长期工作排程', workPolicyEnabled: '已开启', workPolicyDisabled: '已关闭',
    workPolicyHint: '关闭后，新日程不再安排工作。已有日程保持不变。',
    workPolicyError: '工作排程规则读取或保存失败，暂时无法切换。', workPolicySaving: '正在保存…',
    workDailyTitle: '仅修改今天的安排', workTodayOn: '今天照原安排上班', workTodayOff: '今天不上班（仅今天）',
    workHint: '这里只改今天的日程，不影响长期工作排程。不上班会先显示预览，确认后移除日程里的工作事件，其他安排保留。',
    workNone: '今天还没有可修改的日程；长期工作排程开关仍可使用。',
    mealByHer: '饭点由她定',
    mealByConfig: '饭点走配置',
    mealHerSlots: (s) => `她定的是 ${s}`,
    mealDefaultSlots: (s) => `默认档位 ${s}`,
    /* --- 自由时间 --- */
    freeTitle: '她自己的时间',
    freeOff: '自由时间关着。',
    freeDone: (n) => `今天记了 ${n} 件`,
    freeNext: (hm) => `下一档 ${hm}`,
    freeNone: '还没有排档',
    freeSkipped: '今天不按点叫了（她随时能自己动）',
    freeNotYet: '今天还没记过什么（不记也不影响她做事）。',
    freeHint: '到点轻声提醒她。清单只是例子，想做什么、做多少都由她。睡着时不叫；忙时是否提醒可在配置里调整。',
    freeSkippedSlot: (doing) => `没叫：她那会儿在${doing}`,
    freeSkippedHint: '（想让她上班时也叫：配置 →「她自己的时间」→「忙着的时候也叫」）',
    freeSkipToday: '今天先别叫了',
    freeSkipDone: '好了，今天剩下的档不叫了。',
    freeStart: '现在就想动',
    freeStartDone: '行，这会儿就由她自己安排。',
  },
  en: {
    mealTableCount: (count) => `Meal · ${count} dishes`,
    daylightRibbon: '24-hour schedule · 00:00–24:00',
    currentBadge: { moon: 'Moonlight · Time to rest', sun: 'Morning light · A new day', cup: 'Tea break · A quiet moment' },
    historyHeatmap: 'Food records over the last 14 days',
    historyHeatmapHint: 'Retained meal records over 14 days in the world time zone, counting each record once. Select a date to read its food journal; an empty cell does not mean no meals were eaten.',
    historyHeatmapFallbackHint: 'Available recent records in your device time zone, counting each record once. Select a date to read its journal; an empty cell does not mean no meals were eaten.',
    historyDayTitle: 'Daily food journal',
    historyDayEmpty: 'No food memories were saved for this day. It is fine to leave a little space.',
    historyDayMeals: 'Dishes eaten',
    historyDayNotes: 'Her thoughts',
    historyDayNoNotes: 'No thoughts were saved for this day yet.',
    historyDayOwner: 'Served by you',
    historyDaySelf: 'Chosen by her',
    historyDayBite: 'Together · a bite fed by you',
    historyDayTimeHint: 'Times shown in the world time zone',
    historyMealCount: (date, count) => `${date} · ${count} ${count === 1 ? 'record' : 'records'}`,
    historyHeatLevels: ['0 records', '1–2 records', '3+ records'],
    historyTasteAll: 'Overall taste',
    historyTasteRecent: 'Last 7 days',
    historyTasteCompare: 'Overall taste compared with the last 7 days',
    togetherSuggestDish: 'Invite her to try it',
    closeFeedback: 'Dismiss feedback',
    rerollMenu: 'Shuffle',
    togetherPreview: 'What would you like to try together?',
    inviteDish: (name) => `Let’s try ${name} together`,
    comboPresetTab: 'Ready-made tables',
    comboCustomTab: 'My tables',
    historyExpandTop: 'Show all',
    historyCollapseTop: 'Show the first four',
    uiActionUncertain: "The action result is unconfirmed. Read the latest state before trying again.",
    uiReadUpdated: "The display is updated. Please check the action result.",
    historyRefresh: "Refresh records",
    historyUpdated: "Records updated.",
    historyLoadFailed: "Eating history could not be loaded. Please retry.",
    historyOverview: "Eating history",
    historyStart: "Start with a first bite",
    historyEmpty: "No meals have been recorded here yet.",
    historyEmptyMenu: "Open the Menu panel, choose a dish and serve it to her.",
    historyEmptyReturn: "After she eats it, return here and choose Refresh records. Serving alone does not count as eating.",
    historyEatenChart: "Eaten flavour averages · 0–100",
    historyExperienceSummary: "This chart describes what she ate, counting each dish up to three times. Eating a dish does not mean she likes it.",
    historyNoGraph: "No flavour averages are available. Eating a dish and explicitly liking it are separate records.",
    historyExplicitLikes: "Based on each dish’s latest valid feedback, {count} dishes are explicitly liked.",
    historyProfileDetails: "Show full profile and exact values",
    historyMostEatenHint: "Up to twelve dishes. Counts describe eating history, not likes.",
    historyRecentHint: "Newest records first, in their original order. Dates and times use this device’s time zone.",
    historyRecentCount: "Showing {shown} of {total} currently available records.",
    historyExpandRecent: "Show all available records",
    historyCollapseRecent: "Show only the latest 10",
    historyReactionsHint: "These are recent logged reactions. The profile uses each dish’s latest valid feedback.",
    historyUnknownDate: "Unknown date",
    historyUnknownTime: "Unknown time",
    historyTasteLabels: {"辣":"Heat","麻":"Numbing","咸":"Saltiness","鲜":"Umami","甜":"Sweetness","酸":"Sourness","苦":"Bitterness","油":"Oiliness","香":"Aroma"},
    uiInitialFailed: "Could not load. Please try again.",
    uiActionFailed: "The action did not complete. Please try again later.",
    uiActionDone: "✓ Action completed.",
    todayStartLabel: "Start time (HH:MM)",
    todayEndLabel: "End time (HH:MM)",
    todayActivityLabel: "Activity for this time (optional)",
    todayTomorrowReady: "Tomorrow is planned",
    todayTomorrowEdit: "Adjust tomorrow",
    todayTodayOpen: "Expand full timeline",
    todayTodayClose: "Collapse full timeline",
    todayTomorrowOpen: "Expand tomorrow’s timeline",
    todayTomorrowClose: "Collapse tomorrow’s timeline",
    togetherDeclineHint: "“Not today” only dismisses this invitation. She will not be notified.",
    togetherIntro: 'Only one of you eating? Stay for a chat.',
    togetherQuickNotes: 'Quick notes',
    togetherCompany: { owner: 'I’ve eaten. I’ll sit with you', pet: 'Sit with me while I eat?' },
    togetherCompanyTitle: { owner: 'You’re keeping her company', pet: 'You asked her to join you' },
    togetherCompanyHint: 'Chat as usual. You can jot down your meal if you like.',
    togetherOwnerMore: 'I’d like a little too',
    togetherStale: 'The table has changed. View refreshed.',
    todayInviteHint: "Respond on the Eating together panel.",
    uiContentLanguage: "The interface is in English. Dishes and plans keep their original language.",
    outfitLabel: "Wearing",
    allCuisines: 'All cuisines',
    uiUpdating: "Updating…",
    uiRefreshFailed: "Could not refresh. The current content is still here.",
    uiSavedRefreshFailed: "The action completed, but the view has not refreshed. Retry reading.",
    uiDetailFailed: "Could not load this dish. The current view is still here.",
    uiRetry: "Retry reading",
    uiSearch: 'Search',
    uiInviteSent: "Invitation sent; waiting for her response.",
    uiServeWaiting: (name) => `${name || "The meal"} is on the table, waiting for her.`,
    uiPresetSaved: (name) => `${name} applied. Existing plans stay as they are.`,
    uiReviewTitle: (date) => `Review of ${date}`,
    uiReviewLoading: (date) => `Loading the review for ${date}…`,
    uiPreviousDay: "Previous day",
    uiNextDay: "Next day",
    uiReturnToday: "Back to today",
    uiOpenCalendar: "Choose a date",
    uiPreviousMonth: "Previous month",
    uiNextMonth: "Next month",
    uiCalendarLoading: "Loading this month’s record markers…",
    uiCalendarFailed: "Could not update the markers. Dates are still selectable.",
  uiCalendarLegend: "● Actual records available. No marker does not mean nothing happened.",
    uiHasActual: "Actual records available",
    uiUnknownRecords: "Some records could not be read",
    uiNoAvailableRecords: "No available record markers",
    uiNewDay: "A new day has started. Your current view and drafts are still here.",
    uiPlanSent: "Invitation sent. The original plan stays until she responds.",
    uiRecordsUpdated: "New actual records are shown below.",
    uiExpandRecords: "Show all actual records",
    uiCollapseRecords: "Hide earlier records",
    uiHistoryPlan: "The plan for that day",
  actualEmpty: "No actual records are available for this day.",
  actualCoverage: "Only saved moments appear here. Quiet stretches can stay blank.",
  momentNow: 'Right now', momentStarted: 'Started', momentResumed: 'Resumed', momentTable: 'The table is still open',
  momentSince: hm => `Since ${hm}`, momentFrom: date => `Picking up from ${date}`,
  momentLast: date => `Noted ${date}`, momentYesterday: 'yesterday', momentToday: 'today',
  momentEarlier: count => `Show ${count} earlier`, momentTemp: 'Temporary cottage pose',
  journalFavsCount: n => (n ? `Favorites · ${n}` : 'Favorites'),
  journalFavsEmpty: 'No saved favorites yet.',
  journalFav: 'Star', journalUnfav: 'Unstar',
  journalDiaryLabel: 'Day note', journalDiaryHistoryLabel: 'Day note',
  journalSharedLabel: 'Shared table', journalMetLabel: 'Meetup', journalDoneLabel: 'Done',
  journalSharedOn: date => `Shared table ${date}`,
  journalNotesTitle: 'Notes from that day',
  journalThreadsFold: 'Small plans & meetups',
  journalYou: 'You', journalHer: 'Her',
    uiHistoryActual: "Actual records for this day",
    uiNothingSelected: "Choose a date to review.",
    quickAll: "All",
    quickLiked: "She likes",
    quickUntried: "Not tried",
    quickRecent: "Recently eaten",
    menuFilterGroup: "Filter menu",
    discoverTitle: "A few picks for you",
    discover: "A dish to try",
    discoverEmpty: "No recommendations match these filters.",
    discoverHint: "Tap a name for details or add a dish to your table.",
    saving: "Saving…",
    saved: "Saved",
    previewing: "Preparing preview…",
    controlsTitle: "Life settings and adjustments",
    pastTitle: "Life reviews and past days",
    presetTitle: "Life reminder presets",
    presetHint: "Only the reminder settings listed below change. Work rules, meal times, integrations and existing plans stay as they are. You can still adjust settings individually.",
    presetQuiet: "Quiet company",
    presetDaily: "Everyday life",
    presetLively: "A little more interaction",
    presetPreview: "Preview changes",
    presetApply: "Confirm and apply these settings",
    presetCancel: "Cancel preview",
    presetCurrent: "Current",
    presetAfter: "After applying",
    presetNoChanges: "These settings already match.",
    presetUnavailable: "This host does not provide configuration saving. Preview only.",
    presetOn: "On",
    presetOff: "Off",
    presetEmpty: "Not set",
    presetFields: {"mealReminder":"Meal reminders","mealMaxRetries":"Maximum meal retries","lifeFreeEnabled":"Free-time reminders","lifeFreeSlots":"Free-time slots","lifeFreeBusyCall":"Call while busy","lifeMomentEvents":"Schedule-change events","lifeFreeAskReport":"Ask for a check-in"},
    allCats: 'All categories',
    search: 'Search name / region / ingredient',
    random: 'Surprise me',
    serve: 'Put it down for her',
    serving: 'Serving…',
    back: '← Back to menu',
    pending: 'waiting in front of her',
    pendingHint: 'ready for her to try',
    pendingLeft: (m) => (m > 0 ? `about ${m} min left` : 'almost over'),
    pendingGone: 'already cleared away',
    matched: (n, total) => `${n} of ${total} dishes`,
    all: (n) => `${n} dishes`,
    eatenTimes: (n) => (n ? `eaten ${n}×` : 'never eaten'),
    ingredients: 'Ingredients',
    method: 'Method',
    servingLabel: 'At the table',
    taste: 'Flavour',
    texture: 'Texture',
    aroma: 'Aroma',
    finish: 'Aftertaste',
    prose: 'How it eats',
    tags: 'Tags',
    statTotal: 'Saved records',
    statToday: 'Records today',
    statKnown: 'Dishes known',
    profile: 'Taste profile',
    noProfile: 'Nothing eaten yet.',
    top: 'Most eaten',
    recent: 'Recent bites',
    reactions: 'Logged reactions',
    miss: 'that one missed',
    owner: 'served',
    ownerBite: 'a bite, fed by you',
    like: 'liked',
    dislike: 'missed',
    ok: 'ok',
    empty: 'Nothing matches.',
    loading: 'Loading…',
    failed: (e) => `Failed to load: ${e}`,
    served: (n) => `Served: ${n}`,
    /* --- shared receipts (0.7.2: these used to be hard-coded Chinese) --- */
    sayOk: 'Noted',
    sayNo: 'Cannot',
    sayCancel: 'Cancel',
    retract: 'Take back',
    retracted: (n) => `Taken back: ${n}`,
    retractNone: 'Nothing is sitting in front of her right now.',
    more: (n) => `Show ${n} more`,
    shownOf: (a, b) => `showing ${a} of ${b}`,
    /* --- combo panel --- */
    comboPresets: 'Ready-made sets',
    comboCustom: 'Your own tables',
    comboNone: 'None yet. Pick a few dishes below and save the table.',
    comboBuild: 'Build a table',
    comboNamePh: 'Name this table',
    comboSearchPh: 'Search dish / cuisine / keyword',
    comboCandidates: 'Candidates',
    comboSelected: 'Selected',
    comboRemoveOne: 'Remove',
    comboNoSelected: 'No dishes picked. Search and choose a candidate to add it.',
    comboNoCandidates: 'No candidates match this search.',
    comboCandidateCount: (n, total) => `${n} of ${total} candidates`,
    comboRemoveDish: (name) => `Remove ${name}`,
    comboLimit: (max) => `A table can hold up to ${max} dishes.`,
    comboSize: (n) => `${n} dishes`,
    comboSaved: (name) => `Saved: ${name}`,
    comboUpdated: (name) => `Updated: ${name}`,
    comboDeleted: 'Table deleted.',
    comboPicked: (n, max) => `${n} / ${max} picked`,
    comboPick: 'Preview',
    comboServe: 'Serve this table',
    comboPicking: 'Resolving…',
    comboSaving: 'Saving…',
    comboRemove: 'Delete',
    comboConfirmRemove: 'Click again to delete',
    comboEdit: 'Edit',
    comboEmpty: 'Nothing resolves for this table.',
    comboHint: 'Search or filter candidates, then choose dishes. Remove them under Selected. Serve now, or name and save the table.',
    comboTable: 'This table',
    comboLeft: (n, t) => `${n} of ${t} left`,
    comboMissing: (s) => `Missing: ${s}`,
    comboNoDish: 'Pick at least one dish',
    /* --- eating together (the bar at the top of the menu panel) --- */
    togetherNow: (min, title = 'At the table') => `${title}${min ? ` · ${min} min` : ''}`,
    togetherMoreFood: 'Add something to the table',
    togetherSharedBite: (name, count) => count > 1 ? `You shared ${count} bites with her, most recently ${name}` : `You shared a bite of ${name} with her`,
    togetherYourPlate: (name) => `Your side · ${name}`,
    togetherInvite: '🍽 Eat together',
    togetherInvitePh: 'Optional note',
    togetherHerAsk: (m) => `🍽 She asked you to eat together (about ${m} min left)`,
    togetherAccept: 'Okay, let’s eat',
    togetherDecline: 'Not today',
    togetherEnd: 'Clear the table',
    togetherOwnerAte: 'What I’m eating',
    togetherNoDish: 'from your words',
    togetherBack: (n) => `She offered you a bite of ${n}`,
    togetherBackOk: 'Take it',
    togetherBackNo: 'Next time',
    togetherBackYes: 'You took the bite.',
    togetherBackNoDone: 'You passed this time.',
    togetherTakePh: 'I am eating…',
    togetherTake: 'Note it',
    togetherTakeThis: 'I’m having this too',
    togetherBiteThis: 'Feed her a bite',
    togetherLastEnd: (why) => `Last meal: ${why}`,
    togetherEndWhyFinished: 'her share was finished',
    togetherEndWhyOwner: 'you called it',
    togetherEndWhyTtl: 'it sat too long',
    togetherEndWhyHer: 'she closed it',
    /* --- eating-together page (own panel, 0.16.0) --- */
    togetherPageIdle: 'Sit together for a while?',
    togetherPageEmpty: (m) => `The table is clear. You can still add a dish (about ${m} min left).`,
    togetherAddTitle: 'Add one more dish',
    togetherSearchPh: 'Search dish, ingredient or taste',
    togetherFeedThis: 'Put it on this table',
    togetherNoResult: 'No dish found',
    togetherOnTable: (n) => `${n} left on the table`,
    togetherRecommendTab: 'Recommended',
    togetherRecommendTitle: 'A few picks for you',
    togetherAllTab: (n) => `All dishes · ${n}`,
    togetherRecommendHint: 'A few random picks. Not your taste? Roll again.',
    togetherReroll: 'Roll again',
    togetherUntried: 'Not tried yet',
    togetherEaten: (n) => `Eaten ${n} times`,
    togetherRecommendEmpty: 'No picks this time. Browse all dishes instead.',
    togetherAllCount: (n) => `${n} dishes match`,
    togetherMore: (n) => `Show ${n} more`,
    togetherShown: (shown, total) => `Showing ${shown} / ${total}`,
    togetherBackRecommend: 'Back to picks',
    togetherGoPage: 'Full controls are on the Eating together page',
    /* --- 今天（她的一天）面板 --- */
    dayNow: 'Right now',
    dayNowAt: (hm) => `${hm} now`,
    daySleeping: 'She is asleep',
    dayNothingNow: 'Nothing planned this minute',
    dayToday: 'Today',
    dayTomorrow: 'Tomorrow',
    dayPast: 'Earlier days',
    dayNoDay: 'She has not decided how to spend this day yet.',
    dayOff: 'Her day is off. Open World settings → Her day to turn it on.',
    dayAsk: 'Ask her to write tomorrow',
    dayAsking: 'Asked her…',
    dayAskAgain: 'Ask her to rethink it',
    dayAskAgainHint: 'Her version is only replaced if she actually writes a new one.',
    dayRewriteConfirm: 'She has already written tomorrow. Ask her to rewrite it? Only a new reply from her replaces the current one.',
    dayWaiting: 'Waiting for her. A simple schedule will be used if she does not write one.',
    daySourceCoo: 'written by her',
    daySourceTemplate: 'a simple schedule',
    daySourcePending: 'waiting for her',
    daySourceManual: 'adjusted',
    dayChange: 'Change of plan',
    dayChangePh: 'what she does (blank = skip it)',
    dayChangeGo: 'Change this block',
    dayChangeHint: 'Give a time range and an activity; leave the activity blank to skip that stretch instead. Whatever was planned there is trimmed or split. Hours that are already over cannot be changed — they are what happened. Clicking any row on the timeline fills it in here.',
    dayChangePicked: (s, e, a) => `Filled in ${s}–${e} ${a} — press “Change this block”.`,
    dayChanges: (n) => `adjusted ${n}×`,
    dayCount: (n) => `${n} blocks`,
    dayClickHint: 'Click to change this stretch',
    dayNoPast: 'Nothing here yet.',
    dayBack: '← Close',
    dayMeal: 'Meal',
    todayPlanTitle: 'Planned for now', todayActualTitle: 'What happened today', todayNextTitle: 'Up next',
    todayPlanDisclaimer: 'This is a plan, not a record of what happened.', todayActualEmpty: 'Nothing has been noted yet.',
    todayUpcoming: 'Coming up', todayPendingMeal: 'A meal is still waiting for her', todayTogetherInvite: 'She invited you to eat together',
    todayDate: 'Date', todayMood: (m) => `Mood: ${m}`, todayWorking: 'Working today', todayNotWorking: 'Off today', todayWorkUnknown: 'Not scheduled yet',
    todayWorkReadError: 'Could not load today’s plans', todayWorkRetained: 'New schedules skip work. Today’s work plans still stand.',
    tomorrowWorkRetained: 'Future work scheduling is off. Tomorrow’s work plans are still on the schedule.',
    reminderMeal: 'Meal reminder', reminderFree: 'Free-time reminder', reminderOff: 'Reminders are off', reminderUnavailable: 'Could not load records',
    reminderMealPaused: 'She chose to skip meals today', reminderFreePaused: 'Paused for today', reminderUnconfigured: 'No times set', reminderFinished: 'No more slots today',
    reminderHer: 'Set by her', reminderConfig: 'From settings', reminderBusy: 'With the current plan, skipped if she’s busy',
    reminderAsleep: 'With the current plan, skipped if she’s asleep', reminderCheckIn: 'With the current plan, check-in only if she’s busy',
    reminderDue: 'Due; waiting for the next check', reminderCatchUp: 'Catch-up reminder due', reminderRetry: 'Repeat reminder due',
    reminderWaiting: 'This slot was sent; waiting for a response', reminderCatchUpSlot: 'catch-up',
    reminderFreeSkipped: (slot, doing) => `${slot === '补' ? 'Catch-up reminder' : slot} skipped · ${doing ? `Busy with ${doing}` : 'She was busy'}`,
    todayCategory: { sleep: 'Sleep', work: 'Work', commute: 'Commute', meal: 'Meal', personal: 'Personal' },
    todayTomorrowEmpty: 'Tomorrow has no plan yet.', todayTomorrowPending: 'She has been asked to write tomorrow; waiting for her reply.', todaySourceMissing: 'Not generated yet',
    todayTomorrowPendingAt: (s) => `Request sent at ${s}`, todayTomorrowRequestAt: (s) => `Request time: ${s}`, todayTomorrowUpdatedAt: (s) => `Updated: ${s}`, todayTomorrowSummary: 'Tomorrow summary', todayTomorrowNoActivities: 'No main activities yet.', homeLabel: 'Home', todayTomorrowCoo: 'Tomorrow’s plan was written by her.', todayTomorrowTemplate: 'Tomorrow is temporarily using the day template.',
    todayFreePlan: 'Ask her to think about the open time', todayFreePending: 'She has been asked to look at the open time.', todayFreeNone: 'There are no clearly open stretches today.',
    workCompareTitle: 'Confirm off work today', workBefore: 'Current schedule', workAfter: 'After switching off work', workNoChanges: 'No work or commute blocks were identified; only the work status will change.',
    workCancel: 'Cancel', workConfirm: 'Confirm change', workConflictNote: (n) => `${n} work blocks remain in the schedule.`, workUndo: 'Undo off-work change', workUndoing: 'Undoing…',
    todayPlanSendAt: (s) => `Request time: ${s}`, todayPlanUpdatedAt: (s) => `Updated: ${s}`, todayTimelineLabel: 'Category timeline', todayTimelineOpen: 'Expand full timeline', todayTimelineClose: 'Collapse full timeline', todayCategoryAuto: 'Automatic category', todayCategoryLabel: 'Activity category', workPreviewTitle: 'Original and free schedule', workPreviewCancel: 'Cancel', workPreviewConfirm: 'Confirm day off',
    workCategory: 'Work', sleepCategory: 'Sleep', commuteCategory: 'Commute', mealCategory: 'Meal', personalCategory: 'Personal',
    workActivity: 'Work', sleepActivity: 'Sleep', commuteActivity: 'Commute', mealActivity: 'Meal', personalActivity: 'Own time',
    workPreviewStale: 'This preview is out of date. Preview again before confirming.',
    todayActualMeal: 'Meal', todayActualActivity: 'Activity',
    todayStorage: 'Storage issues', todayReload: 'Reload', todayRestore: 'Restore from backup', todayRestoreConfirm: (n) => `Restore “${n}” from backup? This replaces the current contents.`,
    todayThreadTitle: 'Little things to return to', todayThreadPh: 'Note an idea…', todayThreadAdd: 'Add note', todayThreadOwner: 'Noted by you', todayThreadCoo: 'Left by her', todayThreadDone: 'Did it', todayThreadDrop: 'Leave it for now', todayThreadDoneLabel: 'Did it', todayThreadDropLabel: 'Set aside',
    todayPlanRetry: 'Resend request', todayPlanRetryConfirm: 'Tomorrow’s plan is still pending. Resend the request?',
    /* --- persistent work scheduling / today-only changes --- */
    workTitle: 'Ongoing work schedule', workPolicyEnabled: 'On', workPolicyDisabled: 'Off',
    workPolicyHint: 'When off, new schedules skip work. Existing plans stay as they are.',
    workPolicyError: 'The work-scheduling rule could not be loaded or saved. Switching is temporarily unavailable.', workPolicySaving: 'Saving…',
    workDailyTitle: 'Change today’s schedule only', workTodayOn: 'Work as planned today', workTodayOff: 'Off work today (today only)',
    workHint: 'This only changes today’s schedule, not the ongoing work rule. Turning work off previews the changes first; confirming removes work events while keeping other arrangements.',
    workNone: 'There is no schedule to change today. The ongoing work-schedule switch is still available.',
    mealByHer: 'Her own meal times',
    mealByConfig: 'Meal times from config',
    mealHerSlots: (s) => `she set ${s}`,
    mealDefaultSlots: (s) => `default slots ${s}`,
    /* --- free time --- */
    freeTitle: 'Her own time',
    freeOff: 'Free time is off.',
    freeDone: (n) => `${n} logged today`,
    freeNext: (hm) => `next ${hm}`,
    freeNone: 'no slots',
    freeSkipped: 'no scheduled wake-ups today (she can still do anything)',
    freeNotYet: 'Nothing logged yet (not logging does not stop her doing things).',
    freeHint: 'A gentle reminder at these times. The list is only examples; what she does is up to her. Quiet while asleep; reminders while busy follow your settings.',
    freeSkippedSlot: (doing) => `skipped: she was ${doing}`,
    freeSkippedHint: 'To reach her while she is busy too: config → "Her own time" → "Call her while she is busy".',
    freeSkipToday: 'No wake-ups today',
    freeSkipDone: 'Done — no more scheduled wake-ups today.',
    freeStart: 'Start something now',
    freeStartDone: 'Fine — she can do whatever she likes right now.',
  },
};

export function tableFor(language) {
  return language === 'zh' || language === 'zh-Hant' ? TABLE.zh : TABLE.en;
}

export function groupMealEntries(entries, dayKey = (at) => {
  const date = new Date(at);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}) {
  const groups = [];
  const tableOf = (entry) => typeof entry.table === 'string' ? entry.table.trim() : '';
  const isMeal = (entry) => (!entry.kind || entry.kind === 'meal') && entry.bite !== true;
  for (const entry of entries) {
    const previous = groups[groups.length - 1];
    const at = entry.at;
    const valid = typeof at === 'number' && Number.isFinite(new Date(at).getTime());
    const matches = valid && isMeal(entry) && previous?.every((other) => {
      if (!isMeal(other) || typeof other.at !== 'number' || !Number.isFinite(new Date(other.at).getTime()) || dayKey(at) !== dayKey(other.at)) return false;
      if (entry.mealId || other.mealId) return entry.mealId === other.mealId;
      const table = tableOf(entry), otherTable = tableOf(other);
      if (table && otherTable && table !== otherTable) return false;
      return at === other.at || (table && table === otherTable && Math.abs(at - other.at) <= 15 * 60_000);
    });
    if (matches) previous.push(entry);
    else groups.push([entry]);
  }
  return groups;
}

export function mealGroupContent(entries, t, detail = false) {
  const content = el('div', 'feast-item-n feast-meal-group');
  const table = entries.find((entry) => typeof entry.table === 'string' && entry.table.trim())?.table;
  const title = table && table !== '自选一桌' ? `${table} · ${t.mealTableCount(entries.length)}` : t.mealTableCount(entries.length);
  content.appendChild(el('div', 'feast-meal-group-title', title));
  const dishes = el('div', 'feast-meal-dishes');
  for (const entry of entries) {
    const dish = el('span', 'feast-meal-dish');
    dish.appendChild(el('span', null, entry.text || entry.name || entry.id));
    if (entry.by === 'owner') dish.appendChild(el('span', 'feast-flag is-owner', detail ? t.historyDayOwner : t.owner));
    else if (detail && entry.by === 'self') dish.appendChild(el('span', 'feast-flag', t.historyDaySelf));
    if (entry.miss) dish.appendChild(el('span', 'feast-flag', t.miss));
    dishes.appendChild(dish);
  }
  content.appendChild(dishes);
  return content;
}

/** 九维口味的条色，按维度固定，扫一眼就能认出这道菜往哪边走。 */
export const TASTE_COLOR = {
  辣: '#e0533f',
  麻: '#a06be0',
  咸: '#6b7f99',
  鲜: '#3aa76d',
  甜: '#e07aa8',
  酸: '#d8a92c',
  苦: '#8a6a4f',
  油: '#c98a3c',
  香: '#3fa8a0',
};
export const TASTE_ORDER = ['辣', '麻', '咸', '鲜', '甜', '酸', '苦', '油', '香'];

export const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = String(text);
  return node;
};

/** <option> 也一样用 document 建，别依赖全局 Option。 */
export const option = (label, value) => {
  const o = document.createElement('option');
  o.textContent = label;
  o.value = value;
  return o;
};

export function tasteRows(taste) {
  const wrap = el('div', 'feast-taste');
  for (const k of TASTE_ORDER) {
    const v = Number(taste?.[k] ?? 0);
    const row = el('div', 'feast-taste-row');
    row.appendChild(el('span', 'feast-taste-k', k));
    const bar = el('span', 'feast-taste-bar');
    const fill = el('i');
    fill.style.width = `${Math.max(0, Math.min(100, v))}%`;
    fill.style.background = TASTE_COLOR[k] ?? 'currentColor';
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el('span', 'feast-taste-v', v));
    wrap.appendChild(row);
  }
  return wrap;
}

export function tasteTags(dish, t) {
  const tags = el('span', 'feast-tags feast-menu-flavors');
  for (const tag of (dish.tasteTags ?? []).slice(0, 2)) tags.appendChild(el('span', 'feast-tag', t.historyTasteLabels[tag] ?? tag));
  return tags;
}

export function dominantTaste(dish) {
  let dominant = '';
  let highest = 0;
  for (const key of TASTE_ORDER) {
    const value = dish?.taste?.[key];
    if (Number.isFinite(value) && value > highest) { dominant = key; highest = value; }
  }
  if (dominant) return dominant;
  if (TASTE_ORDER.includes(dish?.flavor)) return dish.flavor;
  return Array.isArray(dish?.tasteTags) ? dish.tasteTags.find((tag) => TASTE_ORDER.includes(tag)) ?? '' : '';
}

export function flavorBand(node, dish) {
  node.classList.add('feast-flavor-band');
  node.setAttribute('data-flavor', dominantTaste(dish));
  return node;
}

export function svgNode(tag, attributes = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

export function historyVisuals(records, t, now = Date.now(), heatmapDays = null, timeZone = '') {
  let zonedDate;
  try {
    zonedDate = timeZone ? new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    }) : null;
  } catch {}
  const dayKey = (date) => {
    if (zonedDate) {
      const parts = Object.fromEntries(zonedDate.formatToParts(date).map((part) => [part.type, part.value]));
      return `${parts.year}-${parts.month}-${parts.day}`;
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const today = dayKey(new Date(now));
  const [year, month, day] = today.split('-').map(Number);
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day - 13 + index));
    return { date: date.toISOString().slice(0, 10), count: 0, meals: [], notes: [] };
  });
  const displayDays = Array.isArray(heatmapDays) && heatmapDays.length === 14 ? heatmapDays : days;
  const counts = new Map(days.map((day) => [day.date, day]));
  const tastes = [];
  for (const entry of Array.isArray(records) ? records : []) {
    if (typeof entry?.at !== 'number' && (typeof entry?.at !== 'string' || !entry.at.trim())) continue;
    const date = new Date(entry.at);
    if (!Number.isFinite(date.getTime()) || date.getTime() > now) continue;
    const key = dayKey(date);
    if (counts.has(key)) {
      counts.get(key).count += 1;
      counts.get(key).meals.push(entry);
    }
    if (key >= displayDays[7].date && key <= displayDays[13].date && TASTE_ORDER.every((axis) => Number.isFinite(entry.taste?.[axis]))) tastes.push(entry.taste);
  }
  const heatmap = el('div', 'feast-heatmap');
  heatmap.setAttribute('role', 'group');
  heatmap.setAttribute('aria-label', t.historyHeatmap);
  displayDays.forEach((day) => {
    const square = el('button', 'feast-heat-cell', day.date.slice(-2));
    square.type = 'button';
    square.setAttribute('data-level', day.count >= 3 ? 2 : day.count ? 1 : 0);
    square.setAttribute('data-date', day.date);
    square.setAttribute('data-count', day.count);
    square.setAttribute('aria-pressed', 'false');
    square.setAttribute('aria-label', t.historyMealCount(day.date, day.count));
    square.title = t.historyMealCount(day.date, day.count);
    heatmap.appendChild(square);
  });
  const recentTaste = tastes.length >= 2 ? Object.fromEntries(TASTE_ORDER.map((axis) => [axis, tastes.reduce((sum, taste) => sum + Math.max(0, Math.min(100, taste[axis])), 0) / tastes.length])) : null;
  return { heatmap, recentTaste, days: displayDays };
}

export function tasteRadar(taste, t, recentTaste = null) {
  const point = (index, radius) => {
    const angle = index * 2 * Math.PI / 9 - Math.PI / 2;
    return [160 + Math.cos(angle) * radius, 160 + Math.sin(angle) * radius];
  };
  const polygon = (radius) => TASTE_ORDER.map((key, index) => point(index, radius).join(',')).join(' ');
  const svg = svgNode('svg', { viewBox: '-24 -24 368 368', class: 'feast-radar', role: 'img', 'aria-label': t.historyEatenChart });
  const title = svgNode('title', {});
  title.textContent = TASTE_ORDER.map((key) => `${t.historyTasteLabels[key]}: ${Number(taste[key]) || 0}`).join(' · ');
  svg.appendChild(title);
  for (const radius of [30, 60, 90, 120]) svg.appendChild(svgNode('polygon', { points: polygon(radius), class: 'feast-radar-grid' }));
  TASTE_ORDER.forEach((key, index) => {
    const [axisX, axisY] = point(index, 120);
    svg.appendChild(svgNode('line', { x1: 160, y1: 160, x2: axisX, y2: axisY, class: 'feast-radar-grid' }));
    const [labelX, labelY] = point(index, 144);
    const label = svgNode('text', { x: labelX, y: labelY, class: 'feast-radar-label' });
    label.textContent = t.historyTasteLabels[key];
    svg.appendChild(label);
  });
  svg.appendChild(svgNode('polygon', { class: 'feast-radar-area', points: TASTE_ORDER.map((key, index) => point(index, Math.max(0, Math.min(100, Number(taste[key]) || 0)) * 1.2).join(',')).join(' ') }));
  if (recentTaste && TASTE_ORDER.every((key) => Number.isFinite(recentTaste[key]))) {
    svg.setAttribute('aria-label', t.historyTasteCompare);
    const recent = svgNode('polygon', { class: 'feast-radar-recent', points: TASTE_ORDER.map((key, index) => point(index, Math.max(0, Math.min(100, recentTaste[key])) * 1.2).join(',')).join(' ') });
    const recentTitle = svgNode('title');
    recentTitle.textContent = `${t.historyTasteRecent}: ` + TASTE_ORDER.map((key) => `${t.historyTasteLabels[key]}: ${Math.round(recentTaste[key])}`).join(' · ');
    recent.appendChild(recentTitle);
    svg.appendChild(recent);
    title.textContent = `${t.historyTasteAll}: ${title.textContent} · ${recentTitle.textContent}`;
  }
  return svg;
}

export function block(title, content) {
  const b = el('section', 'feast-block');
  b.setAttribute('aria-label', title);
  b.appendChild(el('h2', 'feast-block-t', title));
  if (typeof content === 'string') b.appendChild(el('div', 'feast-prose', content));
  else if (content) b.appendChild(content);
  return b;
}

export function withPlace(text, place, language) {
  return String(text ?? '') + (place ? (language === 'en' ? ` (${place})` : `（${place}）`) : '');
}

export function line(label, value) {
  const p = el('div', 'feast-line');
  p.appendChild(el('b', null, `${label}：`));
  p.appendChild(document.createTextNode(String(value ?? '')));
  return p;
}

// Browsing preferences are persisted; text drafts remain in this module session only.
export const viewSessionMemory = new Map();
export const viewFallbackScopes = new WeakMap();
let viewFallbackSequence = 0;
async function viewMemory(ctx, panelId) {
  let context = {};
  try { context = await ctx.invoke('viewState', []) || {}; } catch { /* old host: session-only fallback */ }
  const persistent = typeof context.scope === 'string' && /^[a-zA-Z0-9:_-]{8,160}$/.test(context.scope);
  let scope = context.scope;
  if (!persistent) {
    if (!viewFallbackScopes.has(ctx.root)) viewFallbackScopes.set(ctx.root, 'local-' + (++viewFallbackSequence));
    scope = viewFallbackScopes.get(ctx.root);
  }
  const key = 'fish-every-day.ui.v1.' + scope + '.' + panelId;
  let entry = viewSessionMemory.get(key);
  if (!entry) {
    let browse = {};
    if (persistent) try {
      const saved = JSON.parse(globalThis.localStorage?.getItem(key) || 'null');
      if (saved?.version === 1 && saved.browse && typeof saved.browse === 'object' && !Array.isArray(saved.browse)) browse = saved.browse;
    } catch { /* storage is optional and may be denied */ }
    entry = { browse, drafts: {} }; viewSessionMemory.set(key, entry);
  }
  return { get browse() { return entry.browse; }, drafts: entry.drafts, context,
    saveBrowse(value) {
      try {
        const encoded = JSON.stringify({ version: 1, browse: value });
        if (encoded.length > 16000) return;
        entry.browse = JSON.parse(encoded).browse;
        if (persistent) try { globalThis.localStorage?.setItem(key, encoded); } catch { /* keep session copy */ }
      } catch { /* browsing state must never interrupt a business action */ }
    },
  };
}
export function viewScrollOwner(root, wrap) {
  const candidates = []; let node = wrap;
  for (let depth = 0; node && depth < 10; depth += 1) {
    if (!candidates.includes(node)) candidates.push(node);
    node = node.parentElement || node.parentNode || node.host || null;
  }
  if (root && !candidates.includes(root)) candidates.push(root);
  for (const candidate of candidates) {
    try {
      const style = typeof getComputedStyle === 'function' ? getComputedStyle(candidate) : null;
      if (/(auto|scroll)/.test(style?.overflowY || '') && candidate.scrollHeight > candidate.clientHeight) return candidate;
    } catch { /* Document and ShadowRoot are not elements */ }
  }
  return candidates.find((candidate) => Number(candidate.scrollTop) > 0) || wrap || root;
}
export function viewScrollTop(root, wrap) { return Math.max(0, Number(viewScrollOwner(root, wrap)?.scrollTop) || 0); }
export function setViewScrollTop(root, wrap, value) {
  const owner = viewScrollOwner(root, wrap); if (owner) owner.scrollTop = Math.max(0, Number(value) || 0);
}
export function replaceViewIsland(oldNode, nextNode) {
  if (!oldNode?.parentNode) return nextNode;
  if (typeof oldNode.replaceWith === 'function') oldNode.replaceWith(nextNode);
  else oldNode.parentNode.replaceChild(nextNode, oldNode);
  return nextNode;
}

/** 首屏一次画多少张卡；「再看 N 道」往上加。800 张全画是 8000 多个节点。 */
export const MENU_PAGE = 24;

export function toast(root, ctx, text, bad = false) {
  const old = root.querySelector('.feast-toast');
  if (old) old.remove();
  const node = el('div', `feast-toast${bad ? ' is-bad' : ''}`);
  node.appendChild(el('span', null, text));
  const close = el('button', null, '×');
  close.setAttribute('aria-label', tableFor(ctx.language).closeFeedback);
  close.onclick = () => node.remove();
  node.appendChild(close);
  node.setAttribute('role', bad ? 'alert' : 'status');
  node.setAttribute('aria-live', bad ? 'assertive' : 'polite');
  root.appendChild(node);
  if (!bad) ctx.timeout(() => node.remove(), 4000);
}

// ---------------------------------------------------------------------------
// 菜单面板
// ---------------------------------------------------------------------------

export { CSS };
