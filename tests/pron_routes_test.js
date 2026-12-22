'use strict';
/**
 * Static route, load-order, duplicate-entry, action-collision, network-boundary,
 * and PronSession / PronView contract checks for the Cadence pronunciation redesign.
 *
 * Usage:
 *   node tests/pron_routes_test.js              # pre-integration: exits 0 if 0 real FAILs
 *   node tests/pron_routes_test.js --strict-plan # post-integration gate: PENDING_INTEGRATION fails
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'app', 'src', 'main', 'assets');
const STRICT = process.argv.includes('--strict-plan') || process.argv.includes('--integrated') || process.env.CADENCE_STRICT_PLAN === '1';

const PLAN_ACTIONS = [
  'pronStart', 'pronCoach', 'pronYou', 'pronRecord', 'pronStop',
  'pronDiscard', 'pronAccept', 'pronTip', 'pronCloseTip', 'pronNext', 'pronDone',
];
const PLAN_SCREENS = ['hub', 'assessment', 'strengths', 'focus', 'practice', 'free'];
const PLAN_PHASES = ['ready', 'recording', 'checking', 'review', 'error'];

const results = { pass: [], fail: [], pending: [] };
function pass(name, detail = '') {
  results.pass.push({ name, detail });
}
function fail(name, detail) {
  results.fail.push({ name, detail });
}
function pending(name, detail) {
  if (STRICT) {
    results.fail.push({ name: `${name} [strict-plan]`, detail });
  } else {
    results.pending.push({ name, detail });
  }
}

function readAsset(file) {
  return fs.readFileSync(path.join(ASSETS, file), 'utf8');
}
function existsAsset(file) {
  return fs.existsSync(path.join(ASSETS, file));
}
function findLines(text, regex) {
  const lines = text.split(/\r?\n/);
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) {
      hits.push({ line: i + 1, text: lines[i].trim() });
    }
  }
  return hits;
}
function extractFunctionBody(src, fnName) {
  const start = src.indexOf(`function ${fnName}(`);
  if (start === -1) return null;
  const open = src.indexOf('{', start);
  if (open === -1) return null;
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const lineStart = src.slice(0, start).split(/\r?\n/).length;
        return { body: src.slice(start, i + 1), startLine: lineStart };
      }
    }
  }
  return null;
}

const indexHtml = readAsset('index.html');
const appJs = readAsset('app.js');
const practice21Js = readAsset('practice21.js');
const materialJs = readAsset('material.js');
const studioJs = readAsset('studio.js');
const pathJs = readAsset('path.js');
const journal20Js = readAsset('journal20.js');

// 1. index.html asset hygiene & module load order
{
  const refs = [...indexHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(m => m[1]);
  const badNames = refs.filter(r => !/^[a-z0-9_-]+\.(js|css)$/i.test(r));
  const missing = refs.filter(r => !existsAsset(r));
  if (refs.length && !badNames.length && !missing.length) {
    pass('index.html asset hygiene', `${refs.length} assets valid and present`);
  } else {
    fail('index.html asset hygiene', `bad=${JSON.stringify(badNames)} missing=${JSON.stringify(missing)}`);
  }

  const scripts = [...indexHtml.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]);
  const appIdx = scripts.indexOf('app.js');
  const sessionIdx = scripts.indexOf('pron-session.js');
  const viewIdx = scripts.indexOf('pron-view.js');

  if (appIdx === -1) {
    fail('index.html app.js present', 'app.js script tag missing');
  } else if (sessionIdx === -1 || viewIdx === -1) {
    const missingMods = [];
    if (sessionIdx === -1) missingMods.push('pron-session.js');
    if (viewIdx === -1) missingMods.push('pron-view.js');
    pending('index.html loads pron-session.js and pron-view.js before app.js',
      `not yet wired in index.html: missing ${missingMods.join(', ')}`);
  } else if (sessionIdx < appIdx && viewIdx < appIdx) {
    pass('index.html loads pron-session.js and pron-view.js before app.js',
      `pronSession@${sessionIdx}, pronView@${viewIdx}, app@${appIdx}`);
  } else {
    fail('index.html loads pron-session.js and pron-view.js before app.js',
      `invalid order: pronSession@${sessionIdx}, pronView@${viewIdx}, app@${appIdx}`);
  }
}

// 2. Existing routes & compatibility IDs preserved
{
  const required = [
    ['app.js screen map shadow39', appJs, /shadow39\s*:\s*shadowHub39/],
    ['app.js screen map coach21', appJs, /coach21\s*:\s*pronCoach21/],
    ['app.js screen map lab21', appJs, /lab21\s*:\s*soundLab21/],
    ['app.js screen map twisterHub21', appJs, /twisterHub21\b/],
    ['app.js readPron action', appJs, /a\s*===\s*'readPron'/],
    ['app.js mode===shadow logic', appJs, /mode\s*===\s*'shadow'/],
    ['app.js validateBackup phone21/match21', appJs, /x\.phone21\s*=\s*r\.phone21;x\.match21\s*=\s*cleanMatch21/],
    ['material.js lab21 entry', materialJs, /a:'lab21'/],
    ['material.js coach21 entry', materialJs, /a:'coach21'/],
    ['material.js twisterHub21 entry', materialJs, /a:'twisterHub21'/],
    ['material.js history phone21 link', materialJs, /target21\(r\.phone21\)[\s\S]{0,60}'lab21'/],
    ['studio.js coach21 shortcut', studioJs, /'coach21'/],
    ['studio.js studioOpen handler', studioJs, /case 'studioOpen'/],
    ['path.js skillEvidence preserved', pathJs, /function skillEvidence\(/],
    ['path.js priorities preserved', pathJs, /function priorities\(/],
    ['practice21.js pronCoach21', practice21Js, /function pronCoach21\(/],
    ['practice21.js soundLab21', practice21Js, /function soundLab21\(/],
    ['practice21.js twisterHub21', practice21Js, /function twisterHub21\(/],
    ['practice21.js shadowHub39', practice21Js, /function shadowHub39\(/],
    ['practice21.js pronRecommendations21', practice21Js, /function pronRecommendations21\(/],
    ['practice21.js firstTakeComparison21', practice21Js, /function firstTakeComparison21\(/],
    ['practice21.js cleanMatch21', practice21Js, /function cleanMatch21\(/],
  ];
  for (const [label, src, re] of required) {
    if (re.test(src)) pass(label);
    else fail(label, 'missing required route/symbol');
  }
}

// 3. Duplicate Shadowing entry points
{
  const practiceFn = extractFunctionBody(appJs, 'practiceHomeBody');
  if (!practiceFn) {
    fail('app.js practiceHomeBody() present', 'function not found');
  } else {
    const dupHits = findLines(practiceFn.body, /btn\('shadow39'/);
    if (dupHits.length) {
      const locs = dupHits.map(h => `app.js:${practiceFn.startLine + h.line - 1}`).join(', ');
      pending('duplicate Shadowing button removed from practice()', `still present at ${locs}`);
    } else {
      pass('duplicate Shadowing button removed from practice()');
    }
  }

  const catFn = extractFunctionBody(materialJs, 'categoryItems');
  if (!catFn) {
    fail('material.js categoryItems() present', 'function not found');
  } else {
    const dupHits = findLines(catFn.body, /Shadowing coach[\s\S]*a:'shadow39'|a:'shadow39'/);
    if (dupHits.length) {
      const locs = dupHits.map(h => `material.js:${catFn.startLine + h.line - 1}`).join(', ');
      pending('duplicate Shadowing coach row removed from material.js', `still present at ${locs}`);
    } else {
      pass('duplicate Shadowing coach row removed from material.js');
    }
  }
}

// 4. Speed controls inside pronunciation vs global listening speed
{
  const appShadowHits = findLines(appJs, /cycleRate21|speedBar21\(\)|pairSpeed|playTools39/)
    .map(h => `app.js:${h.line}`);
  const pracHits = findLines(practice21Js, /cycleRate21|speedBar21\(|pairSpeed|playTools39/)
    .filter(h => !/^function\s+speedBar21\(/.test(h.text))
    .map(h => `practice21.js:${h.line}`);
  const allPronSpeedHits = [...appShadowHits, ...pracHits];
  if (allPronSpeedHits.length) {
    pending('pronunciation speed controls removed from exercise/review UI',
      `found ${allPronSpeedHits.length} ref(s): ${allPronSpeedHits.join(', ')}`);
  } else {
    pass('pronunciation speed controls removed from exercise/review UI');
  }

  // Global listening speed outside pronunciation must remain untouched
  const globalRateOk = /rate20\s*=\s*1/.test(journal20Js) &&
    /btn\('speed20'/.test(journal20Js) &&
    /send\('speed20'/.test(journal20Js);
  if (globalRateOk) {
    pass('global listening speed (journal20 rate20/speed20) intact');
  } else {
    fail('global listening speed (journal20 rate20/speed20) intact', 'expected rate20/speed20 controls missing in journal20.js');
  }
}

// 5. data-a action collisions & raw learner text in data-v
{
  const filesToScan = [
    ['app.js', appJs],
    ['practice21.js', practice21Js],
    ['material.js', materialJs],
    ['studio.js', studioJs],
    ['journal20.js', journal20Js],
  ];
  const collisions = [];
  for (const act of PLAN_ACTIONS) {
    const pat = new RegExp(`case '${act}'|a\\s*===\\s*'${act}'|data-a="${act}"|btn\\('${act}'|line\\([^)]*'${act}'`);
    for (const [file, src] of filesToScan) {
      for (const h of findLines(src, pat)) {
        collisions.push(`${act} @ ${file}:${h.line}`);
      }
    }
  }
  const hasPronModules = existsAsset('pron-session.js') && existsAsset('pron-view.js');
  if (!collisions.length) {
    pass('shared pron* action names have no legacy collisions', `${PLAN_ACTIONS.length} actions clear`);
  } else if (hasPronModules) {
    pass('shared pron* actions wired after integration', `${collisions.length} reference(s) found`);
  } else {
    fail('shared pron* action names have no legacy collisions', collisions.join('; '));
  }

  const rawReadLine = findLines(appJs, /line\(l,'Line '\+\(i\+1\),'sound','readLinePron',l\)/);
  if (rawReadLine.length) {
    pending('readLinePron uses stable item ID instead of raw learner text in data-v',
      `raw text passed at app.js:${rawReadLine[0].line}`);
  } else {
    pass('readLinePron does not pass raw learner text in data-v');
  }
}

// 6. Network boundary check for pronunciation assets
{
  const cspMatch = indexHtml.match(/connect-src\s+([^;"']+)/i);
  if (cspMatch && cspMatch[1].trim() === 'wss://generativelanguage.googleapis.com') {
    pass('index.html CSP connect-src unchanged', cspMatch[1].trim());
  } else {
    fail('index.html CSP connect-src unchanged', `unexpected connect-src: ${cspMatch ? cspMatch[1] : 'missing'}`);
  }

  const netFiles = ['practice21.js'];
  if (existsAsset('pron-session.js')) netFiles.push('pron-session.js');
  if (existsAsset('pron-view.js')) netFiles.push('pron-view.js');
  const badNet = [];
  for (const file of netFiles) {
    const src = readAsset(file);
    for (const h of findLines(src, /\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|(?:https?|wss?):\/\//i)) {
      if (/www\.w3\.org/i.test(h.text)) continue;
      if (/wss:\/\/generativelanguage\.googleapis\.com/i.test(h.text)) continue;
      badNet.push(`${file}:${h.line}: ${h.text.slice(0, 80)}`);
    }
  }
  if (!badNet.length) {
    pass('no unauthorized network calls in pronunciation modules', netFiles.join(', '));
  } else {
    fail('no unauthorized network calls in pronunciation modules', badNet.join('; '));
  }
}

// 7. PronSession contract validation (when pron-session.js exists)
if (!existsAsset('pron-session.js')) {
  pending('PronSession contract (initial, reduce, view)', 'pron-session.js not yet in app/src/main/assets');
} else {
  try {
    const ctx = { window: {}, console };
    vm.createContext(ctx);
    vm.runInContext(readAsset('pron-session.js'), ctx, { filename: 'pron-session.js' });
    const PS = ctx.window.PronSession;
    assert.ok(PS && typeof PS.initial === 'function' && typeof PS.reduce === 'function' && typeof PS.view === 'function',
      'PronSession must expose initial, reduce, view');

    const targets = [
      { id: 't1', prompt: 'Three friends meet.', cue: 'Say the TH sound gently.' },
      { id: 't2', prompt: 'Think about Thursday.', cue: 'Keep the final d soft.' },
    ];
    let s = PS.initial({ caller: 'hub', skill: 'assessment', targets, screen: 'assessment' });
    let v = PS.view(s);
    for (const field of ['screen', 'skill', 'itemId', 'phase', 'prompt', 'cue', 'progress', 'canReplay', 'evidence', 'items', 'moreItems', 'focusOptions', 'focusId', 'recommendedFocusId', 'tip', 'actions', 'attemptId', 'takeId', 'error', 'complete', 'exited', 'returnTo', 'savedProgress']) {
      assert.ok(Object.prototype.hasOwnProperty.call(v, field), `view() missing field: ${field}`);
    }
    assert.equal(v.screen, 'assessment');
    assert.equal(v.phase, 'ready');
    assert.equal(v.progress.total, 2);

    // Record -> stale stop ignored -> matching stop -> captureReady
    s = PS.reduce(s, { type: 'pronRecord', itemId: 't1', attemptId: 'a1' });
    assert.equal(PS.view(s).phase, 'recording');
    const afterStaleStop = PS.reduce(s, { type: 'pronStop', itemId: 't1', attemptId: 'stale' });
    assert.equal(PS.view(afterStaleStop).phase, 'recording', 'stale attemptId stop must be ignored');
    s = PS.reduce(s, { type: 'pronStop', itemId: 't1', attemptId: 'a1' });
    assert.equal(PS.view(s).phase, 'checking');
    const afterStaleReady = PS.reduce(s, { type: 'captureReady', itemId: 't1', attemptId: 'stale', takeId: 'bad' });
    assert.equal(PS.view(afterStaleReady).phase, 'checking', 'stale captureReady must be ignored');
    s = PS.reduce(s, {
      type: 'captureReady',
      itemId: 't1',
      attemptId: 'a1',
      takeId: 'take1',
      evidence: { source: 'audio', validated: true, targetId: 't1', alignment: 'reliable', score: { value: 78, scaleId: 'zipa-v1' }, observations: [] },
    });
    assert.equal(PS.view(s).phase, 'review');
    assert.equal(PS.view(s).takeId, 'take1');

    // Retry t1 fails BEFORE accept -> prior take preserved
    s = PS.reduce(s, { type: 'pronRecord', itemId: 't1', attemptId: 'a2' });
    s = PS.reduce(s, { type: 'pronStop', itemId: 't1', attemptId: 'a2' });
    s = PS.reduce(s, { type: 'captureError', itemId: 't1', attemptId: 'a2', message: 'no-speech' });
    const vAfterErr = PS.view(s);
    assert.equal(vAfterErr.takeId, 'take1', 'captureError must preserve prior take');

    // Accept t1 -> repeated accept does not double-advance
    s = PS.reduce(s, { type: 'pronAccept', itemId: 't1' });
    const afterDupAccept = PS.reduce(s, { type: 'pronAccept', itemId: 't1' });
    assert.equal(PS.view(afterDupAccept).progress.completed, PS.view(s).progress.completed, 'repeated accept must not double-advance');

    // Assessment completion: move to t2, accept, next -> strengths/focus
    if (PS.view(s).itemId === 't1') s = PS.reduce(s, { type: 'pronNext', itemId: 't1' });
    assert.equal(PS.view(s).itemId, 't2');
    s = PS.reduce(s, { type: 'pronRecord', itemId: 't2', attemptId: 'a3' });
    s = PS.reduce(s, { type: 'pronStop', itemId: 't2', attemptId: 'a3' });
    s = PS.reduce(s, { type: 'captureReady', itemId: 't2', attemptId: 'a3', takeId: 'take2', evidence: null });
    assert.equal(PS.view(s).evidence, null, 'missing evidence stays null');
    s = PS.reduce(s, { type: 'pronAccept', itemId: 't2' });
    const afterLastAccept = PS.view(s);
    assert.ok(afterLastAccept.complete, 'assessment should mark complete after last accept');
    s = PS.reduce(s, { type: 'pronNext', itemId: afterLastAccept.itemId });
    assert.ok(['strengths', 'focus'].includes(PS.view(s).screen),
      `assessment end should enter strengths/focus, got ${PS.view(s).screen}`);

    // Free practice blank vs text
    let fsState = PS.initial({ caller: 'hub', skill: 'free', screen: 'free', targets: [], text: '' });
    const freeId = PS.view(fsState).itemId;
    const blankStart = PS.reduce(fsState, { type: 'pronStart', itemId: freeId, text: '   ' });
    assert.equal(PS.view(blankStart).screen, 'free', 'blank free practice must not start');
    const validStart = PS.reduce(fsState, { type: 'pronStart', itemId: freeId, text: 'Practice this line.' });
    assert.notEqual(PS.view(validStart).screen, 'free', 'non-blank free practice should start');

    pass('PronSession contract (initial, reduce, view)', 'stale attemptId, retry error, dup accept, assessment end, free blank/text');
  } catch (err) {
    fail('PronSession contract (initial, reduce, view)', err.message);
  }
}

// 8. PronView contract validation (when pron-view.js exists)
if (!existsAsset('pron-view.js')) {
  pending('PronView contract (render, escaping, evidence gating, no speed UI)', 'pron-view.js not yet in app/src/main/assets');
} else {
  try {
    const ctx = { window: {}, console };
    vm.createContext(ctx);
    vm.runInContext(readAsset('pron-view.js'), ctx, { filename: 'pron-view.js' });
    const PV = ctx.window.PronView;
    assert.ok(PV && typeof PV.render === 'function', 'PronView must expose render(model)');

    const sampleEvidence = {
      source: 'audio',
      validated: true,
      targetId: 'item-1',
      alignment: 'reliable',
      score: { value: 85, scaleId: 'zipa-v1' },
      deltaPoints: 59,
      observations: [{ soundId: 'th', sound: 'θ', word: 'Three', status: 'match', kind: '' }],
    };

    for (const screen of PLAN_SCREENS) {
      for (const phase of PLAN_PHASES) {
        const html = PV.render({
          screen,
          skill: screen === 'assessment' ? 'assessment' : screen === 'free' ? 'free' : 'pronunciation',
          itemId: 'item-1',
          prompt: 'Three friends meet.',
          cue: 'Focus on the TH sound.',
          progress: { completed: 1, total: 5, current: 2 },
          phase,
          canReplay: phase === 'review',
          evidence: phase === 'review' ? sampleEvidence : null,
          items: [{ id: 'item-1', label: 'Three', cue: 'TH sound' }],
          tip: { title: 'Tongue position', body: 'Touch the tip gently.' },
          actions: PLAN_ACTIONS,
        });
        assert.ok(typeof html === 'string' && html.includes('pronSession'), `${screen}/${phase}: missing .pronSession`);
        assert.ok(html.includes(`data-screen="${screen}"`), `${screen}/${phase}: missing data-screen="${screen}"`);
        assert.ok(!/1×|cycleRate21|speedBar21|pairSpeed|playTools39/.test(html),
          `${screen}/${phase}: speed control leaked into pronunciation view`);
      }
    }

    // XSS escaping + no raw learner text in data-v
    const hostile = 'Say <script>alert(1)</script> "now"';
    const escapedHtml = PV.render({
      screen: 'practice',
      skill: 'free',
      itemId: 'safe-id-1',
      prompt: hostile,
      cue: '<b>cue</b>',
      progress: { completed: 0, total: 1, current: 1 },
      phase: 'ready',
      canReplay: false,
      evidence: null,
      items: [],
      tip: null,
      actions: ['pronRecord'],
    });
    assert.ok(!escapedHtml.includes('<script>'), 'raw <script> must be escaped');
    assert.ok(!escapedHtml.includes('<b>cue</b>'), 'raw HTML in cue must be escaped');
    for (const m of escapedHtml.matchAll(/data-v="([^"]*)"/g)) {
      assert.ok(!m[1].includes('alert(1)') && !m[1].includes('Say '), `raw learner text leaked into data-v="${m[1]}"`);
    }

    // Missing evidence hides score & diagnosis
    const noEvidenceHtml = PV.render({
      screen: 'practice',
      skill: 'pronunciation',
      itemId: 'item-2',
      prompt: 'Quiet evening.',
      cue: 'Listen and compare.',
      progress: { completed: 0, total: 1, current: 1 },
      phase: 'review',
      canReplay: false,
      evidence: null,
      items: [],
      tip: null,
      actions: ['pronCoach', 'pronRecord', 'pronNext'],
    });
    // Check visible text only (HTML attributes like style="width:0%" are layout, not scores)
    const noEvidenceText = noEvidenceHtml.replace(/<[^>]*>/g, ' ');
    assert.ok(!/\b\d+%/.test(noEvidenceText), 'missing evidence must not render a percentage score');
    assert.ok(!/pronGauge|Practice estimate|Missing|Extra|Substituted|you said/i.test(noEvidenceText),
      'missing evidence must not render gauge, estimate label, diagnosis, or invented spelling');

    // Valid PronSession-shaped evidence renders cleanly
    const validEvidenceHtml = PV.render({
      screen: 'practice',
      skill: 'pronunciation',
      itemId: 'item-1',
      prompt: 'Three friends meet.',
      cue: 'Focus on the TH sound.',
      progress: { completed: 1, total: 3, current: 2 },
      phase: 'review',
      canReplay: true,
      evidence: sampleEvidence,
      items: [{ id: 'item-1', label: 'Three', status: 'match' }],
      tip: null,
      actions: ['pronCoach', 'pronYou', 'pronRecord', 'pronTip', 'pronNext'],
    });
    assert.ok(validEvidenceHtml.includes('85'), 'valid evidence score should be rendered');

    pass('PronView contract (render, escaping, evidence gating, no speed UI)',
      `${PLAN_SCREENS.length * PLAN_PHASES.length} screen×phase renders checked`);
  } catch (err) {
    fail('PronView contract (render, escaping, evidence gating, no speed UI)', err.message);
  }
}

// Summary report
console.log(`\n=== Cadence pron_routes_test (${STRICT ? 'STRICT-PLAN' : 'pre-integration'}) ===`);
for (const r of results.pass) {
  console.log(`PASS                ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
for (const r of results.pending) {
  console.log(`PENDING_INTEGRATION ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
for (const r of results.fail) {
  console.log(`FAIL                ${r.name} — ${r.detail}`);
}
console.log(`\nSummary: PASS=${results.pass.length} FAIL=${results.fail.length} PENDING_INTEGRATION=${results.pending.length}`);
if (results.fail.length > 0) {
  process.exit(1);
}
