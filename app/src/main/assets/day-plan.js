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
 const list = value => Array.isArray(value) ? value : [];
 const clean = (value, limit) => typeof value === 'string' ? value.trim().replace(/\s+/g,' ').slice(0,limit) : '';

 function selectFixes(p, today, now, limit) {
  const dismissed = new Set(list(p.dismissedTags).concat(list(p.mastered)).map(C.skillTag));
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
  ranked.sort((a,b) => count(b)-count(a) || (b.failCount||0)-(a.failCount||0) || a.due-b.due || (b.lastSeen||0)-(a.lastSeen||0));
  const seen = new Set();
  const fixes = [];
  for(const row of ranked){
   const fix = {said:clean(row.said,180), better:clean(row.better,220), tag:clean(row.tag,80)||'Grammar fix', why:clean(row.why,240)};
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
  const stretchLevel = config.difficulty==='hard'?currentLevel:Math.max(currentLevel,Math.min(currentLevel+1,C.levels.indexOf(target)));
  const amount = [15,30,45,60].indexOf(minutes);
  const fixes = selectFixes(p,today,now,2);
  const phrases = selectPhrases(p,today,Math.min(3,amount+(focus==='vocabulary'?2:1)));
  const retryId = selectRetry(p,date,now,focus,config.goal,fixes);

  const recent = new Set(list(p.recentTopics).map(row => C.cleanPhrase(row.topic)));
  const work = config.goal==='Interviews' ? 'Interviews' : 'Work';
  const goal = focus==='work' ? work : focus==='exam' ? 'Study' :
   Object.hasOwn(liveScenes,config.goal) ? config.goal : 'Everyday';
  const theme = focus==='balanced' && goal!=='Everyday' ? topics[goal==='Study'?'exam':'work'] : topics[focus];
  const prompts = theme.map(i => C.bank[stretchLevel][i]);
  const challenge = chooseText(today % prompts.length,prompts,recent);
  const sceneOpeners = liveScenes[goal];
  const repairTask = Object.prototype.hasOwnProperty.call(correctionTasks,fixes[0]?.tag) ? correctionTasks[fixes[0].tag] : '';
  const sceneTask = repairTask || speakingTasks[stretchLevel];
  const scenes = sceneOpeners.map(opening => opening+' '+sceneTask);
  const scene = chooseText(today % scenes.length,scenes,recent);
  const vocabulary = focus==='vocabulary' && phrases.length>0;
  const reason = vocabulary ? 'Recall a due phrase and use it in a new conversation.' : fixes.length ?
   'Your review is due for '+fixes.map(f=>f.tag).join(' and ')+'. Try these patterns in a new situation.' : phrases.length ?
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
  return {date,minutes,focus,target,steps,fixes,phrases,retryId,reason,challenge,scene};
 }

 return {build};
})();
