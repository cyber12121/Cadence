'use strict';
// Only the exercise view holds the model answer. A recorded drill receives
// the independent prompt, never the original quote, a deck key or a hint.
const SpeakingPractice40=(()=>{
 const api=SpeakingTransfer;
 const eligible=r=>r?.ai?.usable&&!r.flagged&&!r.noHistory&&!r.listening&&r.mode!=='shadow'&&
  !r.ai.shadow&&r.role!=='sound'&&!isFeedback(r)&&r.time>state.journal.since;

 function fromReport(row,kind,index){
  if(!eligible(row))return null;
  let r;
  try{r=read20(row)}catch{return null}
  if(!eligible(r))return null;
  const fixes=(r.ai.corrections||[]).map(c=>c&&!C.optionalWording(c)&&!isDismissedCorrection(r,c)?c:null);
  return api.selectExercise({kind,level:state.level,source:{index},
   sessions:[{...r,ai:{...r.ai,corrections:fixes}}]});
 }

 function forPractice(kind){
  const p=profile(),rows=new Map(p.log.filter(eligible).map(r=>[r.id,r]));
  if(kind==='vocabulary'){
   return api.selectExercise({kind,level:state.level,deck:p.deck.filter(w=>!w.sessionId||rows.has(w.sessionId))});
  }
  // Read the full transcript only for the selected candidates, never the archive.
  let reads=0;
  for(const e of p.errors){
   if(e.strictMastered||p.dismissedTags.includes(e.tag))continue;
   const r=rows.get(e.sessionId);
   if(!r)continue;
   const index=r.ai.corrections.findIndex(c=>c?.said===e.said&&c.better===e.better);
   if(index<0)continue;
   const task=fromReport(state.log.find(x=>x.id===r.id)||r,kind,index);
   if(task)return task;
   if(++reads===5)break;
  }
  return null;
 }

 function reportExercise(r,rec){
  if(!state.log.includes(r)||!eligible(r))return null;
  if(rec.kind==='correction')return fromReport(r,'grammar',rec.index);
  if(rec.kind==='vocab')return fromReport(r,'vocabulary',0);
  return null;
 }

 function launch(heading,prompt,seconds,question=''){
  begin('drill',{seconds,override:{heading,prompt,question,hint:[],text:'',prep:0,transfer40:true}});
 }

 function showTask(task,step){
  const title=task.kind==='grammar'?'Speak with your correction':'Use an expression';
  if(step==='recall'){
   const hint=task.hints.retrieval;
   sheet(title,eyebrow('Say it aloud')+'<h2>'+esc(task.retrieval.prompt)+'</h2>'+
    (hint?more22('transferHint40','Show hint','<p>'+esc(hint)+'</p>'):'')+
    '<p>Next, record an answer in a different situation without hints.</p>',
    btn('transfer40','Try on my own','btn','mic','record'));
   return;
  }
  const reveal=task.reveal;
  sheet(title,'<p>'+esc(task.recognition.prompt)+'</p><h2>'+esc(task.recognition.quote)+'</h2>'+
   more22('transferAnswer40','Check your answer','<h3>'+esc(reveal.answer)+'</h3>'+
    [reveal.explanation,reveal.example].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')),
   btn('transfer40','Use it in context','btn','arrow','recall'));
 }

 function pathAction(value){
  const [id,n]=value.split('/');
  if(!id){
   sheet('Advanced speaking',list(line('Speak on the spot','A new prompt without preparation','mic','spontaneous14')+api.listAdvancedPaths().map(p=>line(p.title,p.focus,'chat','path40',p.id)).join('')));
   return;
  }
  const path=api.getAdvancedPath(id);
  if(!path)return;
  if(n===undefined){
   sheet(path.title,'<p>'+esc(path.focus)+'</p>'+list(path.stages.map((s,i)=>
    line(s.title,'Task '+(i+1)+' · '+short(s.seconds),'mic','path40',id+'/'+i)).join('')),
    btn('path40','All speaking paths','link'));
   return;
  }
  if(!/^[0-2]$/.test(n))return;
  const stage=path.stages[Number(n)];
  const points=items=>'<ul>'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
  sheet(path.title,eyebrow('Task '+(Number(n)+1)+' of '+path.stages.length)+'<h2>'+esc(stage.title)+'</h2>'+
   '<p>'+esc(stage.prompt)+'</p>'+section('What to aim for')+points(stage.criteria)+
   more22('pathFollow40','Follow-up questions',points(stage.followUps)),
   btn('pathRecord40','Prepare to speak','btn','mic',value)+btn('path40','All tasks','link','',id));
 }

 let active=null;
 function clear(){active=null}
 function handle(a,v){
  if(a==='spontaneous14'){
   const task=api.spontaneousPrompt14(state.level,Date.now());
   launch('Speak on the spot',task.prompt,task.seconds);
   return true;
  }
  if(a==='path40'){pathAction(String(v||''));return true}
  if(a==='pathRecord40'){
   const [id,n]=String(v).split('/'),path=api.getAdvancedPath(id);
   const stage=/^[0-2]$/.test(n)&&path?.stages[Number(n)];
   if(stage)launch(path.title,stage.prompt,stage.seconds,stage.followUps[0]);
   return true;
  }
  if(a!=='transfer40')return false;
  if(v==='grammar'||v==='vocabulary')active=forPractice(v);
  else if(v==='report'&&page==='report'&&item)active=reportExercise(item,primaryRecommendation32(item));
  else if(!['recall','record'].includes(v))return true;
  if(!active){
   sheet('Speaking practice','<p>'+(v==='vocabulary'?'Save an expression with an example or meaning to practise it here.':'A reviewed answer with a matching grammar correction is needed for this exercise.')+'</p>',btn('dismiss','Close','btn alt'));
   return true;
  }
  if(v==='record'){
   const task=active;
   // A return visit after a saved attempt can use an unseen situation.
   // Do not infer a successful correction from the existence of a recording.
   const attempts=learningState().log.filter(r=>r.mode==='drill'&&r.transfer40&&!r.incomplete&&r.voice>0);
   const used=scene=>attempts.some(r=>r.prompt===scene.prompt);
   const fresh=used(task.production)&&api.nextDelayed(task,task.delayed.filter(used));
   launch(task.kind==='grammar'?'Grammar in conversation':'Vocabulary in conversation',
    (fresh||task.production).prompt,60);
  }else showTask(active,v);
  return true;
 }
 return {handle,clear,reportExercise};
})();
