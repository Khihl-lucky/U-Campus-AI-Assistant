import test from 'node:test';
import assert from 'node:assert/strict';
import { createScriptEnv, snapshotEnv } from './dom-harness.mjs';

const mainOf = env => env.doc.querySelector('main') || env.doc.body;
const quiet = (env, overrides = {}) => {
  const app = new env.I.Runner();
  app.log = async () => {}; app.checkpoint = async () => {};
  Object.assign(app, overrides);
  return app;
};
const freshChoice = `<div class="question-common-abs-choice"><div class="ques-title">Q</div><div class="option"><span class="caption">A</span><span class="content">answer</span></div></div>`;

test('page status: visible receipt time + numeric score => graded; time only => submitted_unscored', () => {
  const graded = createScriptEnv({ html: `<html><body><main>${freshChoice}<div class="course-page-tip-time">提交时间：12-18 06:54:28</div><div class="course-page-tip-score">提交平均分：100</div></main></body></html>` });
  let st = graded.I.detectPageStatus(mainOf(graded));
  assert.equal(st.status, 'graded'); assert.equal(st.score, 100);
  const unscored = createScriptEnv({ html: `<html><body><main>${freshChoice}<div class="course-page-tip-time">提交时间：12-18 07:13:14</div></main></body></html>` });
  st = unscored.I.detectPageStatus(mainOf(unscored));
  assert.equal(st.status, 'submitted_unscored'); assert.equal(st.score, null);
  const decimal = createScriptEnv({ html: `<html><body><main><div class="course-page-tip-time">提交时间：12-17 17:27:17</div><div class="course-page-tip-score">提交平均分：92.1</div></main></body></html>` });
  st = decimal.I.detectPageStatus(mainOf(decimal));
  assert.equal(st.status, 'graded'); assert.equal(st.score, 92.1);
});

test('page status: receipt has priority over underlying fresh controls and record buttons', () => {
  const env = createScriptEnv({ html: `<html><body><main><div class="oral-study-sentence"><span class="score_layout">0</span><span class="button-record"></span></div><div class="course-page-tip-time">提交时间：12-17 17:27:17</div></main></body></html>` });
  const st = env.I.detectPageStatus(mainOf(env));
  assert.equal(st.status, 'submitted_unscored');
});

test('page status: hidden tip/legacy mark template is ignored; visible Ant modal => pending_confirm', () => {
  const hidden = createScriptEnv({ html: `<html><body><main>${freshChoice}<div class="course-page-tip-time" style="display:none">提交时间：12-18 06:54:28</div><span id="mark-btn-ok" style="width:0;height:0">确定</span></main></body></html>` });
  assert.equal(hidden.I.detectPageStatus(mainOf(hidden)).status, 'fresh_question');
  const modal = `<div class="ant-modal-wrap" style="width:1699px;height:781px"><div class="ant-modal ant-modal-confirm system-info-cloud-modal" style="width:480px;height:191px"><div class="ant-modal-confirm-content">本单元仅记录第一次作答的得分，确定提交吗？</div></div><button class="ant-btn ant-btn-default system-info-cloud-cancel-button" style="width:96px;height:32px">取 消</button><button class="ant-btn ant-btn-primary system-info-cloud-ok-button" style="width:96px;height:32px">确 定</button></div>`;
  const pending = createScriptEnv({ html: `<html><body><main>${freshChoice}</main>${modal}<span id="mark-btn-ok" style="width:0;height:0">确定</span></body></html>` });
  assert.equal(pending.I.detectPageStatus(mainOf(pending)).status, 'pending_confirm');
});

test('page status: discussion only counts OWN comment (.mine + delete), not other users comments', () => {
  const other = `<div class="discussion-cloud-recordList-item"><div class="user-name">Other</div><div class="content">another post</div></div>`;
  const own = `<div class="discussion-cloud-recordList-item"><div class="user-name">Me</div><span class="mine">我</span><div class="delete"><span class="delete-btn">删除</span></div><div class="content">my post</div></div>`;
  const head = `<div class="discussion-title">Discuss</div><textarea class="uai-bbs-ant-input"></textarea><div class="discussion-cloud-recordList">`;
  let env = createScriptEnv({ html: `<html><body><main>${head}${other}</div></main></body></html>` });
  assert.equal(env.I.detectPageStatus(mainOf(env)).status, 'fresh_question');
  env = createScriptEnv({ html: `<html><body><main>${head}${other}${own}</div></main></body></html>` });
  assert.equal(env.I.detectPageStatus(mainOf(env)).status, 'published_discussion');
});

test('page status: sentenceRecord unsubmitted reads current scores from .score_layout including numeric 0', () => {
  const env = createScriptEnv({ html: `<html><body><main><div class="oral-study-sentence"><span class="score_layout score-color-0">0</span><span class="record-icon button-record"></span></div><div class="oral-study-sentence"><span class="score_layout"></span><span class="record-icon button-record"></span></div></main></body></html>` });
  const st = env.I.detectPageStatus(mainOf(env));
  assert.equal(st.status, 'oral_in_progress'); assert.equal(st.kind, 'sentenceRecord'); assert.deepEqual(Array.from(st.scores), ['0']);
  const fresh = createScriptEnv({ html: `<html><body><main><div class="oral-study-sentence"><span class="score_layout"></span><span class="record-icon button-record"></span></div></main></body></html>` });
  assert.equal(fresh.I.detectPageStatus(mainOf(fresh)).status, 'fresh_question');
});

test('page status: real snapshots 05/29 fresh oralPersonal, 30 enabled fresh oralTimed, 00/21 material; no persisted input needed', () => {
  for (const name of ['05-e1-after.html', '29-further-speaking-task2.html']) {
    const env = snapshotEnv(name);
    const st = env.I.detectPageStatus(mainOf(env));
    assert.equal(st.status, 'fresh_question', name); assert.equal(st.kind, 'oralPersonal', name);
  }
  let env = snapshotEnv('30-further-speaking-task3.html');
  let st30 = env.I.detectPageStatus(mainOf(env));
  assert.equal(st30.status, 'fresh_question'); assert.equal(st30.kind, 'oralTimed');
  for (const name of ['00-objectives.html', '21-project.html']) {
    env = snapshotEnv(name);
    const st = env.I.detectPageStatus(mainOf(env));
    assert.equal(st.status, 'fresh_question', name); assert.equal(st.kind, 'material', name);
  }
});

test('Runner task state is runtime memory only: saveState never writes GM; reload starts empty', () => {
  const env = createScriptEnv();
  const app = new env.I.Runner();
  app.state.tasks.old = { status: 'graded', score: 99 };
  app.saveState();
  assert.deepEqual(Array.from(Object.keys(env.I.Store.getState().tasks)), []);
  const reloaded = new env.I.Runner();
  assert.deepEqual(Array.from(Object.keys(reloaded.state.tasks)), []);
  assert.deepEqual(Array.from(app.persistedOralItems({ key: 'old' })), []);
});

test('processTask: pending confirm never answers/submits underlying fresh form', async () => {
  const html = `<html><body><main>${freshChoice}</main><div class="ant-modal-wrap" style="width:1699px;height:781px"><div class="ant-modal system-info-cloud-modal" style="width:480px;height:191px"></div><button class="ant-btn ant-btn-primary system-info-cloud-ok-button" style="width:96px;height:32px">确 定</button></div></body></html>`;
  const env = createScriptEnv({ html });
  let calls = 0;
  const app = quiet(env, { handleChoice: async () => { calls++; return { status: 'submitted' }; } });
  await assert.rejects(() => app.processTask({ unitIndex: 0, menuOffset: 0, menuTitle: 'M', stage: 'S', taskIndex: 0, taskTitle: 'T' }), err => err.name === 'ManualError' && /提交确认弹窗/.test(err.message));
  assert.equal(calls, 0);
});

test('processTask: visible receipt skips answering with no handler call and no GM persistence', async () => {
  const env = createScriptEnv({ html: `<html><body><main>${freshChoice}<div class="course-page-tip-time">提交时间：12-17 17:27:17</div></main></body></html>` });
  let calls = 0;
  const app = quiet(env, { handleChoice: async () => { calls++; return { status: 'submitted' }; } });
  await app.processTask({ unitIndex: 0, menuOffset: 0, menuTitle: 'M', stage: 'S', taskIndex: 0, taskTitle: 'T' });
  assert.equal(calls, 0);
  assert.deepEqual(Array.from(Object.keys(env.I.Store.getState().tasks)), []);
});
