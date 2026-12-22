"""Exercise offline pronunciation in Chromium with simulated Android events."""
import json
from html import unescape
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
VIEWPORTS = [(320, 568), (375, 667), (667, 375), (390, 800), (768, 800), (1280, 800)]
CASES = [(width, height, mode) for width, height in VIEWPORTS for mode in ('light', 'dark')]

FLOW = r"""
document.addEventListener('DOMContentLoaded', async () => {
 const [width, height, theme] = location.hash.slice(1).split(',');
 const failures = [];
 const pending = [];
 const check = (test, message) => { if (!test) failures.push(message); };
 const hasPronPlan = () => typeof window.PronSession === 'object' && typeof window.PronView === 'object' &&
  typeof window.PronSession?.reduce === 'function' && typeof window.PronView?.render === 'function';
 const find = selector => document.querySelector(selector);
 const click = selector => {
  const button = find(selector);
  if (!button?.getClientRects().length || button.disabled) throw Error('Unavailable: ' + selector);
  button.click();
 };
 const action = name => click(`[data-a="${name}"]`);
 const layout = stage => {
  // Landscape coverage covers session docks, Progress and journal layouts.
  check(innerWidth === Number(width) && innerHeight === Number(height), stage + ': viewport');
  check(document.documentElement.dataset.theme === theme, stage + ': theme');
  check(document.documentElement.scrollWidth <= innerWidth, stage + ': page overflow');
  for (const node of document.querySelectorAll('.sheet,.sessionBody,.sessionActions,.pronWords21,.pronPhones21,.takeCompare21,.pronSession')) {
   if (node.clientWidth) check(node.scrollWidth <= node.clientWidth + 1, stage + ': ' + node.className + ' overflow');
  }
  const body = find('.sessionBody'), actions = find('.sessionActions');
  if (body && actions) {
   const footer = actions.getBoundingClientRect();
   check(footer.bottom <= innerHeight + 1, stage + ': session controls off screen');
   check(body.getBoundingClientRect().bottom <= footer.top + 1, stage + ': session controls overlap');
  }
  for (const node of document.querySelectorAll('button:enabled, textarea:enabled, summary')) {
   if (node.closest('[inert]') || !node.getClientRects().length) continue;
   const label = node.dataset.a || node.id || node.textContent.trim();
   check(node.offsetWidth >= 48 && node.offsetHeight >= 48,
    `${stage}: small target ${label} (${node.offsetWidth}x${node.offsetHeight})`);
   if (node.tagName === 'BUTTON') {
    const labelledBy = (node.getAttribute('aria-labelledby') || '').trim().split(/\s+/).filter(Boolean)
     .map(id => document.getElementById(id)?.textContent?.trim() || '').join(' ').trim();
    const accessible = (node.getAttribute('aria-label') || '').trim() || labelledBy || node.textContent.trim();
    check(Boolean(accessible), `${stage}: unlabelled button ${label}`);
   }
  }
  const sheetEl = find('.sheet');
  if (sheetEl && sheetEl.getClientRects().length) {
   check(sheetEl.getAttribute('role') === 'dialog', stage + ': sheet missing role=dialog');
   check(sheetEl.getAttribute('aria-modal') === 'true', stage + ': sheet missing aria-modal=true');
  }
  for (const sw of document.querySelectorAll('[role="switch"]')) {
   if (sw.closest('[inert]') || !sw.getClientRects().length) continue;
   const val = sw.getAttribute('aria-checked');
   check(val === 'true' || val === 'false', `${stage}: switch missing aria-checked (${sw.dataset.a || sw.textContent.trim()})`);
  }
 };
 try {
  const planActive = hasPronPlan();
  click('#nav [data-v="practice"]');
  if (planActive) {
   check(find('[data-a="coach21"]').getClientRects().length, 'pronunciation hub shortcut');
   check(!find('[data-a="shadow39"]'), 'duplicate shadowing shortcut removed from practice');
  } else {
   check(find('[data-a="coach21"]').getClientRects().length && find('[data-a="shadow39"]').getClientRects().length, 'direct coach shortcuts');
  }
  layout('practice shortcuts');
  check(!find('[data-a="studioOpen"]') && !find('[data-a="day20"]') && !find('[data-a="openCat"][data-v="exams"]'), 'removed extras from practice home');
  action('coach21');
  check(!find('[data-a="mode"][data-v="shadow"]'), 'one shadowing route');
  check(find('[data-a="pronStart"][data-v="shadowing"]'), 'direct shadowing shortcut on hub');
  check(!find('[data-a="voice28"]')&&!find('[data-a="shadowLive"]'),'offline hub');
  action('pronHistory');
  check(document.querySelectorAll('.grBars > div').length===7,'weekly pronunciation activity');
  action('dismiss');
  click('[data-v="shadowing"]');
  layout('shadow hub');
  action('back');
  check(page === 'coach21', 'shadow39 back returns to coach21');
  layout('coach');
  action('pronDone');
  check(page === 'practice', 'coach21 back returns to practice');
  action('coach21');
  click('[data-v="skills"]');
  action('lab21');
  layout('sound lab');
  action('back');
  check(page === 'practice' || page === 'coach21', 'lab21 back returns to valid hub');
  go('twisterHub21');
  layout('twister hub');
  check(document.querySelectorAll('[data-a="startTwister21"]').length===tongueTwisters28.length,'one row per twister');
  check(!find('[data-a="startTwister21"]').textContent.includes('Where’s'),'twister preview shows first line only');
  action('back');
  check(page === 'practice' || page === 'coach21', 'twisterHub21 back returns to valid hub');
  go('coach21');
  click('[data-v="free"]');
  layout('free');
  const field=find('#pronFreeInput');
  field.value='Three. Try again!';
  field.dispatchEvent(new Event('input',{bubbles:true}));
  click('[data-v="free:start"]');
  click('#listenOptions39 summary');
  check(page === 'setup' && lesson.mode === 'shadow' && lesson.text === 'Three.', 'chosen line setup');
  check(find('[data-a="togglePronFinish"]')?.getAttribute('aria-checked') === 'true', 'automatic finish default');
  check(find('.psDock [data-a="pronRecord"]') && find('.psTarget').textContent === 'Three.', 'inline microphone');
  layout('setup');

  const count = state.log.length;
  const emptyId = '1'.repeat(32);
  find('#listenOptions39').open=false;
  const originalTarget=find('.psTarget'),originalMic=find('.psMicBtn');
  const targetTop=originalTarget.getBoundingClientRect().top,micTop=originalMic.getBoundingClientRect().top;
  const emptyCommands = calls.length;
  action('pronRecord');
  const record = calls.slice(emptyCommands).find(call => call[0] === 'record')?.[1];
  check(record?.captureVad === 'shadowing' && record.autoFinish === true, 'automatic shadow recording request');
  nativeEvent('started', {id: emptyId, seconds: 0});
  check(find('.psDock [data-a="pronStop"]') && find('.psTarget').textContent === 'Three.', 'inline stop and same line');
  check(find('.psTarget')===originalTarget,'mic replaced the exercise');
  check(Math.abs(originalTarget.getBoundingClientRect().top-targetTop)<3,'mic moved the target');
  check(Math.abs(find('.psMicBtn').getBoundingClientRect().top-micTop)<3,'stop moved away from mic');
  const pulse=getComputedStyle(find('.psMicBtn'),'::after').animationName;
  check(pulse===(matchMedia('(prefers-reduced-motion: reduce)').matches?'none':'micPulse39'),'recording pulse '+pulse);
  layout('recording');
  nativeEvent('stopped', {id: emptyId, seconds: 4, voice: 0, speechDetected: false, quality: 'no-speech',
   retryMessage: 'No clear speech was detected. Wait for recording to start, then speak and try again.'});
  check(page === 'setup' && state.log.length === count, 'no speech created a result');
  check(find('.sheet')?.textContent.includes('No clear speech was detected.'), 'no speech retry message');
  check(calls.slice(emptyCommands).some(([method, data]) => method === 'delete' && data.id === emptyId), 'empty audio not deleted');
  check(!calls.slice(emptyCommands).some(([method]) => ['shadowZipa', 'delivery39', 'score21'].includes(method)), 'empty audio analysed');
  layout('no speech');
  action('dismiss');

  const id = '2'.repeat(32);
  const validCommands = calls.length;
  if(!find('#listenOptions39').open)click('#listenOptions39 summary');
  action('togglePronFinish');
  check(document.activeElement?.dataset?.a === 'togglePronFinish', 'focus retained on switch toggle');
  action('pronRecord');
  check(calls.slice(validCommands).find(([method]) => method === 'record')?.[1]?.autoFinish === false, 'manual recording request');
  nativeEvent('started', {id, seconds: 0});
  const stopMic=find('.psMicBtn.is-recording');
  const tapStop=()=>stopMic.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  const stops=()=>calls.filter(([method])=>method==='stop').length;
  const beforeStop=stops();
  tapStop();
  check(stops()===beforeStop,'single tap keeps recording');
  tapStop();
  check(stops()===beforeStop+1,'double tap stops once');
  nativeEvent('stopped', {id, seconds: 3, voice: 2, pauses: 0});
  check(page === 'report' && item?.id === id && state.log.length === count + 1, 'valid take result');
  check(calls.slice(validCommands).some(([method, data]) => method === 'shadowZipa' && data.id === id), 'automatic ZIPA request');
  nativeEvent('shadowIpa21', {id, ipa: 'tɹi', units: [['t',180,-32],['ɹ',260,-22],['i',430,-18]], clips: [[100, 550]]});
  check(item.zipa21?.ipa === 'tɹi', 'ZIPA result saved');
  // Playback stops before recording & cancelled/interrupted retry preserves prior accepted take.
  const preStopCalls = calls.length;
  action('pronYou');
  action('pronRecord');
  const sliceAfterPlay = calls.slice(preStopCalls);
  const silenceIdx = sliceAfterPlay.findIndex(([m]) => m === 'silence');
  const recordIdx = sliceAfterPlay.findIndex(([m]) => m === 'record');
  check(silenceIdx !== -1 && recordIdx !== -1 && silenceIdx < recordIdx, 'playback stopped before recording');
  const failId = '8'.repeat(32);
  const countBeforeFail = state.log.length;
  nativeEvent('started', {id: failId, seconds: 0});
  nativeEvent('stopped', {id: failId, seconds: 1, voice: 0, failed: true});
  check(page === 'setup' && state.log.length === countBeforeFail, 'interrupted/failed take created no result');
  check(!calls.slice(preStopCalls).some(([m, d]) => m === 'shadowZipa' && d.id === failId), 'failed take not analysed');
  const deniedMark = calls.length;
  action('pronRecord');
  nativeEvent('error', 'Microphone permission denied');
  check(state.log.length === countBeforeFail, 'denied mic created no result');
  check(!calls.slice(deniedMark).some(([m]) => m === 'shadowZipa'), 'denied mic not analysed');
  if (find('.sheet')) action('dismiss');
  const keptTake = state.log.find(r => r.id === id);
  check(keptTake && keptTake.zipa21?.ipa === 'tɹi', 'cancelled/failed retry preserved prior accepted take');
  // Return to valid take report for downstream ZIPA word detail & missing-audio checks.
  item = keptTake;
  page = 'report';
  render();
  const savedAudio = keptTake.audio;
  keptTake.audio = false;
  render(false);
  const missingPlayBtn = find('[data-a="pronYou"]');
  check(!missingPlayBtn || missingPlayBtn.disabled, 'missing audio disables or hides replay');
  keptTake.audio = savedAudio;
  render(false);
  const word = find('[data-a="pronWord21"]');
  check(word?.querySelector('b')?.textContent.toLowerCase() === 'three' &&
   word.querySelector('small')?.textContent === 'Practise', 'trainable word feedback: ' + word?.textContent);
  check(document.querySelectorAll('.psDock [data-a="pronRecord"]').length === 1 && !find('#takeOptions39').open && !find('.pronLike21'), 'compact review');
  layout('result');
  check(!find('.chunks39') && !find('#takeOptions39').open, 'single words omit phrase controls');
  check(!find('#app').textContent.includes('Gemini') && !find('[data-a="shadowLive"]'), 'offline review');
  nativeEvent('delivery39',{id:item.id,pitch:[120,140,0,130]});
  nativeEvent('reference39',{id:item.id,pitch:[130,145,150,138]});
  check(document.querySelectorAll('.pronPitch svg path').length===3,'two audio pitch curves');
  check(find('.psDock [data-a="pronRecord"]').getClientRects().length, 'visible retry');
  action('pronWord21');
  const phones = [...document.querySelectorAll('.pronPhones21 tbody tr')].map(row =>
   [...row.cells].map(cell => cell.textContent.trim()));
  check(phones.some(([target, heard, status]) => target === 'θ' && heard === 't' && status === 'Practise'),
   'expected /θ/ vs /t/ in feedback: ' + JSON.stringify(phones));
  layout('word details');
  click('[data-a="pronSlice21"][data-v="0-0"]');
  check(calls.some(([method, data]) => method === 'play' && data.id === id && data.from21===80 && data.to21===330), 'slow sound playback');
  action('pronHear21');
  check(calls.some(([method, data]) => method === 'speak' && data.text.toLowerCase() === 'three' && data.offline31 === true), 'offline coach playback');
  action('pronRetry21');
  check(page === 'setup' && lesson.text.toLowerCase() === 'three', 'word retry setup');
  layout('word retry');
  enterDay20(C.dayNo(Date.now()));
  layout('speaking journal');
  check(find('#date20') && find('.journalScreen20 header [data-a="find20"]'),'journal date and search');
  check(find('.take20 button.grow') && !find('.take20 [aria-label="Open session"]'),'one journal open control per row');
  // Verify the same saved take is selectable in the date-based history.
  act('go','progress');
  click('[data-a="progressSeg"][data-v="history"]');
  click('[data-a="histFilter"][data-v="all"]');
  layout('session history');
  check(find('.histGroup').open, 'latest day open');
  const historyRow = find(`[data-history-id="${id}"]`);
  const pointer = (type, x=30) => historyRow.dispatchEvent(new PointerEvent(type,{
   bubbles:true, pointerId:1, isPrimary:true, pointerType:'touch', button:0, clientX:x
  }));
  const waitForHold = () => new Promise(resolve => setTimeout(resolve,550));
  check(!find('.histList input') && find('[data-a="histDelete"]').hidden, 'no idle selection controls');
  pointer('pointerdown');
  pointer('pointermove',50);
  await waitForHold();
  check(find('[data-a="histDelete"]').hidden,'drag cancels long press');
  pointer('pointerup');
  pointer('pointerdown');
  await waitForHold();
  pointer('pointerup');
  historyRow.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  check(historyRow.getAttribute('aria-pressed')==='true' && page==='progress','long press selects without opening');
  layout('history selection');
  action('histSelect');
  check(find('[data-a="histDelete"]').hidden && !historyRow.hasAttribute('aria-pressed'),'done exits selection');
  action('histSelect');
  historyRow.click();
  check(historyRow.getAttribute('aria-pressed')==='true','select works without a gesture');
  action('histDelete');
  action('dismiss');
  check(state.log.some(row=>row.id===id),'cancel kept recording');
  action('histDelete');
  action('histDeleteNow');
  check(!state.log.some(row=>row.id===id),'confirmed delete');
  window.addEventListener('error',e=>failures.push(e.error?.stack?.slice(0,450)||e.message));
  state.log.unshift({id:'3'.repeat(32),mode:'live',seconds:45,voice:30,time:Date.now(),
   ai:{usable:true,levels:{},corrections:[{kind:'grammar',tag:'Past tense',said:'I go yesterday.',better:'I went yesterday.'}],
    phrases:['focused','on time'],examples:['I stayed focused.','We arrived on time.']}});
  act('progressSeg','mistakes');
  layout('mistakes');
  const picker=find('#mistakeDay36');
  picker.value=String(C.dayNo(Date.now()));
  picker.dispatchEvent(new Event('change',{bubbles:true}));
  check(mistakeDay36===C.dayNo(Date.now()),'selected review date');
  for(const [tab,term] of [['vocabulary','focused'],['phrases','on time']]){
   click('[data-a="progressMistake36"][data-v="'+tab+'"]');
   action('dayWordDetail36');
   check(page==='progress' && find('.sheet h3').textContent===term,'local detail '+tab);
   layout(tab+' details');
   action('dismiss');
  }
  googleReady=true;
  const previewCancelMark=calls.length;
  action('allLive36');
  check(liveTask.batch36.map(category36).join(',')==='Grammar,Vocabulary,Phrases','round order');
  layout('Live round preview');
  action('back');
  check(page==='progress' && progressTab==='mistakes','return to mistakes');
  check(!calls.slice(previewCancelMark).some(([method])=>method==='liveStart'),'cancelled consent preview sends zero liveStart calls');
  action('practiceDay36');
  for(const category of ['Grammar','Vocabulary','Phrases']){
   check(find('.sheet h2').textContent.includes(category),'mixed quiz '+category);
   layout(category+' question');
   action('answerDay36');
   if(category!=='Phrases')action('nextDayQuestion36');
  }
  check(find('.sheet').textContent.includes('of 3 correct'),'quiz finished');
  action('dismiss');
  action('dayWordDetail36');
  const callMark=calls.length;
  googleReady=true;
  action('dayWordLive36');
  check(liveTask.mistake28.better==='on time' && liveTask.noHistory,'selected phrase preview');
  click('[data-a="mistakeTime28"][data-v="600"]');
  check(liveTask.seconds===600 && !calls.slice(callMark).some(([method])=>method==='liveStart'),'time goal without starting');
  layout('adaptive Live preview');
  check(!liveTask.saveOutcome28,'outcomes default off');
  action('liveTurnMode28');
  action('mistakeOutcome28');
  check(liveTask.saveOutcome28 && liveTask.manualTurn28,'opt-in outcomes and manual turn mode');
  call=new GeminiLive({lesson:{...liveTask,level:'B1',mode:'instant'},command(){},update(){}});
  call.active=true;call.since=Date.now();updateCall(true);
  check(find('.liveControls #liveTurn28') && !find('#mute'),'persistent manual turn button');
  layout('manual speaking');
  call=null;liveTask={};

  const phrase='Three ships sail. Try again soon.';
  const shortened='Three ships sail.';
  const phoneOutput=text=>wordPractice39(text).map(word=>zipaPronunciations(word).variants[0].join('')).join(' ');
  const firstId='4'.repeat(32),latestId='5'.repeat(32),shortId='6'.repeat(32),manualId='7'.repeat(32);
  const pronunciationCalls=calls.length;
  const recordLine=(takeId,ipa)=>{
   action('pronRecord');
   nativeEvent('started',{id:takeId,seconds:0});
   action('pronStop');
   nativeEvent('stopped',{id:takeId,seconds:3,voice:2,pauses:0});
   check(page==='report'&&item.id===takeId,'record shadowing '+takeId[0]);
   nativeEvent('shadowIpa21',{id:takeId,ipa});
  };
  go('coach21');
  check(!find('[data-a="pronDrill21"]'),'text-only history has no sound recommendation');
  startLine39(phrase,'Shadowing');
  const difficult=phoneOutput(phrase).replace(/^θ/,'t');
  recordLine(firstId,difficult);
  if(!item.keep)action('retain');
  item.time-=2000;
  const firstTime=item.time;
  startLine39(phrase,'Shadowing');
  recordLine(latestId,difficult);
  check(find('.shadowNextHint39')?.textContent.includes('shorter phrase'),'difficulty suggests shorter phrase');
  check(item.time>firstTime,'distinct recording times');
  check(find('#takeOptions39 .chunks39')&&!find('#takeOptions39').open,'phrase controls inside take options');
  click('#takeOptions39 summary');
  const reviewBody=find('.psPracticeBody');
  reviewBody.scrollTop=reviewBody.scrollHeight;
  check(find('.psDock').getBoundingClientRect().bottom<=innerHeight+1&&find('.psDock').getBoundingClientRect().top>=reviewBody.getBoundingClientRect().bottom-1,'review dock stays outside scrolling options');
  reviewBody.scrollTop=0;
  click('#firstLatest21 summary');
  check(find('.takeCompare21')?.textContent.includes('First take')&&find('.takeCompare21')?.textContent.includes('Latest take'),
   'first and latest recording comparison');
  click('#firstLatest21 [data-v="'+firstId+'"]');
  click('#firstLatest21 [data-v="'+latestId+'"]');
  check([firstId,latestId].every(id=>calls.slice(pronunciationCalls).some(([method,data])=>method==='play'&&data.id===id)),
   'first and latest playback');
  layout('first and latest recordings');
  const recommendation=pronRecommendations21()[0];
  check(recommendation?.count===2&&phonePair21(recommendation.pair)[recommendation.pair%2]==='thin','repeated audio evidence selects thin versus tin');
  const acoustic={mode:'shadow',phone21:16,match21:{score:28,votes:1}};
  check(pronRecommendations21([acoustic])[0]?.pair===16,'acoustic match suggests its performed pair');
  check(!pronRecommendations21([{...acoustic,match21:{score:50,votes:3}},
   {mode:'shadow',text:phrase}, {mode:'shadow',text:phrase,zipa21:{ipa:difficult,truncated:true}}]).length,
   'ambiguous, text-only and partial estimates do not recommend pairs');
  // Old history compatibility: text-only take has no invented score; legacy phone21+match21 renders safely.
  check(pronScore21({mode:'shadow',text:phrase,seconds:3,voice:2,pauses:0})===null,'text-only history has no invented score');
  const legacyPair={id:'9'.repeat(32),mode:'shadow',time:Date.now()-5000,seconds:2,voice:1,pauses:0,audio:false,phone21:16,text:'thin',match21:{score:28,votes:1,start:100,end:400}};
  item=legacyPair;page='report';render();
  check(find('#app')?.textContent?.includes('thin')&&!find('#app')?.textContent?.includes('undefined'),'legacy phone21+match21 renders without crashing');
  check(document.querySelectorAll('.psDock').length===1 && document.querySelectorAll('[data-a="pronRecord"]').length===1 && !find('.pronHero21'),'single pair review');
  check(document.querySelectorAll('.psGauge').length===1 && !find('#app').textContent.includes('28/100'),'one visible pair score');
  action('pronTip');
  check(find('.sheet')?.textContent.includes(phonePair21(16)[4]),'pair coach tip');
  action('dismiss');
  layout('pair review');
  go('lab21');
  check(find('[data-a="pronDrill21"]')?.textContent.includes('thin · tin'),'suggested pair shown in sound lab');
  layout('recommended sound pair');
  action('pronDrill21');
  check(page==='setup'&&lesson.text==='thin','recommended sound pair starts correct side');
  go('shadow39');
  action('startShadow39');
  check(page==='setup'&&lesson.text===shortened,'difficult line is shortened around the detected sound');

  recordLine(shortId,phoneOutput(shortened));
  check(!find('.shadowNextHint39'),'no speed suggestion');
  action('pronNext');
  check(page==='setup'&&pronRate21===1&&lesson.text!==shortened,'next drill keeps natural playback');
  go('shadow39');
  action('startShadow39');
  check(pronRate21===1,'reopening preserves natural playback');
  startLine39(shortened,'Shadowing');
  recordLine(manualId,phoneOutput(shortened));
  check(!find('[data-a="cycleRate21"],[data-a="pronRate21"]'),'speed controls absent from review');
  // Reduced-motion sanity: waveform updates safely under prefers-reduced-motion.
  const origMM=window.matchMedia;
  window.matchMedia=q=>({matches:q.includes('prefers-reduced-motion'),media:q,addListener(){},removeListener(){}});
  try{
   startLine39('Three.','Shadowing');
   action('pronRecord');
   nativeEvent('started',{id:'a'.repeat(32),seconds:0});
   nativeEvent('meter',{seconds:1,amp:40,paused:false});
   action('pronDone');
   if(find('.sheet'))action('dismiss');
  }finally{window.matchMedia=origMM;}
  go('coach21');
  click('[data-v="daily"]');
  click('.psFocusPick');
  check(lesson.text==='thin','daily focus opens first word');
  for(let i=0;i<4;i++){
   const tid=(10+i).toString(16).repeat(32);
   recordLine(tid,phoneOutput(lesson.text));
   check(document.querySelectorAll('.psDock').length===1,'one daily review');
   action('pronNext');
  }
  check(page==='coach21','daily completion returns to hub');
  click('[data-v="assessment"]');
  for(let i=0;i<5;i++){
   const tid='8'.repeat(31)+i;
   action('pronRecord');
   nativeEvent('started',{id:tid,seconds:0});
   action('pronStop');
   nativeEvent('stopped',{id:tid,seconds:3,voice:2,pauses:0});
   if(i===0){
    nativeEvent('shadowIpa21',{id:tid,ipa:phoneOutput(lesson.text)});
    check(find('.psGauge')&&find('.pronWord21'),'assessment ZIPA match and words');
   }
   layout('assessment review');
   action('pronAccept');
  }
  check(Boolean(find('.psFocusPick')),'assessment without validated scores offers manual focus');
  go('twisterHub21');
  action('startTwister21');
  check(lesson.text==='Peter Piper picked a peck of pickled peppers','first twister phrase');
  const twId='f'.repeat(31)+'1';
  recordLine(twId,phoneOutput(lesson.text));
  check(calls.some(([m,d])=>m==='shadowZipa'&&d.id===twId),'twister automatic ZIPA');
  check(document.querySelectorAll('.psGauge').length===1&&find('.pronWord21'),'twister single match and words');
  layout('twister ZIPA review');
  action('pronRecord');
  check(lesson.twisterPart21===0&&lesson.twisterIdx21===0,'retry preserves twister');
  const retryId='f'.repeat(31)+'2';
  nativeEvent('started',{id:retryId,seconds:0});
  action('pronStop');
  nativeEvent('stopped',{id:retryId,seconds:3,voice:2,pauses:0});
  nativeEvent('shadowIpa21',{id:retryId,ipa:phoneOutput(lesson.text),truncated:true});
  check(!find('.psGauge')&&!find('.pronWord21'),'partial ZIPA unscored');
  action('pronNext');
  check(lesson.twisterPart21===1&&lesson.text.startsWith('A peck'),'advance twister line');
  go('coach21');
  click('[data-v="assessment"]');
  for(let i=0;i<5;i++){
   const ipa=phoneOutput(lesson.text).replaceAll(String.fromCodePoint(952),'t');
   recordLine('b'.repeat(31)+i,ipa);
   action('pronAccept');
  }
  check(pronPanel?.screen==='strengths'&&find('.psResultCard'),'accepted ZIPA strengths');
  layout('strengths');
  click('.psResultCard [data-a="pronCoach"]');
  check(calls.at(-1)[0]==='speak','result coach playback');
  action('pronNext');
  check(pronPanel?.screen==='focus'&&find('.psResultCard'),'repeated sound focus');
  layout('focus results');
  click('.psExChip');
  check(page==='setup'&&lesson.text.split(' ').length===1,'targeted example drill');
  recordLine('c'.repeat(31)+'1',phoneOutput(lesson.text));
  check(find('.soundStrip21')&&document.querySelectorAll('.psGauge').length===1,'single word sound strip');
  layout('example drill');
  action('pronNext');
  check(pronPanel?.screen==='focus','example returns to results');
  action('pronNext');
  check(page==='coach21'&&!pronPanel,'exit assessment results');
  // Adaptive plan-contract check (strict post-integration, informational pre-integration).
  if(planActive){
   go('coach21');
   const root=find('.pronSession[data-screen]');
   check(Boolean(root),'integrated .pronSession[data-screen] rendered on coach21');
   if(root)layout('integrated pronSession');
  }else{
   pending.push('PronSession/PronView not yet wired into index.html (run with --strict-plan after integration)');
  }
  check(!calls.slice(pronunciationCalls).some(([method])=>['liveStart','googleAudio'].includes(method)),'offline adaptation needs no provider');
  check(!document.body.dataset.problem, document.body.dataset.problem);
 } catch (error) {
  failures.push(error.stack || String(error));
 }
 parent.postMessage({name: `${width}x${height} ${theme}`, failures, pending}, '*');
});
"""

RUNNER = """<!doctype html><meta charset="utf-8"><pre id="result">pending</pre><script>
const cases = CASES, results = [];
let frame;
function next() {
 frame?.remove();
 if (!cases.length) {
  document.getElementById('result').textContent = JSON.stringify(results);
  return;
 }
 const [width, height, mode] = cases.shift();
 frame = document.createElement('iframe');
 frame.width = width;
 frame.height = height;
 frame.src = `index.html#${width},${height},${mode}`;
 document.body.append(frame);
}
window.addEventListener('message', event => {
 if (event.source !== frame?.contentWindow || !event.data?.name) return;
 results.push(event.data);
 next();
});
next();
</script>"""


def chromium():
    configured = os.getenv('CADENCE_BROWSER')
    if configured:
        return configured
    for name in ('chromium', 'google-chrome', 'msedge'):
        path = shutil.which(name)
        if path:
            return path
    for path in (Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe'),
                 Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')):
        if path.is_file():
            return str(path)
    raise SystemExit('Set CADENCE_BROWSER to a Chromium executable.')


def main():
    with tempfile.TemporaryDirectory(prefix='cadence-pron-', ignore_cleanup_errors=True) as temporary:
        out = Path(temporary)
        for source in (ROOT / 'app/src/main/assets').iterdir():
            if source.is_file():
                shutil.copyfile(source, out / source.name)
        shutil.copyfile(ROOT / 'tests/device.js', out / 'device.js')
        index = out / 'index.html'
        html = index.read_text(encoding='utf8')
        # Mirror MainActivity's local WebView asset path filter.
        for name in re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html):
            assert re.fullmatch(r'[a-z0-9_-]+\.(js|css)', name), name
            assert (out/name).is_file(), name
        index.write_text(html.replace('<script src="course.js">', '<script src="device.js"></script>'
                                     '<script src="theme.js"></script><script src="course.js">')
                         .replace('</body>', '<script src="flow.js"></script></body>'), encoding='utf8')
        (out / 'theme.js').write_text("Device.isNight = () => location.hash.endsWith(',dark');", encoding='utf8')
        (out / 'flow.js').write_text(FLOW, encoding='utf8')
        runner = out / 'runner.html'
        runner.write_text(RUNNER.replace('CASES', json.dumps(CASES)), encoding='utf8')
        result = subprocess.run([
            chromium(), '--headless=new', '--disable-breakpad', '--disable-crash-reporter', '--disable-gpu',
            '--disable-background-networking', '--no-first-run', '--hide-scrollbars',
            f'--user-data-dir={out / "profile"}', '--virtual-time-budget=24000', '--dump-dom', runner.as_uri(),
        ], capture_output=True, text=True, encoding='utf8', errors='replace', timeout=60)
        match = re.search(r'<pre id="result">(.*?)</pre>', result.stdout, re.S)
        if result.returncode or not match or match[1] == 'pending':
            raise SystemExit(f'Chromium fixture did not finish. {result.stderr[-600:]}')
        reports = json.loads(unescape(match[1]))
        if len(reports) != len(CASES):
            raise SystemExit(f'Expected {len(CASES)} cases, received {len(reports)}.')
        import sys
        strict = '--strict-plan' in sys.argv or os.getenv('CADENCE_STRICT_PLAN') == '1'
        pending_count = 0
        for report in reports:
            outcomes = ', '.join(report['failures']) or 'PASS'
            note = ''
            if report.get('pending'):
                pending_count += len(report['pending'])
                note = f' [PENDING_INTEGRATION: {"; ".join(report["pending"])}]'
            print(f'{report["name"]}: {outcomes}{note}')
        if pending_count:
            print(f'PENDING_INTEGRATION notes: {pending_count} (mode: {"strict-plan" if strict else "pre-integration"})')
        if any(report['failures'] for report in reports) or (strict and pending_count):
            raise SystemExit(1)


if __name__ == '__main__':
    main()
