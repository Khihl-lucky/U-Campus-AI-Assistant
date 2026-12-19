import test from 'node:test';
import assert from 'node:assert/strict';
import { createScriptEnv } from './dom-harness.mjs';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../unipus-ai-assistant.user.js', import.meta.url), 'utf8');
const quiet = (env, overrides = {}) => {
  const app = new env.I.Runner();
  app.log = async () => {}; app.checkpoint = async () => {};
  Object.assign(app, overrides);
  return app;
};

test('cleanOralSpeechText removes // sense-group markers from the real oral-study-sentence wording and preserves words/punctuation', () => {
  const env = createScriptEnv();
  const clean = env.I.cleanOralSpeechText;
  const raw = 'Innovation is seeing // what everybody has seen, // and thinking // what nobody has thought.';
  assert.equal(clean(raw), 'Innovation is seeing what everybody has seen, and thinking what nobody has thought.');
  assert.equal(clean('You cannot solve a problem // on the same level // that it was created. // You have to rise above it // to the next level.'),
    'You cannot solve a problem on the same level that it was created. You have to rise above it to the next level.');
  assert.equal(clean('A // B, // C?'), 'A B, C?');
});

test('cleanOralSpeechText handles fullwidth/repeated markers, zero-width chars, leading numbering, spacing; keeps single slash and normal punctuation', () => {
  const env = createScriptEnv();
  const clean = env.I.cleanOralSpeechText;
  assert.equal(clean('  12. Innovation ／／ makes 　 things  //// better .'), 'Innovation makes things better.');
  assert.equal(clean('\u200bOne // two\u2060, three.'), 'One two, three.');
  assert.equal(clean('Choices and/or options remain.'), 'Choices and/or options remain.');
});

test('recordSentenceOnce sends cleaned text without // to TTS, not the raw sense-group DOM text', async () => {
  const html = `<html><body><main><div class="oral-study-sentence"><div class="sentence-container"><span class="score_layout"></span><div class="sentence-html-container"><div class="component-htmlview"><span><p><span class="color_0">Innovation is seeing // what everybody has seen,</span> <span class="color_1"> // and thinking // what nobody has thought.</span></p></span></div></div><div class="record-button-group"><span class="record-icon button-record"></span></div></div></div></main></body></html>`;
  const env = createScriptEnv({ html });
  let captured = null, voiceArg = null, arm = 0, disarm = 0, clicks = 0;
  const button = env.doc.querySelector('.button-record');
  button.addEventListener('click', () => { clicks++; if (clicks === 2) env.doc.querySelector('.score_layout').textContent = '88'; });
  const app = quiet(env, {
    ttsForScript: async (text, voice) => { captured = text; voiceArg = voice; return { duration: 0.1, voice }; },
    injector: {
      arm: () => { arm++; },
      disarm: () => { disarm++; },
      waitPlaybackStart: async () => 'test',
      loadWav: async () => 1,
      ensureContext: async () => {},
    },
  });
  const score = await app.recordSentenceOnce(0, 'stella', false);
  assert.equal(score, 88);
  assert.equal(voiceArg, 'stella');
  assert.equal(captured, 'Innovation is seeing what everybody has seen, and thinking what nobody has thought.');
  assert.equal(/\/\/|[／⁄]{2,}/.test(captured), false);
  assert.deepEqual({ arm, disarm, clicks }, { arm: 1, disarm: 1, clicks: 2 });
});

test('recordSentenceOnce source no longer directly sends rowText with leading-number-only cleanup', () => {
  assert.match(source, /const script = cleanOralSpeechText\(rawText, removeTokens\)/);
  assert.match(source, /Store\.getSettings\(\)\.oralRemoveTokens/);
  assert.doesNotMatch(source, /const script = rowText\.replace\(\/\^\\s\*\\d\+\[\.\)\]\\s\*\/, ''\)/);
});

test('oralRemoveTokens is configurable: comma-separated literal tokens (English or Chinese comma), trimmed/deduped, no regex interpretation', () => {
  const env = createScriptEnv();
  assert.equal(env.I.DEFAULT_SETTINGS.oralRemoveTokens, '//,／／,⁄⁄');
  assert.deepEqual(Array.from(env.I.parseOralRemoveTokens(' // , 嗯， uh , // , [x] , , ')), ['[x]', '//', 'uh', '嗯']);
  const clean = env.I.cleanOralSpeechText;
  const raw = 'Um // innovation [x] is uh and 嗯 seeing // things.';
  assert.equal(clean(raw, '//, uh, 嗯, [x]'), 'Um innovation is and seeing things.');
  // Tokens are plain literal text: '.' does not match every character.
  assert.equal(clean('Keep a.b but remove dot', '.'), 'Keep a b but remove dot');
});

test('empty oralRemoveTokens disables configured-token removal but still always normalizes whitespace/numbering/single slash', () => {
  const env = createScriptEnv();
  const clean = env.I.cleanOralSpeechText;
  assert.equal(clean('  12. Keep // slashes and and/or words.  ', ''), 'Keep // slashes and and/or words.');
  assert.equal(clean('Keep // default when undefined'), 'Keep default when undefined');
});

test('recordSentenceOnce reads oralRemoveTokens from settings for the actual TTS input', async () => {
  const html = `<html><body><main><div class="oral-study-sentence"><div class="sentence-container"><span class="score_layout"></span><div class="sentence-html-container">ZZZ Innovation // is seeing ZZZ things, // clearly.</div><div class="record-button-group"><span class="record-icon button-record"></span></div></div></div></main></body></html>`;
  const env = createScriptEnv({ html });
  env.I.Store.patchSettings({ oralRemoveTokens: '//, ZZZ' });
  let captured = null, clicks = 0;
  const button = env.doc.querySelector('.button-record');
  button.addEventListener('click', () => { clicks++; if (clicks === 2) env.doc.querySelector('.score_layout').textContent = '84'; });
  const app = quiet(env, {
    ttsForScript: async (text, voice) => { captured = text; return { duration: 0.1, voice }; },
    injector: { arm: () => {}, disarm: () => {}, waitPlaybackStart: async () => 'test', loadWav: async () => 1, ensureContext: async () => {} },
  });
  const score = await app.recordSentenceOnce(0, 'stella', false);
  assert.equal(score, 84);
  assert.equal(captured, 'Innovation is seeing things, clearly.');
});
