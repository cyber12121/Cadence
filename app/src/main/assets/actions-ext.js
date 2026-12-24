// Domain action sub-dispatchers (extracted from app.js)
function actHistoryAndDelete(a,v){
 switch(a){
 case 'moreHistory':progressTab='history';historySize=Math.max(50,(document.querySelectorAll?.('[data-history-id]')?.length||historySize)+50);render(false);return true;
 case 'histSelect':historySelecting=!historySelecting;if(!historySelecting)selectedHistoryIds.clear();updateHistorySelection();return true;
 case 'histDelete':
  pendingHistoryDelete=state.log.filter(r=>selectedHistoryIds.has(String(r.id)));
  if(pendingHistoryDelete.length)sheet(pendingHistoryDelete.length===1?'Delete this session?':'Delete '+pendingHistoryDelete.length+' sessions?', '<p>This removes the selected sessions, their reports and any saved recordings from this device.</p>',btn('histDeleteNow','Delete','btn danger')+btn('dismiss','Cancel','btn alt'));
  return true;
 case 'histDeleteNow':{
  const removed=new Set(pendingHistoryDelete.filter(r=>state.log.includes(r)));
  if(!removed.size){hide();return true}
  const prefixes=[...removed].map(r=>r.id+':');
  const old=state.log,grades=state.journal.reviews;
  state.log=old.filter(r=>!removed.has(r));
  state.journal.reviews=grades.filter(g=>!prefixes.some(prefix=>g.key.startsWith(prefix)));
  if(!DayFlow.removeSessions(removed)){state.log=old;state.journal.reviews=grades;return true}
  if(removed.has(unsavedReport))unsavedReport=null;
  if(removed.has(item))item=null;
  for(const r of removed)if(!isFeedback(r)&&(r.mode!=='live'||r.audio))send('delete',{id:r.id});
  pendingHistoryDelete=[];historySelecting=false;selectedHistoryIds.clear();hide();render(false);return true}
 case 'histFilter':historySelecting=false;selectedHistoryIds.clear();if(['all','live','guided'].includes(v)){historyFilter=v;historySize=5;render(false);}else if(v==='speaking'){historyFilter='all';historySize=5;render(false);}return true;
 case 'progressSeg':historySelecting=false;selectedHistoryIds.clear();if(['overview','mistakes','history'].includes(v)){progressTab=v;render(false)}return true;
 case 'allSessions':case 'seeHistory':
  if(a==='allSessions'){historyFilter='all';historySize=5;go('progress');progressTab='history';render(false)}
  else{progressTab='history';render(false)}
  $('sessionHistory')?.scrollIntoView?.();return true;
 case 'filter':historySize=5;filter=+v;render(false);return true;
 case 'history':if(historySelecting&&page==='progress'&&progressTab==='history'){toggleHistoryRow(v);return true}shareReport=false;reviewError='';openSession(v);return true;
 case 'remove':
  if(isFeedback(item))sheet('Delete feedback?','<p>Remove the imported reply and its learning points from Cadence.</p>',btn('removeNow','Delete feedback','btn danger')+btn('dismiss','Cancel','btn alt'));
  else sheet('Delete this session?','<p>This removes its report and any recording from this device.</p>',btn('removeNow','Delete session','btn danger')+btn('dismiss','Cancel','btn alt'));
  return true;
 case 'removeNow':{
  const old=state.log,grades=state.journal.reviews;
  state.log=old.filter(x=>x!==item);
  state.journal.reviews=grades.filter(g=>!g.key.startsWith(item.id+':'));
  if(!DayFlow.removeSessions([item])){state.log=old;state.journal.reviews=grades;return true}
  if(unsavedReport===item)unsavedReport=null;
  if(!isFeedback(item)&&(item.mode!=='live'||item.audio))send('delete',{id:item.id});
  item=null;go('progress');return true}
 default:return false;
 }
}
function actLiveAndMistakes(a,v){
 switch(a){
 case 'repeatLive':if(item.role==='sound'){startVoice28(voiceIndex28(item));return true}if(item.role){openRole(item.role);return true}liveTask={adaptive:!!(item.adaptive||item.esl23?.id),own:item.own,text:item.text||'',slot:-1};liveWord='';shareCall=state.sharing.google;
  liveLevel=item.level;state.goal=item.goal;liveScene=Math.max(0,C.scenes[item.goal].indexOf(item.prompt));
  if(item.esl23?.id&&eslTopicById(item.esl23.id)){const chosen=eslTopicById(item.esl23.id);liveKind23=chosen.kind;liveCat23='';liveTopic23=chosen.id;liveQ23=0}
  liveFrom='progress';go('live');return true;
 case 'removeWord':liveWord='';render(false);return true;
 case 'ownTopic':openTopic();return true;
 case 'saveTopic':saveTopic();return true;
 case 'clearTopic':
  if(page==='live'){delete liveTask.own;delete liveTask.text;delete liveTask.resume}
  else lesson=C.lesson(learningState(),lesson.mode,{seconds:lesson.seconds,theme,slot:lesson.slot,override:{prep:lesson.prep}});
  render();return true;
 case 'solo':soloPractice();return true;
 case 'speakGear':openSpeakGear();return true;
 case 'liveGear':openLiveGear();return true;
 case 'wordCall':startVoice28(2,soundHistory()[+v]?.label);return true;
 case 'live':liveTask={};liveWord='';shareCall=state.sharing.google;liveFrom=page;liveScene=Math.floor(Math.random()*C.scenes[state.goal].length);liveLevel=state.level;go('live');return true;
 case 'liveRoles24':liveRolesSheet24();return true;
 case 'nextScene':liveScene=(liveScene+1)%C.scenes[state.goal].length;pickLive23(liveKind23,liveCat23,true);render(false);return true;
 case 'liveKind23':if(['topic','grammar'].includes(v)){liveKind23=v;liveCat23='';pickLive23(v,'',false);render(false)}return true;
 case 'browseLive23':openLiveBrowser23();return true;
 case 'browseKind23':if(['topic','grammar'].includes(v)){liveKind23=v;liveCat23='';liveBrowseCat23='';liveQuery23='';pickLive23(v,'',false);renderLiveBrowser23()}return true;
 case 'browseCat23':liveBrowseCat23=v;renderLiveBrowser23();return true;
 case 'pickTopic23':{const chosen=eslTopicById(v);if(chosen){liveKind23=chosen.kind;liveCat23=chosen.category;liveTopic23=chosen.id;liveQ23=0}hide();render(false);return true}
 case 'pickQ23':{const t=ensureLiveItem23();const qi=+v;if(t&&Number.isInteger(qi)&&qi>=0&&qi<t.questions.length){liveQ23=qi;render(false)}return true}
 case 'startLive':startLive(false);return true;
 case 'testGoogle':startLive(true);return true;
 case 'allLive36':startRound36(dayTargets36(selectedMistakeRows36()));return true;
 case 'todayRevQuiz':startRevisionQuiz36(todayRevisionItems(v));return true;
 case 'todayRevLive':startRound36(reviewTargets36(todayRevisionItems(v)));return true;
 case 'dayWordLive36':startDayWordLive36(v);return true;
 case 'skillLive22':{const target=skillTargets22().find(row=>row.key===v);if(target)startMistakeLive28(target.task);return true}
 case 'dayWordDetail36':dayWordDetail36(v);return true;
 case 'hearDayWord36':{const w=dayWords36(selectedMistakeRows36()).find(w=>w.key===v);if(w)send('speak',{text:w.phrase});return true}
 case 'quizDayWord36':startDayQuiz36(v);return true;
 case 'practiceDay36':startDayQuiz36();return true;
 case 'chapterQuiz36':{const [tab,ch]=String(v||'').split('||');if(tab&&ch)startChapterQuiz36(tab,ch);return true}
 case 'moreDayQuiz36':startNextMistakeBatch36();return true;
 case 'masterMistake36':{if(v){const next=!isMistakeMastered36(v);setMistakeMastered36(v,next);hide();render(false);toast(next?'Marked as mastered':'Moved back to active');}return true}
 case 'mistakeViewMode36':if(v==='active'||v==='mastered'){mistakeViewMode36=v;render(false);}return true;
 case 'answerDay36':showDayQuestion36(Number(v));return true;
 case 'nextDayQuestion36':if(dayRound36?.answered&&dayRound36.index+1<dayRound36.questions.length){dayRound36.index++;dayRound36.answered=false;showDayQuestion36()}return true;
 case 'toggleMistakeSearch':{
  mistakeSearchOpen=!mistakeSearchOpen;
  const input=$('mistakeSearch');
  $('mistakeSearchBar').hidden=!mistakeSearchOpen;
  $('app').querySelector('[data-a=toggleMistakeSearch]').setAttribute('aria-expanded',String(mistakeSearchOpen));
  if(mistakeSearchOpen)input.focus();
  else{input.value=mistakeQuery='';filterMistakeCards()}
  return true}
 case 'expandMistakeDay':
  if(v){
   expandedMistakeDays.add(v);
   const box=$('mistakeCards')?.querySelector('[data-mistake-group="'+v+'"]');
   if(box){box.classList.add('is-expanded');box.querySelector('.nbShowMore')?.remove();}
  }
  return true;
 case 'progressMistake36':
  if(progressMistakeTabs.some(([key])=>key===v)){progressMistakeTab=v;render(false);
   const selected=$('app').querySelector?.('.yesterdayMistakeTabs [aria-pressed=true]');
   selected?.focus({preventScroll:true});selected?.scrollIntoView?.({block:'nearest',inline:'nearest'})}
  return true;
 case 'grammarBank36':grammarBank36(Math.max(0,Number(v)||0));return true;
 case 'historicalMistake36':if(v)historicalMistake36(v);return true;
 case 'mistakeJump36':{
  const idx=Number(v);
  if(activeMistakeNav36&&Number.isInteger(idx)&&activeMistakeNav36.queue[idx])openMistakeQueueItem36(activeMistakeNav36.queue[idx]);
  return true;}
 case 'mistakeNext36':{
  const nxt=nextMistakeNav36();
  if(!nxt){hide();return true;}
  openMistakeQueueItem36(nxt);
  return true;}
 case 'startGrammarQuiz10':{
  const grammar=learningState().log.flatMap(r=>grammarMistakes36(r).map(({fix})=>({...fix,time:r.time}))).filter(fix=>!isMistakeMastered36(mistakeItemId36('grammar',fix)));
  if(grammar.length)startRevisionQuiz36({grammar,words:[]},'',{scopeLabel:'Grammar'});
  else toast('No active grammar corrections right now.');
  return true;}
 case 'startGrammarLive10':{
  const grammar=learningState().log.flatMap(r=>grammarMistakes36(r).map(({fix})=>fix));
  const targets=reviewTargets36({grammar,words:[]},{limit:5});
  if(targets.length)startRound36(targets);
  else toast('No active grammar corrections right now.');
  return true;}
 case 'vocabFlip10':vocabCardOpen10=!vocabCardOpen10;render(false);return true;
 case 'vocabMaster10':{
  if(v){setMistakeMastered36(v,true);vocabCardOpen10=false;render(false);toast('Marked as mastered');}
  return true;}
 case 'vocabStep10':{
  const words=vocabDeck10();
  if(words.length){vocabCardIndex10=(vocabCardIndex10+(Number(v)||1)+words.length)%words.length;vocabCardOpen10=false;render(false);}
  return true;}
 case 'vocabSpeak10':{
  const words=vocabDeck10();
  if(!words.length){toast('No saved vocabulary yet.');return true;}
  const idx=((vocabCardIndex10%words.length)+words.length)%words.length;
  const batch=reviewTargets36({grammar:[],words:words.slice(idx,idx+5)});
  if(batch.length)startRound36(batch);
  return true;}
 case 'openMyVocab10':myVocabDraft10.preview=null;myVocabDraft10.error='';openMyVocabSheet10();return true;
 case 'myVocabProvider10':if($('myVocabInput'))myVocabDraft10.text=$('myVocabInput').value;if(validProvider(v))myVocabDraft10.provider=v;myVocabDraft10.error='';openMyVocabSheet10();return true;
 case 'myVocabKey10':{if($('myVocabInput'))myVocabDraft10.text=$('myVocabInput').value;const p=validProvider(v)?v:myVocabProvider10();hide();send(p==='google'?'googleKey':p==='opencode'?'opencodeKey':'nvidiaKey');return true;}
 case 'myVocabFormat10':{
  if($('myVocabInput'))myVocabDraft10.text=$('myVocabInput').value;
  const raw=(myVocabDraft10.text||'').trim();
  if(!raw){myVocabDraft10.error='Paste at least one word or phrase first.';openMyVocabSheet10();return true;}
  const p=myVocabProvider10(),model=selectedModel(p);
  if(!hasKey(p)){myVocabDraft10.error='Add your '+providerName(p)+' API key first.';openMyVocabSheet10();return true;}
  if(!model){myVocabDraft10.error='Choose a '+providerName(p)+' text model in Settings first.';openMyVocabSheet10();return true;}
  requested='myVocab10';showBusy('Formatting with '+providerName(p));
  send('liveReview',{provider:p,model,myVocab10:true,text:'Learner level: '+state.level+'\nPasted vocabulary:\n'+raw.slice(0,4000),fallbacks:readyFallbacks(p,model)});
  return true;}
 case 'myVocabSaveRaw10':{if($('myVocabInput'))myVocabDraft10.text=$('myVocabInput').value;saveMyVocabItems10(parseRawVocab10(myVocabDraft10.text));return true;}
 case 'myVocabDropPreview10':{const idx=+v;if(Array.isArray(myVocabDraft10.preview)&&idx>=0&&idx<myVocabDraft10.preview.length){myVocabDraft10.preview.splice(idx,1);openMyVocabSheet10();}return true;}
 case 'myVocabCommit10':if(Array.isArray(myVocabDraft10.preview))saveMyVocabItems10(myVocabDraft10.preview);return true;
 case 'myVocabDelete10':{
  const idx=+v,mine=cleanMyVocab10(state.myVocab);
  if(idx>=0&&idx<mine.length){const old=state.myVocab;mine.splice(idx,1);state.myVocab=mine;if(!persist()){state.myVocab=old;return true;}render(false);toast('Removed from My vocab.');}
  return true;}
 default:return false;
 }
}
function actBackupAndData(a,v){
 switch(a){
 case 'plainWarning':sheet('Export readable text?','<p>Anyone with the JSON file can read your transcripts, reports and learning profile.</p>',btn('export','Export plain JSON','btn')+btn('dismiss','Cancel','btn alt'));return true;
 case 'verify10':verifyOnly10=true;hide();backup('import');return true;
 case 'autoStop':send('autoStop');return true;
 case 'autoNow':send('autoNow');return true;
 case 'autoSetup':case 'protectedExport':case 'export':case 'import':hide();backup(a);return true;
 case 'restore':{
  if(!importData)return true;
  const old=state;state=importData;
  try{initJournal();if(!persist('replace'))throw Error()}
  catch(e){state=old;discardImport21();hide();toast('Restore failed. Your existing progress is unchanged.');return true}
  forgetCheckpoint();unsavedReport=item=importData=null;shareCall=shareReport=false;prune();resetNavigation();applyAccent();go('progress');return true}
 case 'reset':sheet('Clear personal data?','<p>This deletes this learner’s recordings, reports, exam results, practice goals and saved API keys. Other learners and the device reminder are unchanged. Automatic backup stops and local restore points are removed. External backup files and provider accounts are unaffected.</p>',btn('erase','Clear this learner’s data','btn danger')+btn('dismiss','Cancel','btn alt'));return true;
 case 'erase':picker=null;catalog.google=[];catalog.nvidia=[];catalog.opencode=[];{const old=state;state=defaults();if(!persist('replace')){state=old;return true}}shareCall=shareReport=false;forgetCheckpoint();unsavedReport=item=importData=null;prune();resetNavigation();applyAccent();send('forgetNvidia');send('forgetOpencode');send('forgetGoogle');go('home');return true;
 default:return false;
 }
}
