'use strict';
// Keep only completion evidence in the journal. Rebuild prompts from eligible
// sessions, so deleting a correction or resetting memory also removes its text.
const DayFlow=(()=>{
 const keys=['review','learn','live','surprise','grammar','listen','retry'];
 const today=()=>C.dateKey(Date.now());
 function clean(raw){
  const date=today(),steps=[];
  if(raw?.date===date&&Array.isArray(raw.steps)){
   for(const key of keys){
    const s=raw.steps.find(x=>x?.key===key);
    if(!s||!['done','skipped'].includes(s.status))continue;
    steps.push({key,status:s.status,minutes:Number.isInteger(s.minutes)?Math.min(60,Math.max(0,s.minutes)):0,
     sessionId:typeof s.sessionId==='string'&&/^[a-f0-9]{32}$/.test(s.sessionId)?s.sessionId:''});
   }
  }
  const ids=raw?.date===date&&Array.isArray(raw.ids)?raw.ids.filter(id=>typeof id==='string'&&id.length<80).slice(0,6):[];
  return {date,steps,ids};
 }
 function config(){
  const p=state.prefs;
  return {difficulty:state.journal.dayDifficulty,minutes:p.minutes,focus:p.dayFocus||'fluency',level:state.level,goal:state.goal,
   target:p.dayTarget||C.levels[Math.max(3,Math.min(5,C.levels.indexOf(state.level)+1))]};
 }
 function plan(){
  const past=clean(state.journal.dayLesson),p=profile(),cfg=config();
  const base=DayPlan.build(p,cfg,null);
  for(const s of base.steps){
   const old=past.steps.find(x=>x.key===s.key);
   if(old&&(!old.sessionId||state.log.some(r=>r.id===old.sessionId&&!r.flagged)))Object.assign(s,{status:old.status,sessionId:old.sessionId});
  }
  base.difficulty=cfg.difficulty;
  base.theme=['Review and reflect','Tell a story','Defend an opinion','Choose precise words','Speak at work','Weigh both sides','Speak independently'][new Date().getDay()];
  base.pack=DayLanguage.pack(p,cfg,Date.now(),past.ids.length?past.ids:undefined);
  const rows=base.steps.map(s=>s.sessionId&&state.log.find(r=>r.id===s.sessionId)).filter(Boolean);
  const seen=base.pack.filter(x=>state.journal.language?.[x.id]?.at&&C.dateKey(state.journal.language[x.id].at)===today());
  base.summary={minutes:Math.round(rows.reduce((n,r)=>n+(r.seconds||0),0)/60),practised:seen.map(x=>x.term),
   independent:seen.filter(x=>['independent','new context','retained'].includes(x.stage)).length};
  return base;
 }
 function mark(key,status,sessionId=''){
  const day=clean(state.journal.dayLesson);
  if(!day.ids.length)day.ids=plan().pack.map(x=>x.id);
  day.steps=day.steps.filter(x=>x.key!==key);
  if(status!=='pending')day.steps.push({key,status,sessionId,minutes:plan().steps.find(s=>s.key===key)?.minutes||0});
  state.journal.dayLesson=day;
 }
 function change(key,status){
  const prior=state.journal.dayLesson;
  mark(key,status);
  if(persist())return true;
  state.journal.dayLesson=prior;
  return false;
 }
 function bind(task,key){task.dayStep={date:today(),key}}
 function linked(r){
  return r?.dayStep?.date===today()&&keys.includes(r.dayStep.key);
 }
 function participated(r){
  if(r.flagged||r.incomplete)return false;
  if(r.mode!=='live')return r.voice>=(r.mode==='shadow'?3:8);
  const replies=(r.turns||[]).filter(t=>t.who==='input').map(t=>String(t.text||'').match(/[a-z]+(?:['’][a-z]+)*/gi)||[]).filter(words=>words.length>=2);
  return replies.length>=3&&replies.reduce((n,w)=>n+w.length,0)>=12;
 }
 function save(r){
  if(!linked(r))return persist();
  const old=state.journal.dayLesson,language=state.journal.language;
  if(participated(r))
   mark(r.dayStep.key,'done',r.id);
  observe(r);
  if(persist())return true;
  state.journal.language=language;
  state.journal.dayLesson=old;
  return false;
 }
 function observe(r){
  if(!linked(r)||r.edited||!participated(r))return;
  const pack=plan().pack;
  const guided=['learn','grammar','review','listen'].includes(r.dayStep.key);
  const checks=r.dayChecks||[];
  const wordUse=[...(r.ai?.wordUse||[]),...checks];
  const row={...r,topic:r.mode==='live'?r.dayStep.key+' '+(r.dayTheme||''):r.prompt,usedHint:r.usedHint||guided,ai:{...r.ai,usable:!!(r.ai?.usable||checks.length),wordUse}};
  state.journal.language=DayLanguage.observe(state.journal.language,row,pack);
 }
 function after(r){
  if(!r||r.flagged)return '';
  if(linked(r)&&isDraft())return box(btn('daySaveLive',participated(r)?'Save and continue lesson':'Save attempt','btn','arrow'));
  if(!state.journal.dayLesson?.steps?.some(s=>s.sessionId===r.id)||state.journal.dayLesson.date!==today())
   return linked(r)?box('<p>'+(r.mode==='live'?'Give three replies of at least two words each, 12 words in total.':'Record at least '+(r.mode==='shadow'?'three':'eight')+' seconds of speech.')+' Your attempt is saved.</p>'+btn('dayStart','Try again','btn alt','refresh',r.dayStep.key)):'';
  return DayView.next(plan());
 }
 let drill=null;
 function start(key,offline=false){
  const p=plan(),s=p.steps.find(x=>x.status==='pending'&&(!key||key===x.key));
  if(!s)return go('home');
  const day=clean(state.journal.dayLesson);
  if(!day.ids.length){
   const prior=state.journal.dayLesson;
   day.ids=p.pack.map(x=>x.id);state.journal.dayLesson=day;
   if(!persist()){state.journal.dayLesson=prior;return}
  }
  if(!['review','learn','grammar'].includes(s.key))return DayActions.start(s,p);
  if(s.key==='grammar'&&p.focus==='pronunciation'){
   begin('shadow',{seconds:45,override:{prep:0}});
   bind(lesson,s.key);
   return;
  }
  let fixes=p.fixes.filter(f=>f.said&&f.better&&f.said!==f.better);
  if(s.key==='grammar'){
   const fresh=profile().log.filter(r=>r.ai?.usable&&C.dateKey(r.time)===today()&&!r.flagged)
    .flatMap(activeCorrections).filter(f=>f.said&&f.better&&f.said!==f.better&&!/pronunciation|phoneme|intonation/i.test(f.tag));
   const seen=new Set();
   fixes=[...fresh,...fixes].filter(f=>{
    const tag=C.skillTag(f.tag||f.better);
    if(seen.has(tag))return false;
    seen.add(tag);return true;
   }).slice(0,2);
  }
  const grammar=p.pack.find(x=>x.kind.toLowerCase()==='grammar');
  const pick=sessionChapters(fixes)[0];
  const patternUnits={'I can':26,'used to':18,'going to':20,'If I were':39,'have been':9,'might have':29,'would have':40,'had we known':40,'were it not for':39};
  const unitId=pick?.id||(!fixes.length&&grammar?patternUnits[grammar.term]||topicUnit(grammar.term,grammar.example):0);
  if(!offline&&googleReady){
   DayActions.start(s,{...p,fixes});
   liveTask.dayFixes=fixes;
   liveTask.dayUnit=unitId;
   render(false);return;
  }
  const cards=[];
  for(const x of p.pack.filter(x=>s.key==='learn'?!x.due:s.key==='review'&&x.due)){
   cards.push({cue:x.due?x.meaning:x.term,answer:x.due?x.term:x.meaning,why:x.example,languageId:x.id,due:x.due});
  }
  if(s.key==='review'){
   for(const f of fixes)cards.push({cue:f.said,answer:f.better,why:f.why});
   for(const word of p.phrases.slice(0,3)){
    const entry=profile().deck.find(w=>w.phrase===word);
    cards.push({cue:entry?.meaning||'Recall the expression before revealing it.',answer:word,phrase:true,wordKey:entry?.key});
   }
  }else if(s.key==='grammar'){
   if(!pick&&grammar)cards.push({cue:grammar.due?grammar.meaning:grammar.term,answer:grammar.due?grammar.term:grammar.meaning,
    why:grammar.example,unit:unitId,languageId:grammar.id,due:grammar.due});
   if(pick){
    const unit=loopData(pick.id,pick.correction);
    if(unit.hasBank)for(const q of unit.questions.slice(0,2))
     cards.push({cue:q.prompt,answer:q.answer,why:unit.rule,unit:pick.id});
   }
   for(const f of fixes){
    const q=grammarQuestions36(f)[1];
    cards.push({cue:q.cue,answer:f.better,why:f.why,unit:pick?.correction===f?pick.id:0});
   }
  }
  if(!cards.length&&s.key==='learn')for(const x of p.pack.slice(0,2))cards.push({cue:x.meaning,answer:x.term,why:x.example,languageId:x.id,due:true});
  if(!cards.length&&s.key==='review'){
   cards.push({cue:'Tell a friend about one recent decision.',answer:'I decided to walk to work because the weather was pleasant.',why:'Give one reason.'},
    {cue:'What would you do differently?',answer:'Next time I would leave a little earlier.',why:'Try a different situation.'});
  }
  if(!cards.length){
   const advanced=['B2','C1','C2'].includes(state.level);
   const samples=advanced?
    [['If I had known, I ___ earlier.','If I had known, I would have called earlier.','Use would have for an imagined past result.'],
     ['Rewrite with although. It was costly, but it saved time.','Although it was costly, it saved time.','Introduce the contrast with although.']]:
    [['I have lived here ___ three years.','I have lived here for three years.','Use for with a duration.'],
     ['Yesterday we ___ to the park. (go)','Yesterday we went to the park.','Use the simple past for a finished event.']];
   for(const [cue,answer,why] of samples)cards.push({cue,answer,why});
  }
  drill={date:p.date,key:s.key,title:s.title,cards,index:0,revealed:false};
  show();
 }
 function show(){
  const d=drill,c=d.cards[d.index],last=d.index===d.cards.length-1;
  const task=c.languageId?c.due?'Recall the expression.':'Say it aloud. What does it mean?':c.phrase?'Recall the expression.':d.key==='review'?'Respond or correct this aloud.':'Say the complete sentence aloud.';
  const body=eyebrow((d.index+1)+' of '+d.cards.length)+'<p>'+task+'</p><h3>'+esc(c.cue)+'</h3>'+
   (d.revealed?'<p class="quote">'+esc(c.answer)+'</p>'+(c.why?'<p>'+esc(c.why)+'</p>':''):'')+
   (c.unit?btn('dayUnit','Murphy · Unit '+c.unit,'link','book',c.unit):'');
  const apply=d.revealed;
  sheet(d.title,body+(apply?'<p>'+(c.due?'Use it in a different situation. Imagine you are explaining a change of plans.':'Now use it in a new sentence of your own.')+'</p>':''),
   apply?c.languageId?btn('dayApply',c.due?'I recalled it':'I understand','btn','tick','good')+btn('dayApply','Review again','btn alt','','again'):c.wordKey?btn('dayApply','I recalled it','btn','tick','good')+btn('dayApply','Review tomorrow','btn alt','','again'):
    btn('dayApply',last?'Finish step':'Next','btn','arrow'):btn('dayReveal','Check answer','btn','tick'));
 }
 function preview(t){
  const key=t.dayStep.key,listen=key==='listen',solo=key==='live';
  const pron=listen&&plan().focus==='pronunciation';
  const offline=listen?btn('dayStory',pron?'Listen and repeat aloud':'Listen to a saved story','btn alt','sound')+btn('dayVideo',videoAvailable21?'Resume video':'Choose video','link','play'):
   solo?btn('solo','Record solo offline','btn alt','mic'):btn('dayOffline','Practise offline','btn alt','book');
  const book=key==='grammar'&&t.dayUnit?btn('dayBook','Murphy · Unit '+t.dayUnit,'link','book'):'';
  const intro=pron?'Listen to the story, then echo it aloud for pronunciation practice.':
   listen?'Listen without captions. Retell the story, then answer two questions.':
   solo?'Give a reason and respond to follow-up questions.':'Practise one example at a time.';
  return header('Today’s lesson')+'<div class="sessionBody">'+eyebrow(short(t.seconds)+' · '+liveLevel)+
   '<h1>'+esc(t.own.title)+'</h1><p>'+intro+'</p>'+book+
   (googleReady?'<small>For Live credit, give three replies of at least two words each, 12 words in total.</small>':'')+
   (googleReady?sourceNotes(t)+'<div class="dayPreviewToggle">'+btn('dayShare',t.dailyShared?'Use a general lesson':'Use my lesson targets','link')+'</div>'+
    fold('dayCallOptions','Call options','Turn taking and local audio',liveTurnOption28()+tapeSwitch28(),'settings'):
    '<small>Add a Google API key to use Gemini Live.</small>')+'</div><div class="sessionActions">'+
   (googleReady?'<small>Google receives your voice, level, topic and previewed details. Captions are saved temporarily on this phone.'+
    (state.prefs.liveTape20?' Microphone audio will also be saved.':'')+'</small>'+btn('startLive','Start Gemini Live','btn','mic')+offline:
    offline+btn('googleKey','Set up Gemini Live','link','lock'))+'</div>';
 }
 function action(a,v){
  switch(a){
   case 'dayPrefs':sheet('Daily lesson',DayView.preferences(config()));break;
   case 'daySave':{
    const changes={minutes:Number($('dayMinutes').value),dayFocus:$('dayFocus').value,dayTarget:$('dayTarget').value};
    const prior=state.journal.dayLesson;
    const day=clean(prior);
    if(!day.steps.some(s=>s.status==='done'))state.journal.dayLesson={...day,ids:[]};
    if(savePreferences(changes)){hide();render(false)}else state.journal.dayLesson=prior;
    break;
   }
   case 'dayStart':start(v);break;
   case 'dayOffline':if(page==='live'&&liveTask.dayStep){const key=liveTask.dayStep.key;go('home');start(key,true)}break;
   case 'dayBook':if(page==='live'&&liveTask.dayUnit)showBook(liveTask.dayUnit,1);break;
   case 'dayDifficulty':if(['easy','right','hard'].includes(v)){
    const old=state.journal.dayDifficulty;state.journal.dayDifficulty=v;
    if(!persist())state.journal.dayDifficulty=old;
    render(false);$('dayDifficulty')?.querySelector?.('[aria-pressed=true]')?.focus();
   }break;
   case 'daySaveLive':
    if(linked(item)&&isDraft()&&saveConversation(true)){
     if(participated(item))start();else render(false);
    }
    break;
   case 'dayRestore':case 'daySkip':
    if(keys.includes(v)&&change(v,a==='daySkip'?'skipped':'pending')){render(false);$('dayAgenda')?.querySelector?.('summary')?.focus()}
    break;
   case 'dayUnit':if(drill&&Number(v)===drill.cards[drill.index]?.unit){hide();showBook(Number(v),1);reading.dayDrill=true}break;
   case 'dayReveal':if(drill){drill.revealed=true;show()}break;
   case 'dayApply':
    if(!drill||drill.date!==today()){hide();go('home');break}
    const card=drill.cards[drill.index];
    if(card.languageId){
     const j=state.journal,previous=j.language,prior=j.dayLesson;
     const day=clean(j.dayLesson);
     if(!day.ids.length)day.ids=plan().pack.map(x=>x.id);
     j.dayLesson=day;
     j.language=DayLanguage.record(previous,card.languageId,v==='again'?'again':card.due?'recalled':'understood');
     if(!persist()){j.language=previous;j.dayLesson=prior;break}
    }
    if(card.wordKey&&['again','good'].includes(v)){
     const i=profile().deck.findIndex(w=>w.key===card.wordKey);
     if(i>=0&&gradePhrase(i,v)===false)break;
    }
    if(drill.index+1<drill.cards.length){drill.index++;drill.revealed=false;show();break}
    if(change(drill.key,'done')){
     drill=null;hide();go('home');
     const next=plan().steps.find(s=>s.status==='pending');
     if(next)start(next.key);
    }
    break;
   default:return DayActions.action(a,v);
  }
  return true;
 }
 return {participated,clean,plan,config,bind,linked,observe,preview,save,after,action,resumeDrill(){if(drill&&drill.date===today())show()}};
})();
