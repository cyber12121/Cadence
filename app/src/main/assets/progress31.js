'use strict';
const Progress31=(()=>{
 const exerciseNames={
  match:'Minimal-pair listening',odd:'Odd sound out',gap:'Gap fill',change:'Sentence transformation',
  stress:'Stress practice',listen:'Listening comprehension',dictation:'Dictation',picture:'Picture description',
  rapid:'Rapid answers',story:'Story chain',life:'Real-life role-play',debate:'Debate',link:'Connected speech',
  sound:'Sound practice',dictionary:'Dictionary review'
 };
 const wordStages=['Recognised','Recalled','Applied','Active','Retained','Mastered','Relearning'];
 const shadowCounts=new WeakMap();
 const formatDay=(day,options={day:'numeric',month:'short'})=>
  new Date(day*86400000).toLocaleDateString('en-GB',{...options,timeZone:'UTC'});
 const countLabel=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
 const keyOf=e=>e.kind+':'+e.key;
 const events=now=>(state.journal?.learning31?.events||[]).filter(e=>
  Number.isFinite(e.time)&&e.time>=(state.journal.since||0)&&e.time<=now);
 const cleanSessions=(rows,now)=>rows.filter(r=>r.time<=now&&r.time>0&&!r.flagged&&!isFeedback(r)&&!typed28(r))
  .sort((a,b)=>b.time-a.time);
 const dayCounts=(rows,extra=[])=>{
  const counts=new Map();
  for(const row of [...rows,...extra]){
   const day=C.dayNo(row.time);
   counts.set(day,(counts.get(day)||0)+1);
  }
  return counts;
 };
 const safeSec=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?Math.min(86400,v):0;
 const liveSeconds=r=>r.mode==='live'?safeSec(r.seconds):0;
 const speechSeconds=r=>r.mode==='live'?0:safeSec(r.voice);
 const seconds=r=>liveSeconds(r)+speechSeconds(r);
 const details=(title,body,description='',open=false)=>'<details class="progress31Fold"'+(open?' open':'')+'><summary><b>'+title+'</b>'+
  (description?'<small>'+description+'</small>':'')+'</summary><div class="progress31Body">'+body+'</div></details>';
 const subheading=title=>'<h3>'+title+'</h3>';

 function rating(r,key){
  const a=r.ai;
  if(!a?.usable||a.shadow||a.tooShortForLevel||a.grammarOnly&&key!=='accuracy')return null;
  if((key==='clarity'||key==='fluency')&&(r.textReview20||r.mode==='live'&&!r.audioReview23))return null;
  return C.levels.includes(a.levels?.[key])?a.levels[key]:null;
 }
 function skillSamples(rows){
  const keys=Object.keys(C.skills);
  const rated=rows.filter(r=>!r.incomplete&&!r.edited).map(r=>({source:r,time:r.time,levels:keys.map(k=>rating(r,k))}))
   .filter(r=>r.levels.some(Boolean));
  const full=rated.filter(r=>r.levels.every(Boolean));
  const current=full[0]||rated[0];
  const previous=current&&rated.find(r=>r.time<current.time&&C.comparable(current.source,r.source)&&
   r.levels.every((level,i)=>!!level===!!current.levels[i]));

  return {keys,current,previous};
 }
 function radar(rows){
  const {keys,current,previous}=skillSamples(rows);
  const point=(i,r)=>[104+Math.sin(i*Math.PI/3)*r,104-Math.cos(i*Math.PI/3)*r].map(Math.round);
  const polygon=radii=>'<polygon points="'+radii.map((r,i)=>point(i,r).join(',')).join(' ')+'"/>';
  const layer=(sample,style)=>{
   if(!sample)return '';
   const radii=sample.levels.map(level=>(C.levels.indexOf(level)+1)*13);
   return '<g class="'+style+'">'+(radii.every(Boolean)?polygon(radii):'')+radii.map((radius,i)=>{
    if(!radius)return '';
    const [x,y]=point(i,radius);
    return style==='earlier'?'<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8"/>':
     '<circle cx="'+x+'" cy="'+y+'" r="4"/>';
   }).join('')+'</g>';
  };
  const chart='<svg class="studioRadar" viewBox="0 0 208 208" aria-hidden="true">'+
   C.levels.map((_,i)=>polygon(keys.map(()=>13*(i+1)))).join('')+
   keys.map((_,i)=>'<path d="M104 104L'+point(i,78).join(' ')+'"/>').join('')+
   layer(previous,'earlier')+layer(current,'recent')+
   keys.map((_,i)=>{
    const [x,y]=point(i,95);
    return '<text x="'+x+'" y="'+(y+5)+'">'+(i+1)+'</text>';
   }).join('')+'</svg>';
  const date=r=>new Date(r.time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const improved=previous?keys.filter((_,i)=>current.levels[i]&&previous.levels[i]&&
   C.levels.indexOf(current.levels[i])>C.levels.indexOf(previous.levels[i])):[];
  const targets=previous?keys.filter((key,i)=>key!=='clarity'&&current.levels[i]&&
   C.levels.indexOf(current.levels[i])<=C.levels.indexOf(previous.levels[i])):[];
  targets.sort((a,b)=>C.levels.indexOf(current.levels[keys.indexOf(a)])-C.levels.indexOf(current.levels[keys.indexOf(b)]));
  const next=targets.length?'Next practice · '+C.skills[targets[0]]+'. '+C.advice[targets[0]]:
   previous?'Try the same task type on a fresh topic without hints.':'Complete two unassisted samples at the same level and in the same mode to compare ratings.';
  const label=current?(current.levels.every(Boolean)?'Latest complete sample':'Latest partial sample')+' · '+date(current):
   'Complete a speaking assessment to see your estimates.';
  const data='<table class="progress31RadarData"><thead><tr><th scope="col">Skill</th><th scope="col">Latest</th>'+
   (previous?'<th scope="col">Earlier</th>':'')+'</tr></thead><tbody>'+
   keys.map((key,i)=>'<tr><th scope="row">'+(i+1)+'. '+C.skills[key]+'</th><td>'+(current?.levels[i]||'—')+'</td>'+
    (previous?'<td>'+(previous.levels[i]||'—')+'</td>':'')+'</tr>').join('')+'</tbody></table>';
  return details('Six skills','<p>'+esc(next)+'</p>'+
   (improved.length?'<small>'+label+'</small>':'')+(previous?'<small>Earlier '+(previous.levels.every(Boolean)?'complete':'partial')+' sample · '+date(previous)+'</small>':'')+
   '<div class="progress31Radar">'+chart+data+'</div>'+
   '<small>Practice estimates · A1 at the inner ring, C2 at the edge. A dash means unassessed.</small>'+
   (previous?'<small>Circles mark the latest sample. Squares and a dashed outline mark the earlier sample.</small>':''),improved.length?countLabel(improved.length,'skill')+' rated higher than the earlier sample':label);
 }

 function acoustic(r){
  return r.mode==='shadow'&&target21(r.phone21)&&!r.match21?.issue&&Number.isInteger(r.match21?.score)&&
   r.match21.score>=0&&r.match21.score<=100;
 }
 function achievements(rows,activity=[]){
  const ids=new Set(rows.map(r=>r.id));
  const voice=rows.filter(r=>seconds(r)>0);
  const quiz=activity.filter(e=>e.kind==='repairquiz');
  const badges=[
   ['Correction practice',quiz.filter(e=>e.correct).length>=5,'Choose five correct answers','tick'],
   ['First voice',voice.length>=1,'Record a speaking take','mic'],
   ['Sound explorer',new Set(rows.filter(acoustic).map(r=>r.phone21)).size>=3,'Match three distinct sound targets','sound'],
   ['Second take',voice.some(r=>r.parent&&ids.has(r.parent)),'Retry a recorded session','refresh'],
   ['Steady rhythm',new Set(voice.map(r=>C.dayNo(r.time))).size>=5,'Speak on five different days','clock']
  ];
  return details('Your badges','<div class="studioBadges">'+badges.map(([title,earned,goal,icon])=>
   '<div class="'+(earned?'earned':'')+'">'+ic(icon)+'<b>'+title+'</b><small>'+(earned?'Earned':'Locked')+
   ' · '+goal+'</small></div>').join('')+'</div>',badges.filter(b=>b[1]).length+' of '+badges.length+' earned · All time');
 }
 function period(rows,practice,today,days,open=false){
  const range=(data,offset)=>data.filter(r=>{
   const age=today-C.dayNo(r.time);
   return age>=offset&&age<offset+days;
  });
  const activity=offset=>{
   const takes=range(rows,offset),exercises=range(practice,offset);
   return [
    takes.length,
    Math.round(takes.reduce((total,r)=>total+liveSeconds(r),0)/60),
    Math.round(takes.reduce((total,r)=>total+speechSeconds(r),0)/60),
    dayCounts(takes,exercises).size,exercises.length,takes.filter(r=>r.ai?.usable).length
   ];
  };
  const current=activity(0),previous=activity(days);
  const labels=['Speaking sessions','Live call minutes','Estimated recorded speech (min)','Active days','Exercise attempts','Coaching reports'];
  const table='<table class="progress31Report"><thead><tr><th scope="col">Activity</th><th scope="col">This period</th>'+
   '<th scope="col">Previous</th></tr></thead><tbody>'+labels.map((label,i)=>'<tr><th scope="row">'+label+
   '</th><td>'+current[i]+'</td><td>'+previous[i]+'</td></tr>').join('')+'</tbody></table>';
  return details(days===7?'Weekly report':'Monthly report',table+
   '<small>Previous period · '+formatDay(today-2*days+1)+' – '+formatDay(today-days)+'</small>'+
   '<small>Live call time includes both speakers and pauses. Estimated recorded speech covers solo takes only.</small>',
   formatDay(today-days+1)+' – '+formatDay(today)+' · '+countLabel(current[3],'active day'),open);
 }

 function heatmap(counts,today){
  const recent=Array.from({length:28},(_,i)=>{
   const day=today-27+i;
   return {day,n:counts.get(day)||0};
  });
  const weekdays=recent.slice(0,7).map(({day})=>'<span>'+formatDay(day,{weekday:'short'}).slice(0,1)+'</span>').join('');
  const cells=recent.map(({day,n})=>{
   const label=formatDay(day,{weekday:'long',month:'long',day:'numeric'})+' · '+countLabel(n,'activity','activities');
   return '<li class="heat'+Math.min(3,n)+'" title="'+esc(label)+'"><span class="progress31Hidden">'+esc(label)+
    '</span><span aria-hidden="true">'+(n>9?'9+':n||'·')+'</span></li>';
  }).join('');
  return details('Activity heatmap','<div class="progress31Weekdays" aria-hidden="true">'+weekdays+'</div>'+
   '<ol class="progress31Heat" role="list" aria-label="Activity by day">'+cells+'</ol><small>Each cell counts saved speaking sessions and exercises for that date.</small>',
   formatDay(today-27)+' – '+formatDay(today)+' · '+countLabel(recent.filter(r=>r.n).length,'active day'));
 }

 function personalRecords(rows,practice,counts){
  let last=-Infinity,streak=0,best=0;
  for(const day of [...counts.keys()].sort((a,b)=>a-b)){
   streak=day===last+1?streak+1:1;
   best=Math.max(best,streak);
   last=day;
  }
  let solo=0,live=0;
  for(const r of rows){
   if(r.mode==='live')live=Math.max(live,liveSeconds(r));
   else solo=Math.max(solo,speechSeconds(r));
  }
  const peak=[...dayCounts(practice).values()].reduce((max,n)=>Math.max(max,n),0);
  return details('Personal records',
   dataLine('Longest activity streak',countLabel(best,'day'))+
   dataLine('Most exercises in one day',peak)+
   dataLine('Longest recorded speech',solo?clock(solo):'—')+
   dataLine('Longest Live call',live?clock(live):'—'),'All time');
 }

 function challenges(rows,practice,today){
  const inWeek=r=>C.dayNo(r.time)>=today-6;
  const takes=rows.filter(inWeek),attempts=practice.filter(inWeek);
  const goals=[
   ['Practise on 3 days',dayCounts(takes,attempts).size,3],
   ['Get 5 exercises right without hints',new Set(attempts.filter(e=>e.correct===true&&!e.hinted).map(keyOf)).size,5],
   ['Match 2 sound targets',new Set(takes.filter(acoustic).map(r=>r.phone21)).size,2]
  ];
  const body=goals.map(([label,n,goal])=>'<div class="progress31Goal">'+dataLine(label,(n>=goal?'Done · ':'')+Math.min(goal,n)+' / '+goal)+
   '<progress max="'+goal+'" value="'+Math.min(goal,n)+'" aria-label="'+esc(label)+'"></progress></div>').join('');
  return details('Practice challenges',body,'Last 7 days · '+goals.filter(([,n,goal])=>n>=goal).length+' of '+goals.length+' complete');
 }

 function grammarTree(p){
  const done=new Set(state.grammar?.done||[]);
  const dismissed=new Set(state.grammar?.dismissed||[]);
  const evidence=new Map();
  for(const error of p.errors){
   const id=chapterScores(error.tag,error.better,error.why,error.said)[0]?.id;
   if(!id||dismissed.has(dismissalKey(error,id)))continue;
   const previous=evidence.get(id)||[];
   previous.push(error);
   evidence.set(id,previous);
  }
  const branches=Object.entries(studyBands).map(([band,units])=>{
   const leaves=units.map(id=>{
    const errors=evidence.get(id)||[];
    const needs=errors.some(e=>!e.mastered);
    const status=needs?'Needs practice':errors.length?'Patterns mastered':done.has(id)?'Unit complete':'Not studied';
    return '<li><button class="progress31Unit" data-a="unit" data-v="'+id+'"><b>'+esc(murphyTitle(id))+
     '</b><small>Unit '+id+' · '+status+'</small></button></li>';
   }).join('');
   return details(band,'<ul class="progress31Tree" role="list">'+leaves+'</ul>',
    units.filter(id=>done.has(id)).length+' of '+units.length+' units complete');
  }).join('');
  return details('Grammar mastery tree','<small>Study bands suggest an order. A completed unit and a mastered practice pattern record different evidence.</small>'+
   '<div class="progress31Branches">'+branches+'</div>',done.size+' units complete');
 }

 function bars(rows){
  const max=rows.reduce((n,row)=>Math.max(n,row[1]),1);
  return '<ul class="progress31Bars" role="list">'+rows.map(([label,n])=>
   '<li>'+dataLine(label,n)+'<div class="progress31Track" aria-hidden="true"><i style="width:'+Math.round(n*100/max)+
   '%"></i></div></li>').join('')+'</ul>';
 }
 function wordProgress(p){
  const deck=p.deck;
  const retained=deck.filter(w=>w.usage==='Retained'||w.usage==='Mastered').length;
  return details('Word progress and retention',
   (deck.length?dataLine('Retained or mastered',retained+' / '+deck.length)+bars(wordStages.map(stage=>[stage,deck.filter(w=>w.usage===stage).length])):
    '<p>Save a phrase from a coaching report to start tracking it.</p>')+
   '<small>Retention uses matches across different tasks at least three weeks apart. Meaning still needs a context check.</small>'+
   btn('bank22','Open vocabulary bank','link','book'),
   countLabel(deck.length,'saved phrase')+' · '+retained+' retained or mastered');
 }

 function pronunciation(rows){
  const byTarget=new Map();
  for(const r of rows.filter(acoustic)){
   if(!byTarget.has(r.phone21))byTarget.set(r.phone21,[]);
   byTarget.get(r.phone21).push(r);
  }
  const targets=[...byTarget].sort((a,b)=>Number(b[1].length>1)-Number(a[1].length>1));
  const local=targets.map(([phone,takes])=>{
   const recent=takes.slice(0,5).reverse();
   const body=recent.map(r=>'<li>'+dataLine(fmt(r.time),r.match21.score+' / 100')+
    '<div class="progress31Track" aria-hidden="true"><i style="width:'+r.match21.score+'%"></i></div></li>').join('');
   return details(esc(phoneLabel21(phone)),'<ol class="progress31Bars" role="list">'+body+'</ol>',countLabel(takes.length,'match','matches'));
  }).join('');
  const shadow=[];
  const reviews=rows.filter(r=>r.mode==='shadow'&&r.ai?.usable&&r.ai.shadow&&!r.textReview20);
  for(const r of reviews.slice(0,10)){
   let counts=shadowCounts.get(r);
   if(!counts){
    let full;
    try{full=read20(r)}catch(_){continue}
    const notes=Studio.words(full).filter(n=>n.status==='clear'||n.status==='retry');
    counts=[notes.filter(n=>n.status==='clear').length,notes.length];
    if(compactRows.has(r))shadowCounts.set(r,counts);
   }
   const [clear,assessed]=counts;
   if(!assessed)continue;
   shadow.push(dataLine(fmt(r.time),clear+' / '+assessed+' marked clear'));
   if(shadow.length===5)break;
  }
  const mem=typeof cleanPronMemory21==='function'&&typeof state!=='undefined'?cleanPronMemory21(state?.pronMemory21):{words:{},sounds:{},sections:{}};
  const memWords=Object.keys(mem.words||{}).length;
  const memSounds=Object.keys(mem.sounds||{}).length;
  const memSections=Object.keys(mem.sections||{}).length;
  const hasMem=memWords>0||memSounds>0||memSections>0||Boolean(local)||shadow.length>0;
  const memSummary=(memWords||memSounds||memSections)
   ?subheading('Background pronunciation memory')+
    dataLine('Tracked words',String(memWords))+
    dataLine('Tracked sounds',String(memSounds))+
    dataLine('Scored sections',String(memSections))
   :'';
  const resetHtml=hasMem
   ?'<button class="psResetPronBtn" type="button" data-a="pronResetConfirm21">Reset pronunciation memory</button>'
   :'';
  return details('Pronunciation progress',
   memSummary+
   (local?subheading('Offline sound matches')+'<small>Compare recent takes for the same target. Microphone, noise and accent affect these estimates.</small>'+
    '<div class="progress31Branches">'+local+'</div>':'')+
   (shadow.length?subheading('Shadowing audio reviews')+shadow.reverse().join('')+
    '<small>Individual audio reviews can use different sentences. Unassessed words are excluded.</small>':'')+
   (hasMem?'':'<p>Your pronunciation scores are tracked quietly in the background to build Today\u2019s 10 words and section averages.</p>')+
   resetHtml,
   countLabel(Math.max(byTarget.size,memSounds),'sound'));
 }

 function completion(practice){
  const stats=new Map();
  for(const e of practice){
   if(!has10(exerciseNames,e.kind))continue;
   const row=stats.get(e.kind)||{done:new Set(),checked:0,correct:0};
   row.done.add(e.key);
   if(typeof e.correct==='boolean'&&!e.hinted){
    row.checked++;
    row.correct+=Number(e.correct);
   }
   stats.set(e.kind,row);
  }
  const body=[...stats].sort(([a],[b])=>exerciseNames[a].localeCompare(exerciseNames[b])).map(([kind,row])=>
   '<div class="progress31Completion">'+dataLine(exerciseNames[kind],countLabel(row.done.size,'prompt'))+
   (row.checked?'<small>'+row.correct+' of '+row.checked+' correct without hints</small>':'')+'</div>').join('');
  return details('Exercise completion',body||'<p>Finish an exercise to see it here.</p>',
   countLabel(stats.size,'exercise type'));
 }

 const axes16=['accuracy','range','fluency','coherence','interaction'];
 const estimateNotice16='CEFR levels are practice estimates only, not certified exam scores.';
 const isAssisted16=r=>Boolean(r&&(r.usedHint||r.assisted||r.scaffolded||r.mode==='shadow'||r.mode==='guided'));
 const isUncertain16=r=>Boolean(r&&(r.uncertainTranscript||r.ai?.uncertainTranscript||(typeof C.transcriptUncertain==='function'&&C.transcriptUncertain(r))));

 function monthlyBenchmark16(rows,now=Date.now()){
  const today=C.dayNo(now);
  const clean=cleanSessions(rows||[],now).filter(r=>!r.incomplete&&!r.edited);
  let excludedAssisted=0,excludedUncertain=0;
  const independent=[];
  for(const r of clean){
   if(isAssisted16(r)){excludedAssisted++;continue}
   if(isUncertain16(r)){excludedUncertain++;continue}
   const scores=Object.fromEntries(axes16.map(k=>[k,rating(r,k)]));
   const ratedAxes=axes16.filter(k=>scores[k]);
   if(!ratedAxes.length)continue;
   independent.push({source:r,time:r.time,day:C.dayNo(r.time),scores,ratedAxes});
  }
  const current=independent.find(s=>today-s.day<30)||independent[0]||null;
  const comparablePrior=current?independent.filter(s=>
   s.time<current.time&&C.comparable(current.source,s.source)&&
   axes16.every(k=>Boolean(s.scores[k])===Boolean(current.scores[k]))
  ):[];
  // Prefer a comparable baseline from 21-60 days earlier; fall back to any comparable earlier sample >=7d apart, else any comparable earlier sample.
  const baseline=current?(
   comparablePrior.find(s=>current.day-s.day>=21&&current.day-s.day<=60)||
   comparablePrior.find(s=>current.day-s.day>=7)||
   comparablePrior[0]||null
  ):null;
  const deltas={};
  const improvedAxes=[],persistentWeakAxes=[];
  const levelIdx=lv=>C.levels.indexOf(lv);
  for(const k of axes16){
   const cur=current?.scores[k]||null,prev=baseline?.scores[k]||null;
   if(cur&&prev){
    const d=levelIdx(cur)-levelIdx(prev);
    deltas[k]=d;
    if(d>0)improvedAxes.push(k);
    if(d<=0&&levelIdx(cur)<=levelIdx('B1'))persistentWeakAxes.push(k);
   }else{
    deltas[k]=null;
   }
  }
  // Plateau check: >=3 comparable independent samples with no net gain on any axis.
  const chain=current?[current,...comparablePrior].slice(0,4):[];
  const plateau=chain.length>=3&&axes16.some(k=>chain[0].scores[k])&&
   axes16.every(k=>{
    const a=chain[0].scores[k],b=chain[chain.length-1].scores[k];
    return !a||!b||levelIdx(a)<=levelIdx(b);
   });
  const evidence=current&&baseline?{
   comparableCount:comparablePrior.length+1,
   currentDay:current.day,
   baselineDay:baseline.day,
   spanDays:current.day-baseline.day,
   mode:current.source.mode,
   level:current.source.level||state.level||'B1'
  }:null;
  return {
   axes:axes16.slice(),current,baseline,comparable:Boolean(current&&baseline),
   deltas,improvedAxes,persistentWeakAxes,plateau,
   excludedAssisted,excludedUncertain,evidence,
   estimateOnly:true,notice:estimateNotice16
  };
 }

 function weeklySummary16(rows,p=null,now=Date.now()){
  const today=C.dayNo(now);
  const clean=cleanSessions(rows||[],now);
  const inWindow=(offset,len)=>clean.filter(r=>{const age=today-C.dayNo(r.time);return age>=offset&&age<offset+len});
  const thisWeek=inWindow(0,7),prevWeek=inWindow(7,7);
  const split=list=>{
   const independent=list.filter(r=>!isAssisted16(r));
   const assisted=list.filter(isAssisted16);
   return {
    total:list.length,
    independentCount:independent.length,
    assistedCount:assisted.length,
    independentMinutes:Math.round(independent.reduce((t,r)=>t+seconds(r),0)/60),
    assistedMinutes:Math.round(assisted.reduce((t,r)=>t+seconds(r),0)/60),
    activeDays:dayCounts(list).size,
    verifiedReports:independent.filter(r=>r.ai?.usable&&!isUncertain16(r)).length
   };
  };
  const current=split(thisWeek),previous=split(prevWeek);
  const bench=monthlyBenchmark16(rows,now);
  const weaknesses=[];
  for(const w of (p?.weaknesses||[]))if(w?.tag||w?.title)weaknesses.push(w.tag||w.title);
  if(!weaknesses.length&&Array.isArray(p?.errors)){
   for(const e of p.errors)if(!e.mastered&&(e.count||1)>=2&&e.tag)weaknesses.push(e.tag);
  }
  const forgotten=(p?.forgottenSkills||[]).map(s=>s.tag||s.title).filter(Boolean);
  const plateau=bench.plateau||Boolean(typeof DayPlan!=='undefined'&&typeof DayPlan.detectPlateau13==='function'&&
   DayPlan.detectPlateau13({log:clean,skillLifecycle:p?.skillLifecycle||[]},today)?.detected);
  const actions=[];
  if(forgotten.length)actions.push('Re-activate forgotten skill in an unassisted speaking task: '+forgotten[0]+'.');
  if(weaknesses.length)actions.push('Target persistent weakness ('+weaknesses[0]+') without hints in a 2-minute solo or Live turn.');
  if(plateau)actions.push('Break the plateau by switching to an unfamiliar role-play or negotiation scenario without hints.');
  if(!bench.comparable)actions.push('Complete two unassisted speaking sessions in the same mode and level to establish a comparable monthly benchmark.');
  if(!actions.length){
   const weakest=bench.current?axes16.filter(k=>bench.current.scores[k])
    .sort((a,b)=>C.levels.indexOf(bench.current.scores[a])-C.levels.indexOf(bench.current.scores[b]))[0]:null;
   actions.push(weakest&&C.advice?.[weakest]?C.skills[weakest]+': '+C.advice[weakest]:'Keep building independent speaking consistency on a fresh topic without hints.');
  }
  const evidence=[];
  if(bench.comparable&&bench.evidence){
   evidence.push('Compared '+bench.evidence.comparableCount+' unassisted '+bench.evidence.mode+' samples over '+bench.evidence.spanDays+' days.');
   if(bench.improvedAxes.length)evidence.push('Higher estimate on: '+bench.improvedAxes.map(k=>C.skills[k]||k).join(', ')+'.');
   else evidence.push('No verified level increase across comparable unassisted samples yet.');
  }else{
   evidence.push('No comparable unassisted baseline yet ('+bench.excludedAssisted+' assisted and '+bench.excludedUncertain+' uncertain samples excluded).');
  }
  return {
   current,previous,
   independentRatio:current.total?Number((current.independentCount/current.total).toFixed(2)):0,
   persistentWeaknesses:[...new Set(weaknesses)].slice(0,5),
   forgottenSkills:[...new Set(forgotten)].slice(0,5),
   plateau,
   benchmark:bench,
   evidence,
   nextActions:actions.slice(0,3),
   estimateOnly:true,
   notice:estimateNotice16
  };
 }

 const calibrationFixtures16=[
  {
   id:'cal-a2-routine',band:'A2',mode:'topic',assisted:false,uncertainTranscript:false,
   transcript:'Yesterday I go to the market with my sister. We buy some vegetables and we cook dinner at home. It was very good and I like cooking.',
   expectedBounds:{accuracy:['A1','A2'],range:['A1','A2'],fluency:['A2','B1'],coherence:['A2','B1'],interaction:['A1','B1']},
   criteria:'Frequent past-tense slips (go/buy), basic connectors (and), limited lexical range.'
  },
  {
   id:'cal-b1-work',band:'B1',mode:'live',assisted:false,uncertainTranscript:false,
   transcript:'I usually prefer working from home because it saves me an hour of commuting, although sometimes it is harder to coordinate quickly with my team when a deadline changes.',
   expectedBounds:{accuracy:['B1','B2'],range:['B1','B2'],fluency:['B1','B2'],coherence:['B1','B2'],interaction:['B1','B2']},
   criteria:'Clear connected clauses with although/because, functional everyday vocabulary, occasional simplicity.'
  },
  {
   id:'cal-b2-tradeoff',band:'B2',mode:'live',assisted:false,uncertainTranscript:false,
   transcript:'On balance, I see why management wants everyone back in the office, yet imposing a rigid policy risks losing experienced staff who have already proven they deliver remotely.',
   expectedBounds:{accuracy:['B2','C1'],range:['B2','C1'],fluency:['B2','C1'],coherence:['B2','C1'],interaction:['B2','C1']},
   criteria:'Controlled concession, natural collocations (on balance, rigid policy), structured argument.'
  },
  {
   id:'cal-c1-nuance',band:'C1',mode:'live',assisted:false,uncertainTranscript:false,
   transcript:'While the pilot data looks encouraging on the surface, we ought to treat those early gains cautiously until we rule out selection bias and verify retention across a full quarter.',
   expectedBounds:{accuracy:['C1','C2'],range:['C1','C2'],fluency:['B2','C2'],coherence:['C1','C2'],interaction:['C1','C2']},
   criteria:'Precise hedging, idiomatic academic/professional register, cohesive complex subordination.'
  },
  {
   id:'cal-assisted-guard',band:'B1',mode:'topic',assisted:true,uncertainTranscript:false,
   transcript:'Furthermore, the proposed framework mitigates operational bottlenecks substantially.',
   expectedBounds:{eligibleForBenchmark:false},
   criteria:'Assisted/hinted output must be excluded from independent benchmark claims to prevent score inflation.'
  }
 ];

 function evaluateCalibration16(fixture,predicted){
  if(!fixture)return {pass:false,reasons:['missing fixture']};
  const reasons=[];
  if(fixture.expectedBounds?.eligibleForBenchmark===false){
   if(predicted?.countedInBenchmark)reasons.push('assisted or uncertain sample must not count in independent benchmark');
   return {pass:!reasons.length,reasons};
  }
  const idx=lv=>C.levels.indexOf(lv);
  for(const k of axes16){
   const bounds=fixture.expectedBounds?.[k];
   if(!bounds)continue;
   const got=predicted?.[k];
   if(!C.levels.includes(got)){reasons.push(k+': missing valid CEFR estimate');continue}
   if(idx(got)<idx(bounds[0])||idx(got)>idx(bounds[1])){
    reasons.push(k+': '+got+' outside calibrated range '+bounds[0]+'-'+bounds[1]);
   }
  }
  return {pass:!reasons.length,reasons};
 }

 function benchmarkCard16(rows,p,now){
  const w=weeklySummary16(rows,p,now);
  const b=w.benchmark;
  const status=b.comparable?
   (b.improvedAxes.length?countLabel(b.improvedAxes.length,'axis','axes')+' higher over '+b.evidence.spanDays+' days':'Steady across '+b.evidence.comparableCount+' comparable samples'):
   'Waiting for comparable baseline';
  const body=
   dataLine('Independent vs assisted (7d)',w.current.independentCount+' independent · '+w.current.assistedCount+' assisted')+
   (w.persistentWeaknesses.length?dataLine('Persistent focus',esc(w.persistentWeaknesses.slice(0,2).join(', '))):'')+
   (w.plateau?'<small>Plateau signal: recent comparable samples show flat estimates. Try a new task context without hints.</small>':'')+
   '<small>'+esc(w.evidence.join(' '))+'</small>'+
   '<p><b>Next action:</b> '+esc(w.nextActions[0])+'</p>'+
   '<small>'+esc(estimateNotice16)+'</small>';
  return details('Benchmark & next actions',body,status);
 }

 function view(sessions,p=profile()){
  const now=Date.now(),today=C.dayNo(now);
  const known=cleanSessions(state.log,now),filtered=cleanSessions(sessions,now);
  const activity=events(now),exercises=activity.filter(e=>has10(exerciseNames,e.kind));
  const counts=dayCounts(known,exercises);
  const choices=activity.filter(e=>e.kind==='repairquiz').slice(-10);
  const due=choices.length?C.errors(learningState()).filter(e=>!e.strictMastered&&e.due<=today).length:0;
  const summary=choices.length?details('Correction practice',box('<b>'+choices.filter(e=>e.correct).length+' of '+choices.length+' recent choices correct</b><small>Recognition only · '+due+' corrections due</small>'),choices.filter(e=>e.correct).length+'/'+choices.length):'';
  return '<div class="progress31">'+period(known,exercises,today,7,true)+radar(filtered)+benchmarkCard16(filtered,p,now)+
   details('Practice reports',period(known,exercises,today,30)+heatmap(counts,today))+
   details('Grammar, words and pronunciation',grammarTree(p)+wordProgress(p)+pronunciation(filtered)+completion(exercises))+
   details('Goals and achievements',challenges(known,exercises,today)+achievements(known,activity)+personalRecords(known,exercises,counts))+summary+'</div>';
 }

 return {view,action:()=>false,weeklySummary16,monthlyBenchmark16,calibrationFixtures16,evaluateCalibration16};
})();
