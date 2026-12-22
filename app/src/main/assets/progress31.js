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
 function achievements(rows){
  const ids=new Set(rows.map(r=>r.id));
  const voice=rows.filter(r=>seconds(r)>0);
  const quiz=(state.journal.learning31?.events||[]).filter(e=>e.kind==='repairquiz');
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
  return details('Pronunciation progress',
   (local?subheading('Offline sound matches')+'<small>Compare recent takes for the same target. Microphone, noise and accent affect these estimates.</small>'+
    '<div class="progress31Branches">'+local+'</div>':'')+
   (shadow.length?subheading('Shadowing audio reviews')+shadow.reverse().join('')+
    '<small>Individual audio reviews can use different sentences. Unassessed words are excluded.</small>':'')+
   (local||shadow.length?'':'<p>Save an offline sound match or get an audio review of a shadowing take.</p>'),
   countLabel(byTarget.size,'sound target'));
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

 function view(sessions,p=profile()){
  const now=Date.now(),today=C.dayNo(now);
  const known=cleanSessions(state.log,now),filtered=cleanSessions(sessions,now);
  const activity=events(now),exercises=activity.filter(e=>has10(exerciseNames,e.kind));
  const counts=dayCounts(known,exercises);
  const choices=(state.journal.learning31?.events||[]).filter(e=>e.kind==='repairquiz').slice(-10);
  const due=choices.length?C.errors(learningState()).filter(e=>!e.strictMastered&&e.due<=today).length:0;
  const summary=choices.length?details('Correction practice',box('<b>'+choices.filter(e=>e.correct).length+' of '+choices.length+' recent choices correct</b><small>Recognition only · '+due+' corrections due</small>'),choices.filter(e=>e.correct).length+'/'+choices.length):'';
  return '<div class="progress31">'+period(known,exercises,today,7,true)+radar(filtered)+
   details('Practice reports',period(known,exercises,today,30)+heatmap(counts,today))+
   details('Grammar, words and pronunciation',grammarTree(p)+wordProgress(p)+pronunciation(filtered)+completion(exercises))+
   details('Goals and achievements',challenges(known,exercises,today)+achievements(known)+personalRecords(known,exercises,counts))+summary+'</div>';
 }

 return {view,action:()=>false};
})();
