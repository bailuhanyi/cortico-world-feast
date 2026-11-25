# 0.15.0 / 0.16.0 / 0.17.0 交接

> 2026-11-25。写给接下来接手的人（或下一次会话）：现在代码在哪、装到哪、验过什么、哪些是刻意没做的。

## 一句话现状

- **0.15.0 在 `main`**（`e64b143`），**尚未发布 npm**。
- **0.16.0 在 `feat/together-page`**（`0e5437b`），**尚未发布**；代码已并入下面的 0.17.0 一起装进本机 Coo。
- **0.17.0 在 `feat/together-page`**（`e4c33f7`），**尚未发布、未 push、未打 tag**，已装进本机 Coo 供验收。
- 本机 Coo 当前装的是 **0.17.0**；安装时 Coo 还开着，要**完全退出重开**才会加载新代码。

## 分支与提交

| 分支 | 提交 | 内容 |
| --- | --- | --- |
| `main` | `ce1449b` | 收口未提交的 0.14.0 + P1（移除小标题/纪念卡，19 工具） |
| `main` | `01f2712` | 提示词饭点改用 `{{feast_meal_slots}}`（三个返回分支都带） |
| `main` | `f655370` | 部署覆盖只读自检 + 模板 `rev=0.15.0` |
| `main` | `ee4d985` | GUIDE/README/CHANGELOG 提示词覆盖说明 |
| `main` | `707da62` | `wfh` 日型 + `dayTypesFor(style)` |
| `main` | `dcd2068` | `lifeWorkStyle` 接入调用点与配置卡 |
| `main` | `67e523b` | 兜底日程带 title/mood/detail |
| `main` | `e64b143` | 可选 `lifePhotoHint`（默认关） |
| `feat/together-page` | `3d7be4c` | 一起吃饭独立面板 + 空桌宽限 |
| `feat/together-page` | `9a26c34` | 0.16.0 升版与文档、install.ps1 补键 |
| `feat/together-page` | `92a9c15` | 菜单只留一个入口（后被 `0e5437b` 取代） |
| `feat/together-page` | `0e5437b` | 菜单彻底不放一起吃饭 UI，只留页签 |
| `feat/together-page` | `e394f68` | 0.15/0.16 交接文档 |
| `feat/together-page` | `e4c33f7` | 0.17.0：一起吃饭先推六道，再进全部菜单 |

## 0.15.0 包含什么（main）

- 删除「当天小标题 / 文字纪念卡 / 勾选」，时间线一行一段；工具 20 → 19；`src/life/journal.js` 删除，`actualForDate` 迁到 `src/life/actual.js`；旧 `feast/journal/*.json` 不读不删。
- 提示词饭点不再写死 `11:30 / 18:00`，改用 `{{feast_meal_slots}}`；关提醒时渲染「已关闭」。
- 部署覆盖自检：只读 `worlds/feast/ENV_PROMPT.md`，缺占位符 / 旧名 / 旧饭点 / `rev` 不符时写日志 + 面板灯提示，**不改写覆盖**。
- `wfh` 居家轻办公日型 + `lifeWorkStyle`（默认 `commute`）；已写好的 `wfh` 日程切回不改判。
- 兜底日程带标题、心情、`detail`；六种原有日型的 activity 与时刻未动。
- `lifePhotoHint`（默认 `false`）：自由时间与饭点提醒各加一行 📸。
- 规模：19 工具 / 7 事件 / 4 面板 / 配置卡 43 项（含 `enabled` 共 44 键）。

## 0.16.0 包含什么（feat/together-page）

- **空桌宽限**：`togetherEmptyGraceMin`（默认 15 分钟）。她那份吃完、桌上空了不再立刻散桌；宽限内加菜或喂一口继续，宽限用完才 `finished`；`0` = 0.15 的旧行为；总时长仍受 `togetherTTLMin`（默认 60）限制。
- 状态存在 `together.emptyAt`（`src/together.js`：`markTableEmpty` / `clearTableEmpty` / `togetherWhy` / `togetherView`）。
- **第 5 个面板「一起吃饭」**：
  - 服务端：`webUi().panels` 增加 `together`，`#invoke` 增加 `panel === 'together'` 分支（`list` / `feed` / `invite` / `bite` / `take` / `accept` / `decline` / `reply` / `end` / `viewState`）。
  - 客户端：`dist/webui.js` 新增 `togetherPanel`；页面含状态条、邀请、喂一口、记「我在吃」、接住回喂、搜菜加菜（「端进这桌」/「喂她一口」）、散桌、空桌提示。
  - **菜单页不再有任何一起吃饭 UI**（会话条、邀请输入框、菜品详情里的「喂她一口 / 我也吃这道」都删了，30 秒走表也不再轮询 `together`）。
- 规模：19 工具 / 7 事件 / **5 面板** / 配置卡 **44 项**（含 `enabled` 共 **45 键**）。
- 测试：`npm test` 616/616（21 个文件），`panels.test.mjs` 79/79。

## 0.17.0 包含什么（feat/together-page）

- 开席后默认走 **「推荐」页签**：`together` 面板新增 `suggest` 方法，一次给 **6 道**（`limit` 1–6）。
- 推荐是**分层随机**（复用 `recommendMenuDishes`）：没吃过 > 最近 7 天没吃 > 吃过一次 > 最近反复；排除明确讨厌、桌上已有菜、本批已出现过的菜；同一类别最多 2 道。
- 推荐卡保留「端进这桌」「喂她一口」；「换一批」把当前 6 个 id 传回去排除，不会原地重样。
- 新增「推荐 / 全部菜单」页签；全部菜单支持菜名/食材/口味搜索、类别 + 菜系筛选，`list` 增加 `offset`，按 24 道一页「再看 N 道」。
- `recommendMenuDishes` 仍是「菜单面板最多 3 道」的旧契约；只有显式传 `cap: 6` 才放宽（`suggest` 这么传）。
- 未改配置键、未改工具与事件（`make-describe --check` 仍 19 工具 / 7 事件）。
- 测试：`npm test` **619/619**（21 个文件），`panels.test.mjs` **80/80**。

## 本机 Coo 安装现状

- 依赖：`cortico-world-feast: file:vendor/cortico-world-feast-0.17.0.tgz`
- 实际目录：`data\extensions\node_modules\.pnpm\cortico-world-feast@file+ve_ccb9795…\node_modules\cortico-world-feast`
- 安装方式：用 Coo 自带 pnpm（`resources\app\node_modules\pnpm\bin\pnpm.cjs`）+ `--store-dir=E:\Coopanion\data\pnpm\store\v11`，在 `data\extensions` 下 `pnpm add file:…`。**不要**直接改 `.pnpm` 里的文件——Coo 启动时的 pnpm 会还原。
- 安装后核对：安装包 `version = 0.17.0`，`dist/webui.js` 与仓库 SHA256 一致（`894E8D94…`）。
- 备份：
  - `data\extensions\package.json.bak-feast017-20261125-170421`
  - `data\extensions\pnpm-lock.yaml.bak-feast017-20261125-170421`
  - 0.16 安装前的备份：`package.json.bak-feast016-20261125-144152`
  - 0.15 安装前的备份：`package.json.bak-feast015-20261125-141307`
  - 0.14.0 完整目录：`data\extensions\backups\feast-0.14.0-20261125-135002`
- 可回滚的包：`data\extensions\vendor\cortico-world-feast-0.15.0.tgz`、`…-0.16.0.tgz`、`…-0.17.0.tgz`
- `data\home\companion\config.json` 的 `worlds.feast` 仍是 **43 键**，没有 `lifeWorkStyle` / `lifePhotoHint` / `togetherEmptyGraceMin`。宿主在构造 World 前已合并默认值，所以 `#ensureConfigSection` 没有缺失键可补、不会写盘；运行按默认值走（0.16 的空桌宽限实测触发过）。要改就等验收时在配置卡里改。

### 回滚

```powershell
Set-Location 'E:\Coopanion\data\extensions'
Copy-Item package.json.bak-feast017-20261125-170421 package.json -Force
Copy-Item pnpm-lock.yaml.bak-feast017-20261125-170421 pnpm-lock.yaml -Force
node 'E:\Coopanion\resources\app\node_modules\pnpm\bin\pnpm.cjs' install --store-dir=E:\Coopanion\data\pnpm\store\v11
```

或者直接 `pnpm add file:vendor/cortico-world-feast-0.16.0.tgz --store-dir=…` 退回 0.16。

## 验收清单

0.15.0：

- 今天/往期：无复选框、无小标题/纪念卡；时间线一行一段；日历只剩 `●`。
- 系统提示：`## 鱼的每一天`，饭点行 `08:00 / 12:00 / 18:00`（本机配置 `8:00,12:00,18:00`），不再有「食时」。
- 清空 `data\feast\life` 重启：兜底日有标题、心情、细节，activity 与时刻仍是原模板。
- 配置里 `lifeWorkStyle=wfh` → 新挑的工作日是「居家轻办公日」且无通勤；切回 `commute` 不改判已写好的那天。

0.16.0：

- 世界页签出现「一起吃饭」（共 5 个）。
- 菜单页看不到任何一起吃饭的条或按钮。
- 「一起吃饭」页：邀请 → 开席；搜菜 → 「端进这桌」；「喂她一口」；散桌。
- 她吃掉最后一道 → 页面显示「她那份吃完了 · 还能再加一道（约 15 分钟）」；此时端一道，提示消失、继续。
- `togetherEmptyGraceMin=0` 时恢复「空了就收」。

0.17.0（装好、**完全退出 Coo 重开**后验）：

- 开席后默认停在「推荐」页签，出现 **6 道**菜卡，每张都有「端进这桌」和「喂她一口」。
- 点「换一批」→ 换一组，跟上一批不重复；「端进这桌」后推荐里不再出现刚上桌的那道。
- 切到「全部菜单 · 824」→ 搜索「麻婆豆腐」只剩一道；清空后按 24 道一页，「再看 24 道」翻下一页。
- 空桌宽限中，推荐块标题变成「再加一道」，状态条仍是「她那份吃完了 · 还能再加一道（约 N 分钟）」。
- 开席前仍然只有邀请框（先开席再点菜没改）。

## 已知取舍 / 开放问题

- **点菜流程是「先开席，再点菜」**：没开席时页面只显示邀请框，开席后才有推荐与全部菜单。用户明确表示**暂不改**（2026-11-25），后续有别的想法再动。
- 今日首页仍会显示一行「她邀请你一起吃饭 / 你们在一起吃」的**提示文字**（`dist/webui.js` 今日面板），不是按钮；没有去掉。
- 菜单 panel 的 `#invoke` 仍保留 `together` / `invite` / `bite` 等方法（兼容/测试用），但新 UI 不再调用。
- 0.15 的 P3-b（兜底模板饭点对齐 `mealSlots`）**没做**：会改时段并拆「起床洗漱、吃早饭」，与「六日型 activity 不许改」的约束冲突。
- 0.15.0 / 0.16.0 / 0.17.0 都没发布；先发哪个、要不要跳过由维护者定（0.17.0 已含 0.16.0）。
- 0.17 的「推荐」是**分层随机**，不是纯随机；「换一批」只排除当前这一批和桌上菜，多换几次仍可能撞见以前看过但没端的菜（没有跨批记忆）。
- 全部菜单的筛选只存在**本次会话**（`drafts`），不落 localStorage；重开面板会回到无筛选。
- 推荐固定 6 道，没做成配置键。

## 发布顺序建议

1. `main` 上再跑一遍验证，`npm publish` 0.15.0（维护者本人）。
2. 合并 `feat/together-page` → `main`，确认 0.17.0 版本号与 CHANGELOG，发布 0.17.0（可跳过 0.16.0）。
3. 发布后把 Coo 的依赖从 `file:vendor/…tgz` 切回 registry 版本，避免长期绑本地包。

## 验证命令

```powershell
Set-Location 'E:\deep seek\feed-world'
npm test
node tools/make-describe.mjs --check
node tools/verify-spec.mjs
node tools/selfcheck.mjs
node --check dist/webui.js
git diff --check
```

## 文件索引

- 空桌宽限：`src/together.js`（`togetherWhy` / `markTableEmpty` / `clearTableEmpty` / `togetherView`）、`src/world.js`（`#togetherSettle` / `#togetherView`）
- 新面板服务端：`src/world.js`（`webUi().panels`、`#invoke` 的 `panel === 'together'` 与 `suggest`）、`src/config.js`（`panelText`）
- 推荐算法：`src/dishes.js`（`recommendMenuDishes` 的 `cap` / `excludeIds` / `maxPerCategory`）
- 新面板客户端：`dist/webui.js`（`togetherPanel`、页签、推荐卡、全部菜单分页、`export default` 的 panels）
- 配置：`src/config.js`（`DEFAULTS.togetherEmptyGraceMin`、`CONFIG_GROUPS`、schema）
- 安装器：`install.ps1`（新增 `lifeWorkStyle` / `lifePhotoHint` / `togetherEmptyGraceMin`；**必须 UTF-8 with BOM**）
- 文档：`CHANGELOG.md`（0.17.0 / 0.16.0 段）、`README.md`、`GUIDE.md`
- 测试：`test/together.test.mjs`、`test/world.test.mjs`、`test/panels.test.mjs`