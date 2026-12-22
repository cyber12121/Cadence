const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const { initial, reduce, view } = require('../app/src/main/assets/pron-session.js');

function send(state, type, fields = {}) {
  return reduce(state, { itemId: view(state).itemId, type, ...fields });
}

function record(state, attemptId, evidence, fields = {}) {
  state = send(state, 'pronRecord', { attemptId });
  state = send(state, 'pronStop', { attemptId });
  return send(state, 'captureReady', { attemptId, takeId: `take-${attemptId}`, evidence, ...fields });
}

function audio(state, fields = {}) {
  return { source: 'audio', validated: true, targetId: view(state).itemId, ...fields };
}

function persisted(state) {
  return JSON.parse(JSON.stringify(view(state).savedProgress));
}

const words = [{ id: 'word-1', prompt: 'Thin', soundId: 'th' }, { id: 'word-2', prompt: 'Three' }];

test('the browser asset publishes the three-function session API', () => {
  const source = fs.readFileSync(require.resolve('../app/src/main/assets/pron-session.js'), 'utf8');
  const window = {};
  vm.runInNewContext(source, { window });
  assert.deepEqual(Object.keys(window.PronSession), ['initial', 'reduce', 'view']);
});

test('the assessment starts with five original prompts and accepts each line once', () => {
  let state = initial({ skill: 'assessment', caller: 'coach21' });
  assert.equal(view(state).screen, 'assessment');
  assert.deepEqual(view(state).progress, { completed: 0, total: 5, current: 1 });
  assert.equal(new Set(view(state).items.map(item => item.prompt)).size, 5);
  for (let line = 1; line <= 5; line++) {
    const itemId = view(state).itemId;
    assert.equal(send(state, 'pronAccept'), state);
    state = record(state, `assessment-${line}`);
    assert.equal(view(state).canReplay, true);
    assert.equal(view(state).evidence, null);
    assert.equal(send(state, 'pronNext'), state);
    state = send(state, 'pronAccept');
    assert.equal(send(state, 'pronAccept', { itemId }), state);
    assert.equal(view(state).progress.completed, line);
  }
  assert.equal(view(state).complete, true);
  assert.equal(view(state).screen, 'assessment');
  state = send(state, 'pronNext');
  assert.equal(view(state).screen, 'focus');
  assert.match(view(state).cue, /Listen and compare/);
  assert.deepEqual(view(state).items, []);
  assert.ok(view(state).focusOptions.length > 0);
  assert.equal(view(send(state, 'pronDone')).returnTo, 'coach21');
});

test('recording, stop, errors and playback use the current item and attempt', () => {
  const start = initial({ skill: 'challenge', targets: words });
  const recording = send(start, 'pronRecord', { attemptId: 'first' });
  assert.equal(view(start).phase, 'ready');
  assert.equal(view(recording).phase, 'recording');
  assert.equal(send(recording, 'pronRecord', { attemptId: 'second' }), recording);
  assert.equal(send(recording, 'captureReady', { attemptId: 'first', takeId: 'too-early' }), recording);
  assert.equal(send(recording, 'pronStop', { attemptId: 'second' }), recording);
  const checking = send(recording, 'pronStop', { attemptId: 'first' });
  assert.equal(view(checking).phase, 'checking');
  assert.deepEqual(view(checking).actions, ['pronDone', 'pronDiscard']);
  assert.equal(send(checking, 'pronStop', { attemptId: 'first' }), checking);
  assert.equal(send(checking, 'captureError', { attemptId: 'first', itemId: 'word-2' }), checking);
  assert.equal(send(checking, 'captureReady', { attemptId: 'old', takeId: 'old' }), checking);
  const review = send(checking, 'captureReady', { attemptId: 'first', takeId: 'saved' });
  assert.equal(view(review).phase, 'review');
  assert.equal(view(review).takeId, 'saved');
  assert.equal(view(review).attemptId, '');
  assert.equal(send(review, 'captureReady', { attemptId: 'first', takeId: 'dup' }), review);
  assert.equal(send(review, 'pronYou'), review);
  assert.equal(send(review, 'pronCoach'), review);
  const next = send(review, 'pronNext');
  assert.equal(view(next).itemId, 'word-2');
  assert.equal(send(next, 'pronNext', { itemId: 'word-1' }), next);
  assert.equal(send(next, 'captureReady', { itemId: 'word-1', attemptId: 'first', takeId: 'late' }), next);
});

test('a failed retry or repeated cancellation preserves the last successful take', () => {
  const first = record(initial({ targets: words }), 'first');
  let state = send(first, 'pronRecord', { attemptId: 'second' });
  assert.equal(view(state).canReplay, false);
  state = send(state, 'pronStop', { attemptId: 'second' });
  const cancel = { type: 'pronDiscard', itemId: 'word-1', attemptId: 'second' };
  const restored = reduce(state, cancel);
  assert.equal(view(restored).phase, 'review');
  assert.equal(view(restored).takeId, 'take-first');
  assert.equal(reduce(restored, cancel), restored);
  assert.equal(send(restored, 'pronRecord', { attemptId: 'second' }), restored);
  state = send(restored, 'pronRecord', { attemptId: 'third' });
  assert.equal(send(state, 'captureError', { attemptId: 'second' }), state);
  state = send(state, 'captureError', { attemptId: 'third', message: 'Microphone disconnected.' });
  assert.equal(view(state).phase, 'review');
  assert.equal(view(state).takeId, 'take-first');
  assert.equal(view(state).error, 'Microphone disconnected.');
  assert.equal(view(state).progress.completed, 0);
  const redone = record(state, 'fourth');
  const discarded = send(redone, 'pronDiscard', { attemptId: 'fourth' });
  assert.equal(view(discarded).takeId, 'take-first');
  assert.equal(send(discarded, 'pronDiscard', { attemptId: 'fourth' }), discarded);
});

test('unavailable captures recover without a take and exiting rejects late callbacks', () => {
  const start = initial({ targets: words, caller: 'history' });
  let state = send(start, 'pronRecord', { attemptId: 'first' });
  state = send(state, 'pronStop', { attemptId: 'first' });
  state = send(state, 'captureReady', { attemptId: 'first' });
  assert.equal(view(state).phase, 'error');
  assert.ok(view(state).actions.includes('pronRecord'));
  assert.equal(view(state).canReplay, false);
  assert.equal(view(state).evidence, null);
  state = send(state, 'pronRecord', { attemptId: 'second' });
  state = send(state, 'pronDone');
  assert.equal(view(state).exited, true);
  assert.equal(view(state).returnTo, 'history');
  assert.equal(send(state, 'captureError', { attemptId: 'second' }), state);
  assert.deepEqual(view(state).actions, []);
});

test('audio-derived results may exist without a replay and no audio is exported', () => {
  const start = initial({ targets: words });
  const evidence = audio(start, { score: { value: 0, scaleId: 'pair-v1' }, bytes: 'secret-bytes' });
  const state = record(start, 'first', evidence, { canReplay: false, rawAudio: 'unretained' });
  assert.equal(view(state).canReplay, false);
  assert.equal(view(state).evidence.score.value, 0);
  assert.deepEqual(Object.keys(persisted(send(state, 'pronNext')).accepted[0]), ['itemId', 'evidence']);
  assert.doesNotMatch(JSON.stringify(view(state)), /secret-bytes|unretained/);
});

test('text, unknown provenance, wrong targets and incomplete audio never yield a measured result', () => {
  const start = initial({ targets: words });
  const observations = [{ soundId: 'th', word: 'Thin', status: 'practice', kind: 'substitution' }];
  const valid = audio(start, { score: { value: 50, scaleId: 'acoustic-v1' }, alignment: 'reliable', observations });
  const invalidPayloads = [
    { ...valid, source: 'text' }, { ...valid, validated: false }, { ...valid, targetId: 'word-2' },
    { ...valid, partial: true }, { ...valid, truncated: true }, { ...valid, uncertain: true },
    { ...valid, score: { value: 101, scaleId: 'acoustic-v1' }, alignment: 'unreliable' },
    { ...valid, score: null, observations: [{ ...observations[0], word: 'Invented' }] },
    { score: valid.score, observations }, { ...valid, score: null, alignment: 'uncertain' }
  ];
  for (const [index, payload] of invalidPayloads.entries()) {
    const state = record(start, `check-${index}`, payload);
    assert.equal(view(state).evidence, null);
    const tip = view(send(state, 'pronTip')).tip;
    assert.equal(tip.issue, null);
    assert.ok(tip.cue);
  }
  const ignoredQuiz = send(start, 'quizAnswer', { correct: true });
  assert.equal(ignoredQuiz, start);
});

test('trusted alignment supports a scoped tip and closing it preserves the take', () => {
  const start = initial({ targets: words });
  const state = record(start, 'first', audio(start, {
    alignment: 'reliable', observations: [
      { soundId: 'other', sound: 'ɪ', word: 'Thin', status: 'practice', kind: 'omission' },
      { soundId: 'th', word: 'Thin', status: 'practice', kind: 'substitution', heardText: 'made-up spelling' }
    ]
  }));
  const opened = send(state, 'pronTip');
  assert.equal(view(opened).tip.issue.soundId, 'th');
  assert.equal(view(opened).tip.issue.kind, 'substitution');
  assert.equal(view(opened).tip.issue.heardText, undefined);
  const closed = send(opened, 'pronCloseTip');
  assert.equal(view(closed).tip, null);
  assert.equal(view(closed).takeId, 'take-first');
  assert.equal(view(closed).itemId, view(state).itemId);
});

test('retry differences use percentage points on the same item and named scale', () => {
  const start = initial({ targets: words });
  const score = (state, value, scaleId) => audio(state, { score: { value, scaleId } });
  let state = record(start, 'first', score(start, 26, 'pair-v1'));
  assert.equal(view(state).evidence.deltaPoints, null);
  state = record(state, 'second', score(state, 85, 'pair-v1'));
  assert.equal(view(state).evidence.deltaPoints, 59);
  state = record(state, 'third', score(state, 84, 'different'));
  assert.equal(view(state).evidence.deltaPoints, null);
  state = send(state, 'pronNext');
  state = record(state, 'fourth', score(state, 20, 'different'));
  assert.equal(view(state).evidence.deltaPoints, null);
  state = send(state, 'pronNext');
  assert.equal(view(state).complete, true);
  assert.equal(view(state).screen, 'hub');
});

test('accepted evidence builds Strengths and Focus, and example practice returns to its result', () => {
  let state = initial({ skill: 'assessment', caller: 'coach21', targets: words });
  for (const [index, word] of ['Thin', 'Three'].entries()) {
    state = record(state, `take-${index}`, audio(state, { alignment: 'reliable', observations: [
      { soundId: 'th', word, status: 'practice', kind: 'omission' },
      { soundId: 'other', sound: 'n', word, status: 'match' }
    ] }));
    state = send(state, 'pronAccept');
  }
  state = send(state, 'pronNext');
  assert.equal(view(state).screen, 'strengths');
  assert.equal(view(state).items[0].sound, 'n');
  assert.equal(view(state).recommendedFocusId, 'th');
  const chipId = view(state).items[0].examples[1].id;
  let child = send(state, 'pronStart', { itemId: chipId });
  assert.equal(view(child).screen, 'practice');
  assert.equal(view(child).prompt, 'Three');
  const firstExample = send(state, 'pronStart', { itemId: view(state).items[0].examples[0].id });
  assert.notEqual(view(child).itemId, view(firstExample).itemId);
  child = record(child, 'child-attempt');
  state = send(child, 'pronDone');
  assert.equal(view(state).screen, 'strengths');
  state = send(state, 'pronNext');
  assert.equal(view(state).screen, 'focus');
  assert.equal(view(state).items[0].soundId, 'th');
  assert.equal(view(state).items[0].count, 2);
  state = send(state, 'pronStart', { itemId: 'pron-focus:th' });
  const result = view(send(state, 'pronNext'));
  const daily = initial({ skill: 'daily', focusId: result.focusId || result.recommendedFocusId, dayId: '2026-12-21' });
  assert.equal(view(daily).prompt, 'thin');
  assert.match(view(daily).items.at(-1).prompt, /Three.*Thursday/);
});

test('mixed and repeated observations in one recording do not satisfy the minimum across takes', () => {
  let state = initial({ skill: 'assessment', targets: words });
  const repeated = { soundId: 'th', word: 'Thin', status: 'practice' };
  state = send(record(state, 'first', audio(state, { alignment: 'reliable', observations: [repeated, repeated] })), 'pronAccept');
  const conflicting = { soundId: 'th', word: 'Three', status: 'practice' };
  state = send(record(state, 'second', audio(state, { alignment: 'reliable', observations: [conflicting, { ...conflicting, status: 'match' }] })), 'pronAccept');
  state = send(state, 'pronNext');
  assert.equal(view(state).screen, 'focus');
  assert.deepEqual(view(state).items, []);
  assert.equal(view(state).recommendedFocusId, '');
});

test('results surface three priorities and keep further supported examples available', () => {
  let state = initial({ skill: 'assessment', targets: words });
  for (const [index, word] of ['Thin', 'Three'].entries()) {
    const observations = ['th', 'short-i', 'long-ee', 'v'].map(soundId => ({ soundId, word, status: 'practice' }));
    state = record(state, `take-${index}`, audio(state, { alignment: 'reliable', observations }));
    state = send(state, 'pronAccept');
  }
  state = send(state, 'pronNext');
  assert.equal(view(state).screen, 'focus');
  assert.equal(view(state).items.length, 3);
  assert.equal(view(state).moreItems.length, 1);
  const example = view(state).moreItems[0].examples[0];
  assert.equal(view(send(state, 'pronStart', { itemId: example.id })).prompt, example.prompt);
});

test('assessment results skip empty groups and restore the current results screen', () => {
  const context = { skill: 'assessment', targets: words };
  let state = initial(context);
  for (const [index, word] of ['Thin', 'Three'].entries()) {
    const evidence = audio(state, { alignment: 'reliable', observations: [{ soundId: 'th', word, status: 'match' }] });
    state = send(record(state, `take-${index}`, evidence), 'pronAccept');
  }
  state = send(state, 'pronNext');
  const restored = initial({ ...context, savedProgress: persisted(state) });
  assert.equal(view(restored).screen, 'strengths');
  assert.equal(view(restored).items[0].soundId, 'th');
  state = send(restored, 'pronNext');
  assert.equal(view(state).screen, 'hub');
  assert.equal(view(initial({ ...context, savedProgress: persisted(state) })).screen, 'hub');
});

test('daily plans work without assessment, preserve order and scope resume to the selected day', () => {
  const context = { caller: 'progress', skill: 'daily', dayId: '2026-12-21' };
  let state = initial(context);
  assert.equal(view(state).screen, 'hub');
  state = send(state, 'pronStart', { itemId: 'pron-focus:th' });
  assert.equal(view(state).screen, 'hub');
  assert.deepEqual(view(state).items.map(item => item.prompt), ['thin', 'three', 'Thursday', 'Three friends meet on Thursday.']);
  state = send(state, 'pronStart');
  assert.equal(view(state).screen, 'practice');
  state = send(record(state, 'first'), 'pronNext');
  state = send(state, 'pronRecord', { attemptId: 'unsaved' });
  const savedProgress = persisted(state);
  assert.doesNotMatch(JSON.stringify(savedProgress), /unsaved|take-first/);
  state = initial({ ...context, savedProgress });
  assert.deepEqual(view(state).progress, { completed: 1, total: 4, current: 2 });
  assert.equal(view(state).prompt, 'three');
  assert.equal(view(state).phase, 'ready');
  state = send(state, 'pronStart');
  assert.equal(send(state, 'captureReady', { attemptId: 'unsaved', takeId: 'late' }), state);
  assert.equal(view(initial({ ...context, dayId: '2026-12-22', focusId: 'th', savedProgress })).progress.completed, 0);
  assert.equal(view(initial({ ...context, focusId: 'short-i', savedProgress })).progress.completed, 0);
  assert.equal(view(send(state, 'pronDone')).returnTo, 'progress');
});

test('free entry previews sentence breaks and starts directly with supplied text', () => {
  const editor = initial({ skill: 'free', caller: 'coach21' });
  assert.equal(view(editor).screen, 'free');
  assert.equal(view(editor).actions.includes('pronStart'), false);
  assert.equal(send(editor, 'pronStart', { text: ' \t ' }), editor);
  assert.equal(send(editor, 'pronStart', { text: '... !' }), editor);
  const text = 'First sentence.\nSecond question? Third line';
  const edited = send(editor, 'freeText', { text });
  assert.deepEqual(view(edited).items.map(item => item.prompt), ['First sentence.', 'Second question?', 'Third line']);
  assert.ok(view(edited).actions.includes('pronStart'));
  const practice = send(editor, 'pronStart', { text, sessionId: 'document-v1' });
  assert.equal(view(practice).screen, 'practice');
  assert.equal(view(practice).prompt, 'First sentence.');
  assert.equal(view(practice).itemId, 'free-1');
  assert.equal(view(practice).savedProgress.sessionId, 'document-v1');
  const long = send(editor, 'freeText', { text: 'A short phrase '.repeat(100) });
  assert.ok(view(long).prompt.length > 450);
  assert.ok(view(long).items.every(item => item.prompt.split(' ').length <= 14 && item.prompt.length <= 145));
});

test('free resume requires a caller-issued document/version ID and stores no learner text', () => {
  const context = { skill: 'free', caller: 'coach21', text: 'Private first line. The second line.' };
  const editor = initial(context);
  const started = send(editor, 'pronStart', { sessionId: 'document-v1' });
  const savedProgress = persisted(send(record(started, 'first'), 'pronNext'));
  assert.doesNotMatch(JSON.stringify(savedProgress), /Private|second line|take-first/);
  const restored = initial({ ...context, sessionId: 'document-v1', savedProgress });
  assert.equal(view(restored).screen, 'practice');
  assert.equal(view(restored).prompt, 'The second line.');
  const replacement = 'Another passage. Entirely different.';
  for (const sessionId of [undefined, 'document-v2']) {
    const newEditor = initial({ ...context, text: replacement, sessionId, savedProgress });
    assert.equal(view(newEditor).screen, 'free');
    assert.equal(view(newEditor).progress.completed, 0);
    assert.equal(view(send(newEditor, 'pronStart')).prompt, 'Another passage.');
  }
  const edited = send(initial({ ...context, sessionId: 'document-v1' }), 'freeText', { text: replacement });
  assert.equal(view(send(edited, 'pronStart')).savedProgress.sessionId, '');
});

test('restored queues ignore duplicate and irrelevant completed IDs', () => {
  const context = { skill: 'challenge', targets: words };
  const savedProgress = persisted(initial(context));
  savedProgress.accepted = [{ itemId: 'word-1' }, { itemId: 'word-1' }, { itemId: 'unknown' }];
  const state = initial({ ...context, savedProgress });
  assert.equal(view(state).itemId, 'word-2');
  assert.equal(view(state).progress.completed, 1);
  const changed = initial({ ...context, targets: words.slice().reverse(), savedProgress });
  assert.equal(view(changed).progress.completed, 0);
});
