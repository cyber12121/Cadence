'use strict';
let scoring21='',videoAvailable21=false;
const target21=n=>Number.isInteger(n)&&n>=0&&n<pairs21.length*2;
const phonePair21=n=>pairs21[n>>1];
const phoneLabel21=n=>phonePair21(n)[n%2]+'  /'+phonePair21(n)[2+n%2]+'/';
function soundLab21(){
 return header('Sound pairs')+'<h1>Hear the difference</h1><p>Choose a sound. Listen to both words, then record one word at a time.</p>'+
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
 prompt:'Say “'+word+'” once, then tap Finish.',hint:[],prep:0,slot:-1}});
}
function soundSetup21(l){
 const n=l.phone21;
 return header('Sound pairs')+'<div class="sessionBody"><article class="coach">'+eyebrow('Target sound')+
 '<h1>'+esc(phoneLabel21(n))+'</h1><p>'+esc(phonePair21(n)[4])+'</p></article>'+
 section('Listen and compare')+'<div class="tools playback">'+[n,n^1].map(k=>btn('hearPhone21',esc(phoneLabel21(k)),'soft','sound',k)).join('')+'</div>'+
 '<p>In a quiet room, pause briefly before and after the word. Record at least one second.</p>'+
 btn('choosePhone21','Switch to '+esc(phonePair21(n)[1-n%2]),'link','refresh',n^1)+
 btn('livePhone21','Compare with Gemini Live','link','sound',n)+'</div>'+
 '<div class="sessionActions">'+btn('start','Record one word','btn','mic')+'<small>Offline · Up to 10 seconds</small></div>';
}
function cleanMatch21(m){
 if(!m)return null;
 if(typeof m.issue==='string'&&m.issue.trim())return {issue:clean20(m.issue,180)};
 if(!Number.isInteger(m.score)||m.score<0||m.score>100||!Number.isInteger(m.votes)||m.votes<0||m.votes>6||
  !Number.isInteger(m.start)||!Number.isInteger(m.end)||m.start<0||m.end<=m.start||m.end>16000)return null;
 return {score:m.score,votes:m.votes,start:m.start,end:m.end};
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
 const last=previous.find(canPlay);
 const result=!m?'<p>'+(scoring21===r.id?'Comparing the recording…':'Record again for a new comparison.')+'</p>':m.issue?'<p>'+esc(m.issue)+'</p>':
 '<article class="coach">'+eyebrow('Acoustic match · '+esc(word))+'<h1>'+m.score+' / 100</h1><p>Closer to “'+esc(m.score>=50?word:other)+'” · '+m.votes+' of 6 reference comparisons favoured “'+esc(word)+'”.</p></article>'+
 (previous.length?'<small>Earlier matches, newest first · '+previous.map(t=>t.match21.score).join(' · ')+'</small>':'');
 return header('Sound check',btn('done','Done','link'))+'<h1>'+esc(phoneLabel21(n))+'</h1>'+result+
 (canPlay(r)?'<div class="tools playback">'+playBtn(r,'My voice')+
 (m?.score!=null&&playing!==r.id?btn('focus21','Slow /'+esc(phonePair21(n)[2+n%2])+'/','soft','play'):'')+(last?playBtn(last,'Earlier take'):'')+btn('retain',r.keep?'Saved':'Keep audio','soft',r.keep?'tick':'')+'</div>':'')+
 box('<p>'+esc(phonePair21(n)[4])+'</p><div class="tools playback">'+[n,n^1].map(k=>btn('hearPhone21',esc(phonePair21(k)),'soft','sound',k)).join('')+'</div>')+
 btn('choosePhone21','Try again','btn','mic',n)+btn('choosePhone21','Try '+esc(other),'btn alt','refresh',n^1)+
 btn('livePhone21','Check with Gemini Live','link','sound',n)+
 btn('lab21','Other sound pairs','link','book')+
 '<details><summary>How the match works</summary><p>Cadence compares the sound pattern with both words using six reference takes. Cadence aligns your word to both sets of references. The estimated sound region carries extra weight. Slow replay plays it twice with a little context. A score near 50 is ambiguous. This cannot certify pronunciation or identify every other word. It never changes your CEFR level.</p></details>'+
 takeMenu20(r)+btn('remove','Delete this session','link negative');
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
 case 'lab21':clearSound();go('lab21');break;
 case 'choosePhone21':startPhone21(+v);break;
 case 'livePhone21':if(target21(+v)){const pair=phonePair21(+v);clearSound();startVoice28(2,pair[0]+' and '+pair[1]);}break;
 case 'focus21':{
  const m=item?.match21;
  if(m?.score!=null&&target21(item.phone21)&&canPlay(item))send('play',{id:item.id,speed:.75,from21:m.start,to21:m.end});
  break}
 case 'hearPhone21':if(target21(+v)){clearSound();send('speak',{text:phonePair21(+v)[+v%2]});render(false)}break;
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
