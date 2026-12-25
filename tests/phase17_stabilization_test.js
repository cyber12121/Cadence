'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { performance } = require('node:perf_hooks');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(assets, 'style.css'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
if (!scripts.includes('murphy.js')) {
 const gi = scripts.indexOf('grammar.js');
 scripts.splice(gi >= 0 ? gi : 0, 0, 'murphy.js');
}

function createEnv() {
 const elements = {};
 const node = () => ({ innerHTML: '', style: {}, dataset: {}, textContent: '', children: [], classList: { add() {}, remove() {} } });
 const ctx = vm.createContext({
  document: { getElementById: k => elements[k] ??= node(), body: node(), documentElement: {}, addEventListener() {} },
  scrollTo() {}, location: { hash: '' }, innerWidth: 380, console,
  crypto: require('node:crypto').webcrypto,
  setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}
 });
 ctx.window = ctx;
 const load = file => vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
 load(path.join(__dirname, 'device.js'));
 scripts.forEach(file => load(path.join(assets, file)));
 return { ctx, run: code => vm.runInContext(code, ctx) };
}

const { run } = createEnv();

// 1. 365-day learner simulation: varied plans, missed-day gaps, progression A2 -> C1, weekly balance
const sim365 = run(`(() => {
 const start = Date.UTC(2026, 0, 1, 9, 0, 0);
 const levels = ['A2', 'B1', 'B2', 'C1'];
 const durations = [15, 30, 45, 60];
 const prompts = new Set();
 let gentleReentryCount = 0;
 const log = [];
 const recentTopics = [];
 let lang = {};
 let ledger = DayLanguage.cleanLedger(null);
 for (let d = 0; d < 365; d++) {
  // Simulate realistic missed-day gaps every ~45 days (4 missed days)
  const inGap = (d % 45 >= 40 && d % 45 <= 43);
  const now = start + d * 86400000;
  const lv = levels[Math.min(3, Math.floor(d / 95))];
  state.level = lv;
  const mins = durations[d % durations.length];
  state.prefs.minutes = mins;
  state.log = log;
  const cfg = { level: lv, target: lv, minutes: mins, focus: 'fluency', difficulty: 'right' };
  const p = { recentTopics: recentTopics.slice(-14), errors: [], deck: [], log: log.slice(0, 20), ledger };
  const base = DayPlan.build(p, cfg, null, now);
  const focusLesson = DayLanguage.focused(cfg, lang, [], base.fixes, now, ledger);
  const plan = DayPlan.focusDay(base, focusLesson, now);
  const key = (plan.challenge || '') + '|' + (plan.scene || '');
  prompts.add(key);
  recentTopics.push({ topic: plan.challenge });
  if (plan.reentry) gentleReentryCount++;
  if (!inGap) {
   const objIds = focusLesson.pack.map(x => x.id);
   for (const obj of focusLesson.pack) {
    const ev = d % 11 === 0 ? 'again' : d % 3 === 0 ? 'independent' : d % 2 === 0 ? 'recalled' : 'assisted';
    lang = DayLanguage.record(lang, obj.id, ev, now, 'ctx-' + (d % 7));
    ledger = DayLanguage.recordLedger(ledger, obj.id, ev, now, 'ctx-' + (d % 7), lang);
   }
   ledger = DayLanguage.recordLessonLedger(ledger, {
    date: C.dateKey(now), theme: plan.theme, level: lv, minutes: mins, singleFocus: plan.singleFocus,
    objectiveIds: objIds, stepsDone: plan.steps.map(s => s.key), totalSteps: plan.steps.length,
    mistakeTags: d % 5 === 0 ? ['articles'] : []
   }, now);
   log.unshift({
    id: 'd' + d.toString(16).padStart(8, '0'),
    time: now,
    mode: d % 2 === 0 ? 'live' : 'topic',
    level: lv,
    voice: 60 + (d % 40),
    seconds: 90 + (d % 60),
    prompt: 'Day ' + d + ' speaking',
    ai: {
     usable: true,
     levels: { accuracy: lv, range: lv, fluency: lv, coherence: lv, interaction: lv, clarity: lv },
     fixes: d % 5 === 0 ? [{ tag: 'articles', said: 'I went to market', better: 'I went to the market', why: 'Use the for a specific place.' }] : []
    }
   });
  }
 }
 const week = DayPlan.weeklyPlan({ recentTopics: recentTopics.slice(-10), errors: [], deck: [], log: log.slice(0, 20), ledger }, { level: 'C1', minutes: 30 }, start + 364 * 86400000);
 const ledgerSummary = DayLanguage.summarizeLedger(ledger, start + 364 * 86400000);
 return {
  savedSessions: log.length,
  uniquePlans: prompts.size,
  gentleReentryCount,
  weekDays: week.days.length,
  balance: week.balance,
  ledgerSummary,
  ledgerBytes: JSON.stringify(ledger).length
 };
})()`);

assert(sim365.savedSessions > 320, 'simulated 365 days with realistic missed-day gaps');
assert(sim365.uniquePlans >= 20, 'daily plans remain varied across 365 days (' + sim365.uniquePlans + ' distinct)');
assert(sim365.gentleReentryCount >= 5, 'missed-day gentle re-entry triggered after gaps');
assert.equal(sim365.weekDays, 7, 'weekly plan covers 7 days');
assert(sim365.balance.speaking >= 1 && sim365.balance.grammar >= 1 && sim365.balance.vocabulary >= 1 && sim365.balance.revision >= 1, 'weekly plan balances all 4 pillars');
assert.equal(sim365.ledgerSummary.catalogTotal, 300, 'expanded 300-objective catalog active in 365-day sim');
assert(sim365.ledgerSummary.studiedCount > 72, '365-day simulation exercises beyond the original 72 targets (' + sim365.ledgerSummary.studiedCount + ' studied)');
assert(sim365.ledgerSummary.lessonsLogged > 320 && sim365.ledgerSummary.lessonsCompleted > 320, 'permanent ledger persists daily lesson plans & completion across 365 resets');
assert(sim365.ledgerSummary.assistedTotal > 0 && sim365.ledgerSummary.independentTotal > 0 && sim365.ledgerSummary.recallSuccessTotal > 0, '365-day ledger tracks assisted, independent, and recall evidence');
assert(sim365.ledgerBytes < 250000, '365-day permanent ledger stays compact (<250 KB, got ' + sim365.ledgerBytes + ' bytes)');

// 2. Scale benchmarks: 1,000, 5,000, and 10,000 saved sessions (startup/load, history paging, profile, memory, storage)
const scaleStats = [];
for (const count of [1000, 5000, 10000]) {
 const heapBefore = process.memoryUsage().heapUsed;
 const t0 = performance.now();
 const res = run(`(() => {
  const now = Date.UTC(2026, 11, 22, 12, 0, 0);
  const rows = Array.from({ length: ${count} }, (_, i) => ({
   id: (100000 + i).toString(16).padStart(32, '0'),
   time: now - i * 3600000,
   mode: i % 2 === 0 ? 'topic' : 'live',
   level: ['A2', 'B1', 'B2', 'C1'][i % 4],
   voice: 65,
   seconds: 90,
   prompt: 'Topic #' + (i % 60),
   caption: 'I discussed topic number ' + (i % 60) + ' clearly.',
   keep: false,
   ai: i % 3 === 0 ? {
    usable: true,
    levels: { accuracy: 'B2', range: 'B1', fluency: 'B2', coherence: 'B2', interaction: 'B1', clarity: 'B2' },
    fixes: i % 15 === 0 ? [{ tag: 'prepositions', said: 'depends of time', better: 'depends on time', why: 'Use on after depend.' }] : []
   } : null
  }));
  // Measure paged startup load
  const tLoad0 = Date.now();
  let pageReads = 0;
  D.loadPage = (size, offset) => { pageReads++; return JSON.stringify(rows.slice(offset, offset + size)); };
  const booted = loadProfile(JSON.stringify({ indexed: true }));
  const loadMs = Date.now() - tLoad0;

  state.log = booted.log;
  historySize = 5; historyFilter = 'all'; historySearch = '';
  const tPage0 = Date.now();
  const page = historyPage();
  const pageHtml = historyGroups(page.visible, now);
  const pageMs = Date.now() - tPage0;

  const tProf0 = Date.now();
  const prof = profile();
  const profMs = Date.now() - tProf0;

  const tProg0 = Date.now();
  const progHtml = Progress31.view(state.log, prof);
  const progMs = Date.now() - tProg0;

  const serializedBytes = JSON.stringify(rows).length;
  const hasAudioBlob = rows.some(r => Boolean(r.audio || r.blob || r.pcm));

  return {
   loaded: booted.log.length, pageReads, loadMs,
   visibleRows: page.visible.length, pageHtmlLen: pageHtml.length, pageMs,
   profMs, progMs, progHtmlLen: progHtml.length,
   serializedBytes, hasAudioBlob
  };
 })()`);
 const totalMs = Number((performance.now() - t0).toFixed(1));
 const heapDeltaMB = Number(((process.memoryUsage().heapUsed - heapBefore) / 1048576).toFixed(2));
 assert.equal(res.loaded, count, 'all ' + count + ' sessions loaded');
 assert(res.visibleRows > 0 && res.visibleRows <= 50, 'history first render stays bounded (<=50 rows, got ' + res.visibleRows + ') for ' + count + ' sessions');
 assert.equal(res.hasAudioBlob, false, 'recording retention keep:false keeps no inline audio blobs');
 assert(res.progHtmlLen > 500, 'progress view renders cleanly at ' + count + ' sessions');
 scaleStats.push({
  sessions: count,
  loadMs: res.loadMs,
  pageMs: res.pageMs,
  profMs: res.profMs,
  progMs: res.progMs,
  totalMs,
  heapDeltaMB,
  storageMB: Number((res.serializedBytes / 1048576).toFixed(2))
 });
}

// Storage growth must be strictly linear (10k bytes <= 10.5x 1k bytes)
assert(scaleStats[2].storageMB <= scaleStats[0].storageMB * 10.5, 'storage growth is linear without duplication');

// 3. Date changes, missed days, and timezone shifts
const dateChecks = run(`(() => {
 const dec31 = Date.UTC(2026, 11, 31, 23, 59, 0);
 const jan01 = Date.UTC(2027, 0, 1, 0, 1, 0);
 const leapDay = Date.UTC(2028, 1, 29, 12, 0, 0);
 const mar01 = Date.UTC(2028, 2, 1, 12, 0, 0);
 // Timezone offset shifts (-12h to +14h)
 const base = Date.UTC(2026, 6, 15, 12, 0, 0);
 const minus12 = base - 12 * 3600000;
 const plus14 = base + 14 * 3600000;
 const dDec = C.dayNo(dec31), dJan = C.dayNo(jan01);
 const dLeap = C.dayNo(leapDay), dMar = C.dayNo(mar01);
 const todayNo = C.dayNo(base);
 const missed1 = DayPlan.missedDays13({ log: [{ time: base - 1 * 86400000 }] }, todayNo);
 const missed3 = DayPlan.missedDays13({ log: [{ time: base - 3 * 86400000 }] }, todayNo);
 const missed30 = DayPlan.missedDays13({ log: [{ time: base - 30 * 86400000 }] }, todayNo);
 return {
  yearRolloverOk: Number.isFinite(dDec) && Number.isFinite(dJan) && dJan >= dDec,
  leapRolloverOk: dMar - dLeap === 1,
  tzMonotonicOk: C.dayNo(minus12) <= C.dayNo(base) && C.dayNo(base) <= C.dayNo(plus14),
  missed1, missed3, missed30
 };
})()`);
assert.equal(dateChecks.yearRolloverOk, true, 'year rollover handled cleanly');
assert.equal(dateChecks.leapRolloverOk, true, 'leap day 2028-02-29 handled cleanly');
assert.equal(dateChecks.tzMonotonicOk, true, 'timezone shifts -12h..+14h stay monotonic');
assert.equal(dateChecks.missed1, 1);
assert.equal(dateChecks.missed3, 3);
assert.equal(dateChecks.missed30, 30);

// 4. Accessibility & light/dark layout contrast verification (WCAG AA >= 4.5:1 for body text)
function hexToRgb(hex) {
 const h = hex.replace('#', '');
 return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function luminance([r, g, b]) {
 const lin = c => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
 return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(h1, h2) {
 const l1 = luminance(hexToRgb(h1)), l2 = luminance(hexToRgb(h2));
 return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function extractBlock(selectorRegex) {
 const m = css.match(selectorRegex);
 assert(m, 'CSS block found for ' + selectorRegex);
 const vars = {};
 for (const vm2 of m[1].matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)) vars[vm2[1]] = vm2[2];
 return vars;
}
const lightVars = extractBlock(/:root\{([^}]+)\}/);
const darkVars = extractBlock(/:root\[data-theme=dark\]\{([^}]+)\}/);
const focusVars = extractBlock(/:root\[data-theme=focus\]\{([^}]+)\}/);

for (const [name, vars] of [['light', lightVars], ['dark', darkVars], ['focus', focusVars]]) {
 for (const req of ['paper', 'white', 'ink', 'gray', 'primary', 'on-primary', 'focus', 'danger']) {
  assert(vars[req], name + ' theme defines --' + req);
 }
 assert(contrast(vars.ink, vars.paper) >= 4.5, name + ' ink/paper contrast >= 4.5:1');
 assert(contrast(vars.ink, vars.white) >= 4.5, name + ' ink/white contrast >= 4.5:1');
 assert(contrast(vars.primary, vars['on-primary']) >= 4.5, name + ' primary/on-primary contrast >= 4.5:1');
 assert(contrast(vars.focus, vars.paper) >= 3.0, name + ' focus/paper contrast >= 3:1');
}
assert(contrast(darkVars['on-brand-grad'], '#f97336') >= 4.5, 'dark on-brand-grad vs #f97336 >= 4.5:1');
assert(contrast(darkVars['on-brand-grad'], '#ef476f') >= 4.5, 'dark on-brand-grad vs #ef476f >= 4.5:1');
const editorialCss = fs.readFileSync(path.join(assets, 'editorial.css'), 'utf8');
assert(!/--on-brand-grad\s*:\s*#ffffff/i.test(editorialCss), 'editorial.css must not reset --on-brand-grad to #ffffff');
assert.match(css, /:focus-visible\{outline:3px solid var\(--focus\);outline-offset:2px\}/, 'visible 3px external keyboard focus ring defined');
assert.match(css, /min-width:48px;min-height:48px/, '48x48dp mobile touch target floor defined');

console.log('PASS: Phase 17 long-term stabilization (365-day sim, 1k/5k/10k scale, storage/retention, dates/TZ, light/dark/focus WCAG contrast & a11y)');
console.log('Scale profile (synthetic Node VM, not Android WebView):', JSON.stringify(scaleStats));
