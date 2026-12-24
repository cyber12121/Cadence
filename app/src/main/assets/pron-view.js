(function (root) {
  'use strict';

  var VALID_SCREENS = {
    hub: true,
    assessment: true,
    strengths: true,
    focus: true,
    practice: true,
    free: true
  };

  var VALID_PHASES = {
    ready: true,
    recording: true,
    checking: true,
    review: true,
    error: true
  };

  var KIND_LABELS = {
    omission: 'Missing',
    insertion: 'Extra',
    substitution: 'Substituted'
  };

  var SKILL_LABELS = {
    pronunciation: 'Pronunciation',
    daily: "Today's plan",
    shadowing: 'Shadowing',
    pairs: 'Sound pairs',
    mouth: 'Mouth guide',
    stress: 'Word stress',
    intonation: 'Intonation',
    connected: 'Connected speech',
    twisters: 'Tongue twister',
    quiz: 'Sound match',
    video: 'Video shadowing',
    free: 'Free practice',
    assessment: 'Sound check'
  };

  function str(value) {
    if (value === null || value === undefined) return '';
    return String(value);
  }

  function esc(value) {
    return str(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeId(value, fallback) {
    var raw = str(value).trim();
    if (!raw) return fallback;
    if (raw.length > 96) return fallback;
    return raw;
  }

  function icon(name, size) {
    var s = size || 22;
    var paths = {
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
      back: '<path d="m15 18-6-6 6-6"/>',
      right: '<path d="m9 18 6-6-6-6"/>',
      mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
      stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
      play: '<polygon points="7,5 19,12 7,19" fill="currentColor" stroke="none"/>',
      coach: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
      you: '<path d="M4 12v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
      bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
      history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
      paste: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
      sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
      wave: '<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>',
      live: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8M19 4l1 1M20.5 7.5 22 8"/>',
      scale: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/>',
      alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
      arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>'
    };
    return '<svg class="psIcon" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (paths[name] || paths.info) + '</svg>';
  }

  function btnAttr(action, value, extra) {
    var parts = ['type="button"', 'data-a="' + esc(action) + '"'];
    if (value !== undefined && value !== null && value !== '') {
      parts.push('data-v="' + esc(value) + '"');
    }
    if (extra) parts.push(extra);
    return parts.join(' ');
  }

  function normalizeScreen(screen) {
    var s = str(screen).toLowerCase();
    return VALID_SCREENS[s] ? s : 'hub';
  }

  function normalizePhase(phase) {
    var p = str(phase).toLowerCase();
    return VALID_PHASES[p] ? p : 'ready';
  }

  function normalizeProgress(progress) {
    if (!progress || typeof progress !== 'object') {
      return { completed: 0, total: 0, current: 0, pct: 0, hasTotal: false };
    }
    var total = Number(progress.total);
    var completed = Number(progress.completed);
    var current = Number(progress.current);
    if (!Number.isFinite(total) || total < 0) total = 0;
    if (!Number.isFinite(completed) || completed < 0) completed = 0;
    if (!Number.isFinite(current) || current < 0) current = completed;
    var pct = total > 0 ? Math.max(0, Math.min(100, Math.round((completed / total) * 100))) : 0;
    return { completed: Math.round(completed), total: Math.round(total), current: Math.round(current), pct: pct, hasTotal: total > 0 };
  }

  function normalizePrompt(prompt) {
    if (prompt && typeof prompt === 'object') {
      return {
        text: str(prompt.text || prompt.prompt || prompt.word || prompt.sentence || ''),
        mark: str(prompt.mark || ''),
        target: str(prompt.target || ''),
        ipa: str(prompt.ipa || ''),
        syllables: Array.isArray(prompt.syllables) ? prompt.syllables : null,
        stress: str(prompt.stress || ''),
        breaks: Array.isArray(prompt.breaks) ? prompt.breaks : null,
        pitch: str(prompt.pitch || ''),
        mouth: str(prompt.mouth || ''),
        contrast: Array.isArray(prompt.contrast) ? prompt.contrast : null,
        words: Array.isArray(prompt.words) ? prompt.words : null,
        quiz: prompt.quiz && typeof prompt.quiz === 'object' ? prompt.quiz : null,
        video: prompt.video && typeof prompt.video === 'object' ? prompt.video : null,
        live: prompt.live && typeof prompt.live === 'object' ? prompt.live : null
      };
    }
    return {
      text: str(prompt || ''),
      mark: '',
      target: '',
      ipa: '',
      syllables: null,
      stress: '',
      breaks: null,
      pitch: '',
      mouth: '',
      contrast: null,
      words: null,
      quiz: null,
      video: null,
      live: null
    };
  }

  function analyzeEvidence(ev) {
    var empty = {
      valid: false,
      hasScore: false,
      score: null,
      scaleId: '',
      hasDelta: false,
      delta: null,
      prevScore: null,
      reliable: false,
      observations: []
    };
    if (!ev || typeof ev !== 'object') return empty;
    if (ev.available === false) return empty;
    if (ev.source !== 'audio' || ev.validated !== true) return empty;

    var rawScore = null;
    if (ev.score && typeof ev.score === 'object' && typeof ev.score.value === 'number') {
      rawScore = ev.score.value;
    } else if (typeof ev.score === 'number') {
      rawScore = ev.score;
    }
    var hasScore = typeof rawScore === 'number' && Number.isFinite(rawScore) && rawScore >= 0 && rawScore <= 100;
    var score = hasScore ? Math.round(rawScore) : null;
    var scaleId = (hasScore && ev.score && typeof ev.score === 'object' && ev.score.scaleId) ? str(ev.score.scaleId) : '';

    var delta = null;
    var prevScore = null;
    if (hasScore && typeof ev.deltaPoints === 'number' && Number.isFinite(ev.deltaPoints)) {
      delta = Math.round(ev.deltaPoints);
      if (typeof ev.previousScore === 'number' && Number.isFinite(ev.previousScore) && ev.equivalent === true) {
        prevScore = Math.round(ev.previousScore);
      }
    } else if (hasScore && ev.equivalent === true && typeof ev.previousScore === 'number' && Number.isFinite(ev.previousScore)) {
      prevScore = Math.round(ev.previousScore);
      delta = score - prevScore;
    }

    var reliable = ev.alignment === 'reliable' || ev.aligned === true;
    var rawObs = Array.isArray(ev.observations) ? ev.observations : [];
    var observations = [];
    for (var i = 0; i < rawObs.length; i++) {
      var o = rawObs[i];
      if (!o || typeof o !== 'object') continue;
      var k = (reliable && (o.kind === 'omission' || o.kind === 'insertion' || o.kind === 'substitution')) ? o.kind : '';
      var st = o.status === 'match' ? 'match' : (o.status === 'practice' ? 'practice' : 'neutral');
      observations.push({
        soundId: safeId(o.soundId || o.id, 'sound-' + i),
        sound: str(o.sound || o.label || ''),
        word: str(o.word || ''),
        status: st,
        kind: k,
        cue: str(o.cue || '')
      });
    }

    return {
      valid: true,
      hasScore: hasScore,
      score: score,
      scaleId: scaleId,
      hasDelta: delta !== null,
      delta: delta,
      prevScore: prevScore,
      reliable: reliable,
      observations: observations
    };
  }

  function makeActionGuard(model) {
    var set = Array.isArray(model.actions) ? {} : null;
    if (set) {
      for (var i = 0; i < model.actions.length; i++) {
        set[str(model.actions[i])] = true;
      }
    }
    return {
      hasList: Boolean(set),
      allows: function (name, fallback) {
        if (set) return Boolean(set[name]);
        return Boolean(fallback);
      }
    };
  }

  function renderProgressBar(progress, label) {
    if (!progress.hasTotal) return '';
    var text = label || (progress.completed + ' of ' + progress.total + ' completed');
    return '<div class="psProgressWrap">' +
      '<div class="psProgress" role="progressbar" aria-label="' + esc(text) + '" aria-valuemin="0" aria-valuemax="' +
      progress.total + '" aria-valuenow="' + progress.completed + '">' +
      '<span class="psProgressFill" style="width:' + progress.pct + '%"></span>' +
      '</div>' +
      '<span class="psProgressText">' + esc(Math.min(progress.total,Math.max(progress.current,progress.completed)) + '/' + progress.total) + '</span>' +
      '</div>';
  }

  function scoreBand(score) {
    if (typeof window !== 'undefined' && typeof window.zipaBand === 'function') return window.zipaBand(score);
    if (!Number.isFinite(score)) return null;
    if (score >= 90) return { id: 'excellent', label: 'Excellent' };
    if (score >= 80) return { id: 'good', label: 'Good' };
    if (score >= 60) return { id: 'fair', label: 'Fair' };
    return { id: 'weak', label: 'Weak' };
  }

  function renderGauge(ev) {
    if (!ev.hasScore || ev.score === null) return '';
    var clamped = Math.max(0, Math.min(100, ev.score));
    var band = ev.band && typeof ev.band === 'object' ? ev.band : scoreBand(clamped);
    var r = 60;
    var circ = Math.PI * r;
    var offset = circ * (1 - clamped / 100);
    var deltaHtml = '';
    if (ev.delta && typeof ev.delta === 'object' && ev.delta.previous !== null && Number.isFinite(ev.delta.previous)) {
      var d = Math.round(clamped - ev.delta.previous);
      var prev = Math.round(ev.delta.previous);
      var pCls = d > 0 ? 'is-up' : (d < 0 ? 'is-down' : 'is-flat');
      var pText = d > 0 ? ('\u25b2 +' + d + '% from ' + prev + '%')
        : (d < 0 ? ('\u25bc ' + Math.abs(d) + '% from ' + prev + '%') : ('Same as last take \u00b7 ' + prev + '%'));
      deltaHtml = '<div class="psDelta psDeltaPill ' + pCls + '">' + esc(pText) + '</div>';
    } else if (ev.hasDelta && ev.delta !== null) {
      var sign = ev.delta > 0 ? '+' : '';
      var dText = ev.prevScore !== null
        ? (ev.prevScore + '% \u2192 ' + clamped + '% (' + sign + ev.delta + ' pp)')
        : (sign + ev.delta + ' pp vs last try');
      var dCls = ev.delta > 0 ? 'is-up' : (ev.delta < 0 ? 'is-down' : 'is-flat');
      deltaHtml = '<div class="psDelta ' + dCls + '">' + esc(dText) + '</div>';
    }
    var bandHtml = band && !ev.pair
      ? '<span class="psBand is-' + esc(band.id || 'fair') + '">' + esc(band.label || '') + '</span>'
      : '';
    var hiddenEstimate = '<span class="dayVisuallyHidden">' + clamped + '% \u00b7 Practice estimate</span>';
    var gaugeLabel = ev.pair ? '<span>Relative pair match</span>' + hiddenEstimate : ev.agreementOnly ?
      '<span>Sound agreement</span>' : bandHtml + hiddenEstimate;
    return '<div class="psGaugeBlock' + (ev.pair || ev.agreementOnly ? '' : ' band-' + esc(band.id)) + '">' + deltaHtml +
      '<div class="psGauge" role="img" aria-label="' + (ev.pair?'Relative pair match ':ev.agreementOnly?'Sound agreement ':'Practice estimate ') + clamped + ' percent">' +
      '<svg viewBox="0 0 160 96" aria-hidden="true">' +
      '<path class="psGaugeTrack" d="M 20 82 A 60 60 0 0 1 140 82" fill="none" stroke-width="14" stroke-linecap="round"/>' +
      '<path class="psGaugeArc" d="M 20 82 A 60 60 0 0 1 140 82" fill="none" stroke-width="14" stroke-linecap="round" ' +
      'stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
      '</svg>' +
      '<strong class="psGaugeValue">' + (clamped + '%') + '</strong>' +
      '</div>' +
      '<div class="psGaugeLabel">' + gaugeLabel + '</div>' +
      '</div>';
  }

  function renderObservations(ev) {
    if (!ev.valid || !ev.observations.length) return '';
    var items = [];
    for (var i = 0; i < ev.observations.length; i++) {
      var obs = ev.observations[i];
      var marker = obs.status === 'match' ? '\u2713' : (obs.status === 'practice' ? '!' : '\u25cb');
      var statusText = obs.kind && KIND_LABELS[obs.kind]
        ? KIND_LABELS[obs.kind]
        : (obs.status === 'match' ? 'Clear' : (obs.status === 'practice' ? 'Compare' : 'Target'));
      var cls = 'psSoundChip is-' + obs.status + (obs.kind ? ' kind-' + obs.kind : '');
      var displaySound = obs.sound || obs.word || 'Sound';
      items.push(
        '<button ' + btnAttr('pronTip', obs.soundId, 'class="' + cls + '" aria-label="' +
          esc(displaySound + ': ' + statusText + '. Open coach tip') + '"') + '>' +
        '<span class="psMarker" aria-hidden="true">' + marker + '</span>' +
        '<span class="psSoundText">' + esc(displaySound) + '</span>' +
        '<span class="psSoundState">' + esc(statusText) + '</span>' +
        '</button>'
      );
    }
    return '<div class="psSounds" role="group" aria-label="Sound focus targets">' + items.join('') + '</div>';
  }

  function renderPhaseStatus(phase, errorMsg, skill) {
    if (phase === 'recording') {
      return '<div class="psStatus is-recording" role="status" aria-live="polite">' +
        '<span class="psPulseDot" aria-hidden="true"></span>' +
        '<span>Recording\u2026 speak clearly, then tap Stop.</span>' +
        '</div>';
    }
    if (phase === 'checking') {
      return '<div class="psStatus is-checking" role="status" aria-live="polite" aria-busy="true">' +
        '<span class="psSpinner" aria-hidden="true"></span>' +
        '<span>Checking your recording\u2026</span>' +
        '</div>';
    }
    if (phase === 'error') {
      var msg = errorMsg || "Couldn't check that recording. Your previous take is kept.";
      return '<div class="psStatus is-error" role="alert">' +
        icon('alert', 18) +
        '<span>' + esc(msg) + '</span>' +
        '</div>';
    }
    if (phase === 'review') {
      var reviewText = skill === 'assessment'
        ? 'Your recording is ready. Replay, redo, or accept to continue.'
        : 'Compare Coach and Your take, record again, or tap Next.';
      return '<div class="psStatus is-review" role="status" aria-live="polite">' +
        icon('check', 18) +
        '<span>' + esc(reviewText) + '</span>' +
        '</div>';
    }
    return '';
  }

  function splitSentences(text) {
    var clean = str(text).trim();
    if (!clean) return [];
    var raw = clean.split(/(?<=[.!?])\s+|\n+/);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var line = raw[i].trim();
      if (line) out.push(line);
    }
    return out;
  }

  function cardScoreBadge(card) {
    if (!card || typeof card !== 'object') return '';
    var ev = analyzeEvidence(card.evidence);
    if (!ev.hasScore || ev.score === null) return '';
    return '<span class="psBadge is-estimate">Practice estimate ' + ev.score + '%</span>';
  }

  function renderFocusCard(card, idx, tone, canShowMore) {
    if (!card || typeof card !== 'object') return '';
    var id = safeId(card.id || card.soundId, 'pron-focus:' + idx);
    var title = str(card.label || card.sound || card.prompt || 'Practice target');
    var cue = str(card.cue || 'Listen and compare this sound slowly.');
    var examples = Array.isArray(card.examples) ? card.examples : [];
    var chips = [];
    for (var i = 0; i < examples.length; i++) {
      var ex = examples[i];
      if (!ex) continue;
      var exId = typeof ex === 'object' ? safeId(ex.id, 'pron-example:' + id + ':' + i) : 'pron-example:' + id + ':' + i;
      var exText = typeof ex === 'object' ? str(ex.prompt || ex.label || ex.text || '') : str(ex);
      if (!exText) continue;
      chips.push(
        '<button ' + btnAttr('pronStart', exId, 'class="psExChip"') + '>' +
        esc(exText) + '</button>'
      );
    }
    var countTag = (typeof card.count === 'number' && card.count > 0)
      ? '<span class="psMeta">' + esc(card.count + (card.count === 1 ? ' take' : ' takes')) + '</span>'
      : '';
    var estimate = cardScoreBadge(card);
    var playTarget = str(card.prompt || card.sound || title);
    return '<article class="psCard psResultCard is-' + tone + '">' +
      '<div class="psCardTop">' +
      '<div class="psCardTitleWrap">' +
      '<h2 class="psCardTitle">' + esc(title) + '</h2>' +
      (estimate || countTag ? '<div class="psBadgeRow">' + estimate + countTag + '</div>' : '') +
      '</div>' +
      '<button ' + btnAttr('pronCoach', id, 'class="psCircleBtn" aria-label="Listen to ' + esc(playTarget) + '"') + '>' +
      icon('coach', 20) + '</button>' +
      '</div>' +
      '<p class="psCardCue">' + esc(cue) + '</p>' +
      (chips.length ? '<div class="psChips" role="group" aria-label="Example words">' + chips.join('') + '</div>' : '') +
      (canShowMore && card.detail ? '<details class="psInlineDetail"><summary>More detail</summary><p>' + esc(card.detail) + '</p></details>' : '') +
      '</article>';
  }

  function renderHubScreen(model, guard, progress) {
    var skill = str(model.skill || 'pronunciation').toLowerCase();
    var items = Array.isArray(model.items) ? model.items : [];
    var isDaily = skill === 'daily' || Boolean(model.dayLabel);
    var title = isDaily ? (str(model.dayLabel) || "Today's plan") : 'Pronunciation';
    var historyCount = Number(model.historyCount);
    var historyLabel = Number.isFinite(historyCount) && historyCount > 0
      ? 'Progress (' + Math.round(historyCount) + ')'
      : 'Progress';

    var header = '<header class="psHeader">' +
      '<button ' + btnAttr('pronDone', 'hub', 'class="psIconBtn" aria-label="Close pronunciation"') + '>' + icon('back', 22) + '</button>' +
      '<h1 class="psTitle">' + esc(title) + '</h1>' +
      '<button ' + btnAttr('pronHistory', 'history', 'class="psHistoryBtn" aria-label="Pronunciation progress"') + '>' +
      icon('history', 20) + '<span>' + esc(historyLabel) + '</span></button>' +
      '</header>';

    if (isDaily) {
      var days = Array.isArray(model.days) ? model.days : [];
      var dayStrip = '';
      if (days.length) {
        var dayBtns = [];
        for (var d = 0; d < days.length; d++) {
          var dy = days[d];
          var dId = typeof dy === 'object' ? safeId(dy.id, 'day-' + (d + 1)) : 'day-' + (d + 1);
          var dLbl = typeof dy === 'object' ? str(dy.label || ('Day ' + (d + 1))) : str(dy);
          var active = typeof dy === 'object' && dy.active;
          dayBtns.push(
            '<button ' + btnAttr('pronStart', dId, 'class="psDayPill' + (active ? ' is-active' : '') +
              '" aria-pressed="' + (active ? 'true' : 'false') + '"') + '>' + esc(dLbl) + '</button>'
          );
        }
        dayStrip = '<div class="psDayStrip" role="group" aria-label="Select day">' + dayBtns.join('') + '</div>';
      }

      var coachNote = model.coachNote
        ? '<p class="psCoachNote">' + esc(model.coachNote) + '</p>'
        : (model.cue ? '<p class="psCoachNote">' + esc(model.cue) + '</p>' : '');

      var currentItem = null;
      var timelineRows = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || typeof it !== 'object') continue;
        var itId = safeId(it.id, 'item-' + i);
        var itPrompt = str(it.prompt || it.label || it.title || 'Practice item');
        var itCue = str(it.cue || '');
        var done = Boolean(it.complete);
        var isCurr = Boolean(it.current) || (!currentItem && !done);
        if (isCurr && !currentItem) {
          currentItem = { id: itId, prompt: itPrompt, cue: itCue, kind: str(it.kind || '') };
          timelineRows.push(
            '<li class="psStep is-current">' +
            '<span class="psStepDot" aria-hidden="true"></span>' +
            '<div class="psCard psStepCard">' +
            '<span class="psEyebrow">Challenge words</span>' +
            '<h2 class="psCardTitle">' + esc(itPrompt) + '</h2>' +
            (itCue ? '<p class="psCardCue">' + esc(itCue) + '</p>' : '') +
            '<button ' + btnAttr('pronStart', itId, 'class="psCtaBtn"' + (guard.allows('pronStart', true) ? '' : ' disabled')) + '>' +
            'Continue ' + icon('arrow', 18) + '</button>' +
            '</div></li>'
          );
        } else if (done) {
          timelineRows.push(
            '<li class="psStep is-done">' +
            '<span class="psStepDot" aria-hidden="true">' + icon('check', 14) + '</span>' +
            '<button ' + btnAttr('pronStart', itId, 'class="psStepCompact"') + '>' +
            '<span class="psStepLabel">' + esc(itPrompt) + '</span>' +
            '<span class="psStepMeta">Done</span>' +
            '</button></li>'
          );
        } else {
          timelineRows.push(
            '<li class="psStep">' +
            '<span class="psStepDot" aria-hidden="true"></span>' +
            '<button ' + btnAttr('pronStart', itId, 'class="psStepCompact"') + '>' +
            '<span class="psStepLabel">' + esc(itPrompt) + '</span>' +
            '<span class="psStepMeta">Next</span>' +
            '</button></li>'
          );
        }
      }

      if (!timelineRows.length && Array.isArray(model.focusOptions) && model.focusOptions.length) {
        var fOpts = [];
        for (var fo = 0; fo < model.focusOptions.length; fo++) {
          var opt = model.focusOptions[fo];
          if (!opt) continue;
          var foId = safeId(opt.id, 'pron-focus:' + fo);
          fOpts.push(
            '<button ' + btnAttr('pronStart', foId, 'class="psAltRow" aria-pressed="' + (opt.selected ? 'true' : 'false') + '"') + '>' +
            '<span class="psAltIcon">' + icon('sparkles', 20) + '</span>' +
            '<span class="psAltText"><strong>' + esc(opt.label || foId) + '</strong>' +
            (opt.cue ? '<small>' + esc(opt.cue) + '</small>' : '') + '</span>' +
            icon('right', 18) + '</button>'
          );
        }
        return header + '<div class="psBody">' + dayStrip + coachNote +
          '<section class="psCard"><span class="psEyebrow">Pick your focus</span>' +
          '<p class="psCardCue">Listen and compare, or pick a sound set to begin today.</p>' +
          '<div class="psAltList">' + fOpts.join('') + '</div></section></div>';
      }

      var dailyAlts =
        '<div class="psAltList psAltList--compact">' +
        renderAltRow('shadowing', 'Shadowing', 'Listen, record and compare', 'wave') +
        renderAltRow('free', 'Free practice', 'Type or paste your own text', 'edit') +
        renderAltRow('skills', 'All skills', 'Pairs, stress, intonation & more', 'grid') +
        '</div>';

      return header + '<div class="psBody">' +
        dayStrip +
        coachNote +
        (progress.hasTotal ? renderProgressBar(progress) : '') +
        (timelineRows.length ? '<ol class="psTimeline">' + timelineRows.join('') + '</ol>' :
          '<section class="psCard psHeroCard"><span class="psEyebrow">Ready</span>' +
          '<h2 class="psHeroTitle">Start a short set</h2>' +
          '<p class="psCardCue">' + esc(model.cue || 'Pick a target below or continue your next pronunciation set.') + '</p>' +
          '<button ' + btnAttr('pronStart', safeId(model.itemId, 'daily'), 'class="psCtaBtn"') + '>Continue ' + icon('arrow', 18) + '</button></section>') +
        '<section class="psSection"><h2 class="psSectionTitle">Other ways to practise</h2>' + dailyAlts + '</section>' +
        '</div>';
    }

    // Standard Pronunciation Hub — BoldVoice Today's Plan layout
    var firstItem = items.length ? items[0] : null;
    var recId = firstItem ? safeId(firstItem.id, 'daily') : safeId(model.itemId, 'daily');
    var altRows =
      renderAltRow('free', 'Practice my own text', 'Type or paste any word or sentence', 'edit') +
      renderAltRow('twisters', 'Tongue twisters', 'Practise tricky sounds offline', 'wave');

    var days = Array.isArray(model.days) ? model.days : [];
    var doneDays = days.filter(function (d) { return typeof d === 'object' && d.done; }).length;
    var activeDay = Math.min(3, Math.max(1, doneDays || 1));
    var hubDayStrip = '<div class="psScanDays" role="group" aria-label="SpeechScan progress">' +
      [1, 2, 3].map(function (n) {
        var isDone = n <= doneDays;
        var isNow = n === activeDay;
        return '<div class="psScanDay' + (isDone ? ' is-done' : '') + (isNow ? ' is-active' : '') + '">' +
          '<span class="psScanBar"></span><small>Day ' + n + '</small></div>';
      }).join('') + '</div>';

    var hubCoach = '<div class="psHubCoachBv">' +
      '<span class="psCoachAvatar" aria-hidden="true">' + icon('coach', 20) + '</span>' +
      '<p>' + esc(model.coachNote || model.cue || 'Practise the words that need attention') + '</p>' +
      '</div>';

    var assessSummary = model.assessmentSummary && typeof model.assessmentSummary === 'object' ? model.assessmentSummary : null;
    var assessScore = assessSummary && Number.isFinite(assessSummary.score) ? Math.round(assessSummary.score) : null;
    var assessProgress = assessSummary && assessSummary.count ? assessSummary.count + '/' + assessSummary.total : 'Start';
    var assessRow = '<div class="psRailStep is-assess"><span class="psRailDot is-star" aria-hidden="true">' + icon('check', 14) + '</span>' +
      '<details class="psAssessRow"><summary>' +
      '<span class="psAssessName">Initial Assessment</span>' +
      '<b class="psAssessScore' + (assessScore !== null ? ' has-score' : '') + '">' + (assessScore !== null ? esc(assessScore + '%') : esc(assessProgress)) + '</b>' +
      '</summary><div class="psAssessDetail"><p>' +
      esc(assessScore !== null
        ? 'Average of five accepted sentences in your latest sound check.'
        : 'Read five short sentences to find the sounds to focus on. Offline ZIPA gives a practice estimate only when sounds align reliably.') +
      '</p><button ' + btnAttr('pronStart', 'assessment', 'class="psSoftBtn"') + '>' + (assessScore !== null ? 'Retake sound check' : 'Start sound check') + '</button></div></details></div>';

    var challengeWords = Array.isArray(model.challengeWords)
      ? model.challengeWords.filter(function (w) { return typeof w === 'string' && /^[\p{L}'’-]{1,40}$/u.test(w); }).slice(0, 10)
      : [];
    var focusSounds = Array.isArray(model.dailyFocusSounds) ? model.dailyFocusSounds.filter(Boolean).slice(0, 3) : [];
    var challengeSub = focusSounds.length
      ? 'Prioritising earlier mistakes &amp; ' + focusSounds.map(function (s) { return '/' + esc(s) + '/'; }).join(', ')
      : '10 daily words adapted from your pronunciation history';
    var challengeCard = '<div class="psRailStep is-plan"><span class="psRailDot" aria-hidden="true"></span>' +
      '<section class="psCard psChallengeCard psBvChallenge">' +
      '<div class="psChips psBvPreviewChips" role="group" aria-label="Today\u2019s 10 words">' +
      challengeWords.map(function (w) {
        return '<button ' + btnAttr('pronDrillWord21', w, 'class="psExChip"') + '>' + esc(w) + '</button>';
      }).join('') + '</div>' +
      '<span class="psEyebrow">Daily Practice · 10 Words</span>' +
      '<h2 class="psHeroTitle">Today\u2019s 10 Words</h2>' +
      '<small class="psCardSub">' + challengeSub + '</small>' +
      '<button ' + btnAttr(challengeWords.length ? 'pronChallenges21' : 'pronStart', challengeWords.length ? 'set' : recId, 'class="psCtaBtn psBvCta"') + '>Start 10-word drill</button>' +
      '</section></div>';

    var snap = model.snapshot && typeof model.snapshot === 'object' ? model.snapshot : null;
    var snapHtml = snap && snap.takes > 0
      ? '<div class="psSnapshotBar" role="region" aria-label="Clarity snapshot">' +
        '<div class="psSnapCell"><strong>' + (snap.avg !== null ? esc(snap.avg + '%') : '—') + '</strong><small>Clarity avg</small></div>' +
        '<div class="psSnapCell"><strong>' + esc(String(snap.takes)) + '</strong><small>Takes</small></div>' +
        '<div class="psSnapCell"><strong>' + esc(String(snap.weakCount || 0)) + '</strong><small>To retry</small></div>' +
        '</div>'
      : '';
    var primerHtml = model.showPrimer
      ? '<section class="psPrimerCard" aria-label="How to practice">' +
        '<div class="psPrimerHead"><strong>How to practice</strong><button ' + btnAttr('pronDismissPrimer21', '1', 'class="psPrimerClose" aria-label="Dismiss guide"') + '>' + icon('close', 16) + '</button></div>' +
        '<ol class="psPrimerSteps"><li><b>1. Listen</b><span>Hear Coach at normal or slow speed.</span></li><li><b>2. Speak</b><span>Record clearly and naturally.</span></li><li><b>3. Tap words</b><span>Tap highlighted words to drill syllables.</span></li></ol>' +
        '</section>'
      : '';
    var bankRow = '<button ' + btnAttr('pronBankHub21', 'bank', 'class="psAltRow is-bankRow" role="listitem"') + '>' +
      '<span class="psAltIcon">' + icon('book', 18) + '</span>' +
      '<span class="psAltText"><strong>Practice bank (All sounds)</strong><small>86 words &amp; 56 sentences grouped by phoneme category</small></span>' +
      icon('right', 18) + '</button>';
    var weakRow = snap && snap.weakCount > 0
      ? '<button ' + btnAttr('pronWeakDrill21', 'weak', 'class="psAltRow is-weakRow" role="listitem"') + '>' +
        '<span class="psAltIcon">' + icon('mic', 18) + '</span>' +
        '<span class="psAltText"><strong>Retry weak words (' + esc(String(snap.weakCount)) + ')</strong><small>Drill words that scored below 70%</small></span>' +
        icon('right', 18) + '</button>'
      : '';

    return header + '<div class="psBody psHubBody psBvHub">' +
      hubDayStrip +
      snapHtml +
      primerHtml +
      '<h2 class="psPlanHeading">Today\u2019s Plan</h2>' +
      hubCoach +
      '<div class="psPlanRail">' + assessRow + challengeCard + '</div>' +
      '<div class="psAltList psBvAlts" role="list" aria-label="More pronunciation practice">' + bankRow + weakRow + altRows + '</div>' +
      '<div class="psHubFoot"><button ' + btnAttr('pronScale21', 'scale', 'class="psSoftBtn"') + '>' +
      icon('scale', 18) + '<span>Scoring scale</span></button></div>' +
      '</div>';
  }

  function renderAltRow(id, title, subtitle, iconName) {
    return '<button ' + btnAttr('pronStart', id, 'class="psAltRow" role="listitem"') + '>' +
      '<span class="psAltIcon">' + icon(iconName, 20) + '</span>' +
      '<span class="psAltText"><strong>' + esc(title) + '</strong>' +
      (subtitle ? '<small>' + esc(subtitle) + '</small>' : '') + '</span>' +
      icon('right', 18) +
      '</button>';
  }

  function renderAssessmentScreen(model, guard, progress, phase, prompt, itemId, hostControls, markedTarget, matchGauge) {
    var checking = phase === 'checking';
    var recording = phase === 'recording';
    var review = phase === 'review';
    var canReplay = Boolean(model.canReplay && guard.allows('pronYou', true) && !checking && !recording);
    var canRecord = !checking && !recording && guard.allows('pronRecord', true);
    var canStop = recording && guard.allows('pronStop', true);
    var canDiscard = recording && guard.allows('pronDiscard', true);
    var canAccept = review && guard.allows('pronAccept', true);
    var canCoach = !checking && !recording && guard.allows('pronCoach', true);
    var showSeeResults = Boolean(model.complete || (progress.hasTotal && progress.completed >= progress.total));
    var canNext = showSeeResults && !checking && !recording && guard.allows('pronNext', true);

    var stepLabel = progress.hasTotal
      ? ('Sentence ' + Math.min(progress.total, Math.max(1, progress.current)) + ' of ' + progress.total)
      : 'Sound check';

    var header = '<header class="psHeader psHeader--compact">' +
      '<button ' + btnAttr('pronDone', itemId, 'class="psIconBtn" aria-label="Exit sound check"') + '>' + icon('close', 22) + '</button>' +
      renderProgressBar(progress, stepLabel) +
      '</header>';

    var coachCard = '<div class="psCoachCard">' +
      '<div class="psCoachCardText"><span class="psEyebrow">Coach</span>' +
      '<strong>' + esc(model.cue || 'Listen first, then read the sentence clearly.') + '</strong></div>' +
      '<button ' + btnAttr('pronCoach', itemId, 'class="psCircleBtn" aria-label="Play coach sentence"' + (canCoach ? '' : ' disabled')) + '>' +
      icon('coach', 20) + '</button>' +
      '</div>';

    var sentence = prompt.text || 'Read this sentence aloud when you are ready.';
    var assessState = recording && model.paused ? 'Recording paused.' : recording ? 'Listening\u2026 speak naturally.'
      : checking ? 'Checking your sounds\u2026'
      : review ? 'Here is your recording. Replay, redo, or accept to continue.'
      : 'Listen first, then read the sentence clearly.';
    var assessCoach = '<div class="psCoachBubble' + (recording && !model.paused ? ' is-listening' : '') + '" role="status" aria-live="polite">' +
      '<span class="psCoachAvatar" aria-hidden="true">' + icon('coach', 18) + '</span>' +
      '<span class="psCoachBubbleText">' + esc(assessState) + '</span></div>';
    var stage = '<div class="psBody psAssessmentBody">' +
      '<div class="psCenteredHead"><h1 class="psTitle">' + esc(stepLabel) + '</h1></div>' +
      coachCard +
      '<div class="psSentenceStage">' +
      matchGauge + (markedTarget || '<p class="psSentence">' + esc(sentence) + '</p>') +
      (prompt.ipa ? '<p class="psIpa">' + esc(prompt.ipa) + '</p>' : '') +
      '</div>' +
      assessCoach +
      (recording && model.paused ? '' : renderPhaseStatus(phase, model.error || model.errorMessage, 'assessment')) + (hostControls || '') +
      '</div>';

    var dock;
    if (recording) {
      dock = '<div class="psDock" role="group" aria-label="Recording controls">' +
        '<div class="psMicRow">' +
        '<button ' + btnAttr('pronDiscard', itemId, 'class="psSideBtn"' + (canDiscard ? '' : ' disabled')) + '>' +
        icon('trash', 20) + '<span>Discard</span></button>' +
        '<button ' + btnAttr('pronStop', itemId, 'class="psMicBtn is-recording" aria-label="Stop recording"' + (canStop ? '' : ' disabled')) + '>' +
        icon('stop', 28) + '</button>' +
        '<button type="button" class="psSideBtn" data-a="pause">'+(model.paused?'Resume':'Pause')+'</button>' +
        '</div>' +
        '<p class="psDockHint"><span id="vadHint">'+(model.paused?'Paused':'Tap Stop when you finish')+'</span></p>' +
        '</div>';
    } else if (review) {
      dock = '<div class="psDock" role="group" aria-label="Review recording controls">' +
        '<div class="psDockLabel">Your recording</div>' +
        '<div class="psPlaybackRow">' +
        '<button ' + btnAttr('pronYou', itemId, 'class="psPillBtn"' + (canReplay ? '' : ' disabled')) + '>' +
        icon('you', 20) + '<span>Replay</span></button>' +
        '</div>' +
        '<div class="psMicRow">' +
        '<span class="psDockSpacer" aria-hidden="true"></span>' +
        '<button ' + btnAttr('pronRecord', itemId, 'class="psMicBtn" aria-label="Redo recording"' + (canRecord ? '' : ' disabled')) + '>' +
        icon('mic', 30) + '</button>' +
        (showSeeResults
          ? '<button ' + btnAttr('pronNext', itemId, 'class="psCtaBtn psCtaBtn--inline"' + (canNext ? '' : ' disabled')) + '>See results</button>'
          : '<button ' + btnAttr('pronAccept', itemId, 'class="psAcceptBtn" aria-label="Accept recording"' + (canAccept ? '' : ' disabled')) + '>' +
            icon('check', 24) + '</button>') +
        '</div>' +
        '<p class="psDockHint">Tap mic to redo, or ' + (showSeeResults ? 'see your results' : 'check mark to accept') + '</p>' +
        '</div>';
    } else {
      dock = '<div class="psDock" role="group" aria-label="Capture controls">' +
        (showSeeResults
          ? '<button ' + btnAttr('pronNext', itemId, 'class="psCtaBtn"' + (canNext ? '' : ' disabled')) + '>See results ' + icon('arrow', 18) + '</button>'
          : '<div class="psMicRow">' +
            '<span class="psDockSpacer" aria-hidden="true"></span>' +
            '<button ' + btnAttr('pronRecord', itemId, 'class="psMicBtn' + (checking ? ' is-busy' : '') + '" aria-label="Record sentence"' + (canRecord ? '' : ' disabled')) + '>' +
            (checking ? '<span class="psSpinner" aria-hidden="true"></span>' : icon('mic', 30)) +
            '</button>' +
            '<span class="psDockSpacer" aria-hidden="true"></span>' +
            '</div>' +
            '<p class="psDockHint">' + (checking ? 'Checking recording\u2026' : 'Tap mic to read aloud') + '</p>') +
        '</div>';
    }

    return header + stage + dock;
  }

  function renderStrengthsOrFocus(screen, model, guard, progress) {
    var isStrengths = screen === 'strengths';
    var items = Array.isArray(model.items) ? model.items : [];
    var moreItems = Array.isArray(model.moreItems) ? model.moreItems : [];
    var focusOptions = Array.isArray(model.focusOptions) ? model.focusOptions : [];
    var glowClass = isStrengths ? 'psGlow psGlow--green' : 'psGlow psGlow--indigo';
    var heading = isStrengths ? 'Strengths' : 'Focus areas';
    var lead = isStrengths
      ? (model.cue || 'Sounds that came through clearly in your accepted takes.')
      : (model.cue || 'Up to three priorities to practise next.');

    var cards = [];
    var limit = isStrengths ? items.length : Math.min(items.length, 3);
    for (var i = 0; i < limit; i++) {
      var html = renderFocusCard(items[i], i, isStrengths ? 'strength' : 'focus', !isStrengths);
      if (html) cards.push(html);
    }

    var overflowItems = (!isStrengths && items.length > 3)
      ? items.slice(3).concat(moreItems)
      : moreItems;

    var moreHtml = '';
    if (!isStrengths && overflowItems.length) {
      var extraCards = [];
      for (var m = 0; m < overflowItems.length; m++) {
        var eHtml = renderFocusCard(overflowItems[m], m + 3, 'focus', true);
        if (eHtml) extraCards.push(eHtml);
      }
      if (extraCards.length) {
        moreHtml = '<details class="psMore"><summary>See more sounds (' + extraCards.length + ')</summary>' +
          '<div class="psCardList">' + extraCards.join('') + '</div></details>';
      }
    }

    var bodyContent = '';
    if (cards.length) {
      bodyContent = '<div class="psCardList">' + cards.join('') + '</div>' + moreHtml;
    } else if (!isStrengths && focusOptions.length) {
      var optRows = [];
      for (var o = 0; o < focusOptions.length; o++) {
        var opt = focusOptions[o];
        if (!opt) continue;
        var oId = safeId(opt.id, 'pron-focus:' + o);
        optRows.push(
          '<button ' + btnAttr('pronStart', oId, 'class="psAltRow psFocusPick' + (opt.selected ? ' is-selected' : '') +
            '" aria-pressed="' + (opt.selected ? 'true' : 'false') + '"') + '>' +
          '<span class="psAltIcon">' + icon('sparkles', 20) + '</span>' +
          '<span class="psAltText"><strong>' + esc(opt.label || oId) + '</strong>' +
          (opt.cue ? '<small>' + esc(opt.cue) + '</small>' : '') + '</span>' +
          icon('right', 18) + '</button>'
        );
      }
      bodyContent = '<section class="psCard psNeutralCard">' +
        '<span class="psEyebrow">Listen and compare</span>' +
        '<h2 class="psCardTitle">Choose your focus</h2>' +
        '<p class="psCardCue">There is not enough audio evidence yet to rank sounds automatically. Pick a focus area to practise.</p>' +
        '<div class="psAltList">' + optRows.join('') + '</div>' +
        '</section>';
    } else {
      bodyContent = '<section class="psCard psNeutralCard">' +
        '<span class="psEyebrow">Listen and compare</span>' +
        '<h2 class="psCardTitle">' + (isStrengths ? 'No ranked strengths yet' : 'Pick a focus to begin') + '</h2>' +
        '<p class="psCardCue">Without reliable audio alignment we do not guess scores. Continue to listen, compare your take, and choose a focus.</p>' +
        '</section>';
    }

    var canContinue = guard.allows('pronNext', true);
    var picking = !cards.length && !isStrengths && focusOptions.length;
    if (picking) {
      heading = 'Choose a sound';
      lead = model.resultState ? 'No repeated pattern yet. Pick a sound to practise.' : 'Practise three words, then a sentence.';
      bodyContent = '<div class="psAltList">' + optRows.join('') + '</div>';
    }
    return '<div class="' + glowClass + '" aria-hidden="true"></div>' +
      '<header class="psHeader">' +
      '<button ' + btnAttr('pronDone', screen, 'class="psIconBtn" aria-label="Close results"') + '>' + icon('back', 22) + '</button>' +
      (progress.hasTotal ? renderProgressBar(progress) : '<span class="psHeaderSpacer" aria-hidden="true"></span>') +
      '</header>' +
      '<div class="psBody">' +
      '<div class="psResultIntro"><h1 class="psTitle">' + esc(heading) + '</h1><p class="psLead">' + esc(lead) + '</p></div>' +
      bodyContent +
      '</div>' +
      (picking ? '' : '<div class="psStickyFoot">' +
      '<button ' + btnAttr('pronNext', screen, 'class="psCtaBtn"' + (canContinue ? '' : ' disabled')) + '>' + (model.resultState ? (isStrengths ? 'Continue' : 'Done') : 'Continue') + ' ' + icon('arrow', 18) + '</button>' +
      '</div>');
  }

  function renderPatternMarkup(prompt) {
    var parts = [];
    if (prompt.syllables && prompt.syllables.length) {
      var sylHtml = [];
      for (var i = 0; i < prompt.syllables.length; i++) {
        var s = prompt.syllables[i];
        var txt = typeof s === 'object' ? str(s.text || s.label || '') : str(s);
        var strong = typeof s === 'object' && Boolean(s.stress || s.strong);
        if (!txt) continue;
        sylHtml.push('<span class="psSyllable' + (strong ? ' is-strong' : '') + '">' +
          (strong ? '<span class="psStressMark" aria-hidden="true">\u02c8</span>' : '') +
          esc(txt) + (strong ? '<span class="psSrOnly"> (stressed)</span>' : '') + '</span>');
      }
      if (sylHtml.length) parts.push('<div class="psPatternRow" aria-label="Example stress pattern">' + sylHtml.join('<span class="psDot" aria-hidden="true">\u00b7</span>') + '</div>');
    } else if (prompt.stress) {
      parts.push('<div class="psPatternText"><strong>Stress:</strong> ' + esc(prompt.stress) + '</div>');
    }
    if (prompt.breaks && prompt.breaks.length) {
      var bOut = [];
      for (var b = 0; b < prompt.breaks.length; b++) {
        if (str(prompt.breaks[b]).trim()) bOut.push(esc(prompt.breaks[b]));
      }
      if (bOut.length) parts.push('<div class="psPatternText"><strong>Breaks:</strong> ' + bOut.join(' <span class="psBreakMark" aria-label="pause">/</span> ') + '</div>');
    }
    if (prompt.pitch) {
      parts.push('<div class="psPatternText"><strong>Pitch contour:</strong> ' + esc(prompt.pitch) + '</div>');
    }
    if (!parts.length) return '';
    return '<div class="psExampleBox">' +
      '<span class="psExampleTag">Example pattern</span>' +
      parts.join('') +
      '</div>';
  }

  function renderContrastWords(contrast, activeId) {
    if (!Array.isArray(contrast) || !contrast.length) return '';
    var cards = [];
    for (var i = 0; i < Math.min(contrast.length, 2); i++) {
      var c = contrast[i];
      if (!c) continue;
      var cId = typeof c === 'object' ? safeId(c.id, 'pair-' + i) : 'pair-' + i;
      var cWord = typeof c === 'object' ? str(c.word || c.text || c.label || '') : str(c);
      var cIpa = typeof c === 'object' ? str(c.ipa || '') : '';
      var isActive = activeId && cId === activeId;
      cards.push(
        '<div class="psContrastCard' + (isActive ? ' is-active' : '') + '">' +
        '<button ' + btnAttr('pronStart', cId, 'class="psContrastSelect" aria-pressed="' + (isActive ? 'true' : 'false') + '"') + '>' +
        '<strong>' + esc(cWord) + '</strong>' +
        (cIpa ? '<span class="psIpa">' + esc(cIpa) + '</span>' : '') +
        '</button>' +
        '<button ' + btnAttr('pronCoach', cId, 'class="psCircleBtn" aria-label="Listen to ' + esc(cWord) + '"') + '>' +
        icon('coach', 18) + '</button>' +
        '</div>'
      );
    }
    return '<div class="psContrastGrid" role="group" aria-label="Contrast words">' + cards.join('') + '</div>';
  }

  function renderQuizBlock(quizData, itemId) {
    if (!quizData || typeof quizData !== 'object') return '';
    var choices = Array.isArray(quizData.choices || quizData.options) ? (quizData.choices || quizData.options) : [];
    if (!choices.length) return '';
    var rows = [];
    for (var i = 0; i < choices.length; i++) {
      var ch = choices[i];
      if (!ch) continue;
      var chId = typeof ch === 'object' ? safeId(ch.id, 'quiz-' + i) : 'quiz-' + i;
      var chLabel = typeof ch === 'object' ? str(ch.label || ch.text || ch.word || '') : str(ch);
      var selected = typeof ch === 'object' && Boolean(ch.selected);
      rows.push(
        '<button ' + btnAttr('pronQuizChoice', chId, 'class="psQuizChoice' + (selected ? ' is-selected' : '') +
          '" aria-pressed="' + (selected ? 'true' : 'false') + '"') + '>' +
        '<span>' + esc(chLabel) + '</span>' +
        (selected ? icon('check', 18) : '') +
        '</button>'
      );
    }
    var question = str(quizData.question || 'Which word matches the audio you heard?');
    return '<section class="psQuizBox" aria-label="Sound match question">' +
      '<p class="psQuizQ">' + esc(question) + '</p>' +
      '<div class="psQuizChoices">' + rows.join('') + '</div>' +
      '<p class="psQuizNote">Quiz answers check listening only and do not create a pronunciation score.</p>' +
      '<button ' + btnAttr('pronCoach', itemId, 'class="psSoftBtn"') + '>' + icon('coach', 18) + '<span>Hear sound again</span></button>' +
      '</section>';
  }

  function renderVideoClipList(items, activeId) {
    if (!Array.isArray(items) || items.length < 2) return '';
    var chips = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || typeof it !== 'object') continue;
      var itId = safeId(it.id, 'clip-' + i);
      var label = str(it.label || ('Line ' + (i + 1)));
      var active = Boolean(it.current || (activeId && itId === activeId));
      var done = Boolean(it.complete);
      chips.push(
        '<button ' + btnAttr('pronStart', itId, 'class="psClipChip' + (active ? ' is-active' : '') + (done ? ' is-done' : '') +
          '" aria-pressed="' + (active ? 'true' : 'false') + '"') + '>' +
        (done ? '<span class="psMarker" aria-hidden="true">\u2713</span>' : '') +
        '<span>' + esc(label) + '</span></button>'
      );
    }
    return chips.length ? '<div class="psClipStrip" role="group" aria-label="Choose line or clip">' + chips.join('') + '</div>' : '';
  }

  function renderPracticeScreen(model, guard, progress, phase, prompt, itemId, ev, hostControls, markedTarget, matchGauge) {
    var isHosted = Boolean(hostControls || model.hosted);
    var skill = str(model.skill || 'pronunciation').toLowerCase();
    var skillLabel = SKILL_LABELS[skill] || 'Practice';
    var checking = phase === 'checking';
    var recording = phase === 'recording';
    var review = phase === 'review';
    var canCoach = !checking && !recording && guard.allows('pronCoach', true);
    var canReplay = Boolean(model.canReplay && guard.allows('pronYou', true) && !checking && !recording);
    var canRecord = !checking && !recording && guard.allows('pronRecord', true);
    var canStop = recording && guard.allows('pronStop', true);
    var canDiscard = recording && guard.allows('pronDiscard', true);
    var canAccept = (review || (checking && skill === 'assessment')) && guard.allows('pronAccept', true);
    var canNext = review && guard.allows('pronNext', true);

    var header = '<header class="psHeader psHeader--compact">' +
      '<button ' + btnAttr('pronDone', itemId, 'class="psIconBtn" aria-label="Close practice"') + '>' + icon('close', 22) + '</button>' +
      (progress.hasTotal ? renderProgressBar(progress) : '<span class="psHeaderLabel">' + esc(skillLabel) + '</span>') +
      (isHosted && review ? '<button ' + btnAttr('pronMark21',itemId,'class="psIconBtn psBookmark" aria-label="Bookmark take" aria-pressed="'+!!model.bookmarked+'"') + '>' + icon('bookmark',20) + '</button>' : '') +
      (isHosted && !recording && !checking && !review ? '<button ' + btnAttr('pronScale21','scale','class="psIconBtn" aria-label="Scoring scale"') + '>' + icon('scale',20) + '</button>' : '') +
      '</header>';

    if (model.complete) {
      var doneBody = '<div class="psBody psCompleteBody">' +
        '<div class="psCard psHeroCard psCompleteCard">' +
        '<span class="psCompleteIcon">' + icon('check', 28) + '</span>' +
        '<h1 class="psTitle">Set complete</h1>' +
        '<p class="psCardCue">' + esc(model.cue || 'Nice work. You finished every item in this set.') + '</p>' +
        (progress.hasTotal ? '<div class="psBadge is-neutral">' + esc(progress.completed + ' of ' + progress.total + ' completed') + '</div>' : '') +
        '<button ' + btnAttr('pronDone', itemId, 'class="psCtaBtn"') + '>Done</button>' +
        '</div></div>';
      return header + doneBody;
    }

    var targetText = prompt.text || prompt.target || '';
    var isWord = targetText.length > 0 && targetText.length <= 22 && targetText.indexOf(' ') === -1;
    var cueText = model.cue || (
      skill === 'twisters' ? 'Clarity first. Practise one phrase at a time.' :
      skill === 'live' ? 'Audio is sent only when you start a live turn.' :
      skill === 'video' || skill === 'shadowing' ? 'Listen to the clip, repeat naturally, then compare.' :
      'Listen to Coach, record your take, then compare.'
    );

    var extraParts = [];
    if (skill === 'video' || skill === 'shadowing') {
      extraParts.push(renderVideoClipList(model.items, itemId));
    }
    if (skill === 'twisters' && !isHosted) {
      extraParts.push('<div class="psBadge is-neutral">Clarity focus \u00b7 one phrase at a time</div>');
    }
    if (prompt.contrast) {
      extraParts.push(renderContrastWords(prompt.contrast, itemId));
    }
    var quizData = model.quiz || prompt.quiz;
    if (quizData) {
      extraParts.push(renderQuizBlock(quizData, itemId));
    }

    var patternHtml = renderPatternMarkup(prompt);
    var mouthCue = prompt.mouth
      ? '<div class="psMouthNote"><strong>Mouth cue:</strong> ' + esc(prompt.mouth) + '</div>'
      : '';

    var feedbackBlock;
    if (ev.valid && (ev.hasScore || ev.observations.length)) {
      feedbackBlock = '<div class="psFeedback">' +
        (isHosted ? '' : renderGauge(ev)) +
        renderObservations(ev) +
        '<button ' + btnAttr('pronTip', itemId, 'class="psTipTrigger"') + '>' +
        icon('info', 18) + '<span>Coach tip</span></button>' +
        '</div>';
    } else if (review || phase === 'error') {
      feedbackBlock = '<div class="psFeedback is-neutral">' +
        '<span class="psBadge is-neutral">Listen and compare</span>' +
        (prompt.mouth || model.tip ? '<button ' + btnAttr('pronTip', itemId, 'class="psTipTrigger"') + '>' +
          icon('info', 18) + '<span>Coach tip</span></button>' : '') +
        '</div>';
    } else if (prompt.mouth) {
      feedbackBlock = '<div class="psFeedback is-neutral">' +
        '<button ' + btnAttr('pronTip', itemId, 'class="psTipTrigger"') + '>' +
        icon('info', 18) + '<span>Coach tip</span></button>' +
        '</div>';
    } else {
      feedbackBlock = '';
    }

    var coachState = '';
    if (phase === 'recording') coachState = model.paused?'Recording paused.': 'Listening\u2026 speak naturally.';
    else if (checking) coachState = 'Checking your sounds\u2026';
    else if (phase === 'error') coachState = 'That take did not come through. Try again.';
    else if (review) coachState = str(model.coachMessage || model.cue) || 'Compare your take with Coach, then try again.';
    else coachState = cueText;
    var coachBubble = isHosted ? '<div class="psCoachBubble" role="status" aria-live="polite">' +
      '<span class="psCoachAvatar" aria-hidden="true">' + icon('coach', 18) + '</span>' +
      '<span class="psCoachBubbleText">' + esc(coachState) + '</span></div>' : '';
    var respellingHtml = isHosted && review && model.respellingHtml ? model.respellingHtml : '';
    var reviewCards = '';
    var wordDrillBtn = (isHosted && model.canDrillWords && !recording && !checking)
      ? '<button ' + btnAttr('pronSentenceWords21', itemId, 'class="psSoftBtn"') + '>' + icon('grid', 16) + '<span>Practice each word' + (model.sentenceWordCount > 1 ? ' (' + model.sentenceWordCount + ')' : '') + '</span></button>'
      : '';
    if (isHosted && review) {
      var tipLabel = model.hasStress ? 'Stress tip' : 'Coach tip';
      reviewCards = '<div class="psInlineTips">' +
        '<button ' + btnAttr('pronTip', itemId, 'class="psTipTrigger psCoachTipBtn"') + '>' + icon('coach', 16) + '<span>' + esc(tipLabel) + '</span></button>' +
        wordDrillBtn +
        '</div>';
    } else if (wordDrillBtn) {
      reviewCards = '<div class="psInlineTips">' + wordDrillBtn + '</div>';
    }

    var body = '<div class="psBody psPracticeBody' + (review ? ' is-bvReview' : '') + '">' +
      '<div class="psCueStrip">' + (coachBubble || '<p class="psCue">' + esc(cueText) + '</p>') + '</div>' +
      extraParts.join('') +
      (targetText ? '<div class="psTargetStage' + (review ? ' is-bvReviewStage' : '') + '">' +
        (isHosted ? (matchGauge || renderGauge(ev)) : '') +
        (markedTarget || '<div class="psTarget ' + (isWord ? 'is-word' : 'is-phrase') + '">' + esc(targetText) + '</div>') +
        respellingHtml +
        reviewCards +
        (prompt.ipa && !respellingHtml ? '<div class="psIpa">' + esc(prompt.ipa) + '</div>' : '') +
        '</div>' : '') +
      patternHtml +
      mouthCue +
      (isHosted ? '' : feedbackBlock) +
      (isHosted ? (hostControls || '') : renderPhaseStatus(phase, model.error || model.errorMessage, skill)) +
      '</div>';

    var playbackRow = '<div class="psPlaybackRow">' +
      '<button ' + btnAttr('pronCoach', itemId, 'class="psPillBtn"' + (canCoach ? '' : ' disabled')) + '>' +
      icon('coach', 20) + '<span>Coach</span></button>' +
      '<button ' + btnAttr('pronYou', itemId, 'class="psPillBtn"' + (canReplay ? '' : ' disabled')) + '>' +
      icon('you', 20) + '<span>You</span></button>' +
      (isHosted ? '<button ' + btnAttr('pronSpeed21',itemId,'class="psPillBtn psSpeed" aria-label="Playback speed '+esc(model.speed||1)+' times"'+(checking?' disabled':'')) + '>' + esc(model.speed||1) + '×</button>' : '') +
      '</div>';

    if (recording) {
      playbackRow = '<div class="psListenPill is-minimal" role="status"><span class="psListenDot" aria-hidden="true"></span><strong>'+(model.paused?'Paused':'Listening\u2026')+'</strong></div>';
    }
    var actionRow;
    if (recording) {
      actionRow = '<div class="psMicRow">' +
        '<button ' + btnAttr('pronDiscard', itemId, 'class="psSideBtn psDiscardIcon" aria-label="Discard recording"' + (canDiscard ? '' : ' disabled')) + '>' +
        icon('trash', 22) + '</button>' +
        '<button ' + btnAttr('pronStop', itemId, 'class="psMicBtn is-recording" aria-label="Stop recording"' + (canStop ? '' : ' disabled')) + '>' +
        icon('stop', 28) + '</button>' +
        '<button type="button" class="psSideBtn" data-a="pause">'+(model.paused?'Resume':'Pause')+'</button>' +
        '</div>';
    } else {
      actionRow = '<div class="psMicRow">' +
        (model.hasPrevious && !checking ? '<button '+btnAttr('pronPrevious21',itemId,'class="psSideBtn" aria-label="Previous item"')+'>'+icon('back',22)+'</button>' :
         review && guard.allows('pronAccept', false)
          ? '<button ' + btnAttr('pronAccept', itemId, 'class="psAcceptBtn" aria-label="Accept take"' + (canAccept ? '' : ' disabled')) + '>' +
            icon('check', 24) + '</button>'
          : '<span class="psDockSpacer" aria-hidden="true"></span>') +
        '<button ' + btnAttr('pronRecord', itemId, 'class="psMicBtn' + (checking ? ' is-busy' : '') +
          '" aria-label="' + (quizData ? 'Say it' : 'Record take') + '"' + (canRecord ? '' : ' disabled')) + '>' +
        (checking ? '<span class="psSpinner" aria-hidden="true"></span>' : icon('mic', 30)) +
        '</button>' +
        '<button ' + btnAttr(skill === 'assessment' ? 'pronAccept' : 'pronNext', itemId, 'class="psNextBtn" aria-label="'+(skill === 'assessment' ? 'Accept recording' : 'Next item')+'"' + ((skill === 'assessment' ? canAccept : canNext) ? '' : ' disabled')) + '>' +
        '<span>' + (skill === 'assessment' && progress.current === progress.total ? 'Finish' : 'Next') + '</span>' + icon('right', 18) + '</button>' +
        '</div>';
    }

    var dock = '<div class="psDock" role="group" aria-label="Practice controls">' +
      playbackRow +
      actionRow +
      '</div>';

    return header + body + dock;
  }

  function renderFreeScreen(model, guard) {
    var freeText = str(model.freeText !== undefined ? model.freeText : (typeof model.prompt === 'string' ? model.prompt : ''));
    var trimmed = freeText.trim();
    var canStart = trimmed.length > 0 && guard.allows('pronStart', true);
    var previewItems = [];
    if (Array.isArray(model.items) && model.items.length) {
      for (var i = 0; i < model.items.length; i++) {
        var it = model.items[i];
        var txt = typeof it === 'object' ? str(it.prompt || it.text || '') : str(it);
        if (txt.trim()) {
          previewItems.push({
            id: (typeof it === 'object' && it.id) ? safeId(it.id, 'free-line:' + i) : 'free-line:' + i,
            text: txt.trim()
          });
        }
      }
    } else if (trimmed) {
      var parts = splitSentences(trimmed);
      for (var p = 0; p < parts.length; p++) {
        previewItems.push({ id: 'free-line:' + p, text: parts[p] });
      }
    }

    var previewHtml = '';
    if (previewItems.length > 1) {
      var rows = [];
      for (var r = 0; r < previewItems.length; r++) {
        rows.push(
          '<li><button ' + btnAttr('pronStart', previewItems[r].id, 'class="psPreviewRow"') + '>' +
          '<span class="psPreviewNum">' + (r + 1) + '</span>' +
          '<span class="psPreviewText">' + esc(previewItems[r].text) + '</span>' +
          '</button></li>'
        );
      }
      previewHtml = '<section class="psPreviewBox" aria-label="Sentence break preview">' +
        '<h2 class="psSectionTitle">Sentence preview (' + previewItems.length + ' lines)</h2>' +
        '<ol class="psPreviewList">' + rows.join('') + '</ol>' +
        '</section>';
    }

    var header = '<header class="psHeader">' +
      '<button ' + btnAttr('pronDone', 'free', 'class="psIconBtn" aria-label="Close free practice"') + '>' + icon('back', 22) + '</button>' +
      '<h1 class="psTitle">Free practice</h1>' +
      '<button ' + btnAttr('pronHistory', 'free-history', 'class="psHistoryBtn" aria-label="Pronunciation progress"') + '>' +
      icon('history', 20) + '<span>History</span></button>' +
      '</header>';

    var body = '<div class="psBody psFreeBody">' +
      '<p class="psLead">' + esc(model.cue || 'Practise one sentence at a time.') + '</p>' +
      '<label class="psLabel" for="pronFreeInput">Your text</label>' +
      '<textarea maxlength="1600" id="pronFreeInput" name="pronFreeText" class="psTextarea" rows="5" placeholder="Type or paste a word, phrase, or short passage\u2026">' +
      esc(freeText) + '</textarea>' +
      '<div class="psFreeTools">' +
      '<button ' + btnAttr('pronPaste', 'free', 'class="psSoftBtn"') + '>' + icon('paste', 18) + '<span>Paste</span></button>' +
      '<span class="psMeta">' + (previewItems.length ? esc(previewItems.length + (previewItems.length === 1 ? ' line ready' : ' lines detected')) : 'Enter text to start') + '</span>' +
      '</div>' +
      previewHtml +
      '</div>';

    var dock = '<div class="psDock" role="group" aria-label="Start free practice">' +
      '<button ' + btnAttr('pronStart', 'free:start', 'class="psCtaBtn"' + (canStart ? '' : ' disabled')) + '>' +
      icon('mic', 20) + '<span>Practise</span></button>' +
      '</div>';

    return header + body + dock;
  }

  function renderTipSheet(model, guard, ev, itemId) {
    var tip = model.tip;
    if (!tip || typeof tip !== 'object') return '';
    var issue = tip.issue && typeof tip.issue === 'object' ? tip.issue : null;
    var issueKind = (ev.reliable && issue && KIND_LABELS[issue.kind]) ? issue.kind : '';
    var issueSound = issue ? str(issue.sound || issue.word || '') : '';
    var tipTitle = str(tip.title || (issueSound ? 'Focus: ' + issueSound : 'Coach tip'));
    var cueText = str(tip.mouth || tip.cue || 'Listen to the target sound first, then match mouth shape and steady airflow.');
    var canReplay = Boolean(model.canReplay && guard.allows('pronYou', true));
    var canCoach = guard.allows('pronCoach', true);
    var canClose = guard.allows('pronCloseTip', true);
    var canRecord = guard.allows('pronRecord', true);

    var chipHtml = '';
    if (issueKind && issueSound) {
      chipHtml = '<div class="psTipIssue is-practice kind-' + issueKind + '">' +
        '<span class="psMarker" aria-hidden="true">!</span>' +
        '<span><strong>' + esc(KIND_LABELS[issueKind]) + ':</strong> ' + esc(issueSound) + '</span>' +
        '</div>';
    } else if (issueSound) {
      chipHtml = '<div class="psTipIssue is-neutral">' +
        '<span class="psMarker" aria-hidden="true">\u25cb</span>' +
        '<span><strong>Practice target:</strong> ' + esc(issueSound) + '</span>' +
        '</div>';
    }

    return '<div class="psSheetVeil" role="presentation">' +
      '<div class="psSheet" role="dialog" aria-modal="true" aria-labelledby="psTipTitle">' +
      '<div class="psSheetHandle" aria-hidden="true"></div>' +
      '<div class="psSheetHead">' +
      '<h2 id="psTipTitle" class="psSheetTitle">' + esc(tipTitle) + '</h2>' +
      '<button ' + btnAttr('pronCloseTip', itemId, 'class="psIconBtn" aria-label="Close coach tip"' + (canClose ? '' : ' disabled')) + '>' +
      icon('close', 22) + '</button>' +
      '</div>' +
      chipHtml +
      '<p class="psTipText">' + esc(cueText) + '</p>' +
      '<div class="psPlaybackRow">' +
      '<button ' + btnAttr('pronYou', itemId, 'class="psPillBtn"' + (canReplay ? '' : ' disabled')) + '>' +
      icon('you', 20) + '<span>Your take</span></button>' +
      '<button ' + btnAttr('pronCoach', itemId, 'class="psPillBtn"' + (canCoach ? '' : ' disabled')) + '>' +
      icon('coach', 20) + '<span>Coach</span></button>' +
      '</div>' +
      '<div class="psSheetActions">' +
      '<button ' + btnAttr('pronAllSounds', itemId, 'class="psSoftBtn"') + '>See all sounds</button>' +
      '<button ' + btnAttr('pronRecord', itemId, 'class="psCtaBtn psCtaBtn--inline"' + (canRecord ? '' : ' disabled')) + '>' +
      icon('mic', 18) + '<span>Try again</span></button>' +
      '</div>' +
      '</div></div>';
  }

  function render(model, hostControls, markedTarget, zipaScore) {
    var m = model && typeof model === 'object' ? model : {};
    var screen = normalizeScreen(m.screen);
    var phase = normalizePhase(m.phase);
    var skill = str(m.skill || 'pronunciation').toLowerCase();
    var itemId = safeId(m.itemId, screen + '-item');
    var prompt = normalizePrompt(m.prompt);
    var progress = normalizeProgress(m.progress);
    var guard = makeActionGuard(m);
    var ev = analyzeEvidence(m.evidence);
    // Local sound agreement is a practice estimate only. Never feed it to assessment decisions.
    var gaugeModel = {hasScore:true, score:zipaScore, pair:skill==='pairs'};
    gaugeModel.agreementOnly = !!m.agreementOnly;
    if (m.band && typeof m.band === 'object') gaugeModel.band = m.band;
    if (m.delta && typeof m.delta === 'object') gaugeModel.delta = m.delta;
    var isHosted = Boolean(hostControls || m.hosted);
    var matchGauge = isHosted && phase === 'review' && Number.isFinite(zipaScore)
      ? renderGauge(gaugeModel) : '';

    var inner = '';
    if (screen === 'assessment' && !isHosted) {
      inner = renderAssessmentScreen(m, guard, progress, phase, prompt, itemId, hostControls, markedTarget, matchGauge);
    } else if (screen === 'strengths' || screen === 'focus') {
      inner = renderStrengthsOrFocus(screen, m, guard, progress);
    } else if (screen === 'practice' || screen === 'assessment') {
      inner = renderPracticeScreen(m, guard, progress, phase, prompt, itemId, ev, hostControls, markedTarget, matchGauge);
    } else if (screen === 'free') {
      inner = renderFreeScreen(m, guard);
    } else {
      inner = renderHubScreen(m, guard, progress);
    }

    var sheet = m.tip ? renderTipSheet(m, guard, ev, itemId) : '';
    var attrs = [
      'class="pronSession' + (sheet ? ' has-sheet' : '') + '"',
      'data-screen="' + esc(screen) + '"',
      'data-phase="' + esc(phase) + '"',
      'data-skill="' + esc(skill) + '"',
      'data-item-id="' + esc(itemId) + '"'
    ];
    if (m.complete) attrs.push('data-complete="true"');
    if (m.returnTo) attrs.push('data-return-to="' + esc(safeId(m.returnTo, 'hub')) + '"');

    return '<section ' + attrs.join(' ') + '>' + inner + sheet + '</section>';
  }

  var api = { render: render };
  if (root) root.PronView = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
