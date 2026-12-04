# HANDOFF · 「鱼的每一天（feed-world）」第二层 Token 降耗交接文档

- **目标仓库**：`E:\deep seek\feed-world`
- **当前版本**：`0.17.0`（含 2026-11-30 B 档体验重构未提交改动，已装入本机 `E:\Coopanion`）
- **参考同类实现**：`E:\deep seek\汇总-肥鱼大冒险插件token降耗-20261129.md`（参考 `funTerseReceipts` 开关设计与前后字符对比方法）
- **目标**：在不改变 19 个工具名、不破坏工具入参契约、不损失核心玩法与活人感的前提下，实施**第二层插件侧低风险瘦身**（工具 Schema 精简 + 常驻提示词去重 + 紧凑回执开关 `feastTerseReceipts`）。

---

## 一、实测消耗基线（2026-12-01 实测，用于前后对比）

### 1. 每轮对话固定开销（约 10,111 字符）
- **19 个工具定义 Schema 序列化总长**：**8,284 字符**
  - `feast_life_plan`: 1,609 字符
  - `feast_life_adjust`: 860 字符
  - `feast_menu`: 618 字符
  - `feast_combo`: 596 字符
  - `feast_life_thread`: 548 字符
  - `feast_life_day`: 492 字符
  - `feast_together`: 456 字符
  - `feast_life_style`: 429 字符
  - `feast_reaction`: 404 字符
  - `feast_eat`: 386 字符
  - `feast_life_play`: 319 字符
  - `feast_combos`: 243 字符
  - `feast_life_start`: 230 字符
  - `feast_taste`: 224 字符
  - `feast_life_view`: 222 字符
  - `feast_life_skip`: 198 字符
  - `feast_skip`: 192 字符
  - `feast_life_now`: 120 字符
  - `feast_history`: 118 字符
- **常驻系统提示词注入**：**1,827 字符**（未计天气/衣柜联动）
  - `src/ENV_PROMPT.md`：**1,095 字符**
  - `feast_life_block`（`src/life/inject.js` + `src/life/voice.js`）：**656 字符**
  - `feast_meal_origin_block`：**63 字符**
  - `feast_meal_slots`：**13 字符**

### 2. 高频工具回执体积（未开启紧凑模式前）
- `feast_combos`：**673 字符**
- `feast_menu`（limit=12）：**595 字符**
- `feast_eat`：**415 字符**
- `feast_life_view`：**393 字符**
- `feast_history`：**281 字符**
- `feast_life_now`：**192 字符**

---

## 二、第二层改造清单（3 个核心方向）

### 方向 1：工具 Schema 精简（目标：8,284 → ~4,500 字符）
- **定位文件**：`src/world.js`（`FEAST_TOOL_DECLS`）、同步跑 `node tools/make-describe.mjs` 更新 `describe.json`。
- **做法**：
  1. 精简 19 个工具的 `description` 和参数 `description`，保留“何时调用 + 必填/关键枚举”，去掉冗长示例、重复注意事项与口水话。
  2. 重点压瘦 `feast_life_plan`（1,609 字符）和 `feast_life_adjust`（860 字符）：Schema 只保留字段名与最小约束；详细填写示例仅在每晚触发 `feast.life.plan` 事件正文时临时随事件下发，不占白天每轮对话的固定 Schema。
  3. 同步检查 `src/definition.js` 里的 `TOOL_SUMMARIES`（仅用于 `describe.json`，不进对话工具栏，可保留完整给人看的说明）。

### 方向 2：常驻提示词去重压缩（目标：1,827 → ~950 字符）
- **定位文件**：`src/ENV_PROMPT.md`、`src/life/inject.js`、`src/life/voice.js`。
- **做法**：
  1. **去重 `src/ENV_PROMPT.md`**：删除与工具 Schema 重复的参数说明（例如 `action=like/ok/dislike`、`action=invite/feed`、`action=add/done/drop` 等细节已在 Schema 中，无需在常驻提示词再写一遍），只保留“身份/边界/触发时机”核心规则。
  2. **精简 `src/life/voice.js` & `src/life/inject.js`**：压缩 `DEFAULT_VOICE`、`TOOL_LINE`、`priorityLine` 及 `envBlock()` 模板文字，保留活人感与“正事优先”硬约束，去掉冗余括注与重复强调。
  3. 注意保留 `{{feast_meal_origin_block}}`、`{{feast_meal_slots}}`、`{{feast_life_block}}`、`{{feast_weather_block}}` 4 个变量占位符不变，以免破坏 `envPromptVars()` 与缓存前缀稳定性。

### 方向 3：新增「紧凑回执」开关 `feastTerseReceipts`
- **定位文件**：`src/config.js`、`src/world.js`、`src/eat.js`、`src/life/inject.js`。
- **做法**：
  1. 在 `src/config.js` 的 `DEFAULTS` 新增 `feastTerseReceipts: false`（默认关闭，确保不改变默认行为；同步补齐 `zh`/`en` 文案和配置组 schema，并在 `tools/selfcheck.mjs` / `tools/check-install.mjs` 中保持配置校验通过）。
  2. 当 `feastTerseReceipts: true` 时，对高频长回执走紧凑格式（保留关键数据字段与事实，砍掉装饰性套话与冗余换行）：
     - `feast_eat`：保留菜名、菜系/类别、主味（前 3 维）、剩余待吃/这一口状态（砍掉重复套话，保留味道描写精华或压缩格式）；
     - `feast_menu` / `feast_combos`：每道菜/套餐压缩为单行紧凑格式（`菜名｜菜系·类别｜主味`）；
     - `feast_life_view`：紧凑时段列表，去掉尾部冗余提示。
  3. 当 `feastTerseReceipts: false` 时，回执内容与改前保持一致，避免破坏现有契约测试。

---

## 三、必守硬性约束

1. **不改工具名与入参契约**：19 个 `feast_*` 工具名、必填参数、枚举值、返回值核心语义保持向后兼容。
2. **不改包版本、不改 `dist/webui.js` 面板 UI**（除非需要顺带在面板配置说明同步）。
3. **测试与校验必须全绿**：
   - `node tools/selfcheck.mjs`（12/12 通过，注意配置键数从 45 → 46 时同步核对 `tools/check-install.mjs`）
   - `node tools/make-describe.mjs`（更新 `describe.json`）+ `node tools/make-describe.mjs --check`
   - `node tools/validate-dishes.mjs`
   - `cmd /c npm test`（全量 21 个测试文件通过，并新增/更新对比字符数的单测验证 `feastTerseReceipts` 开/关效果与 Schema 体积缩减）
4. **注意工作区现有未提交改动**：`E:\deep seek\feed-world` 已有 0.17.0 集成版及 B 档重构的未提交改动，**不要做 `git reset` / `git checkout` 回退现有工作树**，直接在现有树上增量修改。

---

## 四、验收与装机命令（供新会话最后执行）

1. **量测优化后真实字符数**（对比第一节基线）：
   - 测量 19 个工具 Schema 总字符数与 `envPromptVars()` 各字段字符数；
   - 测量 `feastTerseReceipts: true` vs `false` 下 `feast_eat`、`feast_menu`、`feast_combos`、`feast_life_view` 回执字符数。
2. **装入本机 Coo（如用户确认验收）**：
   - 先备份 `E:\Coopanion\data\extensions\package.json` 和 `pnpm-lock.yaml`；
   - `npm pack` 后用 `E:\Coopanion\resources\app\node_modules\pnpm\bin\pnpm.cjs add file:vendor/... --store-dir=E:\Coopanion\data\pnpm\store\v11` 装入并 `POST http://127.0.0.1:17788/api/run/restart` 重启核验。
