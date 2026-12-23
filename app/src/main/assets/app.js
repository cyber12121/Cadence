'use strict';
const C=Course,$=id=>document.getElementById(id);
const D=window.Device;
const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const send=(a,x={})=>{
 if(['analyse','liveReview'].includes(a)){
  if(!requestAllowed8(false)){noteError('Request limit reached. See Settings → AI usage.');return}
  if(x.fallbacks&&Number.isFinite(allowance8(false).left))x.fallbacks=x.fallbacks.slice(0,Math.max(0,allowance8(false).left-1));
 }
 if(a==='speak')x={reader:state.prefs.reader,rate:state.prefs.rate,...x};
 if(a==='analyse')trackUse('google');
 if(!x.catalog&&['testNvidia','testOpencode','googleModels'].includes(a))trackUse('probe');
 D.command(a,JSON.stringify(x));
};
const defaults=()=>({version:1,studio:studio10(),papers:[],prefs:preferences(),grammar:bookState(),journal:journal(),sharing:defaultSharing(),level:'B1',goal:'Everyday',liveModel:LIVE_MODEL,captionModel:LIVE_MODEL,transcriptionModel:'',nvidiaModel:NV_MODEL,opencodeModel:OC_MODEL,googleText:'',reportProvider:'google',reportFallbacks:[],coaching:'natural',saveAudio:false,setup:false,myVocab:[],log:[]});
let googleReady=false,call=null,liveFrom='home',liveWord='',liveScene=0,liveLevel='B1';
let liveKind23='topic',liveCat23='',liveTopic23='',liveQ23=0,liveBrowseCat23='',liveQuery23='';
let state=defaults(),page='home',lesson=null,item=null,busy='',timer=null,toastTimer,started=false,paused=false,playing='',filter=7,historyFilter='speaking',showText=false,visibleHints=0,requested='',met=null,preparing=false,prepLeft=0,importData=null,theme='',hold=null;
const ids={trash:'M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6',search:'M11 4a7 7 0 1 0 4.9 12l4.1 4.1M18 11a7 7 0 1 1-14 0',palette:'M12 3a9 9 0 1 0 0 18c2.3 0 2.5-2 1.4-3.3A2 2 0 0 1 15 14h2a4 4 0 0 0 4-4c0-4-4.3-7-9-7ZM7.4 10h.2M11 7.4h.2M15.7 8.5h.2M8.5 14.3h.2',home:'M3 10l9-7 9 7v10H15v-7H9v7H3Z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',chart:'M4 19v-6m6 6V5m6 14V9m5 11H2',settings:'M4 7h7m5 0h4M4 17h3m5 0h8M11 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M7 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',arrow:'M5 12h14m-6-6 6 6-6 6',right:'m9 6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',refresh:'M20 10a8 8 0 0 0-14-3L3 10m0-6v6h6m-5 4a8 8 0 0 0 14 3l3-3m0 6v-6h-6',chat:'M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2h-9l-6 4 1-4q-2 0-2-2ZM7 9h10M7 13h6',bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',sound:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',up:'M5 13l7-7 7 7M5 20l7-7 7 7',scale:'M12 3v17M6 21h12M3 6h18M6 6 2 15q4 4 8 0L6 6M18 6l-4 9q4 4 8 0l-4-9',ear:'M4 10a8 8 0 1 1 15 4l-4 5c-2 4-8 3-8-2m1-7a4 4 0 1 1 7 3l-3 3',users:'M4 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M1 20q0-6 7-6t7 6m1-16a4 4 0 0 1 0 8m1 2q6 0 6 6',flag:'M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1',target:'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 12h.1',pause:'M8 5v14m8-14v14',play:'M6 4l13 8-13 8Z',tick:'m4 12 5 5L20 6',close:'M6 6l12 12M18 6 6 18',stop:'M6 6h12v12H6Z',clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3'};
const ic=(k,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ids[k]||ids.sound}"/></svg>`;
const btn=(act,label,cls='btn',icon='',value='')=>`<button class="${cls}" data-a="${act}" data-v="${esc(value)}">${icon?ic(icon,20):''}${label}</button>`;
const circle=(act,label,icon)=>`<button class="circle" data-a="${act}" aria-label="${label}">${ic(icon)}</button>`;
const eyebrow=s=>`<div class="eyebrow">${s}</div>`;
const section=(a,b='')=>`<div class="section"><h2>${a}</h2>${b}</div>`;
const header=(title,right='',back='back')=>`<header>${circle(back,'Back','back')}<b>${title}</b>${right||'<span class="stub"></span>'}</header>`;
function fold(id,title,info,content,icon='',open=false){
 return `<details class="fold" id="${id}"${open?' open':''}><summary>${icon?ic(icon,20):''}<span class="grow"><b>${esc(title)}</b>${info?'<small>'+esc(info)+'</small>':''}</span>${ic('right',16)}</summary><div class="foldBody">${content}</div></details>`;
}
const group=body=>'<div class="group">'+body+'</div>';
const line=(a,b,icon,act,val='',tail=ic('right',16))=>`<button class="line" data-a="${act}" data-v="${esc(val)}"><span class="bubble">${ic(icon)}</span><span class="grow"><b>${esc(a)}</b><small>${esc(b)}</small></span>${tail}</button>`;
const list=items=>`<div class="list">${items}</div>`;
const clock=s=>{s=Math.max(0,Math.round(s));return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')};
const short=s=>s>=60?(s/60).toFixed(s>=600?0:1).replace(/\.0$/,'')+' min':Math.floor(s)+' sec';
const fmt=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const next=()=>C.pretty(C.levels.indexOf(state.level)+1);
const pil=(s)=>`<span class="pill">${esc(s)}</span>`;
function feel(event){
 const sound=state.prefs.sounds!==false&&['connected','ended','correct','step','done'].includes(event);
 const touch=state.prefs.haptics!==false;
 if(sound||touch)D.feel?.(event,sound,touch);
}
function cueSettings(){
 return ['sounds','haptics'].map(k=>'<button class="switchline" role="switch" aria-checked="'+(state.prefs[k]!==false)+'" data-a="cuePref" data-v="'+k+'">'+(k==='sounds'?'Sounds':'Haptics')+'<span class="switch '+(state.prefs[k]!==false?'yes':'')+'"></span></button>').join('');
}
function toast(s,win=''){$('toast').classList.remove('stepWin','lessonWin');if(win){void $('toast').offsetWidth;$('toast').classList.add(win)}clearTimeout(toastTimer);$('toast').textContent=s;$('toast').classList.add('on');toastTimer=setTimeout(()=>$('toast').classList.remove('on'),4200)}
function storageErrorMessage(fallback){
 const code=D?.lastStorageError?.()||'';
 if(code==='auth_failed')return 'Unable to unlock saved data. Reopen Cadence or restore an encrypted backup.';
 return fallback;
}
function persist(action='change'){
 const oldDays=state.journal.days20;
 if(oldDays?.length)state.journal.days20=currentDays20();
 if(!saveJournal(action)){state.journal.days20=oldDays;feel('warn');toast(storageErrorMessage('Unable to save changes. Check device storage.'));return false}return true}
function commitState(mutate,action='change'){
 const oldJournal=state.journal;
 const oldLevels=Array.isArray(oldJournal?.levels)?oldJournal.levels.slice():null;
 const snap={
  level:state.level,goal:state.goal,coaching:state.coaching,saveAudio:state.saveAudio,setup:state.setup,
  liveModel:state.liveModel,captionModel:state.captionModel,transcriptionModel:state.transcriptionModel,
  nvidiaModel:state.nvidiaModel,opencodeModel:state.opencodeModel,googleText:state.googleText,reportProvider:state.reportProvider,
  reportFallbacks:Array.isArray(state.reportFallbacks)?state.reportFallbacks.slice():[],
  sharing:state.sharing?{...state.sharing}:defaultSharing(),
  prefs:state.prefs?{...state.prefs}:preferences(),
  journal:oldJournal
 };
 let ok=false;
 try{
  if(mutate()===false)return false;
  ok=persist(action);
  return ok;
 }finally{
  if(!ok){
   Object.assign(state,snap);
   if(oldJournal&&oldLevels)oldJournal.levels=oldLevels;
  }
 }
}
function resetTransientUI(scope='modal'){
 if(typeof SpeakingPractice40!=='undefined')SpeakingPractice40.clear();
 pendingHistoryDelete=[];
 feedbackDraft=null;shareReport=false;consent=null;
 if(scope==='dismiss'||scope==='navigation'||scope==='cancel'){
  if(typeof dayRequest20!=='undefined')dayRequest20=null;
  if(typeof audioRequest20!=='undefined')audioRequest20=null;
  googleAudioConsent=null;
  if(typeof weekConsent!=='undefined')weekConsent=null;
  if(typeof wordJob22!=='undefined')wordJob22=null;
  if(typeof pendingReview22!=='undefined')pendingReview22=null;
  if(typeof upgradeJob37!=='undefined')upgradeJob37=null;
  if(typeof packDraft10!=='undefined')packDraft10=null;
  if(typeof quiz10!=='undefined')quiz10=null;
  if(typeof recall10!=='undefined')recall10=null;
  picker=null;
  if(scope!=='cancel')hold=null;
 }
 if(scope==='navigation'){
  historySelecting=false;selectedHistoryIds.clear();
  if(typeof stopScrub20==='function')stopScrub20(true);
 }
}
function hide(scope='modal'){if(typeof Esl31!=='undefined'&&!Esl31.leave())return;clearBusyTimers();resetTransientUI(scope);$('layer').innerHTML='';document.body.classList.remove('modal');if(returnFocus||$('app').inert)setModalFocus(false)}
function sheet(title,body,actions=''){
 if(!$('layer').innerHTML)returnFocus=document.activeElement;
 $('layer').innerHTML=`<div class="veil"><section class="sheet" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="row sheetHead"><h2>${esc(title)}</h2>${circle('dismiss','Close','close')}</div>${body}${actions}</section></div>`;
 document.body.classList.add('modal');setModalFocus(true);
}
function wave(){
 // A static voice print keeps the lesson card quiet even during a Live session.
 const peaks=[4,8,15,21,12,6,11,24,39,52,33,18,28,42,65,54,35,19,10,15,30,46,36,24,16,8,13,20,16,7];
 return '<svg class="ribbon" viewBox="0 0 180 76" aria-hidden="true">'+
  peaks.map((h,i)=>'<rect x="'+(6*i+1)+'" y="'+(38-h/2)+'" width="3.5" height="'+h+'" rx="1.75" fill="'+(i===14?'var(--accent-dot)':'currentColor')+'" opacity="'+Math.min(1,.06+i*.046)+'"/>').join('')+'</svg>';
}
function saveLevel(n){
 return commitState(()=>{
  const levels=state.journal.levels;
  if(levels.slice(-1)[0]?.level!==n)levels.push({level:n,time:Date.now()});
  state.level=n;state.setup=true;
 });
}
function levelPicker(){
 sheet('Your starting point',`<p>Choose a practice level that feels comfortable to set your exercises. This is not a CEFR assessment — take the optional speaking check for an estimate.</p><div class="levels">${C.levels.map((l,i)=>btn('level',`<b>${l}</b>${C.aims[i]}`,'level '+(state.level===l&&state.setup?'chosen':''),'',l)).join('')}</div>`,btn('mode','Take optional speaking assessment','btn alt','mic','placement')+btn('mode','Try a warm-up (no key)','link','play','topic'))
}
function isPronunciationSession(r){
 return r.mode==='shadow'||r.role==='sound'||Boolean(r.phone21)||Boolean(r.soundKey);
}
function recentRevisionSessions(now,from=now-86400000){
 return learningState().log.filter(r=>r.time>from&&r.time<=now&&!isFeedback(r)&&
  r.mode!=='text'&&!typed28(r)&&!isPronunciationSession(r)).sort((a,b)=>b.time-a.time);
}
function yesterdayRevisionSessions(now){
 const start=new Date(now);
 start.setHours(0,0,0,0);
 start.setDate(start.getDate()-1);
 return recentRevisionSessions(now,start.getTime()-1).filter(r=>r.time<=now-86400000);
}
function scheduledRevision(now){
 const p=profile('',now),day=C.dayNo(now);
 const grammar=DayPlan.selectFixes(p,day,now,3);
 const seen=new Set();
 const words=[...p.due,...p.personalWords22].filter(w=>w.phrase&&w.due<=day)
  .sort((a,b)=>a.due-b.due||(b.lapses||0)-(a.lapses||0)).filter(w=>{
   const key=normalPhrase(w.phrase);
   if(!key||seen.has(key))return false;
   seen.add(key);return true;
  }).slice(0,5);
 return {grammar,words};
}
function todayRevisionItems(scope,now=Date.now()){
 if(scope==='due')return scheduledRevision(now);
 const session=recentRevisionSessions(now).find(r=>r.id===scope)||yesterdayRevisionSessions(now).find(r=>r.id===scope);
 return session?dayReviewItems36([session]):{grammar:[],words:[]};
}
function todayRevisionRow(label,detail,scope,count,murphy=false){
 const action=(name,title,icon,chip='',style='')=>'<button class="todayRevBtn'+style+'" data-a="'+name+
  '" data-v="'+esc(scope)+'" aria-label="'+esc(title+' · '+label)+'" title="'+esc(title)+'">'+ic(icon,18)+(chip?'<span>'+esc(chip)+'</span>':'')+'</button>';
 const multi=!murphy&&count>0;
 const actions=murphy?action('murphyReview','Practise chapter','book','Practise'):multi?action('todayRevQuiz','Practice now','book','Quiz')+
  action('todayRevLive','Practise with Gemini Live','mic','Speak',' isLive'):action('history','Open session','right','Open');
 return '<div class="todayRevRow'+(multi?' isMulti':'')+'"><div class="todayRevMeta"><b class="todayRevName">'+esc(label)+
  '</b><small>'+esc(detail)+'</small></div><div class="todayRevActions">'+actions+'</div></div>';
}
function todayRevision(now=Date.now()){
 const recent=recentRevisionSessions(now),yesterday=yesterdayRevisionSessions(now),{grammar,words}=scheduledRevision(now);
 const chapters=murphyRevisionUnits([...recent,...yesterday].filter(r=>r.ai?.usable),now);
 const count=grammar.length+words.length;
 const practice=count?todayRevisionRow('Review practice',count+' '+(count===1?'item':'items')+' ready','due',count):'';
 const sessionRow=r=>{
  const time=new Date(r.time).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const {grammar,words}=dayReviewItems36([r]);
  const notes=grammar.length+words.length;
  const detail=notes?time+' · '+notes+(notes===1?' note':' notes'):time;
  return todayRevisionRow(r.heading||r.topicTitle||r.prompt||C.modes[r.mode]?.[0]||'Speaking practice',detail,r.id,notes);
 };
 const chapterRows=chapters.map(({id,count})=>{
  const exercises=(murphyUnits()[id-1]?.parts[1]?.match(/class="mu-exercise[\s"]/g)||[]).length;
  const detail=exercises?exercises+(exercises===1?' exercise':' exercises'):'Recommended '+count+(count===1?' time':' times');
  return todayRevisionRow('Unit '+id+' · '+murphyTitle(id),detail,id,0,true);
 }).join('');
 const body='<section class="todayRevision" id="todayRevision" aria-label="Revision">'+practice+
  '<div class="todayRevRecent"><h3>Last 24 hours</h3>'+
  (recent.map(sessionRow).join('')||'<small>No speaking sessions in the last 24 hours.</small>')+'</div>'+
  (yesterday.length?'<div class="todayRevRecent"><h3>Earlier yesterday</h3>'+yesterday.map(sessionRow).join('')+'</div>':'')+
  (chapters.length?'<div class="todayRevRecent todayRevChapters"><h3>Murphy chapters <span>'+chapters.length+
    (chapters.length===1?' unit':' units')+'</span></h3>'+chapterRows+'</div>':'')+'</section>';
 const sessionCount=recent.length+yesterday.length;
 const meta=[count?count+(count===1?' item ready':' items ready'):sessionCount?sessionCount+(sessionCount===1?' recent session':' recent sessions'):'',
  chapters.length?chapters.length+(chapters.length===1?' Murphy chapter':' Murphy chapters'):''].filter(Boolean).join(' · ');
 return fold('dayRevision','More revision',meta,body,'book',true);
}
const PENDING_REVIEWS_KEY='cadence_pending_reviews_v1';
function readPendingReviews(){
 try{
  const raw=typeof localStorage!=='undefined'?localStorage.getItem(PENDING_REVIEWS_KEY):'';
  const ids=JSON.parse(raw||'[]');
  if(!Array.isArray(ids))return [];
  return ids.filter(id=>typeof id==='string'&&state.log.some(r=>r.id===id&&r.audio&&!r.ai?.usable));
 }catch{return [];}
}
function writePendingReviews(ids){
 try{if(typeof localStorage!=='undefined')localStorage.setItem(PENDING_REVIEWS_KEY,JSON.stringify([...new Set(ids)].slice(-8)));}catch{}
}
function queuePendingReview(id){
 if(!id)return;
 const ids=readPendingReviews();
 if(!ids.includes(id)){ids.push(id);writePendingReviews(ids);}
}
function clearPendingReview(id){
 if(!id)return;
 const ids=readPendingReviews().filter(x=>x!==id);
 writePendingReviews(ids);
}
function pendingReviewAlert(){
 const ids=readPendingReviews();
 if(!ids.length||typeof navigator!=='undefined'&&navigator.onLine===false)return '';
 return group('<div id="pendingReviewAlert" class="foldBody"><b>Offline '+(ids.length===1?'review':'reviews')+' ready ('+ids.length+')</b><small>Your saved recording is ready to analyse now that you\u2019re back online.</small>'+btn('retryPendingReview','Review now','btn alt','refresh',ids[0])+'</div>');
}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('online',()=>{if(page==='home'&&readPendingReviews().length)render(false);});
function backupAlert(){
 try{
  if(typeof D==='undefined'||typeof D.backupStatus!=='function')return '';
  const s=JSON.parse(D.backupStatus()||'{}');
  if(!s.enabled||!s.error)return '';
  const reason=s.errorCode==='permission'?'Backup folder permission was lost.':s.errorCode==='space'?'Not enough storage space for automatic backup.':'Automatic backup could not finish.';
  return group('<div id="backupAlert" class="foldBody"><b>Automatic backup needs attention</b><small>'+esc(reason)+'</small>'+btn('go','Open backup settings','btn alt','settings','settings')+'</div>');
 }catch{return '';}
}
function home(){
 const first=!state.setup;
 const date=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'});
 const recovery=(recoveredDraft?group('<div id="recoverToday" class="foldBody"><b>Interrupted conversation</b><small>Review your saved draft</small>'+recoveryCard()+'</div>'):'')+backupAlert()+pendingReviewAlert();
 if(first){
  const moreBody=shortcuts()+lessonLength()+
   list(line('30-day plan','Build a daily routine','clock','openPlan8')+
    (state.log.length?line('All sessions','View full session history','clock','allSessions'):'')+
    line('Tutor memory','Goals, phrases and pronunciation','target','tutor')+bookRow());
  return `<header class="brand"><span class="wordmark"><span class="mark">${ic('sound',23)}</span>Cadence</span><span class="rowHead">${circle('openFind','Find','search')}${btn('chooseLevel','Set level'+ic('right',16),'levelchip')}</span></header>
 <div class="panes"><div class="pane">${recovery}<article class="hero welcome"><div class="heroTop">${eyebrow(esc(date))}<span>A1 – C2</span></div>
 <h1>Find your level</h1><p>Take an optional 3-minute speaking check or start offline.</p>${btn('mode','Start assessment','btn lime','mic','placement')}</article>
 ${Studio.strip(true)}${Companion31.quota()}
 </div><div class="pane">
 ${startGuide8()}
 <div class="group" id="daily">${fold('moreToday','More from today','Lesson length, 30-day plan and memory',moreBody,'book')}</div></div></div>`;
 }
 return `<header class="brand"><span class="wordmark"><span class="mark">${ic('sound',23)}</span>Cadence</span><span class="rowHead">${circle('openFind','Find','search')}${btn('chooseLevel',state.level+ic('right',16),'levelchip')}</span></header>
 <div class="panes todayEditorial"><div class="pane">${recovery}${DayView.card(DayFlow.plan())}</div>
 <div class="pane">${todayRevision()}</div></div>${Companion31.quota()}`;
}
function shortcuts(){
 return `<div class="shortcuts">
 <button data-a="live" aria-label="${googleReady?'Live speaking':'Set up live speaking'}">${ic('sound')}<b>Live speaking</b></button>
 <button data-a="surprise">${ic('shuffle')}<b>Surprise me</b></button></div>`;
}
function practiceHomeBody(){
 const cards=practiceCategories.filter(([id])=>id!=='exams').map(([id,title,sub,icon])=>{
  return '<button class="catCard nbSkillRow" data-a="openCat" data-v="'+id+'"><span class="bubble">'+ic(icon)+'</span><div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div>'+ic('right',18)+'</button>';
 }).join('');
 const due=profile().deck.findIndex(w=>w.due<=C.dayNo(Date.now()));
 const resumeHtml=resumeButton(state.log.find(r=>resumeButton(r)))+Studio.resume();
 return practiceLaunchers()+
  '<div class="tools nbQuickChips">'+btn('coach21','Pronunciation','soft','mic')+
  (due>=0?btn('recall','Review a word','soft','book',due):'')+'</div>'+section('Practice by skill')+'<div class="catGrid nbSkillList">'+cards+'</div>'+
  (resumeHtml?'<div class="practiceContinue">'+section('Continue')+resumeHtml+'</div>':'')+
  (state.log.length?more22('recentPractice','Recent activities',recentActivities()):'');
}
function latestGrammarDrill(rows){
 for(const r of rows){
  const correction=grammarMistakes36(r)[0];
  if(correction&&r.id)return btn('choice32','Practise latest correction','btn alt','book','history:'+correction.index+':'+r.id);
 }
 return '';
}
function practiceCategoryView(cat){
 const def=practiceCategories.find(([id])=>id===cat);
 if(!def)return '';
 const row=x=>line(x.title,x.sub,x.icon,x.a,x.v);
 let body='';
 if(cat==='speak'){
  const examItems=categoryItems('exams');
  const assessmentRows=examItems.slice(0,4).map(row).join('');
  body=list(
   line('ESL Topics','Guided conversation questions by topic','book','mode','conversation')+
   line('Role-plays & Interview','Real-life scenes, stories and job interviews','chat','liveRoles24')+
   line('Debate & Challenge','Defend your point of view on a claim','chat','mode','debate')+
   line('Surprise me (Solo)','Random or custom offline speaking topic','shuffle','surprise'))+
   group(fold('speakAssessments','Assessments & checks','Practice exams, speaking checks and placement',assessmentRows,'flag'));
 }else if(cat==='pron'||cat==='listen'){
  body=list(
   line('Pronunciation coach','Today\u2019s plan, challenge words and progress','mic','coach21')+
   line('Practice my own text','Type or paste any word or sentence','book','custom39')+
   line('Tongue twisters','Practise tricky sounds offline','sound','twisterHub21'));
 }else if(cat==='grammar'){
  const items=categoryItems('grammar'),keys=grammarKeys36(learningState().log);
  const chapters=murphyRevisionUnits(learningState().log.filter(r=>r.ai?.usable).slice(0,12)).slice(0,2);
  const hero=keys.length?'<div class="tabHeroCard"><div class="tabHeroHead"><h3>Fix your weak spots</h3><span class="pill">'+keys.length+' saved</span></div>'+
   '<p class="tabHeroSub">Drill your recent grammar mistakes offline or live.</p>'+
   '<div class="tabHeroActions">'+
   '<button type="button" class="todayRevBtn" data-a="startGrammarQuiz10">'+ic('book',17)+'<span>Quick quiz</span></button>'+
   '<button type="button" class="todayRevBtn isLive" data-a="startGrammarLive10">'+ic('mic',17)+'<span>Speak drill</span></button></div>'+latestGrammarDrill(learningState().log)+'</div>':'';
  const murphyRecs=chapters.length?section('Recommended Murphy units')+list(chapters.map(({id})=>line('Unit '+id+' · '+murphyTitle(id),'Matches your recent mistakes','book','murphyReview',id)).join('')):'';
  body=hero+murphyRecs+list(items.slice(0,3).map(row).join(''))+
   group(fold('customPacks24','More grammar & packs','Mistake repair, text practice and JSON packs',list(items.slice(3).map(row).join('')+line('Text practice','Type or paste an answer','book','type28'))+packActivities(),'book'));
 }else if(cat==='vocab'){
  const items=categoryItems('vocab'),words=vocabDeck10();
  let flash='';
  if(words.length){
   const idx=((vocabCardIndex10%words.length)+words.length)%words.length,w=words[idx];
   const hasUpgrade=Boolean(w.source&&w.source.trim()&&w.source.trim().toLowerCase()!==w.phrase.trim().toLowerCase());
   const headTitle=hasUpgrade?
    (vocabCardOpen10?'<span class="vocabFrom">'+esc(w.source)+'</span><span class="vocabArrow" aria-hidden="true">→</span><span class="vocabTo">'+esc(w.phrase)+'</span>':
     '<span class="vocabFrom">'+esc(w.source)+'</span><span class="vocabArrow" aria-hidden="true">→</span><span class="vocabBlank">?</span>'):
    esc(w.phrase);
   const showListen=!hasUpgrade||vocabCardOpen10;
   flash='<div class="tabHeroCard"><div class="tabHeroHead"><h3>'+headTitle+'</h3>'+
    (showListen?'<button type="button" class="speakIconBtn" data-a="say" data-v="'+esc(w.phrase)+'" aria-label="Listen" title="Listen">'+ic('sound',19)+'</button>':'')+'</div>'+
    (vocabCardOpen10?'<div class="vocabFlashReveal"><p>'+esc(w.meaning||w.example||'Use this stronger expression naturally in context.')+'</p>'+(w.example&&w.example!==w.meaning?'<small>'+esc(w.example)+'</small>':'')+'</div>':
     '<p class="tabHeroSub">'+(hasUpgrade?'Recall the stronger word or phrase before revealing.':'Try using this expression in a sentence before revealing.')+'</p>')+
    '<div class="mistakeNavBar">'+
    '<button type="button" class="mistakeNavBtn" data-a="vocabStep10" data-v="-1"'+(words.length<2?' disabled':'')+'>'+ic('back',16)+'Prev</button>'+
    '<small>'+(idx+1)+' / '+words.length+'</small>'+
    '<button type="button" class="mistakeNavBtn" data-a="vocabStep10" data-v="1"'+(words.length<2?' disabled':'')+'>Next'+ic('arrow',16)+'</button></div>'+
    '<div class="tabHeroActions">'+
    '<button type="button" class="todayRevBtn" data-a="vocabFlip10">'+ic('book',17)+'<span>'+(vocabCardOpen10?'Hide':'Reveal')+'</span></button>'+
    '<button type="button" class="todayRevBtn isLive" data-a="vocabSpeak10">'+ic('mic',17)+'<span>Use in speech</span></button></div></div>';
  }
  const mine=cleanMyVocab10(state.myVocab);
  const myVocabCard='<div class="tabHeroCard"><div class="tabHeroHead"><h3>My vocab</h3><span class="pill">'+mine.length+' saved</span></div>'+
   '<p class="tabHeroSub">Paste your own words, phrases, or X → Y pairs. Send to AI (Gemini or OpenCode) to auto-format meanings and examples.</p>'+
   '<div class="tabHeroActions"><button type="button" class="todayRevBtn isLive" data-a="openMyVocab10">'+ic('book',17)+'<span>Paste &amp; format with AI</span></button></div>'+
   (mine.length?fold('myVocabSaved10','Saved in My vocab',mine.length+' custom '+(mine.length===1?'item':'items'),'<div class="myVocabList">'+mine.map((w,i)=>'<div class="myVocabRow"><div class="grow"><b>'+(w.source?'<span class="vocabFrom">'+esc(w.source)+'</span><span class="vocabArrow">→</span>':'')+'<span class="vocabTo">'+esc(w.phrase)+'</span></b>'+(w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+(w.example?'<small>'+esc(w.example)+'</small>':'')+'</div><div class="myVocabTools"><button type="button" class="speakIconBtn" data-a="say" data-v="'+esc(w.phrase)+'" aria-label="Listen">'+ic('sound',18)+'</button><button type="button" class="speakIconBtn" data-a="myVocabDelete10" data-v="'+i+'" aria-label="Remove">'+ic('trash',17)+'</button></div></div>').join('')+'</div>','book'):'')+'</div>';
  body=flash+myVocabCard+list(items.map(row).join(''));
 }else if(cat==='exams'){
  const items=categoryItems('exams');
  body=tutorOverview28(profile())+section('Assessment')+list(items.slice(0,3).map(row).join(''))+
   group(fold('extraExams24','Placement & journal','Placement check and speaking journal',
    list(items.slice(3,5).map(row).join('')),'book')+
    fold('customPacks24','Custom JSON packs','Optional topic packs',packActivities(),'book'));
 }else{
  body=list(categoryItems(cat).map(row).join(''));
 }
 return header(def[1],circle('openFind','Find','search'),'practiceHome')+'<div class="activities">'+body+'</div>';
}
function practice(){
 if(practiceCat)return practiceCategoryView(practiceCat);
 return '<div class="nbPractice"><div class="nbMasthead"><div class="nbTitleWrap"><h1>Practice</h1></div></div>'+
  '<div class="searchPill">'+ic('search',20)+'<input type="search" id="findInput" aria-label="Find activities and settings" placeholder="Search activities and settings" value="'+esc(findQuery)+'"></div>'+
  '<div id="practiceBody">'+(findQuery.trim()?findMarkup(findQuery):practiceHomeBody())+'</div></div>';
}
function googleKeyButtons(){
 return btn('googleKey',googleReady?'Replace Google key':'Add Google API key','btn','lock')+
  (googleReady?'<div class="tools">'+btn('forgetGoogle','Remove key','soft')+'</div>':
   btn('googleKeys','Get a key in Google AI Studio ↗','link'));
}

let liveTask={};
function customData(raw){
 if(!raw||typeof raw.title!=='string')return null;
 const title=raw.title.trim().slice(0,180);
 return title?{title,summary:raw.summary===true,first:raw.first===true}:null;
}
function taskPrompt(own,mode){
 if(!own)return '';
 const title=own.title;
 if(mode==='debate')return title+(own.summary?' Summarise both sides, defend your position and answer an objection.':' Take a side, give evidence and respond to an objection.');
 if(own.summary)return 'Summarise in your own words: '+title+'. Cover the main idea, key details and conclusion.';
 return title;
}
function openTopic(){
 const live=page==='live',t=live?liveTask:lesson;
 const own=t.own;
 sheet('My own topic',
  '<label>Topic or title<input id="ownTitle" maxlength="180" placeholder="What I learnt from a podcast" value="'+esc(own?.title||'')+'"></label>'+
  '<label>Passage or notes (optional)<textarea id="ownText" rows="5" maxlength="2200" placeholder="Paste up to 2,200 characters here">'+esc(own?t.text:'')+'</textarea></label>'+
  '<label class="topicCheck"><input type="checkbox" id="ownSummary" '+(own?.summary?'checked':'')+'>I want to summarise'+(t.mode==='debate'?' both sides first':'')+'</label>'+
  (live?'<label class="topicCheck"><input type="checkbox" id="ownFirst" '+(own?.first!==false?'checked':'')+'>I’ll speak first</label><small>Leave both fields blank to introduce the topic by voice.</small>':'')+
  '<small>'+(live?'Google receives your topic and notes when you start. A report includes them only when you approve it.':'Read your notes before recording. They stay hidden while you speak. Optional AI feedback includes the notes.')+' Saved sessions and backups include this material.</small>',
  btn('saveTopic','Use my topic','btn','tick')+btn('dismiss','Cancel','btn alt'));
}
function saveTopic(){
 const live=page==='live',text=$('ownText').value.trim().slice(0,2200);
 let title=$('ownTitle').value.trim().replace(/\s+/g,' ').slice(0,180);
 if(!title&&text)title='My passage';
 if(!title&&live&&$('ownFirst').checked)title='My spoken topic';
 if(!title){toast('Add a topic or paste a passage.');return}
 const own={title,summary:$('ownSummary').checked,first:live&&$('ownFirst').checked};
 if(live){liveWord='';delete liveTask.resume;Object.assign(liveTask,{own,text})}
 else {
  lesson.own=own;lesson.text=text;lesson.prompt=taskPrompt(own,lesson.mode);
  lesson.heading=own.summary?'Summary practice':'My own topic';
  lesson.hint=own.summary?['Give the central idea first.','Paraphrase two important points.','Close with one takeaway.']:['Start with your view.','Give one example.','Wrap up your main point.'];
 }
 hide();render();
}
function topicTools(t,extra=''){
 return '<div class="tools">'+btn('ownTopic',t.own?'Edit my topic':'My own topic','soft','book')+
  (t.own?btn('clearTopic','Use a suggestion','soft','shuffle'):extra)+'</div>';
}
function sourceNotes(t){
 if(t.dayStep&&t===liveTask&&t.text)return '<div class="card"><b>Practice details sent to Google</b>'+t.text.split('\n').map(line=>'<p>'+esc(line)+'</p>').join('')+'</div>';
 return t.own&&t.text?'<details class="topicNotes"'+(t.resume?' open':'')+'><summary>'+(t.resume?'Context to send to Google':'Read passage or notes')+'</summary><p class="transcript">'+esc(t.text)+'</p></details>':'';
}
function pool23(kind=liveKind23,cat=liveCat23){
 return ESL_ALL.filter(t=>t.kind===kind&&(!cat||t.category===cat));
}
function ensureLiveItem23(){
 let t=eslTopicById(liveTopic23);
 if(!t||t.kind!==liveKind23||(liveCat23&&t.category!==liveCat23)){
  const list=pool23();
  t=list[0]||ESL_TOPICS[0]||null;
  liveTopic23=t?t.id:'';
  liveQ23=0;
 }
 if(t&&(liveQ23<0||liveQ23>=t.questions.length))liveQ23=0;
 return t;
}
function pickLive23(kind=liveKind23,cat=liveCat23,random=true,syncLevel=false){
 liveKind23=kind==='grammar'?'grammar':'topic';
 const cats=liveKind23==='grammar'?ESL_GRAMMAR_CATEGORIES:ESL_TOPIC_CATEGORIES;
 liveCat23=cats.includes(cat)?cat:'';
 const list=pool23(liveKind23,liveCat23);
 if(!list.length){liveTopic23='';liveQ23=0;return null}
 let next=list[0];
 if(random){
  const other=list.filter(t=>t.id!==liveTopic23),src=other.length?other:list;
  next=src[Math.floor(Math.random()*src.length)];
 }
 liveTopic23=next.id;liveQ23=0;
 if(syncLevel&&liveKind23==='grammar'&&C.levels.includes(next.level))liveLevel=next.level;
 return next;
}
function activeEslTopic23(){
 if(!liveTask.adaptive||liveTask.own||liveTask.check||liveTask.mock||liveTask.role||liveTask.episode)return null;
 const t=ensureLiveItem23();
 if(!t)return null;
 const i=Math.max(0,Math.min(liveQ23,t.questions.length-1));
 return {...t,startQ:i,questions:t.questions.slice(i).concat(t.questions.slice(0,i))};
}
function liveBrowserBody23(){
 const cats=liveKind23==='grammar'?ESL_GRAMMAR_CATEGORIES:ESL_TOPIC_CATEGORIES;
 const q=liveQuery23.trim().toLowerCase();
 if(!q&&!liveBrowseCat23){
  const allCount=pool23(liveKind23,'').length;
  return '<div class="list liveBrowseList">'+
   line('All categories',allCount+' topics','book','browseCat23','__all__')+
   cats.map(c=>{
    const items=pool23(liveKind23,c);
    const qTotal=items.reduce((n,t)=>n+t.questions.length,0);
    return line(c,items.length+' topics · '+qTotal+' questions','chat','browseCat23',c);
   }).join('')+'</div>';
 }
 const list=pool23(liveKind23,q?'':(liveBrowseCat23==='__all__'?'':liveBrowseCat23)).filter(t=>
  !q||(t.title+' '+t.category+' '+t.level+' '+t.questions.join(' ')).toLowerCase().includes(q));
 const back=!q?btn('browseCat23','All categories','link','back',''):'';
 return back+(list.length?'<div class="list liveBrowseList">'+list.map(t=>
  line(t.title,t.level+' · '+t.category+' · '+t.questions.length+' questions',t.kind==='grammar'?'book':'chat','pickTopic23',t.id,
   t.id===liveTopic23?pil('Selected'):ic('right',17))).join('')+'</div>':'<p>No matching topics found.</p>');
}
function renderLiveBrowser23(){
 sheet('Choose a topic',
  '<div class="segControl segTwo" role="tablist" aria-label="Library type">'+
   '<button type="button" role="tab" aria-selected="'+(liveKind23==='topic')+'" data-a="browseKind23" data-v="topic">ESL Topics ('+ESL_TOPICS.length+')</button>'+
   '<button type="button" role="tab" aria-selected="'+(liveKind23==='grammar')+'" data-a="browseKind23" data-v="grammar">Grammar ('+ESL_GRAMMAR.length+')</button></div>'+
  '<div class="searchPill">'+ic('search',20)+'<input type="search" id="liveFind23" aria-label="Find a topic or question" placeholder="Search topic, category or question" value="'+esc(liveQuery23)+'"></div>'+
  '<div id="liveBrowserBody23">'+liveBrowserBody23()+'</div>',
  btn('dismiss','Close','btn alt'));
}
function openLiveBrowser23(){
 liveBrowseCat23=liveCat23||'';liveQuery23='';
 renderLiveBrowser23();
}
function startConversation(opts){
 liveTask={adaptive:true,episode:opts.episode,role:opts.role||'',mock:!!opts.mock,form:formIndex(opts.form),check:!!opts.check,seconds:opts.seconds||0,slot:opts.slot??-1};hold=null;
 if(opts.scene)liveTask.own=customData({title:opts.scene});
 else{liveKind23=opts.kind==='grammar'?'grammar':'topic';liveCat23='';pickLive23(liveKind23,'',true)}
 liveWord='';liveFrom=page==='report'?'progress':page;liveLevel=opts.level||state.level;shareCall=!opts.check&&state.sharing.google;
 liveScene=Math.floor(Math.random()*C.scenes[state.goal].length);
 go('live');
}
function soloPractice(){
 const own=liveTask.own,esl=own?null:activeEslTopic23();
 begin('conversation',{slot:liveTask.slot,seconds:liveTask.seconds||120,override:{
   prompt:own?taskPrompt(own,'conversation'):esl?esl.title+'\n\nQuestion: '+esl.questions[0]:C.scenes[state.goal][liveScene],
   heading:esl?(esl.kind==='grammar'?'Grammar role-play':esl.category):'Solo role-play',episode:liveTask.episode,own,text:liveTask.text||'',level:liveLevel,
   esl23:esl?{id:esl.id,kind:esl.kind,title:esl.title,category:esl.category}:null
 }});
 if(liveTask.dayStep){DayFlow.bind(lesson,'live');lesson.text='';lesson.seconds=Math.min(180,lesson.seconds);lesson.transfer40=true;render(false)}
}

function callOptionsFold24(){
 const modeBlock=!liveTask.role&&state.prefs.style==='examiner'?'<small>Examiner feedback comes at the end. Use a Live check for level evidence.</small>':modePicker();
 const summary=styleNames[styleKey(state.prefs.style)]+' · '+coaching[modeKey(state.coaching)].tab+(shareCall&&shareable()?' · Memory on':'');
 return group(fold('liveMoreOptions','Call options',summary,
  (liveTask.role?'':'<div class="liveOptions"><label>Practice goal<select id="liveGoal">'+Object.keys(C.scenes).map(g=>'<option '+(state.goal===g?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label>'+
   '<label>Level<select id="liveLevel">'+C.levels.map(level=>'<option '+(liveLevel===level?'selected':'')+'>'+level+'</option>').join('')+'</select></label></div>')+
  partnerChoice()+modeBlock+memoryOption()+(!liveTask.check?livePreferences10():'')+
  line('Voice and pace',partners[state.prefs.voice]+' · '+tempos[state.prefs.tempo],'sound','voiceSetup'),'settings'));
}
function liveRolesSheet24(){
 const roles=Object.entries(roleLab).filter(([id])=>!['listen','sound'].includes(id)&&!advancedRoles[id]);
 const adv=Object.entries(advancedRoles);
 sheet('Role-plays & stories',
  section('Real-world role-plays')+list(roles.map(([id,[t,d]])=>line(t,d,'chat','roleLab',id)).join(''))+
  section('Story practice')+list(stories10.map(([title,scenes],i)=>line(title,'Episode '+(journey10(i).step+1)+' of '+scenes.length,'chat','story10',i)).join(''))+
  section('Advanced · C1–C2')+list(adv.map(([id,[t,d]])=>line(t,d,'chat','roleLab',id)).join('')),
  btn('dismiss','Back to scenes','btn alt'));
}
function eslModes31(esl){
 const n=esl.questions.length,limit=liveTask.limit31||0;
 const sizes=[5,10,20,30].filter(i=>i<n);
 return box(eyebrow('On this device')+
  '<p>Listen to each question and dictate or type your answer. Pause and resume without using AI requests.</p>'+
  btn('deviceStart31','Choose voice and start','btn alt','sound')+
  (state.journal.esl31?btn('eslResume31','Resume saved questions','link','arrow'):''))
  +section('Gemini Live')+
  (esl.kind==='grammar'?'':'<button class="switchline" role="switch" aria-checked="'+(!liveTask.skipRecap31)+'" data-a="recap31">Pronunciation recap from live audio<span class="switch '+(!liveTask.skipRecap31?'yes':'')+'"></span></button>')+
  (sizes.length?'<div class="tools">'+[...sizes,0].map(i=>btn('liveCount31',i?String(i):'All '+n,'choice '+((sizes.includes(limit)?limit:0)===i?'selected':''),'',i)).join('')+'</div>':'')+
  '<small>Questions per call · '+(sizes.includes(limit)?limit:n)+' · Live uses your Google quota.</small>';
}
function liveTurnOption28(){
 return '<button type="button" class="switchline" role="switch" aria-checked="'+!!liveTask.manualTurn28+'" data-a="liveTurnMode28" aria-describedby="liveTurnInfo28">Let me end my turn<span class="switch '+(liveTask.manualTurn28?'yes':'')+'"></span></button>'+
  '<small id="liveTurnInfo28">Tap Speak and then Done speaking to take your turn at your own pace.</small>';
}
function openLiveGear(){
 const own=liveTask.own,esl=own?null:activeEslTopic23();
 const body=
  (!own&&esl?'<div class="segControl segTwo" role="tablist" aria-label="Conversation mode">'+
   '<button type="button" role="tab" aria-selected="'+(liveKind23==='topic')+'" data-a="liveKind23" data-v="topic">ESL Topics ('+ESL_TOPICS.length+')</button>'+
   '<button type="button" role="tab" aria-selected="'+(liveKind23==='grammar')+'" data-a="liveKind23" data-v="grammar">Grammar ('+ESL_GRAMMAR.length+')</button></div>':'')+
  (liveTask.role==='mistake'&&liveTask.batch36?roundPreview36(liveTask.batch36):'')+
  (liveTask.role==='mistake'?
   (!liveTask.batch36?'<small id="mistakeTimeLabel28">Time goal</small><div class="tools" role="group" aria-labelledby="mistakeTimeLabel28">'+
    offeredGoals28().map(s=>'<button type="button" class="choice '+(liveTask.seconds===s?'selected':'')+'" data-a="mistakeTime28" data-v="'+s+'" aria-pressed="'+(liveTask.seconds===s)+'">'+(s/60)+' min</button>').join('')+'</div>':'')+
   '<button type="button" class="switchline" role="switch" aria-checked="'+!!liveTask.saveOutcome28+'" data-a="mistakeOutcome28">Save practice outcome<span class="switch '+(liveTask.saveOutcome28?'yes':'')+'"></span></button><small>Saves only your practice target, date and result counts on this device and in enabled backups.</small>':'')+
  (liveTask.mock?mockSetup():liveTask.check?checklist():liveTask.role&&liveTask.role!=='mistake'?roleSetup():liveTask.episode?episodeSetup10():
   (liveTask.dayStep||liveTask.role==='mistake'?'':topicTools(liveTask,esl?btn('browseLive23',liveCat23?esc(liveCat23):'Choose category','soft','book')+btn('nextScene','Shuffle','soft','shuffle'):btn('liveRoles24','Role-plays & stories','soft','chat')+btn('nextScene','Shuffle','soft','shuffle')))+
   (esl?eslModes31(esl)+'<details class="card" id="liveQs23"><summary>Questions ('+esl.questions.length+') · Start #'+(esl.startQ+1)+'</summary><small>Tap any question to ask it first.</small>'+
    ensureLiveItem23().questions.map((q,qi)=>'<button type="button" class="liveQItem" data-a="pickQ23" data-v="'+qi+'" aria-pressed="'+(qi===esl.startQ)+'"><span>'+(qi+1)+'. '+esc(q)+'</span></button>').join('')+'</details>':'')+
   sourceNotes(liveTask)+(esl||liveTask.dayStep||liveTask.role==='mistake'?'':callOptionsFold24()))+
  (!liveTask.check&&!liveTask.mock?liveTurnOption28():'')+
  tapeSwitch28()+
  line('Voice and pace',partners[state.prefs.voice]+' · '+tempos[state.prefs.tempo],'sound','voiceSetup')+
  (liveTask.adaptive&&!esl?btn('solo','Record solo offline','link','mic'):'')+
  '<small class="modelId">Google · '+esc(state.liveModel)+' · Check free quota before calling.</small>'+
  '<small>Google receives your voice, '+(esl?'topic and question list':liveTask.resume?'topic and previewed context':'topic, notes')+', goal and level.'+(state.prefs.liveTape20?' Saving your microphone audio locally.':'')+(!esl&&shareCall&&shareable()?' Tutor memory is included.':'')+'</small>';
 sheet('Speaking options',body,btn('dismiss','Done','btn'));
}
function openSpeakGear(){
 const l=lesson,assessment=['placement','check','monthly'].includes(l.mode);
 const surprise=!l.dayStep&&l.mode==='topic'&&!l.own&&!l.video21&&!l.localClip&&!l.esl23;
 const times=[...new Set([1,3,5,10,l.seconds/60])].sort((a,b)=>a-b);
 const body=
  (surprise?'<div class="option"><label for="theme">Topic</label><select id="theme">'+['',...C.themes].map(t=>'<option '+(theme===t?'selected':'')+' value="'+esc(t)+'">'+(t||'All topics')+'</option>').join('')+'</select></div>'+
   section('Speaking time')+'<div class="choices">'+times.map(n=>btn('duration',n+' min','choice '+(n*60===l.seconds?'selected':''),'',n)).join('')+'</div>'+
   '<button class="switchline" role="switch" aria-checked="'+!!l.prep+'" data-a="prep">30 seconds to prepare<span class="switch '+(l.prep?'yes':'')+'"></span></button>':'')+
  (['topic','debate'].includes(l.mode)&&!l.dayStep?topicTools(l):'')+sourceNotes(l)+(guidedFix22(l)?'':correctionGuide(l))+
  (l.localClip?clipControls8(l):'')+
  (l.unit>=1&&l.unit<=murphyCount()?box(eyebrow('Murphy · Unit '+l.unit)+'<h2>'+esc(murphyTitle(l.unit))+'</h2>'+btn('unitExercises','Open exercises','link','book',l.unit)):'')+
  captionChoice20(l)+
  (surprise?btn('lessonLive33','Switch to Gemini Live','link','mic'):'')+
  (assessment||l.dayStep||target21(l.phone21)?'':btn('type28','Type instead','link','book'));
 sheet('Practice options',body,btn('dismiss','Done','btn'));
}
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
   '<p class="speakConsent">Google receives your voice, topic and level.'+(!esl&&shareCall&&shareable()?' Tutor memory is included.':'')+' Tap ⚙ for options or preview.</p>'+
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
function setup(){
 if(lesson.mode==='shadow'&&!target21(lesson.phone21))return pronStage(lesson,"ready");
 if(target21(lesson.phone21))return soundSetup21(lesson);
 const l=lesson,m=C.modes[l.mode],assessment=['placement','check','monthly'].includes(l.mode);
 const surprise=!l.dayStep&&l.mode==='topic'&&!l.own&&!l.video21&&!l.localClip&&!l.esl23;
 const livePractice=!l.transfer40&&!surprise&&!assessment&&l.mode!=='shadow';
 const title=l.heading||m[0];
 return '<div class="speakStage"><div class="speakTop">'+circle('back','Back','close')+
  '<div class="speakTopTitle">'+ic('sound',18)+'<span>'+esc(title)+'</span></div>'+
  circle('speakGear','Practice options','settings')+'</div>'+
  '<div class="speakCanvas">'+
  '<div class="speakBubble is-coach"><p class="speakBubbleText">'+esc(l.prompt)+'</p>'+
  Studio.visual(l)+
  (l.text&&!l.own?'<p class="speakBubbleSub">'+(l.mode==='retell'&&!showText?'Listen before you look at the story.':Studio.emphasis(l.text))+'</p>':'')+
  '<div class="speakBubbleTools">'+
  '<button type="button" class="speakIconBtn" data-a="hear" aria-label="Read aloud" title="Read aloud">'+ic('sound',19)+'</button>'+
  (!l.dayStep&&l.mode==='topic'&&!l.own?'<button type="button" class="speakIconBtn" data-a="reroll" aria-label="Shuffle topic" title="Shuffle topic">'+ic('shuffle',19)+'</button>':l.mode==='retell'?'<button type="button" class="speakIconBtn" data-a="reveal" aria-label="Show or hide story" title="Show or hide story">'+ic('book',19)+'</button>':'')+
  '</div></div></div>'+
  '<div class="speakDock">'+
  '<button type="button" class="speakMicBtn" data-a="'+(livePractice?'lessonLive33':'start')+'" aria-label="'+(livePractice?'Start Gemini Live':'Start recording')+'">'+ic('mic',32)+'</button>'+
  '<small class="speakConsent">'+(livePractice?'Tap mic for Gemini Live · ⚙ for options':(l.prep?'30s prep · ':'')+'Up to '+short(l.seconds)+' · Tap ⚙ for options')+'</small></div></div>';
}
function recordScreen(){
 if(!preparing&&lesson.mode==='shadow')return pronStage(lesson,"recording");
 const l=lesson;
 const title=l.heading||C.modes[l.mode][0];
 return '<div class="speakStage"><div class="speakTop">'+circle('abort','End session','close')+
  '<div class="speakTopTitle">'+ic('sound',18)+'<span>'+esc(title)+'</span></div>'+
  '<span class="pill" id="time">'+clock(preparing?prepLeft:l.seconds-(met?.seconds||0))+'</span></div>'+
  '<div class="speakCanvas">'+
  '<div class="speakBubble is-coach"><p class="speakBubbleText">'+esc(l.responded?l.question:l.prompt)+'</p>'+
  Studio.visual(l)+
  (preparing&&l.own&&l.text?'<p class="speakBubbleSub">'+esc(l.text)+'</p>':'')+
  (l.text&&!l.own&&(!['retell','review'].includes(l.mode)||guidedFix22(l))?'<p class="speakBubbleSub">'+Studio.emphasis(l.text)+'</p>':'')+
  '<div class="speakBubbleTools">'+
  (visibleHints<l.hint.length?'<button type="button" class="speakIconBtn" data-a="hint" aria-label="Give me a hint" title="Hint">'+ic('bolt',19)+'</button>':'')+
  (l.question&&!l.responded&&!preparing?'<button type="button" class="speakIconBtn" data-a="followCheck" aria-label="Follow-up question" title="Follow-up">'+ic('chat',19)+'</button>':'')+
  '</div></div>'+
  l.hint.slice(0,visibleHints).map(a=>'<div class="speakBubble is-coach"><p class="speakBubbleSub">'+esc(a)+'</p></div>').join('')+
  '<div class="speakBubble is-user">'+
  '<small>'+(preparing?'Get ready…':paused?'Paused':'Listening…')+'</small>'+
  '<div id="waveform">'+Array.from({length:24},()=>'<i></i>').join('')+'</div>'+
  (target21(l.phone21)?'':recordCaption20())+'</div></div>'+
  '<div class="speakDock">'+(preparing?
   '<button type="button" class="speakMicBtn" data-a="record" aria-label="Start speaking now">'+ic('mic',32)+'</button><small class="speakConsent">Tap mic to start speaking now</small>':
   '<div class="speakDockRow"><button type="button" class="speakSideBtn is-left" data-a="pause" aria-label="'+(paused?'Resume':'Pause')+'" title="'+(paused?'Resume':'Pause')+'">'+ic(paused?'play':'pause',20)+'</button>'+
   '<button type="button" class="speakMicBtn '+(paused?'is-muted':'is-recording')+'" data-a="finish" aria-label="Finish recording">'+ic('stop',28)+'</button><span aria-hidden="true"></span></div>'+
   '<small class="speakConsent">'+(closing20?'Saving…':'Tap stop when finished')+'</small>')+'</div></div>';
}

const box=(body,extra='')=>`<div class="card ${extra}">${body}</div>`;
const metric=(v,label)=>`<div><strong>${v}</strong><small>${label}</small></div>`;
const metrics=rows=>`<div class="metrics">${rows.map(x=>metric(...x)).join('')}</div>`;
const canPlay=r=>r&&r.audio&&D.exists(r.id);
const playBtn=(r,title='Play answer')=>btn('play',playing===r.id?'Stop audio':title,'soft',playing===r.id?'stop':'play',r.id);
const dataLine=(key,v)=>`<div class="data"><span>${esc(key)}</span><b>${esc(v)}</b></div>`;
function skills(r,previous){
 if(!C.comparable(r,previous))previous=null;
 if(r.mode==='live'&&!Object.values(r.ai.levels).some(Boolean))return box('<b>More conversation needed</b><p>Give a longer answer with an example to get language estimates. Voice qualities are assessed separately by Gemini.</p>');
 return box(Object.entries(C.skills).filter(([k])=>r.ai?.grammarOnly?k==='accuracy':(r.mode!=='live'||r.audioReview23||!['clarity','fluency'].includes(k))).map(([k,name])=>{
    let a=r.ai.levels[k],p=previous?.ai?.levels[k];
    return `<div class="skill"><div class="row"><b>${name}</b><span>${p?'Last '+p+' &nbsp;·&nbsp; ':''}<b>${a||'Not assessed'}</b></span></div><div class="segments">${C.levels.map((l,i)=>`<i class="${i<=C.levels.indexOf(a)?'filled':''}"></i>`).join('')}</div></div>`
 }).join('')+'<small>Estimates for this sample. Missing skills need more evidence.</small>');
}
let speakClips=[];
function resetSpeakClips(){speakClips=[];}
function speakIcon(text,label='Listen'){
 const clean=String(text??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,1800);
 if(!clean)return '';
 const i=speakClips.length;
 speakClips.push(clean);
 return '<button type="button" class="speakMini" data-a="speakClip" data-v="'+i+'" aria-label="'+esc(label)+'">'+ic('sound',18)+'</button>';
}
function coachingFeedback(r,prev,detailsOnly=false){
 const a=r.ai,est=C.estimate(r);
 let feedback='';
 if(a){
   if(!a.usable)feedback=box('<div class="speakRow"><b>More speech needed</b>'+speakIcon('More speech needed. '+a.focus,'Listen to feedback')+'</div><p>'+esc(a.focus)+'</p>');
   else{
    let sameGoal=state.level===est&&state.setup;
    const intro=detailsOnly?'':quickReview22(r);
    feedback=practicePlan(r);
    if(isFeedback(r)&&r.note)feedback+=soundSummary(r);
    if(est&&r.mode==='placement')feedback+=box(`<div class="speakRow"><b>Estimated starting point · ${est}</b>${speakIcon('Estimated starting point '+est+'. '+C.aims[C.levels.indexOf(est)],'Listen to estimated starting point')}</div><p>${esc(C.aims[C.levels.indexOf(est)])}</p>${sameGoal?pil('Current level'):btn('useLevel','Set my level to '+est,'btn alt')}`);
    if(r.mode==='check')feedback+=box(`<div class="speakRow"><b>Level check</b>${speakIcon('Level check. '+(C.assess(r).passed?'This sample meets the next-level targets.':C.assess(r).issues.join(' ')),'Listen to level check')}</div><p>${C.assess(r).passed?'This sample meets the next-level targets.':esc(C.assess(r).issues.join(' '))}</p>${btn('progress','See level progress','link')}`);
    if(r.mode!=='live'&&a.follow)feedback+=box(`<div class="speakRow"><b>Your coach asks</b>${speakIcon(a.follow,'Listen to coach question')}</div><p>${esc(a.follow)}</p><div class="tools">${btn('read','Listen','soft','sound','follow')}${btn('reply','Reply','soft','mic')}</div>`);
    feedback+=studyPanel(r,prev);
    feedback=detailsOnly?improve22(r)+feedback:intro+improve22(r,feedback,state.prefs.feedbackView!=='Detailed');
   }
   if(!a.usable&&r.mode!=='live'&&a.transcript)feedback+=`<details><summary>Full transcript</summary><p class="transcript">${esc(a.transcript)}</p></details>`;
 }
 return feedback;
}
function remaining31(r){
 if(r?.mode!=='live'||!r.esl23?.id||!r.turns?.length)return null;
 const t=eslTopicById(r.esl23.id);
 if(!t)return null;
 if(deviceEsl31(r)&&Array.isArray(r.remaining31))return {...t,questions:r.remaining31.map(i=>t.questions[i]).filter(Boolean)};
 return {...t,questions:eslProgress31(t,r.turns).remaining};
}
function report(){
 if(isUnsavedTake(item))return unsavedTakeReport(item);
 const body=reportBody31(),next=DayFlow.after(item);
 const view=next&&body.includes('</header>')?body.replace('</header>',()=>'</header>'+next):next+body;
 return view.includes('id="review32-practice"')?view:view+remainingPanel31(item);
}
function remainingPanel31(r){
 const left=remaining31(r);
 if(!left?.questions.length||previousAudio22())return '';
 return more22('remaining32',left.questions.length+' more topic questions','<p>These questions had no matching answer in this transcript. Caption gaps can affect the count.</p>'+btn('deviceRemaining31',isDraft()||unsavedReport===item?'Save and continue on device':'Continue on device','btn alt','sound'));
}
function reportBody31(){
 resetSpeakClips();
 const saved=previousAudio22();
 if(saved)return retryNotice22(saved);
 if(typed28(item))return typedReport28(item);
 if(isFeedback(item))return importedReport(item);
 if(item.mode==='shadow'&&!(item.ai?.usable&&item.ai.shadow))return pronStage(item,'review');
 if(item.ai?.usable&&!isFeedback(item))return report22(item,state.log.find(q=>q.id!==item.id&&q.time<item.time&&q.mode===item.mode&&q.ai?.usable));
 if(item.mode==='live'&&item.role==='sound')return voiceReport28(item);
 if(item.mode==='live')return liveReport(item);
 let r=item,a=r.ai,prev=state.log.filter(q=>q.time<r.time&&q.ai?.usable).find(q=>q.mode===r.mode)||state.log.find(q=>q.time<r.time&&!isFeedback(q)&&q.ai?.usable);
 let baseline=state.log.find(q=>q.id===r.parent),est=C.estimate(r),alive=canPlay(r);
 let stat=a&&a.usable&&a.transcript?C.stats(a,r.seconds):null;
 let feedback=coachingFeedback(r,prev);
 if((!a||!a.usable)&&alive&&r.mode==='topic'){
  const desc=r.voice<3?'The recording has very little detected speech. Check your microphone or try a quieter room.':
   googleReady?'Send your audio to Gemini to check fluency, clarity, accuracy, range, coherence, pronunciation, grammar and vocabulary.':'Add your Google API key to send your audio directly for full coaching.';
  const action=googleReady?btn('sendGoogleAudio',!a?'Check all skills with audio':'Try audio feedback again','btn','sound'):btn('googleKey','Add Google API key','btn','lock');
  feedback=(a?feedback:'')+box('<b>'+(a?'Try audio feedback again':'Full audio feedback')+'</b><p>'+desc+'</p>'+action);
 }
 if(r.mode!=='monthly'&&!r.soundKey&&!r.repair&&(!a||!a.usable)){
    let ratio=r.voice/Math.max(1,r.seconds);
    feedback+=box(`<b>Try this on your next take</b><p>${ratio<.2?'Move closer to the microphone. Speak for three short sentences and play them back.':r.pauses>r.seconds/12?'Plan the next point before starting. Connect two sentences with “because” or “so”.':esc(C.advice[C.suggest(learningState()).weak])}</p>${btn('reply','Take a follow-up question','link')}`);
 }
 let old=baseline||state.log.find(q=>q.time<r.time&&q.mode===r.mode);
 if(r.mode==='placement'&&!est)feedback+=box('<b>Choose your starting level</b><p>Play back your answer. Pick the description you can manage without help. A longer recording with AI feedback can give you an estimate.</p>'+btn('chooseLevel','Compare all six levels','btn alt'));
 let comparison=old&&r.mode!=='monthly'&&!r.soundKey?section(baseline?'Compare attempts':'Previous session in this mode')+box(dataLine('Recorded time',clock(old.seconds)+' → '+clock(r.seconds))+dataLine('Estimated speech',clock(old.voice)+' → '+clock(r.voice))+dataLine('Pauses of 2s or longer',old.pauses+' → '+r.pauses)+(canPlay(old)?playBtn(old,'Play earlier take'):'')):'';
 return header('Session report',btn('done','Done','link'))+eyebrow(esc(C.modes[r.mode][0])+' &nbsp; / &nbsp; '+fmt(r.time))+`<h2 class="reportTitle">${esc(r.prompt)}</h2>`+
 metrics([[clock(r.seconds),'Recorded'],[clock(r.voice),'Speech ≈'],[r.pauses,'Long pauses']])+
 (stat?metrics([[stat.words,'Words'],[stat.pace,'Words/min'],[stat.fillers,'Um / uh']]):'')+
 '<small>Noise can affect speech and pause estimates.</small>'+sourceNotes(r)+
 wordResult32(r)+Studio.selfCheck(r)+repeatResult22(r)+topicActions(r)+(alive?playback20(r):canRepeatTopic(r)||guidedFix22(r)?'':btn('retry','Try again','soft','refresh'))+recordingReview20(r)+audioFallback28(r)+
  videoLink21(r)+episodeReport10(r)+checkWarning(r)+fluencyCard(r)+compareSound(r)+listenReview(r)+(r.mode==='monthly'?monthlyResult(r):attemptGrade(r)+nextStep(r))+(a?.usable?'':grammarCard(r))+feedback+(a&&!a.usable&&speech20(r)&&!r.flagged?more22('reviewAgain','Re-evaluate session','<p>Compare a temporary second opinion. Your saved report and grades stay unchanged.</p>'+reportControls()):'')+comparison+
 takeMenu20(r)+'<div class="reportFooter">'+btn('done','Finish review','btn')+(a?flagControl8(r):'')+btn('remove','Delete this session','link negative')+'</div>';
}
function historyRow(r){
 if(typed28(r))return line('Text practice',fmt(r.time)+' · '+(r.ai?.usable?'Feedback ready':'Saved answer'),'book','history',r.id);
 if(isFeedback(r))return line(r.prompt,fmt(r.time)+' · Gemini · '+(r.ai?'Imported feedback':'Imported note'),'chat','history',r.id);
 if(r.mode==='live'&&(r.role==='sound'||r.esl23))return line(r.prompt,fmt(r.time)+' · '+(r.role==='sound'?'Pronunciation coach':r.esl23.kind==='grammar'?'Grammar coach':'ESL discussion'),r.role==='sound'?'sound':'chat','history',r.id);
 if(r.voiceModel==='device-esl31')return line(r.prompt,fmt(r.time)+' · Device practice · '+(r.ai?'Report ready':'Saved answers'),'book','history',r.id,ic('right',17));
 if(r.mode==='live')return line((r.mock?'Speaking mock · ':r.adaptive?'Conversation · ':'Live · ')+(r.own?.title||r.goal),fmt(r.time)+' · '+clock(r.seconds)+' · '+(r.ai?'Report ready':'Saved captions'),'sound','history',r.id,ic('right',17));
 return line(C.modes[r.mode][0],fmt(r.time)+' · '+clock(r.seconds)+' · '+r.prompt,C.modes[r.mode][2],'history',r.id,ic('right',17))}
function levelActions(passed){
 if(!state.setup)return btn('chooseLevel','Set practice level','btn alt','flag');
 const advance=state.level!=='C2'&&passed>=C.required;
 const choose=advance?btn('advance','Move to '+next(),'btn','arrow'):
  googleReady?btn('checkLive','Try live check','btn alt','mic'):'';
 return choose+
  btn('stretch','Try a speaking challenge',choose?'link':'btn alt','mic');
}
const progressMistakeTabs=[['grammar','Grammar'],['vocabulary','Vocabulary'],['phrases','Phrases'],['pronunciation','Pronunciation']];
let progressMistakeTab='grammar';
function grammarMistakes36(r){
 return r.ai?.usable?(r.ai.corrections||[]).map((fix,index)=>({fix,index})).filter(({fix})=>
  fix.kind!=='usage'&&!C.optionalWording(fix)&&fix.said&&fix.better&&fix.said!==fix.better):[];
}
function historicalFix36(key){
 const match=/^history:(\d+):(.+)$/.exec(String(key));
 if(!match)return null;
 const r=learningState().log.find(row=>row.id===match[2]);
 if(!r)return null;
 const entry=grammarMistakes36(r).find(x=>x.index===Number(match[1]));
 if(!entry)return null;
 const fix=entry.fix,tag=C.skillTag(fix.tag||fix.better);
 const review=C.errors(learningState()).find(x=>x.tag===tag);
 return {...review,...fix,tag,sessionId:r.id,drill:r.ai.drill,wins:review?.wins||0,
  due:review?.due??(C.dayNo(r.time)+1),mastered:!!review?.mastered};
}
function grammarMistakeRows36(rows){
 return rows.flatMap(r=>grammarMistakes36(r).map(({fix,index})=>
  line(fix.better,fmt(r.time)+' · '+fix.said,'book','historicalMistake36','history:'+index+':'+r.id)));
}
function grammarBank36(offset=0){
 const rows=grammarMistakeRows36(learningState().log);
 sheet('Grammar bank',rows.length?list(rows.slice(offset,offset+15).join('')):box('No grammar corrections saved yet.'),
  (offset>0?btn('grammarBank36','Previous','soft','',Math.max(0,offset-15)):'')+
  (offset+15<rows.length?btn('grammarBank36','Next','soft','',offset+15):''));
}
let activeMistakeNav36=null,vocabCardIndex10=0,vocabCardOpen10=false;
function grammarKeys36(rows){
 return rows.flatMap(r=>grammarMistakes36(r).map(({index})=>'history:'+index+':'+r.id));
}
function buildMistakeQueue36(rows){
 const g=grammarKeys36(rows).map(key=>({kind:'grammar',key}));
 const words=dayWords36(rows);
 const v=words.filter(w=>!/\s/.test(w.phrase.trim())).map(w=>({kind:'word',key:w.key}));
 const p=words.filter(w=>/\s/.test(w.phrase.trim())).map(w=>({kind:'word',key:w.key}));
 return [...g,...v,...p];
}
function cleanMyVocab10(list){
 if(!Array.isArray(list))return [];
 const seen=new Set(),out=[];
 for(const item of list){
  if(!item||typeof item!=='object')continue;
  const phrase=clean20(item.phrase||'',120);
  if(!phrase)continue;
  const key=normalPhrase(phrase);
  if(!key||seen.has(key))continue;
  seen.add(key);
  const source=clean20(item.source||'',120);
  out.push({
   id:clean20(item.id||('mv_'+key.slice(0,24)),48),
   phrase,source:source.toLowerCase()===phrase.toLowerCase()?'':source,
   meaning:clean20(item.meaning||'',240),
   usage:clean20(item.usage||'',180),
   example:clean20(item.example||'',240),
   addedAt:Number.isFinite(item.addedAt)?item.addedAt:Date.now()
  });
  if(out.length>=500)break;
 }
 return out;
}
function vocabDeck10(){
 const seen=new Set(),out=[];
 const add=w=>{const p=(w?.phrase||'').trim();if(!p)return;const k=normalPhrase(p);if(seen.has(k))return;seen.add(k);out.push(w);};
 const prof=profile();
 for(const w of [...cleanMyVocab10(state.myVocab),...(prof.due||[]),...(prof.deck||[]),...dayWords36(learningState().log)])add(w);
 return out;
}
let myVocabDraft10={text:'',provider:'',preview:null,error:''};
function myVocabProvider10(){
 const ok=p=>p==='google'||p==='opencode';
 if(ok(myVocabDraft10.provider)&&hasKey(myVocabDraft10.provider))return myVocabDraft10.provider;
 if(ok(state.reportProvider)&&hasKey(state.reportProvider))return state.reportProvider;
 for(const p of ['opencode','google'])if(hasKey(p))return p;
 return ok(myVocabDraft10.provider)?myVocabDraft10.provider:ok(state.reportProvider)?state.reportProvider:'opencode';
}
function parseRawVocab10(raw){
 const lines=String(raw||'').split(/[\r\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,40);
 const out=[];
 for(const line of lines){
  const clean=line.replace(/^[-*•\d.)\s]+/,'').trim();
  if(!clean)continue;
  let source='',phrase=clean,meaning='';
  const arrow=clean.match(/^(.+?)\s*(?:->|→|=>)\s*(.+)$/);
  if(arrow){
   source=arrow[1].trim();phrase=arrow[2].trim();
   const split=phrase.match(/^(.+?)\s*(?:[-–—:]\s+)(.+)$/);
   if(split){phrase=split[1].trim();meaning=split[2].trim();}
  }else{
   const split=clean.match(/^(.+?)\s*(?:[-–—:]\s+)(.+)$/);
   if(split){phrase=split[1].trim();meaning=split[2].trim();}
  }
  if(phrase)out.push({phrase,source,meaning,usage:'',example:''});
 }
 return cleanMyVocab10(out);
}
function openMyVocabSheet10(){
 const p=myVocabProvider10(),ready=hasKey(p),model=selectedModel(p);
 if(Array.isArray(myVocabDraft10.preview)&&myVocabDraft10.preview.length){
  const rows=myVocabDraft10.preview.map((w,i)=>'<div class="myVocabRow"><div class="grow"><b>'+(w.source?'<span class="vocabFrom">'+esc(w.source)+'</span><span class="vocabArrow">→</span>':'')+'<span class="vocabTo">'+esc(w.phrase)+'</span></b>'+(w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+(w.example?'<small>'+esc(w.example)+'</small>':'')+'</div><div class="myVocabTools"><button type="button" class="speakIconBtn" data-a="myVocabDropPreview10" data-v="'+i+'" aria-label="Remove">'+ic('close',17)+'</button></div></div>').join('');
  sheet('Review formatted vocab','<small>Formatted '+myVocabDraft10.preview.length+' '+(myVocabDraft10.preview.length===1?'item':'items')+'. Tap Save to add them to My vocab and your Daily Flashcard.</small><div class="myVocabList">'+rows+'</div>',btn('myVocabCommit10','Save '+myVocabDraft10.preview.length+' to My vocab','btn','tick')+btn('openMyVocab10','Edit pasted text','btn alt','back'));
  return;
 }
 const tabs='<div class="reportOptions" role="group" aria-label="AI provider for vocab formatting">'+Object.entries(activeReportProviders).map(([id,label])=>'<button type="button" data-a="myVocabProvider10" data-v="'+id+'" aria-pressed="'+(p===id)+'">'+label+(hasKey(id)?'':' · no key')+'</button>').join('')+'</div>';
 const keyHint=!ready?'<small>No '+esc(providerName(p))+' key added yet. '+btn('myVocabKey10','Add '+providerName(p)+' key','link','lock',p)+'</small>':'<small class="modelId">Using '+esc(providerName(p))+' · '+esc(model||'choose a model in Settings')+'</small>';
 sheet('Add to My vocab',
  tabs+keyHint+
  (myVocabDraft10.error?issue22(myVocabDraft10.error):'')+
  '<label>Paste words, phrases, or X → Y pairs<textarea id="myVocabInput" rows="5" maxlength="4000" placeholder="e.g.&#10;feasible&#10;very tired -> exhausted&#10;put off - delay a task">'+esc(myVocabDraft10.text)+'</textarea></label>'+
  '<small>Send to AI automatically adds meanings, examples, and X → Y upgrades. Only the text above is sent.</small>',
  (ready&&model?btn('myVocabFormat10','Send to AI & format','btn','bolt'):btn('myVocabKey10','Add '+providerName(p)+' key','btn','lock',p))+
  btn('myVocabSaveRaw10','Save without AI','btn alt','tick'));
}
function receiveMyVocab10(v){
 busy='';requested='';hide();
 const items=cleanMyVocab10(v?.phrases);
 if(!items.length){myVocabDraft10.error='No vocabulary items were returned. Try pasting clearer words or phrases.';openMyVocabSheet10();return;}
 myVocabDraft10.error='';myVocabDraft10.preview=items;
 openMyVocabSheet10();
}
function saveMyVocabItems10(items){
 const incoming=cleanMyVocab10(items);
 if(!incoming.length){toast('Paste at least one word or phrase first.');return false;}
 const merged=cleanMyVocab10([...incoming,...(state.myVocab||[])]);
 const old=state.myVocab;
 state.myVocab=merged;
 if(!persist()){state.myVocab=old;return false;}
 myVocabDraft10={text:'',provider:myVocabDraft10.provider,preview:null,error:''};
 vocabCardIndex10=0;vocabCardOpen10=false;
 hide();render(false);toast('Saved '+incoming.length+' '+(incoming.length===1?'item':'items')+' to My vocab.');
 return true;
}
function mistakeNavBar36(queue,idx){
 if(queue.length<2||idx<0)return '';
 const prev=idx>0?String(idx-1):'',next=idx+1<queue.length?String(idx+1):'';
 return '<div class="mistakeNavBar">'+
  '<button type="button" class="mistakeNavBtn" data-a="mistakeJump36" data-v="'+prev+'"'+(!prev?' disabled':'')+'>'+ic('back',16)+'Prev</button>'+
  '<small>'+(idx+1)+' / '+queue.length+'</small>'+
  '<button type="button" class="mistakeNavBtn" data-a="mistakeJump36" data-v="'+next+'"'+(!next?' disabled':'')+'>Next'+ic('arrow',16)+'</button></div>';
}
function nextMistakeNav36(){
 const nav=activeMistakeNav36;
 if(!nav||!Array.isArray(nav.queue)||nav.index+1>=nav.queue.length)return null;
 return nav.queue[nav.index+1];
}
function openMistakeQueueItem36(item){
 if(!item)return;
 if(item.kind==='word')dayWordDetail36(item.key);
 else historicalMistake36(item.key);
}
function historicalMistake36(key){
 const fix=historicalFix36(key);
 if(!fix)return;
 const queue=buildMistakeQueue36(page==='progress'?selectedMistakeRows36():learningState().log);
 const idx=queue.findIndex(x=>x.kind==='grammar'&&x.key===key);
 activeMistakeNav36=idx>=0?{queue,index:idx}:null;
 const [original,corrected]=mistakeComparison32(fix.said,fix.better);
 sheet('Grammar correction',mistakeNavBar36(queue,idx)+skillHint22(fix)+box('<b>Your wording</b><p>'+original+'</p><b>Corrected wording</b><p>'+corrected+'</p>'+
  (fix.why?'<small>'+esc(fix.why)+'</small>':''))+
  list(line('Try without hints','Give your own example','mic','fresh32',key)+
   line('Open source report','','right','history',fix.sessionId)+
   line('Listen to the correction','','sound','listenFix32',key)+
   line('Practise with Gemini Live','','mic','liveFix33',key)),
  btn('choice32','Practise this mistake','btn','tick',key));
}
let mistakeDay36=null,dayRound36=null,historySearch='';
function dayWords36(rows){
 return rows.flatMap(r=>r.ai?.usable&&Array.isArray(r.ai.phrases)?wordRows22(r)
  .filter(w=>typeof w.phrase==='string'&&w.phrase.trim()).map(w=>({...w,key:w.index+':'+r.id,time:r.time})):[]);
}
function dayWordDetail36(key){
 const rows=page==='progress'?selectedMistakeRows36():learningState().log;
 const all=dayWords36(rows),w=all.find(x=>x.key===key);
 if(!w)return;
 const isPhrase=/\s/.test(w.phrase.trim());
 const queue=buildMistakeQueue36(rows);
 const idx=queue.findIndex(x=>x.kind==='word'&&x.key===key);
 activeMistakeNav36=idx>=0?{queue,index:idx}:null;
 sheet(isPhrase?'Phrase':'Vocabulary',mistakeNavBar36(queue,idx)+'<h3>'+esc(w.phrase)+'</h3>'+
  (w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+wordDetail32({...w,usageNote:w.usageNote||w.usage})+
  (w.example&&w.example!==w.improved?'<small>Example</small><p>'+esc(w.example)+'</p>':'')+
  btn('hearDayWord36','Listen','link','sound',key),
  btn('quizDayWord36','Multiple choice','btn','tick',key)+btn('dayWordLive36','Practise with Gemini Live','soft','mic',key));
}
function startDayWordLive36(key){
 const w=dayWords36(selectedMistakeRows36()).find(entry=>entry.key===key);
 if(!w)return;
 liveWordRecall22(w);
}
function selectedMistakeRows36(now=Date.now()){
 const ls=learningState().log.filter(r=>Number.isFinite(r.time)&&r.time<=now);
 if(mistakeDay36===null||mistakeDay36==='all')return ls;
 return ls.filter(r=>C.dayNo(r.time)===mistakeDay36);
}
function dayReviewItems36(rows){
 return {grammar:rows.flatMap(r=>grammarMistakes36(r).map(({fix})=>fix)),words:dayWords36(rows)};
}
function dayTargets36(rows){
 return reviewTargets36(dayReviewItems36(rows));
}
function reviewTargets36(items){
 const grammar=items.grammar.map(cleanMistake28);
 const words=items.words.map(w=>cleanMistake28({practiceType:'word',recall:true,tag:'Recall in context',better:w.phrase,why:w.meaning,practice:practiceCue32(w)}));
 const seen=new Set();
 return [...grammar,...words.filter(w=>!/\s/.test(w.better)),...words.filter(w=>/\s/.test(w.better))].filter(m=>{
  const key=JSON.stringify([m.practiceType||'grammar',m.said,m.better]).toLowerCase();
  if(seen.has(key))return false;
  seen.add(key);return true;
 });
}
function startDayQuiz36(key){
 startRevisionQuiz36(dayReviewItems36(selectedMistakeRows36()),key);
}
function startRevisionQuiz36(items,key){
 const seenG=new Set(),seenW=new Set();
 const uniqueGrammar=items.grammar.filter(fix=>{
  const k=JSON.stringify([fix.said||'',fix.better||'']).toLowerCase();
  if(seenG.has(k))return false;seenG.add(k);return true;
 });
 const uniqueWords=items.words.filter(w=>{
  const k=normalPhrase(w.phrase||'');
  if(!k||seenW.has(k))return false;seenW.add(k);return true;
 });
 const terms=uniqueWords.map(w=>w.phrase);
 const wordQuestion=w=>({...wordQuestion36(w,terms),category:/\s/.test(w.phrase.trim())?'Phrases':'Vocabulary',explanation:w.improved||w.example||w.meaning});
 const selected=key&&items.words.find(w=>w.key===key);
 const grammar=key?[]:uniqueGrammar.map(fix=>({...grammarQuestions36(fix)[0],category:'Grammar',explanation:fix.why}));
 const vocab=(selected?[selected]:key?[]:uniqueWords).map(wordQuestion);
 const groups=[grammar,vocab.filter(q=>q.category==='Vocabulary'),vocab.filter(q=>q.category==='Phrases')];
 const questions=groups.flat();
 if(!questions.length)return;
 dayRound36={questions,index:0,answered:false,score:0};
 showDayQuestion36();
}
function showDayQuestion36(choice){
 const round=dayRound36,q=round?.questions[round.index];
 if(!q)return;
 const step=round.index+1,total=round.questions.length,pct=Math.round((step/total)*100);
 const heading=q.category+' \u00b7 '+step+' of '+total;
 const prog='<div class="revProgWrap"><span class="pill">'+esc(q.category)+'</span><div class="revProgBar"><i style="width:'+pct+'%"></i></div><small>'+step+'/'+total+'</small></div>';
 const cueHtml=q.cue?'<div class="revCueCard"><div class="row"><p>'+esc(q.cue)+'</p><button type="button" class="speakIconBtn" data-a="say" data-v="'+esc(q.cue)+'" aria-label="Listen" title="Listen">'+ic('sound',18)+'</button></div></div>':'';
 const prompt=prog+'<h3>'+esc(q.title)+'</h3>'+cueHtml;
 const keys=['A','B','C','D'];
 if(choice===undefined)return sheet(heading,prompt+'<div class="revOptList">'+q.options.map((option,i)=>'<button type="button" class="revOpt" data-a="answerDay36" data-v="'+i+'"><span class="revOptKey">'+(keys[i]||i+1)+'</span><span>'+esc(option)+'</span></button>').join('')+'</div>');
 if(round.answered||!Number.isInteger(choice)||!q.options[choice])return;
 round.answered=true;
 const right=q.options[choice]===q.answer,last=round.index===round.questions.length-1;
 if(right)round.score++;
 if(q.category==='Grammar')Learning31.record({kind:'repairquiz',key:'choice',correct:right,hinted:false,time:Date.now()});
 else if(right)recordRecognition22(q.answer);
 const results=q.options.map((option,i)=>{
  const correct=option===q.answer,chosen=i===choice;
  const label=[chosen?'Your answer':'',correct?'Correct answer':''].filter(Boolean).join(' · ');
  return '<li class="choiceResult33'+(correct?' correct':'')+(chosen?' selected':'')+'">'+esc(option)+(label?'<small>'+label+'</small>':'')+'</li>';
 }).join('');
 const nextNav=last&&total===1?nextMistakeNav36():null;
 sheet(right?'Correct':'Review your answer',prompt+'<ul class="choiceResults33">'+results+'</ul>'+
  (q.explanation?'<div class="revCueCard"><p>'+esc(q.explanation)+'</p></div>':'')+
  (last?'<div class="revScoreCard"><b>Round complete</b><span class="pill">'+round.score+' of '+total+' correct</span></div>':''),
  last?(nextNav?btn('mistakeNext36',nextNav.kind==='word'?'Next word':'Next mistake','btn','arrow')+btn('dismiss','Done','btn alt','tick'):btn('dismiss','Done','btn','tick')):btn('nextDayQuestion36','Next question','btn','arrow'));
}
let mistakeSearchOpen=false,mistakeQuery='';
const expandedMistakeDays=new Set();
const MISTAKE_DAY_LIMIT=6;
function filterMistakeCards(){
 const list=$('mistakeCards');
 if(!list)return;
 const query=mistakeQuery.trim().toLowerCase();
 list.classList.toggle('is-searching',!!query);
 let visible=0;
 for(const card of list.querySelectorAll('.nbEntry')){
  card.hidden=!!query&&![...card.querySelectorAll('.nbBetter,.nbSaid,.nbNote')].some(line=>
   line.textContent.slice(line.querySelector('.dayVisuallyHidden')?.textContent.length||0).toLowerCase().includes(query));
  if(!card.hidden)visible++;
 }
 for(const grp of list.querySelectorAll('.nbDayGroup')){
  if(query){
   const hasVisible=!!grp.querySelector('.nbEntry:not([hidden])');
   grp.hidden=!hasVisible;
   if(hasVisible)grp.open=true;
  }else{
   grp.hidden=false;
   grp.open=grp.dataset.defaultOpen==='1';
  }
 }
 $('mistakeNoMatch').hidden=visible>0||!query;
}
function comparisonCard36(action,key,original,corrected,kind='grammar'){
 const [before,after]=mistakeComparison32(original,corrected);
 return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(key)+'">'+
  '<span class="nbEntryBody">'+
   '<span class="nbLine isBetter">'+ic('tick')+'<span class="nbBetter"><span class="dayVisuallyHidden">Correction: </span>'+after+'</span></span>'+
   '<span class="nbLine isSaid">'+ic('close')+'<span class="nbSaid"><span class="dayVisuallyHidden">Original: </span>'+before+'</span></span>'+
  '</span>'+ic('right')+'</button>';
}
function grammarNotebookRow36(r,fix,index){
 return comparisonCard36('historicalMistake36','history:'+index+':'+r.id,fix.said,fix.better,'grammar');
}
function notebookItemRow36(title,meta,iconName,action,val,time,kind,from){
 if(from&&from!==title){
  if(kind==='phrase'||kind==='vocab'){
   return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(val)+'">'+
    '<span class="nbEntryBody"><span class="nbLine isUpgrade">'+ic(iconName)+'<span class="nbBetter"><span class="nbFrom">'+esc(from)+'</span><span class="nbArrow" aria-hidden="true"> \u2192 </span><span class="nbTo">'+esc(title)+'</span></span></span>'+
    (meta?'<span class="nbLine isNote"><span class="nbNote">'+esc(meta)+'</span></span>':'')+
    '</span>'+ic('right')+'</button>';
  }
  return comparisonCard36(action,val,from,title,kind);
 }
 return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(val)+'">'+
  '<span class="nbEntryBody"><span class="nbLine isBetter">'+ic(iconName)+'<span class="nbBetter">'+esc(title)+'</span></span>'+
  (meta?'<span class="nbLine isNote"><span class="nbNote">'+esc(meta)+'</span></span>':'')+
  '</span>'+ic('right')+'</button>';
}
function yesterdayMistakes36(now){
 const today=C.dayNo(now),isAll=mistakeDay36===null||mistakeDay36==='all',day=isAll?'all':mistakeDay36;
 const recent=selectedMistakeRows36(now);
 const days=new Set([today,today-1,...(typeof day==='number'?[day]:[]),...learningState().log.filter(r=>Number.isFinite(r.time)&&r.time<=now).map(r=>C.dayNo(r.time))]);
 const dates='<option value="all"'+(isAll?' selected':'')+'>All dates (actionable)</option>'+
  [...days].sort((a,b)=>b-a).map(d=>'<option value="'+d+'"'+(d===day?' selected':'')+'>'+
  esc(d===today?'Today':d===today-1?'Yesterday':date20(d))+'</option>').join('');
 const p=isAll?profile('',now):null;
 const masteredTags=p?new Set((p.errors||[]).filter(e=>e.strictMastered).map(e=>e.tag)):null;
 const dismissedTags=p?new Set(p.dismissedTags||[]):null;
 const grammarItems=recent.flatMap(r=>grammarMistakes36(r).map(({fix,index})=>({r,fix,index}))).filter(({fix})=>{
  if(!isAll)return true;
  const tag=C.skillTag(fix.tag||fix.better);
  return !masteredTags.has(tag)&&!dismissedTags.has(tag);
 });
 const words=dayWords36(recent);
 const vocabItems=words.filter(w=>!/\s/.test(w.phrase.trim()));
 const phraseItems=words.filter(w=>/\s/.test(w.phrase.trim()));
 const pronItems=recent.flatMap(r=>(!deviceEsl31(r)&&(r.mode==='live'||r.audioReview23||r.includeVoice||r.audio)?C.notes(r):[]).map(note=>({r,note})));
 const counts={grammar:grammarItems.length,vocabulary:vocabItems.length,phrases:phraseItems.length,pronunciation:pronItems.length};
 const tabs=progressMistakeTabs.map(([key,label])=>'<button data-a="progressMistake36" data-v="'+key+
  '" aria-label="'+label+' ('+counts[key]+')" aria-pressed="'+(progressMistakeTab===key)+'">'+label+(counts[key]?' · '+counts[key]:'')+'</button>').join('');
 const labels={grammar:'grammar corrections',vocabulary:'vocabulary suggestions',phrases:'phrase suggestions',pronunciation:'pronunciation notes'};
 const hasPractice=words.length||grammarItems.length;
 let items;
 if(progressMistakeTab==='grammar')items=grammarItems.map(({r,fix,index})=>({html:grammarNotebookRow36(r,fix,index),time:r.time}));
 else if(progressMistakeTab==='pronunciation')items=pronItems.map(({r,note})=>({
  html:notebookItemRow36(note.target||'Pronunciation note',note.observation||note.practice,'sound','history',r.id,r.time,'pron'),time:r.time}));
 else items=(progressMistakeTab==='phrases'?phraseItems:vocabItems).map(w=>({
  html:notebookItemRow36(w.phrase,w.source?(w.meaning||w.example||''):(w.meaning||w.example||'Recall in context'),'book','dayWordDetail36',w.key,w.time,progressMistakeTab==='phrases'?'phrase':'vocab',w.source||''),time:w.time}));
 const renderDayRows=(listItems,groupKey)=>{
  const expanded=expandedMistakeDays.has(groupKey)||listItems.length<=MISTAKE_DAY_LIMIT;
  const body=listItems.map((it,idx)=>idx>=MISTAKE_DAY_LIMIT?it.html.replace('class="nbEntry ','class="nbEntry is-capped '):it.html).join('');
  const extra=listItems.length-MISTAKE_DAY_LIMIT;
  return {expanded,html:body+(extra>0&&!expanded?'<button class="nbShowMore" data-a="expandMistakeDay" data-v="'+esc(groupKey)+'">Show '+extra+' more</button>':'')};
 };
 let listHtml='';
 if(items.length){
  if(isAll){
   const byDay=[];
   const byDayMap=new Map();
   for(const it of items){
    const t=Number.isFinite(it.time)?it.time:now;
    const dNo=C.dayNo(t);
    if(!byDayMap.has(dNo)){
     const g={dNo,label:historyDayLabel(t,now),items:[]};
     byDayMap.set(dNo,g);byDay.push(g);
    }
    byDayMap.get(dNo).items.push(it);
   }
   byDay.sort((a,b)=>b.dNo-a.dNo);
   listHtml=byDay.map((g,idx)=>{
    const groupKey=progressMistakeTab+':'+g.dNo;
    const {expanded,html}=renderDayRows(g.items,groupKey);
    const isOpen=idx===0;
    return '<details class="nbDayGroup" data-default-open="'+(isOpen?'1':'0')+'"'+(isOpen?' open':'')+'>'+
     '<summary class="nbDayHead"><span class="nbDayTitle"><span>'+esc(g.label)+'</span><span class="nbDayCount">'+g.items.length+'</span></span></summary>'+
     '<div class="nbDayList'+(expanded?' is-expanded':'')+'" data-mistake-group="'+esc(groupKey)+'">'+html+'</div></details>';
   }).join('');
  }else{
   const groupKey=progressMistakeTab+':day:'+day;
   const {expanded,html}=renderDayRows(items,groupKey);
   listHtml='<div class="nbDayList is-single'+(expanded?' is-expanded':'')+'" data-mistake-group="'+esc(groupKey)+'">'+html+'</div>';
  }
 }
 const emptyCopy=isAll?'No '+labels[progressMistakeTab]+' saved yet.':'No '+labels[progressMistakeTab]+' for this day.';
 return '<div class="nbMistakes">'+
  '<div class="mistakeActions"><select id="mistakeDay36" aria-label="Review date scope">'+dates+'</select></div>'+
  (hasPractice?'<div class="mistakeCtaRow">'+btn('practiceDay36','Practice now','btn alt nbQuizCta','book')+btn('allLive36','Live drill','btn nbLiveCta','mic')+'</div>':'')+
  '<div class="yesterdayMistakeTabs" role="group" aria-label="Mistake categories">'+tabs+'</div>'+
  (items.length?'<div id="mistakeCards" class="list mistakeList nbList">'+listHtml+'</div><p id="mistakeNoMatch" role="status" hidden>No matches in this category.</p>':'<div class="emptyState nbEmpty"><b>'+emptyCopy+'</b>'+(isAll?'<small>Complete a speaking review to build your mistake notebook.</small>'+btn('go','Start practice','btn alt','mic','practice'):'')+'</div>')+
  '</div>';
}
const selectedHistoryIds=new Set();
let pendingHistoryDelete=[],historySelecting=false,historyPress=null,heldHistoryRow=null;
function updateHistorySelection(){
 const root=$('sessionHistory');
 if(!root)return;
 const toggle=root.querySelector('[data-a="histSelect"]');
 if(!toggle)return;
 root.classList.toggle('isSelecting',historySelecting);
 toggle.textContent=historySelecting?'Done':'Select';
 toggle.setAttribute('aria-pressed',String(historySelecting));
 const count=selectedHistoryIds.size;
 root.querySelector('.histSelectionStatus').textContent=historySelecting?count+' selected':'';
 const remove=root.querySelector('[data-a="histDelete"]');
 remove.hidden=!count;
 remove.setAttribute('aria-label',count===1?'Delete selected session':'Delete '+count+' selected sessions');
 for(const row of root.querySelectorAll('[data-history-id]')){
  if(historySelecting)row.setAttribute('aria-pressed',String(selectedHistoryIds.has(row.dataset.historyId)));
  else row.removeAttribute('aria-pressed');
 }
}
function toggleHistoryRow(id){
 historySelecting=true;
 if(selectedHistoryIds.has(id))selectedHistoryIds.delete(id);
 else selectedHistoryIds.add(id);
 updateHistorySelection();
}
function stopHistoryPress(){
 if(historyPress)clearTimeout(historyPress.timer);
 historyPress=null;
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 stopHistoryPress();
 heldHistoryRow=null;
 const row=e.target.closest?.('[data-history-id]');
 if(!row)return;
 historyPress={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  if(!row.isConnected||$('layer').innerHTML)return;
  heldHistoryRow=row;
  toggleHistoryRow(row.dataset.historyId);
  feel('tap');
 },500)};
});
document.addEventListener('pointermove',e=>{
 if(historyPress?.id===e.pointerId&&Math.hypot(e.clientX-historyPress.x,e.clientY-historyPress.y)>10)stopHistoryPress();
});
for(const event of ['pointerup','pointercancel']){
 document.addEventListener(event,e=>{if(historyPress?.id===e.pointerId)stopHistoryPress()});
}
document.addEventListener('contextmenu',e=>{
 if(e.target.closest?.('[data-history-id]'))e.preventDefault();
});
function historyDayLabel(t,now){
 const diff=C.dayNo(now)-C.dayNo(t);
 if(diff===0)return 'Today';
 if(diff===1)return 'Yesterday';
 const sameYear=new Date(t).getFullYear()===new Date(now).getFullYear();
 return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(sameYear?{}:{year:'numeric'})});
}
function historyListItem(r){
 const liveSpecial=r.mode==='live'&&(r.role==='sound'||r.esl23);
 let title,meta='',trail='';
 if(typed28(r)){
  title='Text practice';
  meta=r.ai?.usable?'Reviewed':'Saved';
 }else if(isFeedback(r)){
  title=r.prompt||'Imported feedback';
  meta=r.ai?'Gemini feedback':'Gemini note';
 }else if(liveSpecial){
  title=r.prompt;
  meta=r.role==='sound'?'Pronunciation coach':r.esl23.kind==='grammar'?'Grammar coach':'ESL discussion';
  trail=r.seconds?clock(r.seconds):'';
 }else if(r.voiceModel==='device-esl31'){
  title=r.prompt;
  meta=r.ai?'Device practice · Reviewed':'Device practice';
 }else if(r.mode==='live'){
  title=r.own?.title||r.goal||'Live speaking';
  meta=r.mock?'Speaking mock':r.adaptive?'Conversation':'Live';
  trail=clock(r.seconds);
 }else{
  title=(r.mode==='shadow'&&r.text)||r.prompt||C.modes[r.mode][0];
  meta=r.prompt?C.modes[r.mode][0]:'';
  trail=clock(r.seconds);
 }
 return `<button class="histRow" data-history-id="${esc(r.id)}" data-a="history" data-v="${esc(r.id)}"><span class="grow"><b>${esc(title)}</b>${meta?'<small>'+esc(meta)+'</small>':''}</span>${trail?'<span class="histMeta">'+esc(trail)+'</span>':''}<span class="histRowArrow">${ic('right',16)}</span><span class="histRowCheck">${ic('tick',16)}</span></button>`;
}
function historyKind(r){
 if(target21(r.phone21))return 'pairs';
 if(r.mode==='shadow')return 'shadow';
 return 'speaking';
}
function historyGroups(rows,now,collapseDrills=false){
 const groups=[];
 for(const r of rows){
  const label=historyDayLabel(r.time,now);
  if(!groups.length||groups[groups.length-1].label!==label)groups.push({label,rows:[]});
  groups[groups.length-1].rows.push(r);
 }
 return groups.map((g,index)=>{
  const day=(body)=>`<details class="histGroup" id="historyDay-${C.dateKey(g.rows[0].time)}" ${index===0?'open':''}><summary class="histDay">${esc(g.label)} &middot; ${g.rows.length} ${g.rows.length===1?'session':'sessions'}</summary><div class="histList">${body}</div></details>`;
  if(!collapseDrills)return day(g.rows.map(historyListItem).join(''));
  const speaking=[],shadows=[],pairs=[];
  for(const r of g.rows){
   const k=historyKind(r);
   if(k==='pairs')pairs.push(r);
   else if(k==='shadow')shadows.push(r);
   else speaking.push(r);
  }
  const foldRows=(list,name)=>!list.length?'':list.length===1?historyListItem(list[0]):
   `<details class="histFold"><summary class="histRow"><span class="grow"><b>${name}</b><small>${list.length} takes</small></span>${ic('right',16)}</summary><div class="histFoldBody">${list.map(historyListItem).join('')}</div></details>`;
  return day(speaking.map(historyListItem).join('')+foldRows(shadows,'Shadowing')+foldRows(pairs,'Sound pairs'));
 }).join('');
}
function historyPage(){
  const historyModes=new Set(['live','topic','conversation','debate','retell','switch','shadow','placement','check','monthly','drill','review','upgrade','vocab','geminiChat','text']);
  const q=historySearch.trim().toLowerCase();
  const matchesHistorySearch=r=>{
   if(!q)return true;
   const hay=[r.own?.title,r.esl23?.title,r.prompt,r.heading,r.mode==='shadow'?r.text:'',r.goal,C.modes[r.mode]?.[0]].filter(Boolean).join(' ').toLowerCase();
   return hay.includes(q);
  };
  const allLog=state.log.filter(r=>!r.noHistory&&(historyModes.has(r.mode)||r.audioReview23||isFeedback(r)||typed28(r)));
  const typedOrFilter=historyFilter==='all'?allLog:allLog.filter(r=>historyKind(r)===historyFilter);
  const mainLog=q?typedOrFilter.filter(matchesHistorySearch):typedOrFilter;
  let end=Math.min(mainLog.length,historySize);
  while(end<Math.max(50,historySize)&&end<mainLog.length&&C.dateKey(mainLog[end].time)===C.dateKey(mainLog[end-1].time))end++;
  const visible=mainLog.slice(0,end);
  return {q,visible,more:(mainLog.length>end?btn('moreHistory','Show more ('+(mainLog.length-end)+' left)','histMore'):'')};
}
function progress(){
 const now=Date.now(),today=C.dayNo(now);
 const segs=[['overview','Overview'],['mistakes','Mistakes'],['history','History']].map(([k,label])=>
  '<button data-a="progressSeg" data-v="'+k+'"'+' aria-pressed="'+(progressTab===k)+'">'+label+'</button>').join('');
 const mistakes=progressTab==='mistakes';
 const search=mistakes?'<button class="circle" data-a="toggleMistakeSearch" aria-label="Search mistakes" aria-expanded="'+mistakeSearchOpen+'" aria-controls="mistakeSearchBar">'+ic('search')+'</button>':progressTab==='history'?'':circle('openFind','Find','search');
 const top='<div class="row nbMasthead"><div class="nbTitleWrap"><h1>Progress</h1></div>'+search+'</div>'+
  (mistakes?'<div id="mistakeSearchBar"'+(mistakeSearchOpen?'':' hidden')+'>'+ic('search')+'<input type="search" id="mistakeSearch" aria-label="Search mistakes" placeholder="Search grammar, words, or phrases" value="'+esc(mistakeQuery)+'"></div>':'')+
  '<div class="segControl" role="group" aria-label="Progress sections">'+segs+'</div>';
 if(progressTab==='mistakes'){
  return top+'<div class="panes progressPanes nbPanes"><div class="pane">'+yesterdayMistakes36(now)+skillPanel22()+'</div></div>';
 }
 const learnerProfile=profile();
 learnerProfile.route=curriculum(learnerProfile);
 if(progressTab==='history'){
  historySearch='';
  const {q,visible,more}=historyPage();
  const emptyLabel={all:'No sessions yet.',speaking:'No speaking sessions yet.',shadow:'No shadowing takes yet.',pairs:'No sound pair takes yet.'}[historyFilter];
  const filterBar='<div class="histFilters" role="group" aria-label="Filter history">'+
   [['speaking','Speaking'],['shadow','Shadowing'],['pairs','Sound pairs'],['all','All']].map(([k,label])=>
    `<button class="histChip ${historyFilter===k?'selected':''}" data-a="histFilter" data-v="${k}" aria-pressed="${historyFilter===k}">${label}</button>`
   ).join('')+'</div>';
  const todayJournal=dayRows20(today).length;
  const journalStrip=(historyFilter==='speaking'||historyFilter==='all')?
   '<button class="histJournalBar" data-a="day20"><span class="histJournalIcon">'+ic('sound',16)+'</span><span class="histJournalText"><b>Speaking journal</b><small>'+(todayJournal?todayJournal+' today · Listen &amp; daily report':'Recordings, transcripts &amp; daily reports')+'</small></span>'+ic('right',16)+'</button>':'';
  return top+'<div class="panes progressPanes"><div class="pane">'+
   '<div id="sessionHistory">'+section('Session history',visible.length?'<div class="histActions"><span class="histSelectionStatus" role="status"></span>'+
    '<button class="histAction histTrash" data-a="histDelete" aria-label="Delete selected sessions" hidden>'+ic('trash')+'</button>'+
    btn('histSelect','Select','histAction')+'</div>':'')+filterBar+journalStrip+
   '<div id="histListWrap">'+(visible.length?historyGroups(visible,now,historyFilter==='all'&&!q)+more:'<p class="histEmpty">'+emptyLabel+'</p>')+'</div></div></div><div class="pane histTools">'+
   group(fold('historyTools','Exams and reports','',line('Practice exams','Take a mock or review results','flag','exams')+
    feedbackButton()+summary10(learnerProfile)+programPanel(learnerProfile),'flag'))+'</div></div>';
 }
 const validTime=r=>Number.isFinite(r?.time)&&r.time>0&&r.time<=now;
 const safeSec=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?Math.min(86400,v):0;
 const log=state.log.filter(r=>validTime(r)&&(!filter||today-C.dayNo(r.time)<filter));
 const sessions=log.filter(r=>!r.flagged&&!isFeedback(r)&&!typed28(r));
 const liveTotal=sessions.filter(r=>r.mode==='live').reduce((n,r)=>n+safeSec(r.seconds),0);
 const speechTotal=sessions.filter(r=>r.mode!=='live').reduce((n,r)=>n+safeSec(r.voice),0);
 const days=new Set(sessions.map(x=>C.dateKey(x.time))).size;
 const last=sessions.find(x=>x.ai?.usable),past=sessions.find(x=>x.time<last?.time&&C.comparable(last,x)),pass=C.passes(learningState()),focus=C.suggest(learningState());
 const oldestTime=sessions.length?sessions.reduce((m,r)=>Math.min(m,r.time),now):now;
 const spanDays=Math.max(1,1+today-C.dayNo(oldestTime));
 const count=filter===7?7:filter===30?6:Math.min(8,Math.max(1,Math.ceil(spanDays/7)));
 const size=filter===7?1:filter===30?5:Math.max(7,Math.ceil(spanDays/count));
 const bins=Array.from({length:count},(_,i)=>{
  const offset=(count-i-1)*size;
  const rows=sessions.filter(r=>{const d=today-C.dayNo(r.time);return d>=offset&&d<offset+size});
  const live=rows.filter(r=>r.mode==='live').reduce((a,r)=>a+safeSec(r.seconds),0);
  const speech=rows.filter(r=>r.mode!=='live').reduce((a,r)=>a+safeSec(r.voice),0);
  return {live,speech,total:live+speech};
 });
 const peak=Math.max(...bins.map(b=>b.total),1);
 const graph=`<div class="graph">${bins.map((b,i)=>`<div aria-label="${esc(new Date(now-(count-i-1)*size*86400000).toLocaleDateString('en-GB',size===1?{weekday:'short'}:{day:'numeric',month:'short'})+': '+(b.live?Math.round(b.live/6)/10+'m live call':'0m live call')+', '+(b.speech?Math.round(b.speech/6)/10+'m estimated speech':'0m estimated speech'))}"><small>${b.total?Math.round(b.total/6)/10:'·'}</small><div class="bar barStack">${b.live?`<i class="barLive" style="height:${100*b.live/peak}%"></i>`:''}${b.speech?`<i class="barSpeech" style="height:${100*b.speech/peak}%"></i>`:''}</div><small>${new Date(now-(count-i-1)*size*86400000).toLocaleDateString('en-GB',size===1?{weekday:'short'}:{day:'numeric',month:'short'})}</small></div>`).join('')}</div>`;
 const learner=state.setup?state.level:'Choose a level';
 const checks=state.level!=='C2'&&(googleReady||pass.length>0);
 const masteredFixes=(learnerProfile.errors||[]).filter(e=>e.strictMastered);
 const dueFixes=C.dueCorrections(learnerProfile.errors,today);
 const fix=dueFixes[0],word=learnerProfile.due[0];
 // The notebook and the deck use different orderings from the due lists.
 const fixIndex=fix?C.errors(learningState()).findIndex(e=>e.sessionId===fix.sessionId&&e.tag===fix.tag&&e.said===fix.said):-1;
 const wordIndex=word?learnerProfile.deck.findIndex(w=>w.key===word.key):-1;
 const nextAction=fixIndex>=0?btn('notebook','Review '+esc(fix.tag),'btn lime','tick',fixIndex):
  wordIndex>=0?btn('recall','Recall “'+esc(word.phrase)+'”','btn lime','book',wordIndex):
  btn('go','Start today’s lesson','btn lime','play','home');
 let ovTitle='',ovCopy='';
 if(!sessions.length){
  ovTitle=filter?'No sessions in this window':'Ready for your first session';
  ovCopy=filter?'Try switching to All time or start a short practice session.':'Complete a speaking session to track your real progress here.';
 }else if(masteredFixes.length){
  ovTitle=masteredFixes.length+(masteredFixes.length===1?' correction mastered':' corrections mastered');
  ovCopy='Based on repeated practice across different situations.';
 }else if(last&&past&&last.ai?.usable&&past.ai?.usable&&last.ai?.levels&&past.ai?.levels&&!last.edited&&!past.edited&&!last.incomplete&&!past.incomplete){
  const validSkill=(r,k)=>!(r.ai.tooShortForLevel||r.ai.grammarOnly&&k!=='accuracy'||(['clarity','fluency'].includes(k)&&(r.textReview20||r.mode==='live'&&!r.audioReview23)));
  const improved=Object.keys(C.skills).find(k=>{
   if(!validSkill(last,k)||!validSkill(past,k))return false;
   const cur=C.levels.indexOf(last.ai.levels[k]),prev=C.levels.indexOf(past.ai.levels[k]);
   return cur>=0&&prev>=0&&cur>prev;
  });
  if(improved){
   ovTitle=C.skills[improved]+' · '+past.ai.levels[improved]+' → '+last.ai.levels[improved];
   ovCopy='Practice estimate from your latest vs earlier assessed session ('+fmt(past.time)+' → '+fmt(last.time)+').';
  }
 }
 if(!ovTitle){
  const dueWordKeys=new Set();
  const dueWordCount=[...learnerProfile.due,...(learnerProfile.personalWords22||[])].filter(w=>w.phrase&&w.due<=today&&!dueWordKeys.has(normalPhrase(w.phrase))&&dueWordKeys.add(normalPhrase(w.phrase))).length;
  ovTitle=sessions.length+(sessions.length===1?' session':' sessions')+' · '+days+(days===1?' active day':' active days');
  ovCopy=dueFixes.length?dueFixes.length+(dueFixes.length===1?' correction is':' corrections are')+' due for review.':
   dueWordCount?dueWordCount+(dueWordCount===1?' phrase is':' phrases are')+' due for recall.':
   'Keep practising across different situations to build reliable evidence.';
 }
 const ovHero='<article class="ovHeroCard"><h2>'+esc(ovTitle)+'</h2><p>'+esc(ovCopy)+'</p>'+nextAction+'</article>';
 return top+'<div class="panes progressPanes nbOverview"><div class="pane">'+
  ovHero+
  '<div class="filters nbFilters" role="group" aria-label="Progress period">'+
   [7,30,0].map(n=>btn('filter',n?n+' days':'All time','choice '+(filter===n?'selected':''),'',n)).join('')+
  '</div>'+
  '<div class="ovStats">'+
   '<div class="ovStat"><b>'+sessions.length+'</b><small>Sessions</small></div>'+
   '<div class="ovStat"><b>'+days+'</b><small>Active days</small></div>'+
   '<div class="ovStat"><b>'+short(speechTotal)+'</b><small>Recorded speech ≈</small></div>'+
   '<div class="ovStat"><b>'+short(liveTotal)+'</b><small>Live call time</small></div>'+
  '</div>'+
  '<div class="ovCard"><h2>Activity time</h2>'+graph+'<div class="ovLegend"><span class="ovLegSpeech">Estimated recorded speech</span><span class="ovLegLive">Live call (both speakers)</span></div><small>'+(size===1?'Solo recordings show estimated speech only. Live calls show total call time.':'Each bar covers '+size+' days ending on the date shown. Live call time is not learner speaking time.')+'</small></div>'+
  more22('overviewMore','More reports & details',
   Progress31.view(sessions,learnerProfile)+
   weeklyGrammar()+
   group(fold('nextLevel','Your next level',state.setup?state.level==='C2'?'C2 · Refine your speaking':state.level+' → '+next():'Choose a starting point',
    btn('chooseLevel','Change practice level','link')+
    box(`<div class="row"><h2>${learner} ${state.setup&&state.level!=='C2'?'→ '+next():''}</h2>${pil(checks?pass.length+' / '+C.required+' checks':state.level==='C2'?'Refine':'Self-review')}</div><p>${esc(state.setup?C.aims[C.levels.indexOf(next())]:'Pick the description that fits your speaking today.')}</p>
    <small>${state.level==='C2'?'Practise nuance in unfamiliar situations.':!checks?'Listen back to a challenge. When you can do it comfortably, tap Change to update your practice level. No AI report needed.':'Meet all six targets in the latest three complete independent checks on different tasks and days. Choose a live check or an assessed recording. AI levels are practice estimates.'}</small>
    ${levelActions(pass.length)}`)+
    box(`<b>${C.skills[focus.weak]}</b><p>${esc(focus.tip)}</p>${btn('mode','Start a drill','link','arrow',focus.mode)}`),'flag')+
    weekCard(learnerProfile)+levelPath(learnerProfile)+learningRoute(learnerProfile)+learnerCard(learnerProfile)))+
  '</div></div>';
}
function piperCard(){
 if(typeof D==='undefined'||typeof D.piperStatus!=='function')return '';
 let s={engineBundled:false,ready:false,active:'',voices:[]};
 try{s=JSON.parse(D.piperStatus()||'{}')}catch{}
 const voices=Array.isArray(s.voices)?s.voices:[];
 const activeVoice=voices.find(v=>v.id===s.active);
 const installed=voices.filter(v=>v.installed);
 const subtitle=s.ready&&activeVoice?(activeVoice.name+' ('+activeVoice.accent+(activeVoice.gender?' '+activeVoice.gender:'')+') · Active'):
  s.installing?'Installing bundled Lessac voice…':
  s.engineBundled?(installed.length?installed.length+' installed · Android voice active':'Engine ready · Import a voice pack'):
  (installed.length?installed.length+' pack installed · Add sherpa-onnx AAR':'Android system voice · Optional neural pack');
 const mb=b=>b>0?(Math.round(b/104857.6)/10)+' MB':'';
 const rows=voices.map(v=>box(
  '<div class="row"><b>'+esc(v.name)+(v.accent?' <small>'+esc(v.accent+(v.gender?' · '+v.gender:''))+'</small>':'')+'</b>'+
  (v.active?pil('Active','good'):v.installed?pil(mb(v.bytes)||'Installed'):pil('Not installed'))+'</div>'+
  (v.note?'<small>'+esc(v.note)+'</small>':'')+
  '<div class="row">'+
  (v.installed?(v.active?btn('piperSelect','Use system voice','link','', ''):btn('piperSelect','Use voice','btn alt','tick',v.id))+btn('piperDelete','Remove','link negative','',v.id):
   '<small>Pack ID: '+esc(v.id)+'</small>')+
  '</div>'
 )).join('');
 return fold('piperVoice','Offline neural voice (Piper)',subtitle,
  '<p>'+(s.engineBundled?
   'Natural offline Piper voices run completely on-device for pronunciation examples and shadowing.':
   'Bundle the sherpa-onnx Android AAR in app/libs/ to activate neural Piper voices. Until then, Android system voice is used automatically.')+'</p>'+
  '<div class="row">'+btn('piperImport','Import voice pack (.zip)','btn','plus')+(s.ready?btn('piperTest','Test voice','btn alt','sound'):'')+'</div>'+
  (s.lastError?'<small class="problem">Last Piper error: '+esc(s.lastError)+'</small>':'')+
  (s.active?btn('piperSelect','Switch back to Android system voice','link','',''):'')+
  rows+
  '<small>Import any Piper voice .zip containing a .onnx model, tokens.txt, and espeak-ng-data/. Recommended female voices: Lessac (US), Amy (US), Jenny (UK).</small>','sound');
}
function settings(){
 const adv=!!state.prefs.advanced;
 const ver='<p class="center version">Cadence Live · Android · 30.32</p>';
 if(settingsGroup){
  const options=Object.keys(C.scenes).map(g=>btn('goal',g,'choice '+(state.goal===g?'selected':''),'',g)).join('');
  const groups={
   learning:['Learning',group((D.reminder31?line('Daily reminder',D.reminder31()<0?'Off':Companion31.time(D.reminder31()),'clock','remind31'):'')+line('Daily lesson',state.prefs.minutes+' minutes · '+DayFlow.config().target+' goal','clock','dayPrefs')+
    fold('preferences','Level and goal',(state.setup?state.level:'Set level')+' · '+state.goal,
     box('<div class="row"><b>Current level</b>'+btn('chooseLevel',state.setup?state.level:'Set level','link','right')+'</div><div class="choices goals">'+options+'</div>'),'flag')+
    options10()+line('Tutor memory','Goals, history and sharing','target','tutor'))],
   voice:['Voice and feedback',group(line('Voice and pace',styleNames[styleKey(state.prefs.style)]+' · '+partners[state.prefs.voice]+' · '+tempos[state.prefs.tempo],'sound','voiceSetup')+
    piperCard()+
    fold('feedbackView','Feedback detail',state.prefs.feedbackView||'Balanced',
     [['Quick','Up to three corrections'],['Balanced','Corrections, short explanations and vocabulary'],['Detailed','Full feedback, grammar and level comparisons']].map(([name,info])=>
      line(name,info,(state.prefs.feedbackView||'Balanced')===name?'tick':'book','feedbackView',name)).join(''),'chat')+
    fold('pronunciation','Pronunciation coach',coaching[state.coaching].name,modePicker(),'sound'))],
   connections:['Connections',group(fold('googleSettings','Google AI Studio',(googleReady?'Key added':'No key')+' · Voice and reports',
    '<p>Check billing and quota before testing.</p>'+
    btn('recommended22','Recommended settings','btn alt','tick')+googleKeyButtons()+modelPanel('live')+modelPanel('google')+
    fold('googleExtraModels','More Google models','Captions and saved recording overrides',modelPanel('captions')+modelPanel('transcription'),'mic'),'mic')+
    fold('opencodeSettings','OpenCode',(opencodeReady?'Key added':'No key')+' · Text reports & vocab',
    '<p>OpenCode Zen OpenAI-compatible models for text reports and My vocab formatting. Enter your OpenCode key or type <b>public</b> for free models.</p>'+
    btn('opencodeKey',opencodeReady?'Replace OpenCode key':'Add OpenCode key','btn','lock')+
    (opencodeReady?btn('forgetOpencode','Remove key','link'):'')+modelPanel('opencode'),'chat'))],
   sound:['Sound and look',group(themeControl()+Companion31.size()+cueSettings()+appearanceControl())],
   data:['Data and backup',group(line('Privacy and data','Storage, recovery and deletion','lock','data8')+
    line('Saved recordings','Compare takes or remove audio','sound','files31')+
    fold('audioOptions','Keep recordings',state.saveAudio&&state.prefs.liveTape20?'Recorded practice and Live':state.saveAudio?'Recorded practice':state.prefs.liveTape20?'Live voice only':'Off',audioOptions20(),'mic')+
    automaticCard()+
    fold('manualBackup','Back up and restore','Encrypted files or JSON',
     '<p>Save your progress locally or to a cloud drive. Only the audio backup includes your kept recordings. API keys and original videos stay out of all backups.</p>'+
     btn('withVoices21','Back up with audio','btn','lock')+btn('protectedExport','Encrypted text backup','btn alt','lock')+btn('import','Restore from backup','btn alt')+btn('verify10','Verify a backup','link','tick')+
     '<small>Keep the passphrase separately. Restore accepts protected files and older JSON exports.</small>'+btn('plainWarning','Export plain JSON instead','link'),'lock')+
    fold('resetOptions','Reset this profile','Remove this learner’s data',btn('reset','Clear this learner’s data','link negative'),'refresh'))],
   'advanced-reports':['Text reports and fallbacks',group(fold('reportDefaults','Text reports',providerName(state.reportProvider)+' · Default provider',reportControls(true),'book',true))],
   'advanced-usage':['AI usage limits',group(usagePanel())],
   'advanced-checks':['Connection and device checks',group(diagnostics10())]
  };
  const [title,content]=groups[settingsGroup]||groups.learning;
  return header(title,circle('openFind','Find','search'),'settingsHome')+content+ver;
 }
 return '<div class="row"><h1>Settings</h1>'+circle('openFind','Find','search')+'</div>'+
  list(line('Learning','Daily time, level and goals','clock','settingsCat','learning')+
   line('Voice and feedback','Partner voice and corrections','sound','settingsCat','voice')+
   line('Connections',googleReady?'Google key added':'Add Google key','mic','settingsCat','connections')+
   line('Sound and look','Sounds, haptics and colours','palette','settingsCat','sound')+
   line('Data and backup','Storage, backups and reset','lock','settingsCat','data'))+
  group('<button class="switchline" role="switch" aria-checked="'+adv+'" data-a="toggleAdvanced"><span class="grow"><b>Advanced</b><small>Report fallbacks, limits and checks</small></span><span class="switch '+(adv?'yes':'')+'"></span></button>')+
  (adv?list(line('Text reports and fallbacks',providerName(state.reportProvider)+(state.reportFallbacks.length?' · '+state.reportFallbacks.length+' fallbacks':''),'book','settingsCat','advanced-reports')+
   line('AI usage limits','Daily and monthly caps','flag','settingsCat','advanced-usage')+
   line('Connection and device checks','Microphone, storage and model tests','bolt','settingsCat','advanced-checks')):'')+
  ver;
}
function loadChapterSuggestions(){
 if(grammarIndex.length||murphyPromise)return;
 if(page==='report'? !item?.ai?.corrections?.length :
    !['progress','home'].includes(page)||!state.log.some(r=>r.ai?.corrections?.length))return;
 loadMurphy().then(()=>{
  if(page==='report'||page==='progress'||page==='home')render(false);
 }).catch(()=>toast('Grammar book unavailable. Open the book to retry.'));
}
// A recorder event changes controls inside the current exercise. Keep the
// prompt, coach cue, header and scroll position mounted through start/pause.
function updatePronCapture(app,html){
 if(page!=='record'||preparing||lesson?.mode!=='shadow')return false;
 const current=app.querySelector?.('.pronSession[data-phase="ready"],.pronSession[data-phase="recording"]');
 if(!current||!current.querySelector?.('.psTarget'))return false;
 const fragment=document.createElement('template');
 fragment.innerHTML=html;
 const next=fragment.content?.querySelector('.pronSession[data-phase="recording"]');
 if(!next||next.dataset.itemId!==current.dataset.itemId||
    next.querySelector('.psTarget')?.textContent!==current.querySelector('.psTarget').textContent)return false;
 const body=current.querySelector('.psPracticeBody'),dock=current.querySelector('.psDock');
 const status=next.querySelector('.psListening'),controls=next.querySelector('.psDock');
 if(!body||!dock||!controls)return false;
 const target=body.querySelector('.psTargetStage');
 if(!target)return false;
 const options=body.querySelector('#listenOptions39');
 if(options)options.open=false;
 const oldStatus=body.querySelector('.psListening');
 if(status){
  if(oldStatus){status.style.minHeight=oldStatus.style.minHeight;oldStatus.replaceWith(status)}
  else {
   const height=options?.getBoundingClientRect().height;
   if(height)status.style.minHeight=height+'px';
   while(target.nextElementSibling)target.nextElementSibling.remove();
   body.append(status);
  }
 }else if(oldStatus)oldStatus.remove();
 const cue=next.querySelector('.psCoachBubble'),header=next.querySelector('.psHeader');
 if(cue)current.querySelector('.psCoachBubble')?.replaceWith(cue);
 if(header)current.querySelector('.psHeader')?.replaceWith(header);
 current.dataset.phase='recording';
 dock.replaceChildren(...controls.childNodes);
 return true;
}
function render(top=true,restoreTab=false){
 loadChapterSuggestions();
 if(document.documentElement?.dataset)document.documentElement.dataset.reading=String(state.prefs.font31||100);
 const app=$('app'),same=app.dataset.page===page;
 if(!same)rememberTab(app);
 const practiceScroll=same&&!top?app.querySelector?.('.psPracticeBody')?.scrollTop:0;
 const expanded=same?Array.from(app.querySelectorAll?.('details[id]')||[],d=>[d.id,d.open]):[];
 const scroll=same&&!top?app.querySelector?.('.sessionBody')?.scrollTop:0;
 let screen={shadow39:shadowHub39,coach21:pronCoach21,lab21:soundLab21,twisterHub21,journal20:journalScreen20,exams:examScreen,home,tutor,practice,progress,settings,setup,live:liveScreen,record:recordScreen,report}[page];
 const html=screen();
 if(updatePronCapture(app,html)){app.dataset.page=page;return}
 app.innerHTML=html;
 if(page==='progress'&&progressTab==='mistakes'&&mistakeQuery)filterMistakeCards();
 app.dataset.page=page;
 if(page==='progress'&&progressTab==='history'&&app.querySelector?.('#sessionHistory'))updateHistorySelection();
 for(const [id,open] of expanded)if($(id))$(id).open=open;
 const body=app.querySelector?.('.sessionBody');
 const tabs=destinations;
 let full=!tabs.some(t=>t[0]===page);
 $('nav').hidden=full;
 $('nav').innerHTML=full?'':tabs.map(t=>btn('go',ic(t[2],23)+'<span>'+t[1]+'</span>','navbtn '+(page===t[0]?'active':''),'',t[0])).join('');
 app.className=full?(body?'full session':app.querySelector?.('.pronSession')?'full pronHost':'full'):'';
 $('nav').querySelector?.('.active')?.setAttribute('aria-current','page');
 if(body&&scroll)body.scrollTop=scroll;
 const practiceBody=app.querySelector?.('.psPracticeBody');
 if(practiceBody&&practiceScroll)practiceBody.scrollTop=practiceScroll;
 if(top)window.scrollTo(0,0);
 if(restoreTab)showTabPosition(page);
 for(const b of app.querySelectorAll?.('button.choice,button.level')||[])if(b.parentElement?.querySelector('button.selected,button.chosen'))b.setAttribute('aria-pressed',String(b.classList.contains('selected')||b.classList.contains('chosen')));
 if(top)receiveSharedFeedback();
}
function clearSound(){send('silence');playing=''}
function leaveReport(keepId=''){
 if(page!=='report')return;
 if(item?.keep&&item.audio&&state.log.includes(item))send('protect20',{id:item.id});
 const pending=new Set(readPendingReviews());
 let changed=false;
 for(let r of state.log)if(r.audio&&!r.keep&&r.id!==keepId&&!pending.has(r.id)){send('delete',{id:r.id});r.audio=false;changed=true}
 if(changed)persist();
}
function go(p,keep='',restoreTab=false){
 if(page==='report'&&p!=='report'&&isUnsavedTake(item))return leaveUnsavedTake();
 if(page==='shadow39'&&p!==page&&!GuidedShadow.leave())return;
 resetTransientUI('navigation');
 if(p==='coach21'||p==='practice'){pronPanel=null;pronQueue=null}
 if(page==='report'&&p!=='report')fromDay20=false;
 if(page==='setup'&&p!=='record')cloudChoice20=null;
 if(page==='setup'&&lesson?.localClip&&p!=='setup')send('forgetClip');
 hide();clearSound();leaveReport(keep);
 if(page==='report'&&p!=='report'&&item!==unsavedReport)item=null;
 if(page==='report'||p==='progress')compactHistory();
 if(!restoreTab){if(p==='practice')practiceCat='';if(p==='progress')progressTab='overview';if(p==='settings')settingsGroup='';}
 if(['coach21','lab21','twisterHub21','shadow39','report','record'].includes(p)&&typeof zipaDictionaryRows==='undefined'&&typeof loadZipaDictionary==='function'){
  loadZipaDictionary(loaded=>{if(loaded&&['coach21','lab21','twisterHub21','report'].includes(page)&&!busy&&!started&&!call&&!$('layer').innerHTML)render(false);});
 }
 page=p;render(true,restoreTab)
}
function startRandomTopic(exclude=''){
 begin('topic',{seconds:state.prefs.topicSeconds,exclude,randomTopic:true});
}
function canRepeatTopic(r){
 return r?.mode==='topic'&&r.slot===-1&&!r.own&&!r.video21&&!r.localClip&&!r.esl23&&!r.check&&!r.mock&&!r.listening&&!typed28(r);
}
function topicActions(r){
 return canRepeatTopic(r)?'<div class="tools">'+btn('retryNow','Record again','soft','mic')+btn('nextTopic','Next topic','soft','arrow')+'</div>':'';
}
function begin(mode,opts={}){
 if(mode==='review'&&opts.error)opts={...opts,override:{...correctionTask(opts.error),...opts.override}};
 if(mode==='conversation'&&!opts.override){startConversation(opts);return}
 if(!state.setup&&mode!=='placement'&&mode!=='monthly'&&(!opts.override||opts.slot>=0)&&mode!=='conversation'){
  hold={mode,opts};levelPicker();return;
 }
 hold=null;theme=opts.theme||'';lesson=C.lesson(learningState(),mode,opts);
 if(opts.randomTopic)lesson.prep=state.prefs.topicPrep?30:0;
 visibleHints=0;showText=false;lesson.usedHint=!!lesson.method10||guidedFix22(lesson);
 go('setup',lesson.parent);
}
let busySlowTimer=null,busyTimeoutTimer=null,busyDeadline=0,busyIsAudio=false;
function clearBusyTimers(){
 clearTimeout(busySlowTimer);clearTimeout(busyTimeoutTimer);
 busySlowTimer=busyTimeoutTimer=null;busyDeadline=0;
}
function isAudioBusy(){
 return requested==='audio20'||String(requested).startsWith('voice38:')||Boolean(requested&&!reviewProvider&&item?.id===requested);
}
function scheduleBusyTimers(resetCap=false){
 clearTimeout(busySlowTimer);clearTimeout(busyTimeoutTimer);
 busySlowTimer=busyTimeoutTimer=null;
 const isAudio=busyIsAudio;
 const slowMs=isAudio?45000:25000;
 const stageMs=isAudio?240000:90000;
 const capMs=isAudio?600000:180000;
 const now=Date.now();
 if(resetCap||!busyDeadline)busyDeadline=now+capMs;
 const waitMs=Math.max(1000,Math.min(stageMs,busyDeadline-now));
 busySlowTimer=setTimeout(()=>{
  if(!busy)return;
  const hint=$('busyHint');
  if(hint)hint.textContent='Taking longer than usual. You can keep waiting or cancel and retry.';
 },Math.min(slowMs,waitMs));
 busyTimeoutTimer=setTimeout(()=>{
  if(!busy)return;
  stopCaption20();
  send('cancel');
  noteError(isAudio?'Audio review timed out. Your recording is still saved. Try again or use a shorter clip.':'The request timed out. Please try again.');
 },waitMs);
}
function showBusy(s){
 clearBusyTimers();
 busy=s;busyIsAudio=isAudioBusy();
 sheet('AI coach',`<div class="pending"><span class="spin"></span><b id="status">${esc(s)}</b></div><p id="busyHint">Keep this screen open while you wait.</p>`,btn('cancel','Cancel request','btn alt'));
 scheduleBusyTimers(true);
}
let googleAudioConsent=null;
const validVoice38=a=>Array.isArray(a)&&a.length>0&&a.length<=9&&a.every(t=>typeof t==='string'&&t.trim()&&t.length<=3000);
function audioContext(r){
 let fields=['mode','level','prompt','question','responded','responseAt','text','context','usedHint','seconds','voice','pauses'];
 let context={goal:state.goal,taskFocus:taskFocus22(r)};
 fields.forEach(k=>context[k]=r[k]);
 if(!r.responded)delete context.question;
 if(r.mode==='live'){
  const recent=[],answerIds=discussionIds35(r);let used=0;
  for(const t of (r.turns||[]).slice().reverse()){
   const piece={speaker:t.who==='input'?'Learner':'Partner',text:String(t.text||'').slice(0,400)};
   if(answerIds.has(t))piece.answerId=answerIds.get(t);
   const cost=piece.text.length+32;
   if(used+cost>5500&&recent.length)break;
   used+=cost;recent.unshift(piece);
  }
  context.turns=recent;
  if(r.esl23)context.esl_topic={title:r.esl23.title,category:r.esl23.category,kind:r.esl23.kind};
  while(JSON.stringify(context).length>8800&&context.turns.length>1)context.turns.shift();
 }
 if(r.match21?.score!=null)context.engine_scores={overall_score:r.match21.score,votes:r.match21.votes};
 return context;
}
function askGoogleAudio(only=false){
 if(only){
  if(!voiceOnly38(item))return;
  if(!googleReady)return send('googleKey');
  const model=audioCoachModel(),parts=Math.max(1,Math.ceil(item.seconds/210));
  if(!model)return openModels('transcription',false);
  if(allowance8(false).left<parts)return toast('Not enough requests left for this recording.');
  googleAudioConsent={only:true,id:item.id,model,seconds:item.seconds};
  return sheet('Audio-only feedback','<b class="modelId">Google · '+esc(model)+'</b><p>Send '+clock(item.seconds)+' of recorded audio for feedback on pace, pauses, pronunciation and stress. No saved transcript, questions or history will be attached. Your text review stays intact.</p><p>'+parts+' audio request(s). Charges and provider retention may apply.</p>',
   btn('analyseGoogle','Send audio only','btn','mic')+btn('dismiss','Cancel','link'));
 }
 const liveAudio=item?.mode==='live'&&!item.check&&!item.mock&&item.esl23?.kind!=='grammar';
 if(!item||!canPlay(item)||(!['topic','shadow'].includes(item.mode)&&!liveAudio)||target21(item.phone21))return;
 if(!googleReady)return send('googleKey');
 const model=audioCoachModel();
 if(!model)return openModels('transcription',false);
 if(typeof item.seconds==='number'&&item.seconds>0&&item.seconds<1)return toast('Make a longer recording (at least 1 second) before asking for audio feedback.');
 const shadow=item.mode==='shadow',parts=shadow?1:Math.ceil(item.seconds/210),calls=parts>1?parts+1:1;
 if(allowance8(false).left<calls)return toast('Not enough requests left in your Cadence limit.');
 const context=audioContext(item);
 googleAudioConsent={id:item.id,model,mode:item.mode,context};
 sheet(shadow?'Check pronunciation with Gemini?':liveAudio?'Check all 6 skills with Gemini?':'Send audio for full review?',
  '<b class="modelId">Google · '+esc(model)+'</b>'+
  (shadow?'<p>Send '+clock(item.seconds)+' of your recording, your level and the target sentence to Google for sound, stress and rhythm feedback. Gemini can return notes and approximate clip times for up to 48 words. No tutor history is sent.</p>':
   liveAudio?'<p>Send '+clock(item.seconds)+' of your saved voice recording, topic and recent Q&amp;A excerpts (up to 400 characters per turn) to Google to assess all 6 skills (accuracy, range, coherence, interaction, fluency and clarity), grammar, vocabulary and pronunciation. No tutor history is sent.</p><p>'+(parts>1?parts+' audio parts plus one combined review.':'One audio request.')+'</p>':
   '<p>Send '+clock(item.seconds)+' of audio and the topic to Google to check fluency, clarity, accuracy, range, coherence, pronunciation, grammar and vocabulary. No tutor history is sent.</p><p>'+
   (parts>1?parts+' audio parts plus one combined review.':'One audio request.')+'</p>')+
  '<details class="preview"><summary>See the exact text sent with audio</summary><p class="transcript">'+esc(JSON.stringify(context,null,2))+'</p></details>'+
  '<small>Provider terms and quotas apply.'+(item.ai?' A usable review replaces your feedback. Reviewed words are kept.':'')+' Avoid sensitive information.</small>',
  btn('analyseGoogle','Send audio','btn','mic')+btn('pickModel','Change audio model','link','','transcription')+btn('dismiss','Keep offline','btn alt'));
}
function requestGoogleAudio(){
 const q=googleAudioConsent;
 if(!q||!item||item.id!==q.id||!googleReady||q.model!==audioCoachModel()||!canPlay(item))return;
 if(q.only){
  googleAudioConsent=null;
  if(!voiceOnly38(item)||item.seconds!==q.seconds||busy||allowance8(false).left<Math.ceil(item.seconds/210))return;
  requested='voice38:'+item.id;clearSound();showBusy('Listening to your delivery');
  return send('analyse',{id:item.id,provider:'google',model:q.model,context:{mode:'voiceOnly38'}});
 }
 if(JSON.stringify(q.context)!==JSON.stringify(audioContext(item)))return askGoogleAudio();
 googleAudioConsent=null;
 requested=item.id;clearSound();
 showBusy(item.mode==='shadow'?'Listening to your pronunciation':item.mode==='live'?'Reviewing your voice & Q&A':'Listening to your answer');
 send('analyse',{id:item.id,provider:'google',model:q.model,context:q.context});
}
function noteError(s){
 clearBusyTimers();
 discardPronTake=false;
 upgradeJob37=null;
 const failedId=requested;
 const recording=started&&(page==='record'||page==='setup');
 stopCaption20();
 wordJob22=dayRequest20=audioRequest20=null;closing20=false;
 if(reviewProvider){reviewProvider='';reviewError=s;render(false)}
 busy='';requested='';started=false;hide();feel('warn');
 if(failedId==='myVocab10'){myVocabDraft10.error=connectionAdvice22(s)||s;openMyVocabSheet10();return;}
 const offlineErr=(typeof navigator!=='undefined'&&navigator.onLine===false)||/offline|internet|network|connect|reach|timed out|unable to resolve/i.test(String(s||''));
 if(offlineErr&&item?.id&&failedId===item.id&&item.audio&&!item.ai?.usable){
  queuePendingReview(item.id);
  toast('Saved to retry review when you\u2019re back online.');
 }else toast(connectionAdvice22(s)||s);
 if(page==='record'&&!D.meter()){clearInterval(timer);page='setup';render()}
 if(recording&&page==='setup')recordingFailure28(connectionAdvice22(s)||s,caption20);
}
let autoFinishPron=true;
function pronFinishControl(){
 return '<button class="switchline" role="switch" aria-checked="'+autoFinishPron+'" data-a="togglePronFinish">Finish after silence<span class="switch '+(autoFinishPron?'yes':'')+'"></span></button>';
}
function readPronLines(text){
 const lines=[];
 for(const sentence of text.split(/(?<=[.!?])\s+|[\r\n]+/)){
  const words=sentence.trim().split(/\s+/).filter(Boolean);
  while(words.length){
   let line=words.shift();
   while(words.length&&line.length+words[0].length<145&&line.split(' ').length<14)line+=' '+words.shift();
   if(/[a-z]/i.test(line))lines.push(line);
  }
 }
 return lines;
}
let readLines21=[];
function customPronAction(a,v){
 if(a==='togglePronFinish'&&page==='setup'&&lesson?.mode==='shadow'){
  autoFinishPron=!autoFinishPron;
  render(false);
  document.querySelector('[data-a="togglePronFinish"]')?.focus();
 }else if(a==='readPron'){
  sheet('Read aloud','<label for="pronText">Word, sentence or passage</label><textarea id="pronText" rows="4" maxlength="1600" placeholder="I think we should try again."></textarea><small>Long passages are split into short lines. Choose one to practise offline.</small>',
   btn('splitPron','Continue','btn','arrow')+btn('dismiss','Cancel','link'));
 }else if(a==='splitPron'){
  const lines=readLines21=readPronLines(($('pronText')?.value||'').slice(0,1600));
  if(!lines.length||lines.some(l=>l.length>145)){toast('Enter English words separated by spaces.');return true}
  if(lines.length===1)startLine39(lines[0],'Read aloud');
  else sheet('Choose a line',list(lines.map((l,i)=>line(l,'Line '+(i+1),'sound','readLinePron',String(i))).join('')),btn('dismiss','Cancel','link'));
 }else if(a==='readLinePron'&&/^\d+$/.test(v)&&readLines21[v])startLine39(readLines21[v],'Read aloud');
 else return false;
 return true;
}
function startRecord(){
 clearInterval(timer);preparing=false;paused=false;met=null;
 if(started)return;started=true;
 caption20='';partial20=false;closing20=false;
 if(lesson===cloudChoice20?.lesson){
  const {model}=cloudChoice20;cloudChoice20=null;
  if(!googleReady||model!==selectedModel('captions')){
   started=false;page='setup';render();toast('Caption settings changed. Confirm the model again.');return;
  }
  if(!requestAllowed8(true)){started=false;page='setup';render();return}
  new Dictation20(model).start();return;
 }
 const request={seconds:lesson.seconds,captions:!target21(lesson.phone21)&&device20()};
 if(lesson.mode==='shadow'){
  request.captureVad=target21(lesson.phone21)?'pronunciation':'shadowing';
  request.autoFinish=autoFinishPron;
 }
 send('record',request);
}
function startPrep(){
 lesson.responded=false;lesson.responseAt=0;clearSound();if(!lesson.prep)return startRecord();
 preparing=true;prepLeft=lesson.prep;paused=false;met=null;page='record';render();
 timer=setInterval(()=>{if(--prepLeft<=0)return startRecord();$('time').textContent=clock(prepLeft)},1000);
}
let waveSamples=[];
function meter(){
 const raw=D.meter();if(!raw)return;
 met=JSON.parse(raw);
 if(met.done){hide();finish();return}
 if(paused!==met.paused){paused=met.paused;render(false)}
 const timeEl=$('time');
 if(timeEl)timeEl.textContent=clock(lesson.seconds-met.seconds);
 const hint=$('vadHint');
 if(hint){
  const label=paused?'Paused':met.vad==='auto'?(met.speechDetected?'Speech detected · Pause to finish':'Listening for your voice'):met.vad==='loading'?'Preparing sound detection':met.vad==='manual'&&autoFinishPron&&lesson.mode==='shadow'?'Auto-stop unavailable. Tap Stop when done.':lesson.mode==='shadow'?'Tap stop when done':'Tap Finish when done';
  if(hint.textContent!==label)hint.textContent=label;
 }
 waveSamples.push(met.amp);waveSamples=waveSamples.slice(-36);
 const wf=$('waveform');
 if(wf&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  [...wf.children].reverse().forEach((el,i)=>el.style.transform='scaleY('+(.08+(waveSamples[waveSamples.length-1-i]||0)*.0092)+')');
}
function finish(){if(closing20)return;closing20=true;clearInterval(timer);send('stop');const b=$('app').querySelector?.('[data-a=finish],[data-a=pronStop]');if(b){b.disabled=true;b.textContent='Saving…'}}
const isUnsavedTake=r=>!!r&&r.mode!=='live'&&!isFeedback(r)&&unsavedReport===r&&!state.log.includes(r);
function unsavedTakeReport(r){
 return header('Unsaved recording',btn('saveTake','Save','link'))+
  '<p role="alert">This recording could not be saved. Free up space and retry saving, or discard this take.</p>'+
  eyebrow(esc(C.modes[r.mode][0])+' &nbsp; / &nbsp; '+fmt(r.time))+
  `<h2 class="reportTitle">${esc(r.prompt)}</h2>`+
  metrics([[clock(r.seconds),'Recorded'],[clock(r.voice),'Speech ≈'],[r.pauses,'Long pauses']])+
  (canPlay(r)?'<div class="tools playback">'+playBtn(r,'Play')+'</div>':'')+
  btn('saveTake','Retry save','btn','tick')+
  btn('confirmDiscardTake','Discard recording','link negative');
}
function leaveUnsavedTake(){
 sheet('Keep this recording?','<p>Save this take in Progress, or discard it and delete its audio.</p>',
  btn('saveTake','Retry save','btn','tick')+btn('discardTake','Discard recording','link negative'));
}
function finalizeSavedTake(r){
 const celebrated=lessonCue(r);
 Studio.completed(r);
 if(pronQueue?.lesson===lesson)pronQueue.take=r;
 if(target21(r.phone21)){scoring21=r.id;send('score21',{id:r.id,target:r.phone21})}
 else if(r.mode==='shadow'){
  send('delivery39',{id:r.id});
  if(r.audio){
   shadowZipaBusy21=r.id;
   send('shadowZipa',{id:r.id});
  }
 }
 return celebrated;
}
function saveTake(confirmSave=false){
 if(!item||item.mode==='live'||isFeedback(item))return false;
 const fresh=!state.log.includes(item);
 if(!fresh&&unsavedReport!==item)return true;
 const added=fresh&&!state.log.some(r=>r.id===item.id);
 const prevSetup=state.setup;
 if(!state.setup&&item.mode!=='placement'&&item.mode!=='monthly')state.setup=true;
 if(added)state.log.unshift(item);
 if(DayFlow.save(item)){
  unsavedReport=null;
  const celebrated=added?finalizeSavedTake(item):false;
  if(!added&&fresh&&pronQueue?.lesson===lesson)pronQueue.take=item;
  if(confirmSave&&!celebrated){feel('success');toast('Recording saved on this phone.')}
  return true;
 }
 if(added)state.log.shift();
 state.setup=prevSetup;
 unsavedReport=item;
 return false;
}
function completed(data){
 if(discardPronTake){discardPronTake=false;clearInterval(timer);hide();started=closing20=false;if(data.id)send('delete',{id:data.id});page='setup';render();return}
 hide();started=false;closing20=false;clearInterval(timer);
 if(lesson.mode==='shadow'&&data.quality){
   if(data.id)send('delete',{id:data.id});
   page='setup';render();
   sheet('Let’s try that again','<p>'+esc(data.retryMessage||'Speak clearly in a quieter place.')+'</p><small>This take was discarded. No sounds were graded.</small>',btn('retryTake','Try again','btn','mic')+btn('dismiss','Back to practice','link'));
   return;
 }
 if(data.failed||(lesson.mode==='shadow'?!(data.seconds>0):data.seconds<1)){
   send('delete',{id:data.id});page='setup';render();recordingFailure28(data.failed?(data.retryMessage||'Recording interrupted.'):'No audio was saved.',clean20(data.caption||caption20,12000));return;
 }
 if(lesson.localClip)send('forgetClip');
 item={...lesson,...data,planned:lesson.seconds,time:Date.now(),audio:true,keep:state.saveAudio,ai:null,caption:clean20(data.caption,60000),captionBy:data.captionBy||(data.caption?'Android on device':''),goal:state.goal};
 saveTake();
 page='report';
 render();
}
function retry(instant=false){
 let r=item;
 begin(r.mode,{override:{...(r.transfer40?{transfer40:true,hint:[]}:{}),prompt:r.prompt,unit:r.unit,twisterIdx21:r.twisterIdx21,twisterPart21:r.twisterPart21,video21:r.video21,title20:r.video21?r.title20:undefined,listening:r.listening?{index:r.listening.index}:undefined,own:r.own,esl23:cleanEsl23(r.esl23),soundKey:r.soundKey,heading:guidedFix22(r)?r.heading:'Retry',text:r.text,question:r.question,context:r.context,seconds:r.planned||C.modes[r.mode][3],parent:r.id,prep:0,slot:r.slot??-1,repair:r.repair}}); if(instant&&!started)startRecord();
}
function answer(){
 let r=item;
 let follow=r.ai?.follow||C.followups[(C.levels.indexOf(state.level)+r.turn)%6];
 begin(r.mode==='debate'?'debate':'conversation',{override:{prompt:follow,heading:'Turn '+(r.turn+2),context:('Previous prompt: '+r.prompt+' | Learner: '+(r.ai?.transcript||'(not transcribed)')).slice(-2400),turn:r.turn+1,seconds:120}});
}
let transferring=false,verifyOnly10=false;
function backup(action='export'){
 if(D.commit){
  if(action!=='import'&&!persist())return;
  transferring=true;
  sheet('Your backup','<div class="pending"><span class="spin"></span><b>'+(action==='import'?'Opening backup…':'Preparing your backup…')+'</b></div><p>Please keep Cadence open.</p>');
  send(action);
  return;
 }
 let data=JSON.stringify({...state,sharing:undefined,log:state.log.map(r=>({...r,audio:false,keep:false}))});
 send('export',{data});
}
function restoreDayMeta(x,r){
 if(r.dayStep&&typeof r.dayStep==='object'&&typeof r.dayStep.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.dayStep.date)&&['review','learn','live','surprise','grammar','listen','retry'].includes(r.dayStep.key)){
  const [yy,mm,dd]=r.dayStep.date.split('-').map(Number);
  const d=new Date(yy,mm-1,dd);
  if(d.getFullYear()===yy&&d.getMonth()===mm-1&&d.getDate()===dd)x.dayStep={date:r.dayStep.date,key:r.dayStep.key};
 }
 if(x.dayStep&&typeof r.dayTheme==='string'){
  const theme=clean20(r.dayTheme,80);
  if(theme)x.dayTheme=theme;
 }
 if(x.dayStep&&Array.isArray(r.dayChecks)){
  const norm=s=>typeof s==='string'?s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim():'';
  const spoken=' '+norm(x.mode==='live'?learnerText(x):(x.caption||x.ai?.transcript||''))+' ';
  const checks=[];
  for(const c of r.dayChecks.slice(0,12)){
   if(!c||typeof c!=='object')continue;
   const phrase=clean20(c.phrase,100),quote=clean20(c.quote,300),why=clean20(c.why,240),verdict=c.verdict;
   if(!phrase||!quote||!['fits','revise'].includes(verdict))continue;
   const np=norm(phrase),nq=norm(quote);
   if(!np||!nq||!(' '+nq+' ').includes(' '+np+' ')||!spoken.includes(' '+nq+' '))continue;
   if(checks.some(k=>norm(k.phrase)===np&&norm(k.quote)===nq))continue;
   checks.push({phrase,quote,why,verdict});
  }
  if(checks.length)x.dayChecks=checks;
 }
}
function validateBackup(raw){
 const s=JSON.parse(raw);
 if(s.version!==1||!C.levels.includes(s.level)||!Array.isArray(s.log)||s.log.length>50000||!Object.keys(C.scenes).includes(s.goal))throw Error();
 let seen=new Set();
 const log=s.log.map(r=>{
   if(typeof r.id!=='string'||!/^[a-f0-9]{32}$/.test(r.id)||(r.parent!==undefined&&r.parent!==''&&(typeof r.parent!=='string'||!/^[a-f0-9]{32}$/.test(r.parent)))||seen.has(r.id)||!storedMode(r.mode)||!C.levels.includes(r.level)||typeof r.prompt!=='string'||!Number.isFinite(r.time)||r.time<=0||r.time>Date.now()+86400000||!Number.isFinite(r.voice)||!Number.isFinite(r.seconds)||(r.mode==='shadow'?r.seconds<=0:r.seconds<(isFeedback(r)||typed28(r)||r.mode==='live'&&r.voiceModel==='device-esl31'&&r.esl23?.id?0:1))||r.seconds>(r.mode==='live'?86400:1800)||r.voice<0||r.voice>r.seconds||!Number.isInteger(r.pauses)||r.pauses<0)throw Error();
   seen.add(r.id);
   if(isFeedback(r))return restoreReviewMeta(restoreFeedback(r),r);
   let x={id:r.id,time:r.time,mode:r.mode,level:r.level,prompt:r.prompt.slice(0,1500),planned:Number.isInteger(r.planned)&&r.planned>0&&r.planned<=1800?r.planned:C.modes[r.mode][3],seconds:r.seconds,voice:r.voice,pauses:r.pauses,audio:false,keep:false,usedHint:!!r.usedHint,responded:!!r.responded,responseAt:Number.isFinite(r.responseAt)?r.responseAt:0,turn:Number.isInteger(r.turn)?Math.min(99,Math.max(0,r.turn)):0,slot:Number.isInteger(r.slot)?r.slot:-1,ai:r.ai?C.normalise(r.ai):null};
   for(const k of ['parent','context','text','heading','repair','question'])x[k]=typeof r[k]==='string'?r[k].slice(0,2400):'';
   if(r.flagged===true)x.flagged=true;
   if(x.mode==='review'&&has10(techniques10,r.method10))x.method10=r.method10;
   if(validEpisode10(r.episode)&&['live','conversation'].includes(x.mode))x.episode=cleanEpisode10(r.episode);
   if(r.own)x.own=customData(r.own);
   restoreAudio20(x,r);
   if(typed28(x)){
    if(!x.caption||x.ai&&!x.textReview20)throw Error();
    x.usedHint=true;x.slot=-1;x.pauses=0;x.captionBy='Typed';x.sound20='';
   }
   if(x.mode==='shadow'&&!target21(r.phone21)){
    if(validPitch39(r.pitch39))x.pitch39=r.pitch39;
    if(id20(r.pronCheck21?.run)&&/^assessment-[1-5]$/.test(r.pronCheck21.target))
     x.pronCheck21={run:r.pronCheck21.run,target:r.pronCheck21.target};
    if(cleanZipa39(r.zipa21))x.zipa21=cleanZipa39(r.zipa21);
   }
   if(x.mode==='shadow'&&target21(r.phone21)){x.phone21=r.phone21;x.match21=cleanMatch21(r.match21)}
   if(typeof r.video21==='string')x.video21=clean20(r.video21,40);
   if(r.mode==='live')restoreConversation(x,r);else{
    if(r.esl23)x.esl23=cleanEsl23(r.esl23);
    if(r.audioReview23===true)x.audioReview23=true;
    if(x.ai&&validProvider(r.provider))x.provider=r.provider;
    if(x.ai&&typeof r.reportModel==='string')x.reportModel=r.reportModel.slice(0,180);
    if(x.ai&&typeof r.reportedModel==='string')x.reportedModel=r.reportedModel.slice(0,180);
    if(x.ai?.usable)C.groundQuotes(x.ai,[x.ai.transcript,x.mode==='shadow'?x.text:''].filter(Boolean));
    restoreTraining(x,r);
   }
   restoreReviewMeta(x,r);
   restoreDayMeta(x,r);
   if(r.mode!=='live'&&[4,5,6].includes(r.slot))x.slot=r.slot;
   if(x.mode==='retell'&&Number.isInteger(r.listening?.index)&&listeningBank[C.levels.indexOf(x.level)][r.listening.index]){
    x.listening={index:r.listening.index};x.listened=r.listened===true;
    if(Array.isArray(r.listening.answers))x.listening.answers=[0,1].map(i=>typeof r.listening.answers[i]==='boolean'?r.listening.answers[i]:null);
   }
   if(!typed28(x)&&(x.mode==='live'||x.ai?.usable))x.speech=phraseStats(x);
   indexCheck(x);
   if(Number.isInteger(r.unit)&&r.unit>=1&&r.unit<=murphyCount())x.unit=r.unit;
   if(Array.isArray(r.spoken)&&!x.edited&&!x.usedHint&&!x.parent){
    const text=' '+phraseText(x.mode==='live'?learnerText(x):x.ai?.transcript||'')+' ';
    x.spoken=r.spoken.filter(v=>typeof v==='string'&&v.length<=220&&phraseText(v)&&text.includes(' '+phraseText(v)+' ')).slice(0,32);
   }
   if(validVoice38(r.voiceNotes38))x.voiceNotes38=r.voiceNotes38;
   if(Array.isArray(r.upgrades37))x.upgrades37=validUpgrades37(x,r.upgrades37);
   return x;
 }).sort((a,b)=>b.time-a.time);
 return {version:1,guidedAttempts:window.ShadowData?.history(s.guidedAttempts)||[],studio:studio10(s.studio,true),papers:restorePapers(s.papers),prefs:preferences({...s.prefs,liveTape20:false}),grammar:bookState(s.grammar),journal:DayLanguage.reconcileSources(journal(s.journal),log),sharing:defaultSharing(),coaching:modeKey(s.coaching),setup:!!s.setup,goal:s.goal,level:s.level,saveAudio:!!s.saveAudio,nvidiaModel:validId('nvidia',s.nvidiaModel)?s.nvidiaModel:NV_MODEL,opencodeModel:validId('opencode',s.opencodeModel)?s.opencodeModel:OC_MODEL,reportProvider:validProvider(s.reportProvider)?s.reportProvider:s.googleText?'google':'nvidia',reportFallbacks:validFallbacks(s.reportFallbacks),googleText:validId('google',s.googleText)?s.googleText:'',...transcriptionSettings(s),liveModel:validLiveModel(s.liveModel)?s.liveModel:LIVE_MODEL,myVocab:cleanMyVocab10(s.myVocab),log};
}
function prune(){
 const retained=state.log.filter(x=>x.audio&&x.keep).map(x=>x.id);
 if(recoveredDraft?.audio)retained.push(recoveredDraft.id);
 if(unsavedReport?.audio&&!retained.includes(unsavedReport.id))retained.push(unsavedReport.id);
 send('prune',{ids:retained});
}
function goBack(){
 if(page==='report'&&!$('layer').innerHTML&&previousAudio22()){item=previousAudio22();render();return}
 if(captionSocket20&&!captionSocket20.started)return stopCaption20();
 if(reading){closeBook(true);return}
 if(call){call.end();return}
 if(busy||transferring||closing20)return;
 if($('layer').innerHTML){if(importData)discardImport21();if($('layer').querySelector?.('#vReader,[data-a=play31],[data-a=studioPlay],[data-a=studioModel],[data-a=studioReference]'))clearSound();importData=null;hide('dismiss');return}
 if(page==='progress'&&progressTab==='history'&&historySelecting){act('histSelect');return}
 if(page==='coach21'&&pronPanel){pronPanel=null;render();return}
 if(page==='shadow39')return GuidedShadow.back()||go('coach21');
 if(page==='twisterHub21')return go('coach21','',true);
 if(page==='coach21')return go('practice','',true);
 if(page==='lab21')return go('practice','',true);
 if(page==='setup'&&target21(lesson.phone21))return go('lab21');
 if(page==='journal20')return go(dayOrigin20,'',true);
 if(page==='report'&&fromDay20)return leaveReport20();
 if(isDraft())return leaveConversation();
 if(isUnsavedTake(item))return leaveUnsavedTake();
 if(page==='exams'){
  if(!exam)go(examOrigin,'',true);
  else if(paperDone(exam)&&!exam.unsaved)exitPaper();
  else sheet('Leave this paper?','<p>Your unsaved answers will be lost.</p>',btn('paperExit','Leave paper','btn danger')+btn('dismiss','Stay','btn alt'));
  return;
 }
 if(page==='live'){liveWord='';go(liveFrom,'',true);return}
 if(page==='tutor'){go(tutorFrom,'',true);return}
 if(page==='record'){
    if(preparing){clearInterval(timer);preparing=false;go('setup');return}
    send('pause');sheet('Finish this take?','<p>Your recording is paused.</p>',btn('finish','Finish and review','btn')+btn('dismiss','Keep paused','btn alt'));return;
 }
 if(page==='practice'&&practiceCat){practiceCat='';render(true);return}
 if(page==='settings'&&settingsGroup){settingsGroup='';render(true);return}
 if(page==='report')go('progress','',true);
 else if(page==='setup'){prune();go('practice','',true)}
 else if(page!=='home')go('home','',true);
 else send('exit');
}
window.goBack=goBack;
function openWidgetPractice22(){
 if(!D.takePracticeRequest?.())return;
 if(!primaryPage(page)||busy||started||call||reading||$('layer').innerHTML)return;
 findQuery='';go('practice');
}
window.nativeEvent=(name,v)=>{
 try{
 if(page==='shadow39'&&GuidedShadow.event(name,v))return;
 switch(name){
 case 'paperDone':case 'paperError':paperFinished(v,name==='paperDone');break;
 case 'providerAttempt':trackUse(v);break;
 case 'widgetPractice':openWidgetPractice22();break;
 case 'sharedFeedback':if(!receiveSharedFeedback())toast('Open Progress to import the shared feedback.');break;
 case 'nvidiaKey':catalog.nvidia=[];nvidiaReady=v;render(false);toast(v?'NVIDIA key added.':'NVIDIA key removed.');break;
 case 'opencodeKey':catalog.opencode=[];opencodeReady=v;render(false);toast(v?'OpenCode key added.':'OpenCode key removed.');break;
 case 'googleKey':testedLive='';googleImported=false;catalog.google=[];googleReady=v;render(false);toast(v?'Google key added.':'Google key removed.');break;
 case 'clipReady':if(v&&page==='practice')beginClip8();break;
 case 'clipPlaying':if(page==='setup'&&lesson?.localClip){lesson.clipPlaying=!!v;if(v)lesson.heardClip=true;render(false)}break;
 case 'checkpointFailure':toast('Could not save the recovery copy. Save your call before leaving.');break;
 case 'pcm20':captionSocket20?.pcm(v);break;
 case 'live':if(captionSocket20)captionSocket20.native(v);else call?.native(v);break;
 case 'liveFailure':call?.end('Live audio interrupted. Please start a new call.');break;
 case 'modelList':case 'modelAnswer':pickerDone(name,v);break;
 case 'testOK':hide();busy='';if(v==='Google'&&!state.prefs.testedGoogle)savePreferences({testedGoogle:true});render(false);toast(v+' accepted your key.');break;
 case 'phoneMatch21':finishPhone21(v);break;
 case 'phoneFailure21':finishPhone21({id:v});break;
 case 'reference39':
  if(page==='report'&&item?.mode==='shadow'&&item.id===v?.id&&validPitch39(v.pitch)&&v.pitch.filter(Boolean).length>=2){
   referencePitch39.set(item,v.pitch);render(false);
  }
  break;
 case 'delivery39':finishPitch39(v);break;
 case 'noDelivery39':if(v===item?.id)toast('Pitch unavailable for this recording.');break;
 case 'shadowIpa21':finishShadowZipa(v);break;
 case 'transcript20':finishAudio20(v);break;
 case 'caption20':updateCaption20(v);break;
 case 'liveReport':if(requested==='myVocab10')receiveMyVocab10(v);else if(requested==='upgrade37')receiveUpgrade37(v);else if(requested==='words22')receiveWords22(v);else if(requested==='day20')receiveDay20(v);else if(requested==='week')receiveWeek(v);else if(requested==='writing')receiveWriting(v);else receiveReview(v);break;
 case 'error':if(picker?.wait)pickerDone('error',v);else noteError(v);break;
 case 'reminder31':render(false);toast(v);break;
 case 'message':toast(v);break;
 case 'started':met=v;waveSamples=[];paused=false;page='record';render();clearInterval(timer);timer=setInterval(meter,150);break;
 case 'stopped':if(captionSocket20)captionSocket20.finish(v);else completed(v);break;
 case 'playing':playing=v;if(page==='report'||page==='journal20')render(false);break;
 case 'playEnd':playing='';if(page==='report'||page==='journal20')render(false);break;
 case 'eslResult31':Esl31.result(v);break;
 case 'suspended':
   if(typeof Esl31!=='undefined')Esl31.pause();
   if(captionSocket20&&!captionSocket20.started)stopCaption20();
   playing='';if(preparing){clearInterval(timer);preparing=false;page='setup';render()}
   if(page==='report'||page==='journal20')render(false);break;
 case 'status':{
  const msg=String(v||'');
  if((requested==='audio20'&&msg.startsWith('Transcribing part '))||(String(requested).startsWith('voice38:')&&msg.startsWith('Listening to another part'))||
     (!reviewProvider&&requested===item?.id&&((msg.startsWith('Listening to part ')&&!msg.startsWith('Listening to part 1 of '))||msg==='Reviewing the whole talk')))trackUse('google');
  if(busy){
   if($('status'))$('status').textContent=v;
   const hint=$('busyHint');
   if(hint)hint.textContent='Keep this screen open while you wait.';
   scheduleBusyTimers(false);
  }
  break;
 }
 case 'result':
   if(busy&&requested==='voice38:'+item?.id){
    requested=busy='';hide();
    if(!voiceOnly38(item)||!validVoice38(v?.voiceNotes38))return toast('No usable voice feedback returned.');
    if(!change20(item,{voiceNotes38:v.voiceNotes38}))return toast('Could not save voice feedback.');
    render(false);if($('delivery38'))$('delivery38').open=true;break;
   }
   if(reviewProvider||!requested||item?.id!==requested){
    if(busy)noteError('Could not match that review response to the open recording. Please try again.');
    return;
   }
   clearPendingReview(item.id);
   receiveAudio22(v);break;
 case 'packReady':transferring=false;hide();previewPack10(D.takeImport());break;
 case 'backupDone':verifyOnly10=false;transferring=false;hide();if(page==='settings')render(false);if(v)toast(v);break;
 case 'backupStatus':if((page==='settings'||page==='home')&&!transferring)render(false);break;
 case 'piperStatus':if(page==='settings')render(false);break;
 case 'backupReady':
   transferring=false;
   hide();
   v=D.takeImport();
   // fall through to the same validation used for legacy backups
 case 'imported':
   importData=null;
   importData=validateBackup(v);
   const audioCount21=attachBackup21(importData);
   if(verifyOnly10){
    verifyOnly10=false;
    const summary=dataLine('Recordings',audioCount21)+dataLine('History entries',importData.log.length)+dataLine('Exam papers',importData.papers.length)+
     dataLine('Installed packs',importData.studio.packs.length)+dataLine('Level',importData.level);
    discardImport21();
    sheet('Backup readable',summary+'<p>Cadence could open and validate this file. Your current data is unchanged.</p><small>Plain JSON has no authenticity check. Encrypted files must pass authentication to open.</small>',btn('dismiss','Done','btn'));
    break;
   }
   sheet('Restore '+importData.log.length+' history entries?','<p>This replaces your current history and local recordings. Recordings in this backup · '+audioCount21+'. Your API keys stay unchanged. Local restore points will be cleared. Automatic backups and memory sharing will be off.</p>',btn('restore','Replace history','btn danger')+btn('dismiss','Cancel','btn alt'));break;
 }
 }catch(e){if(['backupReady','imported'].includes(name)){importData=null;send('discardBundle21')}verifyOnly10=false;noteError(['backupReady','imported'].includes(name)?'Choose a valid Cadence backup.':'Unable to load that response. Your saved progress is unchanged.')}
};
function act(a,v){
 if(page==='shadow39'&&GuidedShadow.action(a,v))return;
 if(call){
  if(call.preview){
   if(['back','hangup','dismiss','saveVoice','previewReader','previewPartner'].includes(a)){
    call.end();
    if(!['back','hangup'].includes(a))act(a,v);
   }
   return;
  }
  if(['back','hangup','dismiss'].includes(a))call.end();
  else if(call.reconnecting)return;
  else if(a==='showListening'&&(liveTask.role==='listen'||liveTask.dayStep?.key==='listen')&&call.active&&!call.closing){
   call.showText=!call.showText;if(call.showText)call.revealed=true;updateCall(true);
  }
  else if(a==='clarify')call.clarify(v);
  else if(a==='liveTurn28')call.toggleTurn();
  else if(a==='mockNext')advanceMock();
  else if(a==='mute'&&!call.lesson?.manualTurn28)call.toggleMute();
  else if(a==='finishCall')call.finish();
  return;
 }
 if(transferring)return;
 if(busy&&a==='dismiss')a='cancel';
 if(busy&&a!=='cancel')return;
 if(started&&page==='setup'&&a!=='start')return;
 if(a==='dismiss'||a==='back')resetTransientUI('dismiss');
 if(closing20)return;
 if((a==='dismiss'||a==='back')&&importData)discardImport21();
 if(DayFlow.action(a,v))return;
 if(typeof SpeakingPractice40!=='undefined'&&SpeakingPractice40.handle(a,v))return;
 if(pronHostAction(a,v)||customPronAction(a,v)||(typeof pronAction==='function'&&pronAction(a,v)))return;
 if(a==='deviceStart31'){Esl31.start(activeEslTopic23(),liveLevel);return}
 if(a==='deviceRemaining31'){
  const next=remaining31(item);
  if(!next?.questions.length)return;
  if((isDraft()||unsavedReport===item)&&!saveConversation(true))return;
  render(false);Esl31.start(next,item.level);return;
 }
 if(a==='recap31'){liveTask.skipRecap31=!liveTask.skipRecap31;render(false);return}
 if(a==='liveTurnMode28'&&page==='live'&&!liveTask.check&&!liveTask.mock&&(!liveTask.role||liveTask.role==='mistake')){
  liveTask.manualTurn28=!liveTask.manualTurn28;render(false);
  $('app').querySelector?.('[data-a="liveTurnMode28"]')?.focus();return;
 }
 if(a==='liveResumeDraft28'&&isDraft()&&!item.check&&!item.role){
  const id=item.id;
  if(saveConversation(true)){hide();render(false);resumePreview(id)}
  return;
 }
 if(a==='liveCount31'){liveTask.limit31=Number(v)||0;render(false);return}
 if(typeof Esl31!=='undefined'&&Esl31.action(a,v))return;
 if(Companion31.action(a,v)||Learning31.action(a,v)||Progress31.action(a,v)||Studio.action(a,v)||voiceAction28(a,v)||action22(a,v)||action21(a,v)||action20(a,v))return;
 if(platformAction10(a,v)||brainAction10(a,v)||releaseAction(a,v)||weekAction(a)||tutorAction(a,v))return;
 if(a==='recallTest'){recallTest();return}
 if(a==='checkGuess'){recallTest();return}
 if(a==='roleLab'){openRole(v);return}
 if(page==='setup'&&lesson?.repair&&['unit','unitExercises'].includes(a))lesson.usedHint=true;
 if(a==='unitExercises'&&$('layer').innerHTML)hide();
 if(bookAction(a,v)||examAction(a,v))return;
 if(actSettingsAndModels(a,v)||actHistoryAndDelete(a,v)||actLiveAndMistakes(a,v)||actBackupAndData(a,v))return;
 switch(a){
 case 'type28':writeAnswer28();break;
 case 'saveAnswer28':saveAnswer28();break;
 case 'grammarRetry28':{
  const t=item?.esl23;
  if(t?.kind==='grammar'&&eslTopicById(t.id)){startConversation({kind:'grammar',level:item.level});act('pickTopic23',t.id)}
  else if(item?.ai?.drill)drill22(item);
  break}
 case 'challenges':openChallenges();break;
 case 'challenge':challenge(+v);break;
 case 'listenAnswer':listenAnswer(v);break;
 case 'checkLive':hide();startCheck();break;
 case 'importFeedback':if(!receiveSharedFeedback())openFeedback();break;
 case 'copyGuide':send('copyFeedbackPrompt',{text:feedbackPrompt()});break;
 case 'previewFeedback':previewFeedback();break;
 case 'editFeedback':if(feedbackDraft)openFeedback(feedbackDraft.text,feedbackDraft.prompt);break;
 case 'useFeedback':case 'noteFeedback':saveFeedback(a==='useFeedback');break;
 case 'criterion':rateCriterion(+v);break;
 case 'gradeTake':if(item?.voice>=5&&['good','again'].includes(v))setGrade('grade',v);break;
 case 'moreSounds':soundLimit+=8;render(false);break;
 case 'soundExample':case 'soundPractice':soundAction(+v,a==='soundExample');break;
 case 'tutor':soundLimit=4;tutorFrom=page;phraseCount=8;go('tutor');break;
 case 'editAim':editAim();break;
 case 'correctMemory12':openMemoryCorrection12();break;
 case 'markKnown12':case 'keepFocus12':case 'restoreMemory12':applyMemoryCorrection12(a,v);break;
 case 'saveAim':{
  const j=state.journal,old=j.aim;
  j.aim=$('captionEdit').value.trim().replace(/\s+/g,' ').slice(0,150);
  if(!persist()){j.aim=old;return}
  hide();render(false);break}
 case 'morePhrases':phraseCount+=12;render(false);break;
 case 'stretch':begin('drill',{override:{prompt:practiceTargets[Math.min(5,C.levels.indexOf(state.level)+1)],heading:'Speaking challenge',seconds:120}});break;
 case 'memoryDrill':{const p=profile();begin('drill',{override:{prompt:p.last?.drill||p.focus+' Describe a recent experience.',heading:'Personal practice',text:'',seconds:60}});break}
 case 'recall':recall(+v);break;
 case 'hearPhrase':send('speak',{text:profile().deck[+v].phrase});break;
 case 'good':case 'again':gradePhrase(+v,a);break;
 case 'clearMemory':sheet('Start fresh?','<p>Remove combined daily reports. Exclude earlier sessions and mock exams from tutor memory and clear saved Live practice outcomes, your weekly snapshot, personal goal, private notes, learner preferences, confidence history, dictionary, Studio results, unfinished exercises, interrupted call draft and its unsaved audio, delayed checks, phrase reviews, level timeline and sharing choices. Keep your sessions and exam results in Progress and retain your current settings.</p>',btn('freshMemory','Start fresh','btn danger')+btn('dismiss','Cancel','btn alt'));break;
 case 'freshMemory':{if(!commitState(()=>{state.journal=journal({since:Date.now()});state.sharing=defaultSharing()}))break;forgetCheckpoint();shareCall=shareReport=false;hide();render();break}
 case 'shareCall':shareCall=!shareCall;render(false);break;
 case 'shareReport':if(consent&&!asReview20(item)?.check){shareReport=!shareReport;reviewConsent(consent.provider)}break;
 case 'editTurn':editTurn(+v);break;
 case 'applyEdit':applyEdit(+v);break;
 case 'hearPractice':{
  const n=C.notes(item)[Number(v||0)];
  if(n?.practice)send('speak',{text:n.practice});break}
 case 'repeatSound':{
  const n=C.notes(item)[+v];if(!n?.practice)break;
  begin('shadow',{override:{text:n.practice,soundKey:n.target||n.practice,heading:'Pronunciation practice',seconds:120}});break}
 case 'confirmDiscard':leaveConversation();break;
 case 'discardCall':if(isDraft()){if(item.audio)send('delete',{id:item.id});forgetCheckpoint();item=null;go('home')}break;
 case 'saveCall':if(item?.mode==='live'&&saveConversation(true))go('progress');break;
 case 'saveTake':if(saveTake(true)){hide();render()}else{hide();render(false)}break;
 case 'confirmDiscardTake':if(isUnsavedTake(item))sheet('Discard this recording?','<p>This deletes the unsaved take and its audio from this phone. Your previous progress is unchanged.</p>',btn('discardTake','Discard recording','btn danger')+btn('dismiss','Cancel','btn alt'));break;
 case 'discardTake':if(isUnsavedTake(item)){if(item.audio)send('delete',{id:item.id});unsavedReport=null;item=null;hide();go('home')}break;
 case 'reviewWith':shareReport=!asReview20(item)?.check&&[v,...readyFallbacks(v,selectedModel(v)).map(f=>f.provider)].every(p=>p==='google'?state.sharing.geminiText:p==='opencode'?state.sharing.opencode:p==='nvidia'&&state.sharing.nvidia)&&shareable(item.id);reviewConsent(v);break;
 case 'confirmReview':requestReview(v);break;
 case 'go':navigateTab(v);break;
 case 'openFind':openFindSheet();break;
 case 'runFind':{
  const [actName,actVal='',adv='0']=v.split('|');
  hide();
  if(adv==='1'&&!state.prefs.advanced)savePreferences({advanced:true});
  act(actName,actVal);
  break}
 case 'openCat':{const cat=v==='listen'?'pron':v;if(cat==='pron'){go('coach21');break}if(practiceCategories.some(([id])=>id===cat)){page='practice';practiceCat=cat;render(true)}break;}
 case 'pronQuickDaily':{const s=window.PronSession.initial({skill:'daily'});pronPanel={...window.PronSession.view(s),screen:'focus',cue:'Choose a sound to practise.'};page='coach21';render(true);break;}
 case 'pronQuickCheck':startPronSet({skill:'assessment'});break;
 case 'retryPendingReview':{
  const rec=state.log.find(r=>r.id===v&&r.audio&&!r.ai?.usable);
  if(rec){
   item=rec;page='report';render(true);
   const liveAudio=rec.mode==='live'&&!rec.check&&!rec.mock&&rec.esl23?.kind!=='grammar';
   if((rec.mode==='shadow'||rec.mode==='topic'||liveAudio)&&!target21(rec.phone21))askGoogleAudio();
   else if(transcriptReady20(rec)&&state.reportProvider)reviewConsent(state.reportProvider);
   else toast('Open the report below to retry this review.');
  }else{clearPendingReview(v);render(false);}
  break;
 }
 case 'practiceHome':practiceCat='';render(true);break;
 case 'settings':case 'progress':go(a);break;
 case 'back':case 'abort':goBack();break;
 case 'dismiss':if(busy){act('cancel');break;}if($('layer').querySelector?.('#vReader,[data-a=play31],[data-a=studioPlay],[data-a=studioModel],[data-a=studioReference]'))clearSound();importData=null;hide('dismiss');break;
 case 'chooseLevel':hold=null;levelPicker();break;
 case 'level':if(!saveLevel(v))return;hide();if(hold){
   let h=hold;hold=null;
   if(h.check)startCheck();else if(h.challenge!==undefined)challenge(h.challenge);
   else if(h.daily!==undefined)startStep(h.daily);else begin(h.mode,h.opts);
  }else render(false);break;
 case 'useLevel':saveLevel(C.estimate(item));render(false);toast('Your daily plan has been updated.');break;
 case 'advance':if(C.passes(learningState()).length>=C.required&&saveLevel(next())){render();toast('Welcome to '+state.level+' practice!')}break;
 case 'coursePractice':startCourseFocus(v);break;
 case 'courseStretch':courseStretch();break;
 case 'slot':if(!state.setup&&+v!==3){hold={daily:+v};levelPicker()}else startStep(+v);break;
 case 'reportStep':if(item?.ai?.usable)startStep(+v,reportSteps(item));break;
 case 'surprise':startRandomTopic();break;
 case 'nextTopic':if(page==='report'&&canRepeatTopic(item))startRandomTopic(item.prompt);break;
 case 'mode':hide();begin(v);break;
 case 'duration':lesson.seconds=+v*60;if(lesson.slot===-1)savePreferences({topicSeconds:lesson.seconds});render(false);if($('topicTiming'))$('topicTiming').open=true;break;
 case 'reroll':lesson=C.lesson(learningState(),'topic',{seconds:lesson.seconds,slot:lesson.slot,exclude:lesson.prompt,override:{prep:lesson.prep}});theme='';render(false);break;
 case 'reveal':showText=!showText;lesson.usedHint=true;render(false);break;
 case 'hear':if(lesson.listening)lesson.listened=true;send('speak',{text:lesson.own?[lesson.prompt,lesson.text].filter(Boolean).join('. '):lesson.text||lesson.prompt,...(lesson.mode==='shadow'?{rate:pronRate21,offline31:true}:{})});break;
 case 'read':if(v==='follow'||C.rewriteKeys.includes(v))send('speak',{text:item.ai[v]});break;
 case 'speakClip':{const text=speakClips[+v];if(text)send('speak',{text,rate:state.prefs.rate||.93});break;}
 case 'hearWord':send('speak',{text:[item.ai.phrases[+v],item.ai.examples?.[+v]].filter(Boolean).join('. ')});break;
 case 'correct':send('speak',{text:item.ai.corrections[+v].better});break;
 case 'dismissCorrection':dismissCorrection(+v);break;
 case 'prep':lesson.prep=lesson.prep?0:30;if(lesson.slot===-1)savePreferences({topicPrep:!!lesson.prep});render(false);if($('topicTiming'))$('topicTiming').open=true;break;
 case 'start':
  if(lesson.localClip&&!lesson.heardClip){toast('Listen to your clip before recording.');break}
  if(lesson.localClip){send('silence');lesson.clipPlaying=false}
  if(lesson.listening&&!lesson.listened&&!lesson.usedHint){toast('Tap Listen first, or show the story for guided practice.');break}
  if(!started)startPrep();break;
 case 'record':startRecord();break;
 case 'pause':send(paused?'resume':'pause');break;
 case 'finish':hide();finish();break;
 case 'hint':visibleHints++;lesson.usedHint=true;render(false);$('app').querySelector?.('.hint:last-of-type')?.scrollIntoView({block:'nearest'});break;
 case 'followCheck':if(['check','monthly'].includes(lesson.mode)&&(met?.seconds||0)<8){toast('Give your first answer for at least 8 seconds.');break}lesson.responded=true;lesson.responseAt=met?.seconds||0;render();break;
 case 'play':if(playing===v){clearSound();render(false)}else send('play',{id:v,speed:item?.mode==='shadow'?pronRate21:rate20});break;
 case 'retain':if(change20(item,{keep:!item.keep})){render(false);if(item.keep){feel('success');toast('Recording kept on this phone.')}}break;
 case 'done':if(item?.ai?.usable&&state.log.includes(item))toast('Review complete. Find it in your history.');if(fromDay20)leaveReport20();else go('home');break;
 case 'retry':retry();break; case 'retryNow':retry(true);break; case 'retryTake':hide();if(page==='setup'&&!started)startRecord();break;
 case 'savedAudio22':case 'retryAudio22':{
  const saved=previousAudio22();
  if(saved){item=saved;render();if(a==='retryAudio22'&&googleReady)askGoogleAudio()}
  break}
 case 'sendGoogleAudio':askGoogleAudio();break;
 case 'analyseGoogle':requestGoogleAudio();break;
 case 'cancel':clearBusyTimers();stopCaption20();send('cancel');busy=requested=reviewProvider='';hide('cancel');toast('Cancelled. Already sent data cannot be recalled.');break;
 case 'reply':answer();break;
 case 'drill':drill22(item);break;
 case 'useWords':begin('vocab',{override:{level:item.level,text:item.ai.phrases.join(' • ')}});break;
 case 'repeatFix22':repeatFix22(+v);break;
 case 'independent22':if(guidedFix22(item))begin('review',{seconds:60,override:{level:item.level,heading:'Independent recall',
  prompt:'Use '+item.repair+' in two new sentences about your day.',repair:item.repair,text:'',hint:[],question:''}});break;
 case 'repair':{let er=item.ai.corrections[+v];begin('review',{override:{level:item.level},error:{...er,tag:er.tag.toLowerCase(),drill:item.ai.drill}});break}
 case 'notebook':mistakeCard32(+v);break;
 }
}
function actSettingsAndModels(a,v){
 switch(a){
 case 'importPreset':if(googleReady){picker={role:'google',preset:true,wait:'list'};showBusy('Importing models');send('googleModels',{catalog:true})}return true;
 case 'recommended22':recommended22();return true;
 case 'applyRecommended22':applyRecommended22();return true;
 case 'cuePref':if(['sounds','haptics'].includes(v)&&savePreferences({[v]:!state.prefs[v]})){render(false);$('app').querySelector?.('[data-v="'+v+'"]')?.focus()}return true;
 case 'minutes':if(savePreferences({minutes:+v}))render(false);return true;
 case 'voiceSetup':voiceSettings();return true;
 case 'piperSelect':send('piperSelect',{id:v||''});return true;
 case 'piperImport':send('piperImport');return true;
 case 'piperDelete':send('piperDelete',{id:v||''});return true;
 case 'piperTest':send('speak',{rate:state.prefs.rate||.93,text:sampleLine});return true;
 case 'previewPartner':previewPartner();return true;
 case 'previewReader':{const f=voiceForm();send('speak',{reader:f.reader,rate:f.rate,text:sampleLine});return true}
 case 'saveVoice':if(savePreferences(voiceForm())){clearSound();hide();render(false)}return true;
 case 'memoryDefault':if(['google','geminiText','opencode','nvidia'].includes(v)){commitState(()=>{state.sharing[v]=!state.sharing[v]});render(false);}return true;
 case 'coachMode':commitState(()=>{state.coaching=modeKey(v)});render(false);return true;
 case 'reportProvider':changeReportProvider(v);return true;
 case 'nvidiaKey':case 'forgetNvidia':case 'opencodeKey':case 'forgetOpencode':case 'googleKey':case 'forgetGoogle':send(a);return true;
 case 'nvidiaKeys':case 'googleKeys':send('link',{page:a});return true;
 case 'pickModel':case 'testModel':audioRequest20=null;openModels(v,a==='testModel');return true;
 case 'addFallback':openFallbackModels(state.reportProvider==='google'?'opencode':'google');return true;
 case 'moveFallbackUp':case 'moveFallbackDown':case 'removeFallback':{
  const list=validFallbacks(state.reportFallbacks),idx=+v;
  if(!Number.isInteger(idx)||idx<0||idx>=list.length)return true;
  const old=state.reportFallbacks,next=[...list];
  if(a==='removeFallback')next.splice(idx,1);
  else if(a==='moveFallbackUp'&&idx>0)[next[idx-1],next[idx]]=[next[idx],next[idx-1]];
  else if(a==='moveFallbackDown'&&idx<next.length-1)[next[idx+1],next[idx]]=[next[idx],next[idx+1]];
  else return true;
  state.reportFallbacks=next;
  if(!persist()){state.reportFallbacks=old;return true}
  consent=null;render(false);return true}
 case 'chooseId':case 'importModels':case 'applyModel':case 'probeModel':case 'pickerKey':case 'defaultId':case 'fallbackProvider':pickerAction(a,v);return true;
 case 'testNvidia':showBusy('Testing NVIDIA');send('testNvidia',{model:state.nvidiaModel});return true;
 case 'testOpencode':showBusy('Testing OpenCode');send('testOpencode',{model:state.opencodeModel});return true;
 case 'saveLiveModel':case 'resetLiveModel':{
  const id=a==='resetLiveModel'?LIVE_MODEL:$('liveModel').value.trim().replace(/^models\//,'');
  if(!validLiveModel(id)){toast('Enter a Gemini Live model ID such as '+LIVE_MODEL+'.');return true}
  if(commitState(()=>{state.liveModel=id})){render(false);toast('Live model saved.');}return true}
 case 'settingsCat':page='settings';settingsGroup=v;render(true);return true;
 case 'settingsHome':settingsGroup='';render(true);return true;
 case 'feedbackView':if(savePreferences({feedbackView:v})){render(false);toast('Feedback set to '+state.prefs.feedbackView)}return true;
 case 'toggleAdvanced':if(savePreferences({advanced:!state.prefs.advanced})){if(!state.prefs.advanced&&settingsGroup.startsWith('advanced-'))settingsGroup='';render(false)}return true;
 case 'openPlan8':openPlan8();return true;
 case 'deviceAccent':toggleAccent();return true;
 case 'themeMode':setThemeMode(v);return true;
 case 'goal':commitState(()=>{state.goal=v});render(false);return true;
 case 'audio':commitState(()=>{state.saveAudio=!state.saveAudio});render(false);return true;
 default:return false;
 }
}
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
 case 'histFilter':historySelecting=false;selectedHistoryIds.clear();if(['speaking','shadow','pairs','all'].includes(v)){historyFilter=v;historySize=5;render(false);}return true;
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
  const items={grammar:learningState().log.flatMap(r=>grammarMistakes36(r).map(({fix})=>fix)).slice(0,8),words:[]};
  if(items.grammar.length)startRevisionQuiz36(items);
  else toast('No grammar corrections saved yet.');
  return true;}
 case 'startGrammarLive10':{
  const targets=reviewTargets36({grammar:learningState().log.flatMap(r=>grammarMistakes36(r).map(({fix})=>fix)).slice(0,6),words:[]});
  if(targets.length)startRound36(targets);
  else toast('No grammar corrections saved yet.');
  return true;}
 case 'vocabFlip10':vocabCardOpen10=!vocabCardOpen10;render(false);return true;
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
document.addEventListener('click',e=>{let b=e.target.closest('button[data-a]');if(b&&b===heldHistoryRow&&e.detail){heldHistoryRow=null;return}if(b&&!b.disabled){
 if(b.dataset.a==='speakClip'){e.preventDefault();e.stopPropagation();}
 if(b.dataset.a!=='cuePref')feel('tap');act(b.dataset.a,b.dataset.v)}});
document.addEventListener('input',e=>{
 if(e.target.id==='mistakeSearch'){mistakeQuery=e.target.value;filterMistakeCards();return}
 if(e.target.id==='pronFreeInput'){
  const input=e.target;
  const start=$('app').querySelector('[data-v="free:start"]');
  if(start)start.disabled=!input.value.trim();
  const meta=$('app').querySelector('.psFreeTools .psMeta');
  if(meta)meta.textContent=readPronLines(input.value).length+' lines';
  return;
 }
 if(e.target.id==='histSearch'&&$('histListWrap')){
  historySearch=e.target.value;
  historySelecting=false;selectedHistoryIds.clear();
  const {q,visible,more}=historyPage(),now=Date.now();
  const emptyLabel=q?'No sessions match “'+esc(historySearch.trim())+'”.':'No sessions yet.';
  $('histListWrap').innerHTML=visible.length?historyGroups(visible,now,historyFilter==='all'&&!q)+more:'<p class="histEmpty">'+emptyLabel+'</p>';
  updateHistorySelection();
  return;
 }
 if(e.target.id==='eslAnswer31')return Esl31.input(e.target);
 if(e.target.id==='liveFind23'&&$('liveBrowserBody23')){
  liveQuery23=e.target.value;
  $('liveBrowserBody23').innerHTML=liveBrowserBody23();
 }
});
document.addEventListener('change',e=>{
 if(e.target.id==='mistakeDay36'){if(e.target.value==='all'){mistakeDay36='all';dayRound36=null;render(false)}else if(Number.isInteger(Number(e.target.value))){mistakeDay36=Number(e.target.value);dayRound36=null;render(false)}}
 if(e.target.id==='liveStyle'&&page==='live'&&!call&&!liveTask.check){
  savePreferences({style:styleKey(e.target.value)});render(false);
 }
 if(e.target.id==='liveGoal'&&Object.keys(C.scenes).includes(e.target.value)){if(commitState(()=>{state.goal=e.target.value}))liveScene=0;render(false)}
 if(e.target.id==='liveLevel'&&C.levels.includes(e.target.value)){
  if(liveTask.role||saveLevel(e.target.value))liveLevel=e.target.value;
  render(false);
 }
 if(e.target.id==='theme'){
 theme=e.target.value;lesson=C.lesson(learningState(),'topic',{seconds:lesson.seconds,slot:lesson.slot,theme,override:{prep:lesson.prep}});render(false);
}});
function setNight(night){
 const mode=themeKey(state?.prefs?.theme);
 const next=mode==='focus'?'focus':resolvedNight(night)?'dark':'light';
 document.documentElement?.setAttribute?.('data-theme',next);applyAccent();
}
function loadProfile(raw){
 const profile=JSON.parse(raw);
 // Legacy files and older bridges supply their log in one piece. Resolve every
 // summary before initJournal validates grades or saveJournal can write data.
 if(profile.indexed===true&&profile.log===undefined){
  const size=100,rows=[],ids=new Set();
  for(;;){
   const batch=JSON.parse(D.loadPage(size,rows.length));
   if(!Array.isArray(batch)||batch.length>size)throw Error();
   for(const row of batch){
    if(!row?.id||ids.has(row.id))throw Error();
    ids.add(row.id);
   }
   rows.push(...batch);
   if(batch.length<size)break;
  }
  profile.log=rows;
 }
 return profile;
}
function boot(){
 setNight(D?.isNight?.()??window.matchMedia?.('(prefers-color-scheme: dark)').matches);
 if(!D){$('app').textContent='Open Cadence from its Android app to practise.';return;}
 const prevState=state;
 try{let raw=D.load();if(raw==null)throw Error();if(raw)state=loadProfile(raw);googleReady=D.googleReady();nvidiaReady=D.nvidiaReady();opencodeReady=Boolean(D.opencodeReady?.());
 D.useVoiceFolder?.(state.voiceSet21||'');
 state.studio=studio10(state.studio);
 state.prefs=preferences(state.prefs);setNight(D?.isNight?.()??window.matchMedia?.('(prefers-color-scheme: dark)').matches);
 initJournal();
 state.coaching=modeKey(state.coaching);
 if(!validProvider(state.reportProvider)||(state.reportProvider==='nvidia'&&!nvidiaReady))state.reportProvider=state.googleText?'google':'opencode';
 if(!validId('nvidia',state.nvidiaModel))state.nvidiaModel=NV_MODEL;
 if(!validId('opencode',state.opencodeModel))state.opencodeModel=OC_MODEL;
 if(!validId('google',state.googleText))state.googleText='';
 state.myVocab=cleanMyVocab10(state.myVocab);
 if(!validLiveModel(state.liveModel))state.liveModel=LIVE_MODEL;
 Object.assign(state,transcriptionSettings(state));
 state.reportFallbacks=validFallbacks(state.reportFallbacks);
 for(let r of state.log)if(!r.keep)r.audio=false;
 if(D.commit&&raw&&!saveJournal('boot'))throw Error();
 compactHistory();loadCheckpoint();prune();render();openWidgetPractice22();
 }catch(e){state=prevState;$('app').textContent='Could not load your progress. Reopen Cadence to try again.'}
}
function recoverFromRuntimeError(){
 if(busy||requested||$('layer')?.innerHTML){
  busy=requested=reviewProvider='';
  try{resetTransientUI('cancel');$('layer').innerHTML='';document.body?.classList?.remove?.('modal');}catch(_){}
  try{toast('Something went wrong. Your saved progress is safe.');}catch(_){}
 }
}
if(typeof window!=='undefined'&&typeof window.addEventListener==='function'){
 window.addEventListener('error',recoverFromRuntimeError);
 window.addEventListener('unhandledrejection',recoverFromRuntimeError);
}
boot();
