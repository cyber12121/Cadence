'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'app', 'src', 'main', 'assets');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); console.log('PASS:', name); passed++; }
  catch (err) { console.error('FAIL:', name, '->', err.message); failed++; }
}

const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/<script src="([^"]+)"/g), m => m[1]);

function bootApp() {
  const store = new Map();
  const nodes = new Map();
  const makeEl = (id = '') => ({
    id, innerHTML: '', textContent: '', value: '', className: '', hidden: false, open: false,
    dataset: {}, style: {},
    classList: { add() {}, remove() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return ''; }, removeAttribute() {},
    querySelector() { return null; }, querySelectorAll() { return []; },
    addEventListener() {}, focus() {}, scrollIntoView() {}
  });
  const getEl = id => { if (!nodes.has(id)) nodes.set(id, makeEl(id)); return nodes.get(id); };
  const ctx = {
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    Date, Math, JSON, Array, Object, Map, Set, WeakMap, WeakSet, Number, String, Boolean, RegExp, Error, Promise,
    URL, TextDecoder,
    navigator: { onLine: true },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    },
    scrollTo() {}, addEventListener() {}, removeEventListener() {},
    location: { hash: '' },
    document: {
      head: { appendChild() {} },
      documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} }, appendChild() {} },
      body: { classList: { contains() { return false; }, toggle() {}, add() {}, remove() {} }, appendChild() {} },
      getElementById: getEl,
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      createElement: () => makeEl()
    },
    D: {
      read: () => '{}',
      commit: () => true,
      backupStatus: () => '{"enabled":false,"error":false}',
      meter: () => '',
      exists: () => true,
      nvidiaReady: () => false,
      googleReady: () => false,
      voiceStats: () => '{"count":0,"bytes":0}',
      checkpoint() {},
      feel() {},
      command() {}
    }
  };
  ctx.Device = ctx.D;
  ctx.globalThis = ctx;
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const s of scripts) {
    if (s === 'surface21.js') continue;
    vm.runInContext(fs.readFileSync(path.join(assets, s), 'utf8'), ctx, { filename: s });
  }
  return ctx;
}

test('index.html defers scripts off blocking cold-start path', () => {
  const tags = Array.from(html.matchAll(/<script\b[^>]*>/g), m => m[0]);
  assert.ok(tags.length >= 40);
  assert.ok(tags.every(t => /\bdefer\b/.test(t)), 'every script tag in index.html should have defer');
});

test('Unified Pronunciation category replaces Listening with zero video or listening drills', () => {
  const ctx = bootApp();
  const cats = vm.runInContext('practiceCategories.map(c => c[0])', ctx);
  assert.ok(cats.includes('pron'), 'pron category exists');
  assert.ok(!cats.includes('listen'), 'listen category removed from practiceCategories');
  const htmlPron = vm.runInContext("act('openCat','pron'); $('app').innerHTML", ctx);
  assert.match(htmlPron, /Today’s Plan/);
  assert.match(htmlPron, /Initial Assessment/);
  assert.match(htmlPron, /Challenge Words/);
  assert.match(htmlPron, /data-v="twisters"/);
  assert.doesNotMatch(htmlPron, /Listening levels|Dictation|video21|Shadow a video|id="sounds7"|data-a="lab21"/);
  // Legacy alias 'listen' also routes directly to Pronunciation Today's Plan (coach21)
  const aliasPage = vm.runInContext("act('openCat','listen'); page", ctx);
  assert.equal(aliasPage, 'coach21');
});

test('Shadowing hub and Exercises31 menu remove video practice and listening/dictation drills', () => {
  const ctx = bootApp();
  const shadowHtml = vm.runInContext('shadowHub39()', ctx);
  assert.doesNotMatch(shadowHtml, /video21|Shadow a video/);
  const studioHtml = vm.runInContext("act('studioOpen'); $('layer').innerHTML", ctx);
  assert.doesNotMatch(studioHtml, /Listening levels|data-v="listen"|data-v="dictation"/);
  assert.match(studioHtml, /Mouth and tongue guide|Word stress|Connected speech/);
});

test('GeminiLive drops transient buffered mic frames on resumable calls and recovers during manualSpeaking', () => {
  const ctx = bootApp();
  const res = vm.runInContext(`(() => {
    const cmds = [];
    const live = new GeminiLive({
      model: LIVE_MODEL, lesson: { level: 'B1', goal: 'Everyday', mode: 'natural', scene: 'Test' },
      test: false, command: (a, d) => cmds.push([a, d]), update() {}, ended() {}, onLevel() {}
    });
    live.active = true;
    live.resumeHandle = 'handle-1';
    live.socket = { readyState: 1, bufferedAmount: 70000, sent: [], send(x) { this.sent.push(x); }, close() {} };
    live.send({ realtimeInput: { mediaChunks: [{ data: 'AA==' }] } });
    const dropped = live.droppedFrames;
    const stillOpen = !live.closed && !live.reconnecting;
    live.manualSpeaking = true;
    live.recover('Network blip');
    const recovering = !!live.reconnecting && live.manualSpeaking === false && live.retries === 1;
    clearTimeout(live.redial);
    return { dropped, stillOpen, recovering };
  })()`, ctx);
  assert.equal(res.dropped, 1);
  assert.equal(res.stillOpen, true);
  assert.equal(res.recovering, true);
});

test('Offline pending review queue saves, surfaces on Today, and clears on review', () => {
  const ctx = bootApp();
  const out = vm.runInContext(`(() => {
    state.setup = true;
    state.log = [{ id: 'a'.repeat(32), mode: 'topic', time: Date.now(), seconds: 20, audio: true, prompt: 'Test' }];
    item = state.log[0];
    requested = item.id;
    noteError('No internet connection');
    const queued = readPendingReviews();
    const banner = pendingReviewAlert();
    clearPendingReview(item.id);
    const after = readPendingReviews();
    return { queued, banner, after };
  })()`, ctx);
  assert.deepEqual(out.queued, ['a'.repeat(32)]);
  assert.match(out.banner, /pendingReviewAlert/);
  assert.match(out.banner, /retryPendingReview/);
  assert.deepEqual(out.after, []);
});

console.log(`\nPhase 7 tests: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
