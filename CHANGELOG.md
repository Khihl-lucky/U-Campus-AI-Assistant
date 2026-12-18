# 更新日志

## [0.1.34] - 2026-12-19

- 新增 Filament Liquid Glass 风材质升级：极光环境层 + 深玻璃主体 + 镜面/光谱边缘高光；浅色更通透、深色为烟熏玻璃 + 冷蓝发光边。
- 标题栏 Logo 与关于弹窗品牌 Logo 更换为新的白鹅头像（内嵌 Base64，离线可用）。
- 合并开始/停止为同一个按钮：空闲时蓝色渐变“开始”，运行中浅红玻璃“停止”；暂停按钮改为 U校园 同款琥珀 soft 样式。
- 删除“跳过当前”按钮及其 SkipError/skipRequested/requestSkip 相关逻辑。
- 新增右下角拖拽调整窗口大小（最小 300×340、最大视口内、持久化、双击恢复默认）并将作者信息固定在窗口底角。
- 收起/展开改用 FLIP + Web Animations API，仅动画 transform/opacity；新增日志面板平滑折叠动画。
- 修复多处无效 font 简写，统一按钮与输入框字体声明；顶部状态 chips、按钮/设置/日志字体尺寸与 U校园 原始设计对齐。

本项目更新日志只记录脚本功能、答题流程、页面交互、稳定性与工程测试相关的技术变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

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
