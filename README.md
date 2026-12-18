# 鱼的每一天 · cortico-world-feast

**她有自己的生活，而我也在她的生活里。**

`2.0.0` · 生活的温度　|　[使用指南](GUIDE.md) · [更新日志](CHANGELOG.md) · [发布说明](PUBLISHING.md)

昨天她读到第 47 页，故事里的灯塔刚刚亮起来。今天打开 Coo，她又坐在地毯上接着读。到了晚上，冰箱上也许多了一张纸条。她给你留了半块蛋糕，连上面那颗樱桃也归你。

![今天的小屋和昨天记下的阅读进度](assets/screenshots/2.0.0-today-light.png)

打开「今天」就能看看小屋和她手头的事，翻翻手账，或从「今日小桌」挑一餐。想自己选菜，可以去「菜单」。想和她同桌，就打开「一起吃饭」。下次想知道她曾经喜欢哪道菜，去「吃过什么」找找她当时说过的话。

[作品与回忆](assets/screenshots/2.0.0-journal-light.png) · [一起吃饭](assets/screenshots/2.0.0-together-light.png) · [菜单](assets/screenshots/2.0.0-menu-light.png) · [吃过什么](assets/screenshots/2.0.0-history-dark.png) · [冰箱上的纸条](assets/screenshots/2.0.0-letter-dark.png)

「今天」把日程、实际经历和接下来的安排分开。双方都可以留下想继续的小事，最多同时保留 8 件。她可以选择接着做或放下。共同约定需要双方答应。小事独立保存在 `feast/threads.json`，清理日程时保留。

当前有 19 个工具、8 个事件和 4 个面板。`feast_life_style` 可以预览「安静 / 日常 / 活跃」三套提醒预设。仅在用户明确要求应用时，携带预览的 `revision` 修改七项已有提醒设置。

记录正常更新时保留一份上次有效内容的 `.bak`。损坏记录在首页显示异常，支持重新读取；有有效备份才显示恢复，恢复前另存原文件为 `.corrupt-时间戳-标识`。主记录损坏时仍能打开首页恢复，吃饭相关写入暂停。等待她写明天超过十分钟后，可以手动重发邀请，原日程保留。

> **只想学会怎么用？** [`GUIDE.md`](GUIDE.md) 里有四个面板的操作说明、用餐流程、配置和常见问题。
> 这一份 README 讲的是"里面有什么、为什么这么做"。

0.7.0 起她有自己的日子：每晚到点请她自己写明天怎么过，第二天按它过；主人能在「今天」面板看此刻她在哪儿、临时改掉某一段。下面「[她的一天](#她的一天)」一节讲这个。0.7.3 起她会看**真实天气**（默认关：填了你自己城市的名字才提，见下面「天气」一节）。

**可选扩展联动**：

| 扩展 | 联动内容 | 开关 |
| --- | --- | --- |
| 「鱼的生图包」`cortico-world-imggen` | 由主对话按需使用已有绘图工具，桌宠自由选择穿搭 | `lifePhotoHint` |
| 「从0开始的肥鱼大冒险」`cortico-world-fun` | `story` 提供地点与故事建议；会话有 `fun_home_room` 时引导同步房间姿势 | `lifePlaceSource` 控制地点建议；姿势引导以当前会话工具为准 |
| 「鱼的每一天」（别的扩展反过来用它） | 可在 `lifeFreeMenu` 里手写自由时间的例子 | — |

以上扩展均为可选，不装也 100% 独立可用。`lifePlaceSource` 只提供 `story` 与 `off`，完全由此设置控制：`story` 提供肥鱼大冒险地点与故事建议，来源不可用时不回退；`off` 不添加自动地点提示，手写内容照常保留。新配置默认解析为 `off`；需要地点与故事提示时，请在设置里切为 `story`。已有 `story` / `off` 配置保留；仅旧版显式开启 `lifeStoryOn === true` 时迁移为 `story`，其余均迁移为 `off`，不再检测 `worlds.fun.enabled`。

指定故事有两处入口：用户在从0开始的肥鱼大冒险「出游」面板确认开始，或直接在聊天里用 `fun_story_start` / `fun_story_act`（「文字通道也能玩故事」默认开启，关掉后聊天里只剩候选与详情）；会话里没有这两个工具或它们报未开启时，回到「出游」面板。你明确说选哪个时，她可以按你的原话（含序号）以你的名义提交并记为 owner；含糊的话只给待确认提议；轮到鱼时以 fish 身份提交；结束仍要你确认。计划、到点和普通 `fun_go` 都不等于指定故事开局。用户明确选择记生活后，才用 `feast_life_play(activity,note)` 留下实际摘要；保存成功才算记下。暂停、试玩、未完成不自动完成或记账，复制摘要不等于同步，也没有 `sourceRef` 幂等保证。操作见[使用指南](GUIDE.md#从计划到游玩记录)，准确接口见[D2 开发说明](#d2-故事查询契约开发说明)。

### D2 migration (English)

`worlds.feast.lifePlaceSource` accepts `story | off` and fully controls place/story suggestions: `story` provides suggestions from Adventures of Fat Fish from Scratch; `off` adds no generated place hints and keeps handwritten content. Story mode does not fall back when the source is unavailable. New configuration resolves to `off`; switch to `story` in settings when you want those suggestions. Existing `story` / `off` choices are preserved. Only an explicit legacy `lifeStoryOn === true` migrates to `story`; all other legacy values migrate to `off`. The setting no longer checks `worlds.fun.enabled`. Both integrations are optional; Fish Every Day works independently without them.

A specific story starts either after you confirm it in the Outing panel of Adventures of Fat Fish from Scratch, or directly from the conversation through `fun_story_start` / `fun_story_act` ("play stories from text" is on by default; with it off, chat keeps only the candidate and detail queries). If those tools are absent or report themselves disabled, go back to the Outing panel. When you explicitly say which option to take, the assistant may submit it on your behalf from your own words (including ordinals) and the receipt records `owner`; vague words only produce a proposal to confirm. On the fish's own turn it submits as `fish`, and closing still needs your confirmation. `fun_go` does not launch a specified story, and the management tool `fun_story` is not a query or launch substitute. Match a saved recap to the target trip ID or run ID; the most recent saved recap may be about an earlier trip. A free-time invitation is not consent to record. Record actual play only when you explicitly choose to, using `feast_life_play(activity,note)`. Its receipt is plain `text`; claim success only after saving succeeds. Paused, unfinished and playtest runs are never automatically completed or recorded. Copying a recap is not a sync, and repeated writes have no `sourceRef` idempotency guarantee. See the [developer contract notes](#d2-故事查询契约开发说明) for exact tools and version evidence.

桌上是 824 道菜（28 个菜系组），每道都有九维口味分值、上桌的样子、香气、口感、余韵，和一段 40-400 字的实吃描写。她能自己按菜系挑着吃，主人也能从面板把一道菜端到她面前，或者整桌端过去；还能**和她一起吃一顿**——邀请她、互相喂一口，你吃了什么她也知道。**同一道菜每次吃到的都不一样**——温度、状态、配的那口都会变，所以连着吃三次不会说三遍同一句话。吃过什么、对什么反应、攒出来的口味画像跨天留着。饭点提醒默认开着，可以在配置里一键关掉。

---

## 里面有什么

**菜品库**：824 道，28 个菜系组。中餐 13 组 468 道、外餐 14 组 331 道，另有「特别餐食」1 组 25 道（白米饭 1 道 + 肯德基 / 麦当劳 / 汉堡王 / 海底捞各 6 道）。

| 中餐（13 组 468 道） | 外餐（14 组 331 道） |
| --- | --- |
| 川菜、粤菜、江浙沪菜、北方菜、湘菜、西南菜、东北菜、西北菜、闽台菜、鲁菜、鄂菜、徽菜、赣菜 | 日料、韩式、东南亚、南亚菜、墨西哥菜、拉美菜、意菜、法餐、南欧菜、中欧菜、东欧菜、英美菜、中东菜、非洲菜 |

**菜系和形态是两根轴，不混在一起。** `cuisine` 只说这道菜**从哪来**（川菜、法餐、中东菜…），`category` 只说它**是什么形态**（热菜、凉菜、主食、汤羹、面点、小吃、甜品、饮品、烧烤、火锅）。0.2.0 之前这两根轴是混着的——同一道菜可能既算「中式小吃」又算「江浙菜」，生煎包和小笼包就这么被拆到了两组。0.4.0 又把两根轴上残留的两个「例外组」清了：**家常菜**（风格，不是地域）和**甜品**（`category` 里已经有同名值）。所以现在一道菜只有一个菜系归属，想按形态找就筛 `category`——「甜品」是筛 `category` 得到的，不是筛 `cuisine`。

**唯一的例外是「特别餐食」这一组。** 白米饭没有产地可写（写哪个省都是编的），所以 0.6.0 单独给它放在 `src/data/staples.json`——**不叫「主食」**：那是 `category` 上的形态名，菜系里再用一次就是同一根轴出现两次（卡片会印出「主食·主食」，两个下拉各有一项同名）。2026-11 这组改名「特别餐食」，并加进肯德基 / 麦当劳 / 汉堡王 / 海底捞各 6 道——连锁快餐的菜是品牌的，按地域归组等于替它认了个祖籍。现在是白米饭 1 道 + 连锁 24 道 = **25 道**，上限被 `GROUP_CAPS = { staples: 25 }` 和一条守门测试钉死，多一道直接报错（DISH-SPEC 第 2.1 节写了理由）。和拆掉的「甜品」「家常菜」不同：那两个是风格/形态，会越收越多；这一组承认自己会收菜，所以把上限和构成都写死在校验器和测试里。

每道菜 15 个字段：`id` / `name` / `alias` / `cuisine` / `category` / `region` / `ingredients` / `method` / `serving` / `taste`（九维）/ `texture` / `aroma` / `finish` / `prose` / `keywords`。

九维是 **辣 麻 咸 鲜 甜 酸 苦 油 香**，0-100 的整数，按菜的真实口味给：麻婆豆腐的麻在 80 以上，清蒸鱼辣不过 10，糖醋排骨甜在 60-80。这些分值不是装饰——她在面板和工具回执里看到的条、算出来的口味画像，都是从这个数上来的。

**19 个工具**

| 工具 | 做什么 |
| --- | --- |
| `feast_menu` | 看菜单。按菜系 / 类别 / 标签 / 自由词筛，或随机给几道今天能吃的 |
| `feast_eat` | 吃一道。给出味道、香气、口感、余韵，加上「这一口」当下的样子（按吃过几回换角度） |
| `feast_taste` | 只看不吃，查一道菜的完整味道档案 |
| `feast_history` | 吃过什么、吃过几回、攒出来的口味画像 |
| `feast_reaction` | 记一句吃完的真实反应（`like` / `ok` / `dislike` + 一句具体的话） |
| `feast_skip` | 今天不想吃：跳过剩下的饭点 |
| `feast_combos` | 看有哪些套餐（一桌菜），每套现配出具体菜名 |
| `feast_combo` | 自己选套餐（`combo`）、点名 1–12 道菜（`dishes`），或按 `size` / `cuisine` 现配，选一种方式再逐道吃 |
| `feast_together` | `invite` 邀请、`feed` 分享一口、`end` 散桌。`look` 查看、`wish` 想吃、`keep` 留食、`bring` 取用、`note` 留纸条 |
| `feast_life_now` | 此刻在做什么、待会儿想做什么、今天早些时候做过什么 |
| `feast_life_view` | 看今天 / 明天 / 某一天给自己写下的打算（全天时间线） |
| `feast_life_plan` | 把明天（或某一天）的打算交回来记下；收到「该想想明天」的事件时用它 |
| `feast_life_adjust` | 临时改主意：用新的一段盖掉某一段；`activity` 留空 = 不做了 |
| `feast_life_play` | 记一笔真实进展，`threadId` 关联小事，`sourceRef` 避免同日留存的同来源记录重复入账 |
| `feast_life_thread` | 留下想继续的小事，或查看、完成、放下。也可发出邀请、答应或改期。双方确认后才算约定 |
| `feast_life_skip` | 今天不想被按时叫：跳过剩下的档（随时还是能自己动） |
| `feast_life_start` | 留空获取建议，填 `activity` 开始或更换居家活动，`threadId` 关联小事。单独填 `destination` 沿用出发和到家的日程同步 |
| `feast_life_day` | 定今天上不上班、几点吃；只动这两件事，日程正文不动（0.10.0） |
| `feast_life_style` | `list` 查看安静/日常/活跃提醒预设，`preview` 预览差量；仅按用户明确要求 `apply`，携带预览的 `revision`，只改七项提醒设置 |

**四个面板**（Coo 世界页签里）

四页统一采用暖调明暗双主题。「今天」有 24h 昼夜条、活动进度和今日小桌。「菜单」用主味色带辅助选菜，可收藏到本地 `wishlist` 并用「想端清单」筛选。收藏本身不端菜、不算吃过。「一起吃饭」支持快捷邀约。「吃过什么」有记忆留声、14 天饮食热力格和累计与近 7 天的双层九维雷达图。热力格与近期对比基于当前可用记录和设备时区，空格不代表当天没吃饭，吃过的口味均值也不等于明确喜欢。

- **菜单**里有「逛菜单」「推荐套餐」和「我的餐单」。先按类别和菜系筛选，点菜名查看味道档案。可以单点，也可以跨菜系选菜，或把 8 套预设中的一套放进底部选菜栏。展开选菜栏后可以换一道、配齐、保存或上桌。已有餐单继续使用原来的 `combos.json`。等待条会显示桌上剩余的菜和时间。
- **一起吃饭**。可以约一顿家常饭、工作午餐或下午茶。桌上的菜能直接喂一口或记作自己也在吃。点「再添点什么」可以继续选菜，适合分享的食物可以分着吃。她吃完后空桌默认保留 15 分钟，整顿饭默认最长 60 分钟，也可以随时散桌。
- **吃过什么**：吃过多少回、今天几回、尝过几道、口味画像（九维均值 + 一句句读出来的判断）、吃得最多的几道、最近几口（主人喂的那一口会单独标出来）、她自己记过的反应。
- **今天**。先看看海边小屋，点家具能查看相关的纸条、留食或活动进度。收起小屋也能读手账、调日程、配餐和翻看往期。临时切换动作后可以选择「恢复跟随日程」。

---

## 一桌菜是怎么配出来的

一张桌有两种定义，按**为什么这么定**分开：

- **固定桌** `dishes: [id…]`——就是那几道。你在面板上勾出来的桌用这种，勾了哪几道就是哪几道。
- **配方桌** `slots: [槽…]`——按槽位现配。8 套内置预设全是这种。

预设**一律不写死 dish id**。写死 5 个 id 的话，库一改名预设就悄悄指向不存在的菜；配方桌加了新菜自动受益。代价是"某个槽位在库里凑不出数"只会在真端上桌时才暴露，所以有一条守门测试钉着：**每个预设的每个槽位，现在就必须配得齐**。

**按口味配菜不是"取最相近的 N 道"。** 画像偏辣时的正确结果不是"5 道辣菜"，而是"辣的 2 道热菜 + 1 道解辣的凉菜 + 1 道汤"——**结构由槽位保证，槽内才按味道距离挑**。槽内也不直接取前 N 名，而是从前 3×N 名里按种子抽，否则每次配出来一模一样，而且几道菜会挤在同一个味道上。

一桌的口味签名是九维平均，但**饮品不算进去**——一杯奶茶的油咸辣天然接近 0，算进去会把「烧烤 + 蚕豆泥 + 奶茶」平均成「清爽」，那就成了假话。

自定义的桌单独存 `feast/combos.json`，不进 `state.json`：它是**你写的内容**，不是"她吃过什么"的记录，所以点「清空吃过的记录」不会把它一起删掉。

想让她把自选饭菜当成自己做的，在世界配置 → **饭点** 打开「**自己选的菜当作自己做的**」（`selfCooked`，默认关闭）。开启后，单点、套餐和搭配几道菜都按「她亲手做的」来讲；关闭时只说明自己选来吃，不指定谁做的。主人从面板端菜或一起吃饭时喂她的一口仍是主人投喂。这个开关控制生活设定，不增加烹饪流程；做好或摆桌不算吃过，仍由 `feast_eat` 逐道记账。

饭点提醒和工具回执现读设置，切换后下一条立即采用新说法，包括桌上剩菜；常驻说明在宿主重建提示词时更新，新回执说明优先。来源仍保存为 `self` / `owner`，不改写吃过的记录。

---

## 一起吃饭

前面那些都是"她吃"。这一块是两个**一起吃一顿**：有开始、有散桌。

在独立的「一起吃饭」面板里，这一顿有三种样子：

- **没在吃**：可直接邀请，也可用快捷邀约胶囊或带菜名的邀请。确认邀请后，她会收到一条 `feast.together`（`origin: internal`）问你一起吃点。
- **她说想和你一起吃饭（还剩 N 分钟）**：这是**她主动开口**。她那边没有向你发消息的通道，所以她的邀请只是挂在面板上等你回应 + 她自己会跟你说一句；你说「好，一起吃」这顿就开席。这种邀请**一天最多两次**、挂 **20 分钟**没人应就自己收掉——不催、不重发。
- **正一起吃**：上面写着起头的是谁、多少分钟了，下面能看到你都在吃什么、喂了她几口、她分了你哪一口（带「接过来 / 下次吧」），还有「散桌」。

在「一起吃饭」的餐桌上，「喂她一口」让她尝一尝，「我也吃这道」记下你自己吃的那份。你也可以直接在「我在吃…」里写一句话。

三条账分得很清楚，别混：

| 这件事 | 记在哪 | 为什么 |
| --- | --- | --- |
| 你喂她一口 | 进 `eaten`（标成"主人喂的一口"）+ `counts` | 吃进嘴里的就是吃过的；进 `counts` 之后「同一道第二口」的说法自然和第一口不一样 |
| 她回喂你一口 | 只记一条 gesture（喂了什么、你接没接） | 那是**你**吃的。进 `eaten` 会让"她吃过什么"说谎 |
| 你自己吃什么 | 只记在**这一顿**里 | 同上：`eaten` 是她的账，不是两个人的账 |

**一口不等于一道**：喂一口**不消耗桌上的菜**，它只是"这一顿她尝过这道"。所以喂到第几口、还剩几道，两个数不会互相打架。

**说你吃什么时别编**：从库里点一道，她会看到菜名和菜系；写一句（"在啃面包"）时，**那一句会先当菜名精确查一次库**——正好是库里某道菜的名字（或 id / 别名）就按那道记，不是菜名才当自由文本，并在事件正文里写明"这条没进库，只按他说的这句写"。两步都不许拿库里别的菜替你形容（自由文本**不做模糊匹配**：写"面包"不会命中"番茄蒜香烤面包"）。

**这顿怎么算完**：她的那份吃完后进入加菜宽限（默认 15 分钟），宽限结束、你说散桌、或达到总时长上限（默认 60 分钟）时收摊；收摊后面板上还留一句"刚才那顿：…"。会话说到底也是**短命的**，跟"端来的菜"一样住在 `state.json` 里。

---

## 她的一天

想和她一起看电影，直接在平时的聊天里说。暂停以后，点沙发可以翻看上次记下的进度。她若接着看，今天的小屋和手账也会跟着变。空档的小动作在本地运行，主对话按实际结果记录进展，离线期间不会补写。

手账里的「作品与回忆」收录真实加入过的片刻、已经写好的短作、按行程回执转记的纪念品，以及你手动关联的本地相片。详见 [使用指南](GUIDE.md)。

在 0.7.0 之前，她在鱼的每一天里只有一个时间维度：饭点。剩下的时间是空白的——你问她「你这会儿在干嘛」，她只能按常理推断；晚上十点说「早点睡」，她没有任何可参照的东西。

### 一晚一次，她自己写明天

到点（`lifeGenerateAt`，默认 22:00）推一条 `feast.life.plan`，正文里给出：

- 明天的日期和**日型**（上班日 / 休息日 / 外出日 / 宅家日 / 加班日 / 摸鱼日，按工作日周末加权挑，也可以在配置里固定一种）
- 最近三天的流水（做过什么，让她有连续感）
- 饭点（别把吃饭那两段排成别的事）
- 格式要求：从 00:00 排到 24:00、不重叠不留空档，每段 `{ start, end, activity, location, detail }`，想写穿了什么、手边有什么可以加 `outfit` / `props`

**用 `feast_life_plan` 交回**，World 用 `normalizePlan` 校验（至少两段、每段要有 `activity`）、补空档、去重叠，落盘。**她没写就模板兜底**，第二天总归有内容。

**零 API Key。** World 契约不允许直接读 Memory、也不允许调 Persona 的工具，`host.cognition?` 也不保证存在——所以这里**不内置任何模型调用**。用的是她已经配好的那个模型，她的人设由 Coo 自带，不读 `AGENT.md`。

**不重复叫她**：推之前先落一个 `pending` 占位（`items` 为空——补了空档的话看起来就像她已经想好了）。重启、tick 重入都不会重复叫同一天；主人也能在面板上手动按「请她写明天」再叫一次。

### 「能做的事」：帮助她把日程写得更具体

默认她写出来的日程可能很空——「在家玩」「自己的时间」，读起来像空白，聊起来也没东西可抓。`lifeDoings` 是给这件事的配置：**按日型给她备一张「这天真能做什么」的单子**，每晚请她写明天时一起递给她。

```
上班日：
- 在公司写方案，被叫去开会
- 午休找主人聊两句（qq 发消息）
- 摸鱼刷一会儿视频（bvp_watch_now mode="text"）
休息日：
- 睡到自然醒，起来泡杯茶
- 追番（bvp_watch_now mode="text"）
- 下楼买菜，顺手发条空间动态（qq_qzone action=post）
```

规则（容错：写歪了只是少几行，不报错）：

- 一行只写「日型名：」开一节；日型名认名字（`上班日`）也认 id（`workday`），大小写和空格都不计；
- 以 `-` / `*` / `•` / `1.` 开头的行是一件，不写符号的普通行也算一件；
- 第一节之前、没写日型的那些行 = **所有日型通用**的兜底；某个日型没有专属节时才用它；
- **留空 = 不生效**，跟以前一样由她自己编。

那段正文的措辞写死是「从里面挑也行、自己另想也行、一件都不挑也行」——它是**例子**，不是待办；不进系统前缀，只在那一条邀请里出现。

如果在 `lifeDoings` 或 `lifeFreeMenu` 里写了具体工具，使用前请确认当前会话确实提供该工具。未提供时可以改用通用说法或另作安排。

### 提醒恢复与配置默认值

应用恢复运行时，如果容错窗口内积压了多个提醒档位，只按最近一档提醒一次，较早的档位一起记为已处理。正常运行时仍按各档位提醒；睡着时不消耗档位，忙碌时仍遵循“忙着的时候也叫”开关。

提醒已送达但记录保存失败时，后续检查只重试保存，保存成功前不发送新的定时提醒；关闭自由时间提醒后也会尝试补存，正常停止时再尝试一次。若进程在保存成功前崩溃，重启后仍存在重复提醒的可能，当前宿主接口未承诺事件去重。

宿主可能先合并默认值，再把配置交给扩展。因此磁盘配置没有某个键，不代表运行时缺值或面板显示错误；宿主已合并默认值时不强行补写磁盘。诊断应对比磁盘配置、宿主实际生效值和面板显示值。

“能做的事”清单只用于计划参考，不验证任意工具是否安装或执行成功；写入日程不等于实际完成。

### 主对话怎样知道「此刻在做什么」

Cortico 的 `envPromptVars()` **只在前缀重建时重算**，不是每轮请求。把「此刻」放进去，她会一整天以为自己还在早上那件事里。

主对话可以从以下几处了解近况。

| 层 | 载体 | 变多快 | 管什么 |
| --- | --- | --- | --- |
| **低频** | `{{feast_life_block}}`（进系统前缀） | 一天一两次 | 今天是什么日子、全天打算、**傍晚之后**附上明天的 |
| **中频** | `feast.life.moment` 事件 | 换一件事才一次 | 时段切换时搭车推一句「这会儿在…」 |
| **随消息** | `feast.life.fact` 事件 | 本段有记录变化，或相隔至少 20 分钟再聊 | 区分确认过的地点、进行中活动和过去的经历。使用宿主 `piggyback`，不主动唤醒 |
| **按需** | `feast_life_now` 工具 | 她自己问 | 精确到半小时的「此刻」+ 待会儿想做的 + 今天早些时候 |

时段事件走 `debounce` 投递（不打断她），**睡觉时段不推**，同一段里不重复推。饭点事件的正文也顺带一句「你这会儿本来在…」，把两条线缝上。

`feast_life_now` 分开列出原安排、当前活动和真实记录，地点确认带上当时的时间。回执省去系统前缀中已有的说话方式和通用工具说明。宿主缺少 `pushDeferred` 时仍可用这个工具核实近况。

### 会花多少 token / 上下文

当前常驻内容包括 19 个工具的定义、`ENV_PROMPT.md` 和低频更新的生活前缀；事件与工具回执则进入对话历史。具体 token 用量取决于模型分词、日程长度、配置与实际调用次数，旧版工具数量和三档提醒的估算不再适用于当前默认配置。

默认每晚 22:00 邀请写明天、每天 21:00 提醒一次自由时间；时段事件默认关闭，饭点默认不重复催。想减少上下文，可减少 `lifeFreeSlots` 档位或关闭对应提醒，也可开启 `feastTerseReceipts` 使用紧凑高频回执。`lifeEnabled: false` 会关闭生活前缀和日程提醒，工具仍可用。

### 她自己的时间

日程说的是「打算」，这一块说的是「真的去做了」。原来那个独立的**自由时间**扩展（`cortico-world-playtime`）已经并进来了。

到点（默认 **21:00**；「活跃」预设为 **10:00 / 14:00 / 21:00**）推一条 `feast.life.free`：说「现在是你自己的时间」（或按日程换一种说法，见下），给一份**例子**，想做什么就做什么，做完随手 `feast_life_play` 记一笔。

**档数就是一天最多叫几次。** 0.8.0 删掉了「记到几件就不再叫」那条线（`lifeFreeGoal`）和「没记就催」（`lifeFreeRetryMin` / `lifeFreeMaxRetries`）：那条线数的是**记录**、管的是**呼叫**，真实效果是越投入越早被掐；而催促本来就该由下一档来做——一个时刻表不需要再内建一个闹钟。想叫她少几次就少写几个点，想多一点就多写几个。

**这次该说什么，由日程决定**（唯一判据 `classifyItem`，`src/life/kind.js`）：

| 日程里此刻 | 说什么 |
| --- | --- |
| 空着（刷手机、发呆、收拾屋子都算） | 「现在是你自己的时间」+ 例子（默认那段，`EVENT_LIFE_FREE` 原文） |
| 在睡觉 | **不叫**，永远不叫（`lifeFreeBusyCall` 也不管睡不睡） |
| 在上班 / 通勤 / 开会 | `lifeFreeBusyCall` 关（默认）= 不叫，面板留一行「没叫：她那会儿在上班」；开 = 叫，但只说「这会儿你在上班，想记就随手记一笔」，**不贴「出去转转」那种例子** |
| 还没有日程 | 「有点空档」，例子照给 |

睡觉永远不叫、忙时换个说法而不是撒谎——这是 0.8.0 的主线：同一句话不再既说「这是你的时间」又说「你在上班」。`feast_life_start`（她主动问）和面板「现在就想动」走同一个判据，上班时段会照实说「这会儿你在上班」，不再一口咬定「现在是你自己的时间」（想动照样能动，只是不骗她）。

**这是「报备」用法的开关。** 一天六档拍照报备那套（08:10 / 10:30 / 12:20 / 15:00 / 18:30 / 21:30），以前上班那两档会被静默跳过、要手改代码让「上班也照叫」；现在打开 `lifeFreeBusyCall` 就是六档全到，措辞自动换成报备。关着就当没这回事。

叫醒事件里会带上日程的那一段，把两条线缝上：

> 【鱼的每一天 · 你自己的时间 · 21:00】现在是你自己的时间，不是主人找你，也不是待办。
> 你现在在家，随便做点什么都行。
> 今天已经玩过：还没。
> 想做的话，下面这些只是个例子，不照着也行；想到什么就做什么，什么都不做也可以：
> - 出去转转，走一小段路，看看外面现在什么样
> ...
> 做完随手用 `feast_life_play` 记一笔……不记也没关系，记只是给你自己攒。

**菜单是可配置文本，默认只给通用说法。** 不点名任何别的扩展的工具——World 契约不允许一个 World 依赖另一个扩展，认证也查这条。想让她真用上某个工具（客厅、B 站、空间动态…），自己在 `lifeFreeMenu` 里写明：

```
- 去客厅坐坐（parlor_query {op:"rooms"} 看有哪些客厅 → parlor_room {op:"visit"} 进一间，有人说话用 parlor_message {scope:"room"} 回一句）
- 发一条空间动态（qq_qzone action=post）
```

### 地点来源选择（`lifePlaceSource`）

在「她自己的时间」卡选择 `story` 或 `off`：`story` 提供肥鱼大冒险的地点与故事建议，来源不可用时不回退；`off` 不自动添加地点提示，手写菜单照常保留。新配置默认解析为 `off`；需要这些提示时请在设置里切为 `story`。仅旧版显式开启 `lifeStoryOn === true` 迁移为 `story`，其余迁移为 `off`；已有 `story` / `off` 配置保留。此设置不再检测 `worlds.fun.enabled`。

### 鱼的小世界旧路径（由 `lifePlaceSource` 控制）

此节保留供旧锚点链接定位。1.0.0 起不再提供旧地图自动提示或旧来源模式；当前设置见上一节。

### 房间姿势同步引导（1.1.0）

`src/ENV_PROMPT.md`（`rev=1.0.1`）、`feast_life_start` / `feast_life_adjust` 工具说明和 `feast.life.moment` 事件说明共同提供双向引导：主对话开启或切换日常活动时，以及回应日程时段切换事件时，若当前会话存在 `fun_home_room`，可顺手同步对应 `activity` 姿势与简短备注。同一活动延续不重复调用；没有工具就自然跳过。这里没有新增插件依赖或后台自动同步，姿势调用不替代 `feast_life_play` 的实际经历记账。


**记账单独存一份** `<数据目录>/feast/life/play-YYYY-MM-DD.json`，不写进日程：`feast_life_plan` 会整个重写一天，记进去她下次交回就覆盖了。计划和事实的生命周期不同，就该分开存。

「今天」面板底下那块「她自己的时间」显示今天记了几件、下一档几点、她做了什么。**唯一会出现的沉默会写出来**（`21:00 · 没叫：她那会儿在上班`），旁边还带一句去哪里打开「忙着的时候也叫」——0.7.1 这里是纯静默，面板上只剩「今天没有了」，很容易以为功能坏了。

判据是**排除法**，而且只有一处（`src/life/kind.js` 的 `classifyItem`，返回 `asleep / busy / free / none`）：只排除明确被占用的（睡、回笼觉、午睡、上班、通勤、开会、加班、居家办公…），其余一律算她的空档。0.7.1 用的是白名单（`自己的时间|自由|在家玩|休息|摸鱼|追剧…`），实测在真实日程的 13 段里只命中 2 段、默认三档里两档被静默跳过——白名单判反了会互相打脸（上班时说「这是你的时间」），但把「她分明闲着」漏掉一样是错，所以折中成排除法。

睡觉是占用词的子集，**先判睡再判忙**：「午睡」算睡着，不会被当成 busy 去报备。睡觉的判据和自由判断共用这一张表——以前各处都写 `/睡/`，认不出「回笼觉」「打盹」「补觉」，那一档会把她从回笼觉里叫起来。

### 她当天可以改主意

日程不是刻在石头上的，`feast_life_adjust` 给她三条路：

| 想做的 | 怎么做 |
| --- | --- |
| 改成别的 | `start` / `end` + `activity`，原来压在这段上的安排被截断或拆开 |
| **不做了** | `activity` **留空**。挖出来的洞归**后面那一段**（「算了不去了，直接开始下一件」） |
| 取消开头那一截 | 同上，会补一段中性的「在家」，不会变成凌晨起床 |

**为什么洞归后一段**：归前一段的话，取消「出门散步」会把「吃午饭」拉成三个小时——那是在撒谎。

**过去改不了**：今天已经过完的时段她不能回头改。日程是**计划**，过去应该是**事实**，回头篡改就等于在编自己做过什么。她真忘了就用 `feast_life_now` 查。配置项 `lifeAdjustPast`（默认 `false`）可以打开；**主人从面板改不受这个限制**——那是在补记事实，改动署名记成 `owner`。

**改完立刻生效**：缓存马上更新，另外补一条 `feast.life.moment`（`meta.reason: 'adjust'`）。`#lifeMoment` 靠段标识做 debounce，改完那一刻它还停在旧段上——不主动补的话，她下一秒说话的依据还是旧的。只有改到「此刻」那一段才推，改晚上的事不会冒一条。

系统前缀里「今天的打算」那行下面还有一句许可，把这件事说在做决定的时刻：

> 今天的打算：起床洗漱、吃早饭 → 通勤 → 上班 → …
> （这是你早上给自己写的，不是任务，随时可以变——想改成别的就用 `feast_life_adjust` 盖掉那一段，不想做了就把 `activity` 留空，改完直接说决定本身。）

### 今天面板

- **顶部一条「此刻」**：现在几点、落在哪一段（`约 19:30，在吃晚饭（家）`），睡着时说「她睡着了」。
- **今天 / 明天的时间线**：每段写时间、在做什么（带地点）、以及她写的细节 / 穿着 / 手边的东西 / 和谁在一起。**此刻那一段用强调色点亮，过去那些压暗**。**饭点挂在对应的那一段上**（`饭点 18:00`），**吃过的那一档打勾**；**点任意一行**，起止和活动名自动填进「临时改主意」。
- **请她写明天**：跟着明天的状态走——没写 = 「请她写明天」；等她写 = 灰掉的「已经跟她说了…」；**她已经写好 = 「请她重新想想」+ 二次确认**。见下面那张表。
- **临时改主意**：填一段时间 + 一件事，盖上原来那段（原来的会被截断或拆开）。**「做什么」留空 = 不做了**。改动记进 `changes`，时间线上标出来。**已经过去的时间从面板改不了吗？**——面板这条路是放行的（主人是在补记事实），她的工具那条路锁着。
- **往期**：最近 30 天，点一天展开全天。

「请她写明天」为什么要有状态：

| 明天的状态 | 按钮 | 按了会怎样 |
| --- | --- | --- |
| 还没写 | 「请她写明天」 | 落占位 + 推一条请她写的消息 |
| 她在写、还没交回 | 「已经跟她说了…」（灰的） | 不重复催，也不重写占位 |
| **她已经写好了** | 「请她重新想想」 | 先问你一句；**只推邀请、不落盘**——她真交回了才盖掉旧版，不理会就原样留着 |

0.7.1 在这里是无条件 `pendingDay()` 覆盖：点一下就把她**已经写好**的明天清成「等她写」的空壳（实测 `source: coo`、3 段 → 点一下 → `source: pending`、0 段）。连点三下还会推三条 `feast.life.plan` 事件。

面板**不复用** `momentLine()`——那是给模型看的事件正文，末尾带着「不用特意跟主人汇报」，显示给主人就是一句写给 AI 的话。服务端 `list` 因此返回结构化数据（`nowItem` / `nowMinute` / `nowHm` / `mealSlots` / `eatenToday`），句由面板自己拼。

### 活动进度和生活记录

「今天」的小屋、手账和 `feast_life_now` 共用当前活动。日程保留原安排，活动开始才记下时间。主对话可关联同一件小事，接续之前的真实进度。具体体验和开关见 [使用指南](GUIDE.md#她自己的时间)。

可选的配图提醒只提供一句建议。主对话自行选择是否使用会话内可用的绘图工具。插件不扫描素材库、不自动补服饰，也不在后台请求生图。旧日程里的穿着和 `outfitSource` 照常保留。

### 界限

- `scene` / `outfit` / `props` 是日程里的可选文本字段，按提交的内容保留。
- 日程存 `<数据目录>/feast/life/YYYY-MM-DD.json`，一天一个文件，`tmp → rename` 原子写（断电不会留半个 JSON）。
- 清「吃过的记录」保留日程，清「她的一天」保留饮食记录和自选餐单。各清理项的范围见 [使用指南](GUIDE.md)。
- 关掉 `lifeEnabled` 时，`envPromptVars()` 返回 `{ feast_life_block: '' }` 而**不是 `null`**：`null` 会把整份 `ENV_PROMPT`（连饭点说明）一起省略。
- 这个方法**永不抛错**（契约里抛错会把整个 World 卸载），全程 `try/catch` 兜住。

---

`feast_eat` 的回执不是把档案贴一遍。它分两层：

**事实层**（每次一样）：上桌的样子、香气、口感、余韵、整段 `prose`。这是这道菜的底。

**当下层**（每次不同）：温度怎么变的、这一回该说哪个角度（第一回的"第一印象"、第二回的"吃了一半怎么变"、第三回起的"熟客例行"）、吃的时候什么状态、配了什么、吃到一半有什么变化。用 `${dish.id}|${第几次}|${日期}` 做种子，所以同一道菜连着吃两次读起来不一样，而同一个「第几次 + 同一天」重放是稳定的（测试锁住了这一条）。

角度是按次数**硬绑**的，不是从一个大池子里随机抽——随机抽的话第二回仍可能落到第一回那套话上。三档各自 7-8 句，同一天连吃两回也不会挑到同一句。

不合口味的时候（`dislikeChance` 掷中）会另起一句，并且指出**这道菜自己最强的那个维度**顶住了她——麻婆豆腐是「麻起来之后什么都尝不出来」，不是随便套一句「太咸」。

---

## 饭点提醒

默认 **11:30 和 18:00** 各一顿，可以在配置里改时间、加档位、或者整个关掉。

- 到点推一条 `feast.meal` 事件（`origin: internal`，是她自己的饭点，不是主人发的消息）
- 正文写今天吃过什么 + 三道候选，让她自己挑
- 默认不重复催饭（`mealMaxRetries=0`）；若开启重试，按 `mealRetryMin`（默认 40 分钟）和次数上限提醒
- 她说 `feast_skip` 就今天不再叫
- 应用 15:00 才打开这种：一天一档都没叫过的话，补最近过去的那一顿，不让一整天白过
- 上一顿挂太久（2 小时）就放掉，但**同一拍还会看下一档**——午饭没吃不该把晚饭一起吞掉

`worlds.feast.*` 分成 7 张配置卡，共 48 项。`DEFAULTS` 含宿主管理的 `enabled` 共 49 键。若你在 WebUI 改过 `ENV_PROMPT.md`，升级不会自动合并，详见 [提示词覆盖说明](GUIDE.md#改过提示词的人必看)。

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `false` | 世界总开关（install.ps1 会设成 true） |
| `mealReminder` | `true` | **饭点提醒开关**。关掉就完全不叫，菜单和工具都还在 |
| `mealSlots` | `11:30,18:00` | 饭点档位，逗号分隔（中文逗号也认）。她自己在日程里定了这一天的饭点时以她定的为准 |
| `mealSlotsByHer` | `true` | **饭点由她自己定**（0.10.0）。开着：她写日程时顺手带 `mealSlots`（最多 4 档），白天也能用 `feast_life_day` 改；她没定的日子仍用上面那组兜底。关掉 = 她定过也不采用 |
| `mealGraceMin` | `20` | 超过多少分钟就不算「到点」了 |
| `mealRetryMin` | `40` | 没吃的话隔多久催一次 |
| `mealMaxRetries` | `0` | 最多催几回（默认只叫一次，不重复催饭） |
| `tickSec` | `30` | 多久看一次表 |
| `askReaction` | `true` | 回执里是否提醒她记一句反应 |
| `selfCooked` | `false` | **自己选的菜当作自己做的**。只影响她自选饭菜的说法，主人端菜和喂一口保持主人来源；热改后新回执立即采用当前设置 |
| `dislikeChance` | `0` | 吃到不对付的概率（%） |
| `avoidRepeat` | `true` | 随机挑菜时避开上一次那道 |
| `ownerFeedTTL` | `30` | 主人端来的菜（或一桌）几分钟后收走 |
| `comboSize` | `4` | 没指定套餐时，「来一桌」配几道 |
| `feastTerseReceipts` | `false` | 紧凑高频工具回执，保留饭菜来源边界；默认关闭 |
| `togetherInviteMin` | `20` | 她挂着的那条「想和你一起吃」留多久 |
| `togetherMaxInvites` | `2` | 她自己一天最多主动邀请几次（0 = 不主动邀请） |
| `togetherTTLMin` | `60` | 一顿「一起吃饭」最多挂多久，到点自动散桌 |
| `togetherEmptyGraceMin` | `15` | 她那份吃完、桌上空了之后还留多久让你加菜；`0` = 空了就收（0.15 及以前的行为） |
| `menuSize` | `5` | 每次随机给几道 |
| `lifeEnabled` | `true` | **「她的一天」总开关**。关掉后不生成日程、不往系统提示里放她的日子、不推时段事件；饭点照旧 |
| `lifeGenerateAt` | `22:00` | 每晚几点请她自己写明天 |
| `lifePrecision` | `halfhour` | 「此刻」精确到哪一档：`minute` / `halfhour` / `block`。只影响工具和事件，**不进系统前缀** |
| `lifeUpcoming` | `1` | 「她待会儿想做」最多列几件 |
| `lifeTomorrowAfter` | `18:00` | 过了这个点，系统前缀里附上明天的打算（一天只变一次，不打穿前缀缓存） |
| `lifeMomentEvents` | `false` | 开启后时段切换时搭车推一句（debounce、睡觉不推）；回应时可按会话工具同步房间姿势 |
| `lifePhotoHint` | `false` | 在自由时间和饭点提醒中提示可以使用已有绘图工具 |
| `lifeWorkStyle` | `commute` | 工作日怎么上班：`commute` 传统通勤（默认，与旧版一致）；`wfh` 居家轻办公，工作日不再排通勤。只影响**之后新挑**的日型，已写好的居家日切回也不改判。固定日型优先于这一项 |
| `lifeDayType` | 空 | 固定日型：留空按工作日/周末加权挑；填 `workday` / `restday` / `outing` / `homebody` / `overtime` / `slacking` / `wfh` 就固定用它（固定日型优先于上班方式） |
| `lifeVoiceOn` | `true` | 附上「怎么把这些带进聊天」那段说话方式 |
| `lifeMaxItems` | `24` | 她自己写明天时段数上限，写多了按时间顺序裁掉后面的 |
| `lifeAdjustPast` | `false` | 允许她改今天已经过完的时段（默认关：那是事实，不是计划。主人从面板改不受限制） |
| `lifeDoings` | 空 | **她能做的事（按日型填）**：进「请她写明天」的正文，帮助她写出更具体的安排。非空专属清单优先，否则用通用清单；不校验工具能力。格式见上面「能做的事」一节。留空 = 由她自己编 |
| `lifeFreeEnabled` | `true` | **「她自己的时间」总开关**（0.7.2 补上：以前代码认这个键但配置里没有，只能手改 json） |
| `lifeFreeSlots` | `21:00` | 她自己的时间：几点说那句话，默认每天一档。**档数 = 一天最多叫几次**。留空 = 不叫（工具和面板照样能用） |
| `lifeFreeGraceMin` | `20` | 档位容错：到点后多少分钟内还算这一档；窗口内积压多档时合并为最近一档提醒 |
| `lifeFreeBusyCall` | `false` | **忙着的时候也叫**（0.8.0）。开=上班/通勤/开会那几档照样叫，但换成报备措辞；关=不叫、面板留痕。睡觉永远不叫 |
| `lifeFreeMenu` | 4 条通用说法 | 叫醒时贴给她的菜单。**默认不点名任何别的扩展的工具**；要用具体工具自己填 |
| `lifeFreeAskReport` | `false` | 做完要不要提醒她跟主人说一句，默认不要求报备 |
| `lifePlaceSource` | `off` | 有效选项为 `story` / `off`：前者提供肥鱼大冒险地点与故事建议，来源不可用时不回退；后者不自动添加，保留手写内容。需要提示时请在设置里切为 `story`；旧版仅 `lifeStoryOn === true` 迁移为 `story`，其余迁移为 `off`，已有选择保留 |
| `lifeWardrobeOn` | `true` | 配图提醒开启时也允许在对话背景中提示 |
| `lifeWardrobeDir` | 空 | 兼容旧配置，不读取目录 |
| `lifeWardrobeAutoOutfit` | `true` | 兼容旧配置，穿搭自由选择 |
| `weatherEnabled` | `false` | **天气开关**。默认关：关着不联网、也不提天气 |
| `weatherCity` | 空 | **你自己的城市名**，中文即可（「上海」「贵阳」）。留空 = 不提天气。不自动探测 IP、不内置城市表、不用填经纬度 |
| `weatherRefreshMin` | `30` | 多久刷新一次天气（分钟） |
| `cottageEnabled` | `true` | 显示海边小屋 |
| `cottageMotion` | `true` | 小屋走动与动态光效 |
| `cottageTempActivityMin` | `45` | 临时活动自动恢复的分钟数 |

端来的那道**剩多久是看得见的**：`feast.feed` 的气泡写清到几点为止（"11:35 端的 → 12:05 之前吃掉都算数"），吃的时候回执里也补一句还剩多少，菜单面板的等待条右边有一行自己会走的倒计时。端一整桌时（`feast.table`）等待条改写成「还剩 3 / 5 道」并列出还没吃的那几道。一起吃饭那条通道是 `feast.together`，`meta.kind` 分清是哪件事（邀请 / 喂一口 / 你自己在吃什么 / 回应她的回喂 / 散桌）。她的日子走 `feast.life.plan`（每晚请她写明天）和 `feast.life.moment`（换一件事时搭的短事件）。

---

## 天气（0.7.3）

真机上出现过「外面大太阳、她却说下雨」：她凭季节和心情猜。0.7.3 起改成**按真实天气说话，说不准就不说**。

- **默认关，留空就不提天气。** `weatherEnabled` 默认 `false`、`weatherCity` 留空——这时不联网、不发任何请求，她的话里也不会出现天气。
- **每个安装者填自己的城市。** 这是发给所有人的包，写死一个城市对别人就是错的。在配置「天气」卡里填 `weatherCity`（中文即可，如「上海」「贵阳」）再打开开关才会去查；**不自动探测 IP、不内置城市表、不用填经纬度**。
- **怎么查。** 城市名 → open-meteo 的 geocoding 转经纬度 → 取当前的天气码、气温、白天/夜里。免 API Key、零注册，只取结构化 JSON，不爬天气网页的 HTML。
- **宁可不说，也绝不编。** 没填城市、联网失败、超时（6 秒）、城市查不到、天气码不认识——一律静默降级成「不提天气」，下一拍再试。按季节编一个天气，只是换一种方式继续割裂。
- **联动点菜。** 大太阳/热 → 偏饮品、甜品、凉菜、清爽口；下雨/冷 → 偏汤羹、火锅、热菜、热乎的。筛出来太少，或者取不到天气，就退回全库，不硬凑；点名要某道菜、按条件筛选完全不受影响。
- 天气会进系统前缀、饭点事件、「她自己的时间」的叫醒与面板、以及不带筛选的 `feast_menu`——一句话带过，不写成天气预报、不当任务汇报。

---

## 装

群测压缩包解压后，按随包的「群测说明」在 Coo 的扩展界面从本机目录安装。以下脚本只随开发源码提供。

```powershell
# 先完全退出 Coo
powershell -ExecutionPolicy Bypass -File .\install.ps1 -CooRoot "$HOME\Coopanion"

# 只看会做什么，不写文件
powershell -ExecutionPolicy Bypass -File .\install.ps1 -CooRoot "$HOME\Coopanion" -DryRun
```

脚本做的事：校验目录 → 确认 Coo 没在跑 → 备份 `extensions\package.json` 和 `companion\config.json` → 复制到 `data\extensions\vendor\cortico-world-feast` → 在 `node_modules` 下建 junction → 登记 `file:` 依赖 → 在 config 里补 `worlds.feast`（**只补缺键，已有值保留**）→ 写回自检（无 BOM、可解析）。

> `install.ps1` 本身必须以 **UTF-8 with BOM** 保存。Windows PowerShell 5.1 读无 BOM 的 UTF-8 会按 GBK 解，中文全成乱码。

装完重启 Coo，在「世界」里启用「鱼的每一天」。

## 从市场装

这个包也发在 npm（`cortico-world-feast`），Coo 的市场会收录它。从市场装的话不用跑上面的脚本：市场会把包装进 `data\extensions\node_modules`，启用后在世界的配置里能看到同样的 45 项配置（分成 6 张卡；默认值含 `enabled` 共 46 键）。

包名和收录的细节、发版步骤见 [PUBLISHING.md](PUBLISHING.md)。

市场里这个包带三个标签：`companion`（陪伴）、`internal-state`（内部状态）、`experimental`（实验性）。`internal-state` 是实话——这个 World 确实在她 Memory 之外记着吃过什么、口味偏好，还有她自己写的日程，词表明确不推荐这么做，所以我们照实声明，不藏。

## 卸

群测版请用 Coo 的扩展管理界面停用或切换来源。以下仅适用于源码脚本安装。

```powershell
$ext = Join-Path $HOME 'Coopanion\data\extensions'
cmd /c rmdir "$ext\node_modules\cortico-world-feast"
Remove-Item "$ext\vendor\cortico-world-feast" -Recurse -Force
```

然后把 `*.bak-<时间戳>` 改名回去，并从 `package.json`、`config.json` 的 `worlds` 里删掉 `feast`。

---

## 开发

### D2 故事查询契约（开发说明）

本票采用的独立 [F3–F5 契约](STORY-QUERY-CONTRACT-F3-F5.md) 将最低支持构建明确为 `cortico-world-fun@0.3.2-story.2`，六个公开方法均声明 `read,snapshot`。本票另获提供的 Adventures of Fat Fish from Scratch 源码快照，其包版本是 `0.3.2`、锁文件版本为 `0.3.2-story.2`；没有提供原验收 tgz，不能证明与验收包相同。不能用快照版本替代独立契约的最低版本，也不能据任一材料宣称宿主已安装或本次已验证可用。使用前仍需核对当前会话的实际工具声明与权限。

| 只读工具 | 参数 | 用途 |
| --- | --- | --- |
| `fun_story_places` | `{}` 或 `{"id":"地点ID"}` | 地点索引；带 ID 查详情 |
| `fun_story_candidates` | `{}` | 无剧透候选及当前可用原因 |
| `fun_story_detail` | `{"id":"故事ID"}` | 单篇公开卡片与当前条件 |
| `fun_story_current` | `{}` | `none/active/draft` 或当前行程的实际状态，不推进选择 |
| `fun_story_recap` | `{}` 或 `{"id":"实际行程ID或runId"}` | 最近或指定行程的已发生摘要 |
| `fun_story_schedule` | `{}` 或 `{"id":"故事ID"}` | 可复制候选文字，不写日程、不开始故事 |

查询按需由宿主主会话模型调用；每一天代码不调用 fun 工具、不读对方业务文件、不加载整库或增加轮询。标准回执为 `{text:"JSON", failed?:true}`，解析外层 `text` 获取 JSON；其中 schedule 的 `text` 仍只是候选。先检查外层 `failed`，且仅 `ok === true` 视为查询成功；故事卡还要同时 `enabled === true`、`available === true` 才视为当前可用。`failed:true`、`ok:false`、缺失/畸形 `text`、无候选、过期或权限不明都不能推断成功，可重新读取或退回通用邀请。已知存档异常时，其他成功查询不代表可出发。缺版本、作者、条件或时长就说明未知，不从节点数估时，不补未来剧情或私有资料；当前可用不保证目标时段可用。

指定故事可在从0开始的肥鱼大冒险「出游」面板由用户确认 `start`，面板复核当前 `startStamp`、`packId`、`revision`；聊天里也能用 `fun_story_start` / `fun_story_act`（「文字通道也能玩故事」默认开启，关掉后只剩候选与详情）。普通 `fun_go` 不是指定故事开局；管理工具 `fun_story` 不用于查询或替代开局，鱼不替用户编选择或补 owner / joint 中的用户份额。目标行程的已存回顾带目标行程 ID 或 run ID，并核对 `memory.id`/`memory.runId`；无 ID 的回顾只指最近一次已存行程，不可据此推断本局结果。生活记录另行明确选择，沿用 `feast_life_play(activity,note)` 的普通 `text` 回执，保存成功才记账；没有 `sourceRef` 幂等或跨日防重保证。

下面是项目原有开发命令，不代表本轮已执行：

```powershell
node tools/validate-dishes.mjs   # 校验菜品库（字段、九维、类别、套话、菜系与文件名一致、全库 id 唯一）
node tools/check-file.mjs sichuan # 只校验一个文件（写菜时自己查，不用等全库跑完）
node tools/build-webui.mjs --check
node tools/selfcheck.mjs         # 复刻 Coo 的干装载检查（装之前先过这一关）
node tools/publish-check.mjs --online  # 市场收录口径 + npm 包名占用
node tools/check-install.mjs     # 核对 install.ps1 的默认值与 DEFAULTS 一致、且带 BOM
node tools/make-describe.mjs     # 重新生成 describe.json（--check 只比对）
python tools/make-icon.py        # 重新画图标 assets/icon.png
node test/dishes.test.mjs        # 菜品库
node test/eat.test.mjs           # 这一口的变化
node test/state.test.mjs         # 跨天与饭点判断
node test/combos.test.mjs        # 套餐：槽位现配、口味配菜、预设守门
node test/together.test.mjs      # 一起吃饭：会话、喂一口、回喂 gesture、邀请限流
node test/life.test.mjs          # 她的一天：日程形状、存取、三层注入（纯函数）
node test/life-world.test.mjs    # 她的一天接进 World：落盘、只叫一次、缓存、面板四方法
node test/world.test.mjs         # 世界挂载、工具、事件、面板
node test/panels.test.mjs        # 面板真挂一遍（带极简 DOM 桩）
```

测试用的是 `test/harness.mjs` 里那个十几行的小骨架，不用 `node --test`——受限沙箱里它要 spawn 子进程会被 EPERM 挡住。

`dist/webui.js` 只在 Coo 里跑，测试里跑不到，是最容易藏错误的地方，所以 `panels.test.mjs` 用几十行 DOM 桩把每个面板真挂一遍：点卡片进详情、点「端给她」调 `feed`、勾几道端一桌调 `serve`、筛选与搜索带条件、失败时出错误卡、今天面板点亮此刻那一段并调 `adjust`。**面板 id 不写死**——测试拿 `webUi().panels` 声明的 id 去对账客户端导出的那几个（声明了 4 个就要求导出 4 个）。少了不会报错，只会在宿主里点进去是一片空白。

每个用例给一个**独立的 `dataDir`**（带上 pid 和启动时间）。共用同一个目录的话，上一个用例端过的菜、吃过的记录会漏到下一个用例里，"刚端上来"和"早就吃完了"混在一起，测出来的东西是假的。

面板测试里不要拿 `await new Promise((r) => setTimeout(r, 0))` 当同步用——一次点击要跨好几轮 microtask 和 timer，固定次数是竞态（机器快就过、慢就挂，我们踩过一次）。等结果出现，用 `waitFor(() => 条件, '在等什么')`。

`waitFor` 用 `performance.now()` 计时、不用 `Date.now()`：面板的倒计时会被测试换成假钟，用被换掉的那个钟计时就永远等不到超时。假钟本身也要**从 `{ now }` 对象上现读**，别把时间冻结成一个常数——冻结了的话，把钟拨走它也不知道。

```
src/index.js        扩展入口（默认导出 WorldDefinition）
src/definition.js   id / defaults / preflight / create / describe
src/world.js        FeastWorld：工具、饭点定时器、主人投喂、面板数据面、存取
src/config.js       常量、默认值、中英文案、ConfigGroup
src/state.js        纯状态逻辑（不碰 fs / 定时器 / 宿主，可单测）
src/combos.js       套餐：预设、槽位现配、按口味配菜（同样是纯逻辑）
src/together.js     一起吃饭：会话形状、喂一口、回喂、邀请限流（同样是纯逻辑）
src/rand.js         种子化伪随机（eat.js 和 combos.js 共用一份）
src/dishes.js       菜品库加载、查找、筛选、随机、口味画像
src/eat.js          「这一口」的渲染（种子化，可复现）
src/life/time.js    时区/日期/时刻（复用 state.js 的 formatter，不另起一套 Intl）
src/life/schedule.js 一天的形状：normalizeItems、六种日型、模板、applyChange
src/life/store.js   一天一个 JSON、tmp→rename 原子写、cleanDay 脏数据兜底
src/life/voice.js   「怎么把这些带进聊天」那段说话方式
src/life/inject.js  三层注入：envBlock（低频）/ nowText（工具）/ momentLine（事件）
src/life/plan.js    请她自己写明天：事件正文 + normalizePlan 校验
src/life/index.js   统一出口
src/ENV_PROMPT.md   进提示词的说明（末尾一行 {{feast_life_block}}）
src/data/*.json     28 组菜品数据
dist/webui.js       浏览器端面板（today / menu / together / history）
```

状态落在 `<dataDir>/feast/state.json`。跨天只清饭点那一层（`fired` / `pending` / `skippedDay`），`eaten` / `reactions` / `counts` / `together` 留着——她不会因为过了零点就忘了自己爱吃麻婆豆腐，也不会忘了昨天你们一起吃过一顿。自定义套餐在 `<dataDir>/feast/combos.json`，那是你写的内容。她的日子在 `<dataDir>/feast/life/YYYY-MM-DD.json`，**三份互不牵连**（清任何一份都不动另外两份）。

加菜之前先读 `DISH-SPEC.md`：15 个字段怎么写、九维怎么给（按真实口味，不凑数）、套话黑名单、每栏的字数区间。一条硬规矩是**同一组里 8 段实吃描写的开头不许用同一个句式**——单看一条都合格，8 条摆在一起就成了模子。

## 设计上刻意没做的

- **`envPromptVars()` 只放低频的东西**。`{{feast_life_block}}` 里只有一天变一两次的内容（今天什么日子、全天打算、傍晚后的明天），**不放「此刻」**——它只在前缀重建时重算，放进去会滞后几小时，还会每换一件事就重算一次前缀。精确状态走 `feast_life_now` 工具和 `feast.life.moment` 事件。吃过什么也同理，要用 `feast_history` 查，不往提示词里塞。
- **工具描述写得窄**。它们每一次都在前缀里，占的是长久的便宜或长久的债。
- **没有「每日目标」**。不像 `playtime`，这里没有配额，只有 `mealMaxRetries` 给催饭封顶——吃饭不该变成 KPI。
- **细节描写不重复**。库里没有任何「令人回味无穷」「唇齿留香」这类套话；`validate-dishes.mjs` 会把它们当成问题报出来。
- **没有"她给主人发消息"的通道**。宿主只有主人 → 她这一个方向，所以她的邀请只能"挂一条等你回应 + 她自己说出口"，不假装能主动推给你。同理，你那半边的营养和口味画像也不做——自由文本没有九维，编不如不写。
