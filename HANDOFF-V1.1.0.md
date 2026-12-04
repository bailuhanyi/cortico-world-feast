# HANDOFF · 鱼的每一天（`cortico-world-feast`）v1.1.0

> 更新时间：2026-12-03

## 1. 当前版本与发布准备状态

- **项目目录**：`E:\deep seek\feed-world`
- **目标版本**：`1.1.0`（`package.json` 已升级，npm 线上当前 `latest` 仍为 `1.0.0`，待执行 `npm publish` 推上 `1.1.0`）
- **本地打包产物**：`E:\deep seek\feed-world\.tmp\release\1.1.0-rc\cortico-world-feast-1.1.0.tgz`（85 个文件，1.7 MB，`shasum: b5856c604fa3b0c597d301db940e946df7967c37`）
- **本机 Coo 安装**：已通过 `install.ps1` 装入 `E:\Coopanion` 并完成实机验收
- **市场展示截图**：已重拍并替换 `assets/screenshots/1.1.0-*.png` 共 5 张（旧 `0.17.0-*` 已清理）
- **LED 战略沙盘**：项目 ID `cortico-world-feast`

---

## 2. v1.1.0 核心改动速览（相对 v1.0.0）

1. **无依赖 `fun_home_room` 房间姿势同步引导**
   - `src/ENV_PROMPT.md`（`rev=1.0.1`）：补充会话存在 `fun_home_room` 时开启/切换日常活动或回应 `feast.life.moment` 切换事件的可选姿势同步引导及 10 项 `activity` 合法枚举映射（`sleeping / reading / watching / gaming / painting / cooking / cards / chatting / looking_outside / idle`），无该工具时自然跳过。
   - `src/world/tool-decls.js`（`feast_life_adjust`、`feast_life_start`）与 `src/definition.js`（`feast.life.moment` 中英文说明）同步补齐温和引导，并已更新 `describe.json`。
   - 严守零跨插件目录探测/读写边界。

2. **5 面板 UI 视觉美化（纯前端）**
   - **今天（`today.js`）**：24h 昼夜分段进度条（Daylight Ribbon）与此刻游标、「此刻的安排」极简 SVG 状态徽章、进行中时间轴圆点呼吸光环（受 `prefers-reduced-motion: reduce` 保护）。
   - **菜单 & 一起吃饭（`menu.js` / `together.js`）**：菜品卡片 2px 主味色带、一起吃饭空态三道推荐卡中英文氛围副标题。
   - **吃过什么（`history.js`）**：近 14 天饮食热力小方格（3 档柔和色阶）与九维雷达图「近 7 天口味」虚线对比层。

3. **4 项轻量陪伴功能增强**
   - **记忆留声（`history`）**：`panels-rpc.js` 聚合 `like` 菜品与最近感受 `note`，并为 `recent` 附带菜品 `taste`；`history.js` 新增「她念念不忘的几道」卡片并点亮真实数据下的近 7 天虚线雷达对比。
   - **快捷邀约胶囊（`together`）**：留言框旁增加中英文 3 项快捷胶囊，点击填入并聚焦不自动发送。
   - **本地心愿单（`menu`）**：`src/state.js` 新增 `wishlist`（`WISHLIST_LIMIT` 容量保护，`normalizeState` 对老档无损静默迁移）；`menu.js` 新增「想端清单」快筛与卡片/详情收藏切换。
   - **只读穿搭与分类标签（`today`）**：仅读取自身 `today` 当前安排实际填写的 `outfit` 与显式 `category`，空字段或仅推断分类时自动省略。

4. **简介、文档与市场截图更新**
   - 更新 `package.json`（`1.1.0`、顶层 `description`、`cortico.locales.zh/en`、`cortico.screenshots`）、`README.md` 与 `CHANGELOG.md`。

---

## 3. 用户已拍板原则（新对话必守）

1. **老用户数据无损兼容**：`feast/` 下的 `state.json`、`life/`、`threads.json`、`combos.json` 必须 100% 向下兼容，新字段走 `normalize*` 兜底。
2. **柔和陪伴感**：只做温和提示与轻量记录，**绝不锁死禁食、绝不说教**。
3. **零跨插件探测与联动边界**：严禁探测或读写 `cortico-world-fun` 等外部插件目录；联动仅保留「鱼的生图包 + 从0开始的肥鱼大冒险」。
4. **纯 Node 零重型依赖**：前端继续由 `node tools/build-webui.mjs` 打包至 `dist/webui.js`。
5. **研发分工**：主控负责方案对齐、工单拆解、独立集成验收与 LED 大屏同步；编码与自审自查通过梦之队（`dream-team-dispatch`）派发 Codex。

---

## 4. 验证与发布命令

全量校验命令（在 `E:\deep seek\feed-world` 下执行）：

```powershell
node tools/build-webui.mjs --check
node tools/make-describe.mjs --check
node tools/validate-dishes.mjs
node tools/selfcheck.mjs
node tools/publish-check.mjs --online
cmd /c npm test
```

执行 npm 发布（确认登录态后）：

```powershell
cd "E:\deep seek\feed-world"
npm publish
```

本地安装到 Coo（需先完全退出 Coo）：

```powershell
powershell -ExecutionPolicy Bypass -File "E:\deep seek\feed-world\install.ps1" -CooRoot "E:\Coopanion"
```
