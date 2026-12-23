'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');

function loadEnv() {
 const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, Map, WeakSet, WeakMap, RegExp, Error, Number, String, Boolean,
  phraseText: s => String(s || '').toLowerCase().replace(/[^a-z0-9'\s]+/g, ' ').replace(/\s+/g, ' ').trim(),
  normalPhrase: s => String(s || '').toLowerCase().replace(/[^a-z0-9'\s]+/g, ' ').replace(/\s+/g, ' ').trim(),
  esc: s => String(s || ''),
  document: { addEventListener() {} },
  state: { journal: { since: 0, reviews: [], brain: { notes: [], results: [] } }, log: [], level: 'B2' }
 };
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'course.js'), 'utf8'), sandbox, { filename: 'course.js' });
 vm.runInContext('var C = Course; this.C = Course;', sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'coach22.js'), 'utf8'), sandbox, { filename: 'coach22.js' });
 return sandbox;
}

const sb = loadEnv();

// 1. Identify passive vocabulary (understood/recognized/recalled but rarely spoken)
{
 const mockProfile = {
  deck: [
   { phrase: 'weigh up', meaning: 'compare alternatives carefully', stage: 2, lapses: 0, contexts: 0, evidence22: { stage: 'recall', last: null } },
   { phrase: 'feasible', meaning: 'possible with available resources', stage: 1, lapses: 1, contexts: 0, evidence22: { stage: 'recognition', last: null } },
   { phrase: 'on balance', meaning: 'overall after considering points', stage: 4, lapses: 0, contexts: 2, evidence22: { stage: 'spontaneous', last: 20500 } }
  ],
  personalWords22: []
 };
 const passive = sb.passiveVocabulary15(mockProfile);
 assert.strictEqual(passive.length, 2, 'only recognized/recalled un-spoken phrases are passive');
 assert.strictEqual(passive[0].phrase, 'weigh up');
 assert.strictEqual(passive[1].phrase, 'feasible');
 assert(!passive.some(x => x.phrase === 'on balance'), 'spontaneously spoken phrase is active, not passive');
}

// 2. Detect repeated dependence on simple vocabulary & suggest collocations/patterns
{
 const rows = [
  { mode: 'topic', flagged: false, caption: 'The new schedule is very good and solved a big problem for us.' },
  { mode: 'live', flagged: false, turns: [{ who: 'input', text: 'I think remote work is very good, though commuting is a big problem.' }] },
  { mode: 'topic', flagged: false, caption: 'We had a very good outcome after we thought carefully.' }
 ];
 const overused = sb.simpleVocabDependence15(rows);
 assert(overused.length >= 2, 'detects repeated dependence on simple vocabulary across sessions');
 const vg = overused.find(x => x.simple === 'very good');
 assert(vg && vg.sessions === 3 && vg.upgrades.includes('highly effective') && vg.pattern.length > 5);
 const bp = overused.find(x => x.simple === 'big problem');
 assert(bp && bp.sessions === 2 && bp.upgrades.includes('a pressing issue'));
}

// 3. Adaptive spaced repetition intervals tighten on lapses and extend on multi-day independent use
{
 assert(sb.adaptiveInterval15(4, 2, 0) < sb.adaptiveInterval15(4, 0, 0), 'repeated lapses tighten spacing interval');
 assert(sb.adaptiveInterval15(4, 0, 2) > sb.adaptiveInterval15(4, 0, 0), 'multi-day independent use extends spacing interval');
}

// 4. Delayed recall task withholds hints & model answers and requires an unfamiliar situation
{
 const task = sb.delayedRecallTask15({ phrase: 'strike a balance', meaning: 'reconcile competing needs' }, ['work', 'travel']);
 assert.strictEqual(task.domain, 'community', 'selects unfamiliar domain not in usedContexts');
 assert.strictEqual(task.hint, '', 'no hint leaked');
 assert.strictEqual(task.modelAnswer, null, 'no model answer leaked');
 assert.strictEqual(task.showAnswer, false);
 assert(!task.prompt.toLowerCase().includes('strike a balance'), 'prompt does not give away target phrase');
}

// 5. Personalized grammar practice generated from actual mistakes (excludes mastered & dismissed, no model answer)
{
 const drills = sb.personalizedGrammarDrill15({
  mastered: ['past tense'],
  dismissedTags: ['articles'],
  errors: [
   { tag: 'past tense', said: 'I go', better: 'I went', strictMastered: true, due: 100, count: 3 },
   { tag: 'articles', said: 'a hour', better: 'an hour', strictMastered: false, due: 100, count: 4 },
   { tag: 'present perfect', said: 'I live here since 2020', better: 'I have lived here since 2020', strictMastered: false, due: 100, count: 3 }
  ]
 });
 assert.strictEqual(drills.length, 1);
 assert.strictEqual(drills[0].tag, 'present perfect');
 assert.strictEqual(drills[0].modelAnswer, null);
 assert.strictEqual(drills[0].hint, '');
}

// 6. Recognition exercises alone NEVER award mastery; mastery requires independent use across >=2 days & >=2 contexts
{
 assert.strictEqual(sb.canAwardMastery15({ stage: 'recognition', independentDays: 5, distinctContexts: 5 }), false);
 assert.strictEqual(sb.canAwardMastery15({ recognitionOnly: true, independentDays: 3, distinctContexts: 3 }), false);
 assert.strictEqual(sb.canAwardMastery15({ assistedOnly: true, independentDays: 3, distinctContexts: 3 }), false);
 assert.strictEqual(sb.canAwardMastery15({ stage: 'spontaneous', independentDays: 1, distinctContexts: 2 }), false);
 assert.strictEqual(sb.canAwardMastery15({ stage: 'spontaneous', independentDays: 2, distinctContexts: 1 }), false);
 assert.strictEqual(sb.canAwardMastery15({ stage: 'spontaneous', independentDays: 2, distinctContexts: 2 }), true);
}

console.log('PASS: Phase 15 active vocabulary & grammar (passive vocab detection, simple-vocab overuse & collocations, adaptive SRS, hint-free unfamiliar delayed recall, personalized grammar drills, strict non-recognition mastery)');
