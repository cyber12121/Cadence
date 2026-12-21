'use strict';
let scoring21='',videoAvailable21=false,pronRate21=1,shadowZipaBusy21='';
const referencePitch39=new WeakMap();
const pronAlignment21=new WeakMap();
const compactPron21=new WeakMap();
const handledShadowRate39=new Set();
const pronSpeeds21=[.5,.75,1,1.25];
function speedBar21(){
 return '<div class="tools" role="group" aria-label="Listening speed">'+
  pronSpeeds21.map(r=>btn('pronRate21',r+'×','soft'+(pronRate21===r?' selected':''),'',String(r))).join('')+'</div>';
}
function pronScore21(r){
 if(target21(r?.phone21)&&Number.isInteger(r?.match21?.score))return r.match21.score;
 const aligned=pronAligned21(r);
 if(!aligned||aligned.status==='uncertain')return null;
 const phones=aligned.words.flatMap(w=>w.phones).filter(p=>p.expected);
 if(!phones.length)return null;
 const matched=phones.filter(p=>p.kind==='match').length;
 return Math.round(100*matched/phones.length);
}
function pronGaugeSvg21(score){
 const pct=Math.max(0,Math.min(100,score));
 const color=pct>=75?'#22c55e':pct>=45?'#f59e0b':'#ef4444';
 const r=58,cx=78,cy=76;
 const len=Math.PI*r;
 const dash=(len*pct/100).toFixed(1);
 return '<div class="pronGauge21" role="img" aria-label="'+pct+' percent offline practice match">'+
  '<svg viewBox="0 0 156 92" aria-hidden="true">'+
  '<path d="M '+(cx-r)+' '+cy+' A '+r+' '+r+' 0 0 1 '+(cx+r)+' '+cy+'" fill="none" stroke="var(--border)" stroke-width="11" stroke-linecap="round"/>'+
  '<path d="M '+(cx-r)+' '+cy+' A '+r+' '+r+' 0 0 1 '+(cx+r)+' '+cy+'" fill="none" stroke="'+color+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+dash+' '+len.toFixed(1)+'"/>'+
  '</svg><strong>'+pct+'%</strong></div>';
}
function pronTake21(row){
 if(!compactRows.has(row))return row;
 if(!compactPron21.has(row)){
  let take=null;
  try{
   const {id,time,mode,phone21,text,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21}=read20(row);
   take={id,time,mode,phone21,text,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21};
  }catch{}
  if(take)compactPron21.set(row,take);
 }
 return compactPron21.get(row)||row;
}
function firstTakeComparison21(r){
 if(r.flagged||!(r.seconds>0))return '';
 const pair=target21(r.phone21);
 if(!pair&&!r.text)return '';
 let first=null,latest=true;
 for(const row of state.log){
  if(row.id===r.id||row.mode!=='shadow'||row.flagged||!(row.seconds>0))continue;
  if(pair?row.phone21!==r.phone21:target21(row.phone21)||pronTake21(row).text!==r.text)continue;
  if(row.time>r.time)latest=false;
  if(row.time<r.time&&(!first||row.time<first.time))first=row;
 }
 if(!first)return '';
 const sample=(t,label)=>{
  const score=pronScore21(pronTake21(t));
  return '<div><b>'+label+'</b>'+(score==null?'':'<small>'+score+'% offline match estimate</small>')+
   (canPlay(t)?playBtn(t,'Play '+label.toLowerCase()):'<small>Audio unavailable</small>')+'</div>';
 };
 return more22('firstLatest21','Compare recordings',
  '<div class="takeCompare21">'+sample(first,'First take')+sample(r,latest?'Latest take':'This take')+'</div>');
}
function pronWordMarkup21(aligned,fallbackText,isSingle){
 const words=aligned?.words||[];
 if(!words.length)return '<div class="pronTarget21'+(isSingle?'':' sentence')+'">'+esc(fallbackText)+'</div>';
 if(isSingle&&words.length===1){
  const w=words[0],phones=w.phones||[];
  const hasErr=w.status==='practice';
  const spans=phones.length?phones.map(p=>{
   if(p.kind==='match')return '<span class="pm">'+esc(p.expected)+'</span>';
   if(p.kind==='omission')return '<span class="pd">↓'+esc(p.expected)+'</span>';
   if(p.kind==='insertion')return '<span class="pi">+'+esc(p.heard)+'</span>';
   return '<span class="ps">'+esc(p.expected)+'</span>';
  }).join(' · '):'';
  return '<div class="pronTarget21"><span class="'+(hasErr?'hasErr':'')+'">'+esc(w.word)+'</span></div>'+
   (spans?'<div class="pronPill21" aria-label="Sound breakdown">'+spans+'</div>':'');
 }
 const html=words.map((w,i)=>{
  const cls=w.status==='match'?'pm':w.status==='practice'?'ps hasErr':'';
  return '<span class="'+cls+'">'+esc(w.word)+'</span>';
 }).join(' ');
 return '<div class="pronTarget21 sentence">'+html+'</div>';
}
function pronDock21(r,{coachAct,coachVal='',retryAct='retryNow',retryVal='',nextAct='',nextVal='',nextLabel='Next drill'}){
 const youBtn=canPlay(r)?btn('play',playing===r.id?'Stop':'You','soft',playing===r.id?'stop':'play',r.id):'';
 const speedBtn='<button class="pronSpeedPill21" data-a="cycleRate21" aria-label="Change playback speed">'+pronRate21+'×</button>';
 const micBtn='<button class="pronMicBig21" data-a="'+retryAct+'" data-v="'+esc(retryVal)+'" aria-label="Record again">'+ic('mic',28)+'</button>';
 const nextBtn=nextAct?'<button class="pronNext21" data-a="'+nextAct+'" data-v="'+esc(nextVal)+'" aria-label="'+esc(nextLabel)+'">'+ic('arrow',22)+'</button>':'<span class="pronMicSpacer21" aria-hidden="true"></span>';
 return '<div class="pronDock21">'+
  '<div class="pronDockRow21">'+btn(coachAct,'Coach','soft','sound',coachVal)+youBtn+speedBtn+'</div>'+
  '<div class="pronMicRow21"><span class="pronMicSpacer21" aria-hidden="true"></span>'+micBtn+nextBtn+'</div></div>';
}
function pronHero21(r){
 const isPair=target21(r.phone21);
 const text=isPair?phonePair21(r.phone21)[r.phone21%2]:(r.text||r.prompt);
 const aligned=pronAligned21(r);
 const score=pronScore21(r);
 const coachAct=isPair?'hearPhone21':'reference39';
 const coachVal=isPair?String(r.phone21):'';
 const prompt=isPair?'Listen and say “'+text+'”.':'Listen and repeat the line below.';
 let likeChip='';
 if(isPair&&r.match21?.score!=null){
  const word=phonePair21(r.phone21)[r.phone21%2],other=phonePair21(r.phone21)[1-r.phone21%2];
  likeChip='<div class="pronLike21">'+(r.match21.score===50?'No clear match':'Closer to “'+esc(r.match21.score>50?word:other)+'”')+'</div>';
 }else if(r.zipa21?.ipa){
  likeChip='<div class="pronLike21">Heard ['+esc(r.zipa21.ipa.slice(0,36))+(r.zipa21.ipa.length>36?'…':'')+']</div>';
 }
 let nextAct='nextPron21',nextVal=r.id;
 return '<div class="pronHero21">'+
  '<div class="pronCoachCard21"><div><small>'+(isPair?'Offline acoustic comparison':'Offline coach · ZIPA')+'</small><b>'+esc(prompt)+'</b></div>'+
  '<button class="pronCoachPlay21" data-a="'+coachAct+'" data-v="'+esc(coachVal)+'" aria-label="Play coach voice">'+ic('sound',20)+'</button></div>'+
  (score!=null?pronGaugeSvg21(score):'')+
  pronWordMarkup21(aligned,text,isPair)+likeChip+
  pronDock21(r,{coachAct,coachVal,retryAct:isPair?'choosePhone21':'retryNow',retryVal:isPair?String(r.phone21):'',nextAct,nextVal})+
  '</div>';
}
function twisterHub21(){
 const items=typeof tongueTwisters28!=='undefined'?tongueTwisters28:[];
 return header('Tongue twisters')+'<article class="coach">'+eyebrow('Offline ZIPA practice')+
  '<h1>Speed and clarity</h1><p>Pick a tongue twister to practise offline with ZIPA sound check. Gemini Live is optional.</p>'+
  (items.length?btn('startTwister21','Start first twister','btn lime','mic',0):'')+
  btn('twister28','Live coaching (Gemini · Optional)','link','sound')+'</article>'+
  section('Choose a twister')+list(items.map((t,i)=>line(t.text,t.sound||'Clarity drill','sound','startTwister21',i)).join(''));
}
function startTwisterOffline21(i){
 const items=typeof tongueTwisters28!=='undefined'?tongueTwisters28:[];
 const t=items[i];
 if(!t)return;
 begin('shadow',{seconds:30,override:{text:t.text,heading:'Tongue twisters',twisterIdx21:i,soundKey:t.sound||'',
  prompt:'Say the twister clearly, then tap Finish.',hint:[],slot:-1,prep:0}});
}
function pronCoach21(){
 return header('Pronunciation coach')+
  '<article class="coach">'+eyebrow('Offline practice')+
  '<h1>Practise your own words</h1><p>Read a word or passage and check each sound.</p>'+
  btn('readPron','Choose your text','btn lime','mic')+'</article>'+
  list(line('Sound pairs','Compare two similar words','ear','lab21')+
   line('Shadowing','Listen and repeat a line','sound','shadow39'))+
  pronHistory21()+
  more22('pronLibrary','More ways to practise',practiceBank39()+
   list(line('Video immersion','Repeat a clip from your phone','play','video21'))+
   section('Optional Gemini coaching')+list(
    line('Live pronunciation','Listen and repeat','sound','roleLab','sound')+
    line('Tongue twisters','Speed and clarity','sound','twister28')));
}
function shadowZipaCard21(r,tools=false){
 if(!r||r.mode!=='shadow'||target21(r.phone21))return '';
 const z=r.zipa21,busy=shadowZipaBusy21===r.id,alive=canPlay(r);
 const groups=z?.ipa?.split(' ')||[];
 const loops=alive&&z?.clips?.length===groups.length&&groups.length?'<details><summary>Replay sound groups</summary><small>Estimated boundaries. Each clip plays twice.</small><div class="tools playback">'+groups.map((g,i)=>btn('loop39',esc(g),'soft','play',i)).join('')+'</div></details>':'';
 const body=busy?'<p role="status">Checking your recording offline…</p>':
  z?.ipa?pronComparison21(r,z.ipa,z.truncated):
  z?.issue?'<p role="status">'+esc(z.issue)+'</p>':
  '<p>Estimate the sounds you spoke using the bundled offline ZIPA model. No internet or API key required.</p>';
 const act=alive&&!busy?btn('shadowZipa21',z?.ipa?'Re-check sounds offline':'Check sounds offline (ZIPA)','btn alt','sound',r.id):'';
 if(tools)return loops+(z?.ipa?act:'');
 return box('<h2>Sound check</h2>'+body+(z?.ipa?'':act));
}
const pronWordStatus21={match:'Matched',practice:'Practise',uncertain:'Unclear'};
// ZIPA timestamps are CTC peaks. Play a little context around them, not an exact cut.
function pronTiming21(words,units){
 if(!units?.length||typeof zipaPhones!=='function')return;
 const phones=words.flatMap(w=>w.phones.filter(p=>p.heard));
 let start=0;
 for(const p of phones){
  let token='',end=start;
  while(end<units.length&&end-start<5){
   token+=units[end++][0];
   if(zipaPhones(token).join('')===p.heard)break;
  }
  if(end<=start||zipaPhones(token).join('')!==p.heard)return;
  p.peak=units[start][1];
  p.endPeak=units[end-1][1];
  p.energy=Math.max(...units.slice(start,end).map(u=>u[2]));
  start=end;
  while(start<units.length&&!zipaPhones(units[start][0]).length)start++;
 }
 if(start!==units.length)return;
 for(const w of words){
  if(w.status==='uncertain')continue;
  const timed=w.phones.filter(p=>p.heard);
  if(!timed.length)continue;
  const clip=(a,b)=>[Math.max(0,a-100),Math.min(60000,b+150)];
  w.clip=clip(timed[0].peak,timed[timed.length-1].endPeak);
  for(const p of timed)p.clip=clip(p.peak,p.endPeak);
  const vowels=timed.filter(p=>/^[ɑæʌɔaɛɝeɪioʊuəɚ]/u.test(p.expected));
  if(w.stress&&w.status==='match'&&vowels.length>=Math.max(2,w.stress)){
   const ranked=vowels.slice().sort((a,b)=>b.energy-a.energy);
   if(ranked[0].energy-ranked[1].energy>=4&&ranked[0].energy>-50)
    w.loudest=vowels.indexOf(ranked[0])+1;
  }
 }
}
function pronAligned21(r){
 if(!r)return null;
 const isPair=target21(r.phone21),ipa=isPair?r.match21?.ipa:r.zipa21?.ipa;
 const text=isPair?phonePair21(r.phone21)[r.phone21%2]:r.text;
 if(!text||!ipa||!isPair&&r.zipa21?.truncated||typeof alignZipa!=='function')return null;
 let entry=pronAlignment21.get(r);
 if(!entry||entry.text!==text||entry.ipa!==ipa||entry.units!==r.zipa21?.units){
  entry={text,ipa,units:r.zipa21?.units,result:alignZipa(text,ipa)};
  if(!isPair)pronTiming21(entry.result.words,entry.units);
  pronAlignment21.set(r,entry);
 }
 return entry.result;
}
function pronComparison21(r,ipa,partial=false){
 const words=pronAligned21(r)?.words||[];
 const focusIndex=words.findIndex(w=>w.status==='practice'); const focus=focusIndex>=0?words[focusIndex]:null;
 const change=focus?.phones.find(p=>p.status==='practice'&&p.expected&&p.tip);
 const prompt=change?'<p><b>'+esc(focus.word)+' · Try /'+esc(change.expected)+'/</b>'+
  (change.heard?' instead of /'+esc(change.heard)+'/':'')+'</p><p>'+esc(change.tip)+'</p><div class="tools playback">'+btn('pronHear21','Hear coach','soft','sound',focusIndex)+btn('pronRetry21','Record this word','soft','mic',focusIndex)+'</div>':'';
 return '<div class="pronComparison21">'+prompt+
  (partial?'<p>Only part of this take was analysed. Record a shorter line to compare individual words.</p>':'')+
  (words.length?'<p>Tap a word for details.</p><div class="pronWords21">'+
   words.map((w,i)=>'<button class="pronWord21 '+w.status+'" data-a="pronWord21" data-v="'+i+'" aria-haspopup="dialog">'+
    '<b>'+esc(w.word)+'</b><small>'+(pronWordStatus21[w.status]||'Unclear')+'</small></button>').join('')+'</div>':'')+
  '<details><summary>Sounds detected offline</summary><p class="ipa39">['+esc(ipa)+']</p>'+
  '<small>Estimated with ZIPA-CR Small. Accent and recording quality can affect this result. CC BY 4.0.</small></details></div>';
}
function pronWordSheet21(r,w,index){
 const phones=w.phones||[];
 const tips=new Map(phones.filter(p=>p.status==='practice'&&p.expected&&p.tip).map(p=>[p.expected,p.tip]));
 const rows=phones.map(p=>'<tr class="'+p.status+'"><td>'+esc(p.expected||'—')+'</td><td>'+esc(p.heard||'—')+'</td><td>'+
  (pronWordStatus21[p.status]||'Unclear')+'</td></tr>').join('');
 sheet(w.word,
  '<small>Offline sound estimates</small>'+
  (Number.isInteger(w.stress)&&w.stress>0?'<p>Target stress falls on syllable '+w.stress+'.</p>':'')+
  (rows?'<table class="pronPhones21"><thead><tr><th scope="col">Target</th><th scope="col">Heard</th><th scope="col">Result</th></tr></thead><tbody>'+rows+'</tbody></table>':
   '<p>'+esc(w.reason||'Too little evidence to compare these sounds.')+'</p>')+
  (w.loudest?'<p>Your loudest vowel was number '+w.loudest+'. Listen for length and pitch as well as volume.</p>':'')+
  (w.clip&&canPlay(r)?'<div class="tools playback">'+btn('pronSlice21','My word','soft','play',index)+
   phones.map((p,i)=>p.clip&&p.status==='practice'?btn('pronSlice21','Slow /'+esc(p.heard)+'/','soft','play',index+'-'+i):'').join('')+'</div><small>Estimated clips include nearby sounds.</small>':'')+
  (tips.size?box('<b>Try this</b>'+[...tips].map(([sound,tip])=>'<p><b>/'+esc(sound)+'/</b> '+esc(tip)+'</p>').join('')):'')+
  '<div class="tools playback">'+btn('pronHear21','Hear coach','soft','sound',index)+
  (canPlay(r)?btn('pronTake21','Play my take','soft','play'):'')+'</div>',
  btn('pronRetry21','Record this word','btn','mic',index)+btn('dismiss','Back to result','link'));
}
function pronAction(a,id,el){
 const v=el?.dataset.v??id;
 if(a==='pronSlice21'){
  if(page!=='report'||!canPlay(item))return true;
  const [wi,pi]=String(v).split('-');
  const w=pronAligned21(item)?.words[Number(wi)];
  const clip=pi===undefined?w?.clip:w?.phones[Number(pi)]?.clip;
  if(clip)send('play',{id:item.id,speed:pi===undefined?pronRate21:.65,from21:clip[0],to21:clip[1]});
  return true;
 }
 if(a==='pronDrill21'){
  const n=Number(v);
  if(target21(n))startPhone21(n);
  return true;
 }
 if(a==='pronDrillWord21'){
  if(typeof v==='string'&&/^[\p{L}]+(?:['’\-][\p{L}]+)*$/u.test(v)&&v.length<=60)startLine39(v,'Word practice');
  return true;
 }
 if(!['pronWord21','pronHear21','pronTake21','pronRetry21'].includes(a))return false;
 if(page!=='report'||!item)return true;
 if(a==='pronTake21'){
  if(canPlay(item)){
   if(playing===item.id)clearSound();
   else send('play',{id:item.id,speed:pronRate21});
  }
  return true;
 }
 const word=pronAligned21(item)?.words?.[Number(v)];
 if(!word)return true;
 if(a==='pronWord21')pronWordSheet21(item,word,Number(v));
 if(a==='pronHear21'){
  clearSound();
  send('speak',{text:word.word,rate:pronRate21,offline31:true});
 }
 if(a==='pronRetry21'){
  if(target21(item.phone21))startPhone21(item.phone21);
  else startLine39(word.word,'Word practice');
 }
 return true;
}
function cleanZipa39(z){
 if(!z||typeof z.ipa!=='string'||z.ipa.length>180||!/^[a-z\u00c0-\u03ff\u1d00-\u1dff\u2c71\s]+$/i.test(z.ipa))return null;
 const clean={ipa:z.ipa.trim(),truncated:!!z.truncated};
 if(Array.isArray(z.clips)&&z.clips.length<=90&&z.clips.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger)&&pair[0]>=0&&pair[1]<=60000&&pair[1]>pair[0]&&pair[1]-pair[0]<=1600))clean.clips=z.clips;
 if(Array.isArray(z.units)&&z.units.length<=180&&z.units.every((u,i)=>
  Array.isArray(u)&&u.length===3&&typeof u[0]==='string'&&u[0].length===1&&
  Number.isInteger(u[1])&&u[1]>=0&&u[1]<60000&&(!i||u[1]>z.units[i-1][1])&&
  Number.isFinite(u[2])&&u[2]>=-90&&u[2]<=0)&&
  z.units.map(u=>u[0]).join('')===clean.ipa.replace(/\s/g,''))clean.units=z.units;
 return clean;
}
function finishShadowZipa(v){
 if(!v||v.id!==shadowZipaBusy21)return;
 shadowZipaBusy21='';
 const index=state.log.findIndex(row=>row.id===v.id);
 let r=state.log[index];
 if(!r||r.mode!=='shadow'||target21(r.phone21))return;
 const data=cleanZipa39(v)||{issue:clean20(v.issue,180)||'Offline ZIPA analysis failed. Try again.'};
 if(compactRows.has(r)){
  const full=read20(r);
  if(item===r)item=full;
  state.log[index]=r=full;
 }
 change20(r,{zipa21:data});
 if(page==='report'&&item===r)render(false);
}
const target21=n=>Number.isInteger(n)&&n>=0&&n<pairs21.length*2;
const phonePair21=n=>pairs21[n>>1];
const phoneLabel21=n=>phonePair21(n)[n%2]+'  /'+phonePair21(n)[2+n%2]+'/';
function soundLab21(){
 const recommended=pronRecommendations21().find(sample=>target21(sample.pair));
 return header('Sound pairs')+'<h1>Hear the difference</h1><p>Choose a sound. Listen to both words, then record one word at a time.</p>'+
 (recommended?section('Recommended for you')+list(pronRecommendationRow21(recommended,true)):'')+
 [0,7,14].map((start,i)=>section(['Vowels','First sound','Final sound'][i])+list(pairs21.slice(start,[7,14,pairs21.length][i]).map((pair,k)=>{
  const n=2*(start+k);
  const count=state.log.filter(r=>r.phone21===n||r.phone21===n+1).length;
  return line(pair[0]+' · '+pair[1],'/'+pair[2]+'/  and  /'+pair[3]+'/'+(count?' · '+count+' takes':''),'sound','choosePhone21',n);
 }).join(''))).join('')+
 '<small>Offline acoustic matching uses synthetic references. Results can vary with accent, microphone and noise. These are practice estimates only.</small>';
}
function startPhone21(n){
 if(!target21(n))return;
 const pair=phonePair21(n),word=pair[n%2];
 begin('shadow',{seconds:10,override:{phone21:n,heading:'Sound pairs',title20:'Sound · '+phoneLabel21(n),text:word,
 prompt:'Say “'+word+'” once.',hint:[],prep:0,slot:-1}});
}
function soundSetup21(l){
 const n=l.phone21;
 return header('Sound pairs')+'<div class="sessionBody"><article class="coach">'+eyebrow('Target sound')+
 '<h1>'+esc(phoneLabel21(n))+'</h1><p>'+esc(phonePair21(n)[4])+'</p></article>'+
 section('Listen and compare')+'<div class="tools playback">'+[n,n^1].map(k=>btn('hearPhone21',esc(phoneLabel21(k)),'soft','sound',k)).join('')+'</div>'+
 more22('pairSpeed','Listening speed',speedBar21())+
 (typeof pronFinishControl==='function'?pronFinishControl():'')+
 btn('choosePhone21','Switch to '+esc(phonePair21(n)[1-n%2]),'link','refresh',n^1)+
 btn('livePhone21','Compare with Gemini Live (Optional)','link','sound',n)+'</div>'+
 '<div class="sessionActions">'+btn('start','Record one word','btn','mic')+'<small>Offline · Up to 10 seconds</small></div>';
}
function cleanMatch21(m){
 if(!m)return null;
 if(typeof m.issue==='string'&&m.issue.trim())return {issue:clean20(m.issue,180)};
 if(!Number.isInteger(m.score)||m.score<0||m.score>100||!Number.isInteger(m.votes)||m.votes<0||m.votes>6||
  !Number.isInteger(m.start)||!Number.isInteger(m.end)||m.start<0||m.end<=m.start||m.end>16000)return null;
 const match={score:m.score,votes:m.votes,start:m.start,end:m.end};
 if(typeof m.ipa==='string'&&m.ipa.length<=40&&/^[a-z\u00c0-\u03ff\u1d00-\u1dff\u2c71]+$/i.test(m.ipa))match.ipa=m.ipa;
 return match;
}
function finishPhone21(v){
 if(!v||v.id!==scoring21)return;
 scoring21='';
 const index=state.log.findIndex(row=>row.id===v.id);
 let r=state.log[index];
 if(!r||!target21(r.phone21)||v.target!==undefined&&v.target!==r.phone21)return;
 const match=cleanMatch21(v)||{issue:'No match available. Try recording again.'};
 if(compactRows.has(r)){
  const full=read20(r);
  if(item===r)item=full;
  state.log[index]=r=full;
 }
 change20(r,{match21:match});
 if(page==='report'&&item===r)render(false);
}
function soundResult21(r){
 const n=r.phone21,m=r.match21,word=phonePair21(n)[n%2],other=phonePair21(n)[1-n%2];
 const previous=state.log.filter(row=>row.time<r.time&&row.phone21===n&&row.match21?.score!=null&&!row.flagged).slice(0,5);
 const result=!m?'<p>'+(scoring21===r.id?'Comparing the recording…':'Record again for a new comparison.')+'</p>':m.issue?'<p>'+esc(m.issue)+'</p>':
 pronHero21(r)+
 '<article class="coach">'+eyebrow('Acoustic match · '+esc(word))+'<h1>'+m.score+' / 100</h1><p>'+(m.score===50?'No clear match':('Closer to “'+esc(m.score>50?word:other)+'”'))+' · '+m.votes+' of 6 reference comparisons favoured “'+esc(word)+'”.</p></article>'+
 (m.ipa?box('<h2>ZIPA pronunciation check</h2><p>Heard ['+esc(m.ipa)+']</p>'+pronComparison21(r,m.ipa)):
  '<p>No ZIPA sound estimate for this take. The score compares your audio with reference recordings.</p>')+
 (previous.length?'<small>Earlier matches, newest first · '+previous.map(t=>t.match21.score).join(' · ')+'</small>':'');
 return header('Sound check',btn('done','Done','link'))+'<h1>'+esc(phoneLabel21(n))+'</h1>'+result+
 (canPlay(r)?'<div class="tools playback">'+playBtn(r,'My voice')+
 (m?.score!=null&&playing!==r.id?btn('focus21','Slow /'+esc(phonePair21(n)[2+n%2])+'/','soft','play'):'')+btn('retain',r.keep?'Saved':'Keep audio','soft',r.keep?'tick':'')+'</div>':'')+
 btn('choosePhone21','Try again','btn','mic',n)+firstTakeComparison21(r)+more22('pairExtras','More practice and options',
 box('<p>'+esc(phonePair21(n)[4])+'</p><div class="tools playback">'+[n,n^1].map(k=>btn('hearPhone21',esc(phonePair21(k)),'soft','sound',k)).join('')+'</div>')+
 btn('choosePhone21','Try '+esc(other),'btn alt','refresh',n^1)+
 btn('linePair39','Use both words in a sentence','soft','book',n)+
 btn('livePhone21','Check with Gemini Live','link','sound',n)+
 btn('lab21','Other sound pairs','link','book')+
 '<details><summary>How the match works</summary><p>Cadence compares the sound pattern with both words using six reference takes. Cadence aligns your word to both sets of references. The estimated sound region carries extra weight. Slow replay plays it twice with a little context. A score near 50 is ambiguous. This cannot certify pronunciation or identify every other word. It never changes your CEFR level.</p></details>'+
 takeMenu20(r)+btn('remove','Delete this session','link negative'));
}
function showVideo21(){
 sheet('Video immersion','<p>Open a video you can use. Mark a short section to repeat, or add matching SRT or WebVTT captions.</p>'+
 '<p>Shadow the speaker or summarise the clip in your own words. Only your practice recording and any line you choose to shadow enter the journal.</p>'+
 '<small>Playback stays in Android. The video file is never attached to an AI request.</small>',
 btn('pickVideo21','Choose a video','btn','play')+(videoAvailable21?btn('resumeVideo21','Return to video','btn alt'):''));
}
function videoLesson21(v){
 if(!v||typeof v.shadow!=='boolean'||![v.start,v.end].every(t=>/^\d{2,6}:\d{2}$/.test(t)))return;
 videoAvailable21=true;
 const heading=v.shadow?'Video shadowing':'Video summary';
 const scene=v.start+' – '+v.end;
 begin(v.shadow?'shadow':'topic',{seconds:v.shadow?45:120,override:{heading,title20:heading,video21:scene,prep:0,
  prompt:v.shadow?'Repeat the speaker’s words and rhythm.':'Summarise the main idea and one supporting detail in your own words.',
  text:v.shadow?clean20(v.line,750):'',hint:[]}});
}
function videoLink21(r){
 return r.video21?box(eyebrow(esc(r.video21))+(videoAvailable21?btn('resumeVideo21','Return to video','link','play'):btn('pickVideo21','Choose video again','link','play'))):'';
}
function attachBackup21(s){
 const raw=D.stagedAudio?.();
 if(!raw)return 0;
 const info=JSON.parse(raw);
 if(!/^voices-[a-f0-9]{32}$/.test(info.folder)||!Array.isArray(info.ids)||!info.ids.length||info.ids.some(id=>!id20(id)))throw Error('Bad audio manifest');
 const ids=new Set(info.ids);
 for(const r of s.log)if(!isFeedback(r)&&ids.delete(r.id))r.audio=r.keep=true;
 if(ids.size||new Set(info.ids).size!==info.ids.length)throw Error('Unmatched recording');
 s.voiceSet21=info.folder;return info.ids.length;
}
function discardImport21(){
 if(importData?.voiceSet21)send('discardBundle21');
 importData=null;
}
function setPronRate21(rate){
 pronRate21=rate;
 if(page==='report'&&item?.mode==='shadow')handledShadowRate39.add(item.id);
 if(playing)send('speed20',{id:playing,speed:pronRate21});
 render(false);
}
function action21(a,v){
 switch(a){
 case 'startShadow39':nextShadow39(state.log.find(row=>row.mode==='shadow'&&standardShadow39(pronTake21(row))));break;
 case 'nextShadow39':if(page==='report'&&item?.mode==='shadow')nextShadow39(item);break;
 case 'shadow39':go('shadow39');break;
 case 'linePair39':if(target21(+v))startLine39(pairLines39[(+v)>>1],phonePair21(+v).slice(0,2).join(' · '));break;
 case 'custom39':sheet('Your own sentence','<label for="line39">Type or paste a short line</label><textarea id="line39" maxlength="240" rows="4"></textarea>',btn('use39','Practise this line','btn')+btn('dismiss','Cancel','link'));break;
 case 'use39':{
  const text=clean20($('line39')?.value,240);
  if(text)startLine39(text,'My sentence');else toast('Enter a sentence to practise.');
  break}
 case 'word39':{
  const r=page==='setup'?lesson:item;
  if(r?.mode!=='shadow')break;
  const word=wordPractice39(r.text||r.prompt)[+v];
  if(!word)break;
  clearSound();send('speak',{text:word,rate:pronRate21,offline31:true});
  const index=pairs21.flatMap(p=>p.slice(0,2)).indexOf(word);
  sheet(word,btn('repeatWord39','Listen again','soft','sound',v)+(index>=0?box(esc(phonePair21(index)[4]))+btn('choosePhone21','Practise /'+esc(phonePair21(index)[2+index%2])+'/','btn','mic',index):btn('recordWord39','Record this word','btn','mic',v)),btn('dismiss','Back to line','link'));
  break}
 case 'repeatWord39':case 'recordWord39':{
  const r=page==='setup'?lesson:item;
  if(r?.mode!=='shadow')break;
  const word=wordPractice39(r.text||r.prompt)[+v];
  if(!word)break;
  if(a==='repeatWord39')send('speak',{text:word,rate:pronRate21,offline31:true});
  else startLine39(word,'Word practice');
  break}
 case 'chunk39':case 'reference39':{
  const r=page==='setup'?lesson:item;
  if(r?.mode!=='shadow')break;
  const text=r.text||r.prompt;
  const part=a==='chunk39'?chunks39(text)[+v]:text;
  if(part){
   clearSound();
   send('speak',{text:part,rate:pronRate21,offline31:true,...(a==='reference39'?{reference39:r.id}:{})});
  }
  break}
 case 'loop39':{
  const clip=cleanZipa39(item?.zipa21)?.clips?.[+v];
  if(clip&&canPlay(item))send('play',{id:item.id,speed:pronRate21,from21:clip[0],to21:clip[1]});
  break}
 case 'pitch39':if(item?.mode==='shadow'&&canPlay(item))send('delivery39',{id:item.id});break;
 case 'coach21':clearSound();go('coach21');break;
 case 'twisterHub21':clearSound();go('twisterHub21');break;
 case 'startTwister21':startTwisterOffline21(+v);break;
 case 'cycleRate21':{
  const i=pronSpeeds21.indexOf(pronRate21);
  setPronRate21(pronSpeeds21[(i+1)%pronSpeeds21.length]);
  break}
 case 'nextPron21':{
  if(!item)break;
  if(target21(item.phone21)){startPhone21((item.phone21+1)%(pairs21.length*2));break}
  if(Number.isInteger(item.twisterIdx21)&&typeof tongueTwisters28!=='undefined'){
   startTwisterOffline21((item.twisterIdx21+1)%tongueTwisters28.length);break
  }
  if(item.soundKey&&typeof soundLessons!=='undefined'){
   const idx=soundLessons.findIndex(s=>s[0]===item.soundKey);
   if(idx>=0){startSoundLesson((idx+1)%soundLessons.length);break}
  }
  const cur=pairLines39.indexOf(item.text);
  startLine39(pairLines39[(cur+1)%pairLines39.length],'Shadowing');
  break}
 case 'pronRate21':if(pronSpeeds21.includes(+v))setPronRate21(+v);break;
 case 'shadowZipa21':if(item&&item.id===v&&item.mode==='shadow'&&!target21(item.phone21)&&canPlay(item)){shadowZipaBusy21=item.id;render(false);send('shadowZipa',{id:item.id});}break;
 case 'lab21':clearSound();go('lab21');break;
 case 'choosePhone21':startPhone21(+v);break;
 case 'livePhone21':if(target21(+v)){const pair=phonePair21(+v);clearSound();startVoice28(2,pair[0]+' and '+pair[1]);}break;
 case 'focus21':{
  const m=item?.match21;
  if(m?.score!=null&&target21(item.phone21)&&canPlay(item))send('play',{id:item.id,speed:.75,from21:m.start,to21:m.end});
  break}
 case 'hearPhone21':if(target21(+v)){clearSound();send('speak',{text:phonePair21(+v)[+v%2],rate:pronRate21,offline31:true});render(false)}break;
 case 'video21':showVideo21();break;
 case 'resumeVideo21':case 'pickVideo21':hide();clearSound();send(a==='pickVideo21'?'video21':'resumeVideo21');break;
 case 'withVoices21':{
  const ids=state.log.filter(r=>r.audio&&r.keep).map(r=>r.id);
  if(!ids.length){toast('Keep a recording first.');break}
  sheet('Include '+ids.length+(ids.length===1?' recording?':' recordings?'), '<p>Your learning history and every kept recording will be encrypted with a new backup passphrase. Keep it safe. API keys and source videos are excluded.</p><small>Leave Cadence open until saving finishes. Use a new file with enough free space.</small>',
    btn('bundle21','Create audio backup','btn','lock')+btn('dismiss','Cancel','btn alt'));break}
 case 'bundle21':{
  const ids=state.log.filter(r=>r.audio&&r.keep).map(r=>r.id);
  if(!ids.length||!persist())break;
  transferring=true;sheet('Audio backup','<p>Choose a new file. Keep Cadence open while the backup is being written.</p>');
  send('bundle21',{ids});break}
 default:return false;
 }
 return true;
}
const pairLines39=[
 'The ship carried six sheep across the bay.','The bed was fine, but the pillow was bad.',
 'Pull the cover over the pool.','Put the cap beside the cup.',
 'I live nearby, so I can leave later.','The light stayed on until late.',
 'My coat got caught in the door.','Turn right at the light.',
 'The tin has a thin lid.','Take a sip as the ship leaves.',
 'The vine produces grapes for wine.','The fan is inside the van.',
 'Pat picked up the bat.','The goat chewed my coat.',
 'Rice prices rise in summer.','Put the bag in the back.',
 'I found a seed on my seat.','Is it a sin to sing this loudly?'
];
function practiceBank39(){
 return section('Guided practice')+list(
   line('Mouth and tongue guide','Listen and practise the shape','mic','studioLesson','sound')+
   line('Word stress','Find the strong syllable','sound','studioLesson','stress')+
   line('Connected speech','Copy short groups of words','chat','studioLesson','link')+
   line('Sound match','Choose what you hear','ear','studioGame','match')+
   line('Odd sound out','Find the different word','shuffle','studioGame','odd'));
}
function pronCheckedTakes21(){
 return state.log.filter(r=>r.mode==='shadow'&&!r.flagged&&(r.zipa21?.ipa||target21(r.phone21)&&r.match21?.score!=null))
  .sort((a,b)=>b.time-a.time).slice(0,16);
}
function pronRecommendations21(takes=pronCheckedTakes21()){
 const sounds=new Map();
 for(const row of takes){
  const r=pronTake21(row),byTake=new Map();
  if(target21(r.phone21)){
   const n=r.phone21,m=r.match21,pair=phonePair21(n);
   const sound=typeof zipaPhones==='function'?zipaPhones(pair[2+n%2]).join(''):pair[2+n%2];
   if(Number.isInteger(m?.votes)){
    if(m.score<50&&m.votes<=2)byTake.set(sound,{word:pair[n%2],status:'practice',pair:n});
    if(m.score>50&&m.votes>=4)byTake.set(sound,{word:pair[n%2],status:'match',pair:n});
   }
  }else{
   for(const word of pronAligned21(r)?.words||[]){
    for(const phone of word.phones){
     if(!phone.expected||!['practice','match'].includes(phone.status))continue;
     const {expected,heard,status}=phone;
     const pair=phone.kind==='substitution'?pairs21.findIndex(candidate=>{
      const a=zipaPhones(candidate[2]).join(''),b=zipaPhones(candidate[3]).join('');
      return a===expected&&b===heard||b===expected&&a===heard;
     }): -1;
     const previous=byTake.get(expected);
     if(!previous||status==='practice'&&(previous.status==='match'||pair>=0&&previous.pair<0)){
      byTake.set(expected,{word:word.word,status,pair:pair<0?-1:2*pair+Number(zipaPhones(pairs21[pair][3]).join('')===expected)});
     }
    }
   }
  }
  for(const [sound,evidence] of byTake){
   if(!sounds.has(sound))sounds.set(sound,{sound,...evidence,count:0,pairs:new Map()});
   const sample=sounds.get(sound);
   if(evidence.status==='practice'){
    sample.count++;
    if(target21(evidence.pair))sample.pairs.set(evidence.pair,(sample.pairs.get(evidence.pair)||0)+1);
   }
  }
 }
 return [...sounds.values()].filter(sample=>sample.status==='practice').map(sample=>({
  ...sample,pair:[...sample.pairs].sort((a,b)=>b[1]-a[1])[0]?.[0]??-1
 })).sort((a,b)=>b.count-a.count);
}
function pronRecommendationRow21(sample,showPair=false){
 const n=sample.pair,pair=target21(n)?phonePair21(n):null;
 const heading=pair&&showPair?pair.slice(0,2).join(' · '):'/'+sample.sound+'/ in '+(pair?pair[n%2]:sample.word);
 return line(heading,sample.count===1?'Suggested by a recent audio check':sample.count+' recent audio checks',
  'sound',pair?'pronDrill21':'pronDrillWord21',pair?n:sample.word);
}
function pronHistory21(){
 const takes=pronCheckedTakes21(),drills=pronRecommendations21(takes).slice(0,3);
 const focus=drills.length?section('Sounds to revisit')+list(drills.map(sample=>pronRecommendationRow21(sample)).join('')):'';
 return focus+(takes.length?more22('pronHistory21','Recent pronunciation checks',list(takes.slice(0,5).map(r=>line(
  target21(r.phone21)?phoneLabel21(r.phone21):r.heading||'Shadowing',fmt(r.time),'clock','history',r.id)).join(''))):'');
}
function standardShadow39(r){
 return r?.mode==='shadow'&&!r.flagged&&!target21(r.phone21)&&!r.video21&&!r.localClip&&!r.own&&
  !r.soundKey&&!Number.isInteger(r.twisterIdx21)&&!pairLines39.includes(r.text)&&!!r.text;
}
function shadowProgress39(r){
 if(!standardShadow39(r))return {};
 const aligned=pronAligned21(r),words=aligned?.words||[];
 const focus=words.find(w=>w.status==='practice');
 const paused=r.voice>0&&r.pauses>=2;
 const parts=chunks39(r.text,3);
 const shorter=(focus||paused)&&parts.length>1
  ?parts.find(part=>focus&&wordPractice39(part).includes(wordPractice39(focus.word)[0]))||parts[0]:'';
 const faster=aligned?.status==='match'&&!paused&&!handledShadowRate39.has(r.id)?pronSpeeds21[pronSpeeds21.indexOf(pronRate21)+1]:null;
 return {shorter,faster};
}
function nextShadow39(row){
 const r=row?pronTake21(row):null;
 const {shorter,faster}=shadowProgress39(r);
 if(shorter){
  startLine39(shorter,'Short phrase');
  return;
 }
 if(faster){
  pronRate21=faster;
  handledShadowRate39.add(r.id);
 }
 begin('shadow',{excludeLine:r?.text});
}
function shadowHub39(){
 const recent=state.log.filter(r=>r.mode==='shadow'&&!target21(r.phone21)&&!r.flagged).slice(0,5);
 return header('Shadowing coach')+'<article class="coach">'+eyebrow('Listen and repeat')+
  '<h1>Follow the rhythm</h1><p>Copy a short line at your level.</p>'+
  btn('startShadow39','Start shadowing','btn lime','play')+'</article>'+
  list(line('Use your own sentence','Type or paste a line','book','custom39')+
   line('Shadow a video','Repeat a clip from your phone','play','video21'))+
  more22('shadowFocus','Rhythm exercises',list(
   line('Connected speech','Join words smoothly','sound','studioLesson','link')+
   line('Word stress','Find the strongest beat','mic','studioLesson','stress')))+
  (recent.length?more22('shadowRecent','Recent attempts',list(recent.map(r=>line(r.heading||'Shadowing',fmt(r.time),'clock','history',r.id)).join(''))):'');
}
function startLine39(text,heading){
 if(!text)return;
 begin('shadow',{seconds:30,override:{text,heading,prompt:'Listen, then echo the line. Match the pauses and stress.',hint:[],slot:-1,prep:0}});
}
function chunks39(text,maxWords=5){
 const parts=[];
 for(const word of text.trim().split(/\s+/)){
  if(!parts.length||/[,.!?;]$/.test(parts[parts.length-1])||parts[parts.length-1].split(' ').length>=maxWords)parts.push(word);
  else parts[parts.length-1]+=' '+word;
 }
 return parts;
}
function wordPractice39(text){
 const words=text.match(/[\p{L}]+(?:['’][\p{L}]+)*/gu)||[];
 return [...new Set(words.map(w=>w.toLowerCase()))];
}
function listen39(text){
 return '<details class="chunks39"><summary>Listen phrase by phrase</summary>'+
  chunks39(text).map((part,i)=>btn('chunk39',esc(part),'soft','sound',i)).join('')+'</details>'+
 '<details><summary>Practise a word</summary><div class="tools playback">'+wordPractice39(text).map((w,i)=>btn('word39',esc(w),'soft','sound',i)).join('')+'</div></details>';
}
function validPitch39(p){
 return Array.isArray(p)&&p.length<=72&&p.every(n=>Number.isInteger(n)&&(n===0||n>=69&&n<=422));
}
function finishPitch39(v){
 if(!v||!validPitch39(v.pitch))return;
 const index=state.log.findIndex(r=>r.id===v.id&&r.mode==='shadow'&&!target21(r.phone21));
 if(index<0)return;
 let r=state.log[index];
 if(compactRows.has(r)){
  const full=read20(r);
  if(!full||full.id!==r.id||compactRows.has(full))return;
  if(item===r)item=full;
  state.log[index]=r=full;
 }
 change20(r,{pitch39:v.pitch});
 if(page==='report'&&item===r&&!$('layer').innerHTML)render(false);
}
function pitch39(r,label="Your pitch"){
 if(!validPitch39(r.pitch39))return canPlay(r)?btn('pitch39','Check pitch offline','soft','sound'):'';
 const p=r.pitch39,voice=p.filter(Boolean).sort((a,b)=>a-b);
 if(voice.length<2)return '<p>Too little clear pitch to plot. Try a quieter room and speak at a comfortable volume.</p>';
 const middle=voice[Math.floor(voice.length/2)];
 const points=p.map((hz,i)=>[8+304*i/(p.length-1),50-Math.max(-40,Math.min(40,60*Math.log2(hz/middle)))]);
 const path=points.map(([x,y],i)=>p[i]?(p[i-1]?'L':'M')+x+' '+y+' ':'').join('');
 return '<h3>'+esc(label)+'</h3><svg role="img" aria-label="Pitch over time, median '+middle+' hertz" viewBox="0 0 320 100" width="100%">'+
  '<path d="M8 50H312" stroke="currentColor" opacity=".25" stroke-dasharray="4 5"/>'+
  '<path d="'+path+'" stroke="var(--teal)" stroke-width="3" fill="none"/>'+
  points.map(([x,y],i)=>p[i]?'<circle cx="'+x+'" cy="'+y+'" r="2" fill="var(--teal)"/>':'').join('')+
  '</svg><small>Median '+middle+' Hz · Gaps mean no reliable pitch. Listen for where your voice rises and falls.</small>';
}
function shadowReview39(r){
 const nextAct=Number.isInteger(r.twisterIdx21)||r.soundKey||pairLines39.includes(r.text)?'nextPron21':'nextShadow39';
 const {shorter,faster}=shadowProgress39(r);
 const nextHint=shorter?'Next line uses a shorter phrase.':faster?'Next line starts at '+faster+'×. You can change the speed.':'';
 return '<div class="pronHero21 shadowStage39">'+
  '<h2 class="prompt">'+esc(r.text||r.prompt)+'</h2>'+
  pronDock21(r,{coachAct:'reference39',nextAct,nextVal:r.id,nextLabel:shorter?'Practise a shorter phrase':'Next drill'})+
  (nextHint?'<small class="shadowNextHint39">'+nextHint+'</small>':'')+
  (canPlay(r)&&!r.keep?'<div>'+btn('retain','Keep audio','link','tick')+'<small>Unsaved audio is removed when you leave.</small></div>':'')+
  '</div>'+shadowZipaCard21(r);
}
function shadowDetails39(r){
 const earlier=state.log.find(t=>!t.flagged&&t.id!==r.id&&t.time<r.time&&t.mode==='shadow'&&!target21(t.phone21)&&(t.id===r.parent||t.text&&t.text===r.text));
 return firstTakeComparison21(r)+more22('playTools39','Playback and speed',speedBar21()+
   listen39(r.text||r.prompt)+shadowZipaCard21(r,true))+
  more22('deliveryTools39','Pitch and timing',
  metrics([[clock(r.seconds),'Recorded'],[clock(r.voice),'Speech ≈'],[r.pauses,'Long pauses']])+pitch39(r)+
  (referencePitch39.has(r)?pitch39({pitch39:referencePitch39.get(r)},'Reference pitch'):'<small>Play Reference to see its pitch when your offline voice supports it. Compare the shape at your own pace.</small>')+
  (earlier?dataLine('Long pauses · earlier → now',earlier.pauses+' → '+r.pauses)+(earlier.pitch39?.length?more22('previous39','Earlier pitch',pitch39(earlier,'Previous take')):''):'')+
  '<p>'+(!r.voice?'Check your microphone and repeat the whole line.':r.pauses?'Try linking the words within each phrase. Pause between ideas.':'Choose one important word and give it a little more emphasis.')+'</p>');
}
