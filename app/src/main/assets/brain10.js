'use strict';
// Profiles are derived from retained, unflagged evidence. Deleting the source
// session or resetting tutor memory also removes its influence on the next plan.
const intervals10=[1,3,7,14,30,60,90];
const techniques10={
 contrast:'Compare two meanings',story:'Tell a short story',explain:'Explain the rule'
};
const skills10={
 past:['Past simple',5,'Describe something that went wrong yesterday.',/past (simple|tense)|simple past/,
 'Use a past form for a finished event.',[
 ['Yesterday I ___ my keys.','lost','lose'],['Last year she ___ to Dublin.','moved','moves'],['We ___ the results last Friday.','got','get'],['I ___ the payment yesterday.','sent','send'],['Two days ago we ___ the director.','met','meet'],['Last night the battery ___ flat.','went','goes'],['I ___ him a week ago.','called','call'],['They ___ in 2012.','arrived','arrive']]],
 agreement:['Subject–verb agreement',2,'Describe what one neighbour usually does on weekends.',/subject.?verb|agreement|third person/,
 'A singular third-person subject usually takes a verb ending in s in the present simple.',[
 ['My cousin ___ here every weekend.','works','work'],['The bus ___ at six every day.','leaves','leave'],['Each student ___ a locker.','has','have'],['The price of tickets ___ every spring.','rises','rise'],['One of the windows ___ a new lock.','needs','need'],['This shop ___ at noon.','closes','close'],['Our guide ___ two languages.','speaks','speak'],['Every bottle ___ a label.','carries','carry']]],
 articles:['Articles',72,'Introduce an unfamiliar object and explain why it matters.',/article|a an the/,
 'Use an before a vowel sound and a before a consonant sound.',[
 ['It took ___ hour.','an','a'],['She works at ___ university.','a','an'],['We need ___ umbrella.','an','a'],['That was ___ honest answer.','an','a'],['He sent ___ useful link.','a','an'],['We rented ___ old boat.','an','a'],['They opened ___ European office.','a','an'],['It was ___ unusual request.','an','a']]],
 perfect:['Present perfect',7,'Explain what has changed since you joined a club.',/present perfect|since and for/,
 'Connect a past event to the present with have or has and the past participle.',[
 ['I have never ___ snow.','seen','saw'],['Our guests have just ___.','arrived','arrive'],['She has already ___ home.','gone','went'],['We have ___ this twice.','done','did'],['Have you ever ___ abroad?','flown','flew'],['Nobody has ___ a seat yet.','taken','took'],['They have ___ a new bridge.','built','build'],['The price has ___ again.','risen','rose']]],
 duration:['For and since',12,'Tell a new friend how long you have lived or worked somewhere.',/for (vs|or|and) since|since vs for|duration/,
 'Use since for a starting point and for with a duration.',[
 ['I have lived here ___ May.','since','for'],['We have waited ___ three hours.','for','since'],['It has been raining ___ midnight.','since','for'],['They have known us ___ years.','for','since'],['She has been away ___ Monday.','since','for'],['He has been ill ___ a fortnight.','for','since'],['It has been closed ___ 2018.','since','for'],['I have been busy ___ a week.','for','since']]],
 hypothetical:['Conditionals',39,'Imagine you could change one rule in your town. Explain the consequences.',/conditional|hypothe|unreal/,
 'For an imagined present or future, pair if plus past simple with would plus the base verb.',[
 ['If I ___ more time, I would travel.','had','would have'],['If it snowed, we ___ stay home.','would','will'],['If she ___ nearby, I would visit.','lived','would live'],['What would you do if you ___ the prize?','won','would win'],['If we knew, we ___ tell you.','would','will'],['If he ___ less, he would sleep better.','worked','would work'],['If they offered, I ___ accept.','would','will'],['If I ___ her number, I would call.','knew','would know']]],
 passive:['Passive voice',42,'Describe how the parcels in a small shop are processed.',/passive/,
 'Use a form of be and the past participle to focus on the receiver of the action.',[
 ['The door was ___ at six.','locked','lock'],['The forms were ___ online.','sent','send'],['All meals are ___ on site.','prepared','prepare'],['Our car was ___ yesterday.','stolen','stole'],['The book was ___ in 1990.','written','wrote'],['Cards are ___ here.','accepted','accept'],['The winner will be ___ soon.','chosen','chose'],['The goods were ___ by rail.','taken','took']]],
 gerund:['Verb patterns',56,'Discuss a hobby you enjoy and something you avoid doing.',/gerund|infinitive|verb pattern/,
 'The first verb determines whether an ing form or a to-infinitive comes next.',[
 ['We enjoy ___ together.','cooking','to cook'],['I hope ___ soon.','to return','returning'],['She avoids ___ at night.','driving','to drive'],['He decided ___ early.','to leave','leaving'],['I miss ___ by the sea.','living','to live'],['We agreed ___ outside.','to meet','meeting'],['They finished ___ the wall.','painting','to paint'],['He offered ___ us.','to help','helping']]],
 modals:['Modal verbs',26,'Explain two rules at work or school and one piece of advice for newcomers.',/modal|obligation|must|should|have to|could have/,
 'Follow modal verbs like must, should, can and might with the base verb without to.',[
 ['You must ___ your badge at the gate.','show','to show'],['She should ___ earlier tomorrow.','leave','leaving'],['We might ___ a different route.','take','to take'],['He can ___ three languages.','speak','speaks'],['They could ___ the train if they hurry.','catch','caught'],['You ought ___ him today.','to call','call'],['We don’t have ___ on Sunday.','to work','working'],['She must have ___ her phone at home.','left','leave']]],
 prepositions:['Prepositions of time & place',121,'Describe when and where you usually meet friends or colleagues.',/preposition.*(time|place|location)|time preposition|place preposition/,
 'Use at for exact times and points, on for days and surfaces, and in for months, years and enclosed spaces.',[
 ['The train leaves ___ 7:30.','at','on'],['We have a team meeting ___ Monday.','on','in'],['She was born ___ October.','in','on'],['He waited for us ___ the bus stop.','at','in'],['I left the keys ___ the kitchen table.','on','at'],['They moved to this city ___ 2021.','in','at'],['Are you free ___ the weekend?','at','in'],['The office is ___ the third floor.','on','in']]],
 phrasal:['Phrasal verbs',137,'Describe a plan that changed unexpectedly and how you handled it.',/phrasal verb/,
 'Phrasal verbs pair a verb with a particle whose combined meaning often differs from the single verb.',[
 ['We had to ___ the meeting until Friday.','put off','put out'],['Could you ___ the address online?','look up','look after'],['She ___ the job offer politely.','turned down','turned off'],['We have ___ milk again.','run out of','run into'],['Please ___ the form before noon.','fill in','fill up'],['He ___ a practical solution quickly.','came up with','came across'],['Don’t ___ — you are almost finished.','give up','give away'],['The flight will ___ in twenty minutes.','take off','take out']]],
 relatives:['Relative clauses',92,'Describe a person and a place that made a lasting impression on you.',/relative clause|relative pronoun|who which whose/,
 'Use who for people, which for things, whose for possession and where for places.',[
 ['The engineer ___ fixed the server left early.','who','which'],['This is the book ___ helped me most.','which','who'],['I met a colleague ___ sister lives in Pune.','whose','who'],['That is the café ___ we first met.','where','which'],['The report ___ you sent was very clear.','that','who'],['She thanked the doctor ___ treated her.','who','which'],['We visited the town ___ my father grew up.','where','what'],['He owns a bike ___ brakes need repair.','whose','which']]]
};
const has10=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const skillTags10={
 past:'past tense',
 agreement:'subject-verb agreement',
 articles:'articles',
 perfect:'present perfect',
 duration:'for and since',
 hypothetical:'conditionals',
 passive:'passive voice',
 gerund:'verb patterns',
 modals:'modal verbs',
 prepositions:'prepositions of time',
 phrasal:'phrasal verbs',
 relatives:'relative clauses'
};
function skill10(tag){
 if(typeof C!=='undefined'&&typeof C.skillKey==='function'){
  const k=C.skillKey(tag);
  if(k&&has10(skills10,k))return k;
 }
 const key=C.skillTag(tag);
 return Object.keys(skills10).find(k=>skills10[k][3].test(key));
}
function cleanBrain10(v){
 const notes=Array.isArray(v?.notes)?v.notes.filter(n=>typeof n==='string'&&n.trim()&&n.length<=160).slice(0,24):[];
 const results=Array.isArray(v?.results)?v.results.filter(r=>has10(skills10,r?.key)&&Number.isInteger(r.index)&&skills10[r.key][5][r.index]&&
  typeof r.answer==='string'&&r.answer.length<=60&&has10(techniques10,r.method)&&r.time>0&&Number.isFinite(r.time)&&r.time<=Date.now()+86400000)
  .map(({key,index,answer,method,time,practised})=>({key,index,answer,method,time,practised:practised===true})).sort((a,b)=>a.time-b.time).slice(-4000):[];
 const seen=Array.isArray(v?.seen)?[...new Set(v.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<48))]:[];
 return {notes,results,seen};
}
function concepts10(s){
 const aliases=[['work','job','career','office','company','interview','salary','colleague','meeting','manager','client','presentation'],['trip','travel','hotel','airport','train','tour','flight','holiday'],['learn','education','class','exam','study','college','school','university'],['shop','buy','store','order','return','price','money'],['friend','family','parent','relative','sister','brother'],['speak','speech','conversation','talk','voice','pronunciation']];
 const tokens=phraseText(s).split(' ').filter(t=>t.length>2&&!/^(and|the|for|with|you|your|this|that|from|about|are|have|can|how|english|want|would)$/.test(t));
 const tags=new Set(tokens);
 for(const group of aliases)if(tokens.some(t=>group.some(w=>t===w||t===w+'s'||t===w+'ing')))tags.add(group[0]);
 return tags;
}
function recallNotes10(p,query=''){
 const keys=concepts10([query,state.goal,state.journal.aim,state.journal.learning31?.interests,p.focus,p.log[0]?.prompt].join(' '));
 return (state.journal.brain?.notes||[]).map(text=>({text,score:[...concepts10(text)].filter(t=>keys.has(t)).length}))
  .filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,2).map(x=>x.text);
}
function method10(stats,previous){
 const names=Object.keys(stats);
 const ranked=names.sort((a,b)=>{
  const utility=k=>stats[k].n?(stats[k].right+1)/(stats[k].n+2):1;
  return utility(b)-utility(a)||stats[a].n-stats[b].n;
 });
 return ranked.find(n=>n!==previous)||ranked[0];
}
function brain10Core(log=learningState().log,now=Date.now(),errorCtx=null){
 const today=C.dayNo(now),records=new Map(),stats=Object.fromEntries(Object.keys(techniques10).map(k=>[k,{n:0,right:0}]));
 const cleanLog=errorCtx?.alreadyFiltered?log:(typeof filteredLog==='function'?filteredLog(log):log);
 const fixesFor=r=>typeof activeCorrections==='function'?activeCorrections(r):(r.ai?.corrections||[]).filter(c=>c&&!C.optionalWording(c));
 const eligibleUseRows=[];
 const useModes=new Set(['live','conversation','topic','debate','check','placement','monthly']);
 for(const r of cleanLog){
  if(r.time>now)continue;
  if(!r.ai?.usable||r.flagged||r.edited||isFeedback(r))continue;
  const encountered=new Set();
  for(const c of fixesFor(r)){
   const key=skill10(c.tag);if(!key||encountered.has(key))continue;
   encountered.add(key);
   if(!records.has(key))records.set(key,{key,tag:C.skillTag(skillTags10[key]),c,r,count:0,uses:new Set(),contexts:new Set(),examples:new Set()});
   records.get(key).count++;
  }
  if(!r.usedHint&&!r.parent&&!r.memoryUsed&&!r.repair&&!r.focusKey&&useModes.has(r.mode)&&Array.isArray(r.ai.grammarUse)&&r.ai.grammarUse.length){
   eligibleUseRows.push({r,day:C.dayNo(r.time),prompt:phraseText(r.prompt)});
  }
 }
 for(const t of records.values()){
  t.stage=0;t.fails=0;t.last=0;t.lastFail=0;t.due=C.dayNo(t.r.time)+1;t.seen=new Set();
  const basePrompt=phraseText(t.r.prompt),baseBetter=phraseText(t.c.better),baseDay=C.dayNo(t.r.time);
  for(const row of eligibleUseRows){
   const r=row.r;
   if(r.time<=t.r.time)continue;
   const use=r.ai.grammarUse.find(x=>x.key===t.key);
   if(!use||basePrompt===row.prompt)continue;
   const quoteNorm=phraseText(use.quote);
   if(quoteNorm===baseBetter||t.contexts.has(row.prompt)||t.examples.has(quoteNorm))continue;
   if(row.day>baseDay){t.contexts.add(row.prompt);t.examples.add(quoteNorm);t.uses.add(row.day)}
  }
 }
 for(const result of state.journal.brain?.results||[]){
  const t=records.get(result.key);
  if(!t||result.time<=t.r.time||result.time>now)continue;
  const day=C.dayNo(result.time);
  if(day<t.due||t.seen.has(result.index))continue;
  const ok=result.answer.trim().toLowerCase()===skills10[t.key][5][result.index][1].toLowerCase();
  if(result.practised){const stat=stats[result.method];stat.n++;stat.right+=+ok;}
  t.seen.add(result.index);
  t.last=result.time;t.failed=!ok;if(!ok)t.lastFail=result.time;t.fails+=+!ok;t.method=result.method;
  t.stage=ok?Math.min(intervals10.length,t.stage+1):0;
  t.due=day+(intervals10[t.stage]||90);
  if(t.seen.size===skills10[t.key][5].length)t.seen.clear();
 }
 let rawErrors=errorCtx?.rawErrors,masteredAt=errorCtx?.masteredAt,failedRepairAt=errorCtx?.failedRepairAt;
 if(!rawErrors||!masteredAt||!failedRepairAt){
  rawErrors=C.errors({log:cleanLog});
  masteredAt=new Map();failedRepairAt=new Map();
  const seenTag=new Set();
  for(const r of cleanLog){
   if(r.time>now)continue;
   if(r.ai?.usable)for(const c of fixesFor(r))seenTag.add(C.skillTag(c.tag||c.better));
   if(r.repair){
    const tag=C.skillTag(r.repair);
    if(seenTag.has(tag))continue;
    if(r.voice>=5&&r.grade&&!r.usedHint&&!r.parent&&!r.edited&&!r.incomplete){
     if(r.grade==='good'){if(!masteredAt.has(tag)||r.time>masteredAt.get(tag))masteredAt.set(tag,r.time);}
     else if(r.grade==='again'){if(!failedRepairAt.has(tag)||r.time>failedRepairAt.get(tag))failedRepairAt.set(tag,r.time);}
    }
   }
  }
 }
 const errMap=new Map(rawErrors.map(e=>[e.tag,e]));
 const all=[...records.values()].sort((a,b)=>a.due-b.due||b.count-a.count);
 for(const t of all){
  t.next=method10(stats,t.failed?t.method:'');
  const err=errMap.get(t.tag);
  const mAt=masteredAt.get(t.tag)||0,fAt=failedRepairAt.get(t.tag)||0;
  const errMastered=!!err?.mastered&&mAt>=t.r.time;
  const reopenedByFail=errMastered&&(t.lastFail||0)>mAt;
  const failedAfterBrain=fAt>(t.last||0)&&fAt>=t.r.time;
  t.masteredByError=errMastered&&!reopenedByFail;
  t.reopened=reopenedByFail||failedAfterBrain;
  t.solid=t.masteredByError||(!failedAfterBrain&&t.stage>=5&&t.uses.size>=2);
 }
 return {all,stats,today,due:all.filter(t=>!t.solid&&t.due<=today)};
}
function brain10(log=learningState().log,now=Date.now()){
 const cacheable=typeof getBrainCache10==='function'&&typeof setBrainCache10==='function';
 if(cacheable){
  const hit=getBrainCache10(log,now);
  if(hit)return hit;
 }
 const b=brain10Core(log,now);
 const snap=state.journal?.memorySnapshot;
 const oldest=log[log.length-1]?.time??Infinity;
 const useSnap=snap&&snap.since===state.journal.since&&snap.logCount>log.length&&(state.partialLog===true||(snap.oldestTime!=null&&snap.oldestTime<oldest));
 let out=b;
 if(useSnap&&Array.isArray(snap.brain)&&snap.brain.length){
  const byKey=new Map(b.all.map(t=>[t.key,t]));
  for(const s of snap.brain){
   if(!has10(skills10,s.key)||byKey.has(s.key))continue;
   const tag=C.skillTag(skillTags10[s.key]);
   const snapUses=new Set();
   for(let u=0;u<(s.usesCount||0);u++)snapUses.add('snap:'+u);
   const snapSeen=new Set(Array.isArray(s.seen)?s.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<8):[]);
   const rec={key:s.key,tag,c:{tag,said:s.said||'',better:s.better||''},r:{time:s.rTime||0,prompt:''},count:s.count||1,uses:snapUses,contexts:new Set(),examples:new Set(),stage:s.stage||0,fails:s.fails||0,last:s.last||0,lastFail:s.lastFail||0,due:s.due??b.today,seen:snapSeen,solid:!!s.solid,failed:!!(s.lastFail&&s.lastFail>=(s.last||0)),next:method10(b.stats,''),fromSnapshot:true};
   byKey.set(s.key,rec);
  }
  const all=[...byKey.values()].sort((a,b2)=>a.due-b2.due||b2.count-a.count);
  out={all,stats:b.stats,today:b.today,due:all.filter(t=>!t.solid&&t.due<=b.today)};
 }
 if(cacheable)setBrainCache10(log,now,out);
 return out;
}
function daily10(plan,p){
 const b=brain10(p.log);
 const t=b.all.find(t=>t.last&&C.dayNo(t.last)===b.today)||b.all.find(t=>t.due===b.today+1&&!t.solid);
 if(!t)return plan;
 const [name,unit,scene,,rule]=skills10[t.key];
 if(!plan[1].done&&!plan[1].override?.focusKey&&(!plan[1].error||skill10(plan[1].error.tag)===t.key)){
  const exercise={contrast:'Compare your first version with the correction. Change the person or the time.',story:'Use the pattern in a three-sentence story with a surprise ending.',explain:'Teach the pattern to a friend and invent a different example.'}[t.next];
  plan[1]={slot:1,mode:'review',seconds:plan[1].seconds,title:name,done:false,reason:techniques10[t.next]+' · delayed practice',override:{heading:name,unit,repair:t.c.tag,text:t.c.better,prompt:exercise+' '+rule,method10:t.next,hint:[]}};
 }
 if(plan[3].mode==='conversation'&&!plan[3].done&&plan[3].scene&&!plan[3].role&&!plan[3].override){
  plan[3]={...plan[3],title:name+' in conversation',scene:scene+' '+['A friend asks for details.','Someone disagrees with one detail.','A visitor needs your help.'][b.today%3],reason:'Use a recent pattern in a new situation.'};
 }
 return plan;
}
let recall10=null;
function showRecall10(key){
 const t=brain10().due.find(t=>t.key===key);
 if(!t)return;
 const bank=skills10[key][5],pool=bank.map((_,i)=>i).filter(i=>!t.seen.has(i));
 const index=pool[Math.floor(Math.random()*pool.length)];
 const practice=learningState().log.find(r=>r.time>(t.last||t.r.time)&&C.dayNo(r.time)<C.dayNo(Date.now())&&r.repair&&skill10(r.repair)===key&&r.voice>=5&&has10(techniques10,r.method10));
 recall10={key,index,method:practice?.method10||t.next,practised:!!practice};
 sheet('Delayed review',eyebrow('One missing word or phrase')+'<h2>'+esc(bank[index][0])+'</h2><p>Say the whole sentence aloud. Then choose the missing part.</p><div class="tools">'+[bank[index][1],bank[index][2]].sort().map(s=>btn('pickRecall32',esc(s),'btn alt','',s)).join('')+'</div><input type="hidden" id="blank10">',
  btn('dismiss','Later','link'));
}
function grade10(){
 const a=recall10,answer=$('blank10')?.value?.trim();if(!a||!answer)return toast('Enter an answer first.');
 const t=brain10().due.find(t=>t.key===a.key);if(!t)return;
 const [name,unit,scene,,rule,bank]=skills10[a.key],q=bank[a.index],ok=answer.toLowerCase()===q[1].toLowerCase();
 const old=state.journal.brain.results;
 state.journal.brain.results=old.concat({...a,time:Date.now(),answer:ok?q[1]:''}).slice(-4000);
 if(!persist()){state.journal.brain.results=old;return}
 recall10=null;
 const next=brain10().all.find(x=>x.key===a.key);
 hide();render(false);
 if(ok)feel('correct');
 sheet(ok?'Correct':'Try this pattern',eyebrow(name)+'<h2>'+esc(q[0].replace('___',q[1]))+'</h2><p>'+esc(rule)+'</p>'+dataLine('Next check','In '+(next.due-C.dayNo(Date.now()))+' days')+
  '<small>Short answer practice is tracked separately from use in conversation.</small>',
  btn('apply10','Use it in conversation','btn','chat',a.key)+btn('unitExercises','Murphy · Unit '+unit,'btn alt','book',unit)+btn('dismiss','Done','link'));
}

function panel10(p){
 const b=brain10(p.log),notes=state.journal.brain.notes;
 const cards=b.all.map(t=>{
  const [label,unit]=skills10[t.key];
  return '<div class="target10">'+eyebrow(t.solid?'Retained in practice':t.due<=b.today?'Due today':'Due in '+(t.due-b.today)+'d')+
   '<h2>'+label+'</h2><p>'+esc(t.c.said)+' → '+esc(t.c.better)+'</p>'+
   dataLine('Delayed checks in a row',t.stage+' / 7')+dataLine('Use in new contexts',t.uses.size+' days')+
   dataLine('Suggested approach',techniques10[t.next])+
   (t.due<=b.today?btn('recall10','Check recall','btn','tick',t.key):'')+
   '<div class="tools">'+btn('learn10','Practise','soft','mic',t.key)+btn('unitExercises','Unit '+unit,'soft','book',unit)+'</div></div>';
 }).join('');
 return fold('strategy10','Learning strategy',b.all.length?b.due.length+' due · '+b.all.filter(t=>t.solid).length+' retained':'How your tutor adapts',
 '<p>Corrections from your speech start short checks after 1, 3, 7, 14, 30, 60 and 90 days. Another mistake restarts the sequence.</p>'+
 '<small>Twelve grammar patterns have spoken prompts and choice checks. Retention needs five successful checks plus coach evidence from two other days in new contexts. Other topics stay in your notebook. AI can misinterpret speech.</small>'+
 cards+section('After practice')+Object.entries(b.stats).map(([k,v])=>dataLine(techniques10[k],v.n?v.right+' / '+v.n+' later correct':'No checks yet')).join('')+
 '<small>Cadence tries unused methods, then favours better delayed results. It changes method after a miss. These patterns are tentative.</small>','target')+
 fold('memory10','Memory notes',notes.length+' saved · local only',
 '<p>Add interests or learning preferences. Cadence matches related topics on this phone. Notes stay out of AI requests and are included in backups.</p>'+
 notes.map((n,i)=>line(n,'Edit or remove','book','editNote10',i)).join('')+
 (notes.length<24?btn('editNote10','Add a note','btn alt','book','new'):'')+
 '<small>To remove a correction from planning, flag its session or delete it from History.</small>','book');
}
function relevant10(p,query=''){
 const notes=recallNotes10(p,query);
 return notes.length?fold('reminder10','From your notes','Private reminders for this topic',notes.map(n=>'<p>'+esc(n)+'</p>').join(''),'book'):'';
}
function learn10(key){
 const t=brain10().all.find(t=>t.key===key);if(!t)return;
 const [name,unit,scene,,rule]=skills10[key];
 begin('review',{seconds:120,override:{heading:name,unit,repair:t.c.tag,text:t.c.better,method10:t.next,hint:[],
  prompt:techniques10[t.next]+'. '+rule+' '+scene}});
}
function summary10(p){
 const days=filter||0,today=C.dayNo(Date.now());
 function sample(offset){
  const within=r=>r.time>state.journal.since&&r.time<=Date.now()&&(!days||today-C.dayNo(r.time)>=offset&&today-C.dayNo(r.time)<offset+days);
  const rows=p.log.filter(r=>within(r)&&!isFeedback(r));
  const speech=rows.reduce((n,r)=>n+(r.mode==='live'?r.flow?.active||0:r.voice||0),0);
  const delays=rows.map(r=>r.flow?.delay).filter(Number.isFinite).sort((a,b)=>a-b);
  const papers=state.papers.filter(r=>within(r)&&!r.repeat&&r.answers);
  const mark=rows=>rows.length?rows.reduce((n,r)=>n+paperMark(r),0)+' / '+(4*rows.length):'—';
  const seen=new Set(),again=new Set();
  for(const r of rows){
   const fixes=typeof activeCorrections==='function'?activeCorrections(r):(r.ai?.corrections||[]).filter(c=>c&&!C.optionalWording(c));
   for(const k of new Set(fixes.map(x=>C.skillTag(x.tag)))){
    if(seen.has(k))again.add(k);seen.add(k);
   }
  }
  const phrases=new Set(rows.filter(r=>!r.edited&&!r.usedHint&&!r.parent&&!r.memoryUsed&&!r.repair&&!r.focusKey&&['live','topic','conversation','debate','check','placement','monthly'].includes(r.mode)).flatMap(r=>r.spoken||[]));
  const checks=state.journal.brain.results.filter(within);
  const tests=state.studio.exams.filter(t=>within(t)&&!t.repeat);
  return [speech?short(speech):'—',phrases.size,again.size,checks.length?checks.filter(r=>r.answer===skills10[r.key][5][r.index][1]).length+' / '+checks.length:'—',
   delays.length?(delays[Math.floor(delays.length/2)]/1000).toFixed(1)+' s':'—',mark(papers.filter(r=>r.version===41)),mark(papers),tests.length?tests.reduce((n,t)=>n+packResult10(benchmarkPack10(),t).hits,0)+' / '+4*tests.length:'—'];
 }
 const now=sample(0),before=days?sample(days):[];
 const b=brain10(p.log);
 return fold('month10','Learning report',days?'Previous '+days+' days → last '+days+' days':'Since the last memory reset',
 ['Speech estimate','Phrases used unaided','Recurring patterns','Delayed answers','Median reply delay','New listening papers','New objective papers','New benchmarks']
 .map((title,i)=>dataLine(title,(days?before[i]+' → ':'')+now[i])).join('')+
 dataLine('Currently retained',b.all.filter(t=>t.solid).length+' / '+b.all.length)+
 '<small>Speech uses detected activity and excludes old Live calls without measurements. Phrase matches do not prove accuracy. Counts exclude flagged sessions. Paper totals use the first attempt only.</small>'+
 providerEvidence10(p.log),'chart');
}
function providerEvidence10(log){
 const groups=new Map();
 for(const r of log){
  if(!(r.check||r.mode==='check')||!r.ai?.usable||r.memoryUsed||r.edited||r.usedHint||r.parent)continue;
  const key=r.reportedModel||r.reportModel||r.provider||'Earlier coach',g=groups.get(key)||[0,0];
  g[1]++;if(['accuracy','range','interaction','coherence'].every(k=>r.ai.proof?.[k]&&r.ai.levels?.[k]))g[0]++;
  groups.set(key,g);
 }
 return groups.size?section('Evidence by coach')+[...groups].slice(0,5).map(([k,v])=>dataLine(k,v[0]+' / '+v[1])).join('')+
 '<small>All-time checks with supporting quotes for all four text skills. Use objective papers to compare progress when changing models. This does not measure model accuracy.</small>':'';
}
function brainAction10(a,v){
 if(a==='editNote10'){
  const n=state.journal.brain.notes[v]||'';
  sheet('Private reminder','<label>Interest or preference<textarea id="private10" rows="3" maxlength="160">'+esc(n)+'</textarea></label><small>Avoid sensitive details. This note is included in your backups.</small>',
   btn('note10','Save note','btn','tick',v)+(n?btn('dropNote10','Delete note','link negative','',v):''));
 }else if(a==='note10'||a==='dropNote10'){
  const b=state.journal.brain,old=b.notes;let next=old.slice();
  const text=$('private10').value.trim().slice(0,160);
  if(a==='dropNote10')next.splice(+v,1);
  else if(!text)return true;
  else if(v==='new'&&next.length<24)next.push(text);
  else if(Number.isInteger(+v)&&next[+v])next[+v]=text;
  b.notes=next;
  if(!persist()){b.notes=old;return true}
  hide();render(false);
 }else if(a==='recall10')showRecall10(v);
 else if(a==='pickRecall32'&&recall10&&$('blank10')){$('blank10').value=v;grade10()}
 else if(a==='grade10')grade10();
 else if(a==='learn10')learn10(v);
 else if(a==='apply10'&&has10(skills10,v))startConversation({scene:skills10[v][2],seconds:180});
 else return false;
 return true;
}
