# PROJECT_STATE · 鱼的每一天（cortico-world-feast）

- **当前版本**：`0.18.0`（B 档体验重构，2026-11-30 已装入本机 Coo 并验收；发版准备完成，npm 上 `latest` 仍是 `0.17.0`）
- **核心目录**：`E:\deep seek\feed-world`
- **测试命令**：`cmd /c npm test`、`node tools/selfcheck.mjs`、`node tools/make-describe.mjs --check`、`node tools/validate-dishes.mjs`

## 👤 用户已拍板决策（2026-11-30）

1. **改造范围**：采用 **B 档（体验重构）**，覆盖全局 Toast 修复、5 个主面板（今天 / 菜单 / 一起吃饭 / 套餐 / 吃过什么）体验重构，以及后端排序与推送失败提示补强。
2. **「菜单」默认排序**：**优先中餐 / 常见菜系 + 随机轮换**（替代按文件名字母序默认从非洲菜排起）。
3. **「今天」时间线结构**：将「此刻 + 接下来」与「今天完整时间线」**合并成一个可展开的时间线卡片**。
4. **研发执行方式**：走梦之队派单给 **Codex** 改代码并自审自查，主控负责写工单、独立集成验收与汇报。

## 🔧 工人 / 实现备注

- **工单 1（后端，Codex 已完成）**：
  - `src/dishes.js`：新增 `topTasteTags`（取 `>=45` 最高前 2 个风味标签）与 `defaultMenuOrder`（中餐/常见菜系优先 + 按日 FNV 哈希稳定混排），保留精确/前缀搜索优先。
  - `src/world.js`：`menu/list`、`together/list`、`together/suggest` 附带 `tasteTags`；`inviteTogether` / `acceptTogether` 等推事件失败时返回 `saved: true` 与明确提示。
  - `test/world.test.mjs`：新增跨日轮换、同日分页稳定、风味标签阈值与推事件失败回执测试。
- **工单 2（前端，Codex 已完成）**：
  - `dist/webui.js`：修复 `.feast-toast` 悬浮压字；重构 5 面板 B 档布局（今天名片+合并时间线、菜单主动推荐+风味标签+快捷端菜、一起吃饭 3×2+空态引导、套餐 3 亚页签+2 列网格、吃过什么 SVG 九维雷达图+3×3+单次吃过折叠）。
  - `test/panels.test.mjs`：新增 6 条 B 档前端专项测试（94/94 通过）。
- **主控独立集成验证（2026-11-30）**：
  - `node tools/selfcheck.mjs`：12/12 通过。
  - `node tools/make-describe.mjs --check`：19 工具 / 7 事件一致。
  - `node tools/validate-dishes.mjs`：28 文件 / 824 道菜全部通过。
  - `cmd /c npm test`：**21/21 文件全部通过，失败 0**（含 `world.test.mjs` 65/65、`panels.test.mjs` 94/94）。

## 待办池

- [x] 工单 1：后端菜单排序与推送回执完善（Codex）
- [x] 工单 2：前端 5 面板 B 档 UI/UX 重构（Codex）
- [x] 全量回归测试与独立集成校验
- [x] 等用户验收拍板（已于 2026-11-30 装入 Coo 并验收满意结项）
