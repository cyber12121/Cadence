'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
if (!scripts.includes('murphy.js')) {
 const gi = scripts.indexOf('grammar.js');
 scripts.splice(gi >= 0 ? gi : 0, 0, 'murphy.js');
}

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

// 1. Curriculum expansion beyond 72 targets with stable legacy IDs preserved
const catalogInfo = run(`(() => {
 const all = DayLanguage.listObjectives();
 const legacyIds = ['A1-0-0', 'A2-1-3', 'B1-0-0', 'B2-1-4', 'C1-0-5', 'C2-1-5'];
 const expandedIds = ['A1-2-0', 'A2-3-2', 'B1-2-3', 'B2-3-4', 'C1-2-5', 'C2-3-5'];
 return {
  size: DayLanguage.catalogSize(),
  uniqueIds: new Set(all.map(x => x.id)).size,
  allLegacyPresent: legacyIds.every(id => Boolean(DayLanguage.getObjective(id))),
  allExpandedPresent: expandedIds.every(id => Boolean(DayLanguage.getObjective(id)))
 };
})()`);
assert.equal(catalogInfo.size, 300, 'expanded catalog holds 300 stable objectives (beyond 72)');
assert.equal(catalogInfo.uniqueIds, 300, 'every learning objective ID is unique');
assert.equal(catalogInfo.allLegacyPresent, true, 'all 72 legacy objective IDs remain stable');
assert.equal(catalogInfo.allExpandedPresent, true, 'expanded weeks 2-3 objectives exist across A1-C2');

// 2. Permanent ledger tracks first exposure, subsequent practice, assisted vs independent, recall, forgotten, mistakes, mastery & review dates
const ledgerTrack = run(`(() => {
 const DAY = 86400000;
 const t0 = Date.UTC(2026, 0, 5, 10, 0, 0);
 let lang = {};
 let ledger = DayLanguage.cleanLedger(null);
 const id = 'B2-2-3';
 // First exposure
 lang = DayLanguage.record(lang, id, 'introduced', t0);
 ledger = DayLanguage.recordLedger(ledger, id, 'introduced', t0, '', lang);
 // Assisted usage
 lang = DayLanguage.record(lang, id, 'assisted', t0 + 2 * DAY, 'work');
 ledger = DayLanguage.recordLedger(ledger, id, 'assisted', t0 + 2 * DAY, 'work', lang);
 // Independent usage
 lang = DayLanguage.record(lang, id, 'independent', t0 + 5 * DAY, 'work');
 ledger = DayLanguage.recordLedger(ledger, id, 'independent', t0 + 5 * DAY, 'work', lang);
 // Recall success
 lang = DayLanguage.record(lang, id, 'recalled', lang[id].dueAt, 'travel');
 ledger = DayLanguage.recordLedger(ledger, id, 'recalled', lang[id].at, 'travel', lang);
 // Lapse (forgotten)
 const lapseAt = lang[id].at + 4 * DAY;
 lang = DayLanguage.record(lang, id, 'again', lapseAt);
 ledger = DayLanguage.recordLedger(ledger, id, 'again', lapseAt, '', lang);
 // Recurring mistakes across 2 sessions
 ledger = DayLanguage.observeLedger(ledger, {
  time: t0 + DAY, mode: 'topic', voice: 40, caption: 'I depends of the schedule every week.',
  ai: { usable: true, corrections: [{ kind: 'grammar', tag: 'prepositions', said: 'depends of', better: 'depends on' }] }
 }, [], lang);
 ledger = DayLanguage.observeLedger(ledger, {
  time: t0 + 4 * DAY, mode: 'topic', voice: 40, caption: 'It depends of how much time we have.',
  ai: { usable: true, corrections: [{ kind: 'grammar', tag: 'prepositions', said: 'depends of', better: 'depends on' }] }
 }, [], lang);
 return { entry: ledger.objectives[id], summary: DayLanguage.summarizeLedger(ledger, lapseAt) };
})()`);
assert.equal(ledgerTrack.entry.id, 'B2-2-3');
assert(ledgerTrack.entry.lastAt > ledgerTrack.entry.firstAt, 'tracks first exposure separately from subsequent practice');
assert.equal(ledgerTrack.entry.exposures, 5);
assert.equal(ledgerTrack.entry.assistedCount, 1);
assert.equal(ledgerTrack.entry.independentCount, 1);
assert.equal(ledgerTrack.entry.recallSuccess, 1);
assert.equal(ledgerTrack.entry.lapses, 1);
assert.equal(ledgerTrack.entry.forgotten, true, 'marks lapsed item as forgotten');
assert(ledgerTrack.entry.dueAt > ledgerTrack.entry.lastAt, 'tracks next review date');
assert.equal(ledgerTrack.entry.history.length, 5, 'tracks mastery progression history');
assert(ledgerTrack.summary.forgottenIds.includes('B2-2-3'));
assert(ledgerTrack.summary.recurringMistakes.some(m => m.tag === 'prepositions' && m.sessions === 2));

// 3. Persistent daily lesson history survives daily resets of dayLesson
const resetCheck = run(`(() => {
 let ledger = DayLanguage.cleanLedger(null);
 ledger = DayLanguage.recordLessonLedger(ledger, {
  date: '2026-06-10', theme: 'Vocabulary and collocations', level: 'B2', minutes: 30, singleFocus: true,
  objectiveIds: ['B2-0-0', 'B2-0-3'], stepsDone: ['learn', 'live', 'surprise', 'retry'], totalSteps: 4
 }, Date.UTC(2026, 5, 10, 18, 0, 0));
 ledger = DayLanguage.recordLessonLedger(ledger, {
  date: '2026-06-11', theme: 'Grammar in conversation', level: 'B2', minutes: 30, singleFocus: true,
  objectiveIds: ['B2-2-5'], stepsDone: ['learn', 'live'], totalSteps: 4
 }, Date.UTC(2026, 5, 11, 18, 0, 0));
 // Simulate daily reset of dayLesson on a later date
 const resetDay = DayFlow.clean({ date: '2026-06-10', steps: [{ key: 'learn', status: 'done', minutes: 6 }], ids: ['B2-0-0'] });
 return { resetSteps: resetDay.steps.length, lessonsCount: ledger.lessons.length, completedCount: ledger.lessons.filter(l => l.completed).length, firstDate: ledger.lessons[0].date, secondDate: ledger.lessons[1].date };
})()`);
assert.equal(resetCheck.resetSteps, 0, 'dayLesson resets cleanly on a new calendar day');
assert.equal(resetCheck.lessonsCount, 2, 'permanent ledger retains both prior daily lessons across daily resets');
assert.equal(resetCheck.completedCount, 1);
assert.equal(resetCheck.firstDate, '2026-06-11');
assert.equal(resetCheck.secondDate, '2026-06-10');

// 4. Historical ledger evidence drives future daily lessons while preserving single-focus focusDay
const adaptivePick = run(`(() => {
 const mon = Date.UTC(2026, 5, 15, 10, 0, 0); // Monday -> Vocabulary and collocations ([0, 3])
 let lang = DayLanguage.record({}, 'B2-2-3', 'introduced', mon - 5 * 86400000);
 let ledger = DayLanguage.recordLedger(null, 'B2-2-3', 'again', mon - 2 * 86400000, '', lang);
 const focused = DayLanguage.focused({ level: 'B2', minutes: 30, difficulty: 'right' }, lang, [], [], mon, ledger);
 const base = DayPlan.build({ log: [], errors: [], deck: [], ledger }, { level: 'B2', target: 'C1', minutes: 30, focus: 'fluency' }, null, mon);
 const single = DayPlan.focusDay(base, focused, mon);
 return { containsOld: focused.pack.some(x=>x.id==='B2-2-3'), singleFocus: single.singleFocus, stepCount: single.steps.length, ledgerForgotten: base.ledgerSummary.forgottenIds.length };
})()`);
assert.equal(adaptivePick.containsOld,false,'fresh daily material is separate from revision');
assert.equal(adaptivePick.singleFocus, true, 'single-focus daily lesson design is preserved');
assert.equal(adaptivePick.stepCount, 4, '4-step single-focus flow preserved');
assert.equal(adaptivePick.ledgerForgotten, 1);

// 5. Legacy backup compatibility: old backup with language but no ledger seeds ledger automatically
const legacyBackup = run(`(() => {
 const t = Date.UTC(2026, 5, 1, 10, 0, 0);
 const j = journal({ language: { 'B1-0-0': { stage: 'independent', at: t, dueAt: t + 30 * 86400000, context: '123' } } });
 return { hasLedger: Boolean(j.ledger), seeded: j.ledger?.objectives?.['B1-0-0'] || null };
})()`);
assert.equal(legacyBackup.hasLedger, true);
assert.equal(legacyBackup.seeded.stage, 'independent');
assert.equal(legacyBackup.seeded.independentCount, 1);
assert.equal(legacyBackup.seeded.firstAt, Date.UTC(2026, 5, 1, 10, 0, 0));


assert(run(`['A1','A2','B1','B2','C1','C2'].every(level=>[15,30,45,60].every(minutes=>{
 const {pack}=DayLanguage.focused({level,minutes},{},[],[],Date.now(),{});
 return pack.length===6&&new Set(pack.map(x=>x.term.toLowerCase())).size===6&&
  pack.every((x,i)=>i%2?['Phrase','Collocation','Phrasal verb','Connector'].includes(x.kind):x.kind==='Vocabulary');
}))`),'six unique alternating targets at every level and duration');
const roundTrip=run(`(() => {
 const ledger=DayLanguage.recordLessonLedger(null,{date:'2026-12-22',theme:'Words and expressions',singleFocus:true,
  objectiveIds:['B1-0-0'],stepsDone:['learn'],stepsSkipped:[],totalSteps:4});
 const restored=DayLanguage.cleanLedger(JSON.parse(JSON.stringify(ledger)));
 return JSON.stringify({...ledger.lessons[0]})===JSON.stringify({...restored.lessons[0]});
})()`);
assert(roundTrip,'compact lesson restores all fields');
const preview = run(`(() => {
 const now = new Date(2026,11,22,12).getTime();
 const cfg={level:'B1',target:'B2',minutes:15,difficulty:'right'};
 const lesson=DayLanguage.focused(cfg,{},[],[],now);
 const base=DayPlan.build({log:[],errors:[],deck:[]},cfg,null,now);
 const plan=DayPlan.focusDay(base,lesson,now);
 const html=DayView.card(plan);
 const ids=lesson.pack.map(x=>x.id);
 const memory=DayLanguage.record({},ids[0],'understood',now);
 const resumed=DayLanguage.focused(cfg,memory,ids,[],now);
 const review=DayView.card(DayPlan.focusDay(base,{...lesson,recall:true},now));
 const extended=DayLanguage.focused({...cfg,minutes:30},{},[],[],now);
 return {stable:resumed.pack.map(x=>x.id).join()===ids.join(),
  compact:ids.length===6&&html.includes('3 new words')&&html.includes(lesson.pack[1].term),
  example:html.split(lesson.pack[0].example).length===2,
  hidden:!review.includes('id="dayLanguage"'),
  mixed:extended.pack.length===6&&extended.pack.every((x,i)=>i%2?['Phrase','Collocation','Phrasal verb','Connector'].includes(x.kind):x.kind==='Vocabulary'),
  complete:DayLanguage.listObjectives().filter(x=>x.week>=4).every(x=>x.example.toLowerCase().includes(x.term.toLowerCase())&&x.meaning)};
})()`);
for(const [key,value] of Object.entries(preview))assert(value,'Today preview: '+key);
console.log('PASS: Phase 12.5 permanent learning ledger (300 stable objectives, full exposure/assisted/independent/recall/forgotten/mistake tracking, persistence across daily resets, ledger-driven single-focus lessons, legacy backup compatibility)');
