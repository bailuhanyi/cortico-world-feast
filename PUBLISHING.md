# 发布到 Coo 扩展市场

> **当前发布版本：0.14.0（准备发布，尚未执行 npm 发布）**。npm 上的 `latest` 仍是 `0.13.1`（2026-11-24 实查 registry：已占版本中含 `0.13.1`，`0.14.0` 未被占用）。本版把原来的三个联动开关合并为 `lifePlaceSource` 单选并加入旧配置迁移；`0.13.0` 与 `0.13.1` 的发布记录保留在 [CHANGELOG.md](CHANGELOG.md)。`npm publish` 与 `git push` 由维护者本人执行。

`lifePlaceSource` 枚举为 `legacy`、`story`、`off`，默认值 `null` 是宿主预合并默认值时的迁移哨兵；运行时按默认兼容行为解析并持久化 `legacy`。安装器对缺失/null 值按旧开关映射：旧 story 为 true 且旧 fun 不为 false → `story`；旧 fun 和 map 都为 false → `off`；否则 `legacy`。明确选择 `story` 时旧 fun 关闭不构成 veto，来源不可用不回退；`off` 保留手写菜单内容。旧键可保留以支持 `legacy` 细粒度兼容。当前配置卡为 41 项，默认值含 enabled 共 42 键。

本版同时包含用户此前未提交的「今天」面板改动：明天没有请求也没有安排时，只显示邀请按钮，不再单独挂一条空白状态行（`dist/webui.js` 与 `panels.test.mjs`），已随全量测试通过。

接口和回执约定见 [README 的 D2 开发说明](README.md#d2-故事查询契约开发说明) 及独立 [F3–F5 契约](STORY-QUERY-CONTRACT-F3-F5.md)：只读查询的最低构建仍是 `cortico-world-fun@0.3.2-story.2`；聊天开局要 ≥0.4.0，且 0.7.2 起「文字通道也能玩故事」默认开启（关掉后只剩候选与详情）。普通 `fun_go` 不能指定故事，作者工具 `fun_story` 另有开关（默认关）。将来发布前需核对声明、配置计数和新旧路径兼容，并如实记录当次验证；本段没有宣称本轮测试通过。

## 三项界面修复的历史补丁版本：0.12.1（未单独发布，随 0.13.0 发布）

本版合并三项界面调整：

- 将「明天」标题放在明天计划状态之前，折叠时间线时仍显示标题，展开后不重复。
- 实际记录使用 18px 原生复选框，修复宿主与插件样式叠加后勾号和选中色不可见的问题。
- 套餐按钮由「看这一桌」改为「换一桌」，与原有重新搭配的行为对应；用户指南同步更新。

计划生成时刻、日程与实际记录的数据格式、纪念卡限选 1–2 条等规则保持原样。线上版本、发布状态及校验结果记在 [HANDOFF-RELEASE.md](HANDOFF-RELEASE.md)；历史功能见 [CHANGELOG.md](CHANGELOG.md)。

## 发布前检查

版本已在 [package.json](package.json) 和更新日志中同步为 0.14.0。正式发布前仍须实时查询 npm 官方 registry；已存在的版本不能覆盖，网络错误也不能当作版本空缺。

```powershell
Set-Location 'E:\deep seek\feed-world'
node tools/verify-spec.mjs
node tools/make-describe.mjs --check
node --check dist/webui.js
npm.cmd run prepublishOnly --cache=.tmp/npm-release-cache
git diff --check
```

每步成功后再继续。`prepublishOnly` 包含菜品、自检、在线发布检查、全部业务与面板测试及声明同步。项目没有额外的面板构建步骤，运行时客户端就是 `dist/webui.js`。

真实 Coo 界面的明暗主题、窄屏、键盘操作与下载效果须单独验收；Node DOM 测试通过不等于真实浏览器截图验收。保留 experimental 标签。

## 打包核对

```powershell
New-Item -ItemType Directory -Force '.tmp/release/0.14.0-final' | Out-Null
npm.cmd pack --json --pack-destination .tmp/release/0.14.0-final --cache=.tmp/npm-release-cache
```

应包含运行源码、面板、图标、用户文档、自描述和 28 份菜品数据。不应包含测试、工具、运行记录、备份、凭据或 `.tmp`。按实际包清单及 integrity 核对，不复用旧版本归档。

## 账号与发布

先用当前维护者自己的终端确认登录，只有未登录时才执行登录：

```powershell
npm.cmd whoami --registry=https://registry.npmjs.org
# 仅未登录时运行，并在自己的浏览器中完成认证：
# npm.cmd login --auth-type=web --registry=https://registry.npmjs.org
```

不要把密码、token、OTP 或恢复码写入代码、文档或聊天。认证、版本冲突或发布失败时先保留错误，不能自动改版本重发。

```powershell
node tools/publish-check.mjs --online
npm.cmd publish --access public --tag latest --registry=https://registry.npmjs.org --cache=.tmp/npm-release-cache
```

从项目目录发布，正常运行 `prepublishOnly`，不使用 `--ignore-scripts`。本地临时安装版本 `0.12.0+checkbox.1` 仅用于前一轮热修复，不能作为正式发布版本。

## 发布后核对

```powershell
npm.cmd view cortico-world-feast@0.14.0 version dist.integrity --json --registry=https://registry.npmjs.org
npm.cmd view cortico-world-feast dist-tags --json --registry=https://registry.npmjs.org
```

核对实际发布版本、`latest` 和归档 integrity。正常提交并推送相关 Git 改动，不强制覆盖远端；npm 发布核对成功后才创建和推送 `v0.14.0` 标签。npm 发布成功不代表 Coo 市场索引已更新。

在 Coo 中更新后完全退出再重新打开，使进程加载新面板资源。0.14.0 的实机复核重点：

- **设置页只剩一个选择**：「她自己的时间」卡里只有「地点与故事来源」一项，原来三个联动开关不再出现，卡内总数显示 41 项。
- **旧配置迁移**：升级后打开设置，选中项应与升级前的行为一致——原来开着故事的是「使用肥鱼大冒险」，原来两个旧提示都关掉的是「关闭自动提示」，其余是「沿用旧提示」；手写菜单和候选一字未变。
- **三个选项的效果**：写明天计划与到点邀请里，`story` 只出现肥鱼大冒险的地点/故事引导；`legacy` 出现原来那两行；`off` 一行都不加。切换后不需要重启。
- **不可用时不说大话**：`story` 下没有该扩展或当前会话没有对应工具时，只给按需查询的邀请，不声称已经能调用。
- 指定故事仍要从「出游」面板或 `fun_story_start` / `fun_story_act` 开始，生活记录仍需另行确认且成功回执才显示记下。
