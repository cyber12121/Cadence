'use strict';
// Extra local-only coaching state. Session-derived facts stay on the original row,
// so flags, deletion and a fresh profile remove that evidence immediately.
const Learning31=(()=>{
 const modes={auto:'Adapt to my results',gentle:'Small steps',stretch:'More challenge'};
 const labels={match:'Word pairs',odd:'Odd sound out',gap:'Missing words',change:'Sentence changes',stress:'Word stress',listen:'Listening',dictation:'Dictation',picture:'Picture prompts',rapid:'Quick responses',story:'Stories',life:'Real situations',debate:'Debates',link:'Connecting ideas',sound:'Sound practice'};
 const arr=x=>Array.isArray(x)?x:[];
 const str=(x,n)=>typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,n):'';
 const wordKey=s=>C.cleanPhrase(s)||s.toLowerCase();
 const sameWord31=(a,b)=>wordKey(a)===wordKey(b);
 const validTime=t=>Number.isSafeInteger(t)&&t>0&&t<=Date.now()+86400000;
 const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
 const day=()=>C.dayNo(Date.now());
 function safeDraft(x){
  if(!x||typeof x!=='object'||Array.isArray(x))return null;
  try{
   const json=JSON.stringify(x);
   if(json.length>4096||encodeURIComponent(json).replace(/%../g,'x').length>4096)return null;
   return JSON.parse(json,(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v);
  }catch{return null}
 }
 function eventOf(e){
  if(!e||!validTime(e.time)||typeof e.kind!=='string'||!/^[a-z][a-z0-9_-]{0,23}$/i.test(e.kind)||
    typeof e.key!=='string'||!e.key.trim()||e.key.length>80||![null,false,true].includes(e.correct)||typeof e.hinted!=='boolean')return null;
  const {kind,key,correct,hinted,time,score}=e;
  return {kind,key,correct,hinted,time,...(Number.isInteger(score)&&score>=0&&score<=5?{score}:{})};
 }
 function clean(v,since=0){
  const now=Date.now();
  const events=arr(v?.events).slice(-500).map(eventOf).filter(e=>e&&e.time>=since).sort((a,b)=>a.time-b.time);
  const confidence=arr(v?.confidence).slice(-60).filter(x=>validTime(x?.time)&&x.time>=since&&[1,2,3,4,5].includes(x.value)).map(({time,value})=>({time,value}));
  const words=arr(v?.words).slice(0,120).map(w=>({
   term:str(w?.term,70),meaning:str(w?.meaning,160),example:str(w?.example,180),
   collection:str(w?.collection,40),
   added:validTime(w?.added)?w.added:now,
   stage:Number.isInteger(w?.stage)&&w.stage>=0&&w.stage<=7?w.stage:0,
   due:Number.isInteger(w?.due)&&w.due>0&&w.due<=day()+91?w.due:day()
  })).filter(w=>w.term&&w.meaning);
  return {name:str(v?.name,36),interests:str(v?.interests,120),mode:own(modes,v?.mode)?v.mode:'auto',
   confidence,words,events,draft:safeDraft(v?.draft)};
 }
 const data=()=>state.journal.learning31||clean();
 function save(changes){
  const j=state.journal,old=j.learning31;
  j.learning31={...data(),...changes};
  if(persist())return true;
  j.learning31=old;
  return false;
 }
 function record(event,draft){
  const changes={};
  if(event!=null){
   const e=eventOf(event);
   if(!e)return false;
   changes.events=[...data().events.slice(-499),e];
  }
  if(draft!==undefined){
   changes.draft=safeDraft(draft);
   if(draft!==null&&!changes.draft)return false;
  }
  return save(changes);
 }
 function difficulty(kind){
  const d=data();
  if(d.mode!=='auto')return d.mode==='gentle'?-1:1;
  const attempts=d.events.filter(e=>e.kind===kind&&e.correct!==null).slice(-8);
  if(attempts.length<3)return 0;
  const independent=attempts.filter(e=>e.correct&&!e.hinted).length;
  return independent*2<attempts.length?-1:attempts.length>=5&&independent/attempts.length>=.8?1:0;
 }
 function reviews(){
  const queue=new Map();
  for(const e of data().events){
   if(!own(labels,e.kind)||!/^\d{1,5}$/.test(e.key)||e.correct===null)continue;
   const id=e.kind+'-'+e.key,when=C.dayNo(e.time),prior=queue.get(id);
   const retry=!e.correct||e.hinted;
   if(!retry&&prior&&prior.due>when)continue;
   const stage=retry?0:Math.min(5,(prior?.stage||0)+1);
   queue.set(id,{...e,id,stage,due:when+[1,3,7,14,30,60][stage]});
  }
  return [...queue.values()].sort((a,b)=>a.due-b.due||a.stage-b.stage);
 }
 // Older summaries predate the index. Read only on request and never rewrite
 // a saved session merely to refresh the tutor view.
 const older=new WeakMap();
 function unindexed(r){
  return r.mode==='shadow'&&r.ai?.usable&&r.ai.shadow&&!r.textReview20&&!r.edited&&!r.flagged&&
   compactRows.has(r)&&!Array.isArray(r.sounds31)&&!older.has(r);
 }
 function refresh(){
  let count=0,failed=0;
  for(const r of learningState().log.filter(unindexed).slice(0,20)){
   try{older.set(r,sounds(read20(r)));count++}catch{failed++}
  }
  render(false);
  toast('Checked '+count+' older sessions.'+(failed?' Could not read '+failed+'.':''));
 }
 // Keep a small index without captions, feedback prose or timestamps for clips.
 function sounds(r){
  if(r?.syllable21)return []; // An isolated attempt cannot establish whole-word mastery.
  if(r.mode!=='shadow'||r.textReview20||r.edited||r.flagged)return [];
  const hasAi=!!(r.ai?.usable&&r.ai.shadow);
  const zipaIpa=r.zipa21?.ipa||(typeof target21==='function'&&target21(r.phone21)?r.match21?.ipa:'');
  if(!hasAi&&!zipaIpa)return [];
  if(compactRows.has(r))return older.get(r)||arr(r.sounds31).filter(t=>typeof t?.word==='string'&&t.word.length<=40&&typeof t.retry==='boolean').slice(0,16);
  const map=new Map();
  if(hasAi&&typeof r.text==='string'&&Array.isArray(r.ai.word_notes)&&!r.ai.word_notes.some(n=>!n)){
   for(const n of Studio.words(r)){
    const word=n.word.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,'');
    if(!word||word.length>40||n.status==='uncertain')continue;
    map.set(word,{word,retry:n.status==='retry'||!!map.get(word)?.retry});
   }
  }
  if(!map.size&&zipaIpa&&typeof r.text==='string'&&!r.zipa21?.truncated&&typeof alignZipa==='function'&&typeof zipaDictionaryRows!=='undefined'){
   const aligned=alignZipa(r.text,zipaIpa);
   for(const w of arr(aligned?.words)){
    const word=String(w?.word||'').toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,'');
    if(!word||word.length>40||w.status==='uncertain')continue;
    map.set(word,{word,retry:w.status==='practice'||!!map.get(word)?.retry});
   }
  }
  return [...map.values()].sort((a,b)=>Number(b.retry)-Number(a.retry)).slice(0,16);
 }
 function bank(log){
  const byWord=new Map();
  for(const r of log){
   for(const {word,retry} of sounds(r)){
    if(!byWord.has(word))byWord.set(word,{word,retry,id:r.id,time:r.time,misses:0});
    if(retry)byWord.get(word).misses++;
   }
  }
  return [...byWord.values()].filter(w=>w.misses).sort((a,b)=>Number(b.retry)-Number(a.retry)||b.misses-a.misses||b.time-a.time);
 }
 function adapt(plan,p){
  const warm=plan[0];
  if(!warm?.done&&warm?.mode==='shadow'&&!warm.override?.soundKey&&!warm.override?.focusKey){
   const retry=bank(p.log).find(x=>x.retry&&C.dayNo(x.time)<day());
   if(retry)plan[0]={...warm,title:'Repeat “'+retry.word+'”',reason:'A previous audio check suggested another try.',
    override:{text:retry.word,soundKey:retry.word,heading:'Word warm-up',prompt:'Say the word slowly, then at your normal pace.'}};
  }
  return plan;
 }
 const prompts={gentle:'Name a favourite activity. Say one thing you like about it.',auto:'Describe one of your interests. Explain how you started and give a friend one tip.',stretch:'Defend an opinion about a hobby. Address a counterargument and suggest a compromise.'};
 function nextSpeaking32(p){
  const e=C.dueCorrections(p.errors||C.errors(learningState()),day())[0],w=p.due[0];
  if(!e&&!w)return null;
  const prompt=e?.practice||e?.drill||w?.practice||'Describe a recent decision, explain why you made it and give an example.';
  return {e,w,prompt};
 }
 function today(p=profile()){
  const d=data(),name=d.name?', '+d.name:'',due=reviews().find(t=>t.due<=day());
  const greeting=(p.log.length||d.events.length?'Welcome back':'Hello')+name;
  let step;
  if(p.dueBrain.length)step=line('Check '+p.dueBrain[0].tag,'A correction is due for a delayed check.','refresh','recall10',p.dueBrain[0].key);
  else if(due&&!d.draft)step=line(labels[due.kind],due.stage?'Check what you remember after a break.':due.hinted?'Last time you used a hint. Try without one.':'Try a previous challenge again after a break.','refresh','studioDue',due.id);
  else if(p.due.length)step=line('Recall “'+p.due[0].phrase+'”','This phrase is due for review.','book','recall',p.deck.findIndex(w=>w.key===p.due[0].key));
  else if(d.words.some(w=>w.due<=day()))step=line('Review your dictionary','A word you saved is due today.','book','card31',d.words.findIndex(w=>w.due<=day()));
  else if(d.interests)step=line('Talk about '+d.interests,'A short speaking prompt based on your interests.','mic','topic31');
  else if(p.log.some(r=>r.episode?.choice&&validEpisode10(r.episode))){
   const r=p.log.find(r=>r.episode?.choice&&validEpisode10(r.episode));
   step=line('Continue '+stories10[r.episode.story][0],'Pick up from your last decision.','chat','story10',r.episode.story);
  }else step=line(d.name?'Check your confidence':'Personalise my practice',d.name?'Rate how you feel before speaking.':'Tell Pip what you want to talk about.','target',d.name?'confidence31':'profile31');
  const plan=nextSpeaking32(p);
  const topic=plan?[plan.e?.tag,plan.w?.phrase].filter(Boolean).join(' · '):'';
  const practice=plan?line(plan.e?'Correction quiz':'Word quiz',plan.e?.tag||plan.w?.phrase||'','target','today34')+
   line('Speaking challenge',topic,'mic','planSpeak32'):'';
  return fold('pipToday','Pip’s suggestions',topic||'Personalised practice',eyebrow(esc(greeting))+list(step+practice),'mic');
 }
 function center(p=profile()){
  const d=data(),sounds=bank(p.log),history=d.confidence.slice(-7),due=reviews();
  const conversations=p.log.filter(r=>['live','conversation'].includes(r.mode)&&!r.incomplete&&!r.edited).slice(0,5);
  const progress=Object.entries(labels).map(([kind,label])=>{
   const all=d.events.filter(e=>e.kind===kind&&e.correct!==null);
   if(!all.length)return '';
   return dataLine(label,all.filter(e=>e.correct&&!e.hinted).length+' / '+all.length+' · '+['Gentle','Steady','Stretch'][difficulty(kind)+1]);
  }).join('');
  const wordRows=d.words.map((w,i)=>line(w.term,[w.collection,w.due<=day()?'Due now':'In '+(w.due-day())+' days'].filter(Boolean).join(' · '),'book','card31',i)).join('');
  return section('Memory center')+group(
   line('My profile',[d.name,d.interests,modes[d.mode]].filter(Boolean).join(' · '),'target','profile31')+
   fold('history31','Speaking confidence',history.length?'Last rating · '+history[history.length-1].value+'/5':'Private self-ratings',
    '<p>How ready do you feel to speak today?</p>'+btn('confidence31','Rate my confidence','btn alt')+
    history.map(x=>dataLine(fmt(x.time),x.value+'/5')).join('')+
    (history.length?'<small>Latest seven self-ratings. These do not change your language level.</small>'+btn('forget31','Clear ratings','link negative','','confidence'):''),'chart')+
   fold('threads31','Continue a conversation','Recent topics and story decisions',
    (conversations.map(r=>line(r.episode?.choice||r.esl23?.title||r.prompt||r.heading||'Conversation',fmt(r.time)+' · '+(r.ai?.focus||'Review where you left off'),'chat','thread31',r.id)).join('')||'<p>Your saved conversations will appear here.</p>')+
    '<small>Flag or delete a session in Progress to remove it from memory.</small>','chat')+
   fold('audio31','Pronunciation mistakes',sounds.filter(s=>s.retry).length+' to revisit',
    '<small>Audio estimates only. Listen to the original report before practising. Flag or delete it in Progress to exclude it.</small>'+
    (p.log.some(unindexed)?btn('index31','Check older sessions','link','refresh')+'<small>Read up to 20 earlier reports on this device for this visit.</small>':'')+
    sounds.slice(0,24).map(w=>line(w.word,w.misses+' suggested retries · '+(w.retry?'Try again':'Clear on the latest check'),'sound','history',w.id)).join(''),'sound')+
   fold('dictionary31','Personal dictionary',d.words.length+' saved · '+d.words.filter(w=>w.due<=day()).length+' due',
    btn('bank22','Browse collections','btn alt','book','personal')+
    (d.words.length<120?btn('word31','Add a word','btn alt','book','new'):'')+wordRows,'book')+
   fold('plan31','Exercise history',d.events.length+' recent attempts · '+due.filter(t=>t.due<=day()).length+' due',
    '<small>Independent correct answers out of scored attempts. Adaptive difficulty uses up to eight recent answers per exercise. Missed or hinted items return tomorrow. Repeated success increases the gap.</small>'+
    progress+due.slice(0,6).map(t=>t.due<=day()&&!d.draft?line(labels[t.kind],'Ready to retry','refresh','studioDue',t.id):dataLine(labels[t.kind],t.due<=day()?'Resume current activity first':'In '+(t.due-day())+' days')).join('')+
    (d.events.length||d.draft?btn('forget31','Clear results and draft','link negative','','events'):''),'chart'));
 }
 const field=(id,name,value,max)=>'<label for="'+id+'">'+name+'</label><textarea rows="2" id="'+id+'" maxlength="'+max+'">'+esc(value)+'</textarea>';
 function done(changes){
  if(!save(changes))return;
  hide();render(false);toast('Tutor memory updated.');
 }
 function thread(id,launch){
  const row=learningState().log.find(r=>r.id===id);
  if(!row||row.edited||row.incomplete||!['live','conversation'].includes(row.mode))return;
  if(row.episode?.choice&&validEpisode10(row.episode)){openStory10(row.episode.story);return}
  const topic=str(row.esl23?.title||row.prompt||row.heading,120)||'Our previous conversation';
  const scene=customData({title:'Ask what has changed and agree on a next step. Topic · '+topic}).title;
  if(launch){hide();startConversation({scene});return}
  let last='';
  try{last=str(arr(read20(row).turns).slice().reverse().find(t=>t?.who==='input')?.text,180)}catch{}
  sheet('Pick up the conversation',(last?eyebrow('Last caption · private')+'<p>'+esc(last)+'</p>':'')+
   (row.ai?.focus?eyebrow('Previous focus')+'<p>'+esc(row.ai.focus)+'</p>':'')+
   eyebrow('New scene')+'<p>'+esc(scene)+'</p><small>The new scene goes to Gemini if you start a call. You can also practise solo.</small>',btn('follow31','Preview conversation','btn','chat',id));
 }
 function action(a,v){
  const d=data(),w=d.words[+v];
  switch(a){
   case 'today34':{
    const plan=nextSpeaking32(profile());
    if(!plan)break;
    if(plan.e){
     const i=C.errors(learningState()).findIndex(x=>x.sessionId===plan.e.sessionId&&x.said===plan.e.said);
     if(i>=0)fixAction32(difficulty('repairquiz')>0?'liveFix33':'choice32',i);
    }else{
     const i=profile().deck.findIndex(x=>x.key===plan.w.key);
     if(i>=0)practiceWord33('wordQuiz33','deck:'+i);
    }
    break;
   }
   case 'planSpeak32':{
    const plan=nextSpeaking32(profile());
    if(!plan)break;
    const {e,w,prompt}=plan;
    begin('review',{override:{heading:'Your speaking challenge',seconds:60,repair:e?.tag||'',text:'',hint:[],
     prompt:prompt+(e?' Practise '+e.tag+'.':'')+(w?' Use “'+w.phrase+'” if it fits.':'')}});
    break;
   }
   case 'index31':refresh();break;
   case 'profile31':
    sheet('My profile',field('name31','What should Pip call you?',d.name,36)+field('interests31','Interests',d.interests,120)+
     selectField('level31','Exercise difficulty',modes,d.mode)+
     '<small>Saved on this device and in backups. Leave a field blank to forget it. Set your speaking goal in Tutor memory.</small>',
     btn('saveProfile31','Save profile')+btn('forget31','Forget profile','link negative','','profile'));
    break;
   case 'saveProfile31':{
    const {name,interests,mode}=clean({name:$('name31').value,interests:$('interests31').value,mode:$('level31').value});
    const mapped={gentle:'hard',auto:'right',stretch:'easy'}[mode];
    const oldDiff=state.journal.dayDifficulty;
    if(mapped)state.journal.dayDifficulty=mapped;
    if(!save({name,interests,mode})){state.journal.dayDifficulty=oldDiff;break;}
    hide();render(false);toast('Tutor memory updated.');break;
   }
   case 'topic31':{
    const last=d.confidence[d.confidence.length-1];
    const level=d.mode==='auto'&&last&&last.value<=2&&day()-C.dayNo(last.time)<7?'gentle':d.mode;
    const prompt=prompts[level];
    // Interests appear here only. Never copy private text into a lesson or request.
    sheet('Your interests','<p>'+esc(d.interests)+'</p><p>'+prompt+'</p><small>Only the generic prompt goes into the exercise. What you say may be shared if you request a report.</small>',btn('startTopic31','Start speaking','btn','mic',level));
    break;
   }
   case 'startTopic31':
    if(own(modes,v)){hide();begin('drill',{override:{heading:'My interests',seconds:v==='gentle'?45:90,text:'',prompt:prompts[v]}})}
    break;
   case 'thread31':case 'follow31':thread(v,a==='follow31');break;
   case 'confidence31':
    sheet('Ready to speak?','<p>Choose how you feel today.</p>'+['Nervous','Unsure','Okay','Confident','Very confident'].map((s,i)=>line((i+1)+' · '+s,'Save rating','chart','rate31',i+1)).join(''));break;
   case 'rate31':
    if([1,2,3,4,5].includes(+v))done({confidence:[...d.confidence.filter(x=>C.dayNo(x.time)!==day()).slice(-59),{time:Date.now(),value:+v}]});
    break;
   case 'saveBankWord22':case 'saveReview31':{
    const entry=a==='saveBankWord22'?profile().deck[+v]:{phrase:item?.ai?.phrases?.[+v],meaning:item?.ai?.phraseDetails?.[+v]?.meaning,example:item?.ai?.examples?.[+v]};
    const term=entry?.phrase;
    if(!term)break;
    const existing=d.words.findIndex(x=>sameWord31(x.term,term));
    if(existing>=0)return action('word31',String(existing));
    if(d.words.length>=120){toast('Dictionary full. Remove an entry to save another.');break}
    if(term.length>70){toast('This phrase is too long for a dictionary entry.');break}
    action('word31','new');
    $('term31').value=term;
    $('meaning31').value=str(entry.meaning,160);
    $('example31').value=str(entry.example,180);
    break;
   }
   case 'word31':
    if(w||v==='new'||v==='new:personal')sheet('Dictionary entry',field('term31','Word or phrase',w?.term,70)+field('meaning31','Meaning',w?.meaning,160)+field('example31','My example',w?.example,180)+
     '<label for="collection31">Collection (optional)</label><input id="collection31" maxlength="40" value="'+esc(w?.collection||'')+'" list="wordCollections31">'+
     '<datalist id="wordCollections31">'+[...new Set(d.words.map(x=>x.collection).filter(Boolean))].sort().map(name=>'<option value="'+esc(name)+'"></option>').join('')+'</datalist>',
     btn('saveWord31','Save entry','btn','book',v)+(w?btn('forget31','Delete entry','link negative','',v):''));break;
   case 'saveWord31':{
    const words=d.words.slice(),entry={term:str($('term31').value,70),meaning:str($('meaning31').value,160),example:str($('example31').value,180),collection:str($('collection31').value,40),stage:0,due:day(),added:Date.now()};
    if(!entry.term||!entry.meaning){toast('Enter the word and its meaning.');break}
    const other=words.find((x,i)=>i!==Number(v)&&sameWord31(x.term,entry.term));
    if(other){toast('This expression is already in your dictionary.');break}
    entry.collection=words.find(x=>x.collection?.toLowerCase()===entry.collection.toLowerCase())?.collection||entry.collection;
    if(w&&sameWord31(w.term,entry.term)){
     entry.added=w.added||entry.added;
     if(w.meaning===entry.meaning&&w.example===entry.example){entry.stage=w.stage;entry.due=w.due;}
    }
    if(w)words[+v]=entry;
    else if((v==='new'||v==='new:personal')&&words.length<120)words.unshift(entry);
    else break;
    if(v==='new:personal'){
     if(save({words})){action22('bank22','personal');toast('Entry saved.');}
    }else done({words});
    break;
   }
   case 'card31':
    if(w)sheet('Recall the meaning','<h2>'+esc(w.term)+'</h2>'+vocabularyBadge22(wordEvidence22(vocabularyCard22(profile(),+v)))+btn('hearEntry31','Hear word','soft','sound',v)+'<details><summary>Show definition</summary><p>'+esc(w.meaning)+'</p><p>'+esc(w.example)+'</p>'+
     (w.example?btn('hearExample31','Hear example','soft','sound',v):'')+
     (w.due<=day()?btn('remember31','I remembered','btn','tick',v)+btn('retry31','Try tomorrow','btn alt','refresh',v):'<small>Next review in '+(w.due-day())+' days.</small>')+'</details>',btn('wordQuiz33','Quiz me','btn alt','tick','dict:'+v)+btn('wordLive33','Gemini Live','btn','mic','dict:'+v)+btn('word31','Edit entry','link','book',v));
    break;
   case 'hearEntry31':case 'hearExample31':{
    const text=a==='hearEntry31'?w?.term:w?.example;
    if(text){clearSound();send('speak',{text})}
    break;
   }
   case 'remember31':case 'retry31':
    if(w&&w.due<=day()){
     const words=d.words.slice(),stage=a==='retry31'?0:Math.min(7,w.stage+1);
     words[+v]={...w,stage,due:day()+spacing[stage]};done({words});
    }
    break;
   case 'forget31':sheet('Forget this memory?','<p>This removes '+esc(w?w.term:v==='events'?'exercise results and your current draft':v==='confidence'?'confidence ratings':'your name, interests and exercise preference')+' from this device. Existing backups are unchanged.</p>',btn('remove31','Forget','btn danger','',v)+btn('dismiss','Cancel','btn alt'));break;
   case 'remove31':
    if(w)done({words:d.words.filter(x=>x!==w)});
    else if(v==='profile')done({name:'',interests:'',mode:'auto'});
    else if(v==='events')done({events:[],draft:null});
    else if(v==='confidence')done({confidence:[]});
    break;
   default:return false;
  }
  return true;
 }
 return {clean,record,difficulty,reviews,sounds,bank,adapt,today,center,action};
})();
