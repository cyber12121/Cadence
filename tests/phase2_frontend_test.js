'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'app', 'src', 'main', 'assets');

let failures = 0;
function test(name, fn) {
  try {
    fn();
    console.log('PASS:', name);
  } catch (e) {
    failures++;
    console.error('FAIL:', name, e && e.stack ? e.stack : e);
  }
}

test('index.html defers zipadictionary.js off cold-start path', () => {
  const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
  assert.ok(!/src=["']zipadictionary\.js["']/.test(html), 'index.html must not eagerly load zipadictionary.js');
  assert.ok(/src=["']alignzipa\.js["']/.test(html), 'index.html must still load alignzipa.js');
});

test('editorial.css preserves .coach/.hero details override after main :is(..., details, ...)', () => {
  const css = fs.readFileSync(path.join(assets, 'editorial.css'), 'utf8');
  const broadIdx = css.indexOf('main :is(');
  const overrideIdx = css.indexOf('main .coach details');
  assert.ok(broadIdx >= 0, 'expected broad main :is() rule in editorial.css');
  assert.ok(overrideIdx > broadIdx, 'main .coach details override must appear after main :is() rule');
});

test('alignzipa.js lazy-loads zipadictionary.js safely when zipaDictionaryRows is absent', async () => {
  const appended = [];
  const ctx = vm.createContext({
    console,
    Promise,
    document: {
      querySelector: () => null,
      createElement: tag => ({ tag, src: '', async: false, dataset: {}, onload: null, onerror: null, remove() {} }),
      head: { appendChild(el) { appended.push(el); } },
    },
  });
  vm.runInContext(fs.readFileSync(path.join(assets, 'alignzipa.js'), 'utf8'), ctx);
  assert.strictEqual(ctx.zipaPronunciations('hello'), null, 'missing dictionary should return null without throwing');
  assert.strictEqual(appended.length, 1, 'missing dictionary lookup should inject zipadictionary.js once');
  assert.strictEqual(appended[0].src, 'zipadictionary.js');
  assert.strictEqual(appended[0].async, true);

  let readyResult = null;
  ctx.loadZipaDictionary(ok => { readyResult = ok; });
  assert.strictEqual(appended.length, 1, 'concurrent loadZipaDictionary calls must deduplicate script injection');

  vm.runInContext('var zipaDictionaryRows = ["hello 1:h.ə.l.oʊ"];', ctx);
  appended[0].onload();
  await ctx.loadZipaDictionary();
  assert.strictEqual(readyResult, true, 'onReady callback should resolve true after script loads');
  const hit = ctx.zipaPronunciations('hello');
  assert.ok(hit && hit.stress === 1 && hit.variants[0].join('.') === 'h.ə.l.oʊ', 'lookup works once loaded');
});

test('resetTransientUI() clears modal, dismiss, and navigation globals and stops scrub timer', () => {
  const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]);
  const makeEl = id => ({
    id, innerHTML: '', textContent: '', value: '', dataset: {}, inert: false,
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, removeAttribute() {}, getAttribute: () => null,
    addEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
    focus() {}, closest: () => null,
  });
  const els = new Map();
  const $ = id => { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); };
  const doc = {
    getElementById: $,
    body: makeEl('body'),
    documentElement: makeEl('html'),
    head: { appendChild() {} },
    activeElement: null,
    createElement: tag => makeEl(tag),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const ctx = vm.createContext({
    Device: {
      load: () => JSON.stringify({ version: 1, log: [] }),
      save: () => true, commit: () => true, stage: () => true,
      command() {}, feel() {}, lastStorageError: () => '',
    },
    addEventListener() {},
    scrollTo() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: doc,
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    Date, Math, JSON, Array, Object, String, Number, Boolean, Set, Map, RegExp, Error, Promise,
    URLSearchParams, encodeURIComponent, decodeURIComponent, navigator: { clipboard: {} },
  });
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  for (const s of scripts) {
    vm.runInContext(fs.readFileSync(path.join(assets, s), 'utf8'), ctx, { filename: s });
  }

  vm.runInContext(`(() => {
    let scrubStopped = 0;
    const origStopScrub = stopScrub20;
    stopScrub20 = reset => { scrubStopped++; return origStopScrub(reset); };

    pendingHistoryDelete = ['a'];
    feedbackDraft = { text: 'hi' };
    shareReport = true;
    consent = { ok: true };
    dayRequest20 = { id: 1 };
    audioRequest20 = { id: 2 };
    googleAudioConsent = { id: 3 };
    weekConsent = { text: 'w' };
    wordJob22 = { id: 4 };
    pendingReview22 = { id: 5 };
    upgradeJob37 = { id: 6 };
    packDraft10 = { id: 7 };
    quiz10 = { id: 8 };
    recall10 = { id: 9 };
    picker = { kind: 'x' };
    hold = { mode: 'topic' };
    historySelecting = true;
    selectedHistoryIds.add('s1');

    resetTransientUI('modal');
    if (pendingHistoryDelete.length !== 0) throw new Error('modal scope must clear pendingHistoryDelete');
    if (feedbackDraft !== null || shareReport !== false || consent !== null) throw new Error('modal scope must clear modal flags');
    if (dayRequest20 === null || historySelecting !== true) throw new Error('modal scope must not clear dismiss/navigation globals');

    resetTransientUI('dismiss');
    if (dayRequest20 !== null || audioRequest20 !== null || googleAudioConsent !== null || weekConsent !== null) throw new Error('dismiss scope must clear consent/request globals');
    if (wordJob22 !== null || pendingReview22 !== null || upgradeJob37 !== null) throw new Error('dismiss scope must clear review/word jobs');
    if (packDraft10 !== null || quiz10 !== null || recall10 !== null || picker !== null || hold !== null) throw new Error('dismiss scope must clear draft/picker/hold globals');
    if (historySelecting !== true) throw new Error('dismiss scope must not clear historySelecting');

    resetTransientUI('navigation');
    if (historySelecting !== false || selectedHistoryIds.size !== 0) throw new Error('navigation scope must clear history selection');
    if (scrubStopped < 1) throw new Error('navigation scope must call stopScrub20(true)');
  })()`, ctx);
});

Promise.resolve().then(() => {
  if (failures) process.exit(1);
  console.log('ALL PHASE 2 FRONTEND TESTS PASSED');
});
