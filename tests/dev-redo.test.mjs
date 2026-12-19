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
const choice = `<div class="question-common-abs-choice"><div class="ques-title">Q</div><div class="option"><span class="caption">A</span><span class="content">x</span></div></div>`;
const meta = { unitIndex: 0, menuOffset: 0, menuTitle: 'M', stage: 'S', taskIndex: 0, taskTitle: 'T' };

test('devRedoSubmitted default false: visible receipt still skips task', async () => {
  const env = createScriptEnv({ html: `<html><body><main>${choice}<div class="course-page-tip-time">提交时间：12-17 17:27:17</div><div class="course-page-tip-score">提交平均分：92</div></main></body></html>` });
  assert.equal(env.I.DEFAULT_SETTINGS.devRedoSubmitted, false);
  let calls = 0;
  const app = quiet(env, { handleChoice: async () => { calls++; return { status: 'submitted' }; } });
  await app.processTask(meta);
  assert.equal(calls, 0);
});

test('devRedoSubmitted true: issued submitted choice task is processed again, GM state untouched', async () => {
  const env = createScriptEnv({ html: `<html><body><main>${choice}<div class="course-page-tip-time">提交时间：12-17 17:27:17</div><div class="course-page-tip-score">提交平均分：92</div></main></body></html>` });
  env.I.Store.patchSettings({ devRedoSubmitted: true });
  let calls = 0;
  const app = quiet(env, { handleChoice: async () => { calls++; return { status: 'previewed', preview: 'debug redo' }; } });
  await app.processTask(meta);
  assert.equal(calls, 1);
  assert.deepEqual(Array.from(Object.keys(env.I.Store.getState().tasks)), []);
});

test('devRedoSubmitted true does not bypass visible pending confirmation', async () => {
  const html = `<html><body><main>${choice}<div class="course-page-tip-time">提交时间：12-17 17:27:17</div></main><div class="ant-modal-wrap" style="width:1699px;height:781px"><div class="ant-modal system-info-cloud-modal" style="width:480px;height:191px"></div><button class="ant-btn ant-btn-primary system-info-cloud-ok-button" style="width:96px;height:32px">确 定</button></div></body></html>`;
  const env = createScriptEnv({ html });
  env.I.Store.patchSettings({ devRedoSubmitted: true });
  let calls = 0;
  const app = quiet(env, { handleChoice: async () => { calls++; return { status: 'submitted' }; } });
  await assert.rejects(() => app.processTask(meta), err => err.name === 'ManualError');
  assert.equal(calls, 0);
});

test('devRedoSubmitted true: oralTimed handler no longer short-circuits on its own old receipt check', async () => {
  const dir30 = 'In this task, you are to describe the graph on the E-commerce volume in China. You will have 45 seconds to prepare and one minute to present.';
  const html = `<html><body><main><div class="abs-direction">${dir30}</div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><span class="score_layout">done</span></div></div><div class="course-page-tip-time">提交时间：12-17 05:45:31</div></main></body></html>`;
  const env = createScriptEnv({ html });
  env.I.Store.patchSettings({ devRedoSubmitted: true });
  let submit = 0;
  const app = quiet(env, { submitTask: async () => { submit++; return { status: 'submitted' }; } });
  const res = await app.handleOralTimed({ title: 'T', key: 'k' }, mainOf(env));
  assert.equal(res.status, 'submitted');
  assert.equal(submit, 1);
});

test('submitTask with old receipt does not accept it as new success; waits for changed time/score', async () => {
  const html = `<html><body><main>${choice}<div class="question-common-course-page question-common-course-page--with-tip"><div class="course-page-tip"><span class="course-page-tip-time">提交时间：12-17 17:27:17</span><span class="course-page-tip-score">提交平均分：92</span></div><div class="course-page-buttons"><a class="btn">提 交</a></div></div></main></body></html>`;
  const env = createScriptEnv({ html });
  env.I.Store.patchSettings({ submitMode: 'auto', devRedoSubmitted: true });
  const app = quiet(env);
  app.acceptSubmitConfirmation = async () => false;
  const submitBtn = env.doc.querySelector('.question-common-course-page a.btn');
  submitBtn.addEventListener('click', () => { setTimeout(() => { env.doc.querySelector('.course-page-tip-time').textContent = '提交时间：12-19 16:20:00'; }, 300); });
  const res = await app.submitTask(meta, 'debug redo preview');
  assert.equal(res.status, 'graded');
  assert.equal(res.receipt.timeText, '提交时间：12-19 16:20:00');
  assert.equal(res.receipt.score, 92);
});

test('settings expose developer checkbox default off and persistence baseline present', () => {
  const env = createScriptEnv();
  assert.equal(env.I.DEFAULT_SETTINGS.devRedoSubmitted, false);
  assert.match(env.source, /id="cfgDevRedoSubmitted"/);
  assert.match(env.source, /s\.devRedoSubmitted = this\.\$\('#cfgDevRedoSubmitted'\)\.checked/);
  assert.match(env.source, /devRedoSubmitted: false/);
});
