'use strict';
// Only these local scenarios and the learner's chosen level go into the activity instructions.
const roleLab={
 listen:['Live listening','Listen without captions, retell the main idea and answer a follow-up.',
  'Generate a fresh spoken message set in a realistic place. Use 2 sentences for A1 or A2, 3 or 4 for B1 or B2, and 5 or 6 with an implied attitude for C1 or C2. Speak the message first, then ask for the gist and wait. Check their answer against the actual message. Ask one detail question next and wait. Discuss the clue and let them request a new passage. Never read answers in advance.'],
 interview:['Job interview','Describe a real achievement and handle a difficult follow-up.',
  'Interview the learner for a job. Establish the role first. Ask one question at a time, probe a concrete claim and then introduce a constraint that changes their approach.'],
 salary:['Salary negotiation','Make a case for a raise and negotiate an alternative.',
  'Act as a manager with a limited budget. Ask for evidence of impact. Introduce a budget freeze halfway through. Explore benefits or a review date. Agree on a specific next step.'],
 group:['Group discussion','Bring two conflicting opinions together and summarise the decision.',
  'Chair a meeting on a flexible working proposal. Introduce contrasting views from two named colleagues, one at a time. Ask the learner to mediate after the second. Challenge the compromise once.'],
 presentation:['Presentation and Q&A','Present your own idea, then respond to a sceptical audience.',
  'Invite a brief presentation on a topic the learner chooses. Give them room to finish before asking one audience question. Challenge one claim, then ask for a concise takeaway.'],
 opening:['Making small talk','Meet someone at an event and find a shared interest.',
  'Meet at a community event. Share one plausible detail in character. Let the learner explore a shared interest and respond to a change of plan.'],
 diplomacy:['Difficult conversation','Give unwelcome news, acknowledge the impact and agree on a remedy.',
  'Play a customer whose delivery was delayed twice. Ask for specifics. Reveal an unexpected deadline after their first response. Respond to tact and accountability.'],
 debate:['Abstract debate','Explore a principle, concede a point and refine your claim.',
  'Debate whether fairness requires identical treatment. Use a concrete counterexample to the learner’s position. Invite a concession and a reformulation. For advanced learners probe a hidden assumption.'],
 register:['Change of audience','Explain the same decision to a friend and a director.',
  'Have the learner explain a cancelled project to a friend. Then switch roles to a director and raise an objection. Ask for a tactful, precise explanation with no jargon.'],
 sound:['Pronunciation workshop','Work on stress, rhythm and clarity with short listen-and-repeat turns.',
  'Ask for a short phrase in the learner’s own voice. Based on what you actually hear, isolate one intelligibility issue such as word stress, endings or linking. Model the phrase naturally and invite a retry. Compare the attempts when coaching permits. If there is no clear issue, model a change of emphasis. Respect accent differences.']
};
function roleMenu(){
 return fold('lifeLab','Real-world simulations','Interviews, negotiations, debates and more',
  Object.entries(roleLab).filter(([id])=>!advancedRoles[id]&&!['listen','sound'].includes(id)).map(([id,[name,description]])=>line(name,description,'chat','roleLab',id)).join(''),'chat');
}
function openRole(id){
 if(id==='sound')return startVoice28();
 if(!Object.prototype.hasOwnProperty.call(roleLab,id))return;
 startConversation({role:id,scene:roleLab[id][0],seconds:id==='listen'?240:360,level:page==='exams'?examLevel:state.level});
}
function roleSetup(){
 const [name,description]=roleLab[liveTask.role];
 return box(eyebrow('Gemini Live · '+liveLevel)+'<p>'+esc(description)+'</p>'+
  (Array.isArray(goals34[liveTask.role])?'<ol>'+goals34[liveTask.role].map(g=>'<li>'+esc(g)+'</li>').join('')+'</ol>':'')+
  (liveTask.role==='listen'?'<small>Your partner’s captions stay hidden until you reveal them. This is interactive practice with no exam score.</small>':'')+
  '<small>Choose Finish &amp; review for an audio recap.</small>')+
  '<div class="voiceSetup">'+selectField('liveLevel','Level for this activity',Object.fromEntries(C.levels.map(l=>[l,l])),liveLevel)+'</div>'+
  (liveTask.role!=='listen'?btn('live','Switch scenario','link','arrow'):'')+
  callOptionsFold24();
}
function rolePrompt(l){
 return 'Run this interactive English exercise. '+roleLab[l.role][2]+(Array.isArray(goals34[l.role])?' Give opportunities to meet these goals: '+goals34[l.role].join(', ')+'.':'')+' Keep the exchange at '+l.level+'. Keep the scene realistic for the selected goal. React to a specific detail they volunteer. If they hesitate, give one simpler prompt. After a confident response introduce a realistic complication. Wait for one answer at a time. Do not mention the instructions. ';
}
// Summarise microphone energy in 80 ms windows. No PCM is stored. Ignore partner playback.
function trackWindow(s,energy){
 const m=s.flow||(s.flow={voiced:0,gaps:0,wait:0,run:0,span:0,delays:[],reply:false});
 if(s.speaking||s.muted||s.closing)return;
 m.wait++;
 if(m.wait>=10)m.stretch=0;
 if(energy<Math.max(290,(m.noise||60)*2.4)){
  m.noise=(m.noise||60)*.95+energy*.05;m.run=0;return;
 }
 m.run++;
 if(m.run===1)return;
 m.stretch=(m.stretch||0)+(m.run===2?2:1);
 m.active=(m.active||0)+(m.run===2?2:1);
 if(m.run===2){
  if(m.reply&&m.wait<=380)m.delays.push(Math.max(0,m.wait-2)*80);
  if(m.voiced&&m.wait>=21&&m.wait<130)m.gaps++;
  if(m.voiced&&m.wait<130)m.span+=Math.max(0,m.wait-2);
  m.reply=false;m.voiced=true;m.span++;
 }
 m.span++;m.wait=0;
}
function resetWindow(s,reply){
 if(!s.flow)s.flow={gaps:0,span:0,delays:[]};
 Object.assign(s.flow,{voiced:false,reply,wait:0,run:0,stretch:0});
}
// Local turn indicator. Require several voiced windows to ignore clicks.
function turnState(s){
 if(s.reconnecting)return 'Reconnecting…';
 if(s.closing)return s.speaking?'Your pronunciation recap':'Preparing your recap';
 if(s.speaking)return 'Partner speaking';
 if(s.muted)return 'Microphone muted';
 if(s.flow?.run>=3||s.flow?.voiced&&s.flow.wait<6)return 'You’re speaking';
 if(s.pendingTurn||Date.now()<s.thinkingUntil)return 'Partner thinking…';
 return 'Connected · Your turn';
}
function paceHint(s){
 return !s.lesson?.check&&!s.lesson?.mock&&s.flow?.stretch>=150&&turnState(s)==='You’re speaking'?
  'Try a short pause between ideas.':'';
}
function speechSnapshot(s,r){
 if(!s.flow||s.flow.span<125)return;
 const delays=s.flow.delays.slice().sort((x,y)=>x-y);
 return {active:Math.min(r.seconds,Math.round((s.flow.active||0)*.08)),seconds:Math.min(r.seconds,Math.round(s.flow.span*.08)),gaps:s.flow.gaps,delay:delays.length>=3?delays[Math.floor(delays.length/2)]:null};
}
function cleanFlow(v,r){
 if(!v||!Number.isInteger(v.seconds)||v.seconds<10||v.seconds>r.seconds||!Number.isInteger(v.gaps)||v.gaps<0||v.gaps>r.seconds)return;
 return {active:Number.isInteger(v.active)&&v.active>=0&&v.active<=v.seconds?v.active:0,seconds:v.seconds,gaps:v.gaps,delay:Number.isInteger(v.delay)&&v.delay>=0&&v.delay<=30400?v.delay:null};
}
function phraseStats(r){
 const text=r.mode==='live'?learnerText(r):r.ai?.transcript||'';
 const words=phraseText(text).match(/[a-z]+(?:'[a-z]+)*/g)||[];
 const seconds=r.mode==='live'?r.flow?.seconds:r.voice;
 if(words.length<20)return null;
 const sample=words.slice(0,50);
 const rate=seconds>=10?Math.round(words.length*60/seconds):0;
 return {words:words.length,fillers:C.stats({transcript:text},1).fillers,
  distinct:new Set(sample).size,pace:rate>=35&&rate<=300?rate:0,
  repeats:words.filter((w,i)=>i>0&&w===words[i-1]).length};
}
function fluencyCard(r){
 const x=phraseStats(r);
 if(!x)return '';
 const comparisons=learningState().log.filter(s=>s.mode===r.mode&&s.time<r.time&&s.speech?.pace&&!s.edited).slice(0,3);
 const earlier=comparisons.length===3?comparisons.map(s=>s.speech.pace).sort((a,b)=>a-b)[1]:0;
 return fold('deliveryStats','Speech patterns',x.words+' words · '+x.fillers+' filler sounds',
  (x.pace?dataLine('Estimated speaking pace',x.pace+' wpm')+(earlier?dataLine('Previous three · median',earlier+' wpm'):''):'')+
  dataLine('Different words in first '+Math.min(50,x.words),x.distinct)+dataLine('Repeated adjacent words',x.repeats)+
  (r.flow?dataLine('Mid-turn pauses over 1.5s',r.flow.gaps)+(r.flow.delay!=null?dataLine('Typical reply delay',(r.flow.delay/1000).toFixed(1)+' s'):''):dataLine('Long pauses',r.pauses||0))+
  '<small>Approximate patterns from captions and microphone activity. Background noise, overlapping speech and transcription can change these counts. Faster speech does not earn a higher level.</small>','chart');
}

// Build a weekly comparison entirely from non-identifying counts, standard skill
// names and score bands. No raw session, learner text or custom tag leaves here.
const methods6={
 contrast:'Make two contrasting examples and explain the difference.',
 teach:'Explain the idea to a beginner, then give an example.',
 repair:'Give a first answer. Pause, identify one weak point and restate it.',
 audience:'Give your answer to a friend, then adapt it for a formal audience.'
};
function weeklyData(p,now=Date.now()){
 const today=C.dayNo(now),level=state.level,route=p.route||curriculum(p,now);
 function windowOf(offset){
  const contains=r=>r.level===level&&r.time>state.journal.since&&r.time<=now&&today-C.dayNo(r.time)>=offset&&today-C.dayNo(r.time)<offset+7;
  const sessions=p.log.filter(r=>contains(r)&&!isFeedback(r));
  const papers=state.papers.filter(contains);
  const days=new Set([...sessions,...papers].map(x=>C.dayNo(x.time))).size;
  const samples=sessions.filter(r=>independentTake(r)&&!r.focusKey&&((r.ai?.usable&&['medium','high'].includes(r.ai.confidence))||r.audioCheck));
  const skills={};
  for(const [k,e] of Object.entries(skillEvidence(samples))){
   if(e.value)skills[k]={estimate:e.value,days:e.n};
  }
  const results={};
  for(const r of papers){
   const kind=paperType(r);
   if(kind==='writing')continue;
   const key=kind+formTitle(r.form);
   if(!(key in results))results[key]=paperMark(r);
  }
  const timed=sessions.filter(r=>!r.edited&&r.speech?.pace);
  const middle=values=>values.length?values.sort((x,y)=>x-y)[Math.floor((values.length-1)/2)]:null;
  const reviewed=sessions.filter(r=>r.ai?.usable);
  const counts=new Map();
  for(const r of reviewed)for(const tag of new Set(activeCorrections(r).map(c=>C.skillKey(c.tag)).filter(Boolean)))counts.set(tag,(counts.get(tag)||0)+1);
  const repeatedGrammar=Object.fromEntries([...counts].filter(([,n])=>n>=2));
  const safeSec=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?Math.min(86400,v):0;
  const liveMinutes=Math.round(sessions.filter(r=>r.mode==='live').reduce((m,r)=>m+safeSec(r.seconds),0)/60);
  const speechMinutes=Math.round(sessions.filter(r=>r.mode!=='live').reduce((m,r)=>m+safeSec(r.voice),0)/60);
  return {reviewedSessions:reviewed.length,repeatedGrammar,days,sessions:sessions.length,minutes:liveMinutes+speechMinutes,liveMinutes,speechMinutes,
   papers:papers.length,latestMarksOutOfFour:results,skills,pace:middle(timed.map(r=>r.speech.pace)),paceSamples:timed.length,
   replyMs:middle(sessions.map(r=>r.flow?.delay).filter(Number.isFinite)),
   fillerSounds:timed.reduce((n,r)=>n+r.speech.fillers,0),captionWords:timed.reduce((n,r)=>n+r.speech.words,0)};
 }
 const current=windowOf(0),previous=windowOf(7);
 const stable=Object.keys(current.skills).filter(k=>{
  const x=current.skills[k],y=previous.skills[k];
  return x.days>=3&&y?.days>=3&&x.estimate===y.estimate&&C.levels.indexOf(x.estimate)<C.levels.indexOf(route.target);
 });
 const longTerm=baseline7(p,now);
 return {level,goal:route.target,current,previous,longTerm,steadyBelowGoal:stable,dueSkills:route.active.filter(t=>t.due<=today).map(t=>t.label),
  phrasesDue:p.due.length,relearning:p.deck.filter(w=>w.usage==='Relearning').length,retained:p.deck.filter(w=>['Retained','Mastered'].includes(w.usage)).length};
}
function parseWeek(n){
 if(!n||C.dayNo(Date.now())-C.dayNo(n.time)>=7||!C.levels.includes(n.level)||!Number.isFinite(n.time)||n.time<=0||n.time>Date.now()+86400000||!validProvider(n.provider)||typeof n.model!=='string')return null;
 const item={level:n.level,time:n.time,provider:n.provider,model:n.model.slice(0,160)};
 for(const k of ['strength','focus','drill']){
  if(typeof n[k]!=='string'||!n[k].trim())return null;
  item[k]=n[k].trim().slice(0,500);
 }
 if(typeof n.method==='string'&&Object.prototype.hasOwnProperty.call(methods6,n.method))item.method=n.method;
 return item;
}
function recentCoach(){
 const n=state.journal.weekly;
 return n&&n.level===state.level&&n.time>state.journal.since&&C.dayNo(Date.now())-C.dayNo(n.time)<7?n:null;
}
function weekCard(p){
 const data=weeklyData(p),{current:c,previous:b}=data;
 const provider=state.reportProvider,model=selectedModel(provider);
 const enabled=hasKey(provider)&&model,coach=recentCoach();
 const compare=(name,key,suffix='')=>dataLine(name,(b[key]??'—')+' → '+(c[key]??'—')+suffix);
 const listSkills=Object.keys(focusLabels).filter(k=>b.skills[k]||c.skills[k]);
 const scores=Object.entries(c.latestMarksOutOfFour).map(([k,n])=>dataLine(paperTitles[k.slice(0,-1)]+' '+k.slice(-1),n+' / 4')).join('');
 return fold('weekReview','Weekly review',data.level+' · '+c.days+(c.days===1?' active day':' active days')+(c.speechMinutes?' · '+c.speechMinutes+'m speech':'')+(c.liveMinutes?' · '+c.liveMinutes+'m live':''),
  '<small>Previous seven days → last seven days, including today. Live call time (both speakers) is kept separate from estimated recorded speech.</small>'+
  weeklyPractice22(p)+compare('Active days','days')+compare('Estimated recorded speech','speechMinutes',' min')+compare('Live call time','liveMinutes',' min')+compare('Sessions','sessions')+compare('Papers','papers')+
  (c.pace||b.pace?compare('Est. pace','pace',' wpm')+'<small>'+c.fillerSounds+' filler sounds in '+c.captionWords+' words from '+c.paceSamples+' timed samples this week.</small>':'')+
  (c.replyMs!=null||b.replyMs!=null?compare('Typical reply delay','replyMs',' ms'):'')+
  (scores?section('Latest attempts')+scores:'')+
  (listSkills.length?section('Speaking estimates')+listSkills.map(k=>dataLine(focusLabels[k],(b.skills[k]?.estimate||'—')+' → '+(c.skills[k]?.estimate||'—'))).join('')+
   '<small>Middle estimate from up to five rated days. Treat single samples as tentative.</small>':'')+
  (data.steadyBelowGoal.length?'<p>Similar estimates across both weeks for '+esc(data.steadyBelowGoal.map(k=>focusLabels[k]).join(', '))+'. Try a different approach before drawing conclusions.</p>':'')+
  repetitionCard22(p.log.filter(r=>C.dayNo(Date.now())-C.dayNo(r.time)<7))+dataLine('Phrases due',p.due.length)+dataLine('Relearning',data.relearning)+dataLine('Retained or mastered',data.retained)+
  (coach?section('Coach snapshot')+'<small class="modelId">'+esc(fmt(coach.time)+' · '+providerName(coach.provider)+' · '+coach.model)+'</small>'+
   '<p>'+esc(coach.strength)+'</p><b>'+esc(coach.focus)+'</b><p>'+esc(coach.drill)+'</p>'+
   (coach.method?'<small>Suggested practice method · '+esc(methods6[coach.method])+'</small>':'')+
   btn('weekDrill','Try the drill','link','mic')+btn('forgetWeek','Remove snapshot','link negative'):'')+
  (c.days?enabled?btn('weekPreview',coach?'Refresh coach snapshot':'Ask for a weekly plan','btn alt','chat'):'<small>Choose a text model and key in Settings for optional AI feedback.</small>':'<p>Complete a session or paper this week to get a plan.</p>'),'chart');
}
let weekConsent=null;
function weekAction(action){
 if(page!=='progress')return false;
 if(action==='weekDrill'&&recentCoach()){
  begin('drill',{seconds:180,override:{heading:'Weekly practice',prompt:recentCoach().drill,text:'',hint:[]}});
  return true;
 }
 if(action==='forgetWeek'){
  const saved=state.journal.weekly;state.journal.weekly=null;
  if(!persist())state.journal.weekly=saved;
  render(false);return true;
 }
 if(!['weekPreview','weekSend'].includes(action))return false;
 const provider=state.reportProvider,model=selectedModel(provider),data=weeklyData(profile());
 if(!model||!hasKey(provider)||!data.current.days)return true;
 const text=JSON.stringify(data,null,2);
 if(action==='weekPreview'){
  weekConsent={text,model,provider};
  sheet('Ask for a weekly plan?','<p>Send the weekly comparison and 90-day practice summary below to '+esc(providerName(provider))+' and its model provider. This uses quota and may incur charges. No recordings, transcripts or personal goals are included.</p><small class="modelId">'+esc(model)+'</small><details><summary>See exact summary</summary><p class="transcript">'+esc(text)+'</p></details>'+(D.weeklyInstruction?'<details class="preview"><summary>See the coaching prompt</summary><p class="transcript">'+esc(D.weeklyInstruction())+'</p></details>':'')+'<small>Keep one snapshot for seven days. A suggested practice method may change your drill. Marks and review dates stay local.</small>',
   btn('weekSend','Send summary','btn')+btn('dismiss','Cancel','link'));
 }else if(weekConsent?.text===text&&weekConsent.provider===provider&&weekConsent.model===model){
  weekConsent=null;requested='week';showBusy('Preparing your weekly plan');
  send('liveReview',{provider,model,text,weekly:true});
 }else{weekConsent=null;hide();toast('Your summary changed. Preview it again.')}
 return true;
}
function receiveWeek(v){
 if(!busy||requested!=='week'||page!=='progress')return;
 busy=requested='';hide();
 const n=v?.usable===true&&parseWeek({...v,provider:v._provider,model:v._model,level:state.level,time:Date.now()});
 if(!n)return toast('The weekly plan was incomplete. Your results are unchanged.');
 const prior=state.journal.weekly;state.journal.weekly=n;
 if(!persist())state.journal.weekly=prior;
 render(false);$('weekReview').open=true;
}
function recallTest(){
 const p=profile(),w=p.due[0]||p.deck[Math.floor(Math.random()*p.deck.length)];
 if(!w)return toast('Save a report containing a phrase first.');
 return recall(p.deck.indexOf(w));
}
