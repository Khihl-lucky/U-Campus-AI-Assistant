# 更新日志

本项目更新日志只记录脚本功能、答题流程、页面交互、稳定性与工程测试相关的技术变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

## [0.1.43] - 2026-12-21

### Docs

- 重写 `README.md` / `scriptcat-description.md`（正文保持一致）：面向用户的「为什么选它 → 三步开始 → 三种提交模式 → 支持题型 → 工作原理 → 8 条 FAQ → 设置速查 → 使用前请知悉 → 许可」，保留首次计分不可逆、角色扮演手动、格式校验不等于平台判分等必要边界。
- 首屏与「为什么选它」按真实强项重写：主打「就算是口语题、听力题、听力填空题、视频题，也能拿高分」，把「DeepSeek ASR 自动转写课程音频 + 语音合成让口语题自动成稿、发声并上传评分 → 音频题与口语题全自动化」作为核心卖点，文字题只作「更轻松」的收尾对比；题型表把「听力」行扩为「听力 / 听力填空 / 视频题」。
- 按 README 写作规则收敛：只保留用户向内容；「最近更新」不再写入 README（统一由 CHANGELOG 维护）；内部术语（WAV 切片、setter 回写、DOM、AudioContext 等）改为用户可读表述，工程细节归 DEVELOPMENT；SVG 主图/流程图与截图统一使用 jsDelivr GitHub 源绝对地址（`https://gcore.jsdelivr.net/gh/Khihl-lucky/U-Campus-AI-Assistant@main/assets/readme/...`，文件本体仍托管在 GitHub 仓库），徽章与所有链接均使用绝对 HTTPS URL，无 HTML 标签、无相对路径；安装用 Raw 链接保持 `raw.githubusercontent.com` 不变。
- 设置速查表改用界面设置项名称，不再罗列内部配置键。
- 版面调整：徽章行与版本行移回主图正下方，卖点标题与说明紧随其后。
- 新增 4 张实拍截图（存放于仓库 `assets/readme/shots/`）：高分口语题（97/97/97/95）、高分听力题（听力填空自动作答）、高分视频题（视频填空自动作答）、现代 UI 界面；均使用压缩后的 PNG，四张合计约 474 KB。README 在「为什么选它」卖点与边界说明之后、「三步开始」之前新增「高分实拍与界面」小节（主张 → 解释 → 证据 → 行动）：2×2 Markdown 表格截图墙（上排口语题 + 现代 UI，下排听力题 + 视频题），每张图带短标题、点击可查看原图；`scriptcat-description.md` 同步。README 全部仓库配图（主图/流程图/4 张截图）统一使用 `https://gcore.jsdelivr.net/gh/Khihl-lucky/U-Campus-AI-Assistant@main/assets/readme/...` 的 jsDelivr GitHub 源绝对地址（文件本体仍托管在 GitHub 仓库）；`cdn.jsdelivr.net` 入口在实测中出现间歇性 `503 Backend.max_conn reached` / ECONNRESET 导致详情页图片破图，故改用同源 `gcore.jsdelivr.net` 入口（两个仓库 12 个图片资源两轮 24/24 全部 200）。Gitee raw 外链实测脚本猫不接受，未使用。

### Changed

- 脚本头部 `@description` 改为强项式一句话（约 150 字）：「就算是口语、听力、听力填空、视频题，也能拿高分」开场，第二句点明机制「DeepSeek ASR 自动转写课程音频，语音合成让口语题自动成稿、发声并上传评分——音频题与口语题全自动化」，收尾「文字题更轻松；只需一个 DeepSeek Key，支持保底重录，三档提交默认确认更稳」。
- 脚本头部 `@tag` 更新为真实相关标签：U校园、U校园AI版、答题辅助、学习辅助、AI答题、DeepSeek、自动答题、听力转写、口语练习、Unipus。
- 版本号同步为 `0.1.43`（脚本头部 `@version`、内部版本常量、README 版本文字、`package.json`、`package-lock.json`、测试夹具），构建标识更新为 `20261221T0115`；无运行时逻辑变更。

### Notes

- 脚本猫的标题（`@name`）、介绍（`@description`）与标签（`@tag`）均以 UserScript 头部元数据为准，随脚本推送同步更新，无需在站内后台单独填写；本次已同步更新介绍与标签。
- 仍需补充真实界面截图（浮窗任务页、设置页、确认摘要、口语日志）；当前仓库无截图素材。

## [0.1.42] - 2026-12-19

### Changed

- 脚本头部新增 `@tag` 搜索标签：`U校园`、`U校园AI版`、`大学英语`、`英语视听说`、`DeepSeek`、`AI答题`、`自动答题`、`听力转写`、`口语练习`、`学习助手`。
- 版本号同步为 `0.1.42`，构建标识更新为 `20261219T1908`；无运行时逻辑变更。
- 文档：README 与 `scriptcat-description.md` 改为 GitHub / 脚本猫通用版本——SVG 与徽章使用绝对 Raw/HTTPS 地址，所有文件链接改为绝对 GitHub URL，移除原始 HTML 包装与折叠块；口语工程细节、本地开发与测试、项目结构、更新检查实现迁至 `DEVELOPMENT.md`。

### Tests

- 同步测试夹具中的版本号后，原有测试集与新增标签回归保持通过。

## [0.1.41] - 2026-12-19

### Added（TTS 移除标记可配置）

- `DEFAULT_SETTINGS.oralRemoveTokens = '//,／／,⁄⁄'`；UI口语设置新增输入框 `cfgOralRemoveTokens`，说明“逗号分隔”，保存/读取绑定完整。
- 新增 `parseOralRemoveTokens()`：支持英文`,`或中文`，`分隔；每项 `trim`、去空、去重、按长度降序。移除项是普通字面量，不做正则解释；空字符串表示不移除任何配置字面量。
- `cleanOralSpeechText(raw, removeTokens)` 始终先做基础规范化（零宽字符、前导题号、空白、标点前空格），再逐项做字面量替换；默认仍移除`//,／／,⁄⁄`，单个`/`和正常单词/标点保留。
- `recordSentenceOnce()` 每次从设置读取 `oralRemoveTokens` 并传入清洗函数；日志只列实际命中的配置项。

### Tests

- `tests/oral-tts-text.test.mjs` 增至7项，覆盖自定义`//,ZZZ`实际TTS入参、中文/英文逗号分隔与去重、`[x]`/`.`按字面量不按正则、空配置仍基础清洗、undefined使用默认。
- 全量64/64通过。

## [0.1.40] - 2026-12-19

### Fixed（逐句朗读TTS带入 // 意群标记）

- 真实逐句朗读页面 `.sentence-html-container` 含 `//` 意群分隔（如 `Innovation is seeing // what everybody has seen, // and thinking // ...`）；旧 `recordSentenceOnce` 只去掉前导编号，把 `//` 原样送入TTS。
- 新增纯函数 `cleanOralSpeechText`：移除成对半角`/`/全角`／`⁄`标记、零宽字符、前导编号，规范空白和标点前空格；不删除正常单词、标点或`and/or`中的单斜杠。
- `recordSentenceOnce` 现在始终用清洗后的自然文本调用 `ttsForScript`；日志提示已移除 `//`；清洗后为空则停止。
- 备注：本修复解决TTS输入污染；此前已下载的音频早于修复，尚不能倒推其准确度21/完整度23全部由`//`造成，需更新脚本后在新一次未提交朗读上验证评分。

### Tests

- 新增 `tests/oral-tts-text.test.mjs` 4项；全量61/61通过。

## [0.1.39] - 2026-12-19

### Added（oralTimed 看图说话题）

- 真实浏览器采样 v0.1.38：u2g149 Directions `talk about the picture displayed on the screen / 45 seconds to prepare / one minute to talk about it`，`.p-oral-personal-state` 内含640×415图片和`start`；点击后`00:45`准备→自动`.ucomp-recorder/.button-record` + `01:00`录音（无`.record-sentence-container`，`.record-button-group`带“点击按钮，结束录音”）→自动停止→`.score_layout = done`。旧`.course-page-tip-time`全程保留。
- `timedSpeechPlan` 新增 `{chart:false,picture:true,prepareSec:45,speakSec:60}`；`detectKind` 同步识别该Directions，不再误停。
- 新增 `Prompts.pictureDescribe`：只允许从图片读可见场景/人物/物件/动作/关系/文字，不推断姓名性格动机或不可见情节。
- 新增 `Prompts.pictureSpeech`：根据图片事实写1分钟课堂描述稿，只使用给定事实，不编造事件/对白/数据/剧情。
- `prepareTimedSpeech` 图片分支：通过`imageDataUrls`全量必需图片→视觉模型→结构化图片事实→生成稿→TTS时长校验；缺图/失败在模型与TTS前停止。
- 图片描述与图表陈述一样返回 `done` 即接受，不比较数字保底；28仍数字分按保底。

### Tests

- 新增 `tests/picture-speaking.test.mjs` 5项；全量57/57通过。

## [0.1.38] - 2026-12-19

### Added（开发者调试重做）

- `DEFAULT_SETTINGS.devRedoSubmitted=false`；UI“节奏与调试”新增复选项 **重做已提交题目（仅调试）**，明确提示不改变平台首次成绩，建议配合“演练”模式。
- 开启后 `processTask` 遇到可见 `.course-page-tip-time` 回执不再整题跳过，记录警告并继续按当前题型处理；`handleOralTimed` 同样不再因旧回执提前返回。
- 不绕过可见待确认弹窗/缺图/模型或口语失败等停止边界；不写/不清除 GM 旧任务状态。
- `submitTask` 记录点击前旧回执为基线，只接受提交时间/分数/状态发生变化的新回执；旧回执不被当成本次成功，超时仅停止不重提。

### Tests

- 新增 `tests/dev-redo.test.mjs` 6项；全量52/52通过。

## [0.1.37] - 2026-12-19

### Added（oralTimed真实时序启用）

- 真实浏览器采样28短文朗读、30图表陈述：点击 `.button-start` → `.count-down-time` 00:45 准备 → 自动进入 `.ucomp-recorder`/`.button-record` + 01:00 录音 → 自动停止 → `.score_layout` 结果。
- 28短读返回数字评分，按 `oralMinScore`（默认80）达标或重录；30图表陈述只返回 `done`，`done`即平台接受本次作答，不再比较数字保底、不循环重录。
- `detectPageStatus` 取消 oralTimed 一律 manual：有回执仍最高优先跳过；未提交有当前分数/done → `oral_in_progress`；空 → `fresh_question`。
- `detectKind` 用 `.abs-direction` 文本区分 oralTimed 与 oralPersonal，录音后 `.button-start` 消失仍能识别 oralTimed。
- `timedSpeechPlan()` 由 `.abs-direction` 判型：28适配“read aloud a short passage + 45 seconds to go over the passage + one minute to read it aloud”，30适配describe/analyze graph/chart/table…；无法判定则 ManualError，不猜图片数量。
- `prepareTimedSpeech` 用 `timedSpeechPlan().chart` 判图表/朗读；`extractPassage` 不再取最长行，找不到 `Now here is the passage … start` 边界直接 ManualError。
- `waitTimedRecorderStage` 要求先见到 `.count-down-time` 再见到 `.ucomp-recorder/.record-icon.button-record`，准备期超时抛错并 disarm；记录阶段等待上限按 prepare+speak+评测余量推导。
- 已提交回执始终优先：已提交页重录时旧 `.course-page-tip-time` 仍可见，脚本不会进入 oralTimed。

### Tests

- 新增 `tests/oral-timed.test.mjs` 6项：30 done直接提交、fresh30 prepare→arm→click→wait→disarm→submit、fresh28达保底提交、28低分重录、extractPassage边界、已提交回执优先。
- 全量46/46通过。

## [0.1.36] - 2026-12-19

### Changed（无状态、页面为唯一事实来源）

- `Runner.state` 改为当前页面运行期内存：`saveState()` 不再调用 `Store.saveState`，刷新/重新加载后任务进度全部从当前 DOM 重新观察。
- 新增 `detectPageStatus()/readSubmissionReceipt()/findOwnPublishedDiscussion()`：
  - 可见 `.course-page-tip-time` → 已提交；有可见数字 `.course-page-tip-score` → `graded`，仅时间 → `submitted_unscored`；
  - 可见 Ant `.ant-modal-wrap + .system-info-cloud-modal + system-info-cloud-ok-button` → `pending_confirm`；隐藏 `#mark-btn-ok` 0×0 不算；
  - 讨论只认 `.discussion-cloud-recordList-item` 内 `.mine + .delete-btn/.delete`；
  - 口语未提交仅看当前 `.score_layout` 数值（含0）/done，空为当前题未完成；整段 oralTimed 未验证仍 ManualError。
- `processTask` 不再读取/写入 GM `state.tasks`，旧 `graded/submitted/done_material/uncertain` 台账全部忽略；`submitTask` 用可见回执作提交后反馈，不再持久化 uncertain。
- 口语 `persistedOralItems` 固定返回空，不再复用跨刷新分数/尝试次数；讨论发布判断改为结构化 `.mine + .delete*`。
- Debug 导出改为运行期内存状态，不再导出旧持久任务台账。
- `unit1-run/` 仍只读；旧 GM `unipus.ai.v1.state` 不自动删除，保留兼容备份但新逻辑完全忽略。

### Tests

- 新增 `tests/stateless.test.mjs` 9项；全部测试40/40通过。
- 使用本次真实页面证据的脱敏最小DOM桩：tip-time/tip-score、仅时间无数值分、隐藏旧 mark 模板、可见 Ant 确认弹窗、本人/他人讨论评论、逐句口语当前0分。

## [0.1.35] - 2026-12-19

### Fixed（第一批：低争议/取证类）

- `Prompts.choice` / `handleChoice`：有转写时不再丢弃 `pageText`；Prompt 同时提供 Directions/题干/选项原文与 ASR。
- `handleShortAnswer`：textarea 回退分支回读实际写入的同一组 `inputs`，不再固定查询 `.question-inputbox-input`。
- 图片材料：`imageDataUrls` 不再 `slice(0,4)`；任一必需图失败抛 `ManualError`；讨论/填空在模型调用前停止；补充排除词卡/空状态/emoji/词音频祖先。
- 媒体角色：按 DOM 容器与祖先分主媒体与词发音，排除 `.word-audio/.word-item/.word-tips-wrap/.qc-abs-word-branch`；补 `.video-material-wrapper video,.question-video-player video`；有主媒体失败时不再回退词音，ASR=0。
- `handleVocabulary` 功能关闭返回 `skipped`，不写 `done_material`。
- README/UI 撤回“严格按当前题作答”的保证，仅声明结构/回读校验，正确性以平台判分为准。

### Tests

- 新增 `tests/dom-harness.mjs`（linkedom + innerText/尺寸/媒体桩/FakeClock，仅 devDependency）与 `tests/batch1.test.mjs` 14项；修复前14项均失败，修复后14/14通过；原有17/17通过；合计31/31。
- `unit1-run/` 原始快照未修改。
- 28/30 oralTimed 自动路线本批强制 fail-closed（不点击start、不arm、不注入TTS、不提交）；历史graded/submitted/done_material在无已核验当前完成证据前直接ManualError，不自动跳过/重做/清除/重交。30点击后、已评分重进、真实小结页、真实视觉填空正例/阈值、账号班级稳定selector仍列为证据缺口，等待快照，不做猜测。

## [0.1.23] - 2026-12-18

### Fixed

- 修复**题干为图片的填空题**被当成纯文本题作答、提交后得 0 分的问题：U校园 Unit 4 Listening 1 `While you listen` Task 2 的事实表整张以图片呈现，页面 `main.innerText` 与 HTML 里都不含空格所在的句子，仅靠文字 + ASR 转写无法定位每个空；模型把听到的 10 个关键短语按出现顺序填入（`monochronic and polychronic`、`being on time`…），与正确答案（`on time`、`one at a time`、`schedules`、`interrupted`、`balance`…）全部错位。
- `handleFill()` 检测到当前题含材料图片（`collectImageUrls(main)` 命中）时改走视觉流程：`imageDataUrls()` 下载图片 → 新增 `Prompts.fillImage()` 要求逐空读图、按图中编号 1..N 对齐、只填该空缺少的词 → `askVisionJson()` 校验数量/非空/单空长度 ≤120 字符后回写原生输入框。
- 图片题干但图片下载失败时直接报错暂停，**不回退到文本模型猜测，也不提交**。
- 纯文本填空题保持原 `Prompts.fill()` 文本模型路径不变。

### Tests

- 新增“图片题干填空：视觉读图提示词与 handleFill 分支契约”测试；自动测试增至 **17/17**。
- 构建标识更新为 `20261218T2341`，脚本内部版本兜底值更新为 `0.1.23`。

## [0.1.21] - 2026-12-18

### Changed

- 完成公开发布后的更新源配置：`UPDATE_REPO` 由占位符改为 `{ owner: 'Khihl-lucky', repo: 'U-Campus-AI-Assistant', branch: 'main', path: 'unipus-ai-assistant.user.js' }`。
- 用户脚本元数据新增 `@downloadURL` 与 `@updateURL`，指向本仓库 `main` 分支的 Raw 用户脚本，供 Tampermonkey/Violentmonkey 检查与安装更新。
- `Updater` 现在会实际并行探测 raw、ghproxy、gh-proxy、GitHub Contents API 四条更新端点；保留最高语义版本择优、不降级、安装地址与版本绑定、30 分钟节流与约 2 小时自动检查逻辑。
- 构建标识更新为 `20261218T1920`，脚本内部版本兜底值更新为 `0.1.21`。

### Tests

- 新增“更新源配置：用户脚本元数据与 Updater 均指向公开仓库 main”测试，断言 `@downloadURL`、`@updateURL`、`UPDATE_REPO`、raw 地址与 GitHub API 端点。
- 自动测试增至 **16/16** 通过；README/更新日志安装版本徽标同步为 v0.1.21。

## [0.1.20] - 2026-12-18

### Changed

- 同步版本元数据与单文件分发快照；答题、遍历、题型识别、录音、提交与恢复核心逻辑继续保持 0.1.15 的行为。

## [0.1.15] - 2026-12-18

### Fixed

- 修复全自动提交无法点击新版网页“确定”提示框的问题。
- 网页同时存在旧版 `#mark-btn-ok` 隐藏模板与新版 Ant Design Modal；旧逻辑命中宽高为 `0×0` 的隐藏节点，导致确认框未被处理并误将任务记为 `uncertain`。
- 新增 `isVisibleElement()` 与 `findSubmitConfirmButton()`：只选择已连接、宽高非零、可见、未禁用且未处于 `ant-btn-loading` 的确认按钮。
- 同时识别旧版 `#mark-btn-ok`、`.ant-modal-confirm button`、`.ant-modal-root button`、`button.ant-btn-primary` 与 `.system-info-cloud-ok-button`；按钮文本去除空白后匹配“确定 / 确认 / 确认提交 / 确定提交 / 继续提交”。
- `submitTask()` 改为动态等待确认框，记录实际命中的按钮标签与类名，点击后等待答题小结或按钮进入 loading / disabled / 消失状态。
- 新增遗留 `uncertain` 接管：若重新运行时网页仍停留在同一个可见确认框，只点击该确认框，不再点击页面“提交”；检测到答题小结后将任务更新为 `graded`。

### Tests

- 新增提交确认框兼容契约测试，覆盖旧隐藏模板、新版 Ant Design 选择器、可见性与文本过滤。
- 自动测试 12 项通过；真实浏览器中确认框成功消失并进入答题小结。

## [0.1.14] - 2026-12-18

### Fixed

- 修复点击“开始”后总是跳回当前单元第一章的问题。
- 新增 `currentPosition(groups)` 与 `resolveStartPosition()`，从真实 DOM 的选中样式解析当前位置：
  - 目录节点 `.pc-slider-menu-micro.pc-menu-activity` → 当前单元与单元内章节偏移；
  - 阶段 `.pc-header-tab-activity` → 当前 Before / While / After 页签；
  - 子任务 `.pc-header-task-activity` → 当前 Task。

### Changed

- `run()` 从当前选中任务开始，保留当前页面，不再先点击当前目录、阶段或 Task1。
- `scope=unit` 从当前位置处理到当前单元末尾；`scope=all` 从当前位置继续后续单元，不回头重跑之前章节。
- 新增 `resolveStartPosition()` 自动测试；自动测试增至 11 项。

## [0.1.10] - 2026-12-18

### Changed

- 角色扮演题 `replyType=role-play` 改为用户手动完成；脚本遇到未完成角色扮演题进入 `manual` 状态，不选角、不点播放、不点录音、不调用 TTS、不伪造评分。
- 用户手动完成所选角色全部轮次并出现真实数值评分后，脚本检测到所有己方轮次都有分数才记为手动完成并继续后续任务。

### Fixed

- 忽略并清理旧版把“听完角色扮演示范”错误保存为 `submitted` 的检查点，避免错误跳过角色扮演题。

## [0.1.9] - 2026-12-18

### Added

- 初步识别 `rolePlay` 新题型并尝试自动选角、播放示范。

### Changed

- 该自动处理在后续实测中确认不能代表用户完成角色扮演评分，已在 0.1.10 撤回；仅保留题型识别用于手动边界判断。

## [0.1.8] - 2026-12-18

### Fixed

- 修复 TTS 录音每个音频缺开头的问题。
- `MediaRecorder.prototype.start` 挂钩改为每次加载实例重新包装当前原型，修复热更新后旧实例闭包拦截新实例的问题。
- `SpeechInjector` 在页面录音器启动后延迟 1.5 秒输出音频；`waitPlaybackStart()` 等待预定输出时刻，Runner 从实际输出时刻起等待完整 TTS 时长并追加 500ms 尾部余量。
- 真实验证：第 1 句完整转写 8.964 秒、评分由 86 提升至 97、完整度 100；原先长期 73–77 分的第 5 句评分 96、完整度 100。

## [0.1.7] - 2026-12-18

### Fixed

- 在 MediaRecorder 启动后增加录音管线预热等待，解决仅挂钩 `start()` 时首句仍丢失 `I have` 的问题。
- 引入 `syntheticStream()` 的非 MediaRecorder 回退计时器；等待播放从“已调度”延后到“实际开始输出”的时刻。

## [0.1.6] - 2026-12-18

### Added

- 增加 `hookRecorder()`，将 `AudioBufferSourceNode.start()` 延后到页面的 `MediaRecorder.start()` 被调用后。
- 为无 MediaRecorder 的极少见页面增加回退启动路径。

### Fixed

- 缓解 `getUserMedia()` 返回后立即播放 TTS 导致音频开头被页面初始化流程截掉的问题。

## [0.1.5] - 2026-12-18

### Changed

- 评分保底重录默认上限从无限改为 5 次；达到上限仍低于保底分时暂停且不提交，防止重复 API 调用。
- 设置项 `oralMaxAttempts` 保留 `0` 作为显式无限重录选项。

## [0.1.4] - 2026-12-18

### Added

- 新增口语评分保底设置 `oralMinScore`，默认 80；支持逐句朗读、多问题口语与整段口语的数值评分。
- 页面已有或检查点保存的分数 ≥ 保底分时直接跳过；低于保底分自动重录并轮换 `stella` / `tide`。
- 返回 `done` 的开放式任务按完成处理，不强行比较数值分。
- 每句/每题尝试实时写入 `oral.items` 检查点，重录过程中停止或刷新后可继续。

## [0.1.3] - 2026-12-18

### Fixed

- 修复连续口语录音第二次起页面提示“录音启动超时”的问题。
- 根因：页面每次录音结束会对虚拟音轨调用 `track.stop()`，复用同一个 `MediaStreamAudioDestinationNode` 的 track 已 `ended`。
- 每次 `arm()` 通过 `refreshDestination()` 新建 `GainNode + MediaStreamAudioDestinationNode`，返回全新 live 音轨。

## [0.1.2] - 2026-12-18

### Added

- 讨论题支持材料图片阅读理解：`collectImageUrls()` 过滤空状态、表情、头像、图标，仅收集课程内容图。
- `imageDataUrls()` 下载并转换 data URL，使用 `askVisionJson()` 调用 DeepSeek Vision 读取表格、图表与提示词。
- 图片提示要求只使用图片真实出现的标题、行列与英文词汇，禁止臆造选项。

## [0.1.1] - 2026-12-18

### Fixed

- 修复浮窗内确认框和“关于”弹窗被较矮容器与 `overflow:hidden` 裁剪的问题；遮罩改为视口级 `position:fixed` 并挂载到 ShadowRoot，长正文内部滚动，按钮完整可见。

### Added

- 新增 `shortAnswer` 适配器，识别 `.question-inputbox` 与 `textarea.question-inputbox-input`，支持一问一答的多个长文本框。
- 结构化读取 Directions、文本框标题、placeholder 与字符上限，结合听力转写生成答案并逐框回写校验。

## [0.1.0] - 2026-12-17

### Added

- 初版单文件 Tampermonkey 脚本，无外部依赖，仅匹配 `https://ucontent.unipus.cn/*`。
- DeepSeek 原生文本、Vision、ASR、TTS 客户端与 GM 存储封装。
- 液态玻璃 Shadow DOM 浮窗、设置、日志、确认框与关于界面；多端点更新探测；API Key 脱敏。
- 目录 → 阶段 → 子任务遍历，支持 `unit` / `all` 范围。
- 题型适配：选择、填空、讨论、词汇、逐句朗读、开放式口语、整段口语与资料。
- 听力媒体下载、Web Audio 解码、16k 单声道 PCM16 WAV 切片、ASR 转写缓存。
- TTS 合成音轨通过 `MediaStreamAudioDestinationNode` 注入页面原生录音器。
- 三种提交模式 `preview` / `confirm` / `auto`；任务检查点、单实例心跳锁、跳过/暂停/停止与不确定提交保护。
