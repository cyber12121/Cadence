// Live call UI & session controller (extracted from app.js)
function liveScreen(){
 const own=liveTask.own,esl=own?null:activeEslTopic23();
 const stageTitle=liveTask.role==='mistake'?(liveTask.mistake28?.tag||'Mistake coach'):liveTask.role==='sound'?'Pronunciation coach':(own?.title||esl?.title||C.scenes[state.goal][liveScene]||'Live speaking');
 if(call){
  if(!call.active){
   const opening=esl?.questions?.[0]||own?.title||C.scenes[state.goal][liveScene]||'Connecting to Gemini…';
   return '<div class="speakStage"><div class="speakTop">'+circle('hangup','Cancel','close')+
    '<div class="speakTopTitle">'+ic('sound',18)+'<span>'+esc(stageTitle)+'</span></div>'+
    '<span aria-hidden="true"></span>'+'</div>'+
    '<div class="speakCanvas"><div class="speakBubble is-coach"><p class="speakBubbleText">'+esc(opening)+'</p>'+
    '<p class="speakBubbleSub">Connecting to Gemini… Allow microphone access if prompted.</p></div>'+
    '<div class="speakBubble is-user"><span class="speakDots" aria-hidden="true"><i></i><i></i><i></i></span></div></div>'+
    '<div class="speakDock"><button type="button" class="speakMicBtn is-waiting" data-a="hangup" aria-label="Cancel connection"><span class="speakMicSpin"></span></button>'+
    '<small class="speakConsent">Tap spinner to cancel</small></div></div>';
  }
  const closing=call.closing;
  return '<div class="speakStage"><div class="speakTop">'+circle('hangup','End call now','close')+
   '<div class="speakTopTitle">'+ic('sound',18)+'<span>'+esc(stageTitle)+'</span></div>'+
   (call.lesson?.eslTopic&&!closing?'<span class="pill" id="eslCountPill">0/'+call.lesson.eslTopic.questions.length+'</span>':'')+
   '<span class="pill" id="callTime">00:00</span>'+'<span aria-hidden="true"></span>'+'</div>'+
   '<div class="speakStatusRow"><small id="callState" role="status"></small><small id="micState"></small></div>'+
   '<small id="paceHint" hidden></small><span id="liveIcon" hidden></span>'+
   (closing?'':'<div id="liveMeter" aria-hidden="true">'+'<i></i>'.repeat(18)+'</div>')+
   (liveTask.mock&&!closing?mockCard():'')+
   (!liveTask.mock&&!closing&&liveTask.seconds?'<small id="liveAim" class="liveAim"></small>':'')+
   '<div class="speakCanvas" id="liveChatCanvas" aria-label="Live captions">'+
   '<div class="speakChatLog" id="liveChatLog"></div></div>'+
   '<div class="speakDock">'+(closing?btn('hangup','Skip to review','btn alt','arrow'):
    '<div class="speakDockRow"><span aria-hidden="true"></span>'+
    (call.lesson.manualTurn28?
     '<button type="button" class="speakMicBtn" id="liveTurn28" data-a="liveTurn28" aria-label="Speak">'+ic('mic',30)+'</button>':
     '<button type="button" class="speakMicBtn is-recording" data-a="mute" id="mute" aria-label="Mute microphone">'+ic('mic',30)+'</button>')+
    '<button type="button" class="speakSideBtn" data-a="finishCall" aria-label="'+(liveTask.noHistory?'Finish':'Finish &amp; review')+'" title="'+(liveTask.noHistory?'Finish':'Finish &amp; review')+'">'+ic('tick',22)+'</button></div>')+'</div></div>';
 }
 if(liveTask.dayStep)return DayFlow.preview(liveTask);
 if(liveTask.role==='mistake')return mistakeSetup28();
 if(liveTask.role==='sound')return voiceSetup28();
 const openingPrompt=esl?.questions?.[0]||own?.text||C.scenes[state.goal][liveScene];
 return '<div class="speakStage"><div class="speakTop">'+circle('back','Back','close')+
  '<div class="speakTopTitle">'+ic('sound',18)+'<span>'+esc(stageTitle)+'</span></div>'+
  circle('liveGear','Speaking options','settings')+'</div>'+
  '<div class="speakCanvas">'+
  '<div class="speakBubble is-coach"><p class="speakBubbleText">'+esc(openingPrompt)+'</p>'+
  (esl?'<p class="speakBubbleSub">Guided Q&amp;A · '+esc(esl.category)+' · '+esl.questions.length+' questions · '+esc(liveLevel)+'</p>':'')+
  '<div class="speakBubbleTools">'+
  '<button type="button" class="speakIconBtn" data-a="say" data-v="'+esc(openingPrompt)+'" aria-label="Listen" title="Listen">'+ic('sound',19)+'</button>'+
  (!own?'<button type="button" class="speakIconBtn" data-a="nextScene" aria-label="Shuffle topic" title="Shuffle topic">'+ic('shuffle',19)+'</button>':'')+
  (esl?'<button type="button" class="speakIconBtn" data-a="browseLive23" aria-label="Choose topic" title="Choose topic">'+ic('book',19)+'</button>':'<button type="button" class="speakIconBtn" data-a="liveRoles24" aria-label="Role-plays" title="Role-plays">'+ic('chat',19)+'</button>')+
  '</div></div></div>'+
  '<div class="speakDock">'+(googleReady?
   '<p class="speakConsent">Google receives your voice, topic and level.'+(!esl&&shareCall&&shareable()?' Tutor memory is included.':'')+' Open options for settings or preview.</p>'+
   '<button type="button" class="speakMicBtn" data-a="startLive" aria-label="Start live speaking">'+ic('mic',32)+'</button>'+
   '<small class="speakConsent">'+(own?.first?'Tap mic to speak first':'Tap mic to start · Gemini speaks first')+'</small>':
   btn('recommended22','Recommended settings','btn alt','tick')+googleKeyButtons())+'</div></div>';
}
function updateCall(connected=false){
 if(!call?.active)return;
 if(connected)render();
 if(call.lesson?.eslTopic&&!call.closing&&$('eslCountPill')&&(connected||call.lastCount31!==call.chars)){
  call.lastCount31=call.chars;
  const t=call.lesson.eslTopic,p=eslProgress31(t,call.turns);
  $('eslCountPill').textContent=p.answered.size+'/'+t.questions.length;
 }
 if(call.lesson?.mock&&!call.closing){
  const remaining=mockTimes[call.part||0]-Math.floor((Date.now()-(call.partSince||call.since))/1000);
  $('partTime').textContent=remaining>0?clock(remaining)+' suggested time left':'Wrap up when ready';
 }
 const elapsed=Math.floor(((call.finishedAt||call.reconnecting||Date.now())-call.since)/1000);
 $('callTime').textContent=clock(elapsed);
 if(!call.closing&&!liveTask.mock&&liveTask.seconds&&$('liveAim')){
  const batch=call.lesson?.batch36,n=call.practiceChecks?.size||0;
  $('liveAim').textContent=batch?(n>=batch.length?'Round complete. End call to review.':category36(batch[n])+' / '+(n+1)+' of '+batch.length):elapsed>=liveTask.seconds?'Time goal reached. Wrap up when ready.':clock(liveTask.seconds-elapsed)+' to your time goal';
 }
 if(!call.closing&&!liveTask.check){
  const waiting=!call.captions.output||call.pendingTurn||call.speaking||call.manualSpeaking||Date.now()<call.helpAfter;
  for(const button of $('app').querySelectorAll?.('[data-a="clarify"]')||[])button.disabled=waiting;
 }
 const turnButton=call.lesson?.manualTurn28&&!call.closing?$('liveTurn28'):null;
 if(turnButton){
  const turnLabel=call.manualSpeaking?'Done speaking':'Speak';
  turnButton.className='speakMicBtn'+(call.manualSpeaking?' is-recording':'');
  turnButton.setAttribute?.('aria-label',turnLabel);
  turnButton.setAttribute?.('title',turnLabel);
  turnButton.innerHTML=call.manualSpeaking?ic('stop',28):ic('mic',30);
  turnButton.disabled=!!(call.reconnecting||call.muted||!call.manualSpeaking&&!call.canStartTurn());
 }
 const label=call.manualSpeaking&&!call.reconnecting&&!call.closing?'Your turn · Take your time':turnState(call),hint=paceHint(call);
 if($('callState').textContent!==label)$('callState').textContent=label;
 const cue=$('paceHint');
 if(cue){cue.hidden=!hint;if(cue.textContent!==hint)cue.textContent=hint}
 if(call.reconnecting){
  $('micState').textContent='Microphone paused · Attempt '+call.retries+' of 2';
  for(const el of $('app').querySelectorAll?.('[data-a="mute"],[data-a="clarify"],[data-a="mockNext"]')||[])el.disabled=true;
  return;
 }
 $('micState').textContent=(call.muted?'Mic off':turnButton&&!call.manualSpeaking?'Mic waiting for Speak':call.lesson?.own?.first&&!call.turns.length?'Mic on · You start':'Mic on')+(call.endingSoon?' · Session ending soon':call.speaking&&!call.muted&&!turnButton?' · Speak to interrupt':'');
 $('liveIcon').className=call.speaking?'speaking':call.muted?'muted':label==='You’re speaking'?'learner':label==='Partner thinking…'?'thinking':'';
 const mute=$('mute');
 if(!call.closing&&mute&&mute.dataset.muted!==String(call.muted)){
  mute.dataset.muted=String(call.muted);
  mute.className='speakMicBtn '+(call.muted?'is-muted':'is-recording');
  mute.setAttribute?.('aria-label',call.muted?'Unmute microphone':'Mute microphone');
  mute.innerHTML=ic('mic',30);
 }
 renderLiveChat();
}
function renderLiveChat(){
 const log=$('liveChatLog');
 if(!log||!call?.active)return;
 const hidePartner=(liveTask.role==='listen'||liveTask.dayStep?.key==='listen')&&!call.showText&&!call.closing;
 const waiting=!call.captions.output||call.pendingTurn||call.speaking||call.manualSpeaking||Date.now()<call.helpAfter;
 const turns=Array.isArray(call.turns)?call.turns.filter(t=>t&&(t.who==='output'||t.who==='input')&&typeof t.text==='string'&&t.text.trim()):[];
 const stateLabel=call.manualSpeaking&&!call.reconnecting&&!call.closing?'Your turn · Take your time':turnState(call);
 const showCoachDots=!call.closing&&!call.reconnecting&&stateLabel==='Partner thinking…';
 const showUserDots=!call.closing&&!call.reconnecting&&stateLabel==='You’re speaking'&&(!turns.length||turns[turns.length-1].who!=='input');
 const key=turns.length+':'+call.chars+':'+(hidePartner?1:0)+':'+(call.closing?1:0)+':'+(waiting?1:0)+':'+(call.reconnecting?1:0)+':'+(showCoachDots?1:0)+':'+(showUserDots?1:0);
 if(call._chatKey===key&&log.children?.length)return;
 const canvas=$('liveChatCanvas');
 const nearBottom=!canvas||canvas.scrollHeight-canvas.scrollTop-canvas.clientHeight<96;
 const prevLen=call._chatLen||0;
 call._chatKey=key;call._chatLen=turns.length;
 const tools=!call.closing&&!liveTask.check?'<div class="speakBubbleTools" role="group" aria-label="Ask your partner for help">'+
  '<button type="button" class="speakIconBtn" data-a="clarify" data-v="slower" aria-label="Repeat slowly" title="Repeat slowly"'+(waiting||call.reconnecting?' disabled':'')+'>'+ic('sound',19)+'</button>'+
  '<button type="button" class="speakIconBtn" data-a="clarify" data-v="'+(call.lesson?.eslTopic?'next':liveTask.role==='sound'?'model':'rephrase')+'" aria-label="'+(call.lesson?.eslTopic?'Next question':liveTask.role==='sound'?'Model again':'Rephrase')+'" title="'+(call.lesson?.eslTopic?'Next question':liveTask.role==='sound'?'Model again':'Rephrase')+'"'+(waiting||call.reconnecting?' disabled':'')+'>'+ic(call.lesson?.eslTopic?'arrow':'refresh',19)+'</button>'+
  ((liveTask.role==='listen'||liveTask.dayStep?.key==='listen')&&!call.showText?'<button type="button" class="speakIconBtn" data-a="showListening" aria-label="Reveal partner captions" title="Reveal partner captions">'+ic('book',19)+'</button>':'')+
  '</div>':'';
 let lastCoach=-1,lastUser=-1;
 for(let i=0;i<turns.length;i++){if(turns[i].who==='output')lastCoach=i;else if(turns[i].who==='input')lastUser=i;}
 const rows=[];
 if(!turns.length){
  rows.push('<div class="speakBubble is-coach"><p class="speakBubbleText" id="theirWords">'+esc(hidePartner?'Listen for the main idea.':call.captions.output||'Waiting for Gemini…')+'</p>'+tools+'</div>');
  if(call.lesson?.own?.first)rows.push('<div class="speakBubble is-user"><p class="speakBubbleText" id="myWords">Your words will appear here.</p></div>');
 }else{
  for(let i=0;i<turns.length;i++){
   const t=turns[i],isCoach=t.who==='output';
   const text=isCoach&&hidePartner?'Listen for the main idea.':t.text.trim();
   const idAttr=i===lastCoach?' id="theirWords"':i===lastUser?' id="myWords"':'';
   rows.push('<div class="speakBubble '+(isCoach?'is-coach':'is-user')+'"><p class="speakBubbleText"'+idAttr+'>'+esc(text)+'</p>'+(i===lastCoach?tools:'')+'</div>');
  }
  if(lastCoach<0)rows.unshift('<div class="speakBubble is-coach"><p class="speakBubbleText" id="theirWords">'+esc(hidePartner?'Listen for the main idea.':'Waiting for Gemini…')+'</p>'+tools+'</div>');
 }
 if(showCoachDots)rows.push('<div class="speakBubble is-coach" aria-label="Gemini thinking"><span class="speakDots" aria-hidden="true"><i></i><i></i><i></i></span></div>');
 else if(showUserDots)rows.push('<div class="speakBubble is-user" aria-label="Listening"><span class="speakDots" aria-hidden="true"><i></i><i></i><i></i></span></div>');
 const latestCoachText=hidePartner?'Listen for the main idea.':(lastCoach>=0?turns[lastCoach].text.trim():call.captions.output||'Waiting for Gemini…');
 const latestUserText=lastUser>=0?turns[lastUser].text.trim():call.captions.input||'Your words will appear here.';
 log.innerHTML=rows.join('');
 const theirEl=$('theirWords'),myEl=$('myWords');
 if(theirEl&&theirEl.textContent!==latestCoachText)theirEl.textContent=latestCoachText;
 if(myEl&&myEl.textContent!==latestUserText)myEl.textContent=latestUserText;
 if(canvas&&(nearBottom||turns.length>prevLen))canvas.scrollTop=canvas.scrollHeight;
}
function updateMicLevel(level,reset=false){
 const meter=$('liveMeter');
 if(!meter||!meter.children.length||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 if(reset){
  for(const bar of meter.children)bar.style.transform='scaleY(.12)';
  return;
 }
 const bar=meter.firstElementChild;
 bar.style.transform='scaleY('+(.12+.88*Math.sqrt(level))+')';
 meter.appendChild(bar);
}
function startLive(test,model=state.liveModel,prompt='',sample=''){
 if(!googleReady||call||(!test&&page!=='live'))return;
 if(!test&&!requestAllowed8(true)){
  const t=activeEslTopic23();
  if(t)sheet('Live limit reached','<p>Continue with device speech and save your answers for a later review.</p>',btn('deviceStart31','Choose device voice','btn','sound')+btn('dismiss','Back','link'));
  return;
 }
 if(!test&&recoveredDraft){showRecovery();return}
 if(!test&&liveTask.mock)liveTask.repeat=seePaper('speaking',liveLevel,liveTask.form);
 clearSound();
 const esl=test||liveTask.own||liveTask.check||liveTask.mock||liveTask.role||liveTask.episode?null:activeEslTopic23();
 if(esl&&liveTask.limit31)esl.questions=esl.questions.slice(0,liveTask.limit31);
 call=new GeminiLive({test,model,command:send,
  lesson:test?null:{coaching10:liveTask.dayStep||liveTask.check||liveTask.noHistory||!state.studio.enabled?'':state.studio.prompt,prefs:state.prefs,word:liveWord,memory:!esl&&!liveTask.check&&!liveTask.noHistory&&shareCall&&shareable()?conciseMemory(profile(),false):'',mode:['sound','mistake'].includes(liveTask.role)?'instant':esl||liveTask.check||liveTask.role||state.prefs.style==='examiner'?'end':state.coaching,level:liveLevel,goal:state.goal,...liveTask,eslTopic:esl,scene:liveTask.own?.title||esl?.title||C.scenes[state.goal][liveScene]},
  update:updateCall,onLevel:updateMicLevel,ended:(message,session)=>{
   call=null;shareCall=false;shareReport=false;
   if(test&&(prompt||sample)){
     if(session.answer?.trim())pickerDone('modelAnswer',{model,answer:session.answer.trim()});
     else pickerDone('error',message||'Test cancelled.');
     return;
    }
   if(test){hide();if(message?.includes('Live connected')){testedLive=model;if(!state.prefs.testedGoogle)savePreferences({testedGoogle:true});render(false)}}
   else if(session.lesson?.noHistory){
    render();
    mistakeDone28(session,message);
    return;
   }
   else{
    let captured=closeConversation(session);
    if(!captured)captured=recoverTape20(session);
    if(captured&&!message&&session.active&&page==='report'&&!item?.ai&&!item?.flagged&&!item?.check&&!item?.mock&&
       transcriptReady20(item)&&state.reportProvider!=='nvidia'&&hasKey(state.reportProvider)&&selectedModel(state.reportProvider)&&allowance8(false).left>0){
     render();
     reviewConsent(state.reportProvider);
     return;
    }
    if(!captured&&session.draftId&&session.lesson?.prefs?.liveTape20)send('delete',{id:session.draftId});
    if(!captured&&session.active&&!message)message='No learner captions to review.';
    render();
    if(message&&captured&&session.active&&!session.finishedAt&&!session.lesson.check&&!session.lesson.role&&isDraft()){
     sheet('Conversation interrupted',issue22(message)+'<small>Save this conversation to History to preview an excerpt for the next call.</small>',
      btn('liveResumeDraft28','Save and preview continuation','btn','arrow')+btn('dismiss','Review captions','link'));
     return;
    }
   }
   if(message&&connectionAdvice22(message)){
    feel('warn');
    sheet(session.active?'Call ended':'Couldn’t connect',issue22(message),btn('dismiss',page==='report'?'Review session':'Back','btn')+(page==='live'?(esl?btn('deviceStart31','Continue on device','link','sound'):btn('type28','Type instead','link')):''));
   }else if(message&&!test&&page==='live')recordingFailure28(message);
   else if(message)toast(message);
  }});
 call.testPrompt=prompt;
 if(test&&sample){call.dictation=true;call.captionSample=sample}
 if(test)sheet('Testing Gemini Live','<p>Testing '+esc(model)+'. Your microphone stays off.</p>',btn('hangup','Cancel','btn alt'));
 else render();
 call.start();
}
