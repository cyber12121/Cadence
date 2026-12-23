'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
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
const run = code => vm.runInContext(code, ctx);

// 1. Monthly comparable benchmark: tracks 5 speaking axes, excludes assisted/uncertain, marks CEFR as practice estimate only
const benchResult = run(`(() => {
 const now = Date.UTC(2026, 11, 22, 12, 0, 0);
 const day = n => now - n * 86400000;
 const mk = (id, age, levels, extra = {}) => ({
  id: 's' + id, time: day(age), mode: 'topic', level: 'B1', voice: 75, seconds: 90,
  ai: { usable: true, levels }, ...extra
 });
 const rows = [
  mk(1, 2, { accuracy: 'B2', range: 'B2', fluency: 'B1', coherence: 'B2', interaction: 'B1', clarity: 'B1' }),
  mk(2, 3, { accuracy: 'C2', range: 'C2', fluency: 'C2', coherence: 'C2', interaction: 'C2', clarity: 'C2' }, { usedHint: true }),
  mk(3, 4, { accuracy: 'C1', range: 'C1', fluency: 'C1', coherence: 'C1', interaction: 'C1', clarity: 'C1' }, { uncertainTranscript: true }),
  mk(4, 30, { accuracy: 'B1', range: 'B1', fluency: 'B1', coherence: 'B1', interaction: 'B1', clarity: 'B1' }),
  mk(5, 32, { accuracy: 'A2', range: 'A2', fluency: 'A2', coherence: 'A2', interaction: 'A2', clarity: 'A2' }, { mode: 'live' })
 ];
 return Progress31.monthlyBenchmark16(rows, now);
})()`);

assert.deepEqual([...benchResult.axes], ['accuracy', 'range', 'fluency', 'coherence', 'interaction']);
assert.equal(benchResult.comparable, true, 'finds comparable monthly independent baseline');
assert.equal(benchResult.excludedAssisted, 1, 'assisted session excluded from benchmark');
assert.equal(benchResult.excludedUncertain, 1, 'uncertain transcript session excluded from benchmark');
assert.equal(benchResult.current.scores.accuracy, 'B2', 'assisted C2 did not inflate latest estimate');
assert.equal(benchResult.baseline.scores.accuracy, 'B1', 'comparable 30-day topic baseline selected over non-comparable live session');
assert.equal(benchResult.deltas.accuracy, 1);
assert.equal(benchResult.deltas.range, 1);
assert.equal(benchResult.deltas.fluency, 0);
assert.equal(benchResult.deltas.coherence, 1);
assert.equal(benchResult.deltas.interaction, 0);
assert.deepEqual([...benchResult.improvedAxes], ['accuracy', 'range', 'coherence']);
assert.equal(benchResult.estimateOnly, true);
assert.match(benchResult.notice, /practice estimates only/i);
assert.equal(benchResult.evidence.spanDays, 28);

// 2. Anti-inflation guard: assisted-only or mismatched sessions never produce a comparable benchmark
const noInflation = run(`(() => {
 const now = Date.UTC(2026, 11, 22, 12, 0, 0);
 const day = n => now - n * 86400000;
 const rows = [
  { id: 'a1', time: day(1), mode: 'topic', level: 'B1', voice: 60, usedHint: true, ai: { usable: true, levels: { accuracy: 'C1', range: 'C1', fluency: 'C1', coherence: 'C1', interaction: 'C1' } } },
  { id: 'a2', time: day(25), mode: 'live', level: 'B1', seconds: 90, ai: { usable: true, levels: { accuracy: 'B1', range: 'B1', fluency: 'B1', coherence: 'B1', interaction: 'B1' } } }
 ];
 return Progress31.monthlyBenchmark16(rows, now);
})()`);
assert.equal(noInflation.comparable, false, 'assisted or mismatched sessions cannot form a comparable benchmark');
assert.equal(noInflation.improvedAxes.length, 0);

// 3. Weekly learning summary: separates independent vs assisted, surfaces weaknesses, plateau, evidence & next actions
const weekly = run(`(() => {
 const now = Date.UTC(2026, 11, 22, 12, 0, 0);
 const day = n => now - n * 86400000;
 const flat = { accuracy: 'B1', range: 'B1', fluency: 'B1', coherence: 'B1', interaction: 'B1', clarity: 'B1' };
 const rows = [
  { id: 'w1', time: day(1), mode: 'topic', level: 'B1', voice: 120, ai: { usable: true, levels: flat } },
  { id: 'w2', time: day(2), mode: 'shadow', level: 'B1', voice: 90, ai: { usable: true, shadow: true } },
  { id: 'w3', time: day(3), mode: 'topic', level: 'B1', voice: 60, usedHint: true, ai: { usable: true, levels: flat } },
  { id: 'w4', time: day(10), mode: 'topic', level: 'B1', voice: 110, ai: { usable: true, levels: flat } },
  { id: 'w5', time: day(22), mode: 'topic', level: 'B1', voice: 100, ai: { usable: true, levels: flat } }
 ];
 const p = {
  weaknesses: [{ tag: 'present perfect vs past simple' }],
  forgottenSkills: [{ tag: 'articles' }],
  errors: [{ tag: 'present perfect vs past simple', count: 3, mastered: false }],
  deck: []
 };
 return Progress31.weeklySummary16(rows, p, now);
})()`);
assert.equal(weekly.current.independentCount, 1, 'counts only unassisted speaking sessions as independent');
assert.equal(weekly.current.assistedCount, 2, 'counts shadow and hinted sessions as assisted');
assert.equal(weekly.plateau, true, 'detects plateau across >=3 flat comparable samples');
assert(weekly.persistentWeaknesses.includes('present perfect vs past simple'));
assert(weekly.forgottenSkills.includes('articles'));
assert(weekly.evidence.length >= 1 && /unassisted/i.test(weekly.evidence.join(' ')));
assert(weekly.nextActions.length >= 2 && weekly.nextActions.some(a => /articles/i.test(a)));
assert.equal(weekly.estimateOnly, true);

// 4. Human calibration fixtures & evaluation criteria
const calChecks = run(`(() => {
 const fixtures = Progress31.calibrationFixtures16;
 const passB2 = Progress31.evaluateCalibration16(
  fixtures.find(f => f.id === 'cal-b2-tradeoff'),
  { accuracy: 'B2', range: 'B2', fluency: 'B2', coherence: 'B2', interaction: 'B2' }
 );
 const failInflatedA2 = Progress31.evaluateCalibration16(
  fixtures.find(f => f.id === 'cal-a2-routine'),
  { accuracy: 'C1', range: 'C1', fluency: 'C1', coherence: 'C1', interaction: 'C1' }
 );
 const passAssistedGuard = Progress31.evaluateCalibration16(
  fixtures.find(f => f.id === 'cal-assisted-guard'),
  { countedInBenchmark: false }
 );
 const failAssistedGuard = Progress31.evaluateCalibration16(
  fixtures.find(f => f.id === 'cal-assisted-guard'),
  { countedInBenchmark: true }
 );
 return { count: fixtures.length, passB2, failInflatedA2, passAssistedGuard, failAssistedGuard };
})()`);
assert(calChecks.count >= 5, 'includes A2/B1/B2/C1 plus anti-inflation calibration fixtures');
assert.equal(calChecks.passB2.pass, true);
assert.equal(calChecks.failInflatedA2.pass, false, 'rejects inflated C1 rating on A2 calibration sample');
assert.equal(calChecks.passAssistedGuard.pass, true);
assert.equal(calChecks.failAssistedGuard.pass, false, 'rejects counting assisted sample in independent benchmark');

// 5. Progress31.view renders Benchmark & next actions card with estimate-only notice
const htmlOut = run(`Progress31.view([], { errors: [], deck: [], weaknesses: [], forgottenSkills: [] })`);
assert.match(htmlOut, /Benchmark & next actions/);
assert.match(htmlOut, /Independent vs assisted/);
assert.match(htmlOut, /CEFR levels are practice estimates only/);

console.log('PASS: Phase 16 progress & assessment (weekly summary, monthly 5-axis comparable benchmark, independent vs assisted split, plateau/evidence/next actions, human calibration fixtures)');
