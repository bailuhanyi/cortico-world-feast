# 发布到 Coo 扩展市场

> **2.0.0 · 生活的温度**。公开发布前请核对 npm 账号、包名、版本和实际打包清单。npm 发布状态以官方 registry 为准，Coo 市场的收录状态需单独核实。下方旧版迁移说明仅供查阅。

`0.14.0` 历史迁移说明：`lifePlaceSource` 枚举为 `legacy`、`story`、`off`，默认值 `null` 是宿主预合并默认值时的迁移哨兵；运行时按默认兼容行为解析并持久化 `legacy`。安装器对缺失/null 值按旧开关映射：旧 story 为 true 且旧 fun 不为 false → `story`；旧 fun 和 map 都为 false → `off`；否则 `legacy`。明确选择 `story` 时旧 fun 关闭不构成 veto，来源不可用不回退；`off` 保留手写菜单内容。旧键可保留以支持 `legacy` 细粒度兼容。当时配置卡为 43 项，默认值含 enabled 共 44 键（非当前配置计数）。

`0.14.0` 历史版本同时包含当时「今天」面板的明天状态调整：没有请求也没有安排时只显示邀请按钮，不单独挂空白状态行（`dist/webui.js` 与 `panels.test.mjs`）；这段描述不代表当前 0.17.0 的完整改动清单。

接口和回执约定见 [README 的 D2 开发说明](README.md#d2-故事查询契约开发说明) 及独立 [F3–F5 契约](STORY-QUERY-CONTRACT-F3-F5.md)：只读查询的最低构建仍是 `cortico-world-fun@0.3.2-story.2`；聊天开局要 ≥0.4.0，且 0.7.2 起「文字通道也能玩故事」默认开启（关掉后只剩候选与详情）。普通 `fun_go` 不能指定故事，作者工具 `fun_story` 另有开关（默认关）。将来发布前需核对声明、配置计数和新旧路径兼容，并如实记录当次验证；本段没有宣称本轮测试通过。

## 三项界面修复的历史补丁版本：0.12.1（未单独发布，随 0.13.0 发布）

本版合并三项界面调整：

- 将「明天」标题放在明天计划状态之前，折叠时间线时仍显示标题，展开后不重复。
- 实际记录使用 18px 原生复选框，修复宿主与插件样式叠加后勾号和选中色不可见的问题。
- 套餐按钮由「看这一桌」改为「换一桌」，与原有重新搭配的行为对应；用户指南同步更新。

计划生成时刻、日程与实际记录的数据格式、纪念卡限选 1–2 条等规则保持原样。线上版本、发布状态及校验结果记在 [HANDOFF-RELEASE.md](HANDOFF-RELEASE.md)；历史功能见 [CHANGELOG.md](CHANGELOG.md)。

## 发布前检查

核对 [package.json](package.json) 和 [更新日志](CHANGELOG.md) 中的 `2.0.0`，用官方 registry 查询版本占用。已有版本不能覆盖，网络错误也不能当作版本空缺。

```powershell
node tools/build-webui.mjs --check
node tools/check-install.mjs
node tools/verify-spec.mjs
node tools/make-describe.mjs --check
node --check dist/webui.js
npm.cmd run prepublishOnly --cache=.tmp/npm-release-cache
git diff --check
```

在源码根目录逐项执行。`prepublishOnly` 包含菜品、自检、在线发布检查、全部业务与面板测试及声明同步。运行时客户端为 `dist/webui.js`，如果源文件与产物不一致，先核实修改，再用 `node tools/build-webui.mjs` 重新生成并复查。

真实 Coo 界面的明暗主题、窄屏、键盘操作与下载效果须单独验收；Node DOM 测试通过不等于真实浏览器截图验收。保留 experimental 标签。

## 打包核对

```powershell
New-Item -ItemType Directory -Force '.tmp/release/2.0.0-final' | Out-Null
npm.cmd pack --json --pack-destination .tmp/release/2.0.0-final --cache=.tmp/npm-release-cache
```

核对运行源码、面板、小屋素材、图标、六张新版截图、用户文档、自描述和 28 份菜品数据。排除旧版截图、测试、工具、演示存档、运行记录、备份、凭据和 `.tmp`。按实际包清单及 integrity 核对。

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
npm.cmd view cortico-world-feast@2.0.0 version dist.integrity --json --registry=https://registry.npmjs.org
npm.cmd view cortico-world-feast dist-tags --json --registry=https://registry.npmjs.org
```

核对实际发布版本、`latest` 和归档 integrity。需要发布 Git 标签时，核对 `v2.0.0` 指向的提交与已发布内容一致。npm 发布成功后还需等待 Coo 市场索引更新。

## 2.0.0 实机复核

使用独立演示存档，正常重启 Coo 后核对四个入口。自定义提示词不会自动合并，升级说明见 [使用指南](GUIDE.md#改过提示词的人必看)。

- 在「今天」核对居家活动、出门、提前回家与跨天进度。点书柜查看手账，再收起小屋，纸条和手账应只出现一次。
- 在「菜单」跨筛选选菜，切换推荐套餐和我的餐单，核对已选内容和旧餐单。
- 在「一起吃饭」验证同桌添菜、分食、散桌和留到桌上。记录主人的饮食时避免计入桌宠的饮食。
- 在「吃过什么」查看页首统计、日历、口味和同桌片段。重启后核对饭点提醒没有重复。

## 0.18.0 历史实机复核重点

- **今天**：名片整合日期导航与开关；「此刻 / 接下来」与完整时间线在同一张可展开卡片里，展开后不重复标题；刷新不丢正在填的表单。
- **菜单**：默认从中文/常见菜系排起，不再按字母序从非洲菜开始；同一天翻页顺序稳定，换一天换一批；卡片带风味标签，能直接端菜。
- **吃过什么**：九轴口味图是 SVG 雷达图，与数值一致；单次记录默认折叠前四道，展开能看全。
- **提示**：任何 Toast 都不再压在面板文字上，可手动关闭；暗色与窄屏下不溢出。
- **一起吃饭**：空桌时给三道可带原话的邀请；开席六道不堆「未尝」标签；「换一批」不重样，切「全部菜单 · 824」搜「麻婆豆腐」只剩一道。
- **回执**：邀请、接住她分的一口推送事件失败时只显示「已完成，暂未更新」并重读一次，不重复投喂。

## 0.14.0 历史实机复核重点（留档）

- **设置页只剩一个选择**：「她自己的时间」卡里只有「地点与故事来源」一项，原来三个联动开关不再出现，卡内总数显示 43 项。
- **旧配置迁移**：升级后打开设置，选中项应与升级前的行为一致——原来开着故事的是「使用肥鱼大冒险」，原来两个旧提示都关掉的是「关闭自动提示」，其余是「沿用旧提示」；手写菜单和候选一字未变。
- **三个选项的效果**：写明天计划与到点邀请里，`story` 只出现肥鱼大冒险的地点/故事引导；`legacy` 出现原来那两行；`off` 一行都不加。切换后不需要重启。
- **不可用时不说大话**：`story` 下没有该扩展或当前会话没有对应工具时，只给按需查询的邀请，不声称已经能调用。
- 指定故事仍要从「出游」面板或 `fun_story_start` / `fun_story_act` 开始，生活记录仍需另行确认且成功回执才显示记下。
