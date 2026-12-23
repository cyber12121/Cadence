'use strict';
const DayActions=(()=>{
 let videoDate='';
 function record(mode,step,override){
  begin(mode,{seconds:Math.min(180,step.minutes*60),override:{...override,prep:0,hint:[],transfer40:true}});
  DayFlow.bind(lesson,step.key);
  render(false);
 }
 const scenes={
  review:'Recall useful English',learn:'Learn new expressions',live:'Plan an outing with a friend',
  grammar:'Practise a grammar pattern',listen:'Listen to a short story and retell it'
 };
 const generic={
  review:'Recall how to ask for clarification and how to give a reason.',
  learn:'Introduce "in advance" and "work out" with everyday examples.',
  live:'Agree on a plan, explain one preference and resolve a scheduling conflict.',
  grammar:'Practise the difference between a finished past event and a continuing situation.',
  listen:'Tell an original story about someone adjusting a plan after an unexpected delay.'
 };
 function reference(task,p,shared){
  const key=task.dayStep.key,parts=[generic[key]];
  task.dailyShared=!!shared;
  task.dailyTargets=[];
  if(p.singleFocus){
   // The general lesson uses public weekday themes only. Personal targets
   // and the learner's correction stay local unless preview sharing is on.
   const general=['Recall a familiar expression','Vocabulary and collocations','Grammar in conversation',
    'Connecting ideas','Natural expressions','Self-correction','Storytelling'][new Date().getDay()];
   const lines=['Focus: '+(shared?p.theme:general)];
   if(key==='live')lines.push('Situation: '+(shared?p.scene:task.own.title));
   if(shared){
    for(const t of p.pack){
     task.dailyTargets.push({id:t.id,term:t.term});
     lines.push('Target '+task.dailyTargets.length+': '+[t.term,t.meaning,t.example].filter(Boolean).join(' / '));
    }
    const fix=p.fixes[0];
    if(fix){
     lines.push('Practice pattern: '+fix.tag);
     if(key==='review')lines.push('Earlier attempt: '+fix.said+' / Correction: '+fix.better);
    }
   }
   if(!task.dailyTargets.length&&!shared)lines.push('Ask me to choose one example. Do not add a list of expressions.');
   task.text=lines.join('\n');
   return;
  }
  if(task.dailyShared){
   const pack=(p.pack||[]).filter(t=>t?.id&&t.term);
   const selected=(key==='grammar'&&p.fixes?.length?[]:key==='grammar'?pack.filter(t=>t.kind==='Grammar'):key==='learn'?pack.filter(t=>!t.due):key==='review'?pack.filter(t=>t.due):pack).slice(0,2);
   if(selected.length){
    parts.length=0;
    selected.forEach((t,i)=>{
     task.dailyTargets.push({id:t.id,term:t.term});
     parts.push('Target '+(i+1)+': '+[t.term,t.meaning,t.example].filter(Boolean).join(' / '));
    });
   }
   if(key==='review'&&!selected.length&&p.phrases?.length)parts.splice(0,1,'Recall: '+p.phrases[0]);
   if(key==='grammar'||key==='review'){
    const fix=p.fixes?.find(f=>f.tag);
    if(fix){
     if(key==='grammar'&&parts[0]===generic.grammar)parts.shift();
     parts.push('Practice pattern: '+fix.tag);
     if(key==='review'&&fix.said&&fix.better)parts.push('Earlier attempt: '+fix.said+' / Correction: '+fix.better);
    }
   }
   if(key==='live'){
    if(p.scene)parts.push('Situation: '+p.scene);
    if(p.fixes?.[0])parts.push('Practice pattern: '+p.fixes[0].tag);
   }
   if(p.theme)parts.push('Focus: '+p.theme);
   if(p.target)parts.push('Stretch level: '+p.target);
  }
  task.text=parts.join('\n');
 }
 function start(step,p){
  if(Object.hasOwn(scenes,step.key)){
   const scene=p.singleFocus?(step.key==='live'?p.scene:step.title):scenes[step.key];
   startConversation({scene,seconds:step.minutes*60});
   DayFlow.bind(liveTask,step.key);
   shareCall=false;
   liveTask.skipRecap31=true;
   liveTask.dayTheme=p.theme;
   reference(liveTask,p,state.sharing.google);
   render(false);
   return;
  }
  switch(step.key){
   case 'surprise':record('topic',step,{heading:p.singleFocus?step.title:'Surprise Me',prompt:p.challenge});break;
   case 'retry':{
    const r=learningState().log.find(x=>x.id===p.retryId);
    record(r?.mode||'topic',step,{heading:p.singleFocus?step.title:'Try again',prompt:r?.prompt||p.challenge,parent:r?.id||''});
    break;
   }
  }
 }
 function action(a){
  if(a==='dayShare'){
   if(page==='live'&&!call&&liveTask.dayStep&&Object.hasOwn(scenes,liveTask.dayStep.key)){
    const plan=DayFlow.plan();
    reference(liveTask,{...plan,fixes:liveTask.dayFixes||plan.fixes},!liveTask.dailyShared);
    render(false);
   }
   return true;
  }
  if(a==='dayStory'){
   const plan=DayFlow.plan(),step=plan.steps.find(s=>s.key==='listen');
   if(step){
    if(plan.focus==='pronunciation'){
     const passage=listeningLesson(state.level).override.text;
     record('shadow',step,{text:passage,heading:'Listen and repeat',
      prompt:'Listen, then echo the story. Match the rhythm and stress.',hint:[],prep:0});
    }else record('retell',step,listeningLesson(state.level).override);
   }
   return true;
  }
  return false;
 }
 function video(){return false;}
 return {start,action,video};
})();
