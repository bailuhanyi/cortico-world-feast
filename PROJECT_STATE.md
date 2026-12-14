# PROJECT_STATE · 鱼的每一天（cortico-world-feast）

- **当前里程碑**：`v1.5.0` **「鱼的家」2.5D 分层海边小屋迁移重构（阶段一～四 + 开关热生效 + 折叠栏）** 🟢 **用户已验收拍板，执行 Git 提交、升版与 npm 发包**
- **当前版本**：`1.5.0`
- **核心目录**：`E:\deep seek\feed-world`
- **测试命令**：`cmd /c npm test`、`node tools/selfcheck.mjs`、`node tools/make-describe.mjs --check`、`node tools/build-webui.mjs --check`、`node tools/validate-dishes.mjs`、`node tools/check-install.mjs`

## 👤 用户已拍板决策（2026-12-01）

1. **v1.0.0 四大核心方向**：
   - 架构瘦身与重构（拆解 `src/world.js`、拆分 `dist/webui.js` 为 `webui/` 源码并用纯 Node 零重型依赖打包）
   - 更自然的作息与情绪反馈（连续状态流、日型/时段自然过渡、柔和陪伴感提示）
   - 饮食偏好、健康均衡与季节感（动态偏好避雷、轻量饮食均衡感、四季+天气联动，**保持柔和陪伴感，不锁死禁食、不说教**）
   - 面板交互优化（5 面板体验与联动升级）
2. **老用户数据无损兼容**：`feast/` 下的 `state.json`、`life/`、`threads.json`、`combos.json` 100% 向下兼容，通过 `normalize*` 自动迁移补齐。
3. **彻底剥离小世界 Legacy 包袱**：移除 `cortico-world-map` 相关 `maplink`、`legacy` 分支与专属配置；联动仅保留「鱼的生图包 + 从0开始的肥鱼大冒险」（青空极限运动待后续完善后再联动）。**除小世界兼容外，其余已有功能配置项全部保留。**
4. **研发分工**：v1.0.0 分批（Batch 1–4）派单给梦之队 Codex 改码并自审自查；主控负责方案对齐、工单拆解、独立集成验收与 LED 大屏同步。

## 🔧 工人 / 实现备注

- **Batch 1A（后端架构瘦身 + 去小世界 Legacy，Codex 已完成）**：
  - `src/world.js` 拆解为 `src/world/` 下 9 个职责模块（`tool-decls.js`、`tools-food.js`、`tools-life.js`、`panels-rpc.js`、`events.js`、`prompt-ctx.js`、`persistence.js`、`runtime.js`、`helpers.js`）。
  - 彻底删除 `src/life/maplink.js`、`test/maplink.test.mjs` 及 `legacy` 兼容分支；`lifePlaceSource` 简化为 `story | off` 并保留老配置静默迁移。
- **Batch 1B（前端模块化 + 纯 Node 打包，Codex 已完成）**：
  - `dist/webui.js` 拆分为 `webui/`（`index.js`、`shared.js`、`styles.js`、`panels/*.js`），新增零依赖打包脚本 `tools/build-webui.mjs`（含 `--check`）。
- **Batch 2（自然作息与情绪反馈，Codex 已完成）**：
  - 新增 `src/life/rhythm.js`（纯函数）：结合日型、本地时段、实际活动、饮食反应与小事，推导 `phase` / `energy` / `vibe` / `lateNight`，柔和融入 `nowText`、`momentLine`、自由时间与写明天提示（`envBlock()` 保持低频不变）。
- **Batch 3（饮食偏好、健康均衡与季节感，Codex 已完成）**：
  - 新增 `src/insights.js`（纯函数）：本地四季+天气温和叠加、当天饮食均衡评估（`balance`）、动态偏好与近期重复加权、`dishInsightTags`（最多 2 个标签）与 `quickFilter` 场景筛选。
- **Batch 4（5 面板交互优化，Codex 已完成）**：
  - `webui/panels/{today,menu,together,history}.js` 与 `styles.js` 接入节奏条、场景快筛胶囊、洞察标签与饮食节奏/季节卡，重新生成 `dist/webui.js`。
- **主控独立全量集成验收（2026-12-02）**：
  - `cmd /c npm test`：**22/22 测试文件全部通过**（含 `rhythm.test.mjs` 14/14、`insights.test.mjs` 17/17、`panels.test.mjs` 98/98，0 失败）；
  - `node tools/selfcheck.mjs`：12/12 通过，0 警告；
  - `node tools/make-describe.mjs --check`：19 工具 / 7 事件一致；
  - `node tools/build-webui.mjs --check`：通过；
  - `node tools/validate-dishes.mjs`：28 组 / 824 道菜全部通过。

## 📌 v1.0.0 分批路线图

- [x] **Batch 1**：架构瘦身与去 Legacy（`1A` 后端拆解 `world.js` + 去小世界 legacy；`1B` 前端 `webui/` 拆分 + 纯 Node 零依赖打包 `dist/webui.js`）
- [x] **Batch 2**：更自然的作息与情绪反馈（生活引擎升级）
- [x] **Batch 3**：饮食偏好、健康均衡与季节感（美食系统升级）
- [x] **Batch 4**：面板交互优化与工程验收（`22/22` 全绿）
- [x] **收官上线（2026-12-03）**：`v1.0.0` 已发布至 npm `latest` 并通过 Coo 实机验收

## 📌 v1.0.1 增量更新（2026-12-03）

- [x] **无依赖 `fun_home_room` 双向引导（🟢 已验收结项）**：`src/ENV_PROMPT.md`（`rev=1.0.1`）、`feast_life_adjust` / `feast_life_start` 与 `feast.life.moment` 补齐 10 项姿势枚举映射与无工具跳过提示，全量 `22/22` 测试通过。

## 📌 UI 视觉美化迭代（2026-12-03）

- [x] **UI 视觉与交互美化（🟢 已验收结项）**：完成 24h 昼夜分段条、此刻状态 SVG 小徽章与呼吸光环、菜单 2px 主味色带、一起吃饭空态氛围副标题、近 14 天饮食热力格与双层雷达图逻辑，双主题示例图已通过用户审阅，`22/22` 测试（`panels` 105/105）全绿。

## 📌 v1.1.0 功能增强迭代（2026-12-03）

- **工人 / 实现备注（Codex 已完成，主控独立验收全绿，待用户拍板）**：
  - **记忆留声（`history`）**：`panels-rpc.js` 聚合 `like` 菜品与最近感受 `note`，并为 `recent` 附带菜品 `taste`；`history.js` 新增「她念念不忘的几道」卡片并点亮真实数据下的近 7 天虚线雷达对比。
  - **快捷邀约胶囊（`together`）**：`together.js` 在留言框旁增加中英文 3 项快捷胶囊，点击填入并聚焦不自动发送。
  - **本地心愿单（`menu`）**：`state.js` 新增向下兼容 `wishlist` 字段（`WISHLIST_LIMIT` 容量保护），`menu.js` 支持「想端清单」快筛与卡片/详情收藏切换（含并发竞态与回读保护）。
  - **只读穿搭与分类标签（`today`）**：`today.js` 只读展示当前安排实际填写的 `outfit` 与显式 `category` 标签，空字段及仅推断分类时自动省略，零跨插件目录探测。
  - **全量验证**：`build-webui --check`、`make-describe --check`、`validate-dishes`（824 道菜）、`selfcheck`（12/12）与 `22/22` 测试文件（`panels` 115/115、`world` 74/74）全部通过。

## 📌 v1.2.0 功能与 UI 体验升级（2026-12-05，🟢 已验收结项）

- **👤 用户已拍板方向**：
  - Phase 1：想端清单直达一起吃饭 + 热力格点击看当日手账 + `combos` 面板视觉统一；
  - Phase 2：此刻卡片昼夜天气氛围光影 + 今日手账时间轴 + 本周陪伴小结；
  - 经 Codex 交叉审阅后，分 6 张独立工单推进并守住老数据兼容、柔和陪伴感与零跨插件探测红线。
- **🔧 工人 / 实现备注（Codex 分批完成，主控独立全量集成验收通过）**：
  - **P1-A（想端清单直达一起吃饭）**：`panels-rpc.js` 新增 `together.wishlist` 移出接口与 `list/suggest` 的 `wishlistItems`（含失效 ID 兜底）；`together.js` 新增「想端清单 (N)」Tab，支持端菜/邀约/同吃与失效项禁用保护。
  - **P1-B（热力格点击看当日手账）**：`panels-rpc.js` 基于完整 `state.eaten` 与 `state.reactions` 按世界时区聚合 14 天 `heatmapDays`；`shared.js` 将热力格改为 14 个原生 `<button>` 网格；`history.js` 支持点击/键盘展开当日食记卡。
  - **P1-C（`combos` 面板视觉统一）**：`combos.js` 按 `INSIGHT_CSS + CSS + VISUAL_CSS` 注入样式并渲染主味色带；`styles.js` 保护 `.feast-set.is-cur` 选中态边框不被色带覆盖。
  - **P2-A（此刻卡片昼夜天气光影）**：`panels-rpc.js` 的 `todayData()` 补充可选 `weather` 快照；`today.js` 与 `styles.js` 同步 `data-phase`/`data-weather` 与 5%–10% `color-mix` 渐变光影及天气小标。
  - **P2-B（今日手账时间轴）**：`today.js` 与 `styles.js` 将 `.feast-actual-stream` 升级为虚线+圆点手账流，统一计划时间轴与已发生日常的视觉层级。
  - **P2-C（本周陪伴小结）**：`webui/insights.js` 新增纯函数 `weeklyCompanionSummary` 与 `weeklySummaryCard`，`history.js` 顶部渲染近 7 日温柔陪伴小结（中英文双语、不打分不说教）。
  - **主控全量集成验收**：`build-webui --check`、`make-describe --check`、`validate-dishes`、`selfcheck`（12/12）、`publish-check --online`（18/18）与 `cmd /c npm test`（22/22 文件、`panels` 138/138、`world` 78/78）全部通过；已完成 `0af0fb8`（跨时区对齐与死代码清理）并发布至 npm `1.2.0`。


## 📌 v1.3.0 性能与工具体验迭代（2026-12-06，🟢 已验收结项）

- **👤 用户已拍板方向（2026-12-06）**：
  1. **`envPrompt` 瘦身（目标压缩 30%~40%）**：细碎参数下沉到各工具 schema（补缺不整段搬运）；`fun_home_room` 采用 **A 方案**（从 `ENV_PROMPT.md` 移除 10 项 `activity` 枚举，依赖其自身 schema，只保留触发时机与不重复调约束）；底线规则（计划非事实/非任务、正事优先、回复别提工具、`selfCooked` 双分支、空衣柜/无天气静默）必须完整保留。
  2. **全量自包含报错改造**：不破坏 `panels-rpc.js` 与共用层返回契约/异常类型，由工具适配层在失败时统一返回「失败原因 + 当前最新状态摘要 + 下一步可直接调用的合法动作/参数」，杜绝“请重新查询/查看日程”；`feast_reaction` 显式传未知菜名改为报错（不再静默回落上一口）。
  3. **串行拆单**：工单 1（`envPrompt` 瘦身 + `tool-decls` 补缺）→ 工单 2（工具适配层自包含报错改造 + 单列 `reaction` 未知菜名修复）。
- **🔧 工人 / 实现备注（Codex 分批完成，主控独立全量集成验收通过）**：
  - **工单 1（`envPrompt` 瘦身 + `tool-decls` 补缺）**：精简 `src/ENV_PROMPT.md`（`rev=1.1.0`，419 字符，移除 `fun_home_room` 10 项枚举依赖会话 schema）、`src/life/inject.js`、`src/life/voice.js`、`src/life/wardrobe.js`、`src/weather.js`、`src/world/tools-food.js`（`mealOriginHint`），并在 `src/world/tool-decls.js` 与 `describe.json` 极简补缺；典型渲染态 `envPrompt` 从 1,702 字符压缩至 779 字符（降幅 54.2%），`tool-decls.js` 仅增 5 字符。
  - **工单 2（全量自包含报错改造）**：`panels-rpc.js`、`tools-life.js`、`presets.js`、`threads.js` 与 9 个面板共用饮食方法逐字未改；新增纯读摘要模块 `src/world/tool-errors.js`，并在 `src/world/runtime.js` 与 `src/world/tools-food.js` 工具方法统一输出「失败原因 + 最新状态摘要 + 下一步合法参数」，同时修复 `feast_reaction` 显式未知菜名静默回落上一口的问题。
  - **主控全量集成验收（2026-12-06）**：`build-webui --check`、`make-describe --check`（19 工具 / 7 事件）、`validate-dishes`（28 组 / 824 道菜）、`selfcheck`（12/12，0 警告）与 `cmd /c npm test`（22/22 文件通过）全部通过。

## 📌 v1.4.0 菜单双轨推荐与整桌直吃（2026-12-10，🟢 已验收结项）

- **👤 用户已拍板方向（2026-12-10）**：
  1. **套餐含甜品与饮品 + 菜单双轨推荐**：饭点推送（`pushMeal`）给 **1 套随机套餐 + 3~4 道单点**；`feast_menu` 无筛选时给 **2 套随机套餐 + 分区单点**。
  2. **整桌直吃与一次点多道（A 方案）**：`feast_combo` 新增可选 `eat: boolean`（默认 `false` 保持原摆桌，`eat: true` 一步吃完记账）；`feast_eat` 新增 `dishes: string[]` 支持一次单点多道直接吃。
  3. **面板同顿/一桌聚合展示**：今日手账与历史记录把同一顿/一桌的几道菜排在一起呈现，老数据单条记录保持兼容。
- **🔧 工人 / 实现备注（Codex 分 3 单完成，主控独立全量集成验收通过）**：
  - **工单 1A（纯逻辑底座）**：`src/combos.js` 甜品/饮品槽位收尾入套餐（同步 `desc` 与 `adhocCombo`）并新增 `pickMenuCombos`；`src/state.js` 的 `recordEat`/`normalizeState` 向下兼容可选 `table` 字段。
  - **工单 1B（工具与饭点事件）**：`src/world/events.js` 饭点推送改为 1 套随机套餐 + 3~4 道多样单点；`src/world/tools-food.js`、`tool-decls.js`、`ENV_PROMPT.md`、`describe.json` 接入 `feast_menu` 双轨菜单、`feast_combo({ eat: true })` 与 `feast_eat({ dishes })`。
  - **工单 2（面板同顿聚合）**：`src/life/actual.js`（不改原 SHA-256 ID）与 `src/world/panels-rpc.js` 透传可选 `table`；`webui/shared.js`、`styles.js`、`panels/today.js`、`panels/history.js` 聚合同顿/同桌菜品并重新生成 `dist/webui.js`。
  - **主控全量集成验收（2026-12-10）**：`build-webui --check`、`make-describe --check`（19 工具 / 7 事件）、`validate-dishes`（28 组 / 824 道菜）、`selfcheck`（12/12，0 警告）与 `cmd /c npm test`（22/22 文件通过，含 `panels` 142/142）全部通过。

## 📌 v1.5.0 2.5D 分层小屋「鱼的家」迁移重构（2026-12-14，🟢 已验收结项）

- **👤 用户已拍板决策（2026-12-13）**：
  1. **架构归属与独立性**：将「鱼的家」从「从0开始的肥鱼大冒险」迁移到「鱼的每一天」作为核心视觉入口，与日程、饮食、生活节律共用数据；两个插件保持独立安装、独立运行，不跨 World 读目录或写文件。
  2. **美术与轻量技术路线**：沿用现有 Q 版海边小屋 2.5D 分层插画与 16 件家具/道具（含电视、电视柜、游戏主机、手柄）及原版鱼立绘；不重绘、不引入 3D 引擎、不擅自调用外部生图服务；优先使用轻量 Canvas 2D、WebP、按需加载与事件驱动渲染。
  3. **统一活动状态与事实红线**：不另建固定时段作息表与日程竞争；活动优先级固定为 **主动陪伴互动 > 临时活动（可超时/换段自动恢复） > 当前有效日程（含外出识别） > 无日程默认行为**；严格区分「计划」「当前展示」「真实经历」，切活动与陪伴绝不伪造实际生活记录或大冒险行程。
  4. **节律联动与功能边界**：复用现有 `lifeRhythm` 四档精力（饱满/平稳/有点累/犯困）与近期喜欢食物反馈，不新增独立情绪/饥饿/疲劳/好感数值；保留现有 5 面板架构，不新增多余面板；提供独立开关，关闭后不加载小屋素材且原功能不受影响。
  5. **数据安全与迁移**：保持 v1.4.0 数据无损兼容；小屋布局采用独立存储 schema，拒绝直接把试玩 JSON 写入正式存档；旧版大冒险小屋通过用户主动导出/导入迁移备注、心愿与自定义素材；未经明确授权不提交 Git、不升版、不发布、不删旧数据。
- **🔧 工人 / 实现备注（主控 + 微子代理分阶段完成，待用户真机验收）**：
  - **素材与后端底座**：29 份运行 WebP/PNG 落盘 `assets/cottage/`（共 716.4 KB）；新增 `src/cottage/{catalog,activity,store,assets,index}.js`，并在 `src/config.js`（新增独立 `cottage` 配置组 3 项：`cottageEnabled`/`cottageMotion`/`cottageTempActivityMin`）、`src/world.js`、`src/world/panels-rpc.js`（新增 7 个 today 面板小屋 RPC 与独立 `cottage` 存储项）与 `install.ps1`（49 项同步、保留 UTF-8 BOM）完成接入；零新增工具、零新增提示词开销（`envPrompt` 保持 197 token 绿档）。
  - **前端分层渲染与交互**：拆分 `webui/cottage/{geometry,effects,renderer,together,companion,editor,drawer,widget,styles}.js` 并接入 `webui/panels/today.js` 顶部持久化宿主（60 秒轮询不重置画布、行走或陪伴回合；关闭开关或查看往期自动停帧且零素材请求）；支持电视柜/电视/主机与茶几/手柄联动移动缩放、打游戏隐藏桌面手柄、安全走廊自主寻路、晨/昼/昏/夜光照与晴/阴/雨/雪拱窗天气、灯串/落地灯/床头灯/电视/主机光效、深色底板、备注心愿/4 槽位自定义素材与旧版大冒险导入迁移；重新打包 `dist/webui.js`（394.9 KB）。
  - **全量自动化验证与视觉质检**：
    - `node tools/build-webui.mjs --check`、`node tools/make-describe.mjs --check`（19 工具 / 7 事件）、`node tools/validate-dishes.mjs`（28 组 / 824 道菜）、`node tools/selfcheck.mjs`（13/13，0 警告）、`node tools/check-install.mjs`（49/49 一致，UTF-8 BOM）、`node tools/publish-check.mjs`（17 项通过，0 失败，解包 4.1 MB）；
    - `npm test` **24/24 测试文件全绿**（含新增 `test/cottage.test.mjs` 7/7、`test/cottage-ui.test.mjs` 7/7、`test/panels.test.mjs` 142/142、`test/world.test.mjs` 89/89、`test/storage.test.mjs` 8/8 与 `test/life-world.test.mjs` 106/106 全通过；注：沙箱内 `fs.link` 受限的 3 份存储恢复测试已在沙箱外独立复核全绿）；
    - 使用真实 Chromium（Headless Edge）实拍核验 `day-watching`、`night-gaming`、`rain-dusk`、`snow-morning`、`away`、`edit-dark` 及折叠/展开态共 8 组真实渲染图，确认透明轮廓无白边、拱窗天气严格裁切、夜间灯效/电视主机光效正常、打游戏隐藏桌面手柄、布置编辑框与深色底板无异常、收起态仅留单行状态条。
  - **真机反馈热修与折叠优化（2026-12-14）**：
    - 修复 Coo 设置页热关闭 `cottageEnabled` 后小屋仍显示的问题：`src/world.js` 与 `src/world/runtime.js` 新增 `syncHotCfg()` 增量同步宿主原地更新的 `ctx.cfg`，并在面板/日程/天气/提示词入口统一调用；`webui/panels/today.js` 在收到 `cottage.enabled === false` 时立即销毁小屋画布并清空宿主节点。
    - 新增「鱼的家」折叠能力：`webui/cottage/widget.js`、`styles.js` 与 `webui/panels/today.js` 在小屋顶部栏新增「收起 / 展开小屋」按钮（双语），收起时自动退出布置模式、保留标题与状态徽章、暂停画布渲染且不请求小屋素材，并通过 `viewMemory` 跨刷新/切页记住折叠状态。
- **📌 验收与发布记录（2026-12-14）**：
  - [x] 用户在 Coo 实机完成分层小屋视觉、互动、热关闭开关与折叠栏验收
  - [x] 用户明确拍板「提交 Git、升版，发包」，升级至 `v1.5.0` 并执行 Git 提交与 npm 发包
