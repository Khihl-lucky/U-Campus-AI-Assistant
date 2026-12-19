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
const dir28 = 'In this task, you are to read aloud a short passage. You will have 45 seconds to go over the passage and one minute to read it aloud. Now here is the passage.';
const dir30 = 'In this task, you are to describe the graph on the E-commerce volume in China and talk about the possible reasons behind the phenomenon. You will have 45 seconds to prepare and one minute to present.';
const fresh28 = `<html><body><main><div class="abs-direction">${dir28}</div><p>Collaboration technology might sound like a new thing, but it has been around for many years. It helps people work together across locations and makes modern workplaces more effective.</p><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><div class="button-start"><span>start</span></div></div></div></main></body></html>`;
const retry28 = `<html><body><main><div class="abs-direction">${dir28}</div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><span class="score_layout score-color-0">0</span><div class="record-icon button-record"></div></div></div></main></body></html>`;
const done30 = `<html><body><main><div class="abs-direction">${dir30}</div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><span class="score_layout score-color-theme">done</span><div class="record-icon button-record"></div></div></div></main></body></html>`;

test('oralTimed: 30 unsubmitted with done result is accepted and submitted without re-record/TTS', async () => {
  const env = createScriptEnv({ html: done30 });
  const main = mainOf(env);
  assert.equal(env.I.detectKind(main), 'oralTimed');
  const st = env.I.detectPageStatus(main);
  assert.equal(st.status, 'oral_in_progress'); assert.deepEqual(Array.from(st.scores), ['done']);
  const calls = { prepare: 0, arm: 0, record: 0, submit: 0 };
  const app = quiet(env, {
    prepareTimedSpeech: async () => { calls.prepare++; throw new Error('must not prepare again for done'); },
    recordManualTake: async () => { calls.record++; throw new Error('must not re-record done'); },
    submitTask: async () => { calls.submit++; return { status: 'submitted', score: null }; },
    injector: { arm: () => { calls.arm++; }, disarm: () => {} },
  });
  const res = await app.handleOralTimed({ title: 'task3', key: 'k' }, main);
  assert.equal(res.status, 'submitted');
  assert.deepEqual(calls, { prepare: 0, arm: 0, record: 0, submit: 1 });
});

test('oralTimed fresh 30: prepare+TTS first, then arm, click start, wait recorder stage, accept done, then submit', async () => {
  const env = snapshotEnv('30-further-speaking-task3.html');
  const main = mainOf(env);
  const order = []; let clicked = false;
  const start = main.querySelector('.button-start');
  start.addEventListener('click', () => { order.push('click'); clicked = true; });
  const app = quiet(env, {
    prepareTimedSpeech: async () => { order.push('prepare'); return { synth: { duration: 8 }, script: 'Chart script', chart: true }; },
    waitTimedRecorderStage: async () => { order.push('wait-recorder'); return true; },
    oralResult: () => clicked ? 'done' : '',
    submitTask: async () => { order.push('submit'); return { status: 'submitted', score: null }; },
    injector: { arm: () => order.push('arm'), disarm: () => order.push('disarm') },
  });
  const res = await app.handleOralTimed({ title: '图表陈述', key: 'k' }, main);
  assert.equal(res.status, 'submitted');
  assert.equal(res.oral.items[0].score, 'done');
  assert.deepEqual(order, ['prepare', 'arm', 'click', 'wait-recorder', 'disarm', 'submit']);
});

test('oralTimed fresh 28: numeric result >= floor is accepted and submitted; no manual retry', async () => {
  const env = createScriptEnv({ html: fresh28 });
  const main = mainOf(env);
  const order = []; let clicked = false;
  main.querySelector('.button-start').addEventListener('click', () => { clicked = true; order.push('click'); });
  const app = quiet(env, {
    prepareTimedSpeech: async () => { order.push('prepare'); return { synth: { duration: 8 }, script: 'Passage', chart: false }; },
    waitTimedRecorderStage: async () => { order.push('wait-recorder'); return true; },
    oralResult: () => clicked ? '86' : '',
    recordManualTake: async () => { throw new Error('must not re-record passed score'); },
    submitTask: async () => { order.push('submit'); return { status: 'graded', score: 86 }; },
    injector: { arm: () => order.push('arm'), disarm: () => order.push('disarm') },
  });
  const res = await app.handleOralTimed({ title: '短文朗读', key: 'k' }, main);
  assert.equal(res.status, 'graded');
  assert.deepEqual(order, ['prepare', 'arm', 'click', 'wait-recorder', 'disarm', 'submit']);
});

test('oralTimed 28 low numeric score re-records until floor, then submits', async () => {
  const env = createScriptEnv({ html: retry28 });
  const main = mainOf(env);
  assert.equal(env.I.detectKind(main), 'oralTimed'); // no button-start after first take
  const st = env.I.detectPageStatus(main);
  assert.equal(st.status, 'oral_in_progress'); assert.deepEqual(Array.from(st.scores), ['0']);
  const calls = { prepare: 0, record: 0, submit: 0 };
  const app = quiet(env, {
    prepareTimedSpeech: async () => { calls.prepare++; return { synth: { duration: 8 }, script: 'Passage retry', chart: false }; },
    recordManualTake: async () => { calls.record++; return '83'; },
    submitTask: async () => { calls.submit++; return { status: 'graded', score: 83 }; },
  });
  const res = await app.handleOralTimed({ title: '短文朗读', key: 'k' }, main);
  assert.equal(res.status, 'graded');
  assert.deepEqual(calls, { prepare: 1, record: 1, submit: 1 });
});

test('oralTimed 28 passage extraction requires explicit boundary; no longest-line guess', () => {
  const env = snapshotEnv('30-further-speaking-task3.html');
  const app = quiet(env);
  assert.throws(() => app.extractPassage(mainOf(env)), err => err.name === 'ManualError');
  const env28 = createScriptEnv({ html: fresh28 });
  const got = quiet(env28).extractPassage(mainOf(env28));
  assert.match(got, /^Collaboration technology might sound like a new thing/);
});

test('submitted 30 receipt outranks done/start: processTask skips without invoking handler', async () => {
  const html = `<html><body><main><div class="abs-direction">${dir30}</div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><span class="score_layout">done</span><div class="button-start"></div></div></div><div class="course-page-tip-time">提交时间：12-17 05:45:31</div></main></body></html>`;
  const env = createScriptEnv({ html });
  let calls = 0;
  const app = quiet(env, { handleOralTimed: async () => { calls++; return { status: 'submitted' }; } });
  const st = env.I.detectPageStatus(mainOf(env));
  assert.equal(st.status, 'submitted_unscored'); assert.equal(st.score, null);
  await app.processTask({ unitIndex: 0, menuOffset: 0, menuTitle: 'M', stage: 'S', taskIndex: 0, taskTitle: 'T' });
  assert.equal(calls, 0);
});
