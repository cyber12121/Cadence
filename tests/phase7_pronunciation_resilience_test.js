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

test('Pending review retry opens consent sheet, leaveReport keeps queued audio, and <1s audio is rejected', () => {
  const ctx = bootApp();
  const out = vm.runInContext(`(() => {
    const deleted = [];
    D.command = (a, p) => { if (a === 'delete') deleted.push(JSON.parse(p).id); };
    googleReady = true;
    state.transcriptionModel = 'gemini-audio';
    const rec = { id: 'b'.repeat(32), mode: 'topic', time: Date.now(), seconds: 15, audio: true, keep: false, prompt: 'Describe a trip' };
    state.log = [rec];
    queuePendingReview(rec.id);
    page = 'report'; item = rec;
    leaveReport();
    const deletedWhilePending = deleted.slice();
    page = 'home'; item = null;
    act('retryPendingReview', rec.id);
    const retryPage = page;
    const retrySheet = $('layer').innerHTML;
    hide('dismiss');
    const tiny = { id: 'c'.repeat(32), mode: 'topic', time: Date.now(), seconds: 0.4, audio: true, keep: false, prompt: 'Short' };
    state.log.push(tiny);
    item = tiny; page = 'report';
    askGoogleAudio();
    const tinySheet = $('layer').innerHTML;
    const tinyToast = $('toast').textContent;
    clearPendingReview(rec.id);
    return JSON.parse(JSON.stringify({ deletedWhilePending, retryPage, retrySheet, tinySheet, tinyToast }));
  })()`, ctx);
  assert.deepEqual(out.deletedWhilePending, []);
  assert.equal(out.retryPage, 'report');
  assert.match(out.retrySheet, /Send audio for full review/);
  assert.equal(out.tinySheet, '');
  assert.match(out.tinyToast, /at least 1 second/);
});

test('Busy spinner shows slow notice, resets on status, cancels on timeout, and dismiss cancels active request', () => {
  const ctx = bootApp();
  const out = vm.runInContext(`(() => {
    const timers = new Map();
    const cmds = [];
    let seq = 1;
    const origSet = setTimeout, origClear = clearTimeout;
    setTimeout = (fn, ms) => { const id = seq++; timers.set(id, { fn, ms }); return id; };
    clearTimeout = id => timers.delete(id);
    D.command = (a, p) => cmds.push([a, JSON.parse(p || '{}')]);
    try {
      const rec = { id: 'd'.repeat(32), mode: 'topic', time: Date.now(), seconds: 250, audio: true, keep: true, prompt: 'Long talk' };
      state.log = [rec]; item = rec; page = 'report';
      requested = rec.id; reviewProvider = '';
      showBusy('Listening to your answer');
      const slow = [...timers.values()].find(t => t.ms === 45000);
      slow.fn();
      const slowHint = $('busyHint').textContent;
      const attemptsBefore = allowance8(false).used;
      nativeEvent('status', 'Listening to part 2 of 2');
      const statusText = $('status').textContent;
      const resetHint = $('busyHint').textContent;
      const attemptsAfter = allowance8(false).used;
      const timeout = [...timers.values()].find(t => t.ms === 240000);
      timeout.fn();
      const afterTimeout = { busy, requested, queued: readPendingReviews(), cancelled: cmds.some(c => c[0] === 'cancel'), layer: $('layer').innerHTML };

      cmds.length = 0;
      requested = rec.id; reviewProvider = 'google';
      showBusy('Asking Gemini');
      act('dismiss');
      const afterDismiss = { busy, requested, reviewProvider, cancelled: cmds.some(c => c[0] === 'cancel'), layer: $('layer').innerHTML };

      requested = rec.id; reviewProvider = '';
      showBusy('Listening');
      nativeEvent('result', { _unexpected: true });
      const mismatchedClears = !busy;
      // Trigger mismatch explicitly with wrong id
      item = { ...rec, id: 'e'.repeat(32) };
      requested = rec.id; reviewProvider = '';
      showBusy('Listening');
      nativeEvent('result', { usable: true });
      const afterMismatch = { busy, requested, layer: $('layer').innerHTML };
      return JSON.parse(JSON.stringify({ slowHint, statusText, resetHint, attemptsBefore, attemptsAfter, afterTimeout, afterDismiss, afterMismatch, mismatchedClears }));
    } finally {
      setTimeout = origSet; clearTimeout = origClear;
    }
  })()`, ctx);
  assert.match(out.slowHint, /Taking longer than usual/);
  assert.equal(out.statusText, 'Listening to part 2 of 2');
  assert.match(out.resetHint, /Keep this screen open/);
  assert.equal(out.attemptsAfter, out.attemptsBefore + 1);
  assert.equal(out.afterTimeout.busy, '');
  assert.equal(out.afterTimeout.requested, '');
  assert.equal(out.afterTimeout.cancelled, true);
  assert.deepEqual(out.afterTimeout.queued, ['d'.repeat(32)]);
  assert.equal(out.afterTimeout.layer, '');
  assert.equal(out.afterDismiss.busy, '');
  assert.equal(out.afterDismiss.requested, '');
  assert.equal(out.afterDismiss.reviewProvider, '');
  assert.equal(out.afterDismiss.cancelled, true);
  assert.equal(out.afterDismiss.layer, '');
  assert.equal(out.afterMismatch.busy, '');
  assert.equal(out.afterMismatch.requested, '');
  assert.equal(out.afterMismatch.layer, '');
});

console.log(`\nPhase 7 tests: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
