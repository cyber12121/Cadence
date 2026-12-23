'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const SpeakingTransfer = require(path.join(assets, 'speaking-transfer.js'));

function loadLiveEnv() {
 const sandbox = {
  console, Math, Date, JSON, Array, Object, Set, Map, WeakSet, RegExp, Error, Number, String, Boolean,
  validId: () => true,
  cap8: v => v || 0,
  roleLab: {},
  rolePrompt: () => '',
  esc: s => String(s || ''),
  state: { prefs: { style: 'adaptive', voice: '', accent: '', tempo: 'auto', pause: 'auto', rate: 0.93 }, liveModel: 'gemini-4-live' },
  D: {}
 };
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'course.js'), 'utf8'), sandbox, { filename: 'course.js' });
 vm.runInContext('var C = Course; this.C = Course;', sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'partner.js'), 'utf8'), sandbox, { filename: 'partner.js' });
 vm.runInContext(fs.readFileSync(path.join(assets, 'live.js'), 'utf8'), sandbox, { filename: 'live.js' });
 return sandbox;
}

const sb = loadLiveEnv();

// 1. Live instructions enforce continuity, non-interruption, anti-repetition, and B2/C1+ disagreement/examples/paraphrasing
{
 const b2Inst = sb.liveInstructions({ level: 'B2', scene: 'Negotiate a deadline.', text: '' });
 assert.match(b2Inst, /Never interrupt mid-sentence/i);
 assert.match(b2Inst, /never repeat a question already answered/i);
 assert.match(b2Inst, /supporting example/i);
 assert.match(b2Inst, /realistic disagreement|unexpected complication/i);
 assert.match(b2Inst, /paraphrase/i);

 const a2Inst = sb.liveInstructions({ level: 'A2', scene: 'Order lunch.', text: '' });
 assert.doesNotMatch(a2Inst, /diplomatic nuance/i, 'A2 should not receive B2+ nuance pressure');

 const partnerB2 = sb.partnerInstructions({ level: 'B2', prefs: sb.preferences({ style: 'challenger' }) });
 assert.match(partnerB2, /Never interrupt mid-sentence/i);
 assert.match(partnerB2, /at most one purposeful question/i);
}

// 2. conversationGuard14 detects repeated questions, stacked questions, and tracks remembered learner details
{
 const cleanTurns = [
  { who: 'output', text: 'What made you choose the train over driving?' },
  { who: 'input', text: 'I picked the train because parking downtown is expensive and unreliable.' },
  { who: 'output', text: 'Fair point. What if the evening train is delayed?' }
 ];
 const cleanRes = sb.conversationGuard14(cleanTurns);
 assert.strictEqual(cleanRes.repeatedQuestions, 0);
 assert.strictEqual(cleanRes.stackedQuestions, 0);
 assert.strictEqual(cleanRes.needsReset, false);
 assert.strictEqual(cleanRes.rememberedDetails.length, 1);

 const badTurns = [
  { who: 'output', text: 'Why did you leave early? And who went with you?' },
  { who: 'input', text: 'I had to catch the bus.' },
  { who: 'output', text: 'Why did you leave early?' }
 ];
 const badRes = sb.conversationGuard14(badTurns);
 assert.strictEqual(badRes.stackedQuestions, 1);
 assert.strictEqual(badRes.repeatedQuestions, 1);
 assert.strictEqual(badRes.needsReset, true);
}

// 3. Advanced speaking paths cover storytelling, debate, negotiation, paraphrasing, nuance/diplomacy
{
 const paths = SpeakingTransfer.listAdvancedPaths();
 const ids = paths.map(p => p.id);
 for (const required of ['interview', 'workplace', 'academic', 'debate', 'storytelling', 'register', 'negotiation', 'paraphrase', 'nuance']) {
  assert(ids.includes(required), `missing advanced path: ${required}`);
  const p = SpeakingTransfer.getAdvancedPath(required);
  assert.strictEqual(p.stages.length, 3, `${required} has 3 progressive stages`);
 }
}

// 4. Spontaneous zero-prep speaking prompts adapt across A1–C2
{
 for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
  const s = SpeakingTransfer.spontaneousPrompt14(lvl, 1);
  assert.strictEqual(s.level, lvl);
  assert.strictEqual(s.prep, 0, 'spontaneous speaking has zero prep');
  assert(s.prompt.length > 20);
 }
}

console.log('PASS: Phase 14 advanced speaking intelligence (continuity, B2/C1+ disagreement/examples/nuance, anti-interruption/anti-repetition guard, negotiation/paraphrase/nuance paths, A1-C2 zero-prep spontaneous prompts)');
