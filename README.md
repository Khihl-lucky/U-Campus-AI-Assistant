# U校园AI助手（DeepSeek 全栈）

![U校园 AI 助手](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/assets/readme/hero.svg)

![Tampermonkey userscript](https://img.shields.io/badge/platform-Tampermonkey-3b82f6?style=flat-square) ![Single file, zero external dependencies](https://img.shields.io/badge/runtime-single%20file%20%C2%B7%20zero%20deps-22d3ee?style=flat-square) ![DeepSeek text, vision, ASR and TTS](https://img.shields.io/badge/LLM-DeepSeek%20text%20%C2%B7%20vision%20%C2%B7%20ASR%20%C2%B7%20TTS-818cf8?style=flat-square)

版本：v0.1.42 · 许可：MIT · 非官方用户脚本

> **U校园AI助手**是一款面向 **U校园 AI 版**课程页的非官方用户脚本。它把目录遍历、文本/视觉解题、听力转写、口语合成与提交确认编排成一条可暂停、可恢复、默认保守的答题流水线。
>
> 你只需要提供自己的 DeepSeek API Key。它不会把密钥写进网页或日志；课程录音、评论与成绩仍通过 U校园自己的页面组件产生。

## 功能特性

- **从当前页面开始**：自动读取侧栏高亮的章节、Before / While / After 页签和当前 Task，从当前进度继续，不再回到单元第一章重新遍历。
- **一个模型客户端覆盖四种模态**：文本作答、图片/表格读图、课程音频转写和英文 TTS 全部走 DeepSeek 原生接口。
- **口语题完整链路**：处理连续录音音轨失效、页面录音预热导致缺开头、低分重录与断点恢复，支持口语保底分与重录次数设置。
- **原生交互优先**：填空/选择题直接操作课程 DOM；口语把合成音轨注入课程原生录音器，由课程自己上传评分；提交只点当前真正可见的按钮。
- **默认保守，自动可选**：默认确认后提交；支持只填不交的演练模式，也支持全自动提交。
- **有边界**：角色扮演题必须用户手动完成；不挂学习时长、不倍速刷视频、不伪造分数。

## 支持题型

| 题型 | 主要能力 |
|---|---|
| 客观选择 | 单选、多选、判断；模型输出选项并校验题组数、字母范围 |
| 填空 | 文本/短语/选词填空；保留大小写与内部空格并回读；题干是图片（事实表/表格）时自动走视觉模型读图定位空格，图片下载失败则暂停不提交 |
| 自由文本 | 多文本框、字数上限、占位与题目上下文；结构化生成 `answers[]` |
| 讨论 | 原创英文回答；材料图片用视觉模型读表格/图表；已有本人评论不重复发布 |
| 词汇 | 自动翻阅词汇卡（可在设置关闭） |
| 逐句跟读 | 逐句 TTS、原生录音器上传、逐句评分、保底重录、断点恢复 |
| 多问题口语 | 口语稿生成、时控词数、`stella`/`tide` 音色、逐题评分与检查点 |
| 整段口语 | 短文朗读、图表陈述或看图说话；准备倒计时 + 自动录音；数值评分适用保底 |
| 听力 | 下载主媒体 → 解码 → 16k mono PCM16 WAV → 110 秒切片 → ASR → 转写缓存 |
| 角色扮演 | **仅手动**：用户自己选角、听示范、点录音，脚本不代做不录音 |
| 资料 | 视频/阅读/学习目标等无任务型资料安全跳过；不伪造完成上报 |
| 未知结构 | 记录 `[unknown]` 并暂停，不盲点、不提交 |

## 安装与使用

### 1. 安装脚本管理器

先在浏览器安装 **脚本猫（ScriptCat）**、**Tampermonkey** 或 **Violentmonkey**，建议使用现代 Chromium 内核浏览器。

### 2. 安装本脚本

- **直接通过当前网站提供的安装途径安装**：在当前脚本网站页面点击安装入口即可；也可以使用下面的 Raw / 镜像地址手动安装。

点击下面的 GitHub Raw 地址，脚本管理器会自动识别 `.user.js` 并进入安装页：

**[安装 U校园AI助手（GitHub Raw）](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**

国内网络如果打不开 `raw.githubusercontent.com`，用下面任一镜像地址安装（均跟随 `main` 分支最新脚本）：

- **[安装 U校园AI助手（ghproxy 镜像）](https://ghproxy.net/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**
- **[安装 U校园AI助手（gh-proxy 镜像）](https://gh-proxy.com/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**

也可以手动新建脚本，把 [unipus-ai-assistant.user.js](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/unipus-ai-assistant.user.js) 全文粘贴进去并保存。

### 3. 配置 DeepSeek

1. 登录 U校园 AI 版并打开课程页：`https://ucontent.unipus.cn/*`。
2. 页面右上方出现 **U校园AI助手** 浮窗后，打开「设置」。
3. 填入自己的 DeepSeek API Key，其他选项可先保持默认。
4. 建议第一次把提交模式选为 **演练：只填不交**，确认题型识别与作答效果后再改为确认提交。
5. 点击「开始」。脚本只读取当前可见课程页面，不绕过登录、不代填账号密码。

> API 费用由 DeepSeek 按文本 token、ASR 时长与 TTS 字符数计费，Key 自备。API Key 仅保存到脚本管理器存储；日志与调试导出经过脱敏，不写入网页 `localStorage`。

### 4. 控制与恢复

- **开始 / 继续**：从当前目录、阶段、Task 起步；脚本停在需手动完成状态时，用户手动完成后点继续。
- **暂停 / 停止**：停止会中止正在进行的请求与合成音源。
- **跳过当前**：仅跳过当前任务并记录为跳过。
- **检查点**：保存任务状态、分数、预览答案与口语逐句进度；同一课程用单实例心跳锁避免双标签页同时提交。
- **日志**：保留信息/成功/警告/错误/跳过/复用等彩色等级，最多保留最近 240 条；不会把 API Key 写入日志。
- **版本更新**：点击浮窗版本号可手动检查更新；更新器只读取脚本文本比较版本，实际安装由脚本管理器完成。

## 工作原理

![工作流程](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/assets/readme/workflow.svg)

1. **定位**：从页面选中态读取当前任务，后续按目录/阶段/Task 向后推进。
2. **路由**：按优先级识别选择、填空、自由文本、讨论、词汇、逐句口语、多问题口语、整段口语、角色扮演与资料。
3. **取证与生成**：题面和选项交给文本模型；讨论材料图片交给视觉模型；听力媒体转成 16k PCM WAV 后调用 ASR；口语稿/朗读文本通过 TTS 合成。
4. **回写与提交**：文本通过原生 setter 写入并回读；口语走页面录音组件；提交前进行结构校验和用户配置的提交确认。

## 三种提交模式

| 模式 | 行为 | 适用场景 |
|---|---|---|
| `preview` | 只填写或生成答案，不点最终提交 | 第一次验证题型识别、模型答案与朗读效果 |
| `confirm`（默认） | 填好并回读 → 浮窗显示摘要与确认按钮 → 用户确认后提交 | 大多数用户推荐，避免不可逆的首次计分 |
| `auto` | 所有结构校验通过后自动提交 | 熟悉流程、明确接受自动提交后的结果 |

U校园会提示“本单元仅记录第一次作答的得分”。因此脚本会跳过已提交/已评分任务、只点击当前真正可见的确认按钮，并在页面/网络状态不明时停止等待人工确认。

## 配置

在浮窗「设置」中可调整：

| 设置 | 默认值 | 说明 |
|---|---|---|
| `baseUrl` | `https://api.deepseek.com` | DeepSeek API 根地址 |
| `textModel` | `deepseek-flash` | 文本/结构化生成模型 |
| `visionModel` | `deepseek-flash` | 图片/表格读图模型 |
| `voice` | `stella` | TTS 主音色；重录备用 `tide` |
| `oralRemoveTokens` | `//,／／,⁄⁄` | 口语 TTS 前移除的标记字面量，逗号分隔（不是正则） |
| `scope` | `unit` | `unit` 当前单元；`all` 从当前位置继续后续单元 |
| `submitMode` | `confirm` | `preview` / `confirm` / `auto` |
| `enableOral` | `true` | 口语题总开关 |
| `oralMinScore` | `80` | 数值口语评分保底分 0–100 |
| `oralMaxAttempts` | `5` | 单题最多重录次数；`0` 表示不限（可能持续消耗 API） |
| `questionDelayMs` | `800` | 菜单/任务间延迟基准 |
| `requestIntervalMs` | `250` | 模型请求间隔基准 |
| `theme` | `auto` | 界面主题：跟随系统 / 手动切换深浅色 |

## 使用边界与注意事项

- **角色扮演题必须手动完成**。脚本检测到未完成的角色扮演题会停在「需手动完成」：请自己选角、听示范、点蓝色麦克风完成己方全部轮次，出现真实评分后再点继续。脚本不会选角、点播放、点录音或把“听完示范”当成完成。
- **首次提交不可逆**：课程只记录第一次作答得分。建议先 `preview`，再 `confirm`；`auto` 只用于明确接受自动提交的用户。
- **填空大小写**：专有名词、句首形式或带连字符短语可能区分大小写；模型输出会尽量保留规范形式，但仍应在确认摘要中检查。
- **听力/视频**：转写基于 ASR 文本，没有人工听写复核；强噪声、歌曲、多说话人可能降低准确度。浏览器无法解码的视频容器会报具体任务并停止，不会提交空答案。
- **音频播放限制**：合成音轨需要 `AudioContext` 为 `running`；若浏览器限制自动播放，请保持课程标签页激活后再开始。
- **自动评分波动**：口语评分由平台机器评测，结果会随 TTS 音色、语速与页面评测波动，不保证每句都达到某个分数；达到重录上限仍低于保底分时会暂停且不提交。
- **结构校验 ≠ 语义正确**：脚本的结构校验、写入回读和提交确认只能证明 JSON/答案数量/字母范围/字符上限/DOM 回写一致，不能证明语义上一定答对当前题目；脚本不承诺严格按当前页面题目作答，最终正确性以平台判分为准。
- **不包含**：挂学习时长、倍速刷视频、伪造语音评分、强制绕过教师/课程规则，或自动生成/上传 Project 最终作品。
- **非官方项目**：与 U校园 / 外研在线官方无关。请只在允许的课程与账号环境中使用，并遵守学校与课程要求。

## 免责声明

本项目仅用于学习与研究目的，包括脚本调试、前端自动化研究和页面行为分析。使用者应遵守目标平台的使用规定，不得将本项目用于违反相关服务条款的行为。因不当使用产生的一切后果由使用者自行承担，项目作者不对此负责。

## 更新日志与许可

- 技术更新记录见 [CHANGELOG.md](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/CHANGELOG.md)。
- 本项目采用 [MIT License](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/LICENSE)；脚本头部与仓库 `LICENSE` 均为 MIT。
