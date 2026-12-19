'use strict';
// Derive the summary from saved evidence. Deleting a session removes its influence.
let shareCall=false,shareReport=false,historySize=5,previousRows=new Map();
const defaultSharing=()=>({google:false,geminiText:false,nvidia:false});
const normalPhrase=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const spacing=[1,1,3,7,14,30,60,90];
let phraseCount=8,tutorFrom='home';
const practiceTargets=[
 'Introduce yourself and ask a simple question about someone else.',
 'Describe a familiar routine, then make a plan with another person.',
 'Tell a connected story, explain your choice and handle a follow-up.',
 'Defend your view with evidence and respond to an objection.',
 'Adapt a complex explanation to another audience and clarify a subtle distinction.',
 'Handle a nuanced disagreement. Reframe your point without losing precision.'
];
// Loaded summaries must never replace stored full sessions on a settings change.
const compactRows=new WeakSet();
function summaryOf(row){
 const {turns,context,text,caption,marks20,sound20,...summary}=row;
 if(caption||row.ai?.transcript)summary.hasCaption20=true;
 summary.patterns22=patternsIn22(row);
 if(row.ai){
  const {transcript,original,a2,b1,b2,c1,c2,evidence,follow,...ai}=row.ai;
  summary.ai=ai;
 }
 return summary;
}
function openSession(id){
 const index=state.log.findIndex(r=>r.id===id);
 if(index<0)return;
 let row=state.log[index];
 if(compactRows.has(row)){
  try{
   const full=JSON.parse(D.session(id));
   if(full.id!==id||full.mode!==row.mode)throw Error();
   if(!full.keep)full.audio=false;
   state.log[index]=row=full;
   previousRows.set(id,JSON.stringify(full));
  }catch(e){toast('Could not read this session. Reopen Cadence to retry.');return}
 }
 item=row;
 go('report');
}
function saveJournal(action='change'){
 if(!D.commit)return D.save(JSON.stringify(state)); // browser fixtures
 const next=new Map(),remove=[];
 let changes=[],size=0,staged=0;
 for(const row of state.log){
  if(compactRows.has(row)){next.set(row.id,null);continue}
  const data=JSON.stringify(row);
  next.set(row.id,data);
  if(previousRows.get(row.id)===data)continue;
  const summary=JSON.stringify(summaryOf(row));
  changes.push([row.id,row.time,data,summary]);
  size+=data.length+summary.length;
  if(size>320000){
   if(!D.stage(JSON.stringify(changes),!staged))return false;
   staged+=changes.length;
   changes=[];size=0;
  }
 }
 for(const id of previousRows.keys())if(!next.has(id))remove.push(id);
 const ok=D.commit(JSON.stringify({...state,log:[]}),JSON.stringify(changes),JSON.stringify(remove),staged,action);
 if(ok)previousRows=next;
 return ok;
}
function initJournal(){
 state.papers=restorePapers(state.papers);
 state.grammar=bookState(state.grammar);
 if(!validProvider(state.reportProvider))state.reportProvider=nvidiaReady&&!state.googleText?'nvidia':'google';
 state.sharing={google:state.sharing?.google===true,geminiText:state.sharing?.geminiText===true,nvidia:state.sharing?.nvidia===true};
 if(!Array.isArray(state.log)||state.version!==1||!C.levels.includes(state.level)||!Object.keys(C.scenes).includes(state.goal))throw Error();
 const ids=new Set();
 for(const row of state.log){
  if(typeof row.id!=='string'||!/^[a-f0-9]{32}$/.test(row.id)||ids.has(row.id)||!C.levels.includes(row.level)||!Number.isFinite(row.time)||!storedMode(row.mode))throw Error();
  ids.add(row.id);
 }
 if(state.indexed){
  for(const r of state.log){compactRows.add(r);previousRows.set(r.id,null)}
  delete state.indexed;
 }
 state.journal=journal(state.journal);
 state.journal.reviews=state.journal.reviews.filter(e=>ids.has(e.key.slice(0,32)));
 if(!state.journal.levels.length&&!state.journal.since){
  // Only infer practice settings actually present in older saved sessions.
  const rows=state.log.filter(r=>!isFeedback(r)).reverse();
  for(const r of rows){
   if(state.journal.levels.slice(-1)[0]?.level!==r.level)state.journal.levels.push({level:r.level,time:r.time});
  }
  if(state.setup&&state.journal.levels.slice(-1)[0]?.level!==state.level)state.journal.levels.push({level:state.level,time:Date.now()});
 }
}
function compactHistory(){
 if(!D.commit)return;
 for(let i=0;i<state.log.length;i++){
  const r=state.log[i];
  if(compactRows.has(r)||r===item||previousRows.get(r.id)!==JSON.stringify(r))continue;
  const summary=summaryOf(r);
  state.log[i]=summary;
  compactRows.add(summary);
  previousRows.set(r.id,null);
 }
}
function journal(v={}){
 const levels=Array.isArray(v?.levels)?v.levels.filter(e=>C.levels.includes(e?.level)&&Number.isFinite(e.time)&&e.time>0&&e.time<=Date.now()+86400000).map(e=>({level:e.level,time:e.time})):[];
 const reviews=Array.isArray(v?.reviews)?v.reviews.filter(e=>/^[a-f0-9]{32}:(?:[0-7]|d[a-f0-9]{1,8})$/.test(e?.key)&&Number.isInteger(e.day)&&e.day>0&&e.day<=C.dayNo(Date.now())+1&&Number.isInteger(e.stage)&&e.stage>=0&&e.stage<=7).map(({key,day,stage,lapses})=>({key,day,stage,lapses:Number.isInteger(lapses)?Math.min(999,Math.max(0,lapses)):0})):[];
 const aim=typeof v?.aim==='string'?v.aim.trim().replace(/\s+/g,' ').slice(0,150):'';
 return {days20:validDays20(v?.days20),brain:cleanBrain10(v?.brain),levels,reviews,aim,program:Number.isInteger(v?.program)&&v.program>0&&v.program<=C.dayNo(Date.now())?v.program:0,seen:cleanSeen(v?.seen),weekly:parseWeek(v?.weekly),since:Number.isFinite(v?.since)?Math.max(0,Math.min(Date.now(),v.since)):0};
}
function learningState(){
 const since=state.journal.since;
 return {...state,log:state.log.filter(r=>!r.flagged&&r.time>since&&(!isFeedback(r)||r.ai?.usable))};
}
function profile(exclude='',now=Date.now()){
 const today=C.dayNo(now),j=state.journal;
 const log=learningState().log.filter(r=>r.id!==exclude);
 const words=new Map(),topics=new Map(),days=new Set(),voices=[];
 const grades=new Map(j.reviews.map(e=>[e.key,e]));
 for(const r of log){
  if(!isFeedback(r)&&!typed28(r))days.add(C.dayNo(r.time));
  if(r.note&&voices.length<3)voices.push(r);
  if(!r.ai?.usable)continue;
  const seen=new Set();
  for(const c of r.ai.corrections){
   if(C.optionalWording(c))continue;
   const t=C.skillTag(c.tag);
   if(seen.has(t))continue;
   seen.add(t);
   const topic=topics.get(t)||{count:0,time:r.time,latest:c};
   topic.first=c;topic.start=r.time;topic.count++;topics.set(t,topic);
  }
  r.ai.phrases.forEach((phrase,i)=>{
   const key=r.id+':'+i,id=normalPhrase(phrase),g=grades.get(key);
   const old=words.get(id);
   if(!old||g&&g.day>old.day)words.set(id,{key,phrase,...r.ai.phraseDetails?.[i],example:r.ai.examples?.[i]||'',stage:g?.stage||0,lapses:g?.lapses||0,due:g?g.day+spacing[g.stage]:C.dayNo(r.time),day:g?.day||-1});
  });
 }
 journalWords20(log,words,grades);
 const deck=[...words.values()].sort((a,b)=>a.due-b.due||a.key.localeCompare(b.key));
 const recurring=[...topics].filter(([,v])=>v.count>=2).sort((a,b)=>b[1].time-a[1].time||b[1].count-a[1].count).slice(0,3);
 let d=days.has(today)?today:today-1,streak=0,best=0,run=0,prev=-1;
 while(days.has(d--))streak++;
 for(const day of [...days].sort((a,b)=>a-b)){run=day===prev+1?run+1:1;best=Math.max(best,run);prev=day}
 const last=log.find(r=>r.ai?.usable)?.ai;
 const sound=voices[0]?.note;
 const used=usageByPhrase(log);
 for(const w of deck){
  const use=used.get(normalPhrase(w.phrase));
  w.usage=wordStage(w,use);
  w.contextVerdict=use?.verdict;
  if(w.contextVerdict==='revise'&&use.verdictDay>w.day)w.due=Math.min(w.due,use.verdictDay+1);
  w.lastUse=use?.last;
  w.contexts=use?.contexts.size||0;
  w.aging=w.stage>0&&w.due<=today&&(w.lastUse==null||today-w.lastUse>=30);
 }
 deck.sort((a,b)=>a.due-b.due||b.lapses-a.lapses||Number(b.aging)-Number(a.aging)||a.key.localeCompare(b.key));
 const due=deck.filter(w=>w.due<=today).sort((x,y)=>x.due-y.due||y.lapses-x.lapses||Number(y.aging)-Number(x.aging));
 const focus=last?.focus||sound?.practice||practiceTargets[C.levels.indexOf(state.level)];
 const strength=last?.strength;
 const current=page==='live'?liveLevel:state.level;
 const corrections=C.errors({log});
 const mastered=new Set(corrections.filter(e=>e.mastered).map(e=>e.tag));
 const benchmark=log.find(r=>qualifies(r)&&r.criteria?.every(v=>v!==null));
 const repeated=recurring.filter(([t,v])=>!mastered.has(t)&&today-C.dayNo(v.time)<=60);
 const brief=[
  'Practice level '+current+' / '+state.goal+' / '+coaching[state.coaching].name,
  j.levels.length>1&&'Recent practice levels: '+j.levels.slice(-4).map(e=>e.level).join(' → '),
  j.aim&&'Personal goal: '+j.aim,
  strength&&'Strength: '+strength.slice(0,125),
  'Focus: '+focus.slice(0,155),
  repeated.length&&'Repeated corrections: '+repeated.map(([t,v])=>t.slice(0,44)+' ('+v.count+')').join(', '),
  mastered.size&&'Self-rated successes: '+[...mastered].slice(0,2).map(t=>t.slice(0,30)).join(', '),
  benchmark&&'Monthly task self-check: '+benchmark.criteria.filter(Boolean).length+'/3 goals met (story order, reason, follow-up).',
  sound?.target&&'Word to revisit: '+sound.target.slice(0,60),
  sound&&'Prior voice observation: '+sound.observation.slice(0,145),
  due.length&&'Phrase to recall: '+due[0].phrase.slice(0,115)
 ].filter(Boolean).join('\n');
 return {log,deck,due,recurring,streak,best,voices,last,sound,focus,brief,days:days.size};
}
function shareable(exclude=''){
 return !!state.journal.aim||learningState().log.some(r=>r.id!==exclude)||!!curriculum({log:[]}).next;
}
function memoryOption(report=false){
 const enabled=report?shareReport:shareCall;
 const p=profile(report?item.id:'');
 if(!p.log.length&&!state.journal.aim&&!curriculum(p).next)return '';
 return '<div class="memoryOption"><button class="switchline" role="switch" aria-checked="'+enabled+'" data-a="'+(report?'shareReport':'shareCall')+'">Include tutor memory<span class="switch '+(enabled?'yes':'')+'"></span></button>'+
 '<details><summary>Preview learning summary</summary><p class="transcript">'+esc(conciseMemory(p,report))+'</p><small>This may contain examples from earlier sessions. Only shared for this '+(report?'report':'call')+' when switched on.</small></details></div>';
}
function editAim(){
 sheet('Your speaking goal','<p>What would you like to do more confidently in English?</p><textarea maxlength="150" id="captionEdit" rows="3" placeholder="Explain my work clearly in interviews">'+esc(state.journal.aim)+'</textarea><small>Leave blank to clear. This stays on your phone unless you include memory in a call or report.</small>',btn('saveAim','Save goal','btn'));
}
function sharingOptions(){
 const option=(key,title)=>'<button class="switchline" role="switch" aria-checked="'+state.sharing[key]+'" data-a="memoryDefault" data-v="'+key+'">'+title+'<span class="switch '+(state.sharing[key]?'yes':'')+'"></span></button>';
 return fold('sharing','Sharing defaults',[state.sharing.google?'Gemini Live':'',state.sharing.geminiText?'Gemini text':'',state.sharing.nvidia?'NVIDIA':''].filter(Boolean).join(' · ')||'Off',
  '<p>Include your learning summary in calls or reports. You can change this for each session.</p>'+
  option('google','Gemini Live calls')+option('geminiText','Gemini text reports')+option('nvidia','NVIDIA text reports')+
  '<small>Off by default. These choices stay on this device. OpenRouter always starts with sharing off.</small>','lock');
}
function learningPatterns(p){
 if(!p.recurring.length)return '<p>Repeated corrections appear after two reports mention the same skill.</p>';
 const errors=C.errors({log:p.log});
 return p.recurring.map(([topic,data])=>{
  const idx=errors.findIndex(e=>e.tag===topic),e=errors[idx];
  const example=(label,date,c)=>'<small>'+label+' · '+fmt(date)+'</small><p>'+esc(c.said)+' → '+esc(c.better)+'</p>';
  return '<section class="pattern">'+dataLine(data.latest.tag,data.count+' reports')+
   (data.first.said===data.latest.said&&data.first.better===data.latest.better?
    example('Repeated example',data.time,data.latest):
    example('First',data.start,data.first)+example('Latest',data.time,data.latest))+
   '<small>'+(e?.mastered?'Self-rated mastery':(e?.wins||0)+' of 3 independent practice days')+' since the last correction or retry.</small>'+
   (e?btn('notebook','Practise again','link','mic',idx):'')+'</section>';
 }).join('');
}
function tutor(){
 const p=profile(),j=state.journal;
 p.route=curriculum(p);
 const history=j.levels.map(e=>esc(e.level)+' · '+fmt(e.time)+' '+new Date(e.time).getFullYear());
 const deck=p.deck.slice(0,phraseCount).map((w,i)=>line(w.phrase,w.usage+(w.contextVerdict==='fits'?' · Context checked':w.contextVerdict==='revise'?' · Revise usage':'')+(w.aging?' · Refresh in context':'')+(w.lapses?' · '+w.lapses+' recall resets':'')+' · '+(w.due<=C.dayNo(Date.now())?'Due now':'Review in '+(w.due-C.dayNo(Date.now()))+' days'),'book','recall',i,pil(w.stage+'/7'))).join('');
 const step=C.levels.indexOf(state.level);
 const milestone=[3,7,14,30,60,100,180,365].find(n=>n>p.days);
 return header('Tutor memory')+
 '<article class="coach memoryHero">'+eyebrow('Next practice · '+state.level)+'<h2>'+esc(p.focus)+'</h2><p>'+esc(p.last?.drill||j.aim||'Record a one-minute answer, then listen back.')+'</p>'+
 (p.due.length?btn('recall','Review a phrase','btn lime','book',0):btn('memoryDrill','Practise now','btn lime','mic'))+'</article>'+
 metrics([[p.streak,'Day streak'],[p.best,'Best streak'],[p.due.length,'Due today']])+
 group(panel10(p)+learnerCard(p)+programPanel(p)+learningRoute(p)+line('My speaking goal',j.aim||'Set a personal goal','target','editAim')+
 fold('journey','Your level journey',state.level+' · '+p.days+(p.days===1?' practice day':' practice days'),'<div class="journey">'+C.levels.map(l=>'<b class="'+(state.level===l?'here':'')+'">'+l+'</b>').join('')+'</div><small>Practice level · '+state.level+'</small><p>'+esc(C.aims[step])+'</p>'+
 '<div class="milestone">'+eyebrow(step===5?'Keep refining':'Towards '+C.levels[step+1])+'<p>'+esc(practiceTargets[Math.min(5,step+1)])+'</p>'+btn('stretch','Try a speaking challenge','link','mic')+'</div>'+
 '<details><summary>Level changes</summary><p>'+ (history.reverse().join('<br>')||'Choose a level to start your timeline.')+'</p><small>Practice settings, including levels found in older sessions. These are not certified results.</small></details>'+btn('chooseLevel','Set practice level','link'),'flag')+
 fold('milestones','Milestones',milestone?'Next goal · '+milestone+' active days':'One year of practice days reached',
  dataLine('Practice days',p.days)+dataLine('Phrases at 7/7',p.deck.filter(w=>w.stage===7).length),'chart'))+
 section('Review')+
 group(line('Vocabulary bank',p.deck.length+' saved · '+p.due.length+' due','book','bank22')+feedbackButton()+masteryCard()+soundCard()+fold('patterns','Learning patterns',p.recurring.length?'Review recurring corrections':'Corrections and strengths',eyebrow('Recurring corrections')+learningPatterns(p)+
 (p.last?.strength?'<p><b>Strength</b> · '+esc(p.last.strength)+'</p>':'')+
 (p.sound?'<p><b>Voice note</b> · '+esc(p.sound.observation)+'</p>':'')+
 (p.voices.length>1?'<details><summary>Earlier pronunciation notes</summary>'+p.voices.slice(1).map(r=>'<p><b>'+fmt(r.time)+'</b> · '+esc(r.note.observation)+'</p>').join('')+'</details>':''),'chart')+
 fold('phrases','Phrase reviews',p.deck.length+' saved · '+p.due.length+' due',(deck?btn('recallTest','Test recall','link','book')+'<small>Recognised means saved. Recalled means you rated a recall successful. Applied means a later transcript contains the phrase. Active means a match in two different unaided speaking tasks on different days. Retained requires a gap of at least three weeks. Mastered requires five recalls and three different contexts over at least a month. Matches cannot verify meaning. Two more checks after 60 and 90 days extend the review cycle to 7/7. Your next review depends on how it went.</small>'+list(deck)+(p.deck.length>phraseCount?btn('morePhrases','Show more phrases','link'):''):box('Useful phrases from saved coaching reports will appear here.')),'book'))+
 section('Privacy')+group(sharingOptions()+
 fold('memorySummary','What your tutor remembers','Preview your learning summary','<p class="transcript">'+esc(p.brief)+'</p><small>Stored on this phone. Your history stays with Cadence when you change models.</small>','book')+
 fold('fresh','Reset tutor memory','Start a fresh learning profile',btn('clearMemory','Start a fresh learning profile','link negative'),'refresh'));
}
function recall(i){
 const w=profile().deck[i];if(!w)return;
 const cue=w.phrase.replace(/[a-z]+/gi,word=>word[0]+'·'.repeat(word.length-1));
 sheet('Recall in context','<div class="quote">'+esc(cue)+'</div><p>Complete the phrase. '+esc(contextCue(w))+' Then check your wording.</p>'+
 '<details><summary>Reveal the phrase</summary><div class="quote">'+esc(w.phrase)+'</div>'+(w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+(w.example?'<p>'+esc(w.example)+'</p>':'')+(w.usage?'<small>'+esc(w.usage)+'</small>':'')+btn('hearPhrase','Listen','link','sound',i)+btn('practiceBank22','Use in a sentence','link','mic',i)+'</details>',
 w.due<=C.dayNo(Date.now())?btn('good','I used it independently','btn','tick',i)+btn('again','Review tomorrow','btn alt','refresh',i):btn('dismiss','Done','btn'));
}
function gradePhrase(i,grade){
 const w=profile().deck[i],day=C.dayNo(Date.now());
 if(!w||w.due>day)return;
 const old=state.journal.reviews,stage=grade==='good'?Math.min(7,w.stage+1):0;
 state.journal.reviews=old.filter(e=>e.key!==w.key).concat({key:w.key,day,stage,lapses:Math.min(999,w.lapses+Number(!stage&&w.stage>0))});
 if(!persist()){state.journal.reviews=old;return}
 hide();render(false);toast(spacing[stage]===1?'Review tomorrow.':'Next review in '+spacing[stage]+' days.');
}
function periodSummary(log){
 const reports=log.filter(r=>r.ai?.usable);
 const focus=C.suggest({log});
 const rated=reports.slice(0,6).some(r=>Object.values(r.ai.levels).some(level=>C.levels.includes(level)));
 const seconds=rows=>rows.reduce((n,r)=>n+(r.mode==='live'?r.seconds:r.voice),0);
 const today=C.dayNo(Date.now());
 const prev=filter?state.log.filter(r=>{if(isFeedback(r))return false;const d=today-C.dayNo(r.time);return d>=filter&&d<2*filter}):[];
 const delta=Math.round((seconds(log)-seconds(prev))/60);
 const comparison=[];
 if(prev.length&&reports.length){
  for(const [skill,name] of Object.entries(C.skills)){
   const median=rows=>{
    const levels=rows.filter(r=>r.ai?.usable&&r.ai.confidence!=='low').map(r=>C.levels.indexOf(r.ai.levels[skill])).filter(i=>i>=0).sort((a,b)=>a-b);
    return levels.length>=2?levels[Math.floor((levels.length-1)/2)]:null;
   };
   const a=median(prev),b=median(reports);
   if(a!==null&&b!==null&&a!==b)comparison.push(dataLine(name,C.levels[a]+' → '+C.levels[b]));
  }
 }
 const trend=prev.length?dataLine('vs previous '+filter+' days',(delta>0?'+':'')+delta+' min'):'';
 return !log.length&&!prev.length?'':box(eyebrow(filter===7?'Weekly review':filter===30?'Monthly review':'Learning review')+
 (reports.length?'<h2>'+esc(rated?C.skills[focus.weak]:'Practice focus')+'</h2><p>'+esc(focus.tip)+'</p>':'<p>Save a coaching report for personalised feedback.</p>')+
 trend+(comparison.length?comparison.join('')+'<small>Typical estimates from at least two eligible reports per period. Tasks and models can affect ratings.</small>':'')+dataLine('Coaching reports',reports.length)+dataLine('Suggested phrases',new Set(reports.flatMap(r=>r.ai.phrases)).size)+repetitionCard22(log));
}
