'use strict';
// Keep the map local. Stable keys and dated evidence survive model changes.
// Recompute from sessions and submitted papers so removal and reset take effect immediately.
const grammarTransfer=[
 [['Be in the present','Introduce a friend and say where they are from.',2],['A or an','Name three things in your room using a or an.',72],['Present simple','Describe what you and a friend do every morning.',2],['Plurals','Describe one item and then a group of those items.',79]],
 [['Past simple','Describe three things you did last Saturday.',5],['Comparisons','Compare two journeys using shorter, cheaper or faster.',105],['Quantities','Describe the food left in your kitchen using much and many.',87],['Adjective and preposition','Say what two friends are good at and give examples.',131]],
 [['Since and for','Describe where you have lived using both since and for.',12],['If and will','Make two backup plans for an outdoor trip.',38],['Suggest doing','Suggest three ways of getting to a concert.',53],['Cause and result','Explain a change of plan with because and then with so.']],
 [['Past regrets','Describe a missed opportunity using I wish I had.',41],['Phrasal verbs','Explain why a meeting was put off and when it will take place.',140],['Despite','Describe a difficulty you overcame. Start with despite.',113],['Word forms','Use practical, practically and practice in different examples.']],
 [['Inversion','Emphasise a surprising experience using rarely and never at the start of two sentences.'],['Fixed expressions','Turn down two proposals for different reasons using natural conversational expressions.'],['Collocations','Compare two proposals using strong points, clear trade-offs and room to improve.'],['Past conditions','Explore a decision you might have reversed. Begin with Had I known.',40]],
 [['Falling short','Explain how two competing proposals fall short of different expectations.'],['Emphatic inversion','Recast two claims using So persuasive was and So unusual was.'],['Collocation','Explain how you might dispel a rumour, ease tension and resolve a dispute.'],['Exceptions','Draft a verbal agreement and qualify it using unless and provided that.',115]]
];
const readingTransfer=[
 ['The bakery opens at eight. On Sundays it opens at ten. We will meet outside at nine on Sunday.','The bus goes to town at six. The last bus home leaves at eight. I need to be home by nine.'],
 ['The swimming pool is free for children on Friday. Adults pay five pounds. Everyone must bring a towel.','The market normally runs until four. Today the food stalls close early at two, but the book stalls stay open.'],
 ['The town moved the last bus to a later time. More people now stay for evening events, but some workers have to wait an hour after their shift.','Students can now borrow laptops overnight. The waiting list has fallen, though weekend demand still exceeds supply.'],
 ['A trial reduced the working week. Output stayed steady, but the company hired extra staff during the trial. Managers called the shorter week a success.','Fewer people drove to work after cycle lanes opened. That month a major employer also introduced remote working. The council credits the lanes.'],
 ['The review praises the novel for giving every character a voice. Curiously, the only passages it quotes are those of the narrator, whose authority the novel repeatedly undermines.','The grant rewards projects with immediate results. Its designers hope to encourage long-term research, a pursuit whose value often becomes clear only in hindsight.'],
 ['In restoring the square to its original state, the commission removed the benches that generations had installed. Its claim to have preserved a living tradition depends on where one chooses to stop the clock.','A critic credits the memoir with refreshing candour. Yet the author reserves the most devastating disclosures for people whose accounts can no longer trouble the record.']
];
const writingPriorities={content:'Answer every part of the task.',audience:'Match the tone to your reader.',organisation:'Connect each point to the next.',language:'Use natural collocations and check verb forms.'};
const pathTargets={...focusLabels,reading:'Reading for meaning',listening:'Listening for detail',writing:'Writing structure'};
const reviewGaps=[0,1,3,7,21];
function validFocus(key){
 return typeof key==='string'&&(Object.prototype.hasOwnProperty.call(pathTargets,key)||/^usage[0-3]$/.test(key));
}
function focusLabel(key,level){
 return key.startsWith('usage')?grammarTransfer[C.levels.indexOf(level)][+key.slice(-1)][0]:pathTargets[key];
}
function latestPapers(now){
 const latest=new Map();
 for(const r of state.papers){
  if(r.level!==state.level||r.time<=state.journal.since||r.time>now)continue;
  const kind=paperType(r);
  if(!latest.has(kind)||latest.get(kind).time<r.time)latest.set(kind,r);
 }
 return latest;
}
function independentTake(r){
 return !r.parent&&!r.edited&&!r.memoryUsed&&!r.usedHint&&!isFeedback(r);
}
function focusResult(r){
 if(!validFocus(r.focusKey)||!independentTake(r)||r.voice<10)return '';
 if(r.focusKey==='listening'){
  const answers=r.listening?.answers;
  if(!r.listened||answers?.length!==2||!answers.every(x=>typeof x==='boolean'))return '';
  return answers.every(Boolean)?'good':'again';
 }
 return r.grade==='good'||r.grade==='again'?r.grade:'';
}
// One result per calendar day. A new weakness starts a new sequence.
function applyPractice(t,rows,today){
 const dates=new Map();
 let stage=0,latest=null,due=C.dayNo(t.time);
 for(const r of rows){
  if(r.time<=t.time)break;
  const day=C.dayNo(r.time),result=focusResult(r);
  if(result&&!dates.has(day))dates.set(day,result);
 }
 for(const [day,result] of [...dates].reverse()){
  if(result==='good'&&(day<due||stage===reviewGaps.length))continue;
  latest={day,result};
  stage=result==='again'?0:stage+1;
  due=day+(reviewGaps[stage]||1);
 }
 t.stage=stage;
 t.due=due;
 t.last=latest;
 t.priority=Math.min(14,today-t.due)+t.weight+(latest?.result==='again'?3:0);
 return t;
}
function curriculum(p,now=Date.now()){
 const today=C.dayNo(now),level=state.level,n=C.levels.indexOf(level),target=C.pretty(n+1);
 const tracks=new Map(),attempts=new Map(),signals=new Map(),papers=latestPapers(now);
 const add=(key,time,why,weight,extra={})=>{
  if(today-C.dayNo(time)>90&&!(attempts.get(key)||[]).some(r=>r.time>time&&today-C.dayNo(r.time)<=90&&focusResult(r)))return;
  tracks.set(key,{key,label:focusLabel(key,level),time,why,weight,...extra});
 };
 for(const r of p.log){
  if(r.level!==level||r.time<=state.journal.since||r.time>now)continue;
  if(validFocus(r.focusKey)){
   if(!attempts.has(r.focusKey))attempts.set(r.focusKey,[]);
   attempts.get(r.focusKey).push(r);
   continue;
  }
  if(!independentTake(r)||r.mock?.repeat)continue;
  const ai=r.ai?.usable&&['medium','high'].includes(r.ai.confidence)?r.ai:null;
  if(!ai&&!r.audioCheck)continue;
  for(const key of Object.keys(focusLabels)){
   const audio=r.mode==='live'&&['fluency','clarity'].includes(key);
   const value=audio?r.audioCheck?.[key]:ai?.usage?.[key]?.level||ai?.levels?.[key];
   if(!C.levels.includes(value))continue;
   if(!signals.has(key))signals.set(key,new Map());
   const days=signals.get(key),day=C.dayNo(r.time);
   if(days.size>=6||days.has(day))continue;
   const hint=ai?.nextPractice;
   days.set(day,{value,time:r.time,suggested:!!(hint?.skill===key&&hint.quote&&hint.reason)});
  }
 }
 const trends=[];
 for(const [key,days] of signals){
  const recent=[...days.values()];
  if(recent.length===6){
   const middle=group=>C.levels[group.map(x=>C.levels.indexOf(x.value)).sort((a,b)=>a-b)[1]];
   trends.push({key,before:middle(recent.slice(3)),after:middle(recent.slice(0,3)),date:recent[0].time});
  }
  const samples=recent.slice(0,5).filter(x=>today-C.dayNo(x.time)<=90),last=samples[0];
  if(!last)continue;
  const low=samples.filter(x=>C.levels.indexOf(x.value)<C.levels.indexOf(target));
  const hints=samples.filter(x=>x.suggested);
  const repeated=hints.length>=2;
  if(!last.suggested&&(!low.length||!low.includes(last)))continue;
  if(!last.suggested&&low.length<2&&C.levels.indexOf(last.value)>=n)continue;
  const why=last.suggested?'Coach focus on '+hints.length+(repeated?' separate days.':' day.'):
   low.length+' of '+samples.length+' rated days below '+target+'. Latest estimate '+last.value+'.';
  add(key,last.time,why,(repeated?4:0)+Math.min(3,low.length)+(C.levels.indexOf(last.value)<n?2:0),{source:'Speaking',hints:hints.length});
 }
 for(const [kind,r] of papers){
  if(kind==='writing'){
   const [, ,min,max]=writingTask(r),count=wordTotal(r.text);
   if(r.notes||count<min||count>max)add(kind,r.time,r.notes?'The writing coach suggested a revision.':count+' words against a target of '+min+'–'+max+'.',2,{source:'Writing',form:r.form,aspect:r.notes?.priority||'content'});
   continue;
  }
  const mark=paperMark(r);
  if(mark===4)continue;
  const why=paperTitles[kind]+' · '+mark+' of 4 in your latest mock.';
  if(kind==='usage'){
   r.answers.forEach((a,i)=>{if(!correctItem(r,i))add('usage'+i,r.time,why+' Review question '+(i+1)+'.',5-mark,{source:'Use of English'})});
  }else add(kind,r.time,why,5-mark,{source:paperTitles[kind]});
 }
 for(const trend of trends){
  const t=tracks.get(trend.key);
  if(t&&trend.before===trend.after&&C.levels.indexOf(trend.after)<C.levels.indexOf(target)){
   t.pivot=true;t.why+=' Try a different approach after six rated days.';
  }
 }
 const safeLog=(p.log||[]).filter(r=>!r.ai?.usable||Array.isArray(r.ai.corrections));
 const masteredTags=new Set(C.errors({log:safeLog}).filter(e=>e.mastered).map(e=>e.tag));
 const isMasteredUsage=t=>{
  if(!t.key.startsWith('usage')||!masteredTags.size)return false;
  const entry=grammarTransfer[n]?.[Number(t.key.slice(-1))];
  if(!entry||!entry[2])return false;
  const canon=C.skillTag(entry[0]);
  return masteredTags.has(canon)&&t.last?.result!=='again';
 };
 const all=[...tracks.values()].map(t=>applyPractice(t,attempts.get(t.key)||[],today));
 const active=all.filter(t=>t.stage<reviewGaps.length&&!isMasteredUsage(t)).sort((x,y)=>Number(x.due>today)-Number(y.due>today)||(x.due>today?x.due-y.due:y.priority-x.priority)||x.time-y.time||x.key.localeCompare(y.key));
 return {today,level,target,papers,trends,active,retired:all.length-active.length,next:active.find(t=>t.due<=today)};
}

const nextChallenges=[
 ['Describe a person','Name two things the person does. Ask a short question.'],
 ['Link events','Say what changed and what you will do next.'],
 ['Explain a decision','Compare two options. Explain your choice with an example.'],
 ['Defend your view','State one objection and answer it with evidence.'],
 ['Adapt your tone','Explain the same point to a friend and to a sceptical manager.'],
 ['Qualify a claim','Concede a strong objection. Reformulate your position precisely without overstating the evidence.']
];
function courseTask(t,slot,seconds,today=C.dayNo(Date.now())){
 const level=state.level,n=C.levels.indexOf(level),key=t.key;
 const bank=C.bank[n],seed=today+t.stage,topic=bank[seed%bank.length];
 const follow=nextChallenges[Math.min(5,n+Number(t.stage>=2))][1];
 const override={focusKey:key,heading:t.label,prompt:'',text:'',hint:[]};
 const base={slot,seconds,mode:'drill',title:t.label,override,reason:t.why};
 if(key==='listening'){
  const listen=listeningLesson(level,slot,seconds);
  return {...listen,title:t.label,reason:t.why,override:{...listen.override,focusKey:key}};
 }
 if(key.startsWith('usage')){
  const [,task,unit]=grammarTransfer[n][Number(key.slice(-1))];
  override.prompt=task+' '+['Give a new example.','Change the setting and say it again.','Use the same pattern in a question.'][seed%3];
  if(unit)override.unit=unit;
 }else if(key==='reading'){
  override.text=readingTransfer[n][t.stage%2];
  override.prompt=['Say who, where and when.','Explain the usual rule and what is different.','Give the main idea and one detail in your own words.','Separate the evidence from the conclusion. Suggest a different explanation.','Explain the tension in the passage and what the writer implies.','Explain the irony. Offer a plausible alternative reading and defend your choice.'][n];
 }else if(key==='writing'){
  const [,prompt]=writingTask({level,form:t.form});
  override.prompt='Plan a new draft aloud. '+prompt+' '+(writingPriorities[t.aspect]||writingPriorities.content);
 }else{
  const focus={argument:'Develop a reason, then address a counterargument.',register:'Explain this first informally, then to a senior colleague.'};
  override.prompt=topic+' '+(focus[key]||C.advice[key]);
  if(n>=3||t.stage>=2)override.prompt+=' '+follow;
 }
 const method=recentCoach()?.method;
 if(method||t.pivot)override.prompt+=' '+methods6[method||'contrast'];
 return base;
}
function extraReview(path,plan){
 const t=path.next;
 if(!t||plan.some(s=>!s.done&&s.override?.focusKey===t.key))return '';
 return '<small>Optional · 3 minutes beyond today’s lesson</small>'+btn('coursePractice',esc('Review '+t.label),'link','mic',t.key);
}
function reviewStatus(r){
 if(!focusResult(r)||r.level!==state.level||r.time<=state.journal.since)return '';
 const path=curriculum({log:learningState().log}),t=path.active.find(x=>x.key===r.focusKey);
 if(!t||t.time>=r.time)return '<small>Saved with this take. See your current plan in Progress.</small>';
 return dataLine('Next review',focusDate(t.due,path.today));
}
function courseGrade(r){
 if(!validFocus(r.focusKey)||r.focusKey==='listening')return '';
 const label=focusLabel(r.focusKey,r.level);
 if(!independentTake(r)||r.voice<10)return box('<small>Use a fresh recording with at least ten seconds of speech to rate this skill.</small>');
 return box(eyebrow('Self-review · '+label)+'<h2>Could you do this independently?</h2>'+
  '<p>Listen back and check the task. This rating schedules practice only.</p><div class="choices">'+
  btn('gradeTake','Yes, independently','choice '+(r.grade==='good'?'selected':''),'','good')+
  btn('gradeTake','Needs practice','choice '+(r.grade==='again'?'selected':''),'','again')+'</div>'+
  reviewStatus(r));
}
function adaptPlan(plan,p,priority){
 const path=p.route||curriculum(p),t=path.next;
 // Preserve the correction and spaced phrase slots. Deep plans also keep the book.
 const open=plan.length===6?[t?.key==='listening'?4:5]:[...(!p.due.length?[2]:[]),...(!priority.due&&!plan[1].error?[1]:[])];
 const slot=open.find(i=>!plan[i].done);
 const already=p.log.some(r=>r.focusKey&&r.level===state.level&&r.voice>=10&&C.dayNo(r.time)===path.today&&r.slot>=0&&!r.parent);
 if(t&&slot!==undefined&&!already){
  plan[slot]=courseTask(t,slot,plan[slot].seconds,path.today);
 }else if(!t&&!plan[3].done&&!priority.hint&&!['argument','register'].includes(priority.main)&&!p.last&&state.goal==='Everyday'){
  // A new learner gets a sequence of tasks at their level before any scores exist.
  const n=C.levels.indexOf(state.level),bank=C.bank[n];
  const [title,task]=nextChallenges[n];
  plan[3].title=title;
  plan[3].scene=(bank[(p.days||0)%bank.length]+' '+task).slice(0,180);
 }
 const reasons=[
  plan[0].override?.soundKey?'Revisit a sound from a saved voice note.':'Warm up your rhythm and stress.',
  priority.due?'This correction is due for recall.':'Rephrase an idea in a new way.',
  plan[2].override?.unit?'Use this grammar point in your own sentences.':p.due.length?'A saved phrase is due for recall.':'Practise a natural collocation or expression in context.',
  priority.hint?'Your coach identified this focus in a recent answer.':'Apply the lesson in a two-way conversation.',
  'Listen for the main idea and a supporting detail.',
  'Try a different example without hints.'
 ];
 return plan.map((s,i)=>({...s,reason:s.done?'Completed today.':s.reason||reasons[i]}));
}
function focusDate(day,today){
 if(day<=today)return 'Due today';
 if(day===today+1)return 'Tomorrow';
 const d=new Date();d.setDate(d.getDate()+day-today);
 return fmt(d.getTime());
}
function learningRoute(p){
 const path=curriculum(p),{today,active,next,level,target}=path;
 const idx=C.levels.indexOf(level);
 const steps=nextChallenges[Math.min(5,idx+1)];
 const row=t=>'<section class="pattern">'+dataLine(t.label,focusDate(t.due,today))+
  '<p>'+esc(t.why)+'</p><small>'+esc(fmt(t.time)+' · '+(t.key==='listening'?'Listening checks':'Self-review')+' · '+t.stage+'/5 successful days')+'</small>'+
  (t.due<=today?btn('coursePractice','Practise now','link','mic',t.key):'')+'</section>';
 const change=path.trends.length?'<details><summary>Speaking trends</summary><small>Middle estimates from the previous three and latest three rated days at '+level+'. Individual tasks and models can vary.</small>'+
  path.trends.map(t=>dataLine(focusLabels[t.key]+' · '+fmt(t.date),t.before+' → '+t.after)).join('')+'</details>':'';
 const pending=active.filter(t=>t.due<=today).length;
 const mistakes=C.errors({log:p.log});
 const forecast=[];
 for(let i=0;i<7;i++){
  const due=t=>i===0?t.due<=today:t.due===today+i;
  const counts=[active.filter(due).length,mistakes.filter(due).length,p.deck.filter(due).length];
  const summary=counts.map((v,k)=>v?v+' '+['skill','correction','phrase'][k]+(v===1?'':'s'):'').filter(Boolean).join(' · ');
  const date=new Date();date.setDate(date.getDate()+i);
  forecast.push(dataLine(i?date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric'}):'Today',summary||'No reviews due'));
 }
 return fold('learningRoute','Your learning plan',next?next.label+' · '+pending+' due':active.length?'Next review · '+focusDate(active[0].due,today):level+' · '+steps[0],
  eyebrow(level==='C2'?'Maintain C2':'Working towards '+target)+'<h2>'+esc(steps[0])+'</h2><p>'+esc(steps[1])+'</p>'+
  btn('courseStretch','Try this challenge','link','arrow')+
  change+section('Focus skills')+(active.length?active.slice(0,3).map(row).join('')+(active.length>3?'<details><summary>Show '+(active.length-3)+' more</summary>'+active.slice(3).map(row).join('')+'</details>':''):'<p>Complete a mock or get feedback on a fresh speaking task to personalise your practice.</p>')+
  (path.retired?dataLine('Completed review cycles',path.retired):'')+
  '<small>Practice uses the latest mock at this level and recent independent reports. Retakes use the same paper. Five successful reviews on separate days finish a cycle. Reviews return after 1, 3, 7 and 21 days. A miss restarts the cycle tomorrow. Only independent level checks count towards promotion.</small>'+
  section('Next seven days')+forecast.join('')+'<small>Current due dates. New work and ratings can change this schedule.</small>'+
  btn('exams','Open practice exams','link','flag'),'target');
}
function startCourseFocus(key){
 const path=curriculum(profile()),t=path.active.find(x=>x.key===key&&x.due<=path.today);
 if(!t)return toast('This review is no longer due.');
 const step=courseTask(t,-1,180);
 begin(step.mode,{override:step.override,seconds:step.seconds});
}
function courseStretch(){
 const n=C.levels.indexOf(state.level),bank=C.bank[n];
 const [heading,task]=nextChallenges[Math.min(5,n+1)];
 begin('drill',{seconds:180,override:{heading,prompt:bank[C.dayNo(Date.now())%bank.length]+' '+task,text:'',hint:[]}});
}
