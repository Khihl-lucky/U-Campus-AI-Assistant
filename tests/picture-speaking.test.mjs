import test from 'node:test';
import assert from 'node:assert/strict';
import { createScriptEnv } from './dom-harness.mjs';

const mainOf = env => env.doc.querySelector('main') || env.doc.body;
const quiet = (env, overrides = {}) => {
  const app = new env.I.Runner();
  app.log = async () => {}; app.checkpoint = async () => {};
  Object.assign(app, overrides);
  return app;
};
const dirPic = 'In this task, you are to talk about the picture displayed on the screen. You will have 45 seconds to prepare and one minute to talk about it. Now here is the picture.';
const pictureHtml = `<html><body><main><div class="abs-direction">${dirPic}</div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><div class="p-oral-personal-state-content"><div class="p-oral-personal-state-sentence"><div class="component-htmlview"><div class="html_image_list" data-handle="thumbnail/750"><img src="https://ucontent.cdn.unipus.cn/edx/resource/image/picture.jpeg#w=640&amp;h=415" width="640" height="415"></div></div></div></div><div class="p-oral-personal-state-button"><div class="button-start"><span>start</span></div></div></div></div></main></body></html>`;

test('picture description is oralTimed/picture (not chart, not passage): real Directions wording', () => {
  const env = createScriptEnv({ html: pictureHtml });
  const main = mainOf(env);
  assert.equal(env.I.detectKind(main), 'oralTimed');
  const plan = quiet(env).timedSpeechPlan(main);
  assert.equal(plan.chart, false); assert.equal(plan.picture, true);
  assert.equal(plan.prepareSec, 45); assert.equal(plan.speakSec, 60);
});

test('prepareTimedSpeech picture: reads image with pictureDescribe, writes pictureSpeech from visible facts only', async () => {
  const env = createScriptEnv({ html: pictureHtml });
  const main = mainOf(env);
  let visionPrompt = '', speechPrompt = '', ttsCalls = 0;
  const app = quiet(env, {
    imageDataUrls: async () => ['data:image/png;base64,AA=='],
    client: { vision: async prompt => { visionPrompt = prompt; return JSON.stringify({ scene: 'A busy street', people: ['a man holding a map'], objects: ['bus'], actions: ['asking for directions'], relations: [], visibleText: [] }); } },
    ui: { thinking: () => {} },
    askJson: async prompt => { speechPrompt = prompt; return { script: 'This picture shows a busy street. A man is holding a map and asking for directions near a bus.' }; },
    ttsForScript: async () => { ttsCalls++; return { duration: 30, voice: 'stella' }; },
  });
  const res = await app.prepareTimedSpeech(main);
  assert.equal(res.picture, true); assert.equal(res.chart, false);
  assert.equal(ttsCalls, 1);
  assert.match(visionPrompt, /只提取图片中实际可见的事实/);
  assert.match(visionPrompt, /不推断姓名、性格、动机或图中看不到的情节/);
  assert.match(speechPrompt, /A busy street/);
  assert.match(speechPrompt, /绝不编造图中没有的人物、事件、对白、数据或情节/);
});

test('prepareTimedSpeech picture fails closed before model/TTS when image cannot be obtained', async () => {
  const env = createScriptEnv({ html: pictureHtml });
  let vision = 0, ask = 0, tts = 0;
  const app = quiet(env, {
    imageDataUrls: async () => [],
    client: { vision: async () => { vision++; return '{}'; } },
    ui: { thinking: () => {} },
    askJson: async () => { ask++; return { script: 'x'.repeat(80) }; },
    ttsForScript: async () => { tts++; return { duration: 10 }; },
  });
  await assert.rejects(() => app.prepareTimedSpeech(mainOf(env)), err => err.name === 'ManualError' && /没有取得可用图片/.test(err.message));
  assert.deepEqual({ vision, ask, tts }, { vision: 0, ask: 0, tts: 0 });
});

test('fresh picture oralTimed: prepare->arm->click->wait recorder->done accepted->submit', async () => {
  const env = createScriptEnv({ html: pictureHtml });
  const main = mainOf(env);
  const order = []; let clicked = false;
  main.querySelector('.button-start').addEventListener('click', () => { order.push('click'); clicked = true; });
  const app = quiet(env, {
    prepareTimedSpeech: async () => { order.push('prepare'); return { synth: { duration: 12 }, script: 'Picture talk', chart: false, picture: true }; },
    waitTimedRecorderStage: async () => { order.push('wait-recorder'); return true; },
    oralResult: () => clicked ? 'done' : '',
    submitTask: async () => { order.push('submit'); return { status: 'submitted', score: null }; },
    injector: { arm: () => order.push('arm'), disarm: () => order.push('disarm') },
  });
  const res = await app.handleOralTimed({ title: 'Picture talk', key: 'k' }, main);
  assert.equal(res.status, 'submitted');
  assert.equal(res.oral.items[0].score, 'done');
  assert.deepEqual(order, ['prepare', 'arm', 'click', 'wait-recorder', 'disarm', 'submit']);
});

test('submitted picture with tip-time receipt skips whole task even if start/done still present', async () => {
  const html = pictureHtml.replace('</main>', '<div class="course-page-tip-time">提交时间：12-18 07:13:14</div></main>');
  const env = createScriptEnv({ html });
  let handled = 0;
  const app = quiet(env, { handleOralTimed: async () => { handled++; return { status: 'submitted' }; } });
  const st = env.I.detectPageStatus(mainOf(env));
  assert.equal(st.status, 'submitted_unscored'); assert.equal(st.score, null);
  await app.processTask({ unitIndex: 0, menuOffset: 0, menuTitle: 'M', stage: 'S', taskIndex: 0, taskTitle: 'T' });
  assert.equal(handled, 0);
});
