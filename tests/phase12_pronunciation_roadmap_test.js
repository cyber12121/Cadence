'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const assets = path.join(root, 'app', 'src', 'main', 'assets');
const javaDir = path.join(root, 'app', 'src', 'main', 'java', 'app', 'cadence', 'coach');

function loadEnv() {
 const sent = [];
 const sheets = [];
 const toasts = [];
 const startedSets = [];
 const startedLines = [];
 const sandbox = {
  console, Math, Number, String, Array, Object, Map, Set, WeakMap, Date, JSON, RegExp, Error,
  window: {},
  esc: s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  ic: (name) => '<i data-ic="' + name + '"></i>',
  btn: (a, lbl, cls, icon, v) => '<button data-a="' + a + '" data-v="' + (v ?? '') + '">' + lbl + '</button>',
  box: h => '<div class="box">' + h + '</div>',
  line: (t, s, i, a, v) => '<div data-a="' + a + '" data-v="' + (v ?? '') + '">' + t + '|' + s + '</div>',
  list: h => '<div class="list">' + h + '</div>',
  section: t => '<h3>' + t + '</h3>',
  eyebrow: t => '<small>' + t + '</small>',
  more22: (id, t, b) => '<details>' + t + b + '</details>',
  sheet: (title, body, foot) => sheets.push({ title, body, foot: foot || '' }),
  toast: msg => toasts.push(msg),
  send: (cmd, payload) => sent.push({ cmd, payload }),
  clearSound: () => {},
  canPlay: () => true,
  playBtn: () => '',
  clean20: s => String(s || ''),
  change20: (r, patch) => { Object.assign(r, patch); return true; },
  render: () => {},
  go: () => {},
  goBack: () => {},
  act: () => {},
  clock: s => String(s),
  recordCaption20: () => '',
  clipControls8: () => '',
  pronFinishControl: () => '',
  playSyllableWord21: () => false,
  begin: (mode, opts) => startedLines.push({ mode, prompt: opts?.override?.text || '', heading: opts?.override?.heading || '' }),
  startPhone21: () => {},
  target21: n => Number.isInteger(n) && n >= 0 && n < 36,
  phonePair21: n => ['ship', 'sheep', 'ɪ', 'i', 'Relax for ship, smile for sheep'],
  phoneLabel21: () => 'ship · sheep',
  pairs21: [['ship', 'sheep', 'ɪ', 'i'], ['tin', 'thin', 't', 'θ'], ['vine', 'wine', 'v', 'w']],
  compactRows: new WeakSet(),
  page: 'report',
  item: null,
  lesson: null,
  paused: false,
  playing: '',
  met: { seconds: 0 },
  state: { log: [], prefs: {}, guidedAttempts: [] },
  ShadowData: { history: () => [] },
  ShadowReview: { activity: () => '<div>activity</div>' },
  fmt: () => 'Today',
  $: () => ({ innerHTML: '', value: '', focus() {}, dispatchEvent() {} })
 };
 sandbox.window = sandbox;
 sandbox.PronSession = {
  initial: ctx => ({ ...ctx, targets: ctx.targets || [{ id: 't1', prompt: 'think' }], accepted: [] }),
  view: s => ({ itemId: s.targets[0]?.id || 't1', prompt: s.targets[0]?.prompt || 'think', skill: s.skill || 'free', progress: { current: 1, total: s.targets.length, completed: 0 }, complete: false })
 };
 sandbox.PronView = {
  render: (model, extra, marked, score) => JSON.stringify({ model, extra, marked, score })
 };
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(assets, 'zipadictionary.js'), 'utf8'), sandbox, { filename: 'zipadictionary.js' });
 vm.runInContext(fs.readFileSync(path.join(assets, 'alignzipa.js'), 'utf8'), sandbox, { filename: 'alignzipa.js' });
 vm.runInContext(fs.readFileSync(path.join(assets, 'practice21.js'), 'utf8'), sandbox, { filename: 'practice21.js' });
 return { sandbox, sent, sheets, toasts, startedSets, startedLines };
}

// 0. Native Java pitch extraction & 6-tuple unit sink checks
{
 const deliveryJava = fs.readFileSync(path.join(javaDir, 'Delivery39.java'), 'utf8');
 assert(/static\s+int\s+pitchHz\s*\(\s*byte\[\]\s+pcm\s*,\s*int\s+startMs\s*,\s*int\s+endMs\s*\)/.test(deliveryJava), 'Delivery39.pitchHz must exist');
 const zipaJava = fs.readFileSync(path.join(javaDir, 'ZipaReader.java'), 'utf8');
 assert(/Delivery39\.pitchHz\s*\(\s*pcm\s*,\s*startMs\s*,\s*endMs\s*\)/.test(zipaJava), 'ZipaReader must emit pitchHz as 6th unit element');
}

// 1. P0-1: Independent syllable scoring using aligned audio
{
 const { sandbox, sheets } = loadEnv();
 const take = {
  id: 'take-syll-1',
  mode: 'shadow',
  seconds: 3,
  time: Date.now(),
  text: 'banana',
  zipa21: {
   ipa: 'bənænə',
   units: [
    ['b', 100, -24, 0.95, 60, 0],
    ['ə', 170, -22, 0.92, 70, 145],
    ['n', 250, -20, 0.94, 55, 0],
    ['æ', 350, -14, 0.96, 150, 210],
    ['n', 510, -21, 0.90, 50, 0],
    ['ə', 580, -25, 0.55, 65, 138]
   ]
  }
 };
 // Ensure cleanZipa39 accepts 6-element units with pitchHz
 const cleaned = sandbox.cleanZipa39(take.zipa21);
 assert(cleaned && cleaned.units && cleaned.units.length === 6, 'cleanZipa39 must accept 6-element units with pitchHz');
 assert.strictEqual(cleaned.units[3][5], 210, 'cleanZipa39 must preserve pitchHz');

 const aligned = sandbox.pronAligned21(take);
 assert(aligned && aligned.words.length === 1, 'banana should align as 1 word');
 const w = aligned.words[0];
 assert(Array.isArray(w.syllables) && w.syllables.length >= 2, 'w.syllables must be populated independently');
 for (const s of w.syllables) {
  assert(Number.isFinite(s.score) && s.score >= 0 && s.score <= 100, 'Each syllable must have an independent 0-100 score');
  assert(s.band && s.band.id, 'Each syllable must have its own band');
  assert(Array.isArray(s.clip) && s.clip.length === 2 && s.clip[1] > s.clip[0], 'Each syllable must have an aligned audio clip');
 }
 // Word sheet renders clickable per-syllable buttons with independent %
 sandbox.pronWordSheet21(take, w, 0);
 const lastSheet = sheets[sheets.length - 1];
 assert(lastSheet.body.includes('data-a="pronSyllSheet21"'), 'Word sheet must render clickable syllable buttons');
 assert(lastSheet.body.includes('psBvSyllPct'), 'Word sheet must display per-syllable percentage scores');
}

// 2. P0-2: Individual syllable recording and playback
{
 const { sandbox, sent, sheets, startedLines } = loadEnv();
 const take = {
  id: 'take-syll-2',
  mode: 'shadow',
  seconds: 3,
  time: Date.now(),
  text: 'banana',
  zipa21: {
   ipa: 'bənænə',
   units: [
    ['b', 100, -24, 0.95, 60, 0],
    ['ə', 170, -22, 0.92, 70, 145],
    ['n', 250, -20, 0.94, 55, 0],
    ['æ', 350, -14, 0.96, 150, 210],
    ['n', 510, -21, 0.90, 50, 0],
    ['ə', 580, -25, 0.85, 65, 138]
   ]
  }
 };
 sandbox.item = take;
 sandbox.page = 'report';
 assert.strictEqual(sandbox.pronAction('pronSyllSheet21', '0-1'), true);
 const syllSheet = sheets[sheets.length - 1];
 assert(syllSheet.title.startsWith('Syllable · '), 'Syllable sheet should open');
 assert(syllSheet.body.includes('pronHearSyll21'), 'Syllable sheet must offer Coach playback');
 assert(syllSheet.body.includes('pronSliceSyll21'), 'Syllable sheet must offer aligned user slice playback');
 assert(syllSheet.body.includes('pronRecordSyll21'), 'Syllable sheet must offer focused syllable recording');

 sent.length = 0;
 assert.strictEqual(sandbox.pronAction('pronHearSyll21', '0-1'), true);
 assert(sent.some(x => x.cmd === 'speak' && x.payload.rate === 0.7), 'pronHearSyll21 should speak syllable at 0.7x');

 sent.length = 0;
 assert.strictEqual(sandbox.pronAction('pronSliceSyll21', '0-1'), true);
 assert(sent.some(x => x.cmd === 'play' && Number.isFinite(x.payload.from21) && x.payload.to21 > x.payload.from21), 'pronSliceSyll21 should play aligned syllable slice');

 startedLines.length = 0;
 assert.strictEqual(sandbox.pronAction('pronRecordSyll21', '0-1'), true);
 assert.strictEqual(startedLines.length, 1, 'pronRecordSyll21 should launch a focused recording for the syllable');
 assert(startedLines[0].heading.includes('Syllable practice'), 'Recording heading should identify syllable practice');
}

// 3. P0-3: More accurate phoneme error feedback
{
 const { sandbox } = loadEnv();
 const voiceDiag = sandbox.zipaPhonemeDiagnostic('z', 's', 'substitution', 'dogs', 'ɡ', '');
 assert.strictEqual(voiceDiag.category, 'Voicing', 'Final /z/ -> /s/ should be classified as Voicing');
 assert(voiceDiag.title.toLowerCase().includes('devoiced'), 'Final /z/ -> /s/ title should mention devoiced');
 assert(voiceDiag.cue.toLowerCase().includes('throat') || voiceDiag.cue.toLowerCase().includes('buzz'), 'Final devoicing cue should mention voicing');

 const thDiag = sandbox.zipaPhonemeDiagnostic('θ', 's', 'substitution', 'think', '', 'ɪ');
 assert.strictEqual(thDiag.category, 'Tongue place', '/θ/ -> /s/ should be classified as Tongue place');

 const vowelDiag = sandbox.zipaPhonemeDiagnostic('ɪ', 'i', 'substitution', 'ship', 'ʃ', 'p');
 assert.strictEqual(vowelDiag.category, 'Vowel length', '/ɪ/ -> /i/ should be classified as Vowel length');

 const dropDiag = sandbox.zipaPhonemeDiagnostic('t', '', 'omission', 'fast', 's', '');
 assert.strictEqual(dropDiag.category, 'Final drop', 'Omitted final consonant should be classified as Final drop');
}

// 4. P1-4: Pitch, duration and intensity-based stress detection
{
 const { sandbox, sheets } = loadEnv();
 // Word "banana" has stress on syllable 2 (næn). Feed strong pitch+duration+intensity on syllable 1 instead.
 const take = {
  id: 'take-stress-1',
  mode: 'shadow',
  seconds: 3,
  time: Date.now(),
  text: 'banana',
  zipa21: {
   ipa: 'bənænə',
   units: [
    ['b', 100, -24, 0.95, 50, 0],
    ['ə', 180, -10, 0.94, 190, 240], // wrongly stressed syll 1 (high pitch, long, loud)
    ['n', 390, -24, 0.92, 50, 0],
    ['æ', 460, -22, 0.90, 75, 145],  // weak syll 2
    ['n', 550, -24, 0.90, 50, 0],
    ['ə', 620, -25, 0.88, 65, 140]
   ]
  }
 };
 const aligned = sandbox.pronAligned21(take);
 const w = aligned.words[0];
 assert(w.stressMetrics && w.stressMetrics.length >= 2, 'stressMetrics must be computed');
 assert(w.stressFactors && w.stressFactors.hasPitch === true, '3-factor stress detection must detect pitch');
 assert(w.stressHint && w.stressHint.expected === 2 && w.stressHint.heard === 1, 'Stress hint must catch wrong stress on syll 1 instead of syll 2');
 assert(w.stressHint.factors.includes('Pitch'), 'Stress hint must report Pitch, duration & intensity');

 sandbox.pronStressSheet21(take, w, 0);
 const stressSheet = sheets[sheets.length - 1];
 assert(stressSheet.body.includes('psStressAcoustic'), 'Stress sheet must render 3-factor acoustic breakdown');
 assert(stressSheet.body.includes('240 Hz'), 'Stress sheet must display measured Hz');
 assert(stressSheet.body.includes('190 ms'), 'Stress sheet must display measured duration ms');
}

// 5. P1-5: Interactive mouth and tongue positioning diagrams
{
 const { sandbox, sheets } = loadEnv();
 const htmlStart = sandbox.pronMouthDiagram21('θ', { key: 'd:th-unvoiced', heard: 's', part: 'tongue', mode: 'start', compare: false });
 assert(htmlStart.includes('data-a="pronMouthPart21"'), 'Interactive mouth diagram must include clickable articulator hotspots');
 assert(htmlStart.includes('data-a="pronMouthMode21"'), 'Interactive mouth diagram must include Start/Release toggle');
 assert(htmlStart.includes('data-a="pronMouthSwap21"'), 'Interactive mouth diagram must include Target vs Heard compare toggle');
 assert(htmlStart.includes('psMouthCueBox'), 'Interactive mouth diagram must display active articulator cue');

 const htmlRelease = sandbox.pronMouthDiagram21('p', { key: 'd:th-unvoiced', part: 'lips', mode: 'release', compare: false });
 assert(htmlRelease.includes('Released burst'), 'Release mode must update stop airflow cue');

 // Clicking hotspot action updates state and re-renders demo sheet
 assert.strictEqual(sandbox.pronAction('pronMouthPart21', 'lips|d:th-unvoiced'), true);
 assert.strictEqual(vm.runInContext('pronMouthState21.part', sandbox), 'lips');
 assert(sheets.length > 0 && sheets[sheets.length - 1].body.includes('Lips (/θ/)'), 'Clicking lips hotspot must update cue box');
}

// 6. P1-6: Personalized weak-sound practice
{
 const { sandbox, startedLines } = loadEnv();
 sandbox.state.log = [
  { id: 'w1', mode: 'shadow', seconds: 3, time: Date.now() - 5000, text: 'think', zipa21: { ipa: 'sɪŋk' } },
  { id: 'w2', mode: 'shadow', seconds: 3, time: Date.now() - 3000, text: 'three', zipa21: { ipa: 'sɹi' } }
 ];
 const plan = sandbox.pronWeakSoundPlan21();
 assert(plan.sounds.length >= 1, 'Weak-sound plan must extract weak sounds from history');
 assert(plan.sounds.some(s => s.sound === 'θ'), 'Weak-sound plan must detect /θ/ weakness');
 assert(plan.targets.length >= 2, 'Weak-sound plan must generate practice targets');
 startedLines.length = 0;
 assert.strictEqual(sandbox.startWeakSoundSession21(), true, 'startWeakSoundSession21 must launch a session');
 assert.strictEqual(startedLines.length, 1, 'Starting weak-sound session must begin first target');
}

// 7. P1-7: Separate intonation and fluency feedback
{
 const { sandbox } = loadEnv();
 const take = {
  id: 'take-prosody-1',
  mode: 'shadow',
  seconds: 4,
  voice: 2.4,
  pauses: 1,
  time: Date.now(),
  text: 'Can you help me today?',
  pitch39: [150, 155, 160, 158, 152, 148, 165, 185, 205, 220],
  zipa21: {
   ipa: 'kænju hɛlp mi tədeɪ',
   units: [
    ['k', 100, -25, 0.9, 50, 0], ['æ', 160, -18, 0.9, 90, 155], ['n', 260, -24, 0.9, 50, 0],
    ['j', 320, -22, 0.9, 45, 160], ['u', 380, -18, 0.9, 80, 160],
    ['h', 900, -25, 0.9, 50, 0], ['ɛ', 960, -17, 0.9, 95, 150], ['l', 1070, -22, 0.9, 55, 148], ['p', 1140, -26, 0.9, 45, 0],
    ['m', 1240, -22, 0.9, 55, 165], ['i', 1320, -18, 0.9, 90, 185],
    ['t', 1480, -25, 0.9, 45, 0], ['ə', 1540, -22, 0.9, 60, 195], ['d', 1620, -24, 0.9, 45, 0], ['e', 1690, -16, 0.9, 100, 210], ['ɪ', 1800, -17, 0.9, 80, 220]
   ]
  }
 };
 const aligned = sandbox.pronAligned21(take);
 const prosody = sandbox.pronProsodyMetrics21(take, aligned);
 assert.strictEqual(prosody.intonation.ready, true, 'Intonation must be measured from pitch39');
 assert.strictEqual(prosody.intonation.contour, 'Rising', 'Rising pitch39 must be classified as Rising');
 assert(prosody.intonation.rangeSemi > 4, 'Pitch range in semitones must be computed');
 assert(prosody.fluency.wpm > 0, 'Fluency WPM must be computed');
 assert(prosody.fluency.longPauses >= 1, 'Fluency must detect pauses');

 const cardsHtml = sandbox.pronProsodyCards21(take, aligned);
 assert(cardsHtml.includes('<b>Intonation</b>') && cardsHtml.includes('<b>Fluency</b>'), 'Stage must render separate Intonation and Fluency feedback cards');
}

// 8. P2-8: Historical pronunciation improvement charts
{
 const { sandbox } = loadEnv();
 const now = Date.now();
 const attempts = [
  { id: 'h1', mode: 'shadow', seconds: 3, time: now - 40000, text: 'think', zipa21: { ipa: 'sɪŋk', units: [['s',100,-20,0.8,50,0],['ɪ',160,-18,0.8,80,150],['ŋ',250,-22,0.8,60,0],['k',320,-24,0.8,50,0]] } },
  { id: 'h2', mode: 'shadow', seconds: 3, time: now - 20000, text: 'think', zipa21: { ipa: 'θɪŋk', units: [['θ',100,-20,0.92,60,0],['ɪ',170,-18,0.94,85,155],['ŋ',260,-20,0.95,60,0],['k',330,-22,0.93,50,0]] } }
 ];
 const chartsHtml = sandbox.pronHistoryCharts21(attempts);
 assert(chartsHtml.includes('psHistSvg') && chartsHtml.includes('<polyline'), 'History charts must render SVG score trend line');
 assert(chartsHtml.includes('Sound accuracy breakdown') && chartsHtml.includes('psHistBarFill'), 'History charts must render per-sound accuracy bars');
}

// 9. P2-9: Original instructional demonstrations
{
 const { sandbox, sheets, startedLines } = loadEnv();
 const demos = vm.runInContext('pronDemos21', sandbox);
 assert(Array.isArray(demos) && demos.length >= 10, 'Must include 10 original instructional demonstrations');
 sandbox.pronDemosHub21();
 assert(sheets[sheets.length - 1].title === 'Sound demonstrations', 'Demos hub sheet must open');
 sandbox.pronDemoSheet21('th-unvoiced');
 const demoSheet = sheets[sheets.length - 1];
 assert(demoSheet.body.includes('3-step physical guide'), 'Demo sheet must include 3-step physical guide');
 assert(demoSheet.body.includes('psArticulation'), 'Demo sheet must include interactive mouth diagram');
 assert(demoSheet.body.includes('pronDemoPractice21'), 'Demo sheet must include 1-tap practice button');

 startedLines.length = 0;
 assert.strictEqual(sandbox.pronAction('pronDemoPractice21', 'th-unvoiced'), true);
 assert.strictEqual(startedLines.length, 1, 'Demo practice CTA must launch targeted drill');
}

// 10. CSS classes exist in editorial.css
{
 const css = fs.readFileSync(path.join(assets, 'editorial.css'), 'utf8');
 for (const cls of ['.psBvSyllBtn', '.psSyllSheet', '.psDiagNote', '.psStressAcoustic', '.psMouthDot', '.psProsodyGrid', '.psHistChartCard', '.psDemoSteps']) {
  assert(css.includes(cls), 'editorial.css must define ' + cls);
 }
}

console.log('phase12_pronunciation_roadmap_test: ALL 9 P0/P1/P2 CHECKS PASSED');
