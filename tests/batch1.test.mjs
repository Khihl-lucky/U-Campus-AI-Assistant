import test from 'node:test';
import assert from 'node:assert/strict';
import { createScriptEnv, snapshotEnv, readSnapshot } from './dom-harness.mjs';

const mainOf = env => env.doc.querySelector('main') || env.doc.body;
const quietRunner = (env, overrides = {}) => {
  const app = new env.I.Runner();
  app.log = async () => {};
  app.checkpoint = async () => {};
  app.saveState = () => {};
  Object.assign(app, overrides);
  return app;
};

test('choice prompt keeps Directions/pageText AND ASR transcript together', async () => {
  const html = `<html><body><main>
    <div class="abs-direction"><span class="title">Directions:</span><div class="component-htmlview content"><p>Listen to a podcast and choose the sentences that express the speaker's attitudes.</p></div></div>
    <div class="question-common-abs-choice"><div class="ques-title">Starting a business</div>
      <div class="option"><span class="caption">A</span><span class="content">It is exciting.</span></div>
      <div class="option"><span class="caption">B</span><span class="content">It is risky.</span></div>
    </div>
  </main></body></html>`;
  const env = createScriptEnv({ html });
  let captured = '';
  const app = quietRunner(env, {
    evidenceTranscript: async () => 'Speaker: starting a company in college is exciting but risky.',
    askJson: async prompt => { captured = prompt; throw new Error('stop-after-capture'); },
  });
  await assert.rejects(() => app.handleChoice({}, mainOf(env)), /stop-after-capture/);
  assert.match(captured, /express the speaker's attitudes/);
  assert.match(captured, /It is exciting\./);
  assert.match(captured, /starting a company in college is exciting but risky/);
});

test('shortAnswer textarea fallback writes and reads back the SAME inputs', async () => {
  const html = `<html><body><main><div class="question-inputbox">
    <div class="question-inputbox-header">Question 1</div>
    <textarea maxlength="200" placeholder="Type here"></textarea>
  </div></main></body></html>`;
  const env = createScriptEnv({ html });
  let submitted = 0;
  const app = quietRunner(env, {
    evidenceTranscript: async () => '',
    askJson: async () => ({ answers: ['hello world'] }),
    submitTask: async () => { submitted++; return { status: 'submitted' }; },
  });
  const result = await app.handleShortAnswer({ title: 'QA' }, mainOf(env));
  assert.equal(result.status, 'submitted');
  assert.equal(mainOf(env).querySelector('textarea').value, 'hello world');
  assert.equal(submitted, 1);
});

test('five required material images are all downloaded, never silently sliced to four', async () => {
  const imgs = Array.from({ length: 5 }, (_, i) => `<img src="https://ucontent.cdn.unipus.cn/edx/resource/image/m${i + 1}.png" width="320" height="220">`).join('');
  const env = createScriptEnv({ html: `<html><body><main><div class="question-common-abs-material">${imgs}</div></main></body></html>` });
  const fetched = [];
  const ctx = {
    transcoder: { fetchBytes: async url => { fetched.push(url); return new Uint8Array([1, 2, 3]); } },
    log: () => {},
  };
  const out = await env.I.Runner.prototype.imageDataUrls.call(ctx, mainOf(env));
  assert.equal(fetched.length, 5);
  assert.equal(out.length, 5);
});

test('partial material image failure throws ManualError before any model call', async () => {
  const imgs = Array.from({ length: 5 }, (_, i) => `<img src="https://ucontent.cdn.unipus.cn/edx/resource/image/p${i + 1}.png" width="320" height="220">`).join('');
  const env = createScriptEnv({ html: `<html><body><main><div class="question-common-abs-material">${imgs}</div></main></body></html>` });
  let fetch = 0;
  const ctx = {
    transcoder: { fetchBytes: async () => { fetch++; if (fetch === 3) throw new Error('network down'); return new Uint8Array([1]); } },
    log: () => {},
  };
  await assert.rejects(
    () => env.I.Runner.prototype.imageDataUrls.call(ctx, mainOf(env)),
    err => err.name === 'ManualError' && /第 3 张/.test(err.message) && /1\/5/.test(err.message)
  );
});

test('discussion with required material images never falls back to text-only generation', async () => {
  const html = `<html><body><main>
    <div class="discussion-title">Discuss the table</div>
    <textarea class="uai-bbs-ant-input" maxlength="5000"></textarea>
    <div class="question-common-abs-material"><img src="https://ucontent.cdn.unipus.cn/edx/resource/image/d1.png" width="320" height="220"></div>
    <div>0 / 5000字符</div>
  </main></body></html>`;
  const env = createScriptEnv({ html });
  env.I.Store.patchSettings({ enableDiscussion: true });
  let modelCalls = 0;
  const app = quietRunner(env, {
    imageDataUrls: async () => [],
    askJson: async () => { modelCalls++; return { comment: 'x'.repeat(120) }; },
    askVisionJson: async () => { modelCalls++; return { comment: 'x'.repeat(120) }; },
  });
  await assert.rejects(() => app.handleDiscussion({ title: 'Discuss' }, mainOf(env)), err => err.name === 'ManualError');
  assert.equal(modelCalls, 0);
});

test('fill image download failure is ManualError before vision model call', async () => {
  const html = `<html><body><main>
    <div class="abs-direction">Complete the fact sheet.</div>
    <div class="question-common-abs-material"><img src="https://ucontent.cdn.unipus.cn/edx/resource/image/f1.png" width="320" height="220"></div>
    <div class="comp-abs-input"><input></div>
  </main></body></html>`;
  const env = createScriptEnv({ html });
  let modelCalls = 0;
  const app = quietRunner(env, {
    evidenceTranscript: async () => '',
    transcoder: { fetchBytes: async () => { throw new Error('offline'); } },
    askJson: async () => { modelCalls++; return { answers: ['x'] }; },
    askVisionJson: async () => { modelCalls++; return { answers: ['x'] }; },
  });
  app.ui.thinking = () => {};
  await assert.rejects(() => app.handleFill({}, mainOf(env)), err => err.name === 'ManualError');
  assert.equal(modelCalls, 0);
});

test('decorative images in real snapshots 02, 33, 15 are not material candidates', () => {
  for (const name of ['02-e1-before.html', '33-e2-after-task.html', '15-view-while-task1.html']) {
    const env = snapshotEnv(name);
    assert.deepEqual(Array.from(env.I.collectImageUrls(mainOf(env))), [], name + ' decorative image leaked');
  }
});

test('snapshot 04 media roles: 1 primary audio, 5 word pronunciations, no duration threshold', () => {
  const env = snapshotEnv('04-e1-while-task2.html');
  const roles = env.I.mediaRoles(mainOf(env));
  assert.equal(roles.primary.length, 1);
  assert.equal(roles.primary[0].role, 'primary-audio');
  assert.match(roles.primary[0].url, /c781aaabe6a58b7d9f917a57aa84a191ca0637b5_96k\.mp3$/);
  assert.equal(roles.wordPronunciation.length, 5);
  assert.ok(roles.wordPronunciation.every(x => x.role === 'word-pronunciation'));
  assert.deepEqual(Array.from(env.I.mediaCandidates(mainOf(env))), [roles.primary[0].url]);
});

test('snapshot 15 viewing video is primary media role; word audios stay excluded', () => {
  const env = snapshotEnv('15-view-while-task1.html');
  const roles = env.I.mediaRoles(mainOf(env));
  assert.equal(roles.primary.length, 2); // same video: mp4 + mkv alternate sources
  assert.ok(roles.primary.every(x => x.tag === 'video' && x.role === 'primary-video'));
  assert.ok(roles.primary.some(x => /317fdb182cd58d8062a52a4d8cf4f92507a5bee9_720P\.mp4$/.test(x.url)));
  assert.ok(roles.primary.some(x => /317fdb182cd58d8062a52a4d8cf4f92507a5bee9_720P\.mkv$/.test(x.url)));
  assert.equal(roles.wordPronunciation.length, 14);
});

test('primary media failure never falls back to word-pronunciation audio and performs zero ASR', async () => {
  const env = snapshotEnv('04-e1-while-task2.html');
  const MT = env.I.MediaTranscoder || (new env.I.Runner()).transcoder.constructor;
  let fetchAttempts = 0, asrCalls = 0;
  const app = {
    log: async () => {}, checkpoint: async () => {},
    client: { asrWav: async () => { asrCalls++; return 'word'; }, active: new Set() },
  };
  const tr = new MT(app);
  tr.fetchBytes = async () => { fetchAttempts++; return new Uint8Array(200); };
  tr.decodeBytes = async () => { throw new Error('decode failed'); };
  await assert.rejects(() => tr.transcribeTask(mainOf(env)));
  assert.equal(fetchAttempts, 1);
  assert.equal(asrCalls, 0);
});

test('studyVocabulary disabled returns skipped, never done_material', async () => {
  const env = createScriptEnv();
  env.I.Store.patchSettings({ studyVocabulary: false });
  const app = quietRunner(env);
  const out = await app.handleVocabulary({}, null);
  assert.equal(out.status, 'skipped');
  assert.notEqual(out.status, 'done_material');
});

test('routing correction guards: 10 fillBlank, 02 vocabulary, 30 oralTimed, 05/29 oralPersonal, 00/21 material', () => {
  const cases = [
    ['10-lif-usage-task2.html', 'fillBlank'],
    ['02-e1-before.html', 'vocabulary'],
    ['30-further-speaking-task3.html', 'oralTimed'],
    ['05-e1-after.html', 'oralPersonal'],
    ['29-further-speaking-task2.html', 'oralPersonal'],
    ['00-objectives.html', 'material'],
    ['21-project.html', 'material'],
  ];
  for (const [name, expected] of cases) {
    const env = snapshotEnv(name);
    assert.equal(env.I.detectKind(mainOf(env)), expected, name);
  }
});

test('all oralTimed (28/30) fail closed: no start click, no arm, no TTS injection, no submission', async () => {
  // 30: real snapshot. 28 has only text in unit1-run, so a minimal same-route button-start fixture represents it.
  const fixtures = [
    { name: '30-real', env: snapshotEnv('30-further-speaking-task3.html') },
    { name: '28-minimal', env: createScriptEnv({ html: `<html><body><main><div class="abs-direction"><span class="title">Directions:</span><div class="component-htmlview content"><p>In this task, you are to read aloud a short passage. You will have 45 seconds to go over the passage and one minute to read it aloud.</p></div></div><div class="p-oral-personal-state"><div class="oral-personal-state-sentence-container"><div class="component-htmlview"><p>Collaboration technology has been around for many years.</p></div></div><div class="p-oral-personal-state-button"><div class="button-start"><span>start</span></div></div></div></main></body></html>` }) },
  ];
  for (const { name, env } of fixtures) {
    const main = mainOf(env);
    assert.equal(env.I.detectKind(main), 'oralTimed', name);
    const calls = { prepare: 0, arm: 0, click: 0, submit: 0 };
    let started = false;
    const start = main.querySelector('.button-start');
    if (start) start.addEventListener('click', () => { calls.click++; started = true; });
    const app = quietRunner(env, {
      oralResult: () => started ? '80' : '',
      prepareTimedSpeech: async () => { calls.prepare++; return { synth: { duration: 1 }, script: 'x', chart: false }; },
      submitTask: async () => { calls.submit++; return { status: 'submitted', score: 80 }; },
      injector: { arm: () => { calls.arm++; }, disarm: () => {}, waitPlaybackStart: async () => 'test', loadWav: async () => 1, ensureContext: async () => {} },
      ttForScript: async () => { throw new Error('tts must not run'); },
    });
    await assert.rejects(() => app.handleOralTimed({ title: 'timed', key: 'k' }, main), err => err.name === 'ManualError', name);
    assert.deepEqual(calls, { prepare: 0, arm: 0, click: 0, submit: 0 }, name);
  }
});

test('historical GM task state is ignored; fresh current DOM is processed and GM state is not rewritten', async () => {
  const html = `<html><body><main><div class="question-common-abs-choice"><div class="ques-title">Q</div><div class="option"><span class="caption">A</span><span class="content">x</span></div></div></main></body></html>`;
  const env = createScriptEnv({ html });
  let handled = 0;
  const app = quietRunner(env, { handleChoice: async () => { handled++; return { status: 'submitted' }; } });
  const meta = { unitIndex: 0, menuOffset: 0, menuTitle: 'Menu', stage: 'Stage', taskIndex: 0, taskTitle: 'Task' };
  const key = app.taskKey(meta);
  env.I.Store.saveState({ courseId: 'legacy-cache', tasks: { [key]: { meta, status: 'graded', score: 100, when: 1 } }, updatedAt: 1 });
  const seededAt = env.I.Store.getState().updatedAt;
  await app.processTask(meta);
  assert.equal(handled, 1);
  const legacy = env.I.Store.getState();
  assert.equal(legacy.tasks[key].status, 'graded');
  assert.equal(legacy.updatedAt, seededAt);
});
