'use strict';
// Device discussion stores one editable draft. Only completed pairs enter the report.
const Esl31=(()=>{
 let pending=null,active=false,token='',timer=0;
 const draft=()=>state.journal.esl31;
 const topic=d=>eslTopicById(d.id);
 const question=(d,i)=>topic(d).questions[d.order[i]];
 const speeds={'0.8':'Slow','0.93':'Relaxed','1':'Natural','1.1':'Brisk'};
 const answerLimit=d=>Math.min(3000,Math.floor((84000-Array.from({length:d.count},(_,i)=>question(d,i).length).reduce((a,b)=>a+b,0))/d.count));
 function clean(x){
  if(!x||typeof x.id!=='string'||!Array.isArray(x.answers))return null;
  const t=topic(x);
  if(!t||!Array.isArray(x.order)||x.order.length<x.count||x.order.length>t.questions.length||
   !x.order.every(i=>Number.isInteger(i)&&i>=0&&i<t.questions.length)||new Set(x.order).size!==x.order.length||
   !Number.isInteger(x.count)||x.count<1||x.count>Math.min(800,t.questions.length)||
   !Number.isInteger(x.index)||x.index<0||x.index>=x.count||!C.levels.includes(x.level))return null;
  const limit=answerLimit(x);
  if(limit<1)return null;
  return {id:x.id,order:x.order.slice(),count:x.count,index:x.index,level:x.level,
   reader:typeof x.reader==='string'?x.reader.slice(0,240):'',rate:Object.prototype.hasOwnProperty.call(speeds,x.rate)?Number(x.rate):1,
   answers:Array.from({length:x.count},(_,i)=>typeof x.answers[i]==='string'?x.answers[i].slice(0,limit):'')};
 }
 function save(next){
  const old=draft();
  state.journal.esl31=next;
  if(persist())return true;
  state.journal.esl31=old;
  return false;
 }
 function choices(){
  const voices=androidVoices();
  voices['']='Best available offline voice';
  return voices;
 }
 function start(t,level=state.level,count){
  if(!t||!topic(t))return;
  const bank=topic(t).questions,startAt=t.startQ||0;
  const source=t.questions||bank.slice(startAt).concat(bank.slice(0,startAt));
  const order=[],used=new Set();
  for(const q of source){
   const index=bank.findIndex((s,i)=>s===q&&!used.has(i));
   if(index<0)continue;
   used.add(index);order.push(index);
   if(order.length===count)break;
  }
  if(!order.length)return toast('No remaining questions in this topic.');
  pending={id:t.id,order,level:C.levels.includes(level)?level:state.level};
  const n=order.length,lengths={};
  for(const count of [5,10,20,30])if(count<n)lengths[count]=count+' questions';
  lengths[n]=n===1?'1 question':'All '+n+' questions';
  const old=draft();
  sheet('Device conversation','<h2>'+esc(t.title)+'</h2><p>Hear each question, dictate or type, then check your answer. Only text is saved on this phone and in backups. You can preview an optional AI review later.</p>'+
   (old?box('<b>Unfinished · '+esc(topic(old).title)+'</b>'+btn('eslResume31','Resume question '+(old.index+1),'link','arrow')+btn('eslForget31','Delete draft','link negative')):'')+
   selectField('eslCount31','Questions',lengths,n)+selectField('eslReader31','English voice',choices(),state.prefs.reader)+
   selectField('eslRate31','Pace',speeds,state.prefs.rate||1)+btn('eslPreview31','Preview question','soft','sound')+
   '<small>Voice quality depends on installed English voices. Download a high quality voice in Android speech settings for more choices.</small>'+
   (!D.eslAvailable31?.()?'<p>Offline dictation is unavailable on this phone. Type your answers instead.</p>':''),
   btn('eslBegin31',old?'Replace draft and start':'Start questions','btn','arrow'));
 }
 function speak(d){
  clearSound();
  send('speak',{reader:d.reader,rate:d.rate,offline31:true,text:question(d,d.index)});
 }
 function resume(){
  if(!draft())return;
  active=true;pending=null;show(true);
 }
 function show(play=false){
  const d=draft(),i=d.index,n=d.count,answered=d.answers.filter(a=>a.trim()).length;
  sheet(topic(d).title,eyebrow('Question '+(i+1)+' of '+n+' · '+answered+' answered')+
   '<h2>'+esc(question(d,i))+'</h2>'+btn('eslHear31','Hear again','soft','sound')+
   '<label>Your answer<textarea id="eslAnswer31" maxlength="'+answerLimit(d)+'" rows="5" placeholder="Dictate or type your answer">'+esc(d.answers[i])+'</textarea></label>'+
   '<small id="eslStatus31" role="status">Check your words before continuing. Close to resume later.</small>'+
   (D.eslAvailable31?.()?btn('eslMic31','Dictate answer','btn alt','mic'):'')+
   '<div class="tools">'+(i?btn('eslPrev31','Previous','soft'):'')+
   (i<n-1?btn('eslNext31','Next question','soft','arrow'):'')+'</div>',
   btn('eslDone31',i===n-1?'Finish and review':'Finish early','btn')+btn('dismiss','Save for later','link'));
  if(play)speak(d);
 }
 function input(el){
  if(!active||el?.id!=='eslAnswer31')return;
  clearTimeout(timer);
  timer=setTimeout(()=>flush(),700);
 }
 function flush(){
  clearTimeout(timer);
  const el=$('eslAnswer31'),d=draft();
  if(!active||!el||!d||el.value===d.answers[d.index])return true;
  const answers=d.answers.slice();answers[d.index]=el.value;
  return save({...d,answers});
 }
 function micUI(message){
  if(!active)return;
  const b=$('layer').querySelector?.('[data-a="eslMic31"]');
  if(b)b.textContent=token?'Finish dictation':'Dictate answer';
  if($('eslStatus31'))$('eslStatus31').textContent=message;
 }
 function result(v){
  if(!active||!token||v?.token!==token)return;
  token='';
  const el=$('eslAnswer31'),text=String(v.text||'').trim();
  if(!text||!el)return micUI(v.error||'No words heard. Try again or type.');
  const value=[el.value.trim(),text].filter(Boolean).join(' ');
  el.value=value.slice(0,answerLimit(draft()));
  micUI(el.value.length<value.length?'Answer limit reached. Check the last words.':'Check the transcript. Dictate again to add more.');
  flush();
 }
 function pause(){
  if(!active&&!pending)return;
  clearSound();
  if(token){
   const old=token;token='';
   send('eslStop31',{token:old,cancel:true});
   micUI('Dictation paused. Check your answer.');
  }
  flush();
 }
 function leave(){
  if(active&&!flush())return false;
  pause();active=false;pending=null;return true;
 }
 function finish(){
  const d=draft(),turns=[];
  d.answers.forEach((a,i)=>{
   if(a.trim())turns.push({who:'output',text:question(d,i)},{who:'input',text:a.trim()});
  });
  if(!turns.length)return toast('Add at least one answer first.');
  const row={id:liveId(),time:Date.now(),mode:'live',voiceModel:'device-esl31',esl23:cleanEsl23(topic(d)),
   prompt:topic(d).title,goal:state.goal,level:d.level,coaching:'end',turns,edited:true,slot:-1,
   seconds:0,voice:0,pauses:0,turn:0,audio:false,keep:false,ai:null,
   remaining31:d.order.filter((_,i)=>!d.answers[i]?.trim())};
  row.participation=checkStats(row);row.speech=phraseStats(row);row.spoken=observedPhrases(row);
  state.log.unshift(row);
  if(!save(null)){state.log.shift();invalidateMemoryCache();return}
  reviewError='';shareReport=false;hide();openSession(row.id);
 }
 function action(a,v){
  if(a==='eslRepeat31'){start(eslTopicById(v),item?.level);return true}
  if(a==='eslResume31'){resume();return true}
  if(pending){
   if(a==='eslForget31'||a==='eslReplace31'){
    const replace=a==='eslReplace31';
    sheet(replace?'Replace unfinished answers?':'Delete saved answers?','<p>The current draft on this device will be removed. Existing backups are unchanged.</p>',
     btn(replace?'eslConfirm31':'eslDelete31',replace?'Replace and start':'Delete draft','btn danger')+btn('dismiss','Cancel','btn alt'));return true;
   }
   if(a==='eslDelete31'){if(save(null))hide();return true}
   if(a==='eslPreview31'||a==='eslBegin31'){
    pending={...pending,count:+$('eslCount31').value,reader:$('eslReader31').value,rate:+$('eslRate31').value,index:0,answers:[]};
    if(a==='eslPreview31'){speak(pending);return true}
    if(draft())return action('eslReplace31');
    a='eslConfirm31';
   }
   if(a==='eslConfirm31'){
    const d=clean(pending);
    if(d&&save(d))resume();
    return true;
   }
  }
  if(!active||!['eslMic31','eslHear31','eslPrev31','eslNext31','eslDone31','eslFinish31'].includes(a))return false;
  if(token){
   if(a==='eslMic31'){send('eslStop31',{token,cancel:false});micUI('Finishing dictation…')}
   else toast('Finish dictation first.');
   return true;
  }
  if(!flush())return true;
  const d=draft();
  if(a==='eslMic31'){
   clearSound();token=liveId();micUI('Listening… Tap Finish dictation when ready.');
   send('eslListen31',{token});
  }else if(a==='eslHear31')speak(d);
  else if(a==='eslDone31'||a==='eslFinish31'){
   clearSound();
   const missing=d.answers.findIndex(s=>!s.trim());
   if(missing!==-1&&a==='eslDone31'){
    if(!d.answers.some(s=>s.trim())){toast('Add at least one answer first.');return true}
    sheet('Finish with unanswered questions?','<p>Only answered questions will be saved in History. The draft will close.</p>',
     btn('eslResume31','Return to questions','btn')+btn('eslFinish31','Save answers and finish','btn alt'));
   }else finish();
  }else{
   const index=d.index+(a==='eslNext31'?1:-1);
   if(index>=0&&index<d.count&&save({...d,index}))show(true);
  }
  return true;
 }
 return {clean,start,resume,action,input,result,pause,leave};
})();
