'use strict';
window.GuidedShadow=(()=>{
 let progress=false,limit=10;
 let rows,current=null,take='',phase='',source='',speed=1,loop=false,tick,result,error='';
 function lessons(){
  try{rows=ShadowData.lessons(D.shadowLessons())}
  catch{rows=[];return '<p role="alert">Guided lessons unavailable. Try a random line below.</p>'}
  return section('Guided lessons',btn('gsHistory','Progress','link'))+list(rows.map(r=>line(esc(r.title),esc(r.level)+' · '+esc(r.text),'play','gsLesson',r.id)).join(''));
 }
 function choice(a,v,label,on){
  return '<button data-a="'+a+'" data-v="'+v+'" aria-pressed="'+on+'">'+label+'</button>';
 }
 function view(){
  if(progress)return ShadowReview.history(rows,ShadowData.history(state.guidedAttempts),limit);
  if(!current)return '';

  const recording=phase==='record',waiting=phase==='wait',busy=phase==='check';
  const score=result?pronScore21(result):null;
  const words=result?pronAligned21(result)?.words||[]:[];
  const analysis=!result?'': '<section class="gsAnalysis" aria-live="polite">'+
   (score==null?'<b>No reliable match</b>':pronGaugeSvg21(score)+'<small>Offline sound match</small>')+
   (words.some(w=>w.status!=='uncertain')?btn('pronBreakdown21','Breakdown','soft','book'):'')+
   (words.length?'<div class="pronWords21">'+words.map((w,i)=>btn('gsWord',esc(w.word),'pronWord21 '+w.status,'',i)).join('')+'</div><small>Tap a word to compare sounds. Offline practice estimate.</small>':
    '<p>'+esc(result.zipa21.truncated?'Partial recording. Try a shorter take.':result.zipa21.issue||'Try again in a quieter place.')+'</p>')+
   (result.zipa21.ipa?'<details><summary>Detected sounds</summary><p class="ipa39">'+esc(result.zipa21.ipa)+'</p><small>ZIPA-CR Small · CC BY 4.0</small></details>':'')+'</section>';
  return header(current.title,phase?'':btn('gsHistory','Progress','link'))+'<section class="gs">'+eyebrow(current.level+' · Shadowing')+
   '<h1>'+esc(current.text)+'</h1>'+analysis+(!phase?syllables21(current.text):'')+
   '<fieldset '+(phase?'disabled':'')+'><legend>Reference · synthetic voice</legend><div class="gsRow">'+
   [.5,.75,1].map(n=>choice('gsRate',n,(n===1?'1.0':n)+'×',n===speed)).join('')+
   choice('gsLoop','',loop?'Loop on':'Loop',loop)+'</div><div class="gsRow">'+
   choice('gsPlay','a',(source==='a'?'Stop':'Play')+' A · Model',source==='a')+
   (take?choice('gsPlay','b',(source==='b'?'Stop':'Play')+' B · Me',source==='b'):'')+'</div></fieldset>'+
   '<div class="gsCapture">'+(recording?'<meter id="gsMeter" aria-label="Microphone level" min="0" max="100" value="0"></meter><b id="gsTime">30 s left</b>':
   '<p>Record up to 30 seconds for offline ZIPA feedback. Leaving deletes this take.</p>')+
   (waiting?'<p role="status">Preparing audio…</p>':busy?'<p role="status">Checking sounds offline with ZIPA…</p>':
    btn('gsRecord',recording?'Stop recording':take?'Record again':'Record','btn gsMic',recording?'stop':'mic'))+
   (!phase&&take&&!result?.zipa21.ipa?btn('gsCheck','Retry ZIPA','link'):'')+
   (error?'<p role="alert">'+esc(error)+'</p>':'')+'</div></section>';
 }
 function silence(){source='';clearSound()}
 function discard(){if(take)send('delete',{id:take});take='';result=null;}
 function saveAttempts(entries){
  const old=state.guidedAttempts;
  state.guidedAttempts=ShadowData.history(entries);
  if(persist())return true;
  state.guidedAttempts=old;return false;
 }
 function leave(){
  progress=false;
  if(!current)return true;
  if(phase==='wait'||phase==='record'){toast('Finish recording first.');return false}
  silence();discard();current=null;phase=error='';loop=false;speed=1;return true;
 }
 function back(){
  if(progress){progress=false;render();return true}

  if(!current)return false;
  if(leave())render();
  return true;
 }
 function stop(){clearInterval(tick);phase='wait';send('stop');render(false)}
 function meterTick(){
  const raw=D.meter();if(!raw)return;
  let m;try{m=JSON.parse(raw)}catch{return}
  if(!m||m.done||m.failed||m.paused)return stop();
  const meter=$('gsMeter'),time=$('gsTime');
  if(meter)meter.value=m.amp;
  if(time)time.textContent=Math.max(0,Math.ceil(30-m.seconds))+' s left';
 }
 function check(){
  phase='check';result=null;send('shadowZipa',{id:take});
 }
 function event(name,v){
  if(!current)return false;
  if(name==='shadowIpa21'){
   if(!take||v?.id!==take)return false;
   if(phase!=='check')return true;
   phase='';
   result={id:take,guided21:true,text:current.text,zipa21:cleanZipa39(v)||{issue:clean20(v.issue,180)||'Unable to analyse this take.'}};
   if(typeof recordPronBackground21==='function')recordPronBackground21(result,true);
  }else if(name==='started'&&phase==='wait'){phase='record';tick=setInterval(meterTick,120)}
  else if(name==='stopped'&&phase==='wait'){
   phase='';
   if(v.failed||v.quality||!v.id||!Number.isFinite(v.seconds)||v.seconds<.25){
    if(v.id)send('delete',{id:v.id});
    error=v.retryMessage||'Try again and speak clearly into the microphone.';
    }else{
    discard();take=v.id;check();
    saveAttempts([{lesson:current.id,time:Date.now(),seconds:Math.min(30,v.seconds)},...ShadowData.history(state.guidedAttempts)]);
   }
  }else if(name==='error'){
   source='';error=String(v);if(phase==='wait'||phase==='check')phase='';
  }else if(name==='suspended'){
   source='';if(phase==='record')stop();return false;
  }else if(name==='playEnd')source='';
  else if(name==='playing')return true;
  else return false;
  render(false);return true;
 }
 function play(key){
  silence();source=key;
  if(key==='a')send('shadowReference',{asset:current.audio_asset,speed,loop});
  else send('play',{id:take,speed});
 }
 function action(a,v){
  if(a==='gsHistory'&&!phase){silence();progress=true;limit=10;render();return true}
  if(progress){
   if(a==='gsMore'){limit+=10;render(false);return true}
   if(a==='gsClear'){
    sheet('Clear shadowing history?','<p>Remove guided attempt dates and durations for this learner? Other practice history is unchanged.</p>',
     btn('gsConfirmClear','Clear history','btn danger')+btn('dismiss','Cancel','link'));return true;
   }
   if(a==='gsConfirmClear'){if(saveAttempts([])){hide();render()}return true}
   if(a==='gsRepeat'){
    const next=(rows||[]).find(r=>r.id===v);
    if(next&&leave()){current=next;render()}return true;
   }
  }
  if(a==='gsLesson'&&!current){const next=(rows||[]).find(r=>r.id===v);if(next){current=next;render()}return true}
  if(current&&(a==='sylSlow21'||a==='sylHear21')){
   if(!phase){
    if(source){source='';render(false)}
    playSyllableWord21(a,v);
   }
   return true;
  }
  if(current&&result&&a.startsWith('pron')){
   if(phase)return true;
   source='';
   return pronAction(a,v,null,result);
  }
  if(!current||!a.startsWith('gs'))return false;
  if(phase&&!(phase==='record'&&a==='gsRecord'))return true;
  error='';
  if(a==='gsWord'&&result){
   const w=pronAligned21(result)?.words[Number(v)];
   if(!w)return true;
   silence();render(false);
   pronWordSheet21(result,w,Number(v));
   return true;
  }
  if(a==='gsRate'||a==='gsLoop'){
   if(a==='gsLoop')loop=!loop;else speed=Number(v);
   if(source==='a')play('a');
  }else if(a==='gsPlay'){
   if(source===v)silence();else if(v==='a'||take)play(v);
  }else if(a==='gsRecord'||a==='gsRetry'){
   if(a==='gsRecord'&&phase==='record'){stop();return true}
   hide();silence();phase='wait';send('record',{seconds:30,captions:false,autoFinish:false,captureVad:'shadowing'});
  }else if(a==='gsCheck'&&take){
   silence();check();
  }
  render(false);return true;
 }
 return {lessons,view,action,event,back,leave};
})();
