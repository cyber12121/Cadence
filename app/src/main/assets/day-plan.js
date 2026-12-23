'use strict';

const DayPlan = (() => {
 const keys = ['review','learn','live','surprise','grammar','listen','retry'];
 const durations = new Map([
  [15,[2,2,4,3,2,0,2]], [30,[5,5,8,4,4,0,4]], [45,[7,7,12,6,6,4,3]], [60,[10,10,15,8,7,5,5]]
 ]);
 const topics = {
  fluency:[0,3,8,11], vocabulary:[2,5,10,4], work:[1,5,7,8],
  exam:[4,6,7,9], balanced:[0,2,3,4,5,6,7,8,9,10,11], pronunciation:[0,2,3,10]
 };
 const liveScenes = {
  Everyday:[
   'A friend wants to change your weekend plans.',
   'A neighbour asks you to help with a small problem.',
   'A shop assistant offers two ways to replace the item you bought.',
   'A visitor asks you to recommend a place in your area.'
  ],
  Work:[
   'A colleague asks for a project update before a team meeting.',
   'A coworker wants to change the way you share tasks.',
   'A customer asks why their delivery is late.',
   'A colleague suggests changing the deadline for a shared task.'
  ],
  Interviews:[
   'An interviewer wants to hear about something you learned recently.',
   'An interviewer asks how you helped a group solve a problem.',
   'An interviewer asks about a time you changed your mind.',
   'An interviewer asks what matters to you when you choose a job.'
  ],
  Study:[
   'A classmate asks how you prepare for a difficult assignment.',
   'A study partner asks you to explain a result that surprised you.',
   'A tutor asks how your group could improve its next project.',
   'A classmate wants to choose between two ways to research a topic.'
  ]
 };
 const speakingTasks = [
  'Answer in short sentences.', 'Give one reason and ask a question.',
  'Give a reason and a specific example.', 'Compare two options and defend a choice.',
  'Explain a trade-off and respond to an objection.', 'Qualify your position after a strong counterargument.'
 ];
 const correctionTasks = {
  'past tense':'Explain what happened last time.',
  'subject-verb agreement':'Compare what one person does with what several people do.',
  articles:'Introduce one object or place, then refer to it again.',
  'present perfect':'Explain what has changed so far.',
  'for and since':'Say when the situation began and how long it has lasted.',
  conditionals:'Explain what you would do if the plan changed.',
  'passive voice':'Explain what happens to an item during the process.',
  'verb patterns':'Say what you plan to do and what you enjoy doing.',
  'prepositions of time':'Say when each part of the plan will happen.',
  'prepositions of place':'Explain where two things are.',
  'reported speech':'Explain what another person said about it.',
  comparatives:'Compare two options.',
  'modal verbs':'Explain what someone can, should or must do.'
 };
 const focusSkills = {fluency:'fluency', vocabulary:'range', work:'coherence'};
 const genericSkills = ['fluency','accuracy','range','coherence'];
 const transferSituations = [
  ['A tourist asks how to reach a nearby market when the main road is closed.','A cashier gives you the wrong item and you need to explain what you asked for.','You arrive late to a community class and need to introduce yourself quickly.'],
  ['Your train is cancelled and you must explain a new route to a travel partner.','A neighbour borrows a tool and returns a different one by mistake.','You need to reschedule a doctor visit over the phone and confirm the new time.'],
  ['A vendor changes the delivery date at the last minute and you need a practical compromise.','A friend recommends an event you cannot attend; decline politely and propose an alternative.','A new colleague misunderstands a team rule; explain how it works with a concrete example.'],
  ['A stakeholder questions your timeline after a sudden scope change; defend your revised plan.','Two teammates disagree on whether to launch early or wait; mediate and justify a recommendation.','A client asks why an unexpected delay happened without blaming individuals; explain clearly.'],
  ['An executive challenges the assumptions behind your proposal; concede one limit while defending the core case.','You must explain a technical trade-off to a non-specialist audience without oversimplifying the risk.','A partner pushes for an immediate commitment before key data arrives; negotiate a conditional agreement.'],
  ['A panel presses you on an apparent contradiction in your earlier argument; reframe it with precision.','You must address a sceptical committee after a high-profile setback while preserving credibility.','Two compelling principles conflict in a policy decision; articulate a nuanced middle ground under pressure.']
 ];
 const list = value => Array.isArray(value) ? value : [];
 const clean = (value, limit) => typeof value === 'string' ? value.trim().replace(/\s+/g,' ').slice(0,limit) : '';

 function missedDays13(p, today) {
  let lastDay = 0;
  for(const r of list(p.log)){
   if(!r||r.flagged||r.mode==='feedback'||r.captionBy==='Typed')continue;
   const d = C.dayNo(r.time);
   if(d<=today && d>lastDay)lastDay = d;
  }
  return lastDay ? Math.max(0, today - lastDay) : 0;
 }

 function adaptDifficulty13(p, config, currentLevel, targetLevel, missed) {
  if(config.difficulty==='hard' || missed>=3)return {effectiveLevel:currentLevel, direction:'consolidate', reason:missed>=3?'Gentle re-entry after missed days.':'Adjusted to build steadier accuracy.'};
  const usable = list(p.log).filter(r=>r&&!r.flagged&&r.ai?.usable&&r.ai.confidence!=='low').slice(0,5);
  const relapses = list(p.forgottenSkills).length + list(p.skillLifecycle).filter(s=>s.stage==='relapse').length;
  if(relapses>=2)return {effectiveLevel:currentLevel, direction:'consolidate', reason:'Consolidating forgotten or relapsed skills before stretching.'};
  let avgFixes = 0, aboveCount = 0;
  if(usable.length>=3){
   avgFixes = usable.reduce((sum,r)=>sum+list(r.ai.corrections).filter(c=>c&&!C.optionalWording(c)).length,0)/usable.length;
   for(const r of usable){
    const lvls = Object.values(r.ai.levels||{}).map(l=>C.levels.indexOf(l)).filter(i=>i>=0);
    if(lvls.length && lvls.reduce((a,b)=>a+b,0)/lvls.length >= currentLevel)aboveCount++;
   }
   if(avgFixes>=4)return {effectiveLevel:Math.max(0,currentLevel-1), direction:'ease', reason:'Easing complexity after high correction load.'};
   if((avgFixes<=1.5 && aboveCount>=3) || config.difficulty==='easy'){
    const next = Math.min(5, Math.max(currentLevel, Math.min(currentLevel+1, Math.max(targetLevel, currentLevel+1))));
    const levelUpReady = usable.length>=4 && avgFixes<=1.2 && aboveCount>=4 && currentLevel<5;
    return {effectiveLevel:next, direction:next>currentLevel?'stretch':'maintain', reason:'Recent independent speaking supports a step up.', ...(levelUpReady?{levelUpReady:true,suggestedLevel:C.levels[currentLevel+1]}:{})};
   }
  } else {
   const offlineEvents = list(p.learning31Events || (typeof state!=='undefined' ? state.journal?.learning31?.events : null)).filter(e=>e&&e.correct!==null).slice(-10);
   if(offlineEvents.length>=4){
    const indep = offlineEvents.filter(e=>e.correct && !e.hinted).length;
    const rate = indep / offlineEvents.length;
    if(rate < 0.5)return {effectiveLevel:Math.max(0,currentLevel-1), direction:'ease', reason:'Easing complexity based on recent offline practice.'};
    if(offlineEvents.length>=6 && rate >= 0.85){
     const next = Math.min(5, currentLevel+1);
     return {effectiveLevel:next, direction:next>currentLevel?'stretch':'maintain', reason:'Strong recent offline practice supports a step up.'};
    }
   }
  }
  const stretch = Math.max(currentLevel, Math.min(currentLevel+1, targetLevel));
  return {effectiveLevel:stretch, direction:stretch>currentLevel?'stretch':'maintain', reason:'Balanced progression toward target level.'};
 }

 function detectPlateau13(p, today, currentLevel, targetLevel) {
  const stalled = list(p.skillLifecycle).find(s=>!s.userKnown && (s.count||0)>=4 && (s.evidence?.spanDays||0)>=14 && !['independent','retained','mastered'].includes(s.band||s.stage));
  if(stalled)return {detected:true, skill:stalled.tag, adjustment:'contrast_and_transfer', note:'Repeated pattern across '+stalled.count+' sessions without independent transfer. Switching to a contrasting real-world scenario.'};
  const rated = list(p.log).filter(r=>r&&!r.flagged&&!r.usedHint&&!r.parent&&r.ai?.usable&&r.ai.confidence!=='low'&&today-C.dayNo(r.time)<=35);
  const byDay = new Map();
  for(const r of rated){
   const d = C.dayNo(r.time);
   if(byDay.has(d))continue;
   const lvls = Object.values(r.ai.levels||{}).map(l=>C.levels.indexOf(l)).filter(i=>i>=0).sort((a,b)=>a-b);
   if(lvls.length)byDay.set(d, lvls[Math.floor((lvls.length-1)/2)]);
   if(byDay.size>=6)break;
  }
  if(byDay.size>=6){
   const vals = [...byDay.values()];
   const med = arr => [...arr].sort((a,b)=>a-b)[Math.floor((arr.length-1)/2)];
   const recentMed = med(vals.slice(0,3)), priorMed = med(vals.slice(3,6));
   if(recentMed<=priorMed && recentMed<targetLevel){
    return {detected:true, skill:C.levels[currentLevel]+' progression', adjustment:'unfamiliar_transfer', note:'Six recent rated days stayed at '+C.levels[recentMed]+'. Introducing an unfamiliar transfer challenge to break the plateau.'};
   }
  }
  return {detected:false};
 }

 function transferSituation13(levelIdx, today, recent) {
  const pool = transferSituations[Math.max(0, Math.min(5, levelIdx))] || transferSituations[2];
  const seed = (today + Math.floor(today / 7) * 3) % pool.length;
  return chooseText(seed, pool, recent);
 }

 function selectFixes(p, today, now, limit) {
  const dismissed = new Set(list(p.dismissedTags).concat(list(p.mastered)).map(C.skillTag));
  const forgotten = new Set(list(p.forgottenSkills).map(x=>C.skillTag(x.tag)));
  const counts = new Map(list(p.recurring).map(([tag,row]) => [C.skillTag(tag),row.count]));
  for(const row of list(p.skillLifecycle)){
   const tag = C.skillTag(row.tag);
   counts.set(tag, Math.max(counts.get(tag) || 0, row.count || 0));
  }
  const errors = list(p.errors);
  const governed = new Set(errors.map(fix => C.skillTag(fix.tag || fix.better)));
  const snapshots = list(p.dueBrain).filter(row => row.fromSnapshot && !governed.has(C.skillTag(row.tag)))
   .map(row => ({...row.c, tag:row.tag, due:row.due, count:row.count}));
  const ranked = C.dueCorrections(errors.concat(snapshots),today).filter(fix => {
   const tag = C.skillTag(fix.tag || fix.better);
   return !dismissed.has(tag) && !(fix.lastSeen > now) && !C.optionalWording(fix) &&
    !/\b(pronunciation|phoneme|phonetics|accent|intonation|syllable stress|word stress)\b/i.test(tag);
  });
  const count = fix => Math.max(counts.get(C.skillTag(fix.tag || fix.better)) || 0, fix.count || 0);
  const isForgotten = fix => forgotten.has(C.skillTag(fix.tag || fix.better)) || !!fix.forgotten;
  ranked.sort((a,b) => Number(isForgotten(b))-Number(isForgotten(a)) || count(b)-count(a) || (b.failCount||0)-(a.failCount||0) || a.due-b.due || (b.lastSeen||0)-(a.lastSeen||0));
  const seen = new Set();
  const fixes = [];
  for(const row of ranked){
   const fix = {said:clean(row.said,180), better:clean(row.better,220), tag:clean(row.tag,80)||'Grammar fix', why:clean(row.why,240), forgotten:isForgotten(row)};
   const said = C.cleanPhrase(fix.said), better = C.cleanPhrase(fix.better);
   const key = JSON.stringify([said,better]);
   if(!said || !better || said===better || seen.has(key))continue;
   seen.add(key);
   fixes.push(fix);
   if(fixes.length===limit)break;
  }
  return fixes;
 }

 function selectPhrases(p, today, limit) {
  const ranked = list(p.due).concat(list(p.personalWords22)).filter(row => Number.isFinite(row.due) && row.due<=today)
   .sort((a,b) => a.due-b.due || (b.lapses||0)-(a.lapses||0));
  const seen = new Set();
  const phrases = [];
  for(const row of ranked){
   const phrase = clean(row.phrase,100), key = C.normalizePhrase(phrase);
   if(!key || seen.has(key))continue;
   seen.add(key);
   phrases.push(phrase);
   if(phrases.length===limit)break;
  }
  return phrases;
 }

 function selectRetry(p, date, now, focus, goal, fixes) {
  const skills = focusSkills[focus] ? [focusSkills[focus]] : genericSkills;
  const eligible = list(p.log).filter(row => typeof row.id==='string' && row.id && clean(row.prompt,1500) &&
   row.time>0 && row.time<=now && !row.flagged && !row.incomplete && !row.edited && !row.usedHint && !row.video21 && !row.localClip &&
   row.voice>=8 && !row.memoryUsed && Object.hasOwn(C.modes,row.mode) && ['topic','conversation','debate'].includes(row.mode)&&!row.parent&&!row.own&&!row.esl23&&!row.check&&!row.mock);
  const repeated = new Set(list(p.log).filter(row => row && !row.flagged && !row.incomplete && !row.edited && !row.usedHint && !row.memoryUsed && row.voice>=8 && row.parent).map(row => row.parent));
  const candidates = eligible.filter(row => !repeated.has(row.id)).map(row => {
   const levels = row.ai?.usable && row.ai.confidence!=='low' ? row.ai.levels : null;
   const corrections=list(row.ai?.corrections).filter(c=>c&&!C.optionalWording(c));
   const due=fixes.some(f=>corrections.some(c=>C.skillTag(c.tag||c.better)===C.skillTag(f.tag)));
   const selected = skills.map(skill => C.levels.indexOf(levels?.[skill])).filter(n => n>=0);
   return {row, due, aligned:!!goal&&row.goal===goal, count:corrections.length, today:C.dateKey(row.time)===date,
    level:selected.length ? selected.reduce((sum,n) => sum+n,0)/selected.length : Infinity};
  });
  candidates.sort((a,b) => Number(b.today)-Number(a.today) || Number(b.due)-Number(a.due) || Number(b.aligned)-Number(a.aligned) || a.level-b.level || b.count-a.count || b.row.time-a.row.time);
  return candidates[0]?.row.id || '';
 }

 function chooseText(index, choices, recent) {
  const ordered = choices.slice(index).concat(choices.slice(0,index));
  return ordered.find(value => !recent.has(C.cleanPhrase(value))) || ordered[0];
 }

 function build(p = {}, config = {}, previous, now = Date.now()) {
  const date = C.dateKey(now), today = C.dayNo(now);
  const minutes = durations.has(config.minutes) ? config.minutes : 15;
  const focus = Object.hasOwn(topics,config.focus) ? config.focus : 'balanced';
  const level = C.levels.includes(config.level) ? config.level : 'B1';
  const target = C.levels.includes(config.target) ? config.target : level;
  const currentLevel = C.levels.indexOf(level);
  const targetLevel = C.levels.indexOf(target);
  const missed = missedDays13(p, today);
  const reentry = missed >= 3 ? {missedDays:missed, gentle:true, message:'Welcome back after '+missed+' days. Today starts light with one review and a short speaking warm-up.'} : null;
  const adaptation = adaptDifficulty13(p, config, currentLevel, targetLevel, missed);
  const stretchLevel = adaptation.effectiveLevel;
  const plateau = detectPlateau13(p, today, currentLevel, targetLevel);
  const amount = [15,30,45,60].indexOf(minutes);
  const fixLimit = reentry ? 1 : 2;
  const phraseLimit = reentry ? 1 : Math.min(3,amount+(focus==='vocabulary'?2:1));
  const fixes = selectFixes(p,today,now,fixLimit);
  const phrases = selectPhrases(p,today,phraseLimit);
  const retryId = selectRetry(p,date,now,focus,config.goal,fixes);

  const recent = new Set(list(p.recentTopics).map(row => C.cleanPhrase(row.topic)));
  const work = config.goal==='Interviews' ? 'Interviews' : 'Work';
  const goal = focus==='work' ? work : focus==='exam' ? 'Study' :
   Object.hasOwn(liveScenes,config.goal) ? config.goal : 'Everyday';
  const theme = focus==='balanced' && goal!=='Everyday' ? topics[goal==='Study'?'exam':'work'] : topics[focus];
  const prompts = theme.map(i => C.bank[stretchLevel][i]);
  const topicSeed = (today + Math.floor(today / 7) * 3) % prompts.length;
  const transferSituation = transferSituation13(stretchLevel, today, recent);
  const useTransfer = plateau.detected || today % 3 === 0 || list(p.skillLifecycle).some(s=>s.band==='independent');
  const baseChallenge = chooseText(topicSeed,prompts,recent);
  const challenge = plateau.detected ? transferSituation+' Contrast two viewpoints and justify your choice.' : (useTransfer && !recent.has(C.cleanPhrase(transferSituation)) ? transferSituation : baseChallenge);
  const sceneOpeners = liveScenes[goal];
  const repairTask = Object.prototype.hasOwnProperty.call(correctionTasks,fixes[0]?.tag) ? correctionTasks[fixes[0].tag] : '';
  const sceneTask = repairTask || speakingTasks[stretchLevel];
  const scenes = sceneOpeners.map(opening => opening+' '+sceneTask);
  const scene = chooseText((today + Math.floor(today / 7)) % scenes.length,scenes,recent);
  const vocabulary = focus==='vocabulary' && phrases.length>0;
  const reason = reentry ? reentry.message : plateau.detected ? plateau.note : vocabulary ? 'Recall a due phrase and use it in a new conversation.' : fixes.length ?
   (fixes[0].forgotten ? 'Refreshing a forgotten skill: '+fixes[0].tag+'. Try it in a new situation.' : 'Your review is due for '+fixes.map(f=>f.tag).join(' and ')+'. Try these patterns in a new situation.') : phrases.length ?
   'Recall a due phrase, then give yourself a fresh chance to use it.' :
   'Start with a short warm-up, then speak on a new topic.';

  const titles = ['Review','Learn new language','Guided conversation','Surprise Me',
   focus==='pronunciation'?'Pronunciation practice':'Grammar practice',
   focus==='pronunciation'?'Listen and repeat':'Listen and retell',retryId?'Retry an answer':'Speak again'];
  const details = [
   vocabulary ? 'Recall an expression before using it in a sentence.' : fixes.length ? 'Retrieve your corrections before looking at the answers.' :
    phrases.length ? 'Recall a due phrase and make a sentence with it.' : 'Warm up with two short answers.',
   'Try one expression at a time, then use it in your own example.', scene, 'Speak without preparation, then review your answer.',
   focus==='pronunciation' ? 'Listen to a short model and repeat it aloud.' :
    fixes.length ? 'Use a correction in a new sentence.' : 'Build a sentence and check the pattern.',
   focus==='pronunciation'?'Listen to the story, then echo it aloud for pronunciation practice.':
    'Listen for the main idea and retell it in your own words.',
   retryId ? 'Answer again from memory. Improve one point without looking at your notes.' : 'Give a second take of the speaking challenge.'
  ];
  const settled = new Map((previous?.date===date ? list(previous.steps) : [])
   .filter(step => step.status==='done' || step.status==='skipped').map(step => [step.key,step]));
  const steps = keys.flatMap((key,i) => {
   const old = settled.get(key);
   if(old)return [{...old}];
   const time = durations.get(minutes)[i];
   return time ? [{key,title:titles[i],detail:details[i],minutes:time,status:'pending'}] : [];
  });
  const ledger = p.ledger || (typeof state !== 'undefined' ? state.journal?.ledger : null);
  const ledgerSummary = ledger && typeof DayLanguage !== 'undefined' && DayLanguage.summarizeLedger ? DayLanguage.summarizeLedger(ledger, now) : null;
  const ledgerReason = !reentry && !plateau.detected && !vocabulary && !fixes.length && ledgerSummary?.forgottenIds?.length ?
   'Re-activating forgotten material from your learning ledger.' :
   !reentry && !plateau.detected && !vocabulary && !fixes.length && ledgerSummary?.recurringMistakes?.length ?
    'Revisiting recurring pattern from your learning ledger: '+ledgerSummary.recurringMistakes[0].tag+'.' : '';
  return {date,minutes,focus,level,effectiveLevel:C.levels[stretchLevel],target,steps,fixes,phrases,retryId,reason:ledgerReason||reason,challenge,scene,transferSituation,reentry,adaptation,plateau,ledgerSummary};
 }

 function focusDay(plan,lesson,now = Date.now()){
  const {theme,pack,fixes,recall}=lesson;
  const times={15:[3,6,3,3],30:[6,12,7,5],45:[9,18,10,8],60:[12,24,14,10]}[plan.minutes];
  const story=new Date(now).getDay()===6;
  const fresh=pack.every(x=>x.stage==='new');
  const aim=recall?'Recall one idea at a time without looking at the answer.':
   fresh?'3 new words · 3 new expressions':'3 words · 3 expressions';
  const steps=[
   [recall?'review':'learn',recall?'Recall from memory':'Learn and practise',aim],
   ['live','Guided conversation','Use the same skill as you respond to follow-up questions.'],
   ['surprise','Speak independently','Try a new situation without hints.'],
   ['retry','Review and retry','Pick one thing to improve, then answer again from memory.']
  ].map(([key,title,detail],i)=>({key,title,detail,minutes:times[i],status:'pending'}));
  const situation=plan.scene.split('. ')[0]+'.';
  const scene=story?'Tell a friend about a time your plans changed unexpectedly.':
   situation+(theme==='Connecting ideas'?' Explain two sides of the situation.':' Give a reason and a specific example.');
  const reason=plan.reentry?plan.reentry.message:plan.plateau?.detected?plan.plateau.note:
   fixes.length?(fixes[0].forgotten?'Refreshing a forgotten skill: '+fixes[0].tag+'.':'This pattern is due for another attempt.'):
   recall?'Recall strengthens earlier practice.':'Use the same skill with support, then try it on your own.';
  return {...plan,theme,pack,fixes,steps,scene,phrases:[],singleFocus:true,retryId:'',
   challenge:story?aim+' '+plan.challenge:plan.challenge+' Use the skill you just practised without looking at your notes.',
   reason};
 }

 function weeklyPlan(p = {}, config = {}, now = Date.now()) {
  const pillars = ['revision','vocabulary','grammar','speaking','vocabulary','revision','speaking'];
  const days = [];
  const usedTopics = new Set(list(p.recentTopics).map(r => C.cleanPhrase(r.topic)));
  for(let i = 0; i < 7; i++){
   const local=new Date(now);
   local.setDate(local.getDate()+i);
   const ts=local.getTime();
   const dayOfWeek = new Date(ts).getDay();
   const pillar = pillars[dayOfWeek];
   const syntheticProfile = {...p, recentTopics:[...usedTopics].map(topic => ({topic}))};
   const seed=build(syntheticProfile,config,null,ts);
   const lesson=typeof DayLanguage!=='undefined'&&config.focus!=='pronunciation'?
    DayLanguage.focused(config,p.language||{},i===0?p.todayIds||[]:[],seed.fixes,ts,p.ledger):null;
   const dayPlan=lesson?focusDay(seed,lesson,ts):seed;
   usedTopics.add(C.cleanPhrase(dayPlan.challenge));
   usedTopics.add(C.cleanPhrase(dayPlan.scene));
   days.push({
    date:dayPlan.date,theme:dayPlan.theme||pillar,
    weekday:dayOfWeek,
    pillar,
    minutes:dayPlan.minutes,
    effectiveLevel:dayPlan.effectiveLevel,
    topFix:dayPlan.fixes[0]?.tag||'',
    forgottenBoost:!!dayPlan.fixes[0]?.forgotten,
    challenge:dayPlan.challenge,
    scene:dayPlan.scene,
    reentry:i===0?dayPlan.reentry:null,
    plateau:dayPlan.plateau
   });
  }
  const balance = {speaking:0, grammar:0, vocabulary:0, revision:0};
  for(const d of days)balance[d.pillar]++;
  return {startDate:days[0].date, endDate:days[6].date, level:config.level||'B1', target:config.target||config.level||'B1', minutes:days[0].minutes, balance, days};
 }
 return {build,focusDay,weeklyPlan,selectFixes,missedDays13,adaptDifficulty13,detectPlateau13,transferSituation13};
})();
