'use strict';
// All practice evidence stays on its own session. Deletion, profile reset and
// restore therefore use the same source of truth as the session history.
// Reports use the same four time slots as Today, even when the learner starts midway.
function reportSteps(r){
 const a=r.ai,fix=a.corrections.find(c=>!C.optionalWording(c)),note=C.notes(r).find(n=>n.practice||n.target);
 const phrase=a.phrases[0],warm=note?.practice||note?.target||fix?.better||a.examples?.[0]||phrase||a.b1;
 const task=a.drill||'Give a fresh example. '+a.focus;
 const scene=a.conversation||'Describe a recent challenge to a friend. Ask for advice, discuss two options and agree on a next step.';
 return [
  {mode:'shadow',seconds:120,title:note?.target||'Listen and repeat',detail:warm||'Copy the pauses and rhythm in a short example.',
   override:warm?{text:warm,soundKey:note?.target||note?.practice||'',heading:'Sound warm-up'}:null},
  fix?{mode:'review',seconds:180,title:fix.tag,detail:fix.better,error:fix}:
   {mode:'upgrade',seconds:180,title:'Rephrase an idea',detail:a.original||a.focus,
    override:{text:a.original||a.b1||'',prompt:'Express one idea in two ways. '+a.focus}},
  {mode:phrase?'vocab':'drill',seconds:240,title:phrase?'Use a new expression':'Speaking drill',detail:phrase?'Use “'+phrase+'”. '+task:task,
   override:{text:a.phrases.slice(0,3).join(' • '),prompt:task+(phrase?' Use one of the expressions.':'')+' Repeat it with a different example.',heading:'Apply your focus'}},
  {mode:'conversation',seconds:360,title:'Conversation',detail:scene,scene}
 ];
}
function dailyPlan(p=profile()){
 const plan=C.schedule(learningState(),Date.now(),p.due[0]?.phrase);
 const report=p.log.find(r=>r.ai?.usable);
 if(report){
  const steps=reportSteps(report);
  for(let i=0;i<steps.length;i++){
   if(plan[i].done||i===1&&plan[i].error)continue;
   if(i===1&&steps[i].error&&(p.errors||C.errors({log:p.log})).some(e=>e.mastered&&e.tag===C.skillTag(steps[i].error.tag)))continue;
   if(i===2&&p.due.length){
    steps[i].mode='vocab';
    steps[i].override.text=p.due[0].phrase;
    steps[i].override.prompt=(report.ai.drill||'Describe a recent experience.')+' Use this expression, then use it again in a different situation.';
    steps[i].title='Recall a phrase';
   }
   plan[i]={...steps[i],done:false};
  }
 }
 if(!plan[0].done){
  const tracks=soundHistory(p.log);
  const target=tracks.find(t=>t.takes[0]?.grade==='again')||tracks.find(t=>!t.takes.length)||tracks[0];
  if(target){
   plan[0].override={text:target.notes[0].note.practice||target.label,soundKey:target.label,heading:'Your pronunciation practice',prompt:soundTip8(target)};
   plan[0].title=target.label.length<=42?target.label:'Sound warm-up';
  }
 }
 const daily=journalPlan20(daily10(routine8(personalPlan(plan,p),p),p),p);
 if(typeof Learning31!=='undefined')Learning31.adapt(daily,p);
 return daily.map((s,i)=>{
  if(s.done)return s;
  const prior=p.log.find(r=>r.slot===i&&r.level===state.level&&C.dateKey(r.time)===C.dateKey(Date.now()));
  if(!prior)return s;
  const status=C.participation(prior);
  return {...s,partial:status.why,reviewId:status.review?prior.id:''};
 });
}
function startStep(index,steps=dailyPlan()){
 const step=steps[index];
 if(!step)return;
 if(step.done||step.reviewId)return openSession(step.id||step.reviewId);
 const opts={slot:index,seconds:step.seconds,error:step.error,scene:step.scene};
 if(step.override&&Object.keys(step.override).length)opts.override=step.override;
 begin(step.mode,opts);
}
function lessonOrder(plan){
 return plan.length===7?[0,1,2,6,3,4,5]:plan.map((s,i)=>i);
}
function nextStep(r){
 if(!(Number.isInteger(r.slot)&&r.slot>=0&&r.slot<(state.prefs.minutes>=45?7:state.prefs.minutes===30?6:4))||C.dateKey(r.time)!==C.dateKey(Date.now()))return '';
 const plan=dailyPlan(),i=lessonOrder(plan).find(n=>!plan[n].done)??-1;
 if(i===-1)return box('<b>All steps complete</b><p>Come back tomorrow for a new lesson.</p>','dailyWin');
 if(plan[r.slot].reviewId===r.id)return '<small>'+esc(plan[r.slot].partial)+'</small>';
 const label=plan[r.slot].done?'Continue lesson':'Retry this step';
 const next=plan[r.slot].done?i:r.slot;
 return box(eyebrow('Today · '+plan.filter(x=>x.done).length+' of '+plan.length+' complete')+
  '<p>'+esc(plan[next].title)+' · '+short(plan[next].seconds)+'</p>'+(next===r.slot?'<small>'+esc(C.participation(r).why)+'</small>':'')+btn('slot',label,'btn alt','arrow',next));
}
function masteryCard(){
 const all=C.errors(learningState()),mastered=all.filter(e=>e.mastered);
 const rows=all.map((e,i)=>({e,i})).sort((a,b)=>Number(a.e.mastered)-Number(b.e.mastered));
 const entries=rows.map(({e,i})=>line(e.tag,e.better,'refresh','notebook',i,pil(e.mastered?'Mastered':e.wins+' / 3')));
 return fold('mastery','Mistake mastery',mastered.length+' of '+all.length+' mastered',
  (entries.length?'<small>Recall checks are spaced 1, 3, 7 and 14 days apart. Three independent practice days count as self-rated mastery. A new mistake restarts the cycle.</small>'+
   list(entries.slice(0,5).join(''))+(entries.length>5?'<details><summary>More corrections</summary>'+list(entries.slice(5).join(''))+'</details>':''):
   box('Save a language report to start practising your corrections.')),'refresh');
}
const soundId=s=>normalPhrase(s).replace(/[.,!?;:\u201c\u201d"]+$/g,'');
function soundHistory(log=learningState().log){
 const byWord=new Map();
 function track(label){
  const key=soundId(label);
  if(!byWord.has(key))byWord.set(key,{label,notes:[],takes:[]});
  return byWord.get(key);
 }
 for(const r of log){
  for(const note of C.notes(r)){
   const label=note.target||note.practice;
   if(label)track(label).notes.push({time:r.time,mode:r.mode,note});
  }
  if(r.mode==='shadow'&&r.soundKey)track(r.soundKey).takes.push(r);
 }
 return [...byWord.values()].filter(t=>t.notes.length);
}
let soundLimit=4;
function soundCard(){
 const sounds=soundHistory();
 const body=sounds.slice(0,soundLimit).map((t,i)=>{
  const last=t.notes[0],previous=t.notes[1],attempt=t.takes.find(x=>x.grade);
  const note=(r,title)=>'<small>'+title+' · '+fmt(r.time)+'</small><p>'+esc(r.note.observation)+'</p>';
  const graded=t.takes.filter(x=>x.grade);
  return '<details class="soundRecord"><summary>'+esc(t.label)+'</summary>'+
    note(last,voiceSource(last))+(previous?note(previous,'Earlier · '+voiceSource(previous)):'')+
    (last.note.practice?'<div class="quote">'+esc(last.note.practice)+'</div>':'')+
    dataLine('Practice recordings',t.takes.length)+
    (attempt?'<small>Recent self-ratings, oldest first</small><p>'+graded.slice(0,4).reverse().map(x=>fmt(x.time)+' · '+(x.grade==='good'?'Clear':'Retry')).join('<br>')+'</p>':'')+
    '<div class="tools">'+btn('soundExample','Listen','soft','sound',i)+btn('soundPractice','Practise','soft','mic',i)+'</div>'+
    (t.label.length<=90?btn('wordCall','Check in Gemini Live','link','chat',i):'')+'</details>';
 }).join('');
 return fold('tracker','Pronunciation tracker',sounds.length+(sounds.length===1?' target':' targets'),
  (body?'<small>Open a word or phrase to compare voice notes and rate your own recordings.</small>'+body+
   (sounds.length>soundLimit?btn('moreSounds','Show more targets','link'):''):
   box('Saved voice targets appear here for listening and practice.')),'sound');
}
function soundAction(index,play){
 const track=soundHistory()[index];if(!track)return;
 const text=track.notes[0].note.practice||track.label;
 if(play)return send('speak',{text});
 begin('shadow',{override:{text,soundKey:track.label,heading:'Pronunciation practice',
  prompt:soundTip8(track),seconds:120}});
}
function attemptGrade(r){
 if(guidedFix22(r))return '';
 if(r.focusKey)return courseGrade(r);
 if(!(r.mode==='review'&&r.repair||r.mode==='shadow'&&r.soundKey))return '';
 const sound=r.mode==='shadow';
 if(r.voice<5)return box('Record at least five seconds of speech before rating your attempt.');
 const good=sound?'It sounded clear':'I used it independently';
 const question=sound?'Was the target clear?':'Did you use '+esc(r.repair)+' correctly without looking?';
 const evidence=sound?soundHistory().find(t=>soundId(t.label)===soundId(r.soundKey)):null;
 const earlier=evidence?.takes.find(t=>t.time<r.time&&canPlay(t));
 const note=evidence?.notes.find(t=>t.time<=r.time);
 const disabled=!sound&&(r.usedHint||r.parent);
 const skill=r.grade&&!sound&&!disabled&&C.errors(learningState()).find(e=>e.tag===C.skillTag(r.repair));
 const gap=skill?skill.due-C.dayNo(Date.now()):0;
 const recall=skill?(gap<=0?'Review due now.':gap===1?'Next review tomorrow.':'Next review in '+gap+' days.'):'';

 return box(eyebrow('Self-review')+'<h2>'+question+'</h2>'+
   (note?'<p>'+esc(note.note.observation)+'</p>':'')+
   (earlier?playBtn(earlier,'Compare earlier take'):'')+
   (disabled?'<p>Try again without hints to count an independent attempt.</p>':'')+
   '<div class="choices">'+(disabled?'':btn('gradeTake',good,'choice '+(r.grade==='good'?'selected':''),'','good'))+
   btn('gradeTake','Needs practice','choice '+(r.grade==='again'?'selected':''),'','again')+'</div>'+
   (r.grade?'<small role="status">Self-rating saved with this recording. '+recall+'</small>':''));
}
function lessonCue(r){
 if(!(r.slot>=0)||!C.participation(r).done||C.dateKey(r.time)!==C.dateKey(Date.now()))return false;
 const plan=dailyPlan();
 if(plan[r.slot]?.id!==r.id||!plan[r.slot].done)return false;
 const all=plan.every(s=>s.done);
 feel(all?'done':'step');
 toast(all?'Today’s lesson complete!':'Step complete · '+plan.filter(s=>s.done).length+' of '+plan.length,all?'lessonWin':'stepWin');
 return true;
}
function setGrade(key,value,correct=false){
 if(!item||!state.log.includes(item))return;
 const before=item[key],wasDone=C.participation(item).done;
 item[key]=value;
 if(!persist()){item[key]=before;return}
 if((wasDone||!lessonCue(item))&&correct)feel('correct');
 render(false);
}
const monthCode=time=>{const d=new Date(time);return d.getFullYear()*12+d.getMonth()};
const monthName=time=>new Date(time).toLocaleDateString('en-GB',{month:'short',year:'numeric'});
const monthlyCriteria=['I told the story in order','I explained a reason','I responded and asked a question'];
function qualifies(r){
 return r.mode==='monthly'&&r.responded&&r.responseAt>=8&&r.seconds-r.responseAt>=8&&r.voice>=20&&!r.usedHint;
}
function monthlySamples(){
 const seen=new Set(),samples=[];
 for(const r of learningState().log){
  const code=monthCode(r.time);
  if(!qualifies(r)||seen.has(code))continue;
  seen.add(code);samples.push(r);
 }
 return samples;
}
function monthlyCard(){
 const samples=monthlySamples(),now=Date.now(),last=samples[0],done=last&&monthCode(last.time)===monthCode(now);
 const summary=done?'Completed this month':last?'Last completed in '+monthName(last.time):'Set your starting point';
 return fold('monthly','Monthly assessment',summary+' · 2 min',
  '<h2>Tell the same story</h2><p>Repeat one task each month. Compare your speaking time, pauses and self-ratings on this phone.</p>'+
  (done?btn('history','See this month’s result','btn alt','chart',last.id):'')+
  btn('mode',done?'Take it again':'Start assessment',done?'link':'btn','mic','monthly')+
  (samples.length>(done?1:0)?'<details><summary>Previous results</summary>'+list(samples.slice(done?1:0,13).map(r=>line(monthName(r.time),clock(r.voice)+' estimated speech','chart','history',r.id)).join('')||'<p>Your next comparison will appear here.</p>')+'</details>':''),'clock');
}
function monthlyResult(r){
 if(!qualifies(r))return box('<b>Try the full task</b><p>Speak for at least 20 seconds in total. Give each part at least eight seconds and use the follow-up button.</p>'+btn('retry','Repeat assessment','btn alt','refresh'));
 const old=monthlySamples().find(x=>monthCode(x.time)<monthCode(r.time)&&x.prompt===r.prompt&&x.question===r.question);
 const score=x=>Array.isArray(x.criteria)&&x.criteria.every(v=>v!==null)?x.criteria.filter(Boolean).length+' / 3':'Unrated';
 const row=(key,fn)=>dataLine(key,(old?fn(old)+' → ':'')+fn(r));
 return section('Monthly result')+box(
  eyebrow((old?monthName(old.time)+' → ':'')+monthName(r.time))+
  row('Estimated speech',x=>clock(x.voice))+row('Long pauses per min',x=>(60*x.pauses/x.seconds).toFixed(1))+
  row('Self-rating',score)+(canPlay(old)?playBtn(old,'Play earlier month'):'')+
  '<small>Timing can vary with noise. This exercise does not change your CEFR level.</small>')+
  box('<b>How did it go?</b>'+monthlyCriteria.map((q,i)=>'<p>'+q+'</p><div class="choices">'+[true,false].map(v=>
    btn('criterion',v?'Yes':'Not yet','choice '+(r.criteria?.[i]===v?'selected':''),'',2*i+(v?0:1))).join('')+'</div>').join(''));
}
function rateCriterion(n){
 if(!Number.isInteger(n)||n<0||n>=6||!qualifies(item))return;
 const ratings=(item.criteria||[null,null,null]).slice();
 ratings[Math.floor(n/2)]=n%2===0;
 setGrade('criteria',ratings);
}
function restoreTraining(x,r){
 if(validFocus(r.focusKey)&&(r.focusKey==='listening'?x.mode==='retell':x.mode==='drill')){
  x.focusKey=r.focusKey;
  if(x.mode==='drill'&&['good','again'].includes(r.grade))x.grade=r.grade;
 }
 if(x.ai?.usable&&r.note)x.note=C.voiceNote(r.note);
 if(x.mode==='shadow'&&typeof r.soundKey==='string')x.soundKey=r.soundKey.slice(0,400);
 if((x.mode==='review'||x.mode==='shadow')&&['again','good'].includes(r.grade))x.grade=r.grade;
 if(x.mode==='monthly'&&Array.isArray(r.criteria)&&r.criteria.length===3&&r.criteria.every(v=>v===null||typeof v==='boolean'))x.criteria=r.criteria.slice();
}

function automaticCard(){
 if(!D.autoStatus)return '';
 const a=JSON.parse(D.autoStatus());
 const subtitle=a.error?'Needs attention':a.pending?'Waiting to save':a.enabled?'On':'Off';
 return fold('autoBackup','Automatic encrypted backup',subtitle,
  (a.enabled?'<p>'+(a.last?'Last written '+esc(new Date(a.last).toLocaleString()):'No completed backup yet.')+'</p>'+
   '<small>'+esc(a.name||'Your selected file')+' · New changes update this file. Cloud upload depends on the document provider.</small>'+
   (a.error?'<p>Could not update the file. Check the connection or choose a new location.</p>':'')+
   '<div class="tools">'+btn('autoNow','Back up now','soft','refresh')+btn('autoStop','Turn off','soft')+'</div>'+retention10(a):
   '<p>Automatically update one protected file after changes. Choose Google Drive if available or a local location. Your passphrase is protected by Android Keystore on this phone.</p>'+
   btn('autoSetup','Set up automatic backup','btn alt','lock'))+
  '<small>Keep your passphrase safe. Turning this off leaves the saved file in place.</small>','refresh');
}
