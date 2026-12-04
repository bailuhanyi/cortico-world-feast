# PROJECT_STATE · 鱼的每一天（cortico-world-feast）

- **当前里程碑**：`v1.1.2` 🟡 **待发布验收**（修复 15°C 晴天误判为炎热提示，并彻底移除跨插件 `config.json` 读取，改由本包自身设置控制）
- **当前版本**：`1.1.2`（本地 `.tmp/release/1.1.2-rc/cortico-world-feast-1.1.2.tgz` 打包中，待推上 npm `latest`）
- **核心目录**：`E:\deep seek\feed-world`
- **测试命令**：`cmd /c npm test`、`node tools/selfcheck.mjs`、`node tools/make-describe.mjs --check`、`node tools/build-webui.mjs --check`、`node tools/validate-dishes.mjs`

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
