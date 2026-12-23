'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const DAY = 86400000;
const baseNow = Date.UTC(2026, 0, 5, 10, 0, 0); // Monday

function loadEnv() {
 const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, Map, RegExp, Error, Number, String, Boolean
 };
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'course.js'), 'utf8'), sandbox, { filename: 'course.js' });
 vm.runInContext('var C = Course; this.C = Course;', sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'day-language.js'), 'utf8'), sandbox, { filename: 'day-language.js' });
 vm.runInContext(fs.readFileSync(path.join(assets, 'day-plan.js'), 'utf8'), sandbox, { filename: 'day-plan.js' });
 vm.runInContext('this.DayPlan = DayPlan; this.DayLanguage = DayLanguage;', sandbox);
 return sandbox;
}

const sb = loadEnv();
const { DayPlan, DayLanguage, C } = sb;

// 1. 15, 30, 45, 60-minute budgets across both build() and focusDay()
for (const minutes of [15, 30, 45, 60]) {
 const cfg = { minutes, level: 'B1', target: 'B2', focus: 'balanced', goal: 'Work', difficulty: '' };
 const p = DayPlan.build({}, cfg, null, baseNow);
 assert.strictEqual(p.steps.reduce((s, x) => s + x.minutes, 0), minutes, `build() minutes sum ${minutes}`);
 const lesson = DayLanguage.focused(cfg, {}, [], p.fixes, baseNow);
 const fp = DayPlan.focusDay(p, lesson, baseNow);
 assert.strictEqual(fp.steps.reduce((s, x) => s + x.minutes, 0), minutes, `focusDay() minutes sum ${minutes}`);
 assert.strictEqual(fp.steps.length, 4);
}

// 2. Weekly plan balances speaking, grammar, vocabulary, revision & avoids consecutive repeats
{
 const wp = DayPlan.weeklyPlan({}, { minutes: 30, level: 'B2', target: 'C1', focus: 'balanced', goal: 'Work' }, baseNow);
 assert.strictEqual(wp.days.length, 7);
 assert(wp.balance.speaking >= 1 && wp.balance.grammar >= 1 && wp.balance.vocabulary >= 1 && wp.balance.revision >= 1, 'all 4 pillars represented in weekly plan');
 for (let i = 1; i < wp.days.length; i++) {
  assert.notStrictEqual(wp.days[i].challenge, wp.days[i - 1].challenge, 'no consecutive identical challenges');
 }
}

// 3. Forgotten & weak skills automatically prioritized ahead of routine errors
{
 const today = C.dayNo(baseNow);
 const profile = {
  forgottenSkills: [{ tag: 'conditionals', reason: 'retention_decay' }],
  errors: [
   { tag: 'articles', said: 'a hour', better: 'an hour', why: 'Vowel sound', due: today - 1, count: 5, lastSeen: baseNow - DAY },
   { tag: 'conditionals', said: 'If I would go', better: 'If I went', why: 'Past simple after if', due: today, count: 2, lastSeen: baseNow - 70 * DAY, forgotten: true }
  ],
  log: [{ time: baseNow - DAY, mode: 'topic', voice: 30 }]
 };
 const plan = DayPlan.build(profile, { minutes: 30, level: 'B2', target: 'C1', focus: 'balanced' }, null, baseNow);
 assert.strictEqual(plan.fixes[0].tag, 'conditionals', 'forgotten skill prioritized first');
 assert.strictEqual(plan.fixes[0].forgotten, true);
 assert.match(plan.reason, /forgotten skill/i);
}

// 4. Missed days (>=3) trigger gentle re-entry without overwhelming backlog
{
 const today = C.dayNo(baseNow);
 const profile = {
  log: [{ time: baseNow - 6 * DAY, mode: 'topic', voice: 40 }],
  errors: [
   { tag: 'articles', said: 'a hour', better: 'an hour', why: 'Vowel sound', due: today - 4, count: 3, lastSeen: baseNow - 6 * DAY },
   { tag: 'past tense', said: 'I go yesterday', better: 'I went yesterday', why: 'Past form', due: today - 3, count: 3, lastSeen: baseNow - 6 * DAY }
  ],
  due: [
   { phrase: 'on balance', due: today - 5, lapses: 1 },
   { phrase: 'feasible', due: today - 4, lapses: 0 },
   { phrase: 'weigh up', due: today - 3, lapses: 0 }
  ]
 };
 const plan = DayPlan.build(profile, { minutes: 45, level: 'B1', target: 'B2', focus: 'balanced' }, null, baseNow);
 assert(plan.reentry && plan.reentry.gentle === true && plan.reentry.missedDays === 6, 'gentle re-entry triggered after 6 missed days');
 assert.strictEqual(plan.fixes.length, 1, 're-entry caps fixes to 1');
 assert.strictEqual(plan.phrases.length, 1, 're-entry caps phrases to 1');
 assert.strictEqual(plan.effectiveLevel, 'B1', 're-entry holds at current level');
}

// 5. Difficulty adapts from actual performance (stretch on strong accuracy, ease on high error load)
{
 const strongLog = [1, 2, 3].map(d => ({
  time: baseNow - d * DAY, mode: 'topic', voice: 45,
  ai: { usable: true, confidence: 'high', levels: { accuracy: 'B2', fluency: 'B2', range: 'B2' }, corrections: [{ tag: 'style', said: 'good', better: 'effective', kind: 'style' }] }
 }));
 const stretchPlan = DayPlan.build({ log: strongLog }, { minutes: 30, level: 'B2', target: 'C1', focus: 'balanced' }, null, baseNow);
 assert.strictEqual(stretchPlan.effectiveLevel, 'C1', 'strong performance stretches toward target');
 assert.strictEqual(stretchPlan.adaptation.direction, 'stretch');

 const heavyLog = [1, 2, 3].map(d => ({
  time: baseNow - d * DAY, mode: 'topic', voice: 45,
  ai: {
   usable: true, confidence: 'high', levels: { accuracy: 'A2', fluency: 'B1' },
   corrections: [
    { tag: 'articles', said: 'a hour', better: 'an hour' },
    { tag: 'past tense', said: 'I go', better: 'I went' },
    { tag: 'prepositions', said: 'in Monday', better: 'on Monday' },
    { tag: 'agreement', said: 'he go', better: 'he goes' }
   ]
  }
 }));
 const easePlan = DayPlan.build({ log: heavyLog }, { minutes: 30, level: 'B1', target: 'B2', focus: 'balanced' }, null, baseNow);
 assert.strictEqual(easePlan.effectiveLevel, 'A2', 'high correction load eases difficulty');
 assert.strictEqual(easePlan.adaptation.direction, 'ease');
}

// 6. Plateau detection adjusts training to contrasting unfamiliar transfer
{
 const plateauProfile = {
  log: [{ time: baseNow - DAY, mode: 'topic', voice: 40 }],
  skillLifecycle: [{ tag: 'present perfect', count: 5, band: 'assisted', stage: 'guided', userKnown: false, evidence: { spanDays: 21 } }]
 };
 const plan = DayPlan.build(plateauProfile, { minutes: 30, level: 'B1', target: 'B2', focus: 'balanced' }, null, baseNow);
 assert.strictEqual(plan.plateau.detected, true, 'plateau detected for stalled skill');
 assert.strictEqual(plan.plateau.skill, 'present perfect');
 assert.match(plan.challenge, /Contrast two viewpoints/i);
}

// 7. Continuous A1 through C2 progression + 365-day variety check
{
 for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
  const idx = C.levels.indexOf(lvl);
  const next = C.levels[Math.min(5, idx + 1)];
  const plan = DayPlan.build({}, { minutes: 30, level: lvl, target: next, focus: 'balanced' }, null, baseNow);
  assert(C.levels.includes(plan.effectiveLevel), `valid effectiveLevel for ${lvl}`);
  assert(plan.transferSituation && plan.transferSituation.length > 20, `unfamiliar transfer situation exists for ${lvl}`);
 }

 // 365-day variety check across rolling 14-day recentTopics
 const seenChallenges = new Set();
 let recentTopics = [];
 for (let d = 0; d < 365; d++) {
  const ts = baseNow + d * DAY;
  const lvl = C.levels[Math.min(5, Math.floor(d / 65))];
  const next = C.levels[Math.min(5, C.levels.indexOf(lvl) + 1)];
  const plan = DayPlan.build({ recentTopics }, { minutes: 30, level: lvl, target: next, focus: 'balanced', goal: ['Everyday', 'Work', 'Study', 'Interviews'][d % 4] }, null, ts);
  seenChallenges.add(plan.challenge);
  recentTopics = [{ topic: plan.challenge }, { topic: plan.scene }, ...recentTopics].slice(0, 12);
 }
 assert(seenChallenges.size >= 25, `365-day curriculum produces rich topic variety (got ${seenChallenges.size})`);
}

console.log('PASS: Phase 13 365-day adaptive curriculum (budgets, weekly balance, forgotten priority, missed-day re-entry, difficulty adaptation, plateau detection, transfer situations, A1-C2 progression & 365-day variety)');
