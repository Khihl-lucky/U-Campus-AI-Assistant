<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="U校园 AI 助手：DeepSeek 全栈 Tampermonkey 脚本，从当前任务出发，经 DeepSeek 文本、视觉、ASR、TTS 处理，再回到 U校园原生录音、上传、评分与提交流程">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Tampermonkey-3b82f6?style=flat-square" alt="Tampermonkey userscript">
  <img src="https://img.shields.io/badge/runtime-single%20file%20%C2%B7%20zero%20deps-22d3ee?style=flat-square" alt="Single file, zero external dependencies">
  <img src="https://img.shields.io/badge/LLM-DeepSeek%20text%20%C2%B7%20vision%20%C2%B7%20ASR%20%C2%B7%20TTS-818cf8?style=flat-square" alt="DeepSeek text, vision, ASR and TTS">
</p>

> **U校园AI助手**是一款面向 **U校园 AI 版**课程页的非官方 Tampermonkey 用户脚本。它把目录遍历、文本/视觉解题、听力转写、口语合成与提交确认编排成一条可暂停、可恢复、默认安全的答题流水线。
>
> 你只需要提供自己的 DeepSeek API Key。它不会把密钥写进网页或日志；课程录音、评论与成绩仍通过 U校园自己的页面组件产生。

<p align="center">
  <a href="#安装"><b>快速安装</b></a> ·
  <a href="#能做什么">功能</a> ·
  <a href="#题型矩阵">题型</a> ·
  <a href="#工作原理">原理</a> ·
  <a href="#配置">配置</a> ·
  <a href="CHANGELOG.md"><b>更新日志</b></a>
</p>

## 免责声明

> 本项目仅用于学习与研究目的，包括脚本调试、前端自动化研究和页面行为分析。使用者应遵守目标平台的使用规定，不得将本项目用于违反相关服务条款的行为。因不当使用产生的一切后果由使用者自行承担，项目作者不对此负责。

## 能做什么

- **从当前页面开始**：自动读取侧栏高亮的章节、Before / While / After 页签和当前 Task，不再回到单元第一章重新遍历。
- **一个模型客户端覆盖四种模态**：文本作答、图片/表格读图、课程音频转写和英文 TTS 全部走 DeepSeek 原生接口。
- **口语不是“放一段录音”那么简单**：处理连续录音音轨失效、页面录音预热导致缺开头、低分重录与检查点恢复。
- **原生交互优先**：填空/选择题直接操作课程 DOM；口语把合成音轨注入课程原生录音器，由课程自己上传评分；提交只点当前真正可见的按钮。
- **默认保守，自动可选**：默认确认后提交；支持只填不交的演练模式，也支持全自动提交。
- **有边界**：角色扮演题必须用户手动完成；不挂学习时长、不倍速刷视频、不伪造分数。

## 安装

### 1. 安装脚本管理器

先在浏览器安装 **Tampermonkey** 或 **Violentmonkey**。

### 2. 安装本脚本

点击下面的 GitHub Raw 地址，脚本管理器会自动识别 `.user.js` 并进入安装页：

**[安装 U校园AI助手（GitHub Raw）](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**

国内网络如果打不开 `raw.githubusercontent.com`，用下面任一镜像地址安装（均跟随 `main` 分支最新脚本）：

- **[安装 U校园AI助手（ghproxy 镜像）](https://ghproxy.net/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**
- **[安装 U校园AI助手（gh-proxy 镜像）](https://gh-proxy.com/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**

也可以手动新建脚本，把仓库根目录的 [unipus-ai-assistant.user.js](./unipus-ai-assistant.user.js) 全文粘贴进去并保存。

### 3. 配置 DeepSeek

1. 登录 U校园 AI 版并打开课程页：`https://ucontent.unipus.cn/*`。
2. 页面右上方出现 **U校园AI助手** 浮窗后，打开「设置」。
3. 填入自己的 DeepSeek API Key，其他选项可先保持默认。
4. 建议第一次把提交模式选为 **演练：只填不交**，确认题型识别与作答效果后再改为确认提交。
5. 点击「开始」。脚本只读取当前可见课程页面，不绕过登录、不代填账号密码。

> API 费用由 DeepSeek 按文本 token、ASR 时长与 TTS 字符数计费，Key 自备。

## 工作原理

<p align="center">
  <img src="./assets/readme/workflow.svg" width="100%" alt="工作流程：当前选中页面进入题型路由，经 DeepSeek 文本、视觉、ASR、TTS 处理后回到 U校园原生录音、上传、评分与提交；底层包含检查点、评分保底、可见确认按钮、首次成绩保护和角色扮演手动边界">
</p>

1. **定位**：`currentPosition()` 从页面选中态读取当前任务；后续才按目录/阶段/Task 向后推进。
2. **路由**：`detectKind()` 按优先级识别选择、填空、自由文本、讨论、词汇、逐句口语、多问题口语、整段口语、角色扮演与资料。
3. **取证与生成**：题面和选项交给文本模型；讨论材料图片交给视觉模型；听力媒体经 Web Audio 转成 16k PCM WAV 后调用 ASR；口语稿/朗读文本通过 TTS 合成。
4. **回写与提交**：文本通过原生 setter 写入并回读；口语走页面录音组件；提交前进行结构校验和用户配置的提交确认。

## 题型矩阵

| 题型 | 页面识别 | 主要能力 |
|---|---|---|
| 客观选择 | `.question-common-abs-choice`、`.multipleChoice` | 单选、多选、判断；模型输出选项并校验题组数、字母范围 |
| 填空 | `.comp-abs-input input` | 文本/短语/选词填空；保留大小写与内部空格并回读；题干是图片（事实表/表格）时自动走视觉模型读图定位空格，图片下载失败则暂停不提交 |
| 自由文本 | `.question-inputbox textarea`、`.question-inputbox-input` | 多文本框、字数上限、占位与题目上下文；结构化生成 `answers[]` |
| 讨论 | `textarea.uai-bbs-ant-input`、讨论列表 | 原创英文回答；图片材料用视觉模型读表格/图表；已有本人评论不重复发布 |
| 词汇 | `.question-vocabulary` | 自动翻阅词汇卡（可在设置关闭） |
| 逐句跟读 | `.oral-study-sentence`、`.button-record` | 逐句 TTS、原生录音器上传、逐句评分、保底重录、断点恢复 |
| 多问题口语 | `.oral-personal-state`、`.oral-personal-state__reply` | 口语稿生成、时控词数、`stella`/`tide`、逐题评分与检查点 |
| 整段口语 | `.button-start`、`.oral-personal-state` | 短文朗读或图表陈述；45 秒准备 + 自动录音；数值评分适用保底 |
| 听力 | `audio` / `video` 主媒体 | 下载 → 解码 → 16k mono PCM16 WAV → 110 秒切片 → ASR → 转写缓存 |
| 角色扮演 | `.question-role-play`、`replyType=role-play` | **仅手动**：用户自己选角、听示范、点录音，脚本不代做不录音 |
| 资料 | 视频/阅读/学习目标 | 已读或无任务型资料安全跳过；不伪造完成上报 |
| 未知结构 | 其他 DOM | 记录 `[unknown]` 并暂停，不盲点、不提交 |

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

## 三种提交模式

| 模式 | 行为 | 适用场景 |
|---|---|---|
| `preview` | 只填写或生成答案，不点最终提交 | 第一次验证题型识别、模型答案与朗读效果 |
| `confirm`（默认） | 填好并回读 → 浮窗显示摘要与确认按钮 → 用户确认后提交 | 大多数用户推荐，避免不可逆的首次计分 |
| `auto` | 所有结构校验通过后自动提交 | 熟悉流程、明确接受自动提交后的结果 |

U校园会提示“本单元仅记录第一次作答的得分”。因此脚本：

- 每个任务有稳定 `taskKey` 与 GM 检查点，已 `graded / submitted / done_material` 的任务直接跳过，不重交。
- 支持旧隐藏 `#mark-btn-ok` 与新版 Ant Design 可见 `.system-info-cloud-ok-button`；只点真正可见且可用的确定按钮。
- 提交后等待答题小结；如果上次停在尚未确认的 `uncertain` 弹窗，会继续处理同一个弹窗，不重复点页面“提交”。
- 页面/网络状态确实不明时保留 `uncertain` 并停止，要求人工确认。

## 配置

在浮窗「设置」中可调整：

| 设置 | 默认值 | 说明 |
|---|---|---|
| `baseUrl` | `https://api.deepseek.com` | DeepSeek API 根地址 |
| `textModel` | `deepseek-flash` | 文本/结构化生成模型 |
| `visionModel` | `deepseek-flash` | 图片/表格读图模型 |
| `voice` | `stella` | TTS 主音色；重录备用 `tide` |
| `scope` | `unit` | `unit` 当前单元；`all` 从当前位置继续后续单元 |
| `submitMode` | `confirm` | `preview` / `confirm` / `auto` |
| `enableOral` | `true` | 口语题总开关 |
| `oralMinScore` | `80` | 数值口语评分保底分 0–100 |
| `oralMaxAttempts` | `5` | 单题最多重录次数；`0` 表示不限（可能持续消耗 API） |
| `questionDelayMs` | `800` | 菜单/任务间延迟基准 |
| `requestIntervalMs` | `250` | 模型请求间隔基准 |
| `theme` | `auto` | 界面主题：跟随系统 / 手动切换深浅色 |

API Key 仅通过 `GM_getValue/GM_setValue` 保存到脚本管理器存储；日志与调试导出经过脱敏，不写入网页 `localStorage`。

## 控制与恢复

- **开始 / 继续**：从当前目录、阶段、Task 起步；`manual` 状态下用户手动完成后点继续。
- **暂停 / 停止**：停止会 Abort 正在进行的 GM 请求与合成音源。
- **跳过当前**：仅跳过当前任务并记录 `skipped`。
- **检查点**：GM 存储保存任务状态、分数、预览答案与口语逐句进度；同一课程用单实例心跳锁避免双标签页同时提交。
- **日志**：保留信息/成功/警告/错误/跳过/复用等彩色等级，最多保留最近 240 条；不会把 API Key 写入日志。

## 更新检查

- 用户脚本元数据 `@downloadURL` / `@updateURL` 已指向本仓库 `main` 分支的 `unipus-ai-assistant.user.js`，Tampermonkey 可按自身周期检查新版本。
- 脚本内 `UPDATE_REPO` 已配置为 `Khihl-lucky/U-Campus-AI-Assistant@main`；点击浮窗版本号可手动检查更新。
- 浮窗检查器并行探测 raw、ghproxy、gh-proxy 与 GitHub Contents API，取最高语义版本、不降级；安装地址与最高可达版本绑定。检查结果缓存 30 分钟，自动检查间隔约 2 小时。
- 更新器只读取脚本文本比较版本；实际安装由脚本管理器完成，不在页面内直接执行下载的代码。

## 使用边界与注意事项

- **角色扮演题必须手动完成**。脚本检测到未完成的 `role-play` 题会停在「需手动完成」：请自己选角、听示范、点蓝色麦克风完成己方全部轮次，出现真实评分后再点继续。脚本不会选角、点播放、点录音或把“听完示范”当成完成。
- **首次提交不可逆**：课程只记录第一次作答得分。建议先 `preview`，再 `confirm`；`auto` 只用于明确接受自动提交的用户。
- **填空大小写**：专有名词、句首形式或带连字符短语可能区分大小写；模型输出会尽量保留规范形式，但仍应在确认摘要中检查。
- **听力/视频**：转写基于 ASR 文本，没有人工听写复核；强噪声、歌曲、多说话人可能降低准确度。浏览器无法解码的视频容器会报具体任务并停止，不会提交空答案。
- **音频播放限制**：合成音轨需要 `AudioContext` 为 `running`；若浏览器限制自动播放，请保持课程标签页激活后再开始。
- **不包含**：挂学习时长、倍速刷视频、伪造语音评分、强制绕过教师/课程规则，或自动生成/上传 Project 最终作品。
- **非官方项目**：与 U校园 / 外研在线官方无关。请只在允许的课程与账号环境中使用，并遵守学校与课程要求。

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

`tests/serve.mjs` 是仅本机回环的烟雾测试静态服务器（默认端口 8766），用于把工作区脚本临时加载到已登录页面，不会自动部署到生产脚本管理器。

## 项目结构

```text
U-Campus-AI-Assistant/
├── unipus-ai-assistant.user.js   # 单文件用户脚本
├── README.md
├── CHANGELOG.md                  # 仅技术更新
├── LICENSE
├── assets/readme/
│   ├── hero.svg
│   └── workflow.svg
└── tests/
    ├── core.test.mjs
    └── serve.mjs
```

## 更新日志与许可

- 技术更新记录见 **[CHANGELOG.md](./CHANGELOG.md)**。
- 仓库 `LICENSE` 与脚本头部均采用 **MIT License**。

---

<p align="center"><sub>为真实课程页面而写：先验证流程，再自动化每一步。</sub></p>
