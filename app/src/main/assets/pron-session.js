(function () {
  'use strict';

  const assessment = [
    { id: 'assessment-1', prompt: 'Three thin branches bent in the wind.' },
    { id: 'assessment-2', prompt: 'Leave the green bag beside the window.' },
    { id: 'assessment-3', prompt: 'Victor moved five chairs into the room.' },
    { id: 'assessment-4', prompt: 'On Thursday, we will finish the little bridge.' },
    { id: 'assessment-5', prompt: 'The evening breeze carried leaves over the pond.' }
  ];

  const focuses = [
    { id: 'th', sound: 'θ', label: 'TH in thin', cue: 'Let the tip of your tongue touch the edge of your top teeth and breathe out gently.', words: ['thin', 'three', 'Thursday'], line: 'Three friends meet on Thursday.' },
    { id: 'short-i', sound: 'ɪ', label: 'Short I in sit', cue: 'Keep your tongue high and relaxed, with your lips slightly open.', words: ['six', 'little', 'fish'], line: 'Six little fish swam past the rocks.' },
    { id: 'long-ee', sound: 'i', label: 'EE in see', cue: 'Raise the front of your tongue and hold the vowel steadily.', words: ['green', 'leaves', 'breeze'], line: 'Green leaves moved in the breeze.' },
    { id: 'v', sound: 'v', label: 'V in van', cue: 'Touch your lower lip to your top teeth and let your voice vibrate.', words: ['van', 'five', 'visitors'], line: 'Five visitors waited beside the van.' },
    { id: 'voiced-th', sound: 'ð', label: 'TH in there', cue: 'Rest the tongue tip lightly between your teeth and add voice.', words: ['there', 'this', 'brother'], line: 'My brother lives over there.' },
    { id: 'r', sound: 'ɹ', label: 'R in right', cue: 'Draw the tongue slightly back without touching the roof of your mouth.', words: ['right', 'around', 'story'], line: 'Read the right story around noon.' },
    { id: 'l', sound: 'l', label: 'L in light', cue: 'Touch the tongue tip to the ridge behind your upper teeth and let air pass the sides.', words: ['light', 'clearly', 'table'], line: 'Leave the light clearly on the table.' },
    { id: 'w', sound: 'w', label: 'W in water', cue: 'Round your lips tightly, then open smoothly into the vowel.', words: ['water', 'window', 'Wednesday'], line: 'We waited by the window on Wednesday.' },
    { id: 'sh', sound: 'ʃ', label: 'SH in sugar', cue: 'Round your lips slightly and let steady air brush past the raised tongue.', words: ['sugar', 'should', 'finish'], line: 'She should finish the fresh dish.' },
    { id: 'ae', sound: 'æ', label: 'A in back', cue: 'Open your jaw wide and keep the front of your tongue low and forward.', words: ['back', 'practice', 'matter'], line: 'Pack the black bag before practice.' }
  ];

  const screens = ['hub', 'assessment', 'strengths', 'focus', 'practice', 'free'];
  const actions = {
    start: 'pronStart', coach: 'pronCoach', you: 'pronYou', record: 'pronRecord',
    stop: 'pronStop', discard: 'pronDiscard', accept: 'pronAccept', tip: 'pronTip',
    closeTip: 'pronCloseTip', next: 'pronNext', done: 'pronDone'
  };
  const listenCue = 'Listen to the coach, then compare your take.';
  const clean = (value, limit = 450) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const cleanFree = value => clean(value, 1600);
  const id = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_.:-]{0,119}$/i.test(value) ? value : '';
  const token = value => typeof value === 'string' && value.length <= 160 && value.trim() === value ? value : '';
  const list = value => Array.isArray(value) ? value : [];
  const focusFor = value => focuses.find(focus => focus.id === value);

  function cleanTargets(input) {
    const seen = new Set();
    return list(input).flatMap(row => {
      const itemId = id(row?.id);
      const prompt = clean(row?.prompt);
      if (!itemId || !prompt || seen.has(itemId) || /^pron-(session|focus|example):/i.test(itemId)) return [];
      seen.add(itemId);
      return [{ id: itemId, prompt, cue: clean(row.cue), tip: clean(row.tip), kind: id(row.kind), soundId: id(row.soundId) }];
    });
  }

  function dailyTargets(focus) {
    if (!focus) return [];
    const targets = focus.words.map((prompt, index) => ({ id: `daily-${focus.id}-${index + 1}`, prompt, kind: 'word' }));
    targets.push({ id: `daily-${focus.id}-line`, prompt: focus.line, kind: 'shadowing' });
    return cleanTargets(targets.map(target => ({ ...target, cue: focus.cue, soundId: focus.id })));
  }

  function freeTargets(input) {
    const lines = [];
    for (const sentence of input.split(/(?<=[.!?])\s+|[\r\n]+/u)) {
      let line = [];
      let length = 0;
      for (const word of sentence.trim().split(/\s+/u).filter(Boolean)) {
        if (word.length > 145) return [];
        if (line.length >= 14 || length + word.length > 145) {
          if (/\p{L}/u.test(line.join(' '))) lines.push(line.join(' '));
          line = [];
          length = 0;
        }
        line.push(word);
        length += word.length + 1;
      }
      if (/\p{L}/u.test(line.join(' '))) lines.push(line.join(' '));
    }
    return cleanTargets(lines.map((prompt, index) => ({ id: `free-${index + 1}`, prompt, kind: 'line' })));
  }

  function cleanEvidence(evidence, target) {
    // The capture adapter verifies audio provenance and alignment quality before dispatch.
    if (!target || evidence?.source !== 'audio' || evidence.validated !== true || evidence.targetId !== target.id ||
      evidence.partial || evidence.truncated || evidence.uncertain) return null;
    const score = evidence.score;
    const scaleId = id(score?.scaleId);
    const estimate = scaleId && Number.isFinite(score.value) && score.value >= 0 && score.value <= 100
      ? { value: score.value, scaleId } : null;
    const words = new Set((target.prompt.toLowerCase().match(/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu) || []));
    const observations = evidence.alignment === 'reliable' ? list(evidence.observations).slice(0, 64).flatMap(observation => {
      const soundId = id(observation?.soundId);
      const word = clean(observation?.word, 64);
      const sound = focusFor(soundId)?.sound || clean(observation?.sound, 16);
      const status = observation?.status;
      if (!soundId || soundId.length > 64 || !sound || !words.has(word.toLowerCase()) || !['match', 'practice'].includes(status)) return [];
      const kind = status === 'practice' && ['omission', 'insertion', 'substitution'].includes(observation.kind) ? observation.kind : '';
      return [{ soundId, sound, word, status, kind }];
    }) : [];
    if (!estimate && !observations.length) return null;
    return { source: 'audio', validated: true, targetId: target.id, alignment: observations.length ? 'reliable' : '', score: estimate, observations };
  }

  function restoreAccepted(saved, targets) {
    const completed = new Map(list(saved?.accepted).filter(row => row && id(row.itemId)).map(row => [row.itemId, row]));
    return targets.flatMap(target => {
      const row = completed.get(target.id);
      return row ? [{ itemId: target.id, evidence: cleanEvidence(row.evidence, target) }] : [];
    });
  }

  function initial(context = {}) {
    const skill = id(context.skill) || 'pronunciation';
    const dayId = id(context.dayId);
    const sessionId = id(context.sessionId);
    const saved = context.savedProgress;
    const matchingScope = saved?.version === 1 && saved.skill === skill && saved.dayId === dayId && saved.sessionId === sessionId;
    const focusId = id(context.focusId) || (matchingScope && id(saved.focusId)) || '';
    const freeText = cleanFree(context.text);
    let targets = cleanTargets(context.targets);
    if (!targets.length && skill === 'assessment') targets = cleanTargets(assessment);
    if (!targets.length && skill === 'daily') targets = dailyTargets(focusFor(focusId));
    if (!targets.length && skill === 'free') targets = freeTargets(freeText);
    const matchingTargets = matchingScope && (skill !== 'free' || sessionId) && (skill !== 'daily' || focusId === saved.focusId) &&
      list(saved.targetIds).length === targets.length && targets.every((target, index) => target.id === saved.targetIds[index]);
    const accepted = matchingTargets ? restoreAccepted(saved, targets) : [];
    const complete = targets.length > 0 && accepted.length === targets.length;
    let screen = screens.includes(context.screen) ? context.screen : '';
    if (!screen) {
      if (skill === 'assessment') screen = 'assessment';
      else if (skill === 'free' && !accepted.length) screen = 'free';
      else screen = skill === 'daily' || !targets.length ? 'hub' : 'practice';
    }
    const state = {
      caller: clean(context.caller, 160), skill, dayId, sessionId, focusId, screen, targets, freeText, accepted,
      phase: 'ready', attemptId: '', usedAttempts: new Set(), take: null, previousTake: null,
      tipOpen: false, error: '', exited: false, parent: null
    };
    if (complete && skill === 'assessment' && ['strengths', 'focus', 'hub'].includes(saved?.screen)) {
      const results = assessmentResults(accepted);
      state.screen = saved.screen === 'strengths' && !results.strengths.length ? 'focus' : saved.screen;
    } else if (complete && skill !== 'assessment') state.screen = 'hub';
    return state;
  }

  function assessmentResults(accepted) {
    const groups = new Map();
    for (const take of accepted) {
      const bySound = new Map();
      for (const observation of take.evidence?.observations || []) {
        if (!bySound.has(observation.soundId)) bySound.set(observation.soundId, []);
        bySound.get(observation.soundId).push(observation);
      }
      for (const [soundId, observations] of bySound) {
        const status = observations[0].status;
        if (observations.some(observation => observation.status !== status)) continue;
        if (!groups.has(soundId)) groups.set(soundId, { soundId, sound: observations[0].sound, match: 0, practice: 0, words: { match: new Set(), practice: new Set() } });
        const group = groups.get(soundId);
        if (observations.some(observation => observation.sound !== group.sound)) continue;
        group[status]++;
        for (const observation of observations) group.words[status].add(observation.word);
      }
    }
    const results = { strengths: [], focus: [] };
    for (const group of groups.values()) {
      if (group.match === group.practice) continue;
      const status = group.match > group.practice ? 'match' : 'practice';
      const count = group[status];
      if (count < 2) continue;
      const focus = focusFor(group.soundId);
      const examples = Array.from(group.words[status], (word, index) => ({ id: `pron-example:${group.soundId}:${index}`, prompt: word }));
      const card = { id: `pron-focus:${group.soundId}`, soundId: group.soundId, sound: group.sound, label: focus?.label || `/${group.sound}/`,
        prompt: examples[0].prompt, cue: focus?.cue || listenCue, examples, count };
      results[status === 'match' ? 'strengths' : 'focus'].push(card);
    }
    for (const cards of Object.values(results)) cards.sort((a, b) => b.count - a.count);
    return results;
  }

  function currentItem(state) {
    const completed = new Set(state.accepted.map(row => row.itemId));
    return state.targets.find(target => !completed.has(target.id));
  }

  function itemId(state, target) {
    return ['assessment', 'practice', 'hub'].includes(state.screen) && target
      ? target.id : `pron-session:${state.screen}`;
  }

  function controls(state, target) {
    if (state.exited) return [];
    const available = [actions.done];
    if (state.screen === 'free') return freeTargets(state.freeText).length ? [...available, actions.start] : available;
    if (state.screen === 'hub') return target || state.skill === 'daily' && !state.targets.length ? [...available, actions.start] : available;
    if (['strengths', 'focus'].includes(state.screen)) return [...available, actions.coach, actions.start, actions.next];
    if (!target) return state.skill === 'assessment' && state.accepted.length ? [...available, actions.next] : available;
    if (state.phase === 'recording') return [...available, actions.stop, actions.discard];
    if (state.phase === 'checking') return [...available, actions.discard];
    if (state.tipOpen) return [...available, actions.closeTip, actions.coach, actions.record, ...(state.take?.canReplay ? [actions.you] : [])];
    available.push(actions.coach, actions.record, actions.tip);
    if (state.take) {
      if (state.take.canReplay) available.push(actions.you);
      available.push(actions.discard, state.skill === 'assessment' ? actions.accept : actions.next);
    }
    return available;
  }

  function resetTake(state, extra = {}) {
    return { ...state, phase: 'ready', attemptId: '', take: null, previousTake: null, tipOpen: false, error: '', ...extra };
  }

  function begin(state, event, target) {
    if (state.screen === 'free') {
      const freeText = cleanFree(event.text ?? state.freeText);
      const targets = freeTargets(freeText);
      const sessionId = id(event.sessionId) || (freeText === state.freeText ? state.sessionId : '');
      return targets.length ? { ...state, screen: 'practice', sessionId, freeText, targets, accepted: [] } : state;
    }
    if (state.screen === 'hub' && target) return { ...state, screen: state.skill === 'assessment' ? 'assessment' : 'practice' };
    const focus = focuses.find(option => `pron-focus:${option.id}` === event.itemId);
    if (focus && state.skill === 'daily' && !state.targets.length) {
      return { ...state, focusId: focus.id, targets: dailyTargets(focus) };
    }
    if (focus && state.screen === 'focus') return { ...state, focusId: focus.id };
    if (!['strengths', 'focus'].includes(state.screen)) return state;
    const cards = assessmentResults(state.accepted)[state.screen];
    for (const card of cards) {
      const exampleIndex = card.examples.findIndex(row => row.id === event.itemId);
      const example = card.examples[exampleIndex];
      if (example) {
        const child = initial({ caller: state.caller, skill: 'word', targets: [{ id: `result-word:${card.soundId}:${exampleIndex}`, prompt: example.prompt, cue: card.cue, soundId: card.soundId }] });
        return { ...child, parent: state, usedAttempts: state.usedAttempts };
      }
    }
    return state;
  }

  function advance(state, target) {
    if (target && state.take) {
      const evidence = state.skill === 'assessment' ? state.take.evidence : null;
      const accepted = [...state.accepted, { itemId: target.id, evidence }];
      const screen = state.skill !== 'assessment' && accepted.length === state.targets.length ? 'hub' : state.screen;
      return resetTake(state, { accepted, screen });
    }
    const results = assessmentResults(state.accepted);
    if (state.screen === 'assessment') return { ...state, screen: results.strengths.length ? 'strengths' : 'focus' };
    if (state.screen === 'strengths' && results.focus.length) return { ...state, screen: 'focus' };
    if (state.screen === 'strengths' || state.screen === 'focus') return { ...state, screen: 'hub' };
    return state;
  }

  function reduce(state, event) {
    if (!state || state.exited || !event) return state;
    const target = currentItem(state);
    const currentId = itemId(state, target);
    const type = event.type;
    if (event.itemId !== currentId) {
      const canChoose = state.screen === 'strengths' || state.screen === 'focus' || state.screen === 'hub' && state.skill === 'daily' && !target;
      return canChoose && type === actions.start ? begin(state, event, target) : state;
    }
    if (type === 'freeText' && state.screen === 'free') {
      const freeText = cleanFree(event.text);
      return freeText === state.freeText ? state : { ...state, freeText, sessionId: '' };
    }
    if (type === 'captureReady' || type === 'captureError') {
      if (!state.attemptId || event.attemptId !== state.attemptId || !['recording', 'checking'].includes(state.phase)) return state;
      if (type === 'captureReady' && state.phase !== 'checking') return state;
      const takeId = token(event.takeId);
      if (type === 'captureError' || !takeId) {
        return { ...state, attemptId: '', phase: state.take ? 'review' : 'error', error: clean(event.message, 180) || 'No recording was available. Try again.' };
      }
      const take = { id: takeId, attemptId: state.attemptId, canReplay: event.canReplay !== false, evidence: cleanEvidence(event.evidence, target) };
      return { ...state, phase: 'review', attemptId: '', previousTake: state.take, take, error: '' };
    }
    const directlyEnteredText = type === actions.start && state.screen === 'free' && cleanFree(event.text);
    if (!directlyEnteredText && !controls(state, target).includes(type)) return state;
    switch (type) {
      case actions.start: return begin(state, event, target);
      case actions.record: {
        const attemptId = token(event.attemptId);
        if (!attemptId || state.usedAttempts.has(attemptId)) return state;
        return { ...state, phase: 'recording', attemptId, usedAttempts: new Set([...state.usedAttempts, attemptId]), tipOpen: false, error: '' };
      }
      case actions.stop:
        return event.attemptId === state.attemptId ? { ...state, phase: 'checking' } : state;
      case actions.discard:
        if (state.attemptId) return event.attemptId === state.attemptId
          ? { ...state, phase: state.take ? 'review' : 'ready', attemptId: '', error: '' } : state;
        return event.attemptId === state.take?.attemptId
          ? resetTake(state, { phase: state.previousTake ? 'review' : 'ready', take: state.previousTake }) : state;
      case actions.accept:
      case actions.next: return advance(state, target);
      case actions.tip: return { ...state, tipOpen: true };
      case actions.closeTip: return { ...state, tipOpen: false };
      case actions.done: return state.parent
        ? { ...state.parent, usedAttempts: state.usedAttempts }
        : resetTake(state, { exited: true });
      default: return state;
    }
  }

  function view(state) {
    const target = currentItem(state);
    const completed = state.accepted.length;
    const total = state.targets.length;
    const complete = total > 0 && total === completed;
    const results = state.skill === 'assessment' && complete ? assessmentResults(state.accepted) : { strengths: [], focus: [] };
    const cards = results[state.screen] || [];
    const hasResults = results.strengths.length > 0 || results.focus.length > 0;
    const focusOptions = (state.screen === 'focus' || state.screen === 'hub' && state.skill === 'daily' && !total)
      ? focuses.map(focus => ({ id: `pron-focus:${focus.id}`, label: focus.label, cue: focus.cue, selected: focus.id === state.focusId })) : [];
    const accepted = new Set(state.accepted.map(row => row.itemId));
    const queuedItems = state.screen === 'free' ? freeTargets(state.freeText) : state.targets;
    const items = ['strengths', 'focus'].includes(state.screen) ? cards.slice(0, 3) : queuedItems.map(row => ({ ...row, complete: accepted.has(row.id), current: row === target }));
    const estimate = state.take?.evidence?.score;
    const previousEstimate = state.previousTake?.evidence?.score;
    const deltaPoints = estimate && previousEstimate && estimate.scaleId === previousEstimate.scaleId
      ? Math.round((estimate.value - previousEstimate.value) * 100) / 100 : null;
    const issue = state.take?.evidence?.observations.find(row => row.kind && (!target?.soundId || row.soundId === target.soundId));
    return {
      screen: state.screen, skill: state.skill, itemId: itemId(state, target), phase: state.phase,
      prompt: state.screen === 'free' ? state.freeText : target?.prompt || '',
      cue: state.screen === 'focus' && !hasResults ? 'Listen and compare, then choose a sound to practise.' : target?.cue || '',
      progress: { completed, total, current: target ? state.targets.indexOf(target) + 1 : total },
      canReplay: state.take?.canReplay === true && !state.attemptId && !state.exited,
      evidence: state.take?.evidence ? { ...state.take.evidence, deltaPoints } : null,
      items, moreItems: cards.slice(3), focusOptions, focusId: state.focusId,
      recommendedFocusId: results.focus.find(card => focusFor(card.soundId))?.soundId || '',
      tip: state.tipOpen && target ? { cue: target.tip || focusFor(issue?.soundId || target.soundId)?.cue || target.cue || listenCue, issue: issue || null } : null,
      actions: controls(state, target), attemptId: state.attemptId, reviewAttemptId: state.take?.attemptId || '', takeId: state.take?.id || '',
      error: state.error, complete, exited: state.exited, returnTo: state.caller,
      savedProgress: { version: 1, skill: state.skill, dayId: state.dayId, sessionId: state.sessionId, focusId: state.focusId,
        targetIds: state.targets.map(row => row.id), accepted: state.accepted.map(row => ({ itemId: row.itemId,
          evidence: state.skill === 'assessment' ? row.evidence : null })), screen: state.screen }
    };
  }

  const api = { initial, reduce, view };
  if (typeof window !== 'undefined') window.PronSession = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
