# U校园AI助手（DeepSeek 全栈）

![U校园 AI 助手：从当前题目到提交确认](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/assets/readme/hero.svg)

![platform](https://img.shields.io/badge/platform-ScriptCat%20%C2%B7%20Tampermonkey%20%C2%B7%20Violentmonkey-3b82f6?style=flat-square) ![DeepSeek](https://img.shields.io/badge/DeepSeek-text%20%C2%B7%20vision%20%C2%B7%20ASR%20%C2%B7%20TTS-818cf8?style=flat-square) ![submit](https://img.shields.io/badge/submit-preview%20%C2%B7%20confirm%20%C2%B7%20auto-22d3ee?style=flat-square)

v0.1.43 · MIT · 非官方用户脚本 · 自备 DeepSeek API Key

**就算是口语题、听力题、听力填空题、视频题，也能拿高分！**

充分利用 DeepSeek 的 ASR（语音识别）与语音合成（TTS）：课程音频自动转写成文字，口语答案自动成稿、合成语音并上传评分 —— **把音频题与口语题做到全自动化**；基本的文字题更轻松。只需一个自己的 DeepSeek API Key，密钥只保存在脚本管理器本地，日志与调试导出会脱敏。

## 为什么选它

- 🏆 **核心强项**：就算是口语、听力、听力填空、视频题，也能拿高分。
- 🎧 **音频题全自动**：DeepSeek ASR 自动把课程音频转写为文字并缓存复用，听力、听力填空、视频题据此自动作答。
- 🗣️ **口语题全自动**：DeepSeek 语音合成把口语稿变成语音，经课程自带录音组件自动上传、由平台自己评分；逐句跟读、多问题口语、整段口语、看图说话都能自动走完，支持保底分（默认 80）与重录次数（默认最多 5 次）。
- 🧭 **从你停下的地方接着做**：自动读取侧栏高亮的章节、Before / While / After 页签与当前 Task，从当前进度继续，不用从第一单元重新遍历。
- 🔑 **一个 Key，四种能力**：文本作答、图片识图、听力转写、口语语音全部走 DeepSeek，不用再单独配置 OCR、语音识别或语音合成服务。
- 🖼️ **图片题干也能答**：事实表、讨论图表等图片材料自动识图作答；图片加载失败会暂停，不提交空答案。
- 🛡️ **默认「确认后提交」**：只填不交的演练、默认确认提交、全自动三档可选；跳过页面上已提交/已评分的任务，只点当前真正可见的提交按钮。
- 🧩 **会停下来的自动化**：遇到未知结构、缺图、角色扮演等需要人工判断的情况会暂停说明原因，不盲点、不提交。
- 🔐 **Key 只留在本机**：DeepSeek API Key 仅保存到脚本管理器存储，日志与调试导出脱敏，不写入网页 `localStorage`。

> **边界**：角色扮演题必须手动完成；不挂学习时长、不倍速刷视频、不伪造分数，也不自动生成/上传 Project 最终作品。

## 高分实拍与界面

> 点击图片可查看原图。

| 口语题实拍：97 / 97 / 97 / 95 | 现代 UI 界面 |
| :---: | :---: |
| [![U校园口语题高分实拍](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E5%8F%A3%E8%AF%AD%E9%A2%98_compressed.png)](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E5%8F%A3%E8%AF%AD%E9%A2%98_compressed.png) | [![U校园AI助手现代UI界面](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E7%8E%B0%E4%BB%A3UI%E7%95%8C%E9%9D%A2_compressed.png)](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E7%8E%B0%E4%BB%A3UI%E7%95%8C%E9%9D%A2_compressed.png) |
| **听力题实拍：听力填空自动作答** | **视频题实拍：视频填空自动完成** |
| [![U校园听力题高分实拍](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E5%90%AC%E5%8A%9B%E9%A2%98_compressed.png)](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E5%90%AC%E5%8A%9B%E9%A2%98_compressed.png) | [![U校园视频题高分实拍](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E8%A7%86%E9%A2%91%E9%A2%98_compressed.png)](https://gitee.com/khihl123/sponsor/raw/master/images/Uschool/%E9%AB%98%E5%88%86%E8%A7%86%E9%A2%91%E9%A2%98_compressed.png) |

## 三步开始

### 1. 安装脚本管理器

安装 **ScriptCat（脚本猫）**、**Tampermonkey** 或 **Violentmonkey**，建议使用现代 Chromium 内核浏览器。

### 2. 安装本脚本

- **直接通过当前网站提供的安装途径安装**：在 [ScriptCat 脚本页](https://scriptcat.org/zh-CN/script-show-page/9740) 点击「安装脚本」。
- GitHub Raw：**[安装 U校园AI助手（GitHub Raw）](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**
- 国内网络打不开 Raw 时，可用镜像（均跟随 `main` 分支最新版）：
  - **[ghproxy 镜像](https://ghproxy.net/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**
  - **[gh-proxy 镜像](https://gh-proxy.com/https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js)**

也可以新建脚本，把 [unipus-ai-assistant.user.js](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/unipus-ai-assistant.user.js) 全文粘贴后保存。

### 3. 填 Key，先演练再提交

1. 登录 U校园 AI 版并打开课程页：`https://ucontent.unipus.cn/*`。
2. 页面右上方出现 **U校园AI助手** 浮窗后，打开「设置」。
3. 填入自己的 DeepSeek API Key，其他选项先保持默认。
4. 第一次建议把提交模式选为 **演练：只填不交**，确认题型识别与作答效果。
5. 点击「开始」。脚本只读取当前可见课程页面，不绕过登录、不代填账号密码。

> **API 费用**：由 DeepSeek 按文本 token、ASR 时长与 TTS 字符数计费，Key 自备。不调用模型时不产生费用。

## 三种提交模式

| 模式 | 行为 | 适合谁 |
|---|---|---|
| `preview` 演练 | 只填写或生成答案，不点最终提交 | 第一次验证题型识别、模型答案与朗读效果 |
| `confirm` 确认（默认） | 填好并回读 → 浮窗显示摘要与确认按钮 → 你确认后提交 | 大多数用户推荐，避免不可逆的首次计分 |
| `auto` 全自动 | 格式与填写校验通过后自动提交 | 熟悉流程、明确接受自动提交结果 |

U校园会提示「本单元仅记录第一次作答的得分」。脚本会跳过已提交/已评分任务，只点击当前真正可见的确认按钮，并在页面或网络状态不明时停下等待人工确认。

## 支持题型

| 题型 | 脚本做什么 | 你需要知道 |
|---|---|---|
| 客观选择 | 单选、多选、判断；自动生成选项并校验题组数与选项范围 | 提交前可确认摘要 |
| 填空 | 文本/短语/选词填空；保留大小写与内部空格并回读；图片题干（事实表/表格）自动识图定位空格 | 图片加载失败会暂停，不提交 |
| 自由文本 | 多文本框、字数上限、题目上下文；按空位生成答案 | 提交前可确认摘要 |
| 讨论 | 生成原创英文回答；图片材料自动识别表格/图表；已有本人评论不重复发布 | 材料缺图会暂停 |
| 词汇 | 自动翻阅词汇卡（可在设置关闭） | — |
| 听力 / 听力填空 / 视频题 | 自动把课程音频转写为文字并缓存复用，再据题面生成答案；听力填空按听到的词/短语作答 | 转写没有人工听写复核，强噪声/歌曲/多说话人可能影响准确度 |
| 口语（逐句 / 多问题 / 整段） | 自动生成口语稿并合成语音，经课程自带录音组件提交评分；支持保底重录；整段含短文朗读、图表陈述、看图说话 | 评分由平台机器评测，会随音色、语速与页面评测波动；未达保底且到重录上限会暂停不提交 |
| 角色扮演 | **不代做、不录音**，检测到未完成会停在「需手动完成」 | 你自己选角、听示范、点蓝色麦克风完成全部轮次，出现真实评分后再点继续 |
| 资料与未知结构 | 视频/阅读/学习目标等无任务型资料安全跳过；遇到未识别的页面结构会暂停并提示 | 不盲点、不提交 |

## 工作原理

![工作流程](https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/assets/readme/workflow.svg)

1. **定位**：从当前页面选中的章节、阶段与任务开始，再按目录顺序向后推进。
2. **识别**：自动判断题型，并选择对应的作答方式。
3. **作答**：文本题直接生成答案；图片题先识图；听力先转写；口语先成稿再合成语音。
4. **回填与提交**：填写后回读校验，再按你的提交模式确认或自动提交；异常时会暂停等待处理。

## 常见问题

**Q1：第一次用，选哪个提交模式？**
先用「演练：只填不交」看一两题；确认无误后切到「确认提交」；熟悉后再考虑全自动。

**Q2：一定要有 DeepSeek API Key 吗？费用怎么算？**
是，文本、识图、听力、口语都需要调用 DeepSeek，Key 自备。费用由 DeepSeek 按其计费规则从你的账户扣除；不调用不产生费用。

**Q3：我的 Key 安全吗？**
Key 只保存在脚本管理器存储里，不会写进网页 `localStorage`，日志与调试导出会脱敏。不要把它发给别人或贴到公开 issue。

**Q4：脚本会不会在我没同意时提交？**
默认提交模式是「确认提交」，需要你在浮窗点确认；只有切到全自动后，才会在格式与填写校验通过后自动提交。页面或网络状态不明时会停下等待人工确认。

**Q5：为什么口语分数忽高忽低，还会重录？**
口语分数由平台机器评测，会随合成音色、语速与页面评测波动。默认保底 80 分、最多重录 5 次（都可改）；达到次数仍低于保底会暂停且不提交。逐句、多问题、整段口语都经课程自带录音组件提交，不是伪造分数。

**Q6：图片题或听力题失败怎么办？**
缺图、图片加载失败、视频音频无法解码或转写出错时，会指出具体任务并暂停，不提交空答案。转写没有人工听写复核，强噪声/歌曲/多说话人可能降低准确度。

**Q7：能挂学习时长、倍速刷视频吗？刷新后要重来吗？**
不包含挂时长与倍速刷视频，也不伪造完成上报。脚本按当前页面状态判断进度，刷新后会从当前页面重新定位，不依赖过期状态。

**Q8：角色扮演为什么不能自动？**
脚本不选角、不点播放、不点录音；检测到未完成的角色扮演题会停下，等你手动完成全部轮次并出现真实评分后，再点继续。

## 设置速查

在浮窗「设置」中可调整：

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 提交模式 | 确认提交 | 演练（只填不交）/ 确认提交 / 全自动 |
| 遍历范围 | 当前单元 | 当前单元 / 从当前位置继续后续单元 |
| 文本模型 | `deepseek-flash` | 文本与结构化生成 |
| 视觉模型 | `deepseek-flash` | 图片/表格识图 |
| 音色 | `stella` | 口语合成主音色；重录备用 `tide` |
| TTS 移除标记 | `//,／／,⁄⁄` | 口语合成前移除的标记字面量，逗号分隔（不是正则） |
| 口语题总开关 | 开启 | 口语题自动化总开关 |
| 口语保底分 | 80 | 数值口语评分保底分 0–100 |
| 单题最多重录次数 | 5 | `0` 表示不限（可能持续消耗 API） |
| 请求间隔 / 题目延迟 | 250 / 800 毫秒 | 模型请求间隔 / 题目间延迟基准 |
| 界面主题 | 跟随系统 | 跟随系统 / 深色 / 浅色 |
| DeepSeek API 根地址 | `https://api.deepseek.com` | API 根地址 |

## 使用前请知悉

- **首次提交不可逆**：课程只记录第一次作答的得分。建议先 `preview`，再 `confirm`；`auto` 只用于明确接受自动提交的用户。
- **格式校验 ≠ 平台判分**：答案数量、选项范围、字数上限与填写结果的校验只保证格式与回填正确，不能保证模型语义一定答对；最终以平台判分为准。
- **口语与音频**：合成语音需要页面音频环境就绪；浏览器限制自动播放时，请保持课程标签页激活后再开始。自动评分有波动，不保证每句都达到某个分数。
- **角色扮演题必须手动完成**：脚本不会选角、点播放、点录音或把「听完示范」当成完成。
- **不包含**：挂学习时长、倍速刷视频、伪造语音评分、强制绕过教师/课程规则、自动生成/上传 Project 最终作品。
- **非官方项目**：与 U校园 / 外研在线官方无关。请只在允许的课程与账号环境中使用，并遵守学校与课程要求。

## 更新日志与许可

- 版本更新记录见 [CHANGELOG.md](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/CHANGELOG.md)。
- 本项目采用 [MIT License](https://github.com/Khihl-lucky/U-Campus-AI-Assistant/blob/main/LICENSE)，仅用于学习与研究（脚本调试、前端自动化研究、页面行为分析）。使用者应遵守目标平台与所在学校/课程的规定，因不当使用产生的后果由使用者自行承担，作者不对此负责。
