'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const DAY = 86400000;
const now = Date.UTC(2026, 11, 22, 12, 0, 0);

function makeEnv() {
 let stored = '';
 const els = {};
 const makeEl = id => ({ id, innerHTML: '', value: '', textContent: '', style: {}, className: '', dataset: {}, focus() {}, querySelectorAll: () => [], querySelector: () => null });
 const doc = {
  getElementById: id => (els[id] ||= makeEl(id)),
  querySelector: () => null,
  querySelectorAll: () => [],
  body: { className: '', dataset: {} },
  documentElement: { style: { setProperty() {} } },
  addEventListener() {}
 };
 const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, Map, WeakSet, WeakMap, RegExp, Error, Number, String, Boolean, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
  setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
  window: {}, document: doc, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  D: {
   save: s => { stored = s; return true; },
   load: () => stored,
   session: () => '{}'
  },
  $: id => doc.getElementById(id),
  esc: s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  fmt: t => new Date(t).toISOString().slice(0, 10),
  short: s => s + 's',
  btn: (a, l, c = '', i = '', v = '') => `<button data-a="${a}" data-v="${v}">${l}</button>`,
  line: (t, s, i, a, v = '') => `<div data-a="${a}" data-v="${v}">${t}:${s}</div>`,
  dataLine: (k, v) => `<div><span>${k}</span><span>${v}</span></div>`,
  section: t => `<h3>${t}</h3>`,
  eyebrow: t => `<small>${t}</small>`,
  fold: (id, t, s, b) => `<details id="${id}"><summary>${t} ${s}</summary>${b}</details>`,
  group: b => `<div>${b}</div>`,
  list: b => `<div>${b}</div>`,
  box: b => `<div>${b}</div>`,
  pil: b => `<span>${b}</span>`,
  header: t => `<h1>${t}</h1>`,
  metrics: m => `<div>${m.length}</div>`,
  sheet: (t, b, f) => { els._sheet = { title: t, body: b, foot: f }; },
  hide: () => {},
  render: () => {},
  toast: () => {},
  send: () => {},
  go: () => {},
  feel: () => {},
  persist: () => true,
  isFeedback: r => r?.mode === 'feedback',
  typed28: r => r?.captionBy === 'Typed',
  phraseText: s => String(s || '').toLowerCase().replace(/[^a-z0-9'\s]+/g, ' ').replace(/\s+/g, ' ').trim(),
  journalWords20: () => {},
  usageByPhrase: () => new Map(),
  wordStage: (w, u) => u?.verdict === 'fits' ? 'independent' : w.stage > 0 ? 'recall' : 'new',
  patternsIn22: () => [],
  cleanSkillOutcomes22: v => v || {},
  cleanSeen: v => v || {},
  parseWeek: v => v || null,
  restorePapers: v => Array.isArray(v) ? v : [],
  bookState: v => v || { done: [], last: 0, dismissed: [], recommendations: {} },
  validDays20: v => Array.isArray(v) ? v : [],
  validProvider: () => true,
  storedMode: () => true,
  curriculum: () => ({ next: null }),
  learnerCard: () => '',
  programPanel: () => '',
  learningRoute: () => '',
  feedbackButton: () => '',
  masteryCard: () => '',
  soundCard: () => '',
  repetitionCard22: () => '',
  vocabularyStages22: [['New'], ['Recognised'], ['Recalled'], ['Used']],
  wordEvidence22: () => ({ stage: 0 }),
  page: 'tutor',
  liveLevel: 'B2',
  item: null,
  filter: 0,
  nvidiaReady: false,
  state: {
   version: 1, level: 'B2', goal: 'work', setup: true,
   sharing: { google: false, geminiText: false, nvidia: false },
   grammar: { done: [5, 72], last: 5, dismissed: [], recommendations: {} },
   papers: [],
   studio: { exams: [] },
   log: [],
   journal: null
  }
 };
 sandbox.window = sandbox;
 vm.createContext(sandbox);
 for (const f of ['course.js', 'day-language.js', 'learning31.js', 'brain10.js', 'memory.js']) {
  vm.runInContext(fs.readFileSync(path.join(assets, f), 'utf8'), sandbox, { filename: f });
  if (f === 'course.js') vm.runInContext('var C = Course; this.C = Course;', sandbox);
 }
 vm.runInContext('this.Learning31 = Learning31; this.DayLanguage = DayLanguage;', sandbox);
 sandbox.state.journal = sandbox.journal({});
 return { sandbox, els };
}

function makeSession(id, time, opts = {}) {
 return {
  id, time, mode: opts.mode || 'topic', level: 'B2', goal: 'work',
  prompt: opts.prompt || 'Describe a work project.',
  seconds: 60, voice: 45, pauses: 1,
  usedHint: !!opts.usedHint, parent: opts.parent || '', edited: false, incomplete: false,
  repair: opts.repair || '', grade: opts.grade || '',
  ai: {
   usable: true,
   confidence: 'high',
   strength: opts.strength || 'Clear explanation of tradeoffs',
   focus: opts.focus || '',
   corrections: opts.corrections || [],
   phrases: opts.phrases || [],
   grammarUse: opts.grammarUse || [],
   wordUse: opts.wordUse || []
  }
 };
}

// 1. Unified learner profile + 5-band mastery distinction + linked evidence
{
 const { sandbox } = makeEnv();
 sandbox.state.journal.learning31 = sandbox.Learning31.clean({ interests: 'software engineering, cycling' });
 sandbox.state.journal.brain.notes = ['Preparing for staff engineer interviews'];
 sandbox.state.log = [
  // Articles: recurring mistake with linked vocab + Murphy unit 72 (done!)
  makeSession('11111111111111111111111111111111', now - 2 * DAY, {
   prompt: 'Explain a new product launch.',
   corrections: [{ tag: 'Articles', said: 'It took a hour', better: 'It took an hour', why: 'Vowel sound.' }],
   phrases: ['on balance', 'raise concerns']
  }),
  makeSession('22222222222222222222222222222222', now - 5 * DAY, {
   prompt: 'Discuss office tools.',
   corrections: [{ tag: 'articles', said: 'an useful tool', better: 'a useful tool', why: 'Consonant sound.' }],
   phrases: ['feasible']
  }),
  // Past tense: mastered 80 days ago -> should be detected as forgotten (retention decay)
  makeSession('33333333333333333333333333333333', now - 95 * DAY, {
   prompt: 'Talk about a past trip.',
   corrections: [{ tag: 'past tense', said: 'I go yesterday', better: 'I went yesterday', why: 'Past form.' }]
  }),
  makeSession('44444444444444444444444444444444', now - 85 * DAY, {
   prompt: 'Repair past tense 1', repair: 'past tense', grade: 'good'
  }),
  makeSession('55555555555555555555555555555555', now - 82 * DAY, {
   prompt: 'Repair past tense 2', repair: 'past tense', grade: 'good'
  }),
  makeSession('66666666666666666666666666666666', now - 80 * DAY, {
   prompt: 'Repair past tense 3', repair: 'past tense', grade: 'good'
  })
 ];
 // Also mark past tense in brain10 as solid with old due date so decay triggers
 sandbox.state.log.sort((a, b) => b.time - a.time);

 // Check 5-band helper directly
 assert.strictEqual(sandbox.masteryBand12({ stage: 'first_observation' }), 'recognition');
 assert.strictEqual(sandbox.masteryBand12({ stage: 'recalled', brainStage: 1 }), 'recall');
 assert.strictEqual(sandbox.masteryBand12({ stage: 'guided', guided: 1 }), 'assisted');
 assert.strictEqual(sandbox.masteryBand12({ stage: 'independent', wins: 1 }), 'independent');
 assert.strictEqual(sandbox.masteryBand12({ stage: 'mastered', strictMastered: true }), 'retained');
 assert.strictEqual(sandbox.masteryBand12({ stage: 'relapse', forgotten: true }), 'forgotten');

 const p = sandbox.profile('', now);
 // Unified profile fields
 assert(p.interests.includes('software engineering'), 'interests should include learning31 interests');
 assert(p.interests.includes('Preparing for staff engineer interviews'), 'interests should include local notes');
 // Deduplication: "Articles" and "articles" merged into single canonical entry
 const articleItems = p.skillLifecycle.filter(s => s.tag === 'articles');
 assert.strictEqual(articleItems.length, 1, 'canonical tags must not duplicate');
 // Weaknesses include articles, not duplicated in strengths
 assert(p.weaknesses.some(w => w.tag === 'articles'), 'articles should be in weaknesses');
 assert(!p.strengths.some(s => s.label.toLowerCase() === 'articles'), 'weak skill must not appear in strengths');
 // Linked evidence connects grammar unit, vocabulary, and speaking sessions
 const artLink = p.evidenceLinks.find(l => l.tag === 'articles');
 assert(artLink, 'evidenceLinks should include articles');
 assert.strictEqual(artLink.grammar.unit, 72);
 assert.strictEqual(artLink.grammar.unitDone, true);
 assert(artLink.vocabulary.includes('on balance'), 'vocabulary linked from same session');
 assert(artLink.speaking.sessions >= 2, 'speaking session count linked');
 // Privacy: local notes/interests must NOT leak into shared AI brief
 assert(!p.brief.includes('staff engineer'), 'local notes must not leak into brief');
 assert(!p.brief.includes('cycling'), 'local interests must not leak into brief');
}

// 2. Forgotten / previously mastered skill tracking (relapse + decay) & non-contradiction
{
 const { sandbox } = makeEnv();
 // Create a skill that reached strict mastery via 3 distinct-day independent repairs, then decays after 100 days
 sandbox.state.log = [
  makeSession('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', now - 110 * DAY, {
   prompt: 'Story 1',
   corrections: [{ tag: 'conditionals', said: 'If I would know', better: 'If I knew', why: 'Past simple after if.' }]
  }),
  makeSession('bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', now - 106 * DAY, {
   prompt: 'Repair 1', repair: 'conditionals', grade: 'good'
  }),
  makeSession('cccccccccccccccccccccccccccccccc', now - 103 * DAY, {
   prompt: 'Repair 2', repair: 'conditionals', grade: 'good'
  }),
  makeSession('dddddddddddddddddddddddddddddddd', now - 100 * DAY, {
   prompt: 'Repair 3', repair: 'conditionals', grade: 'good'
  })
 ].sort((a, b) => b.time - a.time);

 const p = sandbox.profile('', now);
 const cond = p.skillLifecycle.find(s => s.tag === 'conditionals');
 assert(cond, 'conditionals tracked');
 assert.strictEqual(cond.wasMastered, true, 'conditionals was previously mastered');
 assert.strictEqual(cond.forgotten, true, 'conditionals decayed after >90 days without practice');
 assert.strictEqual(cond.band, 'forgotten');
 assert(!p.mastered.includes('conditionals'), 'forgotten skill must not remain in mastered');
 assert(p.forgottenSkills.some(f => f.tag === 'conditionals' && f.reason === 'retention_decay'));
 assert(p.previouslyMastered.some(m => m.tag === 'conditionals' && m.forgotten === true));
 assert(!p.strengths.some(s => s.label === 'conditionals'), 'forgotten skill must not appear in strengths');
}

// 3. Learner memory correction (markKnown12, keepFocus12, restoreMemory12) + persistence + clean journal round-trip
{
 const { sandbox, els } = makeEnv();
 sandbox.state.log = [
  makeSession('11111111111111111111111111111111', now - 2 * DAY, {
   prompt: 'P1',
   corrections: [{ tag: 'articles', said: 'a hour', better: 'an hour', why: 'Vowel sound.' }]
  }),
  makeSession('22222222222222222222222222222222', now - 4 * DAY, {
   prompt: 'P2',
   corrections: [{ tag: 'articles', said: 'an university', better: 'a university', why: 'Consonant sound.' }]
  })
 ];
 let p = sandbox.profile('', now);
 assert(p.weaknesses.some(w => w.tag === 'articles'));
 assert(p.recurring.some(([t]) => t === 'articles'));

 // Learner marks "articles" as already known
 assert.strictEqual(sandbox.applyMemoryCorrection12('markKnown12', 'Articles'), true);
 p = sandbox.profile('', now);
 assert(!p.weaknesses.some(w => w.tag === 'articles'), 'marked known skill removed from weaknesses');
 assert(!p.recurring.some(([t]) => t === 'articles'), 'marked known skill removed from recurring');
 assert(p.dismissedTags.includes('articles'), 'marked known skill added to dismissedTags');
 assert(p.brief.includes('articles'), 'marked known skill appears in avoidRepeating');

 // Backup round-trip via journal()
 const restored = sandbox.journal(JSON.parse(JSON.stringify(sandbox.state.journal)));
 assert.deepStrictEqual(Array.from(restored.memoryEdits.known), ['articles']);

 // Learner restores it -> back in weaknesses
 assert.strictEqual(sandbox.applyMemoryCorrection12('restoreMemory12', 'articles'), true);
 p = sandbox.profile('', now);
 assert(p.weaknesses.some(w => w.tag === 'articles'), 'restored skill returns to weaknesses');

 // Tutor UI renders correction button without breaking legacy dismissCorrection invariant
 const html = sandbox.tutor();
 assert(html.includes('data-a="correctMemory12"'), 'tutor view includes memory correction control');
 assert(!html.includes('data-a="dismissCorrection"'), 'must not reintroduce legacy dismissCorrection');
 assert(els._sheet && els._sheet.title === 'Correct tutor memory');
}

console.log('PASS: Phase 12 long-term learner memory (unified profile, 5 mastery bands, forgotten/previously mastered tracking, linked evidence, non-contradiction, learner corrections & privacy)');
