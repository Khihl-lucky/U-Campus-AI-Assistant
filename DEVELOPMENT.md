# U校园AI助手 · 开发与测试

> 面向开发者与贡献者；用户使用说明见 [README.md](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/README.md)。

## 口语工程细节

口语题是本项目最复杂的一条链路：`DeepSeek TTS → AudioContext → Gain → MediaStreamAudioDestinationNode → 覆写 getUserMedia → U校园原生 MediaRecorder → 上传评分`。其中几个真实浏览器问题已被逐项修复：

| 问题 | 根因 | 修复 |
|---|---|---|
| 第二次录音起提示“录音启动超时” | 页面清理时把音轨 `track.stop()`，复用的 `MediaStreamAudioDestinationNode` 已是 `ended` | 每次 `arm()` 新建 Gain + Destination，返回全新 live track |
| 每段回放都缺句首 | `getUserMedia` 返回后立即播放，页面初始化与 `MediaRecorder.start()` 后的录音管线预热吃掉开头 | hook `MediaRecorder.prototype.start`，再等待 1.5 秒预热才输出 TTS |
| 回放尾部被截、重录读到旧分 | 从点击时刻估算等待；旧 `.score_layout` 未清除 | 从实际输出时刻等待完整 TTS 时长 + 500ms；重录先等旧分消失/变化 |
| 合成语音长期卡在 70+ 分 | 音频内容不完整 + 机器评分波动 | 完整音频修复后重录实测显著提升；保底默认 80，最多 5 次，仍低于保底暂停不提交 |

### 已实测的回放/评分证据（匿名摘要）

- 修复前：8 段上传回放均发现开头缺失，例如 `I have three years…` 只剩 `Years of experience…`、`You can target companies…` 只剩 `Companies…`。
- 修复后：同一句录音回放包含完整句首/句尾，转写与原文一致；第 1 句评分由 **86 → 97**、完整度 **100**。
- 原先长期只有 **73–77** 分的第 5 句，修复完整音频后评分 **96**、完整度 **100**。
- 自动评分是机器评测，结果仍会随 TTS 音色、语速与页面评测波动，不保证每句都达到某一分数。
- **校验边界（v0.1.35 起明确撤回旧声明）**：脚本的结构校验、写入回读和提交确认只能证明 JSON/答案数量/字母范围/字符上限/DOM 回写一致，不能证明语义上一定答对当前题目；脚本不承诺“严格按当前页面题目作答”，最终正确性以平台判分为准。`summaryActive()` 等完成态 selector 在真实小结页快照验证前不用于历史状态自动跳过或自动重做。

## 更新检查实现

- 用户脚本元数据 `@downloadURL` / `@updateURL` 已指向本仓库 `main` 分支的 `unipus-ai-assistant.user.js`，Tampermonkey 可按自身周期检查新版本。
- 脚本内 `UPDATE_REPO` 已配置为 `Khihl-lucky/U-Campus-AI-Assistant@main`；点击浮窗版本号可手动检查更新。
- 浮窗检查器并行探测 raw、ghproxy、gh-proxy 与 GitHub Contents API，取最高语义版本、不降级；安装地址与最高可达版本绑定。检查结果缓存 30 分钟，自动检查间隔约 2 小时。
- 更新器只读取脚本文本比较版本；实际安装由脚本管理器完成，不在页面内直接执行下载的代码。

## 本地开发与测试

环境：Node.js（建议 18+）、Tampermonkey / Violentmonkey、现代 Chromium 浏览器。

```powershell
# 语法检查
node --check .\unipus-ai-assistant.user.js

# 仅测试开发依赖（linkedom 不进入用户脚本）
npm install

# 原有17项 + 第一批14项 + 无状态9项 + oralTimed6项 + 开发者调试6项 + 看图说话5项 + TTS文本清洗7项 = 64项
npm test
```

`tests/core.test.mjs` 是原有17项结构/纯函数基线。`tests/batch1.test.mjs` 新增第一批14项回归：选择 Prompt 同时保留 Directions 与转写、textarea 同组回读、5张材料图不截断、缺图 ManualError、讨论/填空缺图不调用模型、02/33/15装饰图排除、04角色（1主音+5词发音）、15视频主角色、主媒体失败不回退词音ASR=0、vocab关闭只skipped、10/02/30/05/29/00/21路由守卫、28/30 oralTimed由 `.abs-direction` 判型（v0.1.37已启用自动流程并另设oral-timed测试）、旧GM状态被忽略。

`tests/dom-harness.mjs` 仅测试使用：用 linkedom 载入只读真实快照，并补 `innerText` 近似、`getBoundingClientRect`、最小 AudioContext/MediaRecorder 桩与 FakeClock。`unit1-run/` 是原始证据，不会被测试写入。

v0.1.36 起任务状态不再持久化：`Runner.state` 仅本次页面加载的内存；刷新即重新从当前 DOM 判断。`tests/stateless.test.mjs` 覆盖可见提交回执（有分数/无分数）、隐藏模板与可见 Ant 确认弹窗、本人讨论评论、逐句口语当前分数、旧 GM 状态被忽略、页面回执优先、无 GM 写入。

v0.1.37 已根据真实28/30页面采样启用 oralTimed：28短文朗读数字分按保底，30图表陈述只返回 `done` 并视为平台接受；`.abs-direction` 决定图表/朗读，不用图片数量。`tests/oral-timed.test.mjs` 覆盖 prepare→arm→start→录音阶段→结果→提交顺序、30 done直接提交、28低分重录、短文边界缺失转人工、已提交回执优先。

v0.1.38 在“节奏与调试”增加默认关闭的开发者选项 **重做已提交题目（仅调试）**（`devRedoSubmitted`）：开启后忽略提交时间回执导致的整题跳过，允许再作答/录音；不会清除或修改平台成绩。可见提交确认弹窗、缺图、口语失败等安全边界仍生效；提交回读只接受与旧回执不同的新提交时间/成绩，旧回执不会被当成本次成功。`tests/dev-redo.test.mjs` 覆盖默认关闭、开启后重做、不绕过待确认、oralTimed复做、旧回执基线、设置项存在。

v0.1.39 适配真实看图说话（oralTimed picture）：`talk about the picture displayed on the screen + 45 seconds to prepare + one minute to talk about it` 由 `.abs-direction` 判为独立图片描述分支；读取当前题图片并经 `Prompts.pictureDescribe` 提取可见事实，再由 `Prompts.pictureSpeech` 生成不编造情节的一分钟稿；结果固定 `done` 直接提交。`tests/picture-speaking.test.mjs` 覆盖判型、读图Prompt、缺图fail-closed、完整时序顺序、已提交回执优先。

v0.1.40 修复逐句朗读 TTS 把 `.sentence-html-container` 的 `//` 意群分隔符读进音频的问题：新增 `cleanOralSpeechText`，TTS前移除半角/全角成对斜杠标记、零宽字符、前导编号并规范空白/标点前空格，保留正常单词与单斜杠；`recordSentenceOnce` 不再直接把原始DOM文本送TTS。`tests/oral-tts-text.test.mjs` 4项覆盖真实句子、全角/连续/零宽/编号、实际TTS入参、源码不再旧逻辑。

v0.1.41 将TTS移除标记做成设置项 **TTS 移除标记**（`oralRemoveTokens`，默认`//,／／,⁄⁄`）：英文或中文逗号分隔多个字面量，自动去空白/去重/按长度优先移除，**不是正则**；每次逐句朗读无论是否命中都会清洗，命中配置项时日志列出实际移除项。保留始终执行的基础规范化（零宽字符、前导编号、空白与标点前空格）。`tests/oral-tts-text.test.mjs` 增至7项：自定义`//,ZZZ`实际TTS入参只保留自然文本、逗号分隔解析、空配置仍基础清洗、单斜杠不乱删。

v0.1.42 为脚本头部补充 `@tag` 搜索标签（U校园、U校园AI版、大学英语、英语视听说、DeepSeek、AI答题、自动答题、听力转写、口语练习、学习助手），同步版本号与构建标识，无运行时逻辑变更。

v0.1.43 仅改元数据与文档：`@description` 与 README 首屏主打「就算是口语、听力、听力填空、视频题，也能拿高分」，核心机制写「DeepSeek ASR 自动转写课程音频 + 语音合成让口语自动成稿、发声并上传评分 → 音频题与口语题全自动化」；`@tag` 更新为真实相关标签，README / `scriptcat-description.md` 重写为「卖点 → 三步上手 → 提交模式 → 支持题型 → 工作原理 → FAQ → 设置速查 → 使用边界 → 许可」；主图/流程图/截图使用 jsDelivr GitHub 源绝对地址（`gcore.jsdelivr.net/gh/Khihl-lucky/U-Campus-AI-Assistant@main/assets/readme/...`；`cdn.jsdelivr.net` 间歇 503，已改用 gcore 入口），安装 Raw 链接保持 `raw.githubusercontent.com`，链接全部绝对化，「最近更新」只保留在 CHANGELOG；无运行时逻辑变更。64/64 测试通过（逐文件直接运行）。

`tests/serve.mjs` 是仅本机回环的烟雾测试静态服务器（默认端口 8766），用于把工作区脚本临时加载到已登录页面，不会自动部署到生产脚本管理器。

## 项目结构

```text
U-Campus-AI-Assistant/
├── unipus-ai-assistant.user.js   # 单文件用户脚本
├── README.md
├── DEVELOPMENT.md
├── CHANGELOG.md                  # 仅技术更新
├── LICENSE
├── assets/readme/
│   ├── hero.svg
│   └── workflow.svg
└── tests/
    ├── core.test.mjs
    └── serve.mjs
```
