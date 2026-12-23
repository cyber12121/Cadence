'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const asset = '../app/src/main/assets/speaking-transfer.js';
const practice = require(asset);

const report = {
  id: 'lesson-41',
  mode: 'live',
  level: 'B2',
  prompt: 'Tell a story about a train trip.',
  turns: [
    {who: 'output', text: 'They goed to town.'},
    {who: 'input', text: 'I go yesterday. He take the wrong train.'}
  ],
  ai: {
    usable: true,
    transcript: 'They goed to town. I go yesterday. He take the wrong train.',
    corrections: [
      {kind: 'grammar', tag: 'Past tense', said: 'They goed to town', better: 'They went to town'},
      {kind: 'grammar', tag: 'Past tense', said: 'I go yesterday', better: 'I went yesterday', why: 'Use a past form for a finished event.'},
      {kind: 'usage', tag: 'Optional wording', said: 'I go yesterday', better: 'I travelled yesterday'},
      {kind: 'grammar', tag: 'Past tense', said: 'He take the wrong train', better: 'He took the wrong train'},
      {kind: 'grammar', tag: 'Past tense', said: 'I go yesterday', better: 'I went yesterday'}
    ],
    dismissedCorrections: ['He take the wrong train.'],
    phrases: ['set aside', 'under pressure'],
    examples: ['Set aside cash, then set aside time for planning.', 'I stayed calm under pressure.'],
    phraseDetails: [
      {source: 'I go yesterday', meaning: 'Reserve something for a particular purpose', usage: 'Use with time, money, or supplies.'},
      {source: 'They goed to town', meaning: 'In a stressful situation'}
    ]
  }
};

function freeze(value) {
  if (value && typeof value === 'object') {
    for (const member of Object.values(value)) freeze(member);
    Object.freeze(value);
  }
  return value;
}

freeze(report);
const grammarOptions = {sessions: [report], kind: 'grammar'};
const exercise = practice.selectExercise(grammarOptions);
assert.equal(exercise.kind, 'grammar');
assert.deepEqual(exercise.source, {collection: 'corrections', sessionId: 'lesson-41', index: 1});
assert.equal(exercise.level, 'B2');
assert.equal(exercise.recognition.quote, 'I go yesterday');
assert.equal(exercise.hints.retrieval, 'Past tense');
assert.equal(exercise.reveal.answer, 'I went yesterday');
assert.match(exercise.reveal.explanation, /finished event/);
assert.match(exercise.retrieval.prompt, /recall.*language point/i);
assert.deepEqual(practice.selectExercise(grammarOptions), exercise);

for (const index of [0, 2, 3]) {
  assert.equal(practice.selectExercise({...grammarOptions, source: {index}}), null);
}
assert.deepEqual(practice.selectExercise({...grammarOptions, source: exercise.source}), exercise);
assert.equal(practice.selectExercise({...grammarOptions, source: {sessionId: 'missing'}}), null);
const fromAnotherReport = {...report, id: 'another'};
assert.deepEqual(practice.selectExercise({...grammarOptions, sessions: [fromAnotherReport, report], source: exercise.source}), exercise);

const prompts = [exercise.retrieval, exercise.production, ...exercise.delayed];
assert.equal(new Set(prompts.map(item => item.id)).size, 4);
assert.equal(new Set(prompts.map(item => item.domain)).size, 4);
assert.ok(prompts.every(item => item.domain !== 'travel'));
for (const stage of [exercise.production, ...exercise.delayed]) {
  assert.doesNotMatch(stage.prompt, /\bwent\b|past tense|recall the language point|finished event/i);
  assert.deepEqual(Object.keys(stage).sort(), ['domain', 'id', 'prompt']);
}
const young = practice.selectExercise({...grammarOptions, level: 'A1'});
const advanced = practice.selectExercise({...grammarOptions, level: 'C2'});
assert.match(young.production.prompt, /one short detail/i);
assert.match(advanced.production.prompt, /listener might question/i);
assert.equal(advanced.production.id, young.production.id);
assert.deepEqual(practice.selectExercise({...grammarOptions, level: 'invalid'}), exercise);

const firstDelayed = practice.nextDelayed(exercise);
const secondDelayed = practice.nextDelayed(exercise, [firstDelayed.id]);
assert.notEqual(firstDelayed.id, secondDelayed.id);
assert.notEqual(firstDelayed.domain, secondDelayed.domain);
assert.equal(practice.nextDelayed(exercise, [firstDelayed.domain, secondDelayed]), null);
assert.equal(practice.nextDelayed(null), null);
firstDelayed.prompt = 'Changed elsewhere';
assert.notEqual(practice.nextDelayed(exercise).prompt, firstDelayed.prompt);
const fresh = practice.selectExercise({...grammarOptions, usedContexts: [exercise.retrieval]});
assert.ok(fresh);
assert.ok([fresh.retrieval, fresh.production, ...fresh.delayed].every(item => item.domain !== exercise.retrieval.domain));
assert.equal(practice.selectExercise({...grammarOptions, usedContexts: ['other-work', 'study']}), null);

const vocabulary = practice.selectExercise({sessions: [report], kind: 'vocabulary'});
assert.equal(vocabulary.kind, 'vocabulary');
assert.deepEqual(vocabulary.source, {collection: 'phrases', sessionId: 'lesson-41', index: 0});
assert.equal(vocabulary.reveal.answer, 'set aside');
assert.equal(vocabulary.reveal.learnerQuote, 'I go yesterday');
assert.equal(vocabulary.recognition.quote, '____ cash, then ____ time for planning.');
assert.match(vocabulary.hints.retrieval, /Reserve something/);
assert.match(vocabulary.retrieval.prompt, /recall.*expression/i);
for (const stage of [vocabulary.production, ...vocabulary.delayed]) {
  assert.doesNotMatch(stage.prompt, /set aside|reserve something|i go yesterday|recall the expression/i);
}
const otherPhrase = practice.selectExercise({sessions: [report], kind: 'vocabulary', source: {index: 1}});
assert.equal(otherPhrase.reveal.answer, 'under pressure');
assert.equal(otherPhrase.reveal.learnerQuote, undefined);
assert.deepEqual(
  practice.selectExercise({sessions: [report], source: vocabulary.source, kind: 'vocabulary'}),
  vocabulary
);

const deck = freeze([
  {key: 'empty', phrase: ' '},
  {key: 'unusable', phrase: 'transitory'},
  {key: 'lesson-41:1', sessionId: 'lesson-41', phrase: 'under pressure', example: 'I stayed calm under pressure.'},
  {key: 'day:fd52', phrase: 'cut corners', meaning: 'Skip steps to save work', usage: 'Use for shortcuts that reduce quality.'},
  {key: 'duplicate', phrase: 'Cut Corners', meaning: 'Skip steps to save work'}
]);
const sameTerm = practice.selectExercise({deck, kind: 'vocabulary'});
assert.deepEqual(sameTerm.source, {collection: 'deck', key: 'lesson-41:1', sessionId: 'lesson-41'});
const saved = practice.selectExercise({deck, source: {key: 'day:fd52'}});
assert.deepEqual(saved.source, {collection: 'deck', key: 'day:fd52'});
assert.match(saved.recognition.quote, /skip steps/i);
assert.equal(saved.reveal.answer, 'cut corners');
assert.deepEqual(practice.selectExercise({deck, source: {key: 'unusable'}}), null);
assert.equal(practice.selectExercise({sessions: [{...report, flagged: true}], deck, source: {key: 'lesson-41:1'}}), null);
assert.equal(practice.selectExercise({deck, sessions: [report], source: {key: 'day:fd52'}, kind: 'grammar'}), null);

const singleCorrection = (correction, session = {}) => ({
  id: 99, caption: 'I meet Amy in December', ai: {corrections: [correction]}, ...session
});
const correction = {tag: 'Simple past', said: 'I meet Amy in December.', better: 'I met Amy in December.'};
assert.equal(practice.selectExercise({sessions: [singleCorrection(correction)]}).source.sessionId, '99');
assert.ok(practice.selectExercise({sessions: [singleCorrection({...correction, said: 'I meet   Amy'})]}));
assert.equal(practice.selectExercise({sessions: [singleCorrection({...correction, said: 'ember'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection({...correction, tag: 'New mystery structure'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection({...correction, why: 'Your original is also correct.'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection({...correction, better: 'I MEET Amy in December!'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection(correction, {mode: 'geminiChat'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection(correction, {mode: 'shadow'})]}), null);
assert.equal(practice.selectExercise({sessions: [singleCorrection(correction, {ai: {usable: false, corrections: [correction]}})]}), null);

const answerInScenario = practice.selectExercise({
  deck: [{key: 'avoid', phrase: 'a setback', example: 'I recovered from a setback.'}]
});
assert.ok(answerInScenario);
const repeatedScenario = practice.selectExercise({
  deck: [{key: 'repeat', phrase: 'behind schedule', example: 'We are behind schedule.',
    topic: 'A route you planned is unavailable. Explain your response and the next step.'}]
});
assert.ok(repeatedScenario);
assert.ok([repeatedScenario.retrieval, repeatedScenario.production, ...repeatedScenario.delayed]
  .every(item => item.domain !== 'travel'));
assert.ok([answerInScenario.retrieval, answerInScenario.production, ...answerInScenario.delayed]
  .every(item => !/\ba setback\b/i.test(item.prompt)));
const punctuation = practice.selectExercise({
  deck: [{key: 'punct', phrase: 'don’t mind', example: "I don't mind a delay, and they DON’T-MIND a change."}]
});
assert.equal(punctuation.recognition.quote, 'I ____ a delay, and they ____ a change.');

for (const options of [
  undefined, null, {}, 'wrong', {sessions: 'wrong'}, {kind: 'unknown'}, {source: 'wrong', sessions: [report]},
  {sessions: [null, {}, {id: 'broken', ai: {corrections: [null, 1, {}, {said: true}], phrases: [null, {}, false]}}]},
  {deck: [undefined, null, 7, {}, {key: 'wrong', phrase: 12, meaning: {}}]}
]) assert.equal(practice.selectExercise(options), null);

const paths = practice.listAdvancedPaths();
assert.deepEqual(paths.map(path => path.id), ['interview', 'workplace', 'academic', 'debate', 'storytelling', 'register', 'negotiation', 'paraphrase', 'nuance']);
const scenarioPrompts = new Set();
for (const path of paths) {
  assert.ok(path.focus.length > 25);
  assert.ok(path.stages.length >= 3);
  let previousTime = 0;
  for (const stage of path.stages) {
    assert.ok(stage.title.length > 8);
    assert.ok(stage.prompt.length > 90);
    assert.equal(scenarioPrompts.has(stage.prompt), false);
    scenarioPrompts.add(stage.prompt);
    assert.ok(stage.seconds > previousTime);
    assert.ok(stage.followUps.length >= 2 && stage.followUps.every(question => question.endsWith('?')));
    assert.ok(stage.criteria.length >= 2 && stage.criteria.every(item => item.length > 20));
    assert.equal('score' in stage, false);
    previousTime = stage.seconds;
  }
  assert.deepEqual(practice.getAdvancedPath(path.id), path);
}
paths[0].stages[0].followUps[0] = 'Mutated outside the module';
assert.notEqual(practice.getAdvancedPath('interview').stages[0].followUps[0], paths[0].stages[0].followUps[0]);
assert.equal(practice.getAdvancedPath('missing'), null);

const sandbox = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve(asset), 'utf8'), sandbox);
assert.equal(Object.keys(sandbox).join(','), 'SpeakingTransfer');
assert.equal(JSON.stringify(sandbox.SpeakingTransfer.selectExercise(grammarOptions)), JSON.stringify(exercise));
assert.equal(JSON.stringify(sandbox.SpeakingTransfer.listAdvancedPaths()), JSON.stringify(practice.listAdvancedPaths()));
console.log('PASS: speaking transfer evidence, context freshness, answer separation, six advanced paths and browser/Node parity');
