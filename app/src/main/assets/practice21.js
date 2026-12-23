'use strict';
let scoring21='',videoAvailable21=false,pronRate21=1,shadowZipaBusy21='';
const referencePitch39=new WeakMap();
const pronAlignment21=new WeakMap();
const compactPron21=new WeakMap();

function pronScore21(r){
 if(target21(r?.phone21)&&Number.isInteger(r?.match21?.score))return r.match21.score;
 const aligned=pronAligned21(r);
 if(!aligned||aligned.status==='uncertain')return null;
 if(Number.isInteger(aligned.score))return aligned.score;
 const phones=aligned.words.flatMap(w=>w.phones);
 if(!phones.length)return null;
 const matched=phones.filter(p=>p.kind==='match').length;
 return Math.round(100*matched/phones.length);
}
// Most recent earlier reliable take for the same target, used for improvement deltas.
function pronPreviousTake21(r){
 if(!r||r.flagged||!(r.seconds>0)||typeof state==='undefined'||!Array.isArray(state.log))return null;
 const pair=target21(r.phone21);
 if(!pair&&!r.text)return null;
 let prev=null;
 for(const row of state.log){
  if(!row||row.id===r.id||row.mode!=='shadow'||row.flagged||!(row.seconds>0))continue;
  if(!(row.time<r.time))continue;
  if(prev&&row.time<=prev.time)continue;
  const t=pronTake21(row);
  if(pair?t.phone21!==r.phone21:target21(t.phone21)||!t.text||t.text!==r.text)continue;
  if(!pair&&Number.isFinite(pronAligned21(r)?.score)!==Number.isFinite(pronAligned21(t)?.score))continue;
  const score=pronScore21(t);
  if(score==null)continue;
  prev={row:t,time:row.time,score};
 }
 return prev;
}
function pronDelta21(r,score=pronScore21(r)){
 if(score==null)return null;
 const prev=pronPreviousTake21(r);
 return prev?{score,previous:prev.score,delta:score-prev.score}:{score,previous:null,delta:null};
}
function pronGaugeSvg21(score){
 const pct=Math.max(0,Math.min(100,score));
 const color=pct>=90?'#22c55e':pct>=80?'#eab308':pct>=60?'#f97316':'#ef4444';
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
   const {id,time,seconds,mode,phone21,text,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21}=read20(row);
   take={id,time,seconds,mode,phone21,text,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21};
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
 const act=alive&&!busy?btn('shadowZipa21',z?.ipa?'Re-check sounds offline':'Check sounds offline','btn alt','sound',r.id):'';
 if(tools)return loops+(z?.ipa?act:'');
 if(busy)return '<p role="status" class="psCheckingNote">Checking sounds…</p>';
 if(z?.ipa)return '<div class="psHeardIpa" aria-label="Detected sounds">['+esc(z.ipa)+']</div>'+loops;
 if(z?.issue)return '<p role="status" class="psCheckingNote">'+esc(z.issue)+'</p>'+act;
 return act;
}
const pronWordStatus21={match:'Matched',practice:'Practise',uncertain:'Unclear'};
// ZIPA timestamps are CTC peaks. Play a little context around them, not an exact cut.
function pronTiming21(words,units){
 if(!units?.length||typeof zipaPhones!=='function')return;
 const rawMerged=[];
 for(let i=0;i<units.length;i++){
  const u=units[i],raw=u[0]||'',peak=u[1],energy=u[2];
  const conf=Number.isFinite(u[3])&&u[3]>=0&&u[3]<=1?u[3]:null;
  const dur=Number.isFinite(u[4])&&u[4]>0?u[4]:30;
  if(i+1<units.length&&(units[i+1][0]||'')==='˞'){
   const next=units[i+1];
   const nextConf=Number.isFinite(next[3])&&next[3]>=0&&next[3]<=1?next[3]:conf;
   const nextDur=Number.isFinite(next[4])&&next[4]>0?next[4]:30;
   for(const ph of zipaPhones(raw+'˞')){
    rawMerged.push({ph,peak,endPeak:next[1],energy:Math.max(energy,next[2]),
     conf:conf!==null&&nextConf!==null?(conf+nextConf)/2:(conf??nextConf),dur:dur+nextDur});
   }
   i++;continue;
  }
  for(const ph of zipaPhones(raw))rawMerged.push({ph,peak,endPeak:peak,energy,conf,dur});
 }
 if(!rawMerged.length)return;
 const phones=words.flatMap(w=>w.phones.filter(p=>p.heard&&!p.geminate));
 let pos=0;
 for(const p of phones){
  let matchedIdx=-1,matchedLen=0;
  for(let offset=0;offset<=4&&pos+offset<rawMerged.length;offset++){
   let acc='';
   for(let len=1;len<=4&&pos+offset+len<=rawMerged.length;len++){
    acc+=rawMerged[pos+offset+len-1].ph;
    if(acc===p.heard){matchedIdx=pos+offset;matchedLen=len;break;}
    if(acc.length>p.heard.length+1)break;
   }
   if(matchedIdx>=0)break;
  }
  if(matchedIdx<0)continue;
  const slice=rawMerged.slice(matchedIdx,matchedIdx+matchedLen);
  p.peak=slice[0].peak;
  p.endPeak=slice[slice.length-1].endPeak;
  p.energy=Math.max(...slice.map(s=>s.energy));
  const confs=slice.map(s=>s.conf).filter(n=>Number.isFinite(n));
  p.confidence=confs.length?confs.reduce((a,b)=>a+b,0)/confs.length:null;
  const durSum=slice.reduce((s,u)=>s+u.dur,0);
  p.duration=Math.max(30,durSum||p.endPeak-p.peak+30);
  pos=matchedIdx+matchedLen;
 }
 for(const w of words){
  if(w.status==='uncertain')continue;
  const timed=w.phones.filter(p=>p.heard&&Number.isFinite(p.peak)&&Number.isFinite(p.endPeak));
  if(!timed.length)continue;
  const clip=(a,b)=>[Math.max(0,a-100),Math.min(60000,b+150)];
  w.clip=clip(timed[0].peak,timed[timed.length-1].endPeak);
  for(const p of timed)p.clip=clip(p.peak,p.endPeak);
  const vowels=timed.filter(p=>/^[ɑæʌɔaɛɝeɪioʊuəɚ]/u.test(p.expected));
  if(w.stress&&vowels.length>=Math.max(2,w.stress)){
   for(const v of vowels)v.prominence=Math.round((v.energy+3*Math.log2(Math.max(30,v.duration||30)/120))*10)/10;
   const ranked=vowels.slice().sort((a,b)=>b.prominence-a.prominence);
   const energyRanked=vowels.slice().sort((a,b)=>b.energy-a.energy);
   if(w.status==='match'&&energyRanked[0].energy-energyRanked[1].energy>=4&&energyRanked[0].energy>-50)
    w.loudest=vowels.indexOf(energyRanked[0])+1;
   const gap=ranked[0].prominence-(ranked[1]?.prominence??0);
   const top=vowels.indexOf(ranked[0])+1;
   if((top!==w.stress||gap<2.5)&&ranked[0].energy>-55){
    const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
    const hint=guide?.[w.stress-1]?.hint?.toLowerCase()||'';
    if(hint)w.stressHint={expected:w.stress,heard:top,gap:Math.round(gap*10)/10,syllable:hint,
     message:'Try stressing the syllable \u201c'+hint+'\u201d'};
   }
  }
 }
}
function pronAligned21(r){
 if(!r)return null;
 const isPair=target21(r.phone21),ipa=isPair?r.match21?.ipa:r.zipa21?.ipa;
 const text=isPair?phonePair21(r.phone21)[r.phone21%2]:r.text;
 if(!text||!ipa||!isPair&&r.zipa21?.truncated||typeof alignZipa!=='function')return null;
 const units=isPair?r.match21?.units:r.zipa21?.units;
 const dictionaryReady=typeof zipaDictionaryRows!=='undefined';
 let entry=pronAlignment21.get(r);
 if(!entry||entry.text!==text||entry.ipa!==ipa||entry.units!==units||entry.dictionaryReady!==dictionaryReady){
  entry={text,ipa,units,dictionaryReady,result:alignZipa(text,ipa)};
  pronTiming21(entry.result.words,entry.units);
  if(typeof zipaScoreWords==='function'){
   const scored=zipaScoreWords(entry.result.words);
   entry.scoring=scored;
   if(entry.result.status!=='uncertain'&&scored.score!=null){
    entry.result.score=scored.score;
    entry.result.band=scored.band;
   }
  }
  if(isPair&&typeof zipaPairContrastCheck==='function'){
   const pDef=phonePair21(r.phone21),side=r.phone21%2;
   const check=zipaPairContrastCheck(entry.result.words,pDef[2+side],pDef[2+(1-side)],pDef[1-side],entry.result.score);
   entry.result.pairCheck=check;
   if(check.failed&&Number.isFinite(check.cappedScore)){
    entry.result.score=check.cappedScore;
    entry.result.band=typeof zipaBand==='function'?zipaBand(check.cappedScore):entry.result.band;
   }
  }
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
function pronSoundDelta21(prev,current){
 if(!Number.isFinite(prev)||!Number.isFinite(current))return '';
 const diff=current-prev;
 if(!diff)return '';
 return '<span class="psScoreDelta '+(diff>0?'is-up':'is-down')+'">'+(diff>0?'\u25b2 +':'\u25bc ')+Math.abs(diff)+'%</span>';
}
const pronSoundLabels21={
 'θ':'TH','ð':'TH','ɹ':'ER','ɚ':'ER','ɝ':'ER','ɪ':'IH','i':'EE','æ':'AE','ɛ':'EH','e':'EH',
 'ɑ':'AH','ɔ':'AW','ə':'uh','ʌ':'UH','ʊ':'OO','u':'UW','eɪ':'EY','aɪ':'AY','aʊ':'OW',
 'oʊ':'OH','ɔɪ':'OY','ʃ':'SH','ʒ':'ZH','tʃ':'CH','dʒ':'J','ŋ':'NG','j':'Y','ɡ':'G'
};
const pronPhoneSample21={
 'θ':'think','ð':'there','ɹ':'red','ɚ':'bird','ɝ':'bird','ɪ':'sit','i':'see','æ':'cat','ɛ':'bed','e':'bed',
 'ɑ':'hot','ɔ':'law','ə':'about','ʌ':'cup','ʊ':'book','u':'blue','eɪ':'say','aɪ':'my','aʊ':'now',
 'oʊ':'go','ɔɪ':'boy','ʃ':'she','ʒ':'vision','tʃ':'chair','dʒ':'job','ŋ':'sing','j':'yes','ɡ':'go',
 'p':'pen','b':'boy','t':'tea','d':'day','k':'key','f':'fan','v':'van','s':'sun','z':'zoo','h':'hat','m':'man','n':'no','l':'let','w':'wet'
};
function pronSoundLabel21(phone){
 if(!phone)return '';
 return pronSoundLabels21[phone]||phone.toUpperCase();
}
function pronBandClass21(score){
 if(!Number.isFinite(score))return '';
 return score>=90?' band-excellent':score>=80?' band-good':score>=60?' band-fair':' band-weak';
}
function pronBvCard21(action,label,iconName,val){
 return '<button class="psBvActionCard" type="button" data-a="'+action+'" data-v="'+esc(val)+'">'+
  '<span class="psBvCardIcon" aria-hidden="true">'+ic(iconName,18)+'</span>'+
  '<span class="psBvCardLabel">'+esc(label)+'</span>'+
  '<span class="psBvCardPlay" aria-hidden="true">'+ic('play',14)+'</span></button>';
}
function pronSoundRowHtml21(p,previous,wi,pi,playable,word){
 const key=wi+'-'+pi;
 const score=Number.isFinite(p.score)?Math.round(p.score):null;
 const bandCls=pronBandClass21(score);
 const delta=previous?.expected===p.expected?pronSoundDelta21(previous.score,score):'';
 const targetPhone=p.expected||p.heard||'';
 const rawTargetLabel=pronSoundLabel21(targetPhone);
 const rawHeardLabel=pronSoundLabel21(p.heard);
 const sameLabel=p.heard&&p.expected&&rawTargetLabel.toUpperCase()===rawHeardLabel.toUpperCase();
 const targetLabel=sameLabel?rawTargetLabel+' /'+targetPhone+'/':rawTargetLabel;
 const heardLabel=sameLabel?rawHeardLabel+' /'+p.heard+'/':rawHeardLabel;
 const targetBtn='<button class="psBvChipBtn" type="button" data-a="pronHearPhone21" data-v="'+esc(targetPhone)+'" aria-label="Hear Coach '+esc(targetLabel)+'"><b>'+esc(targetLabel)+'</b><span class="ipaSr"> /'+esc(targetPhone)+'/ </span>'+ic('sound',15)+'</button>';
 const heardChip=p.heard
  ?' <button class="psBvChipBtn is-heard" type="button" data-a="pronHearPhone21" data-v="'+esc(p.heard)+'" aria-label="Hear Coach '+esc(heardLabel)+'"><b>'+esc(heardLabel)+'</b><span class="ipaSr"> /'+esc(p.heard)+'/ </span>'+ic('sound',15)+'</button>'
  :'';
 const statusHtml=p.kind==='omission'?' <span class="psBvStatus is-miss">You missed this sound</span>'
  :p.kind==='insertion'?' <span class="psBvStatus is-sub">Extra</span>'+heardChip
  :p.kind==='substitution'?' <span class="psBvStatus is-sub">You said</span>'+heardChip
  :' <span class="psBvStatus is-ok">Clear</span>';
 const cards=[];
 if(p.status==='practice'){
  if(p.kind==='substitution'){
   cards.push(pronBvCard21('pronExplain21','Explain My Mistake','info',key));
   if(p.expected&&p.heard)cards.push(pronBvCard21('pronCompare21','Compare Sounds','sound',key));
   if(p.expected)cards.push(pronBvCard21('pronWatch21','Watch Sound','book',key));
  }else if(p.kind==='omission'){
   if(p.expected)cards.push(pronBvCard21('pronWatch21','Watch Sound','book',key));
   cards.push(pronBvCard21('pronExplain21','Explain My Mistake','info',key));
  }else{
   cards.push(pronBvCard21('pronExplain21','Explain My Mistake','info',key));
  }
 }else if(p.expected&&score!=null&&score<80){
  cards.push(pronBvCard21('pronWatch21','Watch Sound','book',key));
 }
 return '<div class="psBvSoundRow '+(p.status==='match'?'is-match':'is-practice')+'">'+
  '<div class="psBvSoundTop">'+targetBtn+
  (score==null?'':' <span class="psBvPct'+bandCls+'">'+score+'%</span>')+
  statusHtml+
  (delta?' <span class="psBvDelta">'+delta+'</span>':'')+
  '</div>'+
  (cards.length?'<div class="psBvCards">'+cards.join('')+'</div>':'')+
  '</div>';
}
function pronBvGaugeHtml21(score){
 const clamped=Math.max(0,Math.min(100,Math.round(score)));
 const arc=150.8,fill=((clamped/100)*arc).toFixed(1);
 return '<div class="psBvGauge'+pronBandClass21(clamped)+'" role="img" aria-label="Practice estimate '+clamped+' percent">'+
  '<svg viewBox="0 0 128 74" aria-hidden="true">'+
  '<path class="psBvGaugeTrack" d="M 16 64 A 48 48 0 0 1 112 64" fill="none" stroke-width="11" stroke-linecap="round"/>'+
  '<path class="psBvGaugeArc" d="M 16 64 A 48 48 0 0 1 112 64" fill="none" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+fill+' '+arc+'"/>'+
  '</svg><strong>'+clamped+'%</strong></div>';
}
function pronWordSheet21(r,w,index){
 const guided=r.guided21===true,playable=guided||canPlay(r);
 const previous=guided?null:pronPreviousTake21(r);
 const last=previous?pronAligned21(previous.row)?.words?.[index]:null;
 const prevWord=last?.word===w.word&&last.status!=='uncertain'?last:null;
 const usable=w.status!=='uncertain'&&w.phones?.length;
 const wordBand=pronBandClass21(w.score);
 const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
 const syllables=guide?.length
  ?'<div class="psBvSyllables'+wordBand+'" aria-label="Syllables">'+guide.map(p=>'<span class="psBvSyll'+(p.strong?' is-strong':'')+'">'+esc(p.hint)+'</span>').join('<span class="psBvSyllSep" aria-hidden="true"></span>')+'</div>'
  :'<div class="psBvSyllables'+wordBand+'"><span class="psBvSyll is-strong">'+esc(w.word)+'</span></div>';
 const phoneStrip=usable?'<div class="psBvPhoneStrip" aria-label="Sounds">'+w.phones.filter(p=>p.expected).map(p=>
  '<span class="psBvPhoneTok'+pronBandClass21(p.score)+'">'+esc(pronSoundLabel21(p.expected))+'</span>').join('<span class="psBvPhoneDot" aria-hidden="true">·</span>')+'</div>':'';
 const stress=usable&&w.stressHint?'<button class="psBvStressPill" type="button" data-a="pronStress21" data-v="'+index+'"><span class="psBvStressStar" aria-hidden="true">'+ic('bolt',15)+'</span><span>'+esc(w.stressHint.message)+'</span>'+ic('right',15)+'</button>':'';
 // An insertion must not shift the comparison with the previous target sound.
 const oldPhones=prevWord?.phones.filter(p=>p.expected)||[];
 let ordinal=0;
 const rows=usable?w.phones.map((p,i)=>pronSoundRowHtml21(p,p.expected?oldPhones[ordinal++]:null,index,i,playable,w.word)).join(''):'';
 const saved=!!r.star20;
 const topBar='<div class="psBvTop">'+
  '<div class="psBvTopLeft">'+
  '<button class="psBvIconBtn" type="button" data-a="dismiss" aria-label="Close">'+ic('close',20)+'</button>'+
  '<button class="psBvIconBtn" type="button" data-a="pronScale21" aria-label="Scoring scale">'+ic('info',18)+'</button>'+
  '</div>'+
  (usable&&Number.isFinite(w.score)?pronBvGaugeHtml21(w.score):'<div class="psBvTopTitle">'+esc(w.word)+'</div>')+
  '<div class="psBvTopRight">'+
  '<button class="psBvIconBtn'+(saved?' is-saved':'')+'" type="button" data-a="pronSaveTip21" aria-label="'+(saved?'Bookmarked':'Bookmark take')+'">'+ic(saved?'tick':'book',18)+'</button>'+
  '</div></div>';
 const playback='<div class="psBvPlayback">'+
  '<button class="psBvPlayPill" type="button" data-a="pronHear21" data-v="'+index+'">'+ic('sound',18)+'<span>Coach</span></button>'+
  '<button class="psBvPlayPill" type="button" data-a="'+(w.clip?'pronSlice21':'pronTake21')+'" data-v="'+index+'"'+(playable?'':' disabled')+'>'+ic('play',18)+'<span>You</span></button>'+
  '<button class="psBvPlayPill is-speed" type="button" data-a="pronSpeed21" data-v="'+index+'">'+esc(pronRate21)+'×</button>'+
  '</div>';
 sheet(w.word,'<div class="psBvSheet">'+topBar+
  '<div class="psBvScroll">'+
  '<div class="psBvHero">'+syllables+phoneStrip+stress+playback+'</div>'+
  (rows?'<div class="psBvSounds">'+rows+'</div>':'<p class="psBvEmpty">'+esc(w.reason||'No reliable sound comparison for this word.')+'</p>')+
  '<small class="psBvFootNote">Offline ZIPA estimates. Short clips may include neighbouring sounds.</small>'+
  '</div>'+
  '<div class="psBvFoot"><button class="psBvCloseBtn" type="button" data-a="dismiss">Close</button></div>'+
  '</div>');
}
function pronSoundPick21(r,wi,pi){
 const w=pronAligned21(r)?.words?.[wi];
 const p=w?.phones?.[pi];
 return w&&p&&w.status!=='uncertain'&&p.status!=='uncertain'?{w,p}:null;
}
function pronExplainSheet21(r,wi,pi){
 const pick=pronSoundPick21(r,wi,pi); if(!pick)return;
 const {w,p}=pick, tip=zipaTips[p.expected]||p.tip||'Listen to the model and copy the mouth movement.';
 const expLabel=pronSoundLabel21(p.expected), heardLabel=pronSoundLabel21(p.heard);
 const reason=p.kind==='substitution'?'ZIPA heard '+heardLabel+' (/'+p.heard+'/) where the target is '+expLabel+' (/'+p.expected+'/).':
  p.kind==='omission'?'The '+expLabel+' (/'+p.expected+'/) sound was not detected in this take.':
  p.kind==='insertion'?'An extra '+heardLabel+' (/'+p.heard+'/) sound was detected.':'This sound matched the target well.';
 sheet('Explain my mistake',
  '<div class="psSheetWord">'+
  '<p><b>'+esc(w.word)+' · '+esc(pronSoundLabel21(p.expected||p.heard))+' (/'+esc(p.expected||p.heard)+'/)</b> '+esc(reason)+'</p>'+
  (Number.isFinite(p.score)?'<p class="psSheetEstimate">Practice estimate for this sound: <b class="psSoundScore'+pronBandClass21(p.score)+'">'+Math.round(p.score)+'%</b></p>':'')+
  box('<b>Try this</b><p>'+esc(tip)+'</p>')+
  '<div class="psToolRow">'+
  (p.expected?btn('pronWatch21','Mouth guide','soft','book',wi+'-'+pi):'')+
  (p.expected&&p.heard?btn('pronCompare21','Compare sounds','soft','sound',wi+'-'+pi):'')+
  '</div>'+
  '<div class="tools playback">'+btn('pronHear21','Hear coach','soft','sound',wi)+btn('pronSaySlow21','Slow word','soft','sound',w.word)+'</div>'+
  '</div>',
  btn('pronWord21','Back to sounds','btn alt','back',wi)+btn('dismiss','Close','link'));
}
function pronCompareSheet21(r,wi,pi){
 const pick=pronSoundPick21(r,wi,pi); if(!pick)return;
 const {w,p}=pick, pairSounds=[p.expected,p.heard].filter(Boolean);
 const pairs=pairs21.map(pair=>{
  const sounds=pair.slice(2,4).map(x=>zipaPhones(x).join(''));
  return {pair,rank:pairSounds.filter(s=>sounds.includes(s)).length};
 }).filter(row=>row.rank).sort((a,b)=>b.rank-a.rank).slice(0,3);
 const rows=pairs.map(({pair})=>'<div class="psCompareRow"><span>'+esc(pair[0])+' · /'+esc(pair[2])+'/</span>'+
  '<span>'+esc(pair[1])+' · /'+esc(pair[3])+'/</span>'+
  '<div class="tools playback">'+btn('pronSay21','Hear '+pair[0],'soft','sound',pair[0])+btn('pronSay21','Hear '+pair[1],'soft','sound',pair[1])+
  '</div></div>').join('');
 const content=rows||'<p>No matching sound pair was found. Listen to the coach and try the word slowly.</p>';
 sheet('Compare sounds',
  '<div class="psSheetWord">'+
  '<p>Compare '+esc(pronSoundLabel21(p.expected||''))+' (/'+esc(p.expected||'')+'/'+(p.heard&&p.heard!==p.expected?') with '+esc(pronSoundLabel21(p.heard))+' (/'+esc(p.heard)+'/)':')')+' in “'+esc(w.word)+'”.</p>'+
  (p.clip&&(r.guided21||canPlay(r))?btn('pronSlice21','Hear my sound','soft','play',wi+'-'+pi):'')+
  '<div class="psCompareList">'+content+'</div>'+
  (p.expected?box('<b>Target '+esc(pronSoundLabel21(p.expected))+' (/'+esc(p.expected)+'/)</b><p>'+esc(zipaTips[p.expected]||'Listen to the coach and copy the mouth shape.')+'</p>'):'')+
  '<div class="tools playback">'+btn('pronSaySlow21','Slow word','soft','sound',w.word)+btn('pronHear21','Hear coach','soft','sound',wi)+'</div>'+
  '</div>',
  btn('pronWord21','Back to sounds','btn alt','back',wi)+btn('dismiss','Close','link'));
}
// Side view, lips at left. This is a reference position, never a camera diagnosis.
function pronMouthDiagram21(sound){
 const group=choices=>choices.split(' ').includes(sound);
 const rounded=group('w u ʊ ɔ oʊ ɔɪ ʃ ʒ tʃ dʒ'),closed=group('b p m'),lip=group('v f');
 const unvoiced=group('θ s f ʃ tʃ p t k h'),stop=group('p b t d k ɡ');
 const opening=closed?0:lip?4:group('ɑ æ aɪ aʊ')?29:rounded?10:16;
 const front=rounded?19:29;
 const tip=group('θ ð')?'29 58':group('t d n l')?'64 34':group('s z')?'57 42':
  group('ɹ ɝ ɚ')?'85 43':group('ʃ ʒ tʃ dʒ')?'78 38':'60 71';
 const arch=group('k ɡ ŋ')?'145 19 151 32':group('j i ɪ eɪ')?'90 18 118 47':
  group('u w ʊ')?'132 23 151 45':group('æ ɑ aɪ aʊ')?'110 85 151 77':'109 46 151 65';
 const air=stop
  ?'<circle cx="'+(closed?32:group('k ɡ')?136:62)+'" cy="'+(closed?53:group('k ɡ')?36:40)+'" r="7" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="3 2"/>'
  :'<path d="M98 46 Q62 48 16 54 M22 49 L14 54 L23 58" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 3"/>';
 const voiceWave=unvoiced?'':'<path d="M174 84 q4 4 0 8 q4 4 0 8 M181 84 q4 4 0 8 q4 4 0 8" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/>';
 return '<div class="psMouthWrap"><svg class="psArticulation" viewBox="0 0 210 126" role="img" aria-label="Approximate starting position for /'+esc(sound)+'/ with lips to the left">'+
  '<path d="M42 45 Q62 17 112 23 Q162 24 179 47 L183 101 M41 '+(51+opening)+' Q88 106 160 102" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M48 40 L46 54 H55 L60 35 Z M49 '+(59+opening)+' l8 1 3 11 -11 -4Z" fill="#f8fafc" stroke="#8792a5"/>'+
  '<path d="M'+tip+' Q'+arch+' Q170 72 170 101 L134 100 Q81 96 '+tip+'Z" fill="#d95b79"/>'+
  '<path d="M44 42 Q'+front+' 46 '+front+' 52 L43 52 M'+(lip?48:front)+' '+(52+opening)+' L43 '+(52+opening)+'" fill="none" stroke="#bd4864" stroke-width="7" stroke-linecap="round"/>'+
  air+voiceWave+
  '<text x="8" y="34" font-size="9" fill="currentColor" opacity=".7">Lips</text>'+
  '<text x="48" y="28" font-size="9" fill="currentColor" opacity=".7">Teeth</text>'+
  '<text x="98" y="92" font-size="9" fill="#ffffff" font-weight="600">Tongue</text>'+
  '</svg><div class="psMouthMeta"><span class="psVoiceBadge '+(unvoiced?'is-unvoiced':'is-voiced')+'">'+(unvoiced?'Unvoiced · air only':'Voiced · throat vibrates')+'</span>'+
  '<span class="psAirBadge">'+(stop?'Stop &amp; release':'Steady airflow')+'</span></div></div>';
}
function pronWatchSheet21(r,wi,pi){
 const pick=pronSoundPick21(r,wi,pi); if(!pick)return;
 const {w,p}=pick, tip=zipaTips[p.expected]||zipaTips[p.heard]||'Watch the mouth shape and listen for the target sound.';
 const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
 sheet('Mouth guide',
  '<div class="psSheetWord">'+pronMouthDiagram21(p.expected||p.heard)+
  '<p><b>/'+esc(p.expected||p.heard||'')+'/</b> in “'+esc(w.word)+'”</p>'+
  box('<b>Mouth cue</b><p>'+esc(tip)+'</p>')+
  (guide?.length?'<div class="psSheetSyllables">'+guide.map(s=>'<span class="psSyllPart'+(s.strong?' is-strong':'')+'">'+esc(s.hint)+'</span>').join('')+'</div>':'')+
  '<div class="tools playback">'+btn('pronSaySlow21','Hear slow','soft','sound',w.word)+btn('pronSay21','Hear normal','soft','sound',w.word)+'</div>'+
  '<small>Side view · approximate starting position. Lips face left. Listen, then try it in a mirror.</small>'+
  '</div>',
  btn('pronWord21','Back to sounds','btn alt','back',wi)+btn('dismiss','Close','link'));
}
function pronScaleSheet21(){
 if(typeof state!=='undefined'&&state?.prefs&&!state.prefs.seenPronScale21)state.prefs.seenPronScale21=true;
 const rows=[['excellent','90–100%','Excellent','Clear, confident sounds throughout.'],
  ['good','80–89%','Good','Most sounds are clear with one or two to polish.'],
  ['fair','60–79%','Fair','Several sounds need practice. Tap a highlighted word.'],
  ['weak','0–59%','Weak','Listen to Coach and try each sound slowly.']];
 sheet('Scoring scale',
  '<div class="psScaleSheet psScaleTaper">'+
  '<p class="psScaleLead">How your offline ZIPA pronunciation score maps to each band:</p>'+
  '<div class="psTaperList">'+rows.map(([id,range,label,desc])=>
   '<div class="psTaperItem band-'+id+'"><div class="psTaperBar"><b>'+esc(range)+'</b><span>'+esc(label)+'</span></div><small>'+esc(desc)+'</small></div>'
  ).join('')+'</div>'+
  '<small class="psScaleNote">Practice estimates only — not an official CEFR or exam score. If sounds cannot align reliably, Cadence shows no score.</small>'+
  '</div>',btn('dismiss','Continue','btn'));
}
function pronStressSheet21(r,w,index){
 const playable=r.guided21===true||canPlay(r);
 const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
 const heardIdx=(w.stressHint?.heard||1)-1;
 const targetIdx=(w.stressHint?.expected||1)-1;
 const fmtSylls=(activeIdx)=>guide?.length
  ?guide.map((p,i)=>i===activeIdx?'<strong>'+esc(p.hint)+'</strong>':'<span>'+esc(p.hint)+'</span>').join('<span class="psStressDot">·</span>')
  :'<strong>'+esc(w.word)+'</strong>';
 sheet('Word Stress',
  '<div class="psStressSheet">'+
  '<div class="psStressHead"><span class="psStressBolt" aria-hidden="true">'+ic('bolt',18)+'</span><b>Word Stress</b></div>'+
  '<p class="psStressTitle">'+esc(w.stressHint?.message||'Listen for the strongest syllable.')+'</p>'+
  '<div class="psStressCompare">'+
   '<div class="psStressRow is-you"><span class="psStressMark is-bad" aria-hidden="true">'+ic('close',14)+'</span>'+
   '<div class="psStressText"><small>You said</small><div class="psStressWord">'+fmtSylls(heardIdx)+'</div></div>'+
   '<button class="psStressPlay" type="button" data-a="'+(w.clip?'pronSlice21':'pronTake21')+'" data-v="'+index+'" aria-label="Hear your recording"'+(playable?'':' disabled')+'>'+ic('sound',18)+'</button></div>'+
   '<div class="psStressRow is-coach"><span class="psStressMark is-good" aria-hidden="true">'+ic('tick',14)+'</span>'+
   '<div class="psStressText"><small>Correct</small><div class="psStressWord">'+fmtSylls(targetIdx)+'</div></div>'+
   '<button class="psStressPlay" type="button" data-a="pronHear21" data-v="'+index+'" aria-label="Hear Coach">'+ic('sound',18)+'</button></div>'+
  '</div>'+
  '<button class="psBvCloseBtn" type="button" data-a="pronWord21" data-v="'+index+'">See all sounds</button>'+
  '</div>');
}
function pronTipSheet21(r,pair){
 const hint=pair?phonePair21(r.phone21)[4]:'Listen to the target, then copy the rhythm and stress.';
 const words=!r.flagged?pronAligned21(r)?.words:null;
 const tips=pronTips21(words||[]).slice(0,3);
 const stressIdx=(words||[]).findIndex(w=>w.stressHint);
 const stress=stressIdx>=0?words[stressIdx]:null;
 if(!pair&&stress&&!tips.length){pronStressSheet21(r,stress,stressIdx);return}
 const saved=!!r.star20;
 const tipRows=tips.length
  ?tips.map(t=>'<p><b>/'+esc(t.expected)+'/ in \u201c'+esc(t.word)+'\u201d</b> '+esc(t.tip)+'</p>').join('')
  :(stress?'<p><b>'+esc(stress.stressHint.message)+'</b> Listen for pitch as well as volume.</p>':'')+'<p>'+esc(hint)+'</p>';
 sheet('Coach tip',
  '<div class="psTipSheet">'+
  '<div class="psTipHero"><span class="psTipBadge" aria-hidden="true">'+ic('bolt',20)+'</span>'+
  '<div class="psTipHeroText"><b>'+(pair?esc(phonePair21(r.phone21)[0]+' vs '+phonePair21(r.phone21)[1]):'A small tip for your next take')+'</b>'+
  '<small>'+(pair?'Sound pair cue':'Offline ZIPA feedback')+'</small></div></div>'+
  '<div class="psTipBody">'+tipRows+'</div>'+(!pair&&!r.flagged?pronPitchPanel21(r):'')+
  '<div class="psTipActions">'+
  btn('pronSaveTip21',saved?'Bookmarked':'Bookmark take','soft',saved?'tick':'book')+
  '<button class="btn" data-a="dismiss" type="button">Close</button>'+
  '</div>'+
  '<small class="psTipFoot">Bookmarked attempts appear in pronunciation progress. Keep audio separately to replay it later.</small>'+
  '</div>');
}
function pronAction(a,id,el,guided=null){
 const result=guided||(page==='report'?item:null);
 const usable=result&&!result.flagged;
 const v=el?.dataset.v??id;
 if(a==='pronScale21'){pronScaleSheet21();return true}
 if(a==='pronHearPhone21'){
  const sample=pronPhoneSample21[v]||pronSoundLabel21(v);
  if(sample){clearSound();send('speak',{text:sample,rate:.75,offline31:true});}
  return true;
 }
 if(a==='pronStress21'){
  if(usable){
   const w=pronAligned21(result)?.words?.[Number(v)];
   if(w)pronStressSheet21(result,w,Number(v));
  }
  return true;
 }
 if(a==='pronBreakdown21'){
  if(usable){
   const words=pronAligned21(result)?.words;
   if(words?.length){
    const flagged=words.findIndex(w=>w.status==='practice'&&w.phones?.some(p=>p.status==='practice'));
    const index=flagged>=0?flagged:Math.max(0,words.findIndex(w=>w.status!=='uncertain'));
    pronWordSheet21(result,words[index],index);
   }
  }
  return true;
 }
 if(a==='pronSlice21'){
  if(!usable||(!guided&&!canPlay(result)))return true;
  const [wi,pi]=String(v).split('-');
  const w=pronAligned21(result)?.words[Number(wi)];
  const clip=pi===undefined?w?.clip:w?.phones[Number(pi)]?.clip;
  if(clip)send('play',{id:result.id,speed:pi===undefined?pronRate21:.65,from21:clip[0],to21:clip[1]});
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
 if(a==='pronSay21'||a==='pronSaySlow21'){
  if(typeof v==='string'&&/^[\p{L}]+(?:['’\-][\p{L}]+)*$/u.test(v)&&v.length<=40){
   clearSound();
   send('speak',{text:v,rate:a==='pronSaySlow21'?.65:pronRate21,offline31:true});
  }
  return true;
 }
 if(a==='pronExplain21'||a==='pronCompare21'||a==='pronWatch21'){
  if(usable){
   const [wi,pi]=String(v).split('-').map(Number);
   if(a==='pronExplain21')pronExplainSheet21(result,wi,pi);
   else if(a==='pronCompare21')pronCompareSheet21(result,wi,pi);
   else pronWatchSheet21(result,wi,pi);
  }
  return true;
 }
 if(!['pronWord21','pronHear21','pronTake21','pronRetry21'].includes(a))return false;
 if(!usable)return true;
 if(a==='pronTake21'){
  if(guided||canPlay(result)){
   if(playing===result.id)clearSound();
   else send('play',{id:result.id,speed:pronRate21});
  }
  return true;
 }
 const word=pronAligned21(result)?.words?.[Number(v)];
 if(!word)return true;
 if(a==='pronWord21')pronWordSheet21(result,word,Number(v));
 if(a==='pronHear21'){
  clearSound();
  send('speak',{text:word.word,rate:pronRate21,offline31:true});
 }
 if(a==='pronRetry21'&&!guided){
  if(target21(item.phone21))startPhone21(item.phone21);
  else if(pronQueue?.take===item&&pronQueue.lesson===lesson){
   if(pronAligned21(item)?.words.length===1)pronLine();
   else{
    const parent=pronQueue;
    startPronSet({skill:'free',targets:[{id:'word-retry',prompt:word.word}]});
    pronQueue.returnQueue=parent;
   }
  }else startLine39(word.word,'Word practice');
 }
 return true;
}
function cleanZipa39(z){
 if(!z||typeof z.ipa!=='string'||z.ipa.length>180||!/^[a-z\u00c0-\u03ff\u1d00-\u1dff\u2c71\s]+$/i.test(z.ipa))return null;
 const clean={ipa:z.ipa.trim(),truncated:!!z.truncated};
 if(Number.isInteger(z.snrDb)&&z.snrDb>=-20&&z.snrDb<=120)clean.snrDb=z.snrDb;
 if(Array.isArray(z.clips)&&z.clips.length<=90&&z.clips.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger)&&pair[0]>=0&&pair[1]<=60000&&pair[1]>pair[0]&&pair[1]-pair[0]<=1600))clean.clips=z.clips;
 if(Array.isArray(z.units)&&z.units.length<=180&&z.units.every((u,i)=>
  Array.isArray(u)&&u.length>=3&&u.length<=5&&typeof u[0]==='string'&&u[0].length===1&&
  Number.isInteger(u[1])&&u[1]>=0&&u[1]<60000&&(!i||u[1]>=z.units[i-1][1])&&
  Number.isFinite(u[2])&&u[2]>=-90&&u[2]<=0&&
  (u.length<4||Number.isFinite(u[3])&&u[3]>=0&&u[3]<=1)&&
  (u.length<5||Number.isFinite(u[4])&&u[4]>=0&&u[4]<=10000))&&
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
 if(Number.isInteger(m.snrDb)&&m.snrDb>=-20&&m.snrDb<=120)match.snrDb=m.snrDb;
 if(typeof m.ipa==='string'&&m.ipa.length<=40&&/^[a-z\u00c0-\u03ff\u1d00-\u1dff\u2c71]+$/i.test(m.ipa)){
  match.ipa=m.ipa;
  const units=cleanZipa39(m)?.units;
  if(units)match.units=units;
 }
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
   line('Use your own sentence','Type or paste a line','book','custom39'));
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
 const voiced=user.filter(Boolean);
 let ending='';
 if(voiced.length>=8){
  const median=x=>x.slice().sort((a,b)=>a-b)[Math.floor(x.length/2)];
  const shift=12*Math.log2(median(voiced.slice(-3))/median(voiced.slice(-7,-3)));
  ending=Math.abs(shift)<1.5?'Fairly level ending':shift>0?'Rising ending':'Falling ending';
 }
 const observations=[ending,Number.isFinite(r.voice)&&r.voice>0?r.voice.toFixed(1)+' s of speech':'',
  Number.isInteger(r.pauses)?r.pauses+' long pause'+(r.pauses===1?'':'s'):''].filter(Boolean);

 const trace=(values,color,dash)=>{
  const voiced=values.filter(Boolean).sort((a,b)=>a-b),mid=voiced[Math.floor(voiced.length/2)];
  const path=values.map((hz,i)=>hz?(values[i-1]?'L':'M')+(4+292*i/(values.length-1))+' '+(42-Math.max(-36,Math.min(36,60*Math.log2(hz/mid)))):'').join(' ');
  return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'"/>';
 };
 return '<div class="gr pronPitch"><figure><figcaption>Pitch <small>'+(usable(coach)?'━ Coach　':'')+'┄ You</small></figcaption>'+
  '<svg viewBox="0 0 300 84" role="img" aria-label="Relative pitch over time. Gaps indicate unclear audio.">'+
  '<path d="M0 42H300" stroke="#52607e"/>'+(usable(coach)?trace(coach,'#9dabff','none'):'')+trace(user,'#ff987c','6 5')+'</svg>'+
  (observations.length?'<p>'+esc(observations.join(' · '))+'</p>':'')+
  (!usable(coach)&&r.text?'<small>Play Coach to compare pitch when supported.</small>':'')+'</figure></div>';
}
// PronView owns the visible screen. Native recording, permissions and history
// still use the same setup / record / report lifecycle as other lessons.
let pronPanel=null,pronQueue=null,discardPronTake=false;
function pronHubDays21(){
 const names=['S','M','T','W','T','F','S'];
 const today=new Date();today.setHours(0,0,0,0);
 const marks=new Set();
 if(typeof state!=='undefined'&&Array.isArray(state.log))for(const r of state.log){
  if(r?.mode==='shadow'&&r.time&&!r.flagged&&r.seconds>0){const d=new Date(r.time);d.setHours(0,0,0,0);marks.add(d.getTime());}
 }
 return Array.from({length:7},(_,i)=>{
  const d=new Date(today);d.setDate(today.getDate()-(6-i));
  return {label:names[d.getDay()],active:i===6,done:marks.has(d.getTime())};
 });
}
function pronAssessmentSummary21(){
 const targets=window.PronSession.initial({skill:'assessment',screen:'assessment'}).targets;
 const rows=state.log.filter(r=>r.mode==='shadow'&&!r.flagged&&r.seconds>0&&r.pronCheck21)
  .sort((a,b)=>b.time-a.time);
 if(!rows.length)return null;
 const run=rows[0].pronCheck21.run;
 const scores=[];
 let count=0;
 for(const target of targets){
  const row=rows.find(r=>r.pronCheck21.run===run&&r.pronCheck21.target===target.id);
  if(!row)continue;
  const take=pronTake21(row);
  if(take.text!==target.prompt)continue;
  count++;
  const result=pronAligned21(take);
  if(result?.status!=='uncertain'&&Number.isFinite(result?.score))scores.push(result.score);
 }
 return {count,total:targets.length,score:scores.length===targets.length?
  Math.round(scores.reduce((sum,n)=>sum+n,0)/scores.length):null};
}
function pronChallengeWords21(){
 const wordOk=w=>typeof w==='string'&&/^[\p{L}'’-]{1,40}$/u.test(w.trim());
 const latestScore=new Map(),bookmarked=[],weak=[];
 if(typeof state!=='undefined'&&Array.isArray(state.log)){
  const takes=state.log.filter(r=>r&&r.mode==='shadow'&&!r.flagged&&r.seconds>0).sort((a,b)=>b.time-a.time);
  for(const r of takes){
   const raw=(pronTake21(r).text||'').trim();
   if(!wordOk(raw))continue;
   const key=raw.toLowerCase();
   const score=pronScore21(r);
   if(!latestScore.has(key)&&Number.isFinite(score))latestScore.set(key,score);
   const latest=latestScore.get(key);
   if(Number.isFinite(latest)&&latest>=80)continue;
   if(r.star20)bookmarked.push(raw);
   else if(Number.isFinite(score)&&score<60)weak.push(raw);
  }
 }
 const picks=pronRecommendations21().slice(0,4).map(s=>target21(s.pair)?phonePair21(s.pair)[s.pair%2]:s.word);
 const seen=new Set(),out=[];
 const pushList=arr=>{for(const w of arr){if(!wordOk(w))continue;const clean=w.trim(),key=clean.toLowerCase();if(seen.has(key))continue;if(Number.isFinite(latestScore.get(key))&&latestScore.get(key)>=80)continue;seen.add(key);out.push(clean);if(out.length>=8)break;}};
 pushList(bookmarked);pushList(weak);pushList(picks);
 if(out.length<3)pushList(['thin','three','Thursday']);
 return out.length?out:['thin','three','Thursday'];
}
function pronCoach21(){
 if(pronPanel)return window.PronView.render(pronPanel);
 const takes=typeof state!=='undefined'&&Array.isArray(state.log)
  ?state.log.filter(r=>r&&r.mode==='shadow'&&!r.flagged&&r.seconds>0).length:0;
 const assessmentSummary=pronAssessmentSummary21();
 const challengeWords=pronChallengeWords21();
 const firstScale=!takes&&!(typeof state!=='undefined'&&state?.prefs?.seenPronScale21);
 return window.PronView.render({screen:'hub',itemId:'daily',offerAssessment:true,
  cue:'Choose a sound and practise it in words and sentences.',
  coachNote:takes?'Welcome back. Pick up today\u2019s plan or try a challenge word.'
   :firstScale?'Ready when you are. Check the Scoring scale below (90+ Excellent · 80+ Good · 60+ Fair), then start today\u2019s plan or a sound check.'
   :'Ready when you are. Start today\u2019s plan or take the short sound check.',
  days:pronHubDays21(),historyCount:takes,challengeWords,assessmentSummary});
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
 const model={paused:active&&paused,screen:q?.skill==='assessment'?'assessment':'practice',
  speed:pronRate21,bookmarked:!!r.star20,hasPrevious:!!q&&q.progress.completed>0,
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
  extra='<div class="pronMeter"><span id="time">'+clock(Math.max(0,r.seconds-(met?.seconds||0)))+'</span><div id="waveform" aria-hidden="true">'+'<i></i>'.repeat(24)+'</div></div>'+recordCaption20();
 }else if(!review){
  extra=(r.localClip?clipControls8(r):'')+pronFinishControl();
 }else{
  const checking=pair?scoring21===r.id:shadowZipaBusy21===r.id;
  if(checking)model.phase='checking';
  if(r.flagged)model.cue='Flagged recording. No pronunciation diagnosis.';
  else if(!r.text&&!pair)model.cue='Play your take and compare it with the original audio.';
  if(pair&&!r.flagged)model.cue=m?.issue||(!m?(checking?'Comparing your recording…':'Listen and compare.'):m.score==null?'Listen and compare.':
   'Acoustic match estimate · '+(m.score===50?'No clear match':'Closer to “'+phonePair21(r.phone21)[m.score>50?r.phone21%2:1-r.phone21%2]+'”'));
  const snrDb=pair?m?.snrDb:r.zipa21?.snrDb;
  const noiseNote=!checking&&!r.flagged&&Number.isInteger(snrDb)&&snrDb<16?'<p role="status" class="psCheckingNote">Background noise detected ('+snrDb+' dB SNR) — scores may read lower.</p>':'';
  extra=(checking?'<p role="status" class="psCheckingNote">Checking sounds…</p>':'')+noiseNote+
   (!checking&&!r.flagged?(pair?(m?.ipa?more22('soundDetails21','ZIPA · Detected sounds','<p class="ipa39">'+esc(m.ipa)+'</p><small>Offline sound estimate · ZIPA-CR Small · CC BY 4.0</small>'):'<small>ZIPA sound detail unavailable for this take.</small>'):shadowZipaCard21(r)):'')+
   (!pair&&r.zipa21?.truncated?'<small>Only part of the recording was clear. Try a shorter line.</small>':'');
  if(pair&&m?.score!=null&&!r.flagged&&!checking)zipaScore=m.score;
  if(!pair&&!r.flagged&&r.zipa21?.issue)model.cue=r.zipa21.issue;
  if(!pair&&!r.flagged&&r.zipa21?.ipa&&shadowZipaBusy21!==r.id){
   zipaScore=pronScore21(r);
   model.cue=!r.text?'ZIPA detected sounds. A reference line is needed for a match.':zipaScore==null?'No reliable sound match. Listen and compare, or retry a shorter line.':'Tap a word to see its sound breakdown.';
  }
 }
 const aligned=review&&!r.flagged&&(pair?scoring21!==r.id&&m?.ipa:shadowZipaBusy21!==r.id&&!r.zipa21?.truncated&&r.zipa21?.ipa)?pronAligned21(r):null;
 const words=aligned?.words||null;
 if(pair&&aligned?.pairCheck?.failed&&!r.flagged){
  zipaScore=zipaScore!=null?Math.min(zipaScore,aligned.pairCheck.cappedScore):aligned.pairCheck.cappedScore;
  model.cue=aligned.pairCheck.message;
  model.coachMessage=aligned.pairCheck.message;
  model.coachTip=aligned.pairCheck.message;
 }
 const tips=pronTips21(words);
 if(!pair&&zipaScore!=null){
  model.cue=tips.length?'Tap a highlighted word for a coach tip.':zipaScore===100?'Listen back for rhythm and stress.':'Tap a word to compare sounds.';
 }
 if(review&&!r.flagged){
  model.hasBreakdown=!!words?.some(w=>w.status!=='uncertain'&&w.phones.length);
  model.agreementOnly=!pair&&zipaScore!=null&&!Number.isFinite(pronAligned21(r)?.score);
  if(zipaScore!=null){
   model.band=typeof zipaBand==='function'?zipaBand(zipaScore):null;
   const delta=pronDelta21(r,zipaScore);
   if(delta&&delta.previous!==null)model.delta=delta;
   if(model.agreementOnly)model.coachMessage='Sound agreement only. This take has no confidence data.';
   else if(!pair)model.coachMessage=zipaScore>=90?'Excellent \u2014 clear, confident sounds.'
    :zipaScore>=80?'Good \u2014 most sounds are clear.'
    :zipaScore>=60?'Fair \u2014 a few sounds to polish. Try the highlighted words.'
    :'Weak \u2014 listen to Coach, then try each sound slowly.';
  }
  const firstTip=tips[0],alignedWords=words||[];
  const stressWord=alignedWords.find(w=>w.stressHint);
  model.hasStress=!!stressWord&&!firstTip;
  if(!pair)model.coachTip=firstTip
   ?'Try /'+firstTip.expected+'/ in \u201c'+firstTip.word+'\u201d. '+firstTip.tip
   :stressWord?stressWord.stressHint.message+'. Listen for pitch as well as volume.'
   :model.cue;
  if(!pair&&!model.agreementOnly&&zipaScore!=null&&(firstTip||stressWord))model.coachMessage=model.coachTip;
  if(!pair&&zipaScore!=null&&zipaScore<60&&r.text&&Array.isArray(state?.log)){
   const key=r.text.trim().toLowerCase();
   const weakTries=state.log.filter(x=>x&&x.mode==='shadow'&&!x.flagged&&(x.text||'').trim().toLowerCase()===key&&(x.id===r.id?zipaScore:pronScore21(x))<60).length;
   if(weakTries>=3){
    if(!r.star20&&typeof change20==='function')change20(r,{star20:true});
    model.bookmarked=true;
    model.coachMessage='Good effort on this one. We\u2019ve bookmarked it to revisit later \u2014 tap Next when you\u2019re ready.';
   }
  }
 }
 if(tips.length>1&&!pair)extra='<div class="grFocus">'+tips.map(t=>btn('pronWord21',esc(t.word)+' · /'+esc(t.expected)+'/','soft','',t.index)).join('')+'</div>'+extra;
 const marked=words?.length?'<div class="pronWords21'+(words.length===1?' singleWord21':'')+'">'+words.map((w,i)=>{
  const band=Number.isFinite(w.score)&&typeof zipaBand==='function'?zipaBand(w.score):null;
  const guide=words.length===1&&typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
  const syllStrip=words.length===1?(!pair&&guide?.length
   ?'<span class="psSyllStrip21">'+guide.map(s=>'<span class="psSyllChip'+(s.strong?' is-strong':'')+(band?' band-'+band.id:'')+'">'+esc(s.hint)+'</span>').join('<span class="psSyllBar" aria-hidden="true"></span>')+'</span>'
   :'<span class="soundStrip21">'+w.phones.filter(p=>p.expected).map(p=>'<span class="'+p.status+pronBandClass21(p.score)+'">'+esc(pair?p.expected:pronSoundLabel21(p.expected))+'</span>').join('')+'</span>'):'';
  return '<button class="pronWord21 '+w.status+(band?' band-'+band.id:'')+'" data-a="pronWord21" data-v="'+i+'" aria-haspopup="dialog"><b>'+esc(w.word)+'</b>'+syllStrip+
   '<small>'+(pronWordStatus21[w.status]||'Unclear')+'</small></button>';
 }).join('')+'</div>':'';
 return window.PronView.render(model,extra+(review&&!r.flagged?feedback:''),marked,zipaScore);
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
 const known={'θ':'th','ɪ':'short-i','i':'long-ee','v':'v','ð':'voiced-th','ɹ':'r','l':'l','w':'w','ʃ':'sh','æ':'ae'};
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
 if(s.skill==='assessment'&&s.accepted.length>pronQueue.state.accepted.length){
  const run=pronQueue.run||item.id;
  if(!change20(item,{pronCheck21:{run,target:itemId}}))return;
  pronQueue.run=run;
 }
 pronQueue.state=s;
 if(!ps.view(s).complete)return pronLine();
 if(pronQueue.returnQueue){
  pronQueue=pronQueue.returnQueue;
  return pronLine();
 }
 if(s.skill==='assessment'){
  s=ps.reduce(s,{type:'pronNext',itemId:ps.view(s).itemId});
  showPronResults21(s);
 }else if(s.parent)showPronResults21(s.parent);
 else go('coach21');
}
function pronHostAction(a,v){
 if(playSyllableWord21(a,v))return true;
 if(a==='pronSaveTip21'||a==='pronMark21'){
  if(page==='report'&&item?.mode==='shadow'&&change20(item,{star20:!item.star20})){
   render(false);
   if(a==='pronSaveTip21')pronTipSheet21(item,target21(item.phone21));
   else toast(item.star20?'Bookmarked in pronunciation progress':'Bookmark removed');
  }
  return true;
 }
 if(a==='pronSpeed21'){
  if(page==='setup'||page==='report'){
   clearSound();
   pronRate21=pronRate21===1 ? .75 : pronRate21===.75 ? .5 : 1;
   render(false);
  }
  return true;
 }
 if(a==='pronPrevious21'){
  if(pronQueue?.lesson===lesson&&pronQueue.state.accepted.length&&['setup','report'].includes(page)){
   clearSound();
   const s=pronQueue.state;
   pronQueue.state={...s,accepted:s.accepted.slice(0,-1)};
   pronQueue.take=null;
   pronLine();
  }
  return true;
 }
 if(a==='pronChallenges21'){
  if(page==='coach21'){
   const targets=pronChallengeWords21().map((prompt,i)=>({id:'challenge-'+i,prompt}));
   if(targets.length)startPronSet({skill:'free',targets});
  }
  return true;
 }

 if(a==='pronHistory'){
  const attempts=state.log.filter(r=>r.mode==='shadow'&&!r.flagged&&r.seconds>0);
  const guided=ShadowData.history(state.guidedAttempts);
  const entries=[...attempts,...guided].sort((a,b)=>b.time-a.time);
  const names={tea:'Ordering tea',train:'At the station',meeting:'Changing plans'};
  const recent=entries.slice(0,12).map(r=>!r.id&&names[r.lesson]?
   line(names[r.lesson],fmt(r.time)+' · Guided','sound','shadow39'):
   line(target21(r.phone21)?phoneLabel21(r.phone21):r.heading||r.title20||'Pronunciation',fmt(r.time),'mic','history',r.id)).join('');
  const focus=pronRecommendations21().slice(0,2);
  const saved=attempts.filter(r=>r.star20).map(r=>line(esc(pronTake21(r).text||r.heading||'Practice take'),fmt(r.time),'book','history',r.id)).join('');
  sheet('Pronunciation progress','<div class="gr grHistory">'+ShadowReview.activity(entries)+'</div>'+(saved?section('Bookmarked takes')+list(saved):'')+
   (focus.length?section('Sounds to revisit')+list(focus.map(sample=>pronRecommendationRow21(sample)).join('')):'')+
   (recent?section('Recent attempts')+list(recent):'<p>Record a take to start your history.</p>'),btn('dismiss','Close','link'));return true;
 }
 if(a==='pronDone'){
  if(pronQueue?.returnQueue&&pronQueue.lesson===lesson&&['setup','report'].includes(page)){
   pronQueue=pronQueue.returnQueue;
   pronLine();
   return true;
  }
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
  else if(v==='twisters')go('twisterHub21');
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
  pronTipSheet21(r,pair);
 }else if(a==='pronCoach'){
  if(pair)act('hearPhone21',String(r.phone21));
  else if(r.text)act('reference39');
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
