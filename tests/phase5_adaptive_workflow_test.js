'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const assets = path.join(__dirname, '../app/src/main/assets');
const load = (file, ctx) => vm.runInContext(fs.readFileSync(path.join(assets, file), 'utf8'), ctx, { filename: file });

// 1. alignZipa single-word OOV resilience + partial scoring
{
 const ctx = vm.createContext({});
 load('zipadictionary.js', ctx);
 load('alignzipa.js', ctx);
 const res = ctx.alignZipa('thin qzzq cat', 'θɪn bɑb kʰæt');
 assert.equal(res.words[0].status, 'match', 'known word before OOV aligns');
 assert.equal(res.words[1].status, 'uncertain', 'OOV word marked uncertain');
 assert.equal(res.words[1].reason, 'Not in offline dictionary');
 assert.equal(res.words[2].status, 'match', 'known word after OOV aligns');
 assert.equal(res.status, 'match', 'sentence status reflects known words');
 // Attach confidence to known words and verify zipaScoreWords scores known words despite OOV
 for (const w of [res.words[0], res.words[2]]) {
  for (const p of w.phones) p.confidence = 0.92;
 }
 const scored = ctx.zipaScoreWords(res.words);
 assert.ok(Number.isFinite(scored.score) && scored.score >= 85, 'known words scored despite OOV word');
 assert.equal(ctx.alignZipa('qzzq', 'ppp').status, 'uncertain', 'all-OOV still returns uncertain');
}

// 2. DayView Words and expressions interactive actions + duplicate example preservation
{
 const ctx = vm.createContext({
  esc: s => String(s ?? ''),
  ic: () => '<svg/>',
  btn: (a, label, cls, icon, v) => `<button data-a="${a}" data-v="${v ?? ''}" class="${cls || ''}">${label}</button>`
 });
 load('day-view.js', ctx);
 vm.runInContext('this.DayView = DayView;', ctx);
 const plan = {
  minutes: 15, focus: 'fluency', target: 'B2', singleFocus: true,
  steps: [{ key: 'learn', title: '3 new words', detail: 'Tap to learn', minutes: 5, status: 'pending' }],
  pack: [
   { id: 'B1-0-0', term: 'reliable', kind: 'Vocabulary', stage: 'new', meaning: 'Can be trusted.', example: 'Shared example.' },
   { id: 'B1-0-1', term: 'settle in', kind: 'Phrasal verb', stage: 'new', meaning: 'Get comfortable.', example: 'Shared example.' }
  ]
 };
 const html = ctx.DayView.card(plan);
 assert.ok(html.includes('Words and expressions'), 'renders Words and expressions');
 assert.ok(html.includes('data-a="say" data-v="reliable"'), 'renders Listen action');
 assert.ok(html.includes('data-a="dayWord" data-v="B1-0-0"'), 'renders Practise action');
 const firstLi = html.slice(html.indexOf('<li>'), html.indexOf('</li>'));
 assert.ok(firstLi.includes('Shared example.'), 'keeps example on first occurrence');
 assert.equal(html.split('Shared example.').length, 2, 'suppresses duplicate on later occurrence');
}

// 3. DayPlan offline adaptation + levelUpReady signal
{
 const ctx = vm.createContext({});
 load('course.js', ctx);
 vm.runInContext('var C = Course; this.C = Course;', ctx);
 load('day-plan.js', ctx);
 vm.runInContext('this.DayPlan = DayPlan;', ctx);
 const now = Date.UTC(2026, 11, 22, 12, 0, 0);
 const lowEvents = Array.from({ length: 5 }, (_, i) => ({ kind: 'gap', key: String(i), correct: i === 0, hinted: false, time: now - i * 1000 }));
 const eased = ctx.DayPlan.build({ log: [], learning31Events: lowEvents }, { level: 'B1', target: 'B2', minutes: 15, focus: 'fluency' }, null, now);
 assert.equal(eased.adaptation.direction, 'ease', 'offline low accuracy eases difficulty');
 const highEvents = Array.from({ length: 6 }, (_, i) => ({ kind: 'gap', key: String(i), correct: true, hinted: false, time: now - i * 1000 }));
 const stretched = ctx.DayPlan.build({ log: [], learning31Events: highEvents }, { level: 'B1', target: 'B1', minutes: 15, focus: 'fluency' }, null, now);
 assert.equal(stretched.adaptation.direction, 'stretch', 'offline high accuracy stretches difficulty');
 const aiLog = Array.from({ length: 4 }, (_, i) => ({
  id: 'a'.repeat(31) + i, time: now - (i + 1) * 86400000, mode: 'topic', voice: 20,
  ai: { usable: true, confidence: 'high', levels: { fluency: 'B2', accuracy: 'B2' }, corrections: [] }
 }));
 const lvlUp = ctx.DayPlan.build({ log: aiLog }, { level: 'B1', target: 'B2', minutes: 15, focus: 'fluency' }, null, now);
 assert.equal(lvlUp.adaptation.levelUpReady, true, 'surfaces levelUpReady after 4 clean above-level sessions');
 assert.equal(lvlUp.adaptation.suggestedLevel, 'B2');
}

// 4. memoryFingerprint detects edits past row 250 (no sampling blind spot)
{
 const ctx = vm.createContext({
  page: 'home',
  liveLevel: 'B1',
  state: { level: 'B1', goal: 'Everyday', partialLog: false, journal: { since: 0, reviews: [] }, grammar: {} },
  C: { dayNo: t => Math.floor(t / 86400000), optionalWording: () => false }
 });
 load('memory.js', ctx);
 const now = Date.UTC(2026, 11, 22, 12, 0, 0);
 const log = Array.from({ length: 300 }, (_, i) => ({ id: 'id' + i, time: now - i * 1000, mode: 'topic', voice: 15 }));
 const fp1 = ctx.memoryFingerprint(log, '', now);
 log[261].flagged = true;
 const fp2 = ctx.memoryFingerprint(log, '', now);
 assert.notEqual(fp1, fp2, 'fingerprint detects flag change on row 261 of 300');
}

console.log('PASS: Phase 5 adaptive, workflow, ZIPA OOV, Words & expressions, and >250-row fingerprint checks (4/4)');
