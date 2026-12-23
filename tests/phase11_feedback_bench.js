'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const assets = path.resolve(__dirname, '../app/src/main/assets');
const scripts = Array.from(
  fs.readFileSync(path.join(assets, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g),
  m => m[1]
);
if (!scripts.includes('murphy.js')) {
  const gi = scripts.indexOf('grammar.js');
  scripts.splice(gi >= 0 ? gi : 0, 0, 'murphy.js');
}

function launch() {
  const elements = {};
  const dom = () => ({ dataset: {}, innerHTML: '', value: '', style: {}, children: [], classList: { add() {}, remove() {} } });
  const Device = {
    load: () => '',
    commit: () => true,
    session: () => '{}',
    command: () => {},
    takeFeedback: () => '',
    exists: () => false,
    googleReady: () => true,
    nvidiaReady: () => false,
    ready: () => false
  };
  const context = {
    document: { getElementById: id => (elements[id] ??= dom()), body: dom(), addEventListener() {} },
    assert, Device, console, scrollTo() {}, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
    crypto: require('node:crypto').webcrypto
  };
  context.window = context;
  vm.createContext(context);
  for (const file of scripts) {
    vm.runInContext(fs.readFileSync(path.join(assets, file), 'utf8'), context, { filename: file });
  }
  return src => vm.runInContext(src, context);
}

const run = launch();

// 1. Evidence grounding & rejection of punctuation/case-only pseudo-corrections.
run(`
  const raw = C.normalise({
    usable: true,
    transcript: 'Yesterday I go to the store and I buy some bread. Earlier I go home.',
    strength: 'Clear timeline.',
    focus: 'Use past simple for finished actions.',
    drill: 'Describe yesterday in 60 seconds.',
    corrections: [
      { said: 'I go to the store', better: 'I went to the store', tag: 'Past tense', kind: 'grammar', impact: 'high', repeats: 'I go home|hallucinated quote' },
      { said: 'Yesterday I go', better: 'yesterday i go.', tag: 'Capitalization', kind: 'grammar' },
      { said: 'invented phrase', better: 'fixed phrase', tag: 'Articles', kind: 'grammar' },
      { said: 'some bread', better: 'a loaf of bread', tag: 'Word choice', kind: 'style', why: 'Stylistic preference for specificity.' },
      { said: 'to the store', better: 'to the shop', tag: 'Acceptable alternative', kind: 'optional', why: 'Both are correct in everyday English.' }
    ]
  });
  C.groundQuotes(raw, ['Yesterday I go to the store and I buy some bread. Earlier I go home.']);
  assert.equal(raw.corrections.length, 3, 'Should drop punctuation-only and ungrounded corrections');
  assert.equal(raw.corrections[0].repeats, 'I go home', 'Should drop ungrounded repeat');
`);

// 2. 4-way classification & exclusion of alternative/style from mistake tracking.
run(`
  assert.equal(C.classifyCorrection({ kind: 'grammar', tag: 'Past tense' }), 'grammar');
  assert.equal(C.classifyCorrection({ kind: 'usage', tag: 'Collocation' }), 'unnatural');
  assert.equal(C.classifyCorrection({ kind: 'optional', why: 'Both are correct.' }), 'alternative');
  assert.equal(C.classifyCorrection({ kind: 'style', tag: 'Precision' }), 'style');
  assert.equal(C.optionalWording({ kind: 'grammar', tag: 'Past tense' }), false);
  assert.equal(C.optionalWording({ kind: 'usage', tag: 'Collocation' }), false);
  assert.equal(C.optionalWording({ kind: 'optional', why: 'Both are correct.' }), true);
  assert.equal(C.optionalWording({ kind: 'style', tag: 'Precision' }), true);
`);

// 3. Simple-English fallback explanation when why is missing.
run(`
  const fallback = C.simpleCorrectionWhy({ tag: 'Past tense', kind: 'grammar', why: '' });
  assert.match(fallback, /past tense/i);
  const unnaturalFallback = C.simpleCorrectionWhy({ tag: 'Collocation', kind: 'usage', why: '' });
  assert.match(unnaturalFallback, /natural/i);
`);

// 4. Cross-session recurring mistake detection + high-impact prioritization.
run(`
  const now = Date.now();
  state.log = [
    {
      id: 'past-1', time: now - 86400000 * 2, mode: 'topic', level: 'B2',
      ai: { usable: true, corrections: [{ said: 'I go there', better: 'I went there', tag: 'Past tense', kind: 'grammar' }] }
    },
    {
      id: 'past-2', time: now - 86400000, mode: 'topic', level: 'B2',
      ai: { usable: true, corrections: [{ said: 'She go home', better: 'She went home', tag: 'Past simple', kind: 'grammar' }] }
    }
  ];
  const counts = C.recurringMistakes(state.log, 'current-1');
  assert.equal(counts.get('past tense'), 2, 'Should count canonical tag across distinct prior sessions');

  const current = {
    id: 'current-1', time: now, mode: 'topic', level: 'B2',
    ai: {
      usable: true, confidence: 'medium',
      transcript: 'Yesterday I go to work late. I make a big decision about the project. I make a big decision again.',
      strength: 'Good structure.',
      focus: 'Past tense.',
      drill: 'Retell your week.',
      corrections: [
        { said: 'make a big decision', better: 'made a major decision', tag: 'Collocation', kind: 'usage', repeats: 'make a big decision again' },
        { said: 'I go to work', better: 'I went to work', tag: 'Past tense', kind: 'grammar', impact: 'high' },
        { said: 'about the project', better: 'regarding the project', tag: 'Style', kind: 'style', why: 'More formal option.' },
        { said: 'to work late', better: 'late to work', tag: 'Acceptable alternative', kind: 'optional', why: 'Both are correct.' }
      ],
      grammarUse: [{ key: 'articles', quote: 'about the project' }],
      wordUse: [
        { phrase: 'big decision', quote: 'I make a big decision about the project', why: 'Fits the context.', verdict: 'fits' },
        { phrase: 'late', quote: 'to work late', why: 'Revise placement.', verdict: 'revise' }
      ]
    }
  };
  const ranked = rankedMistakes36(current);
  assert.equal(ranked.length, 1, 'In-session recurring mistakes still require >=2 examples in this session');
  const cross = crossSessionMistakes11(current);
  assert.equal(cross.length, 1, 'Cross-session recurring mistake should surface separately');
  assert.equal(current.ai.corrections[cross[0].index].tag, 'Past tense', 'High-impact cross-session grammar error should surface');
  assert.equal(cross[0].priorSessions, 2);

  const panelHtml = correctionPanel(current, 'Balanced');
  assert.match(panelHtml, /Recurring across sessions/);
  assert.match(panelHtml, /Also in 2 earlier sessions/);
  assert.match(panelHtml, /High impact/);
  assert.match(panelHtml, /Grammar error/);
  assert.match(panelHtml, /Unnatural phrasing/);
  assert.match(panelHtml, /Acceptable alternative/);
  assert.match(panelHtml, /Style suggestion/);

  // 5. Successful language usage highlights (grounded grammarUse + fits wordUse only).
  const winsHtml = successfulUsage22(current);
  assert.match(winsHtml, /What worked well/);
  assert.match(winsHtml, /about the project/);
  assert.match(winsHtml, /big decision/);
  assert.doesNotMatch(winsHtml, /to work late/, 'Should not highlight revise verdicts as wins');
`);

// 6. Conservative handling of uncertain transcripts.
run(`
  const longText = Array(20).fill('We discussed the timeline and [inaudible] parts of the plan yesterday.').join(' ');
  const uncertainSession = {
    id: 'unc-1', mode: 'live', level: 'B2', seconds: 90,
    turns: [{ who: 'input', text: longText }]
  };
  const rep = normaliseReview(uncertainSession, {
    usable: true, confidence: 'medium', rubric: C.rubric,
    strength: 'Clear effort.', focus: 'Check unclear parts.', drill: 'Repeat calmly.',
    levels: { accuracy: 'B2', range: 'B2', coherence: 'B2', interaction: 'B2' },
    proof: { accuracy: 'We discussed the timeline', range: 'parts of the plan', coherence: 'We discussed the timeline', interaction: 'parts of the plan' },
    corrections: []
  });
  assert.equal(rep.uncertainTranscript, true);
  assert.equal(rep.confidence, 'low');
  assert.equal(rep.levels.accuracy, null, 'Uncertain transcript must suppress level estimates');
  const uncHtml = correctionPanel({ ...uncertainSession, ai: rep }, 'Balanced');
  assert.match(uncHtml, /unclear parts/i);
`);

// 7. Equivalent-condition comparison guards.
run(`
  const base = {
    mode: 'live', level: 'B2', role: 'interview', provider: 'google', reportModel: 'gemini-x', coaching: 'end',
    ai: { usable: true, confidence: 'medium', rubric: '8.0', promptVersion: 'review-30.0' }
  };
  assert.equal(C.comparable(base, { ...base }), true);
  assert.equal(C.comparable(base, { ...base, role: 'debate' }), false, 'Different role should not be comparable');
  assert.equal(C.comparable(base, { ...base, ai: { ...base.ai, promptVersion: 'review-29.0' } }), false, 'Different promptVersion should not be comparable');
  assert.equal(C.comparable(base, { ...base, ai: { ...base.ai, uncertainTranscript: true } }), false, 'Uncertain transcript should not be comparable');
`);

console.log('PASS: Phase 11 feedback accuracy benchmarks (grounding, 4-way classification, cross-session recurrence, high-impact ranking, wins, uncertain transcripts, comparable guards)');
