import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.resolve(here, '../unipus-ai-assistant.user.js'), 'utf8');
const gmStore = new Map();
const sandbox = {
  console, TextEncoder, TextDecoder, URL, setTimeout, clearTimeout, setInterval, clearInterval,
  GM_info: { script: { version: '0.1.36' } },
  GM_getValue: (k, d) => gmStore.has(k) ? gmStore.get(k) : d,
  GM_setValue: (k, v) => { gmStore.set(k, String(v)); },
  GM_xmlhttpRequest: () => ({ abort() {} })
};
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: 'unipus-ai-assistant.user.js' });
const I = sandbox.__UNIPUS_AI_INTERNALS__;
const plain = x => JSON.parse(JSON.stringify(x));

test('脚本可在无 DOM 环境完成求值并暴露纯函数', () => {
  assert.equal(I.VERSION, '0.1.36');
  assert.equal(typeof I.validateChoiceAnswers, 'function');
});

test('UI 结构契约：关键节点 ID 与设置入口完整保留', () => {
  const hasId = id => source.includes(`id="${id}"`) || source.includes(`id = '${id}'`) || source.includes(`id='${id}'`);
  const ids = ['box', 'themeBtn', 'minBtn', 'ver', 'badge', 'updateSlot', 'keyChip', 'keyState', 'modelChip', 'modelState', 'runChip', 'runState',
      'startBtn', 'startLabel', 'pauseBtn', 'pauseLabel', 'settingsBtn', 'settingsLabel', 'logBtn', 'aboutBtn', 'settings',
    'cfgApiKey', 'cfgBaseUrl', 'cfgTextModel', 'cfgVisionModel', 'cfgVoice', 'cfgEnableOral', 'cfgOralMinScore', 'cfgOralMaxAttempts',
    'cfgScope', 'cfgSubmitMode', 'cfgEnableDiscussion', 'cfgStudyVocabulary', 'cfgRequestInterval', 'cfgQuestionDelay', 'cfgDebug',
    'exportDebugBtn', 'clearDebugBtn', 'thinking', 'thinkingText', 'log', 'footerQr', 'uaiAuthor',
    'promoOverlay', 'promoPage1', 'promoPage2', 'promoPage3', 'promoTrack', 'promoStep', 'promoQr2', 'promoQr2Img', 'promoNextBtn', 'promoPrevBtn', 'promoCloseBtn',
    'sponsorList', 'sponsorQr'];
  for (const id of ids) assert.ok(hasId(id), '缺少关键 UI 节点 #' + id);
  assert.ok(!hasId('dot'), '头部绿点 #dot 应已移除');
  assert.ok(!source.includes('uai-dot'), '头部绿点样式应已清理');
  assert.match(source, /setSettingsOpen\(open\)\s*\{/);
  assert.match(source, /setLogVisible\(visible\)\s*\{/);
  assert.match(source, /#log \.cyan\{/);
  assert.match(source, /#log \.pink\{/);
  assert.match(source, /#log \.lime\{/);
  assert.match(source, /data-uai-theme="dark"/);
  assert.match(source, /toggleTheme\(\)\s*\{/);
  assert.match(source, /maybeShowDailyPromo\(\)/);
  assert.match(source, /showPromoWizard\(\)/);
  assert.match(source, /_closePromo\(\)/);
  assert.match(source, /promoSeenDate/);
  assert.match(source, /id="promoCloseBtn"[^>]*hidden/);
  // v0.1.17：关于按钮与每日弹窗统一为同一个三页弹窗；旧 About 对话框与样式已移除，第一页作者高亮。
  assert.match(source, /return this\.showPromoWizard\(\);/);
  assert.ok(!source.includes('class="about"'), '旧 About 对话框标记应已移除');
  assert.ok(!source.includes('.about{'), '旧 About 对话框样式应已清理');
  assert.match(source, /promo-author-name/);
  assert.match(source, /\.promo-dialog\{[^}]*isolation:isolate/);
  assert.match(source, /\.promo-page\{[^}]*scrollbar-width:none/);
  assert.match(source, /@connect\s+gitee\.com/);
  assert.match(source, /@connect\s+raw\.giteeusercontent\.com/);
});

test('Runner 可构造、默认确认提交且日志脱敏', () => {
  const app = new I.Runner();
  assert.equal(app.status, 'idle');
  assert.equal(I.DEFAULT_SETTINGS.submitMode, 'confirm');
  assert.equal(I.DEFAULT_SETTINGS.oralMinScore, 80);
  assert.equal(I.DEFAULT_SETTINGS.oralMaxAttempts, 5);
  assert.equal(I.DEFAULT_SETTINGS.theme, 'auto');
  assert.equal(I.DEFAULT_SETTINGS.promoSeenDate, '');
  I.Store.setApiKey('sk-1234567890abcdef');
  assert.ok(!I.Utils.redact('Bearer sk-1234567890abcdef failed').includes('1234567890'));
  assert.match(I.Prompts.fill(2, 'question', 'on the Internet', true), /Internet/);
  const shortPrompt = I.Prompts.shortAnswer(4, 'Listen and note the four questions.', 'Interview transcript', true, [{ index: 1, maxChars: 1000 }]);
  assert.match(shortPrompt, /answers/);
  assert.match(shortPrompt, /Interviews are data|听力原文|文本框/);
  const visualDiscuss = I.Prompts.discussion('Look at the table.', 5000, true);
  assert.match(visualDiscuss, /图片材料/);
  assert.match(visualDiscuss, /不要臆造/);
  I.Store.setApiKey('');
});

test('语义版本比较与 @version 解析', () => {
  assert.equal(I.compareVersions('0.2.0', '0.1.9'), 1);
  assert.equal(I.compareVersions('v1.0', '1.0.0'), 0);
  assert.equal(I.compareVersions('1.10.0', '1.9.9'), 1);
  assert.equal(I.parseVersionFromText('// ==UserScript==\n// @version 2.3.4\n'), '2.3.4');
  assert.equal(I.parseVersionFromText('nothing'), '');
});

test('多端点择优：取最高版本并把安装地址绑定到同一版本', () => {
  const r = I.pickBestUpdate([
    { name: 'ghproxy', ver: '0.2.0', url: 'proxy-old', installable: true },
    { name: 'raw', ver: '0.3.0', url: 'raw-new', installable: true },
    { name: 'GitHub API', ver: '0.4.0', url: 'api', installable: false }
  ]);
  assert.equal(r.ver, '0.4.0');
  assert.equal(r.installUrl, '');
  const r2 = I.pickBestUpdate([
    { name: 'raw', ver: '0.3.0', url: 'raw', installable: true },
    { name: 'gh-proxy', ver: '0.3.0', url: 'proxy', installable: true }
  ]);
  assert.equal(r2.ver, '0.3.0');
  assert.equal(r2.installUrl, 'raw');
});

test('模型 JSON 支持纯 JSON、代码围栏和前后说明', () => {
  assert.deepEqual(plain(I.parseModelJson('{"answers":["a"]}')), { answers: ['a'] });
  assert.deepEqual(plain(I.parseModelJson('```json\n{"ok":true}\n```')), { ok: true });
  assert.deepEqual(plain(I.parseModelJson('结果如下：{"script":"hello"} 完毕')), { script: 'hello' });
  assert.throws(() => I.parseModelJson('not json'));
});

test('选择题答案校验：题组数、单选/多选、字母范围', () => {
  const groups = [{ multiple: false, options: [{}, {}, {}] }, { multiple: true, options: [{}, {}, {}, {}, {}] }];
  assert.deepEqual(plain(I.validateChoiceAnswers(groups, { answers: [{ selected: ['a'] }, { selected: ['e', 'c'] }] })), { ok: true, answers: [['A'], ['C', 'E']] });
  assert.equal(I.validateChoiceAnswers(groups, { answers: [{ selected: ['A', 'B'] }, { selected: ['C'] }] }).ok, false);
  assert.equal(I.validateChoiceAnswers(groups, { answers: [{ selected: ['D'] }, { selected: ['C'] }] }).ok, false);
  assert.equal(I.validateChoiceAnswers(groups, { answers: [{ selected: ['A'] }] }).ok, false);
});

test('填空答案校验：数量一致、非空、保留原文大小写与内部空格', () => {
  const ok = I.validateFillAnswers(2, { answers: ['on the Internet', '  Working-from-home  '] });
  assert.deepEqual(plain(ok), { ok: true, answers: ['on the Internet', 'Working-from-home'] });
  assert.equal(I.validateFillAnswers(2, { answers: ['only-one'] }).ok, false);
  assert.equal(I.validateFillAnswers(1, { answers: ['   '] }).ok, false);
});

test('图片题干填空：视觉读图提示词与 handleFill 分支契约', () => {
  const prompt = I.Prompts.fillImage(10, 'Directions: Listen to the lecture again and complete the fact sheet with the words and phrases you hear.', 'With regard to time, there are two different types of culture: monochronic and polychronic.', true);
  assert.match(prompt, /图片呈现题面/);
  assert.match(prompt, /编号 1\) 到 10\)/);
  assert.match(prompt, /精确等于 10/);
  assert.match(prompt, /第 i 项对应图中编号 i 的空格/);
  assert.match(prompt, /不要按关键词在录音里出现的顺序排列/);
  assert.match(prompt, /只填这个空缺少的单词或短语/);
  assert.match(prompt, /大小写规则/);
  assert.match(prompt, /"answers"/);
  assert.match(prompt, /With regard to time/);
  // 有材料图时 handleFill 必须走 Vision（读图定位空格）；图片下载失败时停止，不提交猜测答案；纯文本题仍走文本模型。
  const m = source.match(/async handleFill\(meta, main\) \{([\s\S]*?)\n    async handleShortAnswer/);
  assert.ok(m, '应能定位 handleFill');
  const body = m[1];
  assert.match(body, /const questionImages = collectImageUrls\(main\)/);
  assert.match(body, /if \(questionImages\.length\)/);
  assert.match(body, /this\.imageDataUrls\(main\)/);
  assert.match(body, /Prompts\.fillImage\(inputs\.length, pageText, transcript, !!transcript\)/);
  assert.match(body, /this\.askVisionJson\(/);
  assert.match(body, /不会提交猜测的答案/);
  assert.match(body, /else \{\s*checked = await this\.askJson\(Prompts\.fill\(/);
});

test('从当前选中页面解析起始位置：Unit2 / Listening1 / While you listen / Task2', () => {
  const titles = ['Learning objectives','Get on board','Listening 1','Listening 2','Language in focus','Listening 1','Viewing','Listening 2 – Voice of China','Project','Further practice'];
  const groups = [0,1,2].map(g => ({ name: 'Unit ' + (g+1), items: titles.map((title,i) => ({ flat: g*10+i, title })) }));
  // 实测当前高亮目录是全局第13个节点(flat=12)，对应 Unit2 的第3个一级任务 Listening 1
  const pos = I.resolveStartPosition(groups, 12, 1, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(pos)), { groupIndex:1, menuOffset:2, stageIndex:1, taskIndex:1, flat:12 });
  // 当前单元的第一个节点也应从 offset0 开始，不能误用 DOM 顺序直接当偏移
  assert.equal(I.resolveStartPosition(groups, 10, 0, 0).groupIndex, 1);
  assert.equal(I.resolveStartPosition(groups, 10, 0, 0).menuOffset, 0);
  // 找不到活动目录时安全回退到整门课第1个单元第1个任务
  assert.equal(I.resolveStartPosition(groups, -1, 0, 0).groupIndex, 0);
  assert.equal(I.resolveStartPosition(groups, -1, 0, 0).menuOffset, 0);
});

test('提交确认框兼容：旧 #mark-btn-ok 仅可见时点击，并支持 Ant Design 可见确定按钮', () => {
  assert.match(source, /function findSubmitConfirmButton\(\)/);
  assert.match(source, /isVisibleElement\(el\)/);
  assert.match(source, /getBoundingClientRect\(\)/);
  assert.match(source, /\.ant-modal-root button, \.ant-modal-wrap button, \.ant-modal-confirm button/);
  assert.match(source, /button\.ant-btn-primary, button\.system-info-cloud-ok-button/);
  assert.match(source, /const okTexts = \/\^\(确定\|确认\|确认提交\|确定提交\|继续提交\)\$\//);
  assert.ok(source.includes("buttonText(btn) === want") || source.includes("const okTexts"));
  assert.match(source, /await this\.acceptSubmitConfirmation\(3200\)/);
  // 旧实现只 querySelector 第一个 #mark-btn-ok，页面隐藏模板 rect=0 时永远不会点到 Ant Modal 的真实确定键。
  assert.ok(!source.includes("ROOT.querySelector('#mark-btn-ok')"));
});

test('WAV 编码：RIFF 头、16k 单声道 PCM16 与数据长度', () => {
  const samples = new Float32Array(16000);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.sin(2 * Math.PI * 440 * i / 16000) * 0.5;
  const bytes = I.encodeWav16(samples, 16000);
  assert.equal(bytes.length, 44 + 16000 * 2);
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...bytes.slice(8, 12)), 'WAVE');
  assert.deepEqual(plain(I.wavInfo(bytes)), { sampleRate: 16000, channels: 1, bits: 16, dataBytes: 32000 });
});

test('重采样为单声道 16k 并按时长切片', () => {
  const len = 48000;
  const data = new Float32Array(len); data.fill(0.25);
  const fake = { numberOfChannels: 1, length: len, sampleRate: 48000, getChannelData: () => data };
  const out = I.audioBufferToMono16k(fake);
  assert.equal(out.length, 16000);
  assert.ok(Math.abs(out[100] - 0.25) < 1e-6);
  const chunks = I.wavChunksFromBuffer(fake, 0.5);
  assert.equal(chunks.length, 2);
  assert.equal(I.wavInfo(chunks[0]).dataBytes, 16000);
  assert.equal(I.wavInfo(chunks[1]).dataBytes, 16000);
});

test('每日弹窗日期门控：本地日期键、首次/同日/跨日', () => {
  const d1 = new Date(2026, 11, 18, 23, 59, 0);
  const d2 = new Date(2026, 11, 19, 0, 0, 1);
  assert.equal(I.localDateKey(d1), '2026-12-18');
  assert.equal(I.localDateKey(new Date(2026, 0, 5, 8, 0, 0)), '2026-01-05');
  assert.equal(I.shouldShowDailyPromo('', d1), true);
  assert.equal(I.shouldShowDailyPromo('2026-12-18', d1), false);
  assert.equal(I.shouldShowDailyPromo('2026-12-18', d2), true);
  assert.equal(I.shouldShowDailyPromo('2026-12-17', d1), true);
});

test('赞助名单解析：v1 格式、过滤隐藏/非法项、截断与金额格式化', () => {
  const json = '\uFEFF' + JSON.stringify({
    version: 1, title: ' 感谢支持 ', currency: 'usd',
    sponsors: [
      { name: ' 张三 ', amount: 50, message: ' 加油 ', date: '2026-12-18' },
      { name: '匿名', amount: null, message: '' },
      { name: '隐藏者', amount: 999, hidden: true },
      { name: '', amount: 10 },
      'bad', null,
      { name: '数字金额', amount: '12.5', date: 'bad-date' },
      { name: '负数', amount: -5 },
      { name: 'X'.repeat(80), message: 'Y'.repeat(300) }
    ]
  });
  const r = I.parseSponsorList(json);
  assert.equal(r.version, 1);
  assert.equal(r.title, '感谢支持');
  assert.equal(r.currency, 'USD');
  assert.equal(r.total, 5);
  assert.equal(r.display.length, 5);
  assert.deepEqual(plain(r.display[0]), { name: '张三', amount: 50, message: '加油', date: '2026-12-18' });
  assert.equal(r.display[1].amount, null);
  assert.equal(r.display[2].name, '数字金额'); assert.equal(r.display[2].amount, 12.5); assert.equal(r.display[2].date, '');
  assert.equal(r.display[3].amount, null);
  assert.equal(r.display[4].name.length, 40);
  assert.equal(r.display[4].message.length, 120);
  // 顶层数组兼容
  const legacy = I.parseSponsorList([{ name: '李四', amount: 100 }]);
  assert.equal(legacy.total, 1); assert.equal(legacy.display[0].name, '李四'); assert.equal(legacy.currency, 'CNY');
  // 展示上限 60
  const many = I.parseSponsorList({ sponsors: Array.from({ length: 65 }, (_, i) => ({ name: 'S' + i })) });
  assert.equal(many.total, 65); assert.equal(many.display.length, 60);
  assert.throws(() => I.parseSponsorList({ version: 2, sponsors: [] }));
  assert.throws(() => I.parseSponsorList({ version: 1 }));
  assert.throws(() => I.parseSponsorList(''));
  // 金额显示
  assert.equal(I.formatSponsorAmount(50, 'CNY'), '¥50');
  assert.equal(I.formatSponsorAmount(12.5, 'USD'), '$12.5');
  assert.equal(I.formatSponsorAmount(100, 'EUR'), '€100');
  assert.equal(I.formatSponsorAmount(1000, 'JPY'), 'JPY 1000');
  assert.equal(I.formatSponsorAmount(0, 'CNY'), '');
  assert.equal(I.formatSponsorAmount(null, 'CNY'), '');
  assert.equal(I.formatSponsorAmount(-3, 'CNY'), '');
});

test('赞助直链：Gitee 优先 + GitHub 回退，raw 地址与占位回退', () => {
  assert.equal(I.SPONSOR.owner, 'Khihl-lucky');
  assert.equal(I.SPONSOR.repo, 'U-Campus-AI-Assistant');
  assert.equal(I.SPONSOR.branch, 'main');
  assert.equal(I.SPONSOR.qrPath, 'sponsor/qr.jpg');
  assert.equal(I.SPONSOR.listPath, 'sponsor/sponsors.json');
  assert.equal(I.SPONSOR.gitee.owner, 'khihl123');
  assert.equal(I.SPONSOR.gitee.repo, 'sponsor');
  assert.equal(I.SPONSOR.gitee.branch, 'master');
  assert.equal(I.SPONSOR.gitee.qrPath, 'qr.jpg');
  assert.equal(I.SPONSOR.gitee.listPath, 'sponsors.json');
  assert.equal(I.sponsorUrl(I.SPONSOR.qrPath), 'https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/sponsor/qr.jpg');
  assert.equal(I.sponsorUrl(I.SPONSOR.listPath), 'https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/sponsor/sponsors.json');
  assert.equal(I.giteeSponsorUrl(I.SPONSOR.gitee.listPath), 'https://gitee.com/khihl123/sponsor/raw/master/sponsors.json');
  assert.equal(I.giteeSponsorUrl(I.SPONSOR.gitee.qrPath), 'https://gitee.com/khihl123/sponsor/raw/master/qr.jpg');
  const srcs = I.sponsorSources();
  assert.equal(srcs.length, 2);
  assert.equal(srcs[0].name, 'Gitee'); assert.match(srcs[0].listUrl, /^https:\/\/gitee\.com\/khihl123\/sponsor\/raw\/master\/sponsors\.json$/);
  assert.match(srcs[0].qrUrl, /^https:\/\/gitee\.com\/khihl123\/sponsor\/raw\/master\/qr\.jpg$/);
  assert.equal(srcs[1].name, 'GitHub'); assert.match(srcs[1].listUrl, /^https:\/\/raw\.githubusercontent\.com\/Khihl-lucky\/U-Campus-AI-Assistant\/main\/sponsor\/sponsors\.json$/);
  const prev = { owner: I.SPONSOR.owner, repo: I.SPONSOR.repo, branch: I.SPONSOR.branch };
  I.SPONSOR.owner = '[GITHUB_OWNER]';
  assert.equal(I.sponsorUrl('sponsor/qr.jpg'), '');
  Object.assign(I.SPONSOR, prev);
  const prevGitee = I.SPONSOR.gitee; I.SPONSOR.gitee = { owner: '[GITHUB_OWNER]', repo: '[REPO]', branch: 'master', qrPath: 'x.jpg', listPath: 'x.json' };
  assert.equal(I.giteeSponsorUrl('sponsor.json'), '');
  I.SPONSOR.gitee = prevGitee;
  assert.match(source, /raw\.githubusercontent\.com/);
});

test('更新源配置：用户脚本元数据与 Updater 均指向公开仓库 main', () => {
  const raw = 'https://raw.githubusercontent.com/Khihl-lucky/U-Campus-AI-Assistant/main/unipus-ai-assistant.user.js';
  assert.ok(source.includes('// @downloadURL  ' + raw));
  assert.ok(source.includes('// @updateURL    ' + raw));
  assert.ok(source.includes("const UPDATE_REPO = { owner: 'Khihl-lucky', repo: 'U-Campus-AI-Assistant', branch: 'main', path: 'unipus-ai-assistant.user.js' };"));
  assert.ok(!source.includes("owner: '[GITHUB_OWNER]', repo: '[REPO]', branch: 'main'"));
  const u = new I.Updater({}, {});
  assert.equal(u.raw, raw);
  assert.deepEqual(Array.from(u.endpoints, e => e.name), ['ghproxy', 'gh-proxy', 'raw', 'GitHub API']);
  assert.equal(u.endpoints.find(e => e.name === 'raw').url.split('?')[0], raw);
  assert.equal(u.endpoints.find(e => e.name === 'GitHub API').url.split('?')[0], 'https://api.github.com/repos/Khihl-lucky/U-Campus-AI-Assistant/contents/unipus-ai-assistant.user.js');
});
