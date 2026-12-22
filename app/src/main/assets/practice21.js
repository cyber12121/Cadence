'use strict';
let scoring21='',videoAvailable21=false,pronRate21=1,shadowZipaBusy21='';
const referencePitch39=new WeakMap();
const pronAlignment21=new WeakMap();
const compactPron21=new WeakMap();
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
function twisterHub21(){
 const items=typeof tongueTwisters28!=='undefined'?tongueTwisters28:[];
 return header('Tongue twisters')+
  '<p class="twisterIntro21">Choose a line. Listen, record and compare your sounds offline with ZIPA.</p>'+
  list(items.map((t,i)=>{
   const lines=readPronLines(t.text);
   return line(lines[0]||t.text,[t.sound,lines.length===1?'1 line':lines.length+' lines'].filter(Boolean).join(' · '),'sound','startTwister21',i);
  }).join(''));
}
function startTwisterOffline21(i,part=0){
 const items=typeof tongueTwisters28!=='undefined'?tongueTwisters28:[];
 const t=items[i];
 if(!t)return;
 const lines=readPronLines(t.text);
 if(!lines[part])return;
 begin('shadow',{seconds:30,override:{text:lines[part],twisterPart21:part,heading:'Tongue twisters',twisterIdx21:i,soundKey:t.sound||'',
  prompt:'Say this line clearly, then tap Stop.',hint:[],slot:-1,prep:0}});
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
 return z?.ipa?more22('soundDetails21','ZIPA pronunciation check',body):body+act;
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
 const words=r.flagged?[]:pronAligned21(r)?.words||[];
 const focusIndex=words.findIndex(w=>w.status==='practice'); const focus=focusIndex>=0?words[focusIndex]:null;
 const change=focus?.phones.find(p=>p.status==='practice'&&p.expected&&p.tip);
 const prompt=change?'<p><b>'+esc(focus.word)+' · Try /'+esc(change.expected)+'/</b>'+
  (change.heard?' instead of /'+esc(change.heard)+'/':'')+'</p><p>'+esc(change.tip)+'</p><div class="tools playback">'+btn('pronHear21','Hear coach','soft','sound',focusIndex)+btn('pronRetry21','Record this word','soft','mic',focusIndex)+'</div>':'';
 return '<div class="pronComparison21">'+prompt+
  (partial?'<p>Only part of this take was analysed. Record a shorter line to compare individual words.</p>':'')+
  '<details><summary>Sounds detected offline</summary><p class="ipa39">['+esc(ipa)+']</p>'+
  '<small>Estimated with ZIPA-CR Small. Accent and recording quality can affect this result. CC BY 4.0.</small></details></div>';
}
function pronTips21(words=[]){
 const picks=[];
 for(const [index,w] of (words||[]).entries()){
  if(w.status!=='practice')continue;
  const p=w.phones.find(p=>p.status==='practice'&&p.expected&&p.tip&&!picks.some(t=>t.expected===p.expected));
  if(p)picks.push({index,word:w.word,expected:p.expected,tip:p.tip});
  if(picks.length===2)break;
 }
 return picks;
}
function pronWordSheet21(r,w,index){
 const phones=w.phones||[];
 const tips=new Map(pronTips21(pronAligned21(r)?.words).filter(p=>p.index===index).map(p=>[p.expected,p.tip]));
 const rows=phones.map(p=>'<tr class="'+p.status+'"><td>'+esc(p.expected||'—')+'</td><td>'+esc(p.heard||'—')+'</td><td>'+
  (pronWordStatus21[p.status]||'Unclear')+'</td></tr>').join('');
 sheet(w.word,
  syllables21(w.word,true)+'<small>Offline sound estimates</small>'+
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
function soundSetup21(l){return pronStage(l,'ready')}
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
function action21(a,v){
 switch(a){
 case 'startShadow39':nextShadow39(state.log.find(row=>row.mode==='shadow'&&standardShadow39(pronTake21(row))));break;
 case 'nextShadow39':if(page==='report'&&item?.mode==='shadow')nextShadow39(item);break;
 case 'shadow39':go('shadow39');break;
 case 'linePair39':if(target21(+v))startLine39(pairLines39[(+v)>>1],phonePair21(+v).slice(0,2).join(' · '));break;
 case 'custom39':go('coach21');pronPanel={screen:'free'};render(false);break;
 case 'shadowRetell':{
  const row=item?.listening?item:null;
  const passage=row&&listeningBank[C.levels.indexOf(row.level)]?.[row.listening.index];
  if(passage?.[0])begin('shadow',{seconds:60,override:{text:passage[0],heading:'Shadow this story',
   prompt:'Listen, then echo the story. Match the rhythm and stress.',hint:[],prep:0,slot:-1}});
  break}
 case 'word39':{
  const r=page==='setup'?lesson:item;
  if(r?.mode!=='shadow')break;
  const word=wordPractice39(r.text||r.prompt)[+v];
  if(!word)break;
  clearSound();send('speak',{text:word,rate:pronRate21,offline31:true});
  const index=pairs21.flatMap(p=>p.slice(0,2)).indexOf(word);
  sheet(word,(syllables21(word,true)||btn('repeatWord39','Listen again','soft','sound',v))+(index>=0?box(esc(phonePair21(index)[4]))+btn('choosePhone21','Practise /'+esc(phonePair21(index)[2+index%2])+'/','btn','mic',index):btn('recordWord39','Record this word','btn','mic',v)),btn('dismiss','Back to line','link'));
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
  const part=a==='chunk39'?chunks39(text)[+v]:r.text;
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
 case 'nextPron21':{
  if(!item)break;
  if(target21(item.phone21)){startPhone21((item.phone21+1)%(pairs21.length*2));break}
  if(Number.isInteger(item.twisterIdx21)&&typeof tongueTwisters28!=='undefined'){
   const i=item.twisterIdx21,next=item.twisterPart21+1;
   if(readPronLines(tongueTwisters28[i]?.text||'')[next])startTwisterOffline21(i,next);
   else startTwisterOffline21((i+1)%tongueTwisters28.length);
   break
  }
  if(item.soundKey&&typeof soundLessons!=='undefined'){
   const idx=soundLessons.findIndex(s=>s[0]===item.soundKey);
   if(idx>=0){startSoundLesson((idx+1)%soundLessons.length);break}
  }
  const cur=pairLines39.indexOf(item.text);
  startLine39(pairLines39[(cur+1)%pairLines39.length],'Shadowing');
  break}
 case 'shadowZipa21':if(item&&item.id===v&&item.mode==='shadow'&&!target21(item.phone21)&&canPlay(item)){shadowZipaBusy21=item.id;render(false);send('shadowZipa',{id:item.id});}break;
 case 'lab21':clearSound();go('lab21');break;
 case 'choosePhone21':startPhone21(+v);break;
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
 return {shorter};
}
function nextShadow39(row){
 const r=row?pronTake21(row):null;
 const {shorter}=shadowProgress39(r);
 if(shorter){
  startLine39(shorter,'Short phrase');
  return;
 }
 begin('shadow',{excludeLine:r?.text});
}
function shadowHub39(){
 return GuidedShadow.view() || header('Shadowing')+GuidedShadow.lessons()+
  section('More practice')+list(line('Try a practice line','Adapted to your last take','sound','startShadow39')+
   line('Use your own sentence','Type or paste a line','book','custom39')+
   line('Shadow a video','Repeat a clip from your phone','play','video21'));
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
// A dictionary model for listening practice, independent of the learner's recording.
function syllables21(text,inline=false){
 if(!text||typeof syllableGuide21!=='function')return '';
 const words=wordPractice39(String(text));
 const rows=[],single=[];
 for(const word of words){
  const parts=syllableGuide21(word);
  if(!parts)continue;
  const sounds=parts.map((p,i)=>
   '<details class="sylPart21"><summary'+(p.strong?' class="sylStrong21"':'')+
   ' aria-label="'+esc('Syllable '+(i+1)+', '+p.hint+(p.strong?', stressed':''))+'">'+esc(p.hint)+'</summary>'+
   '<div><b>/'+esc(p.ipa)+'/</b> '+esc(p.tip)+'</div></details>').join('');
  const audio=btn('sylSlow21','Slow','link','sound',word)+btn('sylHear21','Normal','link','sound',word);
  const group=parts.length===1?single:rows;
  group.push('<div class="sylRow21"><div class="sylHead21"><b>'+esc(word)+'</b><div role="group" aria-label="'+
   esc('Play '+word)+'">'+audio+'</div></div><div class="sylParts21">'+sounds+'</div></div>');
 }
 if(!rows.length&&!single.length)return '';
 const shortWords=single.length&&rows.length?'<details class="sylFold21"><summary>One-syllable words</summary>'+single.join('')+'</details>':single.join('');
 const guide='<div class="sylGuide21"><small>Approximate sounds. '+(rows.length?'Emphasise the part in capitals. ':'')+
  'Tap a part for IPA and a vowel tip.</small>'+rows.join('')+shortWords+'</div>';
 return inline?guide:'<details class="sylFold21"><summary>Syllables &amp; stress</summary>'+guide+'</details>';
}
function playSyllableWord21(a,word){
 if(a!=='sylSlow21'&&a!=='sylHear21')return false;
 if(typeof word==='string'&&/^[a-z]+(?:['’][a-z]+)*$/.test(word)&&syllableGuide21(word)){
  clearSound();
  send('speak',{text:word,rate:a==='sylSlow21' ? 0.68 : 1,offline31:true});
 }
 return true;
}
function listen39(text){
 if(!/\p{L}[\s\S]*\s+\S*\p{L}/u.test(text))return '';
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
function pronPitchPanel21(r){
 const user=r.pitch39,coach=referencePitch39.get(r);
 const usable=p=>validPitch39(p)&&p.filter(Boolean).length>1;
 if(!usable(user))return '';
 const trace=(values,color,dash)=>{
  const voiced=values.filter(Boolean).sort((a,b)=>a-b),mid=voiced[Math.floor(voiced.length/2)];
  const path=values.map((hz,i)=>hz?(values[i-1]?'L':'M')+(4+292*i/(values.length-1))+' '+(42-Math.max(-36,Math.min(36,60*Math.log2(hz/mid)))):'').join(' ');
  return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'"/>';
 };
 return '<div class="gr pronPitch"><figure><figcaption>Pitch <small>'+(usable(coach)?'━ Coach　':'')+'┄ You</small></figcaption>'+
  '<svg viewBox="0 0 300 84" role="img" aria-label="Relative pitch over time. Gaps indicate unclear audio.">'+
  '<path d="M0 42H300" stroke="#52607e"/>'+(usable(coach)?trace(coach,'#9dabff','none'):'')+trace(user,'#ff987c','6 5')+'</svg>'+
  (!usable(coach)&&r.text?'<small>Play Coach to compare pitch when supported.</small>':'')+'</figure></div>';
}
// PronView owns the visible screen. Native recording, permissions and history
// still use the same setup / record / report lifecycle as other lessons.
let pronPanel=null,pronQueue=null,discardPronTake=false;
function pronCoach21(){
 if(pronPanel)return window.PronView.render(pronPanel);
 return window.PronView.render({screen:'hub',itemId:'daily',offerAssessment:true,
  cue:'Choose a sound and practise it in words and sentences.'});
}
function pronSkills(){
 sheet('All skills',list(line('Sound pairs','Compare similar words','ear','lab21')+
  line('Tongue twisters','Practise clear speech','sound','twisterHub21'))+
  practiceBank39(),btn('dismiss','Close','link'));
}
function pronStage(r,phase,feedback=''){
 const review=phase==='review',active=phase==='recording',pair=target21(r.phone21);
 const text=r.text||r.prompt,playable=review&&canPlay(r);
 const queued=pronQueue&&pronQueue.lesson===lesson&&(!review||pronQueue.take===r);
 const q=queued?window.PronSession.view(pronQueue.state):null;
 const m=pair&&r.match21?cleanMatch21(r.match21):null;
 const model={screen:q?.skill==='assessment'?'assessment':'practice',
  skill:q?.skill||(pair?'pairs':r.video21?'video':Number.isInteger(r.twisterIdx21)?'twisters':'shadowing'),
  itemId:q?.itemId||'take',prompt:text,phase,progress:q?.progress,canReplay:playable,
  cue:review?'Compare your recording with Coach, then retry or continue.':
   pair?phonePair21(r.phone21)[4]:Number.isInteger(r.twisterIdx21)?'Start slowly. Keep '+(r.soundKey||'each sound')+' clear as you speed up.':q?.cue||'Listen to Coach, then repeat.'};
 if(Number.isInteger(r.twisterPart21)&&typeof tongueTwisters28!=='undefined'){
  const total=readPronLines(tongueTwisters28[r.twisterIdx21]?.text||'').length;
  if(total)model.progress={current:r.twisterPart21+1,total,completed:r.twisterPart21};
 }
 let extra='',zipaScore=null;
 if(active){
  extra='<div class="psListening"><span>Double-tap mic to stop</span><small id="vadHint" role="status">Listening for your voice</small>'+recordCaption20()+'</div>';
  model.meter='<div class="psCaptureMeter"><span id="time">'+clock(r.seconds-(met?.seconds||0))+'</span><div id="waveform" aria-hidden="true">'+
   '<i></i>'.repeat(36)+'</div>'+btn('pause',paused?'Resume':'Pause','link',paused?'play':'pause')+'</div>';
 }else if(!review){
  const guide=syllables21(pair?phonePair21(r.phone21)[r.phone21%2]:r.text,true);
  extra=more22('listenOptions39',guide?'Syllables & practice settings':'Practice settings',guide+videoLink21(r)+(r.localClip?clipControls8(r):'')+pronFinishControl()+(pair?
   btn('hearPhone21','Hear '+esc(phonePair21(r.phone21)[1-r.phone21%2]),'soft','sound',r.phone21^1)+
   btn('choosePhone21','Switch word','link','refresh',r.phone21^1):
   (r.text?listen39(text):'')));
 }else{
  const checking=pair?scoring21===r.id:shadowZipaBusy21===r.id;
  if(!r.text&&!pair)model.cue='Play your take and compare it with the original audio.';
  if(pair)model.cue=m?.issue||(!m?(checking?'Comparing your recording…':'Listen and compare.'):m.score==null?'Listen and compare.':
   'Acoustic match estimate · '+(m.score===50?'No clear match':'Closer to “'+phonePair21(r.phone21)[m.score>50?r.phone21%2:1-r.phone21%2]+'”'));
  const shorter=!queued&&!pair&&shadowProgress39(r).shorter;
  const actions=(shorter?'<small class="shadowNextHint39">Next line uses a shorter phrase.</small>':'')+
   (playable&&!r.keep?btn('retain','Keep audio','link','tick'):'')+
   (pair?btn('choosePhone21','Switch word','link','refresh',r.phone21^1)+
    btn('linePair39','Practise both in a sentence','soft','book',r.phone21):
    (r.text?listen39(r.text):'')+videoLink21(r)+shadowZipaCard21(r,true))+
   firstTakeComparison21(r)+feedback+takeMenu20(r,true)+btn('remove','Delete this session','link negative');
  extra=(pair&&!checking?btn('pronTip','Coach tip','link','sound'):'')+(checking?'<p role="status">Checking sounds…</p>':'')+
   (!checking&&!r.flagged?(pair?(m?.ipa?more22('soundDetails21','ZIPA · Detected sounds','<p class="ipa39">'+esc(m.ipa)+'</p><small>Offline sound estimate · ZIPA-CR Small · CC BY 4.0</small>'):'<small>ZIPA sound detail unavailable for this take.</small>'):shadowZipaCard21(r)):'')+
   (!pair&&r.zipa21?.truncated?'<small>Only part of the recording was clear. Try a shorter line.</small>':'')+
   (!pair&&!r.flagged?pronPitchPanel21(r):'')+
   syllables21(pair?phonePair21(r.phone21)[r.phone21%2]:r.text)+
   more22('takeOptions39','Playback & session',actions);
  if(pair&&m?.score!=null&&!r.flagged&&!checking)zipaScore=m.score;
  if(!pair&&!r.flagged&&r.zipa21?.ipa&&shadowZipaBusy21!==r.id){
   zipaScore=pronScore21(r);
   model.cue=!r.text?'ZIPA detected sounds. A reference line is needed for a match.':zipaScore==null?'No reliable sound match. Listen and compare, or retry a shorter line.':'ZIPA sound match · Tap a word to compare sounds.';
  }

 }
 const words=review&&!r.flagged&&(pair?scoring21!==r.id&&m?.ipa:shadowZipaBusy21!==r.id&&!r.zipa21?.truncated&&r.zipa21?.ipa)?pronAligned21(r)?.words:null;
 const tips=pronTips21(words);
 if(!pair&&zipaScore!=null){
  model.cue=tips.length?'Tap a highlighted word for a coach tip.':zipaScore===100?'Listen back for rhythm and stress.':'Tap a word to compare sounds.';
 }
 if(tips.length&&!pair)extra='<div class="grFocus">'+tips.map(t=>btn('pronWord21',esc(t.word)+' · /'+esc(t.expected)+'/','soft','',t.index)).join('')+'</div>'+extra;
 const marked=words?.length?'<div class="pronWords21'+(words.length===1?' singleWord21':'')+'">'+words.map((w,i)=>
  '<button class="pronWord21 '+w.status+'" data-a="pronWord21" data-v="'+i+'" aria-haspopup="dialog"><b>'+esc(w.word)+'</b>'+(words.length===1?'<span class="soundStrip21">'+w.phones.map(p=>'<span class="'+p.status+'">'+esc(p.expected||'+'+p.heard)+'</span>').join('')+'</span>':'')+'<small>'+(pronWordStatus21[w.status]||'Unclear')+'</small></button>').join('')+'</div>':'';
 return window.PronView.render(model,extra,marked,zipaScore);
}
function pronLine(){
 const view=window.PronSession.view(pronQueue.state);
 startLine39(view.prompt,view.skill==='assessment'?'Sound check':'Pronunciation');
 pronQueue.lesson=lesson;
 pronQueue.take=null;render();
}
function startPronSet(context){
 pronPanel=null;
 pronQueue={state:window.PronSession.initial({...context,screen:context.skill==='assessment'?'assessment':'practice'})};
 pronLine();
}
// Only accepted, complete recordings of the current assessment sentence qualify.
function assessmentAudio21(take,view){
 if(!take||take.flagged||take.text!==view.prompt||!take.zipa21?.ipa||
    take.zipa21.truncated||shadowZipaBusy21===take.id)return null;
 const aligned=pronAligned21(take);
 if(!aligned||aligned.status==='uncertain')return null;
 const known={'θ':'th','ɪ':'short-i','i':'long-ee','v':'v'};
 const observations=[];
 for(const word of aligned.words)for(const p of word.phones){
  if(!p.expected||p.status==='uncertain')continue;
  const soundId=known[p.expected]||'ipa-'+Array.from(p.expected,c=>c.codePointAt(0).toString(16)).join('-');
  observations.push({soundId,sound:p.expected,word:word.word,status:p.status,kind:p.kind});
 }
 return {source:'audio',validated:true,targetId:view.itemId,alignment:'reliable',observations};
}
function showPronResults21(state){
 const panel=window.PronSession.view(state);
 go('coach21');
 if(panel.screen==='hub')return;
 pronPanel={...panel,resultState:state};
 if(panel.items.length)pronPanel.cue=panel.screen==='strengths'?
  'These sounds matched in multiple recordings. Tap a word to practise it.':
  'ZIPA flagged these sounds more than once. Tap a word to try it again.';
 render();
}
function advancePronSet(){
 const ps=window.PronSession;
 let s=pronQueue.state;
 const itemId=ps.view(s).itemId,attemptId=item.id;
 const evidence=s.skill==='assessment'?assessmentAudio21(item,ps.view(s)):null;
 // A finished native take is the only input to queue advancement.
 for(const type of ['pronRecord','pronStop','captureReady',s.skill==='assessment'?'pronAccept':'pronNext'])
  s=ps.reduce(s,{type,itemId,attemptId,takeId:item.id,evidence});
 pronQueue.state=s;
 if(!ps.view(s).complete)return pronLine();
 if(s.skill==='assessment'){
  s=ps.reduce(s,{type:'pronNext',itemId:ps.view(s).itemId});
  showPronResults21(s);
 }else if(s.parent)showPronResults21(s.parent);
 else go('coach21');
}
function pronHostAction(a,v){
 if(playSyllableWord21(a,v))return true;
 if(a==='pronHistory'){
  const attempts=state.log.filter(r=>r.mode==='shadow'&&!r.flagged&&r.seconds>0);
  const guided=ShadowData.history(state.guidedAttempts);
  const entries=[...attempts,...guided].sort((a,b)=>b.time-a.time);
  const names={tea:'Ordering tea',train:'At the station',meeting:'Changing plans'};
  const recent=entries.slice(0,12).map(r=>!r.id&&names[r.lesson]?
   line(names[r.lesson],fmt(r.time)+' · Guided','sound','shadow39'):
   line(target21(r.phone21)?phoneLabel21(r.phone21):r.heading||r.title20||'Pronunciation',fmt(r.time),'mic','history',r.id)).join('');
  const focus=pronRecommendations21().slice(0,2);
  sheet('Pronunciation progress','<div class="gr grHistory">'+ShadowReview.activity(entries)+'</div>'+
   (focus.length?section('Sounds to revisit')+list(focus.map(sample=>pronRecommendationRow21(sample)).join('')):'')+
   (recent?section('Recent attempts')+list(recent):'<p>Record a take to start your history.</p>'),btn('dismiss','Close','link'));return true;
 }
 if(a==='pronDone'){
  if(page==='record')goBack();
  else if(page==='coach21')goBack();
  else if(page==='report'&&fromDay20)leaveReport20();
  else go(target21((page==='report'?item:lesson)?.phone21)?'lab21':'coach21');
  return true;
 }
 if(page==='coach21'){
  if(pronPanel?.resultState){
   const ps=window.PronSession,state=pronPanel.resultState;
   const cards=[...pronPanel.items,...pronPanel.moreItems];
   if(a==='pronCoach'){
    const card=cards.find(c=>c.id===v);
    if(card){clearSound();send('speak',{text:card.prompt,rate:pronRate21,offline31:true})}
    return true;
   }
   if(a==='pronNext'){
    showPronResults21(ps.reduce(state,{type:a,itemId:pronPanel.itemId}));return true;
   }
   if(a==='pronStart'&&cards.some(c=>c.examples.some(e=>e.id===v))){
    const child=ps.reduce(state,{type:a,itemId:v});
    if(child.parent){pronPanel=null;pronQueue={state:child};pronLine()}
    return true;
   }
  }
  if(a==='pronPaste'){
   const input=$('pronFreeInput');input.focus();
   const fallback=()=>toast('Touch and hold the text field to paste.');
   if(navigator.clipboard?.readText)navigator.clipboard.readText().then(text=>{
    if(input===$('pronFreeInput')){input.value=text.slice(0,1600);input.dispatchEvent(new Event('input',{bubbles:true}))}
   }).catch(fallback);else fallback();
   return true;
  }
  if(a==='pronNext'){pronPanel=null;render();return true}
  if(a!=='pronStart')return false;
  if(v==='skills')pronSkills();
  else if(v==='shadowing')go('shadow39');
  else if(v==='free'){pronPanel={screen:'free'};render()}
  else if(v==='assessment')startPronSet({skill:'assessment'});
  else if(v==='daily'){
   const s=window.PronSession.initial({skill:'daily'});
   pronPanel={...window.PronSession.view(s),screen:'focus',cue:'Choose a sound to practise.'};render();
  }else if(pronPanel?.focusOptions?.some(option=>option.id===v))startPronSet({skill:'daily',focusId:v.slice('pron-focus:'.length)});
  else if(pronPanel?.screen==='free'){
   const lines=readPronLines($('pronFreeInput').value.slice(0,1600));
   if(!lines.length||lines.some(l=>l.length>145))toast('Enter English words separated by spaces.');
   else startPronSet({skill:'free',targets:lines.map((prompt,i)=>({id:'line-'+i,prompt}))});
  }
  return true;
 }
 if(!['pronRecord','pronStop','pronDiscard','pronCoach','pronYou','pronNext','pronAccept','pronTip'].includes(a))return false;
 const report=page==='report',r=report?item:lesson;
 if(!r||r.mode!=='shadow')return false;
 const pair=target21(r.phone21);
 if(a==='pronTip'){
  sheet('Coach tip','<p>'+esc(pair?phonePair21(r.phone21)[4]:'Listen to the target, then record it again.')+'</p>',btn('dismiss','Close','btn'));
 }else if(a==='pronCoach'){
  if(pair)act('hearPhone21',String(r.phone21));
  else if(r.text)act('reference39');
  else if(r.video21)act(videoAvailable21?'resumeVideo21':'pickVideo21');
  else if(r.localClip&&!report)act('clipListen8');
  else toast('No reference audio for this take.');
 }
 else if(a==='pronYou'&&report&&canPlay(r))act('play',r.id);
 else if(a==='pronRecord'){
  clearSound();
  if(report){
   const queued=pronQueue?.take===r;
   if(pair){startPhone21(r.phone21);startRecord()}else retry(true);
   if(queued){pronQueue.lesson=lesson;render(false)}
  }else if(page==='setup')act('start');
 }else if(page==='record'&&(a==='pronStop'||a==='pronDiscard')){
  discardPronTake=a==='pronDiscard';finish();
 }else if(report&&(a==='pronNext'||a==='pronAccept')){
  if(pronQueue?.take===r&&pronQueue.lesson===lesson)advancePronSet();
  else action21(pair||Number.isInteger(r.twisterIdx21)||r.soundKey||pairLines39.includes(r.text)?'nextPron21':'nextShadow39',r.id);
 }
 return true;
}
