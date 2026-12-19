// Dev/test-only DOM harness. linkedom is never loaded by the userscript at runtime.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');
export const SNAPSHOT_DIR = path.join(ROOT, 'unit1-run');
export const SCRIPT_PATH = process.env.UAI_SCRIPT_PATH || path.join(ROOT, 'unipus-ai-assistant.user.js');

export function readSnapshot(name, { asText = false } = {}) {
  const p = path.join(SNAPSHOT_DIR, name);
  const raw = fs.readFileSync(p, 'utf8');
  return asText || name.endsWith('.txt') || name.endsWith('.asr.txt') ? raw : raw;
}

function textOfNode(node, win) {
  if (!node) return '';
  if (node.nodeType === 3) return String(node.textContent || '');
  if (node.nodeType !== 1) return '';
  const tag = String(node.tagName || '').toLowerCase();
  if (['script', 'style', 'noscript', 'template', 'svg'].includes(tag)) return '';
  if (node.hasAttribute && node.hasAttribute('hidden')) return '';
  const style = node.getAttribute && node.getAttribute('style') || '';
  if (/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(style)) return '';
  const block = /^(div|p|li|ul|ol|section|article|main|header|footer|h[1-6]|tr|td|th|table|button|textarea|label|audio|video|br|hr)$/i.test(tag);
  let out = '';
  for (const child of Array.from(node.childNodes || [])) out += textOfNode(child, win);
  if (tag === 'br') return '\n';
  out = out.replace(/[ \t\f\v]+/g, ' ');
  if (block) out = '\n' + out.trim() + '\n';
  return out;
}

function installDomPolyfills(win) {
  const proto = win.HTMLElement && win.HTMLElement.prototype;
  if (proto && !Object.getOwnPropertyDescriptor(proto, 'innerText')) {
    Object.defineProperty(proto, 'innerText', {
      configurable: true,
      get() { return textOfNode(this, win).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); },
      set(v) { this.textContent = String(v == null ? '' : v); },
    });
  }
  if (proto) {
    proto.getBoundingClientRect = function () {
      const style = this.getAttribute && this.getAttribute('style') || '';
      if (this.hasAttribute && this.hasAttribute('hidden') || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(style)) return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
      const sw = style.match(/(?:^|;)\s*width\s*:\s*(\d+(?:\.\d+)?)/);
      const sh = style.match(/(?:^|;)\s*height\s*:\s*(\d+(?:\.\d+)?)/);
      const aw = this.getAttribute && this.getAttribute('width');
      const ah = this.getAttribute && this.getAttribute('height');
      const w = sw ? Number(sw[1]) : (aw != null && aw !== '' ? Number(aw) : 100);
      const h = sh ? Number(sh[1]) : (ah != null && ah !== '' ? Number(ah) : 20);
      // The legacy mark-btn templates are hidden by real site CSS (rect 0x0). linkedom has no stylesheet layout.
      if (/(?:^|\s)mark-btn-(?:ok|cancel|delete)(?:\s|$)/.test(String(this.className || '')) && !sw && !sh) return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
      return { x: 0, y: 0, left: 0, top: 0, right: w, bottom: h, width: w, height: h };
    };
  }
  win.getComputedStyle = function (el) {
    const inline = (el && el.getAttribute && el.getAttribute('style')) || '';
    const pick = name => {
      const m = inline.match(new RegExp('(?:^|;)\\s*' + name + '\\s*:\\s*([^;]+)', 'i'));
      return m ? m[1].trim() : '';
    };
    const hidden = !!(el && el.hasAttribute && el.hasAttribute('hidden'));
    return {
      display: hidden ? 'none' : (pick('display') || 'block'),
      visibility: pick('visibility') || 'visible',
      opacity: pick('opacity') || '1',
    };
  };
  if (proto && !proto.click) {
    proto.click = function () { this.dispatchEvent(new win.Event('click', { bubbles: true, cancelable: true })); };
  }
  // Minimal media stubs: enough for feature guards and deterministic decode tests.
  if (!win.AudioContext) {
    win.AudioContext = class {
      constructor() { this.state = 'running'; this.destination = {}; }
      resume() { this.state = 'running'; return Promise.resolve(); }
      createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} }; }
      createMediaStreamDestination() { return { stream: {} }; }
      createBufferSource() { return { buffer: null, connect() {}, disconnect() {}, start() {}, stop() {} }; }
      async decodeAudioData() { return { duration: 1, sampleRate: 16000, numberOfChannels: 1, getChannelData() { return new Float32Array(16000); } }; }
    };
  }
  if (!win.MediaRecorder) win.MediaRecorder = class { constructor() {} static isTypeSupported() { return true; } start() {} stop() {} };
}

export function createDom(html = '<html><body><main></main></body></html>', url = 'https://ucontent.unipus.cn/course/unit1') {
  const parsed = parseHTML(html);
  const win = parsed.window;
  const doc = parsed.document;
  installDomPolyfills(win);
  try { Object.defineProperty(win, 'location', { value: new URL(url), configurable: true }); } catch (_) {}
  return { win, doc };
}

export function createScriptEnv({ html, scriptPath = SCRIPT_PATH, url } = {}) {
  const { win, doc } = createDom(html, url);
  const gmStore = new Map();
  const sandbox = {
    console, URL, URLSearchParams, TextEncoder, TextDecoder, Blob, Uint8Array, ArrayBuffer, DataView,
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    document: doc, window: win, unsafeWindow: win,
    GM_info: { script: { version: '0.1.38' } },
    GM_getValue: (k, d) => gmStore.has(k) ? gmStore.get(k) : d,
    GM_setValue: (k, v) => { gmStore.set(k, String(v)); },
    GM_xmlhttpRequest: () => ({ abort() {}, promise: Promise.reject(new Error('network disabled in tests')) }),
  };
  vm.createContext(sandbox);
  const source = fs.readFileSync(scriptPath, 'utf8');
  vm.runInContext(source, sandbox, { filename: path.basename(scriptPath) });
  const I = sandbox.__UNIPUS_AI_INTERNALS__;
  if (!I) throw new Error('script did not expose __UNIPUS_AI_INTERNALS__');
  return { sandbox, win, doc, I, gmStore, source };
}

export function snapshotEnv(name, opts = {}) {
  return createScriptEnv({ html: readSnapshot(name), ...opts });
}

/** Deterministic clock for delayed navigation/countdown tests. */
export class FakeClock {
  constructor(start = 1_700_000_000_000) {
    this.nowValue = start;
    this.jobs = [];
    this.seq = 0;
  }
  now = () => this.nowValue;
  setTimeout = (fn, ms = 0) => { const id = ++this.seq; this.jobs.push({ id, at: this.nowValue + Math.max(0, Number(ms) || 0), fn }); return id; };
  clearTimeout = id => { this.jobs = this.jobs.filter(j => j.id !== id); };
  async advance(ms) {
    const end = this.nowValue + Math.max(0, Number(ms) || 0);
    for (;;) {
      this.jobs.sort((a, b) => a.at - b.at || a.id - b.id);
      const next = this.jobs[0];
      if (!next || next.at > end) break;
      this.jobs.shift();
      this.nowValue = next.at;
      next.fn();
      await Promise.resolve();
      await Promise.resolve();
    }
    this.nowValue = end;
  }
}
