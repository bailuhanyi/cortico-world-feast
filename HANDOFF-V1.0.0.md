# HANDOFF · 鱼的每一天（`cortico-world-feast`）v1.0.0

> 更新时间：2026-12-03

## 1. 当前版本与上线状态

- **项目目录**：`E:\deep seek\feed-world`
- **npm 包名 / 当前版本**：`cortico-world-feast@1.0.0`（`dist-tags.latest: "1.0.0"`，已正式发布并核验）
- **归档校验（`dist.integrity`）**：`sha512-TgddT+th2HPS1c7Lg3gD9gybnmWVeN5+L+Y9Jua9aeBtefb7cJ8AOfObfZxAsLf1g9OXXpXYJGBVOErxU8z5YQ==`
- **本地发布包**：`E:\deep seek\feed-world\.tmp\release\1.0.0-final\cortico-world-feast-1.0.0.tgz`（85 个文件）
- **本机 Coo 安装**：已通过 `install.ps1` 装入 `E:\Coopanion` 并完成浅色模式与面板实机验收
- **LED 战略沙盘**：项目 ID `cortico-world-feast`，当前状态 `ended`（🟢 已交付）；后续开新版本时直接复用同一 `id` 切回 `active` 即可

---

## 2. v1.0.0 核心改动速览

1. **架构瘦身与彻底去 Legacy（Batch 1）**
   - `src/world.js` 拆解为 `src/world/` 下 9 个职责子模块：`tool-decls.js`、`tools-food.js`、`tools-life.js`、`panels-rpc.js`、`events.js`、`prompt-ctx.js`、`persistence.js`、`runtime.js`、`helpers.js`；19 个工具、7 个事件与面板 RPC 契约保持不变。
   - 彻底剥离已废弃插件「鱼的小世界（`cortico-world-map`）」：删除 `src/life/maplink.js`、`test/maplink.test.mjs` 与 `legacy` 分支；`lifePlaceSource` 简化为 `story | off`（老配置 `legacy`/未设值运行时静默迁移）。
   - `dist/webui.js` 拆分为 `webui/` 源码目录（`index.js`、`shared.js`、`styles.js`、`insights.js`、`panels/{today,menu,together,combos,history}.js`），新增纯 Node 零外部依赖打包脚本 `tools/build-webui.mjs`（支持 `--check`）。
2. **更自然的作息与情绪反馈（Batch 2）**
   - 新增纯函数生活状态流 `src/life/rhythm.js`，综合日型、本地时段、作息/熬夜、实际活动、饮食反馈与小事推导 `phase` / `energy` / `vibe` / `lateNight`。
   - 柔和融入 `feast_life_now`、时段事件、自由时间邀请与晚间写明天提示；`envBlock()` 保持低频不变，不打穿前缀缓存。
3. **饮食偏好、轻量均衡与季节感（Batch 3）**
   - 新增纯函数洞察引擎 `src/insights.js`：本地四季 + 天气温和叠加（`season`）、当天饮食定性均衡评估（`balance`）、动态偏好与近期重复加权、`dishInsightTags`（每道菜最多 2 个标签）与 `quickFilter`（`seasonal | light | warm | favorite`）场景筛选。
4. **面板交互优化与浅色模式修复（Batch 4 + 热修）**
   - 今天、菜单、一起吃饭、吃过什么面板分别接入节奏条、场景快筛胶囊、洞察标签与饮食节奏/季节卡。
   - 修复 `webui/styles.js` 双重包裹 `const CSS =` 导致的样式变量失效问题（主按钮、九维雷达图与卡片排版恢复正常）。

---

## 3. 用户已拍板原则（新对话必守）

1. **老用户数据无损兼容**：`feast/` 下的 `state.json`、`life/`、`threads.json`、`combos.json` 必须 100% 向下兼容，新字段走 `normalize*` 或实时纯函数兜底。
2. **柔和的陪伴感提示**：情绪、作息、饮食均衡与偏好只做温和提示与权重微调，**绝不锁死禁食、绝不说教**。
3. **配置与联动边界**：保留全部已有功能配置项；当前联动仅保留「鱼的生图包（`cortico-world-imggen`）+ 从0开始的肥鱼大冒险（`cortico-world-fun`）」，「青空极限运动（`fishx-world`）」待其完善后再接入联动。
4. **纯 Node 零新增重型依赖**：`webui/` 继续使用 `tools/build-webui.mjs` 打包到 `dist/webui.js`。
5. **研发分工**：代码修改、自审自查统一通过梦之队（`dream-team-dispatch`）派发 Codex；主控只负责与用户对齐方案、拆解工单、独立集成验收与同步 LED 大屏。

---

## 4. 常用验证与安装命令

```powershell
cd "E:\deep seek\feed-world"
node tools/build-webui.mjs --check
node tools/make-describe.mjs --check
node tools/validate-dishes.mjs
node tools/selfcheck.mjs
cmd /c npm test
```

本地安装到 Coo（需先完全退出 Coo）：

```powershell
powershell -ExecutionPolicy Bypass -File "E:\deep seek\feed-world\install.ps1" -CooRoot "E:\Coopanion"
```

---

## 5. 后续可续接事项（按需开启）

- [ ] 如需将当前本地 `v1.0.0` 改动整理提交并打 `v1.0.0` Git tag（当前工作树包含 `0.18.1` + `1.0.0` 未提交改动）
- [ ] 待「青空极限运动（`fishx-world`）」完善后，规划接入「鱼的每一天」自由时间/出游联动
- [ ] 按需重拍 5 张 `1.0.0` 市场展示截图替换 `assets/screenshots/0.17.0-*`
