'use strict';
let scoring21='',videoAvailable21=false,pronRate21=1,shadowZipaBusy21='';
const referencePitch39=new WeakMap();
const pronAlignment21=new WeakMap();
const compactPron21=new WeakMap();

function pronScore21(r){
 if(target21(r?.phone21)&&Number.isInteger(r?.match21?.score))return r.match21.score;
 const aligned=pronAligned21(r);
 if(!aligned||aligned.status==='uncertain'||r.flagged)return null;
 if(Number.isInteger(aligned.score))return aligned.score;
 if(r.syllable21)return null;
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
  if(t.syllable21!==r.syllable21)continue;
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
   const {id,time,seconds,mode,phone21,text,syllable21,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21}=read20(row);
   take={id,time,seconds,mode,phone21,text,syllable21,match21,zipa21,flagged,pauses,voice,video21,localClip,own,soundKey,twisterIdx21};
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
  if(pronTake21(row).syllable21!==r.syllable21)continue;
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
 const act=alive&&!busy?btn('shadowZipa21',z?.ipa?'Re-check sounds offline':'Check sounds offline','btn alt','sound',r.id):'';
 if(tools)return z?.ipa?act:'';
 if(busy)return '<p role="status" class="psCheckingNote">Checking sounds…</p>';
 if(z?.ipa)return '<div class="psHeardIpa" aria-label="Detected sounds">['+esc(z.ipa)+']</div>';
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
  const pitchHz=Number.isFinite(u[5])&&u[5]>=60&&u[5]<=600?Math.round(u[5]):0;
  if(i+1<units.length&&(units[i+1][0]||'')==='˞'){
   const next=units[i+1];
   const nextConf=Number.isFinite(next[3])&&next[3]>=0&&next[3]<=1?next[3]:conf;
   const nextDur=Number.isFinite(next[4])&&next[4]>0?next[4]:30;
   const nextPitch=Number.isFinite(next[5])&&next[5]>=60&&next[5]<=600?Math.round(next[5]):0;
   const mergedPitch=pitchHz&&nextPitch?Math.round((pitchHz+nextPitch)/2):(pitchHz||nextPitch);
   for(const ph of zipaPhones(raw+'˞')){
    rawMerged.push({ph,peak,endPeak:next[1],energy:Math.max(energy,next[2]),
     conf:conf!==null&&nextConf!==null?(conf+nextConf)/2:(conf??nextConf),dur:dur+nextDur,pitchHz:mergedPitch});
   }
   i++;continue;
  }
  for(const ph of zipaPhones(raw))rawMerged.push({ph,peak,endPeak:peak,energy,conf,dur,pitchHz});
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
  const pitches=slice.map(s=>s.pitchHz).filter(n=>n>=60&&n<=600).sort((a,b)=>a-b);
  p.pitchHz=pitches.length?pitches[Math.floor(pitches.length/2)]:0;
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
   const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
   const meanEnergy=vowels.reduce((s,v)=>s+v.energy,0)/vowels.length;
   const meanDur=vowels.reduce((s,v)=>s+Math.max(30,v.duration||30),0)/vowels.length;
   const voicedPitches=vowels.map(v=>v.pitchHz).filter(n=>n>=60&&n<=600).sort((a,b)=>a-b);
   const hasPitch=voicedPitches.length>=2;
   const medPitch=hasPitch?voicedPitches[Math.floor(voicedPitches.length/2)]:0;
   const metrics=[];
   for(let vi=0;vi<vowels.length;vi++){
    const v=vowels[vi];
    const dur=Math.max(30,v.duration||30);
    const intensityDelta=v.energy-meanEnergy;
    const durationScore=6*Math.log2(dur/Math.max(30,meanDur));
    const pitchSemi=hasPitch&&v.pitchHz?12*Math.log2(v.pitchHz/medPitch):0;
    const combined=hasPitch
     ?(0.40*intensityDelta+0.35*durationScore+0.25*(2.2*pitchSemi))
     :(0.55*intensityDelta+0.45*durationScore);
    v.prominence=Math.round((v.energy+combined)*10)/10;
    v.stressScore=Math.round(combined*10)/10;
    metrics.push({
     syllableIndex:vi+1,
     hint:guide?.[vi]?.hint||('Syll '+(vi+1)),
     strong:vi+1===w.stress,
     pitchHz:v.pitchHz||0,
     pitchSemi:Math.round(pitchSemi*10)/10,
     durationMs:Math.round(dur),
     intensityDb:Math.round(v.energy*10)/10,
     prominence:v.stressScore
    });
   }
   w.stressMetrics=metrics;
   const ranked=vowels.slice().sort((a,b)=>b.stressScore-a.stressScore);
   const energyRanked=vowels.slice().sort((a,b)=>b.energy-a.energy);
   if(w.status==='match'&&energyRanked[0].energy-energyRanked[1].energy>=4&&energyRanked[0].energy>-50)
    w.loudest=vowels.indexOf(energyRanked[0])+1;
   const gap=ranked[0].stressScore-(ranked[1]?.stressScore??0);
   const top=vowels.indexOf(ranked[0])+1;
   w.stressFactors={hasPitch,expected:w.stress,heard:top,gap:Math.round(gap*10)/10};
   if((top!==w.stress||gap<1.6)&&ranked[0].energy>-55){
    const hint=guide?.[w.stress-1]?.hint?.toLowerCase()||'';
    if(hint)w.stressHint={expected:w.stress,heard:top,gap:Math.round(gap*10)/10,syllable:hint,
     hasPitch,factors:hasPitch?'Pitch, duration & intensity':'Duration & intensity',
     breakdown:metrics,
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
 if(!entry||entry.syllable21!==r.syllable21||entry.text!==text||entry.ipa!==ipa||entry.units!==units||entry.dictionaryReady!==dictionaryReady){
  entry={text,ipa,units,dictionaryReady,syllable21:r.syllable21,result:alignZipa(text,ipa,r.syllable21)};
  pronTiming21(entry.result.words,entry.units);
  if(typeof zipaScoreWords==='function'){
   const scored=zipaScoreWords(entry.result.words);
   entry.scoring=scored;
   if(entry.result.status!=='uncertain'&&scored.score!=null){
    entry.result.score=scored.score;
    entry.result.band=scored.band;
   }
  }
  if(typeof zipaScoreSyllables==='function')zipaScoreSyllables(entry.result.words);
  if(r.syllable21){
   // Keep the headline, detail and history on the same evidence and scoring scale.
   const w=entry.result.words[0], part=w?.syllables?.[0];
   const score=part?.score??null;
   entry.result.score=score;
   entry.result.band=part?.band??null;
   if(w)w.score=score;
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
 const change=focus?.phones.find(p=>p.status==='practice'&&!pronUnclearPhone21(p)&&p.expected&&p.tip);
 const prompt=change?'<p><b>'+esc(focus.word)+' · Try /'+esc(change.expected)+'/</b>'+
  (change.heard?' instead of /'+esc(change.heard)+'/':'')+'</p><p>'+esc(change.tip)+'</p><div class="tools playback">'+btn('pronHear21','Hear coach','soft','sound',focusIndex)+btn('pronRetry21','Record this word','soft','mic',focusIndex)+'</div>':'';
 return '<div class="pronComparison21">'+prompt+
  (partial?'<p>Only part of this take was analysed. Record a shorter line to compare individual words.</p>':'')+
  '<details><summary>Sounds detected offline</summary><p class="ipa39">['+esc(ipa)+']</p>'+
  '<small>Estimated with ZIPA-CR Small. Accent and recording quality can affect this result. CC BY 4.0.</small></details></div>';
}
// A weak decoder hypothesis is a reason to replay, not evidence of a substitution.
function pronUnclearPhone21(p){
 return !!p.heard && (!Number.isFinite(p.confidence)||p.confidence<0.45);
}
function pronNeighbor21(phones,index,step){
 for(let i=index+step;i>=0&&i<phones.length;i+=step)if(phones[i].expected)return phones[i].expected;
 return '';
}
function pronTips21(words=[]){
 const picks=[];
 for(const [index,w] of (words||[]).entries()){
  if(w.status!=='practice')continue;
  const p=w.phones.find(p=>p.status==='practice'&&!pronUnclearPhone21(p)&&p.expected&&p.tip&&!picks.some(t=>t.expected===p.expected));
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
let pronMouthState21={part:'tongue',mode:'start',compare:false};
const pronDemos21=[
 {id:'th-unvoiced',sound:'θ',contrast:'s',title:'Voiceless TH /θ/',subtitle:'think · bath · Thursday',
  steps:['Rest the very tip of your tongue gently between your upper and lower front teeth.','Keep your throat completely still — no vibration.','Blow a steady, soft stream of air over the tongue tip without snapping it back.'],
  tip:'Avoid pulling the tongue behind the teeth (which turns /θ/ into /s/ or /t/).',
  words:['think','three','Thursday'],sentence:'I think three friends arrive on Thursday.'},
 {id:'th-voiced',sound:'ð',contrast:'d',title:'Voiced TH /ð/',subtitle:'this · mother · breathe',
  steps:['Place the tongue tip lightly against the edge of the upper front teeth.','Turn on your voice in your throat — you should feel a gentle buzz on your fingers.','Let voiced air flow continuously instead of stopping it like /d/.'],
  tip:'Touch your neck: /ð/ vibrates continuously while /d/ is a quick tap behind the teeth.',
  words:['this','mother','breathe'],sentence:'This weather makes it easier to breathe.'},
 {id:'american-r',sound:'ɹ',contrast:'l',title:'English R /ɹ/',subtitle:'red · right · around',
  steps:['Pull the tongue tip slightly back and up without touching the roof of your mouth.','Bunch the sides of the tongue lightly against the upper back teeth.','Round your lips slightly forward as you voice the sound.'],
  tip:'If the tongue tip touches the ridge behind your teeth, it will sound like /l/.',
  words:['red','right','around'],sentence:'Turn right around the red corner.'},
 {id:'l-vs-r',sound:'l',contrast:'ɹ',title:'Light L /l/ vs R /ɹ/',subtitle:'light · glass · really',
  steps:['Press the very tip of the tongue firmly onto the bumpy ridge behind your upper teeth.','Keep the sides of your tongue relaxed so air flows around both sides.','Release cleanly into the vowel without rounding your lips.'],
  tip:'Feel the firm tongue-tip contact for /l/, versus zero contact for /ɹ/.',
  words:['light','late','glass'],sentence:'The light stayed on until late.'},
 {id:'ih-vs-ee',sound:'ɪ',contrast:'i',title:'Short IH /ɪ/ vs Long EE /i/',subtitle:'ship · live · sit',
  steps:['Relax your lips and cheeks — do not pull them into a wide smile.','Keep the tongue slightly lower and looser than in /i/ ("see").','Make the vowel quick and crisp rather than stretched.'],
  tip:'Smile and hold for /i/ ("sheep"); relax and keep it short for /ɪ/ ("ship").',
  words:['ship','live','sit'],sentence:'The ship carried six bags of rice.'},
 {id:'ae-vs-eh',sound:'æ',contrast:'ɛ',title:'Open AE /æ/ vs EH /ɛ/',subtitle:'bad · cap · matter',
  steps:['Drop your jaw noticeably lower than for /ɛ/ ("bed").','Spread the corners of your mouth slightly while keeping the tongue tip behind the lower teeth.','Keep the front of the tongue low and flat.'],
  tip:'Put two fingers vertically between your teeth to feel the wider jaw opening for /æ/.',
  words:['bad','cap','matter'],sentence:'Put the black cap back in the bag.'},
 {id:'v-vs-w',sound:'v',contrast:'w',title:'Labiodental V /v/ vs W /w/',subtitle:'vine · very · save',
  steps:['Tuck your lower lip lightly under the edge of your upper front teeth.','Do not round your lips into a circle (that makes /w/).','Turn on your voice and push steady air through the lip-teeth gap.'],
  tip:'Feel the buzz on your lower lip against your top teeth for /v/.',
  words:['vine','very','van'],sentence:'The van carried very fresh vines.'},
 {id:'sh-vs-s',sound:'ʃ',contrast:'s',title:'SH /ʃ/ vs S /s/',subtitle:'she · ship · finish',
  steps:['Pull the tongue slightly farther back from the teeth than for /s/.','Push your lips forward into a soft, rounded trumpet shape.','Release a wide, hush-like stream of air without voice.'],
  tip:'Think of a quiet "shh" — lips forward and wide air channel, unlike sharp narrow /s/.',
  words:['she','ship','finish'],sentence:'She should finish before the ship sails.'},
 {id:'velar-ng',sound:'ŋ',contrast:'n',title:'Velar NG /ŋ/',subtitle:'sing · long · morning',
  steps:['Keep the tongue tip down behind your lower teeth.','Raise the back of the tongue to touch the soft palate (same spot as /k/ or /ɡ/).','Let the voiced sound resonate smoothly through your nose without adding a hard /ɡ/.'],
  tip:'Do not let the tongue tip rise to the front ridge (that makes /n/).',
  words:['sing','long','morning'],sentence:'Singing in the morning takes a long breath.'},
 {id:'word-stress',sound:'ə',contrast:'ʌ',title:'Word Stress & Schwa /ə/',subtitle:'de-VEL-op · pho-TOG-ra-phy',
  steps:['Lift pitch, hold the vowel longer, and speak slightly louder on the stressed syllable.','Relax your jaw completely on unstressed syllables into a quick, soft schwa /ə/.','Keep clear contrast between strong peaks and light valleys.'],
  tip:'English stress combines pitch, length, and volume — not volume alone.',
  words:['develop','photograph','comfortable'],sentence:'We can develop a comfortable plan today.'}
];
function pronDemoForSound21(sound){
 if(!sound)return null;
 return pronDemos21.find(d=>d.sound===sound||d.contrast===sound)||null;
}
function pronMouthPartCue21(sound,part){
 const group=choices=>choices.split(' ').includes(sound);
 const rounded=group('w u ʊ ɔ oʊ ɔɪ ʃ ʒ tʃ dʒ'),closed=group('b p m'),lip=group('v f');
 const unvoiced=group('θ s f ʃ tʃ p t k h'),stop=group('p b t d k ɡ'),nasal=group('m n ŋ');
 if(part==='lips')return closed?'Press both lips firmly together to block air before release.':lip?'Lightly touch upper front teeth onto the lower lip.':rounded?'Push lips forward into a soft rounded shape.':'Keep lips relaxed and slightly parted.';
 if(part==='teeth')return group('θ ð')?'Place the tongue tip gently between the front teeth edges.':lip?'Rest upper front teeth lightly on the lower lip.':'Keep teeth slightly apart so air flows cleanly.';
 if(part==='ridge')return group('t d n l')?'Touch the tongue tip firmly to the bumpy alveolar ridge behind the upper teeth.':group('s z')?'Bring the tongue close to the ridge, leaving a narrow air groove.':group('ʃ ʒ tʃ dʒ ɹ ɝ ɚ')?'Keep the tongue just behind the ridge without touching it.':'The ridge stays clear for this sound.';
 if(part==='tongue')return zipaTips[sound]||'Shape the tongue steadily and keep the jaw relaxed.';
 if(part==='voice')return unvoiced?'Vocal cords stay open and still — no throat vibration.':'Vocal cords vibrate — touch your throat to feel the buzz.';
 if(part==='air')return stop?'Build brief air pressure behind the closure, then release cleanly.':nasal?'Air flows smoothly out through the nose while the mouth stays sealed.':'Release a steady, unbroken stream of air.';
 return zipaTips[sound]||'Copy the mouth shape and listen carefully.';
}
function pronSoundRowHtml21(p,previous,wi,pi,playable,word,prevPhone,nextPhone){
 const key=wi+'-'+pi;
 const score=!pronUnclearPhone21(p)&&Number.isFinite(p.score)?Math.round(p.score):null;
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
 const unclear=pronUnclearPhone21(p);
 const statusHtml=unclear?' <span class="psBvStatus">Unclear - replay or retry</span>':p.kind==='omission'?' <span class="psBvStatus is-miss">Sound not detected</span>'
  :p.kind==='insertion'?' <span class="psBvStatus is-sub">Extra</span>'+heardChip
  :p.kind==='substitution'?' <span class="psBvStatus is-sub">You said</span>'+heardChip
  :' <span class="psBvStatus is-ok">'+(score!=null&&score>=80?'Awesome!':'Clear')+'</span>';
 const diag=!unclear&&p.status==='practice'&&typeof zipaPhonemeDiagnostic==='function'
  ?zipaPhonemeDiagnostic(p.expected,p.heard,p.kind,word,prevPhone,nextPhone):null;
 const diagHtml=diag?'<div class="psDiagNote"><span class="psDiagTag">'+esc(diag.category.replace(/_/g,' '))+'</span><span>'+esc(diag.title)+'</span></div>':'';
 const cards=[];
 if(unclear){
  if(p.expected)cards.push(pronBvCard21('pronWatch21','Mouth guide','book',key));
 }else if(p.status==='practice'){
  if(p.kind==='substitution'){
   cards.push(pronBvCard21('pronExplain21','Explain My Mistake','info',key));
   if(p.expected&&p.heard)cards.push(pronBvCard21('pronCompare21','Compare Sounds','sound',key));
  }else if(p.kind==='omission'){
   cards.push(pronBvCard21('pronExplain21','Explain My Mistake','info',key));
   if(p.expected)cards.push(pronBvCard21('pronWatch21','Watch Sound','book',key));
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
  '</div>'+diagHtml+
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
function pronSliceWord21(word,weights){
 const chars=Array.from(word||'');
 const n=chars.length,m=weights.length;
 if(!n||m<=1)return [word||''];
 const total=weights.reduce((a,b)=>a+Math.max(1,b),0);
 const out=[];
 let pos=0;
 for(let i=0;i<m;i++){
  if(i===m-1){out.push(chars.slice(pos).join(''));break}
  const remain=m-1-i;
  const share=Math.max(1,Math.round((Math.max(1,weights[i])/total)*n));
  const end=Math.min(n-remain,pos+share);
  out.push(chars.slice(pos,end).join(''));
  pos=end;
 }
 return out;
}
function pronSyllableSpans21(w){
 const text=w?.word||'';
 if(!text)return '';
 const sylls=Array.isArray(w.syllables)&&w.syllables.length?w.syllables:null;
 if(sylls&&sylls.length>=2&&sylls.some(s=>Number.isFinite(s.score))){
  const chunks=pronSliceWord21(text,sylls.map(s=>(s.hint||'').length||(s.phones||[]).length||1));
  return '<span class="psWordRun">'+chunks.map((ch,i)=>{
   const sc=sylls[i]?.score;
   const b=Number.isFinite(sc)?pronBandClass21(sc):pronBandClass21(w.score);
   return '<span class="psSyllSpan'+b+'">'+esc(ch)+'</span>';
  }).join('')+'</span>';
 }
 const phones=(w.phones||[]).filter(p=>p.expected&&!pronUnclearPhone21(p)&&Number.isFinite(p.score));
 if(phones.length>=2&&text.length>=2){
  const chunks=pronSliceWord21(text,phones.map(p=>(pronSoundLabel21(p.expected)||'a').length));
  const merged=[];
  chunks.forEach((ch,i)=>{
   const b=pronBandClass21(phones[i].score);
   if(merged.length&&merged[merged.length-1].b===b)merged[merged.length-1].t+=ch;
   else merged.push({b,t:ch});
  });
  return '<span class="psWordRun">'+merged.map(seg=>'<span class="psSyllSpan'+seg.b+'">'+esc(seg.t)+'</span>').join('')+'</span>';
 }
 return '<span class="psWordRun"><span class="psSyllSpan'+pronBandClass21(w.score)+'">'+esc(text)+'</span></span>';
}
function pronRespellingChip21(w,showWordPrefix=false){
 if(!w)return '';
 const phones=(w.phones||[]).filter(p=>p.expected);
 if(!phones.length)return '';
 const wordBand=pronBandClass21(w.score);
 const sylls=Array.isArray(w.syllables)&&w.syllables.length>=2?w.syllables:null;
 let inner='';
 if(sylls){
  inner=sylls.map(s=>{
   const sp=(s.phones||[]).filter(p=>p&&p.expected);
   const sBand=pronBandClass21(s.score)||wordBand;
   const parts=sp.length?sp.map(p=>{
    const lbl=pronSoundLabel21(p.expected);
    const b=(!pronUnclearPhone21(p)&&Number.isFinite(p.score)?pronBandClass21(p.score):'')||sBand;
    return '<span class="psRespellPart'+b+'">'+esc(lbl)+'</span>';
   }).join('<span class="psRespellDot">.</span>'):'<span class="psRespellPart'+sBand+'">'+esc(s.hint)+'</span>';
   return '<span class="psRespellSyll'+(s.strong?' is-stressed':'')+'">'+parts+'</span>';
  }).join('');
 }else{
  const parts=phones.map(p=>{
   const lbl=pronSoundLabel21(p.expected);
   const b=(!pronUnclearPhone21(p)&&Number.isFinite(p.score)?pronBandClass21(p.score):'')||wordBand;
   return '<span class="psRespellPart'+b+'">'+esc(lbl)+'</span>';
  }).join('<span class="psRespellDot">.</span>');
  inner='<span class="psRespellSyll">'+parts+'</span>';
 }
 const prefix=showWordPrefix?'<span class="psRespellWord">'+esc(w.word)+'</span>':'';
 return '<div class="psRespellChip" aria-label="Sound breakdown for '+esc(w.word)+'">'+prefix+inner+'</div>';
}
const pronSpokenSpell21={
 'oʊ':'oh','əʊ':'oh','ɔ':'aw','ɑ':'ah','ɒ':'o','o':'oh','u':'oo','ʊ':'oo','i':'ee','ɪ':'i','eɪ':'ay','e':'eh','ɛ':'e','æ':'a','a':'ah',
 'aɪ':'ai','aʊ':'ow','ɔɪ':'oy','ʌ':'uh','ə':'uh','ɜ':'er','ɝ':'er','ɚ':'er','ɨ':'i','ʉ':'oo','ɐ':'uh','ɵ':'oh','y':'oo','ɯ':'oo',
 'ɹ':'r','r':'r','ɾ':'r','ɽ':'r','ɻ':'r','ʁ':'r','l':'l','ɭ':'l','ɫ':'l','w':'w','j':'y',
 'θ':'th','ð':'dh','ʃ':'sh','ʂ':'sh','ʒ':'zh','ʐ':'zh','tʃ':'ch','dʒ':'j','ts':'ts','dz':'dz',
 'ŋ':'ng','ɲ':'ny','ɳ':'n','ɱ':'m','ɡ':'g','g':'g','k':'k','q':'k','p':'p','b':'b',
 't':'t','ʈ':'t','d':'d','ɖ':'d','f':'f','v':'v','ʋ':'v','s':'s','z':'z','h':'h','ɦ':'h','x':'kh','ç':'sh','m':'m','n':'n','ʔ':''
};
const pronSpellPats21={
 'ɚ':['er','or','ur','ir','ar','re','r'],'ɝ':['er','ir','ur','or','ear','wor','r'],
 'θ':['th'],'ð':['th'],'ʃ':['sh','ti','ci','si','ss','ch'],'ʒ':['si','ge','su','z'],
 'tʃ':['tch','ch','tu'],'dʒ':['dge','ge','gi','j','g'],'ŋ':['ng','n'],
 'f':['ph','gh','ff','f'],'k':['ck','ch','qu','k','c'],'s':['ss','ce','ci','s','c'],
 'oʊ':['ough','ow','oa','oe','o'],'u':['oo','ew','ue','ou','u'],'i':['ee','ea','ie','ei','e','i','y'],
 'eɪ':['eigh','ai','ay','ea','a'],'aɪ':['igh','ie','ye','y','i'],'aʊ':['ough','ou','ow'],'ɔɪ':['oi','oy']
};
function pronPhoneToEnglish21(phone,isFinal){
 if(!phone)return '';
 const raw=String(phone).normalize('NFD').replace(/[\u0300-\u036fˈˌːˑʰ̴̪̥̺̃̚͜͡]/gu,'');
 if(!raw)return '';
 if(raw==='ɪ'&&isFinal)return 'ih';
 if(Object.prototype.hasOwnProperty.call(pronSpokenSpell21,raw))return pronSpokenSpell21[raw];
 const parts=raw.match(/tʃ|dʒ|ts|dz|aɪ|aʊ|eɪ|oʊ|əʊ|ɔɪ|./gu)||[];
 return parts.map(ch=>Object.prototype.hasOwnProperty.call(pronSpokenSpell21,ch)?pronSpokenSpell21[ch]:(pronSoundLabel21(ch)||ch).toLowerCase()).join('');
}
function pronPhoneSpan21(text,phones,phoneIdx){
 const n=text.length,m=phones.length;
 const estStart=Math.floor((phoneIdx/m)*n),estEnd=Math.max(estStart+1,Math.round(((phoneIdx+1)/m)*n));
 const exp=phones[phoneIdx]?.expected||'';
 const pats=pronSpellPats21[exp]||[pronSpokenSpell21[exp]||exp];
 const low=text.toLowerCase();
 let best=null,bestDist=99;
 for(const pat of pats){
  if(!pat)continue;
  let idx=low.indexOf(pat);
  while(idx>=0){
   const dist=Math.abs(idx-estStart);
   if(dist<=Math.max(2,Math.ceil(n/3))&&dist<bestDist){best=[idx,idx+pat.length];bestDist=dist;}
   idx=low.indexOf(pat,idx+1);
  }
  if(best)break;
 }
 return best||[Math.min(n-1,estStart),Math.min(n,estEnd)];
}
function pronHighlightWordSlice21(w,phoneIdx,tone){
 const text=w?.word||'';
 const phones=(w?.phones||[]).filter(p=>p.expected);
 if(!text||!phones.length||phoneIdx<0||phoneIdx>=phones.length)return '<span class="psTip4Hl is-'+tone+'">'+esc(text)+'</span>';
 const [s,e]=pronPhoneSpan21(text,phones,phoneIdx);
 return esc(text.slice(0,s))+'<span class="psTip4Hl is-'+tone+'">'+esc(text.slice(s,e))+'</span>'+esc(text.slice(e));
}
function pronHeardBreakdown21(w){
 const heardPhones=(Array.isArray(w?.phones)?w.phones:[]).filter(p=>p&&p.heard);
 if(!heardPhones.length)return '';
 return heardPhones.map(p=>pronSoundLabel21(p.heard)).filter(Boolean).join(' · ');
}
function pronSpokenWordHtml21(w,phoneIdx,weakPhone){
 const text=w?.word||'';
 const allPhones=Array.isArray(w?.phones)?w.phones:[];
 const heardPhones=allPhones.filter(p=>p&&p.heard);
 if(!heardPhones.length){
  if(weakPhone&&weakPhone.kind==='omission')return '<span class="psTip4Hl is-err is-omit">'+esc(text)+'</span>';
  return pronHighlightWordSlice21(w,phoneIdx,'err');
 }
 const cap=/^[A-Z]/.test(text);
 const segs=[];
 heardPhones.forEach((p,i)=>{
  let chunk=pronPhoneToEnglish21(p.heard,i===heardPhones.length-1);
  if(!chunk)return;
  if(!segs.length&&cap)chunk=chunk.charAt(0).toUpperCase()+chunk.slice(1);
  const isErr=p===weakPhone||p.kind==='substitution'||p.kind==='insertion'||p.status==='practice';
  if(segs.length&&segs[segs.length-1].isErr===isErr)segs[segs.length-1].t+=chunk;
  else segs.push({isErr,t:chunk});
 });
 if(!segs.length)return pronHighlightWordSlice21(w,phoneIdx,'err');
 return segs.map(s=>s.isErr?'<span class="psTip4Hl is-err">'+esc(s.t)+'</span>':esc(s.t)).join('');
}
function pronWordSheet21(r,w,index){
 const guided=r.guided21===true,playable=guided||canPlay(r);
 const usable=w.status!=='uncertain'&&w.phones?.length;
 const wordBand=pronBandClass21(w.score);
 const scoredSylls=Array.isArray(w.syllables)&&w.syllables.length?w.syllables:null;
 const guide=!r.syllable21&&!scoredSylls&&typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
 let heroWordHtml='';
 if(scoredSylls&&scoredSylls.length>=2){
  const chunks=pronSliceWord21(w.word,scoredSylls.map(s=>(s.hint||'').length||(s.phones||[]).length||1));
  heroWordHtml='<div class="psBvSyllWord" aria-label="'+esc(w.word)+'">'+chunks.map((ch,si)=>{
   const s=scoredSylls[si];
   const sBand=Number.isFinite(s.score)?pronBandClass21(s.score):wordBand;
   const pct=Number.isFinite(s.score)?'<small class="psBvSyllPct">'+Math.round(s.score)+'%</small>':'';
   return '<button type="button" class="psBvSyllChunk psBvSyllTap'+sBand+(s.strong?' is-stressed':'')+'" data-a="pronSyllSheet21" data-v="'+index+'-'+si+'" aria-label="Practise syllable '+esc(s.hint||ch)+(Number.isFinite(s.score)?', '+Math.round(s.score)+' percent':'')+'"><span>'+esc(ch)+'</span>'+pct+'</button>';
  }).join('<span class="psBvSyllPipe" aria-hidden="true"></span>')+'</div>';
 }else if(guide&&guide.length>=2){
  heroWordHtml='<div class="psBvSyllWord" aria-label="'+esc(w.word)+'">'+guide.map(g=>'<span class="psBvSyllChunk'+wordBand+(g.strong?' is-stressed':'')+'">'+esc(g.hint)+'</span>').join('<span class="psBvSyllPipe" aria-hidden="true"></span>')+'</div>';
 }else{
  heroWordHtml='<div class="psBvSyllWord" aria-label="'+esc(w.word)+'">'+pronSyllableSpans21(w)+'</div>';
 }
 const respellStrip=pronRespellingChip21(w,false);
 const weakIdx=(w.phones||[]).findIndex(p=>p.expected&&p.status==='practice'&&!pronUnclearPhone21(p));
 const weakPhone=weakIdx>=0?w.phones[weakIdx]:null;
 const summaryPill=weakPhone&&weakPhone.kind==='substitution'&&weakPhone.heard
  ?'<button class="psBvStressPill" type="button" data-a="pronExplain21" data-v="'+index+'-'+weakIdx+'"><span class="psBvStressStar" aria-hidden="true">'+ic('coach',15)+'</span><span>The <b>'+esc(pronSoundLabel21(weakPhone.expected))+'</b> sounded like a <b>'+esc(pronSoundLabel21(weakPhone.heard))+'</b></span>'+ic('right',15)+'</button>'
  :(usable&&w.stressHint?'<button class="psBvStressPill" type="button" data-a="pronStress21" data-v="'+index+'"><span class="psBvStressStar" aria-hidden="true">'+ic('coach',15)+'</span><span>'+esc(w.stressHint.message)+'</span>'+ic('right',15)+'</button>':'');
 const prevTake=pronPreviousTake21(r);
 const prevWord=prevTake?pronAligned21(prevTake)?.words?.[index]:null;
 const deltaObj=pronDelta21(r,Number.isFinite(w.score)?w.score:pronScore21(r));
 const deltaBadge=deltaObj&&deltaObj.previous!==null
  ?'<span class="psBvDeltaPill '+(deltaObj.delta>=0?'is-up':'is-down')+'">'+(deltaObj.delta>=0?'+':'')+deltaObj.delta+'%</span>'
  :'';
 const soundRows=usable
  ?(w.phones||[]).map((p,pi)=>pronSoundRowHtml21(p,prevWord?.phones?.[pi],index,pi,playable,w.word,w.phones[pi-1]?.expected||'',w.phones[pi+1]?.expected||'')).join('')
  :'';
 const expPhones=(w.phones||[]).filter(p=>p.expected);
 const focusP=weakPhone||expPhones[0]||null;
 const expIdx=focusP?expPhones.indexOf(focusP):0;
 const wordScore=Number.isFinite(w.score)?Math.round(w.score):null;
 const youWordHtml=usable?pronSpokenWordHtml21(w,expIdx,weakPhone):esc(w.word);
 const okWordHtml=usable?pronHighlightWordSlice21(w,expIdx,'ok'):esc(w.word);
 const okSyllHtml=usable?pronRespellingChip21(w,false):'';
 const heardSub=usable?pronHeardBreakdown21(w):'';
 const youMeta=wordScore!=null
  ?'You said <span class="psTip4Acc'+pronBandClass21(wordScore)+'">· '+wordScore+'% accuracy</span>'
  :'You said';
 const compareCard=usable?'<div class="psTip4Card psBvCompareCard">'+
  '<div class="psTip4Row"><span class="psTip4Badge is-err" aria-hidden="true">'+ic('close',14)+'</span>'+
   '<div class="psTip4Text"><small>'+youMeta+'</small><div class="psTip4Word">'+youWordHtml+'</div>'+(heardSub?'<div class="psTip4HeardSub">Heard: '+esc(heardSub)+'</div>':'')+'</div>'+
   '<button class="psTip4Play" type="button" data-a="pronTake21" data-v="'+index+'" aria-label="Play your recording"'+(playable?'':' disabled')+'>'+ic('sound',18)+'</button>'+
  '</div>'+
  '<div class="psTip4Row"><span class="psTip4Badge is-ok" aria-hidden="true">'+ic('tick',14)+'</span>'+
   '<div class="psTip4Text"><small>Correct</small><div class="psTip4Word">'+okWordHtml+'</div>'+okSyllHtml+'</div>'+
   '<button class="psTip4Play" type="button" data-a="pronHear21" data-v="'+index+'" aria-label="Play Coach pronunciation">'+ic('sound',18)+'</button>'+
  '</div></div>':'';
 const saved=!!r.star20;
 const topBar='<div class="psBvTop">'+
  '<div class="psBvTopLeft">'+
  '<button class="psBvIconBtn" type="button" data-a="dismiss" aria-label="Close">'+ic('close',20)+'</button>'+
  deltaBadge+
  '</div>'+
  (usable&&Number.isFinite(w.score)?pronBvGaugeHtml21(w.score):'<div class="psBvTopTitle">'+esc(w.word)+'</div>')+
  '<div class="psBvTopRight">'+
  (usable?'<button class="psBvIconBtn psBvTipBtn" type="button" data-a="pronWordTip21" data-v="'+index+'" aria-label="Coach tip for '+esc(w.word)+'">'+ic('coach',18)+'</button>':'')+
  '<button class="psBvIconBtn'+(saved?' is-saved':'')+'" type="button" data-a="pronSaveTip21" aria-label="'+(saved?'Bookmarked':'Bookmark take')+'">'+ic(saved?'tick':'book',18)+'</button>'+
  '</div></div>';
 const playback='<div class="psBvPlayback">'+
  '<button class="psBvPlayPill" type="button" data-a="pronHear21" data-v="'+index+'">'+ic('sound',18)+'<span>Coach</span></button>'+
  '<button class="psBvPlayPill" type="button" data-a="pronTake21" data-v="'+index+'"'+(playable?'':' disabled')+'>'+ic('play',18)+'<span>You</span></button>'+
  '<button class="psBvPlayPill is-speed" type="button" data-a="pronSpeed21" data-v="'+index+'">'+esc(pronRate21)+'×</button>'+
  '</div>';
 sheet(w.word,'<div class="psBvSheet">'+topBar+
  '<div class="psBvScroll">'+
  '<div class="psBvHero">'+heroWordHtml+respellStrip+summaryPill+playback+'</div>'+
  compareCard+
  (soundRows?'<div class="psBvSounds">'+soundRows+'</div>':'<p class="psBvEmpty">'+esc(w.reason||'No reliable sound breakdown for this word.')+'</p>')+
  '</div>'+
  '<div class="psBvFoot">'+
   (!guided?'<button class="psBvPracticeBtn" type="button" data-a="pronRetry21" data-v="'+index+'">'+ic('mic',16)+'<span>Practice “'+esc(w.word)+'”</span></button>':'')+
   '<button class="psBvCloseBtn" type="button" data-a="dismiss">Close</button>'+
  '</div>'+
  '</div>');
}
function pronBreakdownSheet21(r,words){
 const score=pronScore21(r);
 const rows=words.map((w,i)=>{
  const scoredSylls=Array.isArray(w.syllables)&&w.syllables.length?w.syllables:null;
  const guide=!scoredSylls&&typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
  const parts=scoredSylls||guide||[{hint:w.word,strong:true,score:w.score}];
  const syllHtml=parts.map(s=>{
   const sb=Number.isFinite(s.score)?pronBandClass21(s.score):'';
   const pct=Number.isFinite(s.score)?' <small>'+Math.round(s.score)+'%</small>':'';
   return '<span class="psSyllChip'+(s.strong?' is-strong':'')+sb+'">'+esc(s.hint)+pct+'</span>';
  }).join('<span class="psSyllBar" aria-hidden="true">·</span>');
  const wBand=Number.isFinite(w.score)?pronBandClass21(w.score):'';
  const wScore=Number.isFinite(w.score)?Math.round(w.score)+'%':(pronWordStatus21[w.status]||'Unclear');
  return '<button class="psBreakWordCard21 '+w.status+wBand+'" type="button" data-a="pronWord21" data-v="'+i+'">'+
   '<div class="psBreakWordTop21"><b>'+esc(w.word)+'</b><span class="psSyllScore21'+wBand+'">'+esc(wScore)+'</span></div>'+
   '<div class="psBreakWordSylls21">'+syllHtml+'</div></button>';
 }).join('');
 sheet('Syllable breakdown','<div class="psBreakSheet21">'+
  (score!=null?'<div class="psSheetScore"><strong>'+score+'%</strong><span>Overall offline match · Tap any word to practise syllables</span></div>':'<p class="psSheetEstimate">Tap any word to inspect and practise its syllables.</p>')+
  '<div class="psBreakWordList21">'+rows+'</div></div>',btn('dismiss','Close','link'));
}
function pronSyllableSheet21(r,wi,si){
 const w=pronAligned21(r)?.words?.[wi];
 const s=w?.syllables?.[si];
 if(!w||!s)return;
 const playable=r.guided21===true||canPlay(r);
 const key=wi+'-'+si;
 const phoneChips=(s.phones||[]).filter(p=>p.expected||p.heard).map(p=>
  '<span class="psSyllPhonePill'+pronBandClass21(p.score)+'"><b>'+esc(pronSoundLabel21(p.expected||p.heard))+'</b> <small>/'+esc(p.expected||p.heard)+'/'+(Number.isFinite(p.score)?' '+Math.round(p.score)+'%':'')+'</small></span>'
 ).join('');
 const prosodyCue=pronProsodyCue21(s);
 sheet('Syllable · '+s.hint,
  '<div class="psSheetWord psSyllSheet">'+
  (Number.isFinite(s.score)?'<div class="psSyllSheetGauge">'+pronBvGaugeHtml21(s.score)+'</div>':'')+
  '<p class="psSyllSheetTitle"><b>'+esc(s.hint)+'</b> in “'+esc(w.word)+'” · <span class="psSyllRole">'+(s.strong?'Stressed syllable':'Unstressed syllable')+'</span></p>'+
  (phoneChips?'<div class="psSyllPhoneRow">'+phoneChips+'</div>':'')+
  (prosodyCue?'<p class="psSyllMetrics">'+esc(prosodyCue)+'</p>':'')+
  '<div class="psBvPlayback">'+
   '<button class="psBvPlayPill" type="button" data-a="pronHearSyll21" data-v="'+key+'">'+ic('sound',18)+'<span>Whole word</span></button>'+
   '<button class="psBvPlayPill" type="button" data-a="pronSliceSyll21" data-v="'+key+'"'+(playable&&s.clip?'':' disabled')+'>'+ic('play',18)+'<span>Your slice</span></button>'+
  '</div>'+
  (!r.guided21?'<div class="psSyllRecWrap">'+btn('pronRecordSyll21','Record “'+s.hint.toLowerCase()+'”','btn','mic',key)+'</div>':'')+
  '<small>Aligned audio slice for this syllable. Record it alone to lock in the mouth shape, then say the full word.</small>'+
  '</div>',
  btn('pronWord21','Back to '+w.word,'btn alt','back',wi)+btn('dismiss','Close','link'));
}
function pronSoundPick21(r,wi,pi){
 const w=pronAligned21(r)?.words?.[wi];
 const p=w?.phones?.[pi];
 return w&&p&&w.status!=='uncertain'&&p.status!=='uncertain'?{w,p}:null;
}
function pronExplainSheet21(r,wi,pi){
 const pick=pronSoundPick21(r,wi,pi); if(!pick)return;
 const {w,p}=pick;
 const prevP=pronNeighbor21(w.phones,pi,-1),nextP=pronNeighbor21(w.phones,pi,1);
 if(pronUnclearPhone21(p)){
  sheet('Unclear sound','<p>There was too little evidence to identify this sound. Listen back and record again in a quiet place.</p>',btn('dismiss','Close','link'));
  return;
 }
 const diag=typeof zipaPhonemeDiagnostic==='function'
  ?zipaPhonemeDiagnostic(p.expected,p.heard,p.kind,w.word,prevP,nextP):null;
 const tip=diag?.cue||zipaTips[p.expected]||p.tip||'Listen to the model and copy the mouth movement.';
 const expLabel=pronSoundLabel21(p.expected), heardLabel=pronSoundLabel21(p.heard);
 const reason=diag?.detail||(p.kind==='substitution'?'ZIPA heard '+heardLabel+' (/'+p.heard+'/) where the target is '+expLabel+' (/'+p.expected+'/).':
  p.kind==='omission'?'The '+expLabel+' (/'+p.expected+'/) sound was not detected in this take.':
  p.kind==='insertion'?'An extra '+heardLabel+' (/'+p.heard+'/) sound was detected.':'This sound matched the target well.');
 sheet('Explain my mistake',
  '<div class="psSheetWord">'+
  (diag?'<div class="psDiagBanner"><span class="psDiagTag">'+esc(diag.category.replace(/_/g,' '))+'</span><b>'+esc(diag.title)+'</b></div>':'')+
  '<p><b>'+esc(w.word)+' · '+esc(pronSoundLabel21(p.expected||p.heard))+' (/'+esc(p.expected||p.heard)+'/)</b> '+esc(reason)+'</p>'+
  (Number.isFinite(p.score)?'<p class="psSheetEstimate">Practice estimate for this sound: <b class="psSoundScore'+pronBandClass21(p.score)+'">'+Math.round(p.score)+'%</b></p>':'')+
  box('<b>How to fix it</b><p>'+esc(tip)+'</p>')+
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
// Side view, lips at left. Interactive anatomical diagram (reference position, never a camera diagnosis).
function pronMouthDiagram21(sound,opts={}){
 const activeSound=opts.compare&&opts.heard?opts.heard:sound;
 const part=opts.part||pronMouthState21.part||'tongue';
 const mode=opts.mode||pronMouthState21.mode||'start';
 const released=mode==='release';
 const key=opts.key||'';
 const group=choices=>choices.split(' ').includes(activeSound);
 const rounded=group('w u ʊ ɔ oʊ ɔɪ ʃ ʒ tʃ dʒ'),closed=group('b p m'),lip=group('v f');
 const unvoiced=group('θ s f ʃ tʃ p t k h'),stop=group('p b t d k ɡ');
 const baseOpen=closed?0:lip?4:group('ɑ æ aɪ aʊ')?29:rounded?10:16;
 const opening=released?Math.min(30,baseOpen+(closed?12:stop?8:4)):baseOpen;
 const front=rounded?19:29;
 const tip=released&&stop?(group('t d')?'66 48':group('k ɡ')?'62 72':'60 64'):
  group('θ ð')?'29 58':group('t d n l')?'64 34':group('s z')?'57 42':
  group('ɹ ɝ ɚ')?'85 43':group('ʃ ʒ tʃ dʒ')?'78 38':'60 71';
 const arch=released&&group('k ɡ')?'140 34 151 48':
  group('k ɡ ŋ')?'145 19 151 32':group('j i ɪ eɪ')?'90 18 118 47':
  group('u w ʊ')?'132 23 151 45':group('æ ɑ aɪ aʊ')?'110 85 151 77':'109 46 151 65';
 const air=stop&&!released
  ?'<circle cx="'+(closed?32:group('k ɡ')?136:62)+'" cy="'+(closed?53:group('k ɡ')?36:40)+'" r="7" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="3 2"/>'
  :'<path d="M98 46 Q62 48 16 54 M22 49 L14 54 L23 58" fill="none" stroke="var(--primary)" stroke-width="'+(released?'2.8':'2')+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(released?'none':'4 3')+'"/>';
 const voiceWave=unvoiced?'':'<path d="M174 84 q4 4 0 8 q4 4 0 8 M181 84 q4 4 0 8 q4 4 0 8" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/>';
 const hotspots=[
  ['lips',26,48,'Lips'],['teeth',52,44,'Teeth'],['ridge',66,30,'Ridge'],
  ['tongue',112,72,'Tongue'],['voice',178,92,'Voice'],['air',88,48,'Airflow']
 ];
 const dots=key?hotspots.map(([id,cx,cy,lbl])=>
  '<circle class="psMouthDot'+(part===id?' is-active':'')+'" cx="'+cx+'" cy="'+cy+'" r="'+(part===id?7:5)+'" data-a="pronMouthPart21" data-v="'+esc(id+'|'+key)+'" role="button" tabindex="0" aria-label="'+lbl+'"/>'
 ).join(''):'';
 const controls=key?'<div class="psMouthControls">'+
  '<div class="psMouthPills" role="tablist" aria-label="Articulation step">'+
   '<button class="psMouthPill'+(mode==='start'?' is-on':'')+'" type="button" data-a="pronMouthMode21" data-v="'+esc('start|'+key)+'">Start</button>'+
   '<button class="psMouthPill'+(mode==='release'?' is-on':'')+'" type="button" data-a="pronMouthMode21" data-v="'+esc('release|'+key)+'">Release</button>'+
  '</div>'+
  (opts.heard&&opts.heard!==sound?'<button class="psMouthPill'+(opts.compare?' is-on':'')+'" type="button" data-a="pronMouthSwap21" data-v="'+esc(key)+'">'+(opts.compare?'Showing You /'+esc(opts.heard)+'/':'Compare /'+esc(opts.heard)+'/')+'</button>':'')+
 '</div>'+
 '<div class="psMouthPartTabs">'+hotspots.map(([id,,,lbl])=>
  '<button class="psMouthTab'+(part===id?' is-on':'')+'" type="button" data-a="pronMouthPart21" data-v="'+esc(id+'|'+key)+'">'+lbl+'</button>'
 ).join('')+'</div>'+
 '<p class="psMouthCueBox"><b>'+esc(hotspots.find(h=>h[0]===part)?.[3]||'Tongue')+' (/'+esc(activeSound)+'/):</b> '+esc(pronMouthPartCue21(activeSound,part))+'</p>':'';
 return '<div class="psMouthWrap"><svg class="psArticulation" viewBox="0 0 210 126" role="img" aria-label="Interactive articulatory diagram for /'+esc(activeSound)+'/ with lips to the left">'+
  '<path d="M42 45 Q62 17 112 23 Q162 24 179 47 L183 101 M41 '+(51+opening)+' Q88 106 160 102" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M48 40 L46 54 H55 L60 35 Z M49 '+(59+opening)+' l8 1 3 11 -11 -4Z" fill="#f8fafc" stroke="#8792a5"/>'+
  '<path d="M'+tip+' Q'+arch+' Q170 72 170 101 L134 100 Q81 96 '+tip+'Z" fill="#d95b79"/>'+
  '<path d="M44 42 Q'+front+' 46 '+front+' 52 L43 52 M'+(lip?48:front)+' '+(52+opening)+' L43 '+(52+opening)+'" fill="none" stroke="#bd4864" stroke-width="7" stroke-linecap="round"/>'+
  air+voiceWave+dots+
  '<text x="8" y="34" font-size="9" fill="currentColor" opacity=".7">Lips</text>'+
  '<text x="48" y="28" font-size="9" fill="currentColor" opacity=".7">Teeth</text>'+
  '<text x="98" y="92" font-size="9" fill="#ffffff" font-weight="600">Tongue</text>'+
  '</svg><div class="psMouthMeta"><span class="psVoiceBadge '+(unvoiced?'is-unvoiced':'is-voiced')+'">'+(unvoiced?'Unvoiced · air only':'Voiced · throat vibrates')+'</span>'+
  '<span class="psAirBadge">'+(stop?(released?'Released burst':'Stop &amp; hold'):'Steady airflow')+'</span></div>'+controls+'</div>';
}
function pronWatchSheet21(r,wi,pi){
 const pick=pronSoundPick21(r,wi,pi); if(!pick)return;
 const {w,p}=pick, target=p.expected||p.heard, tip=zipaTips[p.expected]||zipaTips[p.heard]||'Watch the mouth shape and listen for the target sound.';
 const guide=typeof syllableGuide21==='function'?syllableGuide21(w.word):null;
 const demo=pronDemoForSound21(target);
 sheet('Mouth guide',
  '<div class="psSheetWord">'+pronMouthDiagram21(target,{key:'w:'+wi+'-'+pi,heard:p.heard,part:pronMouthState21.part,mode:pronMouthState21.mode,compare:pronMouthState21.compare})+
  '<p><b>/'+esc(target||'')+'/</b> in “'+esc(w.word)+'”</p>'+
  box('<b>Mouth cue</b><p>'+esc(tip)+'</p>')+
  (guide?.length?'<div class="psSheetSyllables">'+guide.map(s=>'<span class="psSyllPart'+(s.strong?' is-strong':'')+'">'+esc(s.hint)+'</span>').join('')+'</div>':'')+
  '<div class="tools playback">'+btn('pronSaySlow21','Hear slow','soft','sound',w.word)+btn('pronSay21','Hear normal','soft','sound',w.word)+
  (demo?btn('pronDemo21','Full step-by-step demo','soft','book',demo.id):'')+'</div>'+
  '<small>Side view · tap Lips, Teeth, Ridge, Tongue, Voice or Airflow to inspect each articulator.</small>'+
  '</div>',
  btn('pronWord21','Back to sounds','btn alt','back',wi)+btn('dismiss','Close','link'));
}
function pronDemosHub21(){
 sheet('Sound demonstrations',
  '<p class="psScaleLead">Original step-by-step articulation guides with interactive mouth diagrams and slow Coach audio.</p>'+
  list(pronDemos21.map(d=>line(d.title,d.subtitle,'book','pronDemo21',d.id)).join('')),
  btn('dismiss','Close','link'));
}
function pronDemoSheet21(demoId){
 const d=pronDemos21.find(x=>x.id===demoId)||pronDemos21[0];
 if(!d)return;
 const stepsHtml='<ol class="psDemoSteps">'+d.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
 const wordBtns='<div class="psDemoWords">'+d.words.map(word=>
  '<div class="psDemoWordRow"><b>'+esc(word)+'</b><div class="tools playback">'+
  btn('pronSaySlow21','0.7×','soft','sound',word)+btn('pronSay21','1.0×','soft','sound',word)+'</div></div>'
 ).join('')+'</div>';
 sheet(d.title,
  '<div class="psSheetWord psDemoSheet">'+
  pronMouthDiagram21(d.sound,{key:'d:'+d.id,heard:d.contrast,part:pronMouthState21.part,mode:pronMouthState21.mode,compare:pronMouthState21.compare})+
  '<div class="psDemoCard"><b>3-step physical guide</b>'+stepsHtml+'<small>'+esc(d.tip)+'</small></div>'+
  wordBtns+
  box('<b>Practice sentence</b><p>“'+esc(d.sentence)+'”</p><div class="tools playback">'+btn('pronSaySlow21','Hear slow','soft','sound',d.words[0])+btn('pronDemoPractice21','Practise this sound','btn','mic',d.id)+'</div>')+
  '</div>',
  btn('pronDemosHub21','All demonstrations','btn alt','back')+btn('dismiss','Close','link'));
}
function pronScaleSheet21(){
 if(typeof state!=='undefined'&&state?.prefs&&!state.prefs.seenPronScale21)state.prefs.seenPronScale21=true;
 const rows=[['excellent','90–100%','Excellent','Clear, confident sounds throughout.'],
  ['good','80–89%','Good','Most sounds are clear with one or two to polish.'],
  ['fair','60–79%','Fair','Several sounds need practice. Tap a highlighted word.'],
  ['weak','0–59%','Weak','Listen to Coach and try each sound slowly.']];
 sheet('Scoring scale',
  '<div class="psScaleSheet psBvScale">'+
  '<p class="psScaleLead">As you practise, each word and sound gets an offline ZIPA score.</p>'+
  '<div class="psBvScaleList">'+rows.map(([id,range,label,desc])=>
   '<div class="psBvScaleRow band-'+id+'"><div class="psBvScaleTop"><b>'+esc(range)+'</b><span class="psBvScaleTag">'+esc(label)+'</span></div><small>'+esc(desc)+'</small></div>'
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
 const metrics=w.stressMetrics||w.stressHint?.breakdown||[];
 const maxDur=Math.max(120,...metrics.map(m=>m.durationMs||0));
 const maxPitch=Math.max(1,...metrics.map(m=>m.pitchHz||0));
 const minDb=Math.min(-45,...metrics.map(m=>m.intensityDb??-45));
 const maxDb=Math.max(minDb+10,...metrics.map(m=>m.intensityDb??-20));
 const barsHtml=metrics.length?'<div class="psStressAcoustic"><small class="psStressFactorLabel">Measured via '+esc(w.stressHint?.factors||(metrics.some(m=>m.pitchHz>0)?'Pitch, duration & intensity':'Duration & intensity'))+'</small>'+
  metrics.map(m=>{
   const durPct=Math.max(12,Math.min(100,Math.round(100*(m.durationMs||30)/maxDur)));
   const intPct=Math.max(12,Math.min(100,Math.round(100*((m.intensityDb??minDb)-minDb)/(maxDb-minDb))));
   const pitchPct=m.pitchHz>0?Math.max(12,Math.min(100,Math.round(100*m.pitchHz/maxPitch))):0;
   return '<div class="psStressMetricRow'+(m.strong?' is-target':'')+'">'+
    '<div class="psStressMetricHead"><b>'+esc(m.hint)+'</b>'+(m.strong?'<span class="psStressTargetTag">Target</span>':'')+'</div>'+
    '<div class="psStressBars">'+
     (pitchPct?'<div class="psStressBarLine"><span>Pitch</span><i style="width:'+pitchPct+'%"></i><em>'+m.pitchHz+' Hz</em></div>':'')+
     '<div class="psStressBarLine"><span>Length</span><i style="width:'+durPct+'%"></i><em>'+m.durationMs+' ms</em></div>'+
     '<div class="psStressBarLine"><span>Volume</span><i style="width:'+intPct+'%"></i><em>'+m.intensityDb+' dB</em></div>'+
    '</div></div>';
  }).join('')+'</div>':'';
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
  '</div>'+barsHtml+
  '<button class="psBvCloseBtn" type="button" data-a="pronWord21" data-v="'+index+'">See all sounds</button>'+
  '</div>');
}
function pronTipSheet21(r,pair,focusWordIdx=null){
 const playable=r.guided21===true||canPlay(r);
 const aligned=!r.flagged?pronAligned21(r):null;
 const words=aligned?.words||[];
 if(!pair&&!words.length){
  sheet('Pronunciation',
   '<div class="psTip4Sheet">'+
   '<p class="psTip4Line">Unclear audio — listen to Coach and try recording again.</p>'+
   '<div class="psTip4Card">'+
    '<div class="psTip4Row"><span class="psTip4Badge is-err" aria-hidden="true">'+ic('close',14)+'</span><div class="psTip4Text"><small>You said</small><div class="psTip4Word">'+esc(r.text||'Your recording')+'</div></div><button class="psTip4Play" type="button" data-a="pronTake21" data-v="0" aria-label="Play your recording"'+(playable?'':' disabled')+'>'+ic('sound',18)+'</button></div>'+
    '<div class="psTip4Row"><span class="psTip4Badge is-ok" aria-hidden="true">'+ic('tick',14)+'</span><div class="psTip4Text"><small>Correct</small><div class="psTip4Word">'+esc(r.text||'Coach')+'</div></div><button class="psTip4Play" type="button" data-a="pronCoach" data-v="tip" aria-label="Play Coach">'+ic('sound',18)+'</button></div>'+
   '</div>'+
   '<button class="psTip4AllBtn" type="button" data-a="dismiss">Close</button>'+
   '</div>');
  return;
 }
 let wi=0,pi=-1,weakPhone=null;
 const hasExplicitWord=Number.isInteger(focusWordIdx)&&focusWordIdx>=0&&focusWordIdx<words.length;
 if(hasExplicitWord){
  wi=focusWordIdx;
  const wPhones=words[wi].phones||[];
  const wIdx=wPhones.findIndex(p=>p.expected&&p.status==='practice'&&!pronUnclearPhone21(p));
  const fbIdx=wIdx>=0?wIdx:wPhones.findIndex(p=>p.expected&&!pronUnclearPhone21(p));
  pi=fbIdx>=0?fbIdx:0;
  weakPhone=wPhones[pi]||null;
 }else{
  const scoredList=words.map((w,i)=>({w,i,sc:Number.isFinite(w.score)?w.score:999})).sort((a,b)=>a.sc-b.sc);
  for(const entry of scoredList){
   const idx=(entry.w.phones||[]).findIndex(p=>p.expected&&p.status==='practice'&&!pronUnclearPhone21(p));
   if(idx>=0){wi=entry.i;pi=idx;weakPhone=entry.w.phones[idx];break}
  }
  if(!weakPhone&&scoredList.length){
   wi=scoredList[0].i;
   const fallbackIdx=(words[wi].phones||[]).findIndex(p=>p.expected&&!pronUnclearPhone21(p));
   pi=fallbackIdx>=0?fallbackIdx:0;
   weakPhone=(words[wi].phones||[])[pi]||null;
  }
 }
 const w=words[wi];
 const stressIdx=hasExplicitWord?(w.stressHint?wi:-1):words.findIndex(x=>x.stressHint);
 if(!pair&&stressIdx>=0&&(!weakPhone||weakPhone.status!=='practice')){pronStressSheet21(r,words[stressIdx],stressIdx);return}
 const expected=weakPhone?.expected||'';
 const heard=weakPhone?.heard||'';
 const targetLbl=expected?pronSoundLabel21(expected):'';
 const heardLbl=heard?pronSoundLabel21(heard):'';
 const heardBtn=heard?'<button class="psTip4Chip" type="button" data-a="pronHearPhone21" data-v="'+esc(heard)+'"><b>'+esc(heardLbl)+'</b>'+ic('sound',14)+'</button>':'';
 const targetBtn=expected?'<button class="psTip4Chip" type="button" data-a="pronHearPhone21" data-v="'+esc(expected)+'"><b>'+esc(targetLbl)+'</b>'+ic('sound',14)+'</button>':'';
 let headline='';
 if(pair){
  const pInfo=phonePair21(r.phone21);
  headline='Compare <b>'+esc(pInfo[0])+'</b> and <b>'+esc(pInfo[1])+'</b>. '+esc(pInfo[4]||'Listen closely.');
 }else if(weakPhone&&weakPhone.kind==='substitution'&&heard&&expected){
  headline='We heard '+heardBtn+' here. Try it with '+targetBtn;
 }else if(weakPhone&&weakPhone.kind==='omission'&&expected){
  headline='We missed '+targetBtn+' here. Try releasing '+targetBtn;
 }else if(weakPhone&&weakPhone.status==='practice'&&expected){
  headline='Focus on '+targetBtn+' in “'+esc(w.word)+'”.';
 }else if(expected){
  headline='“'+esc(w.word)+'” sounded clear. Keep '+targetBtn+' steady.';
 }else{
  headline='Listen and compare “'+esc(w.word)+'” with Coach.';
 }
 const expPhones=(w.phones||[]).filter(p=>p.expected);
 const expIdx=weakPhone?expPhones.indexOf(weakPhone):0;
 const youWordHtml=pronSpokenWordHtml21(w,expIdx,weakPhone);
 const okWordHtml=pronHighlightWordSlice21(w,expIdx,'ok');
 const okSyllHtml=pronRespellingChip21(w,false);
 const heardSub=pronHeardBreakdown21(w);
 const weakScore=weakPhone&&!pronUnclearPhone21(weakPhone)&&Number.isFinite(weakPhone.score)?Math.round(weakPhone.score):null;
 const youMeta=weakScore!=null
  ?'You said <span class="psTip4Acc'+pronBandClass21(weakScore)+'">· '+weakScore+'% accuracy</span>'
  :(weakPhone?.kind==='omission'?'You said <span class="psTip4Acc band-weak">· Sound dropped</span>':'You said');
 const key=wi+'-'+(pi>=0?pi:0);
 const compareAction=(weakPhone&&expected&&heard)?'pronCompare21':'pronWatch21';
 const compareLabel=(weakPhone&&expected&&heard)?'Compare Sounds':'Mouth Guide';
 sheet('Pronunciation · '+w.word,
  '<div class="psTip4Sheet">'+
  '<div class="psTip4Line">'+headline+'</div>'+
  '<div class="psTip4Card">'+
   '<div class="psTip4Row"><span class="psTip4Badge is-err" aria-hidden="true">'+ic('close',14)+'</span>'+
    '<div class="psTip4Text"><small>'+youMeta+'</small><div class="psTip4Word">'+youWordHtml+'</div>'+(heardSub?'<div class="psTip4HeardSub">Heard: '+esc(heardSub)+'</div>':'')+'</div>'+
    '<button class="psTip4Play" type="button" data-a="pronTake21" data-v="'+wi+'" aria-label="Play your full recording"'+(playable?'':' disabled')+'>'+ic('sound',18)+'</button>'+
   '</div>'+
   '<div class="psTip4Row"><span class="psTip4Badge is-ok" aria-hidden="true">'+ic('tick',14)+'</span>'+
    '<div class="psTip4Text"><small>Correct</small><div class="psTip4Word">'+okWordHtml+'</div>'+okSyllHtml+'</div>'+
    '<button class="psTip4Play" type="button" data-a="pronHear21" data-v="'+wi+'" aria-label="Play Coach pronunciation">'+ic('sound',18)+'</button>'+
   '</div>'+
  '</div>'+
  (expected?'<button class="psTip4Compare" type="button" data-a="'+compareAction+'" data-v="'+key+'"><span class="psTip4CompareIcon" aria-hidden="true">'+ic('sound',18)+'</span><span class="psTip4CompareLbl">'+compareLabel+'</span>'+ic('right',18)+'</button>':'')+
  '<button class="psTip4AllBtn" type="button" data-a="pronWord21" data-v="'+wi+'">See all sounds</button>'+
  '</div>');
}
function pronAction(a,id,el,guided=null){
 const result=guided||(page==='report'?item:null);
 const usable=result&&!result.flagged;
 const v=el?.dataset.v??id;
 if(a==='pronScale21'){pronScaleSheet21();return true}
 if(a==='pronDemosHub21'){pronDemosHub21();return true}
 if(a==='pronDemo21'){pronDemoSheet21(String(v||''));return true}
 if(a==='pronDemoPractice21'){
  const d=pronDemos21.find(x=>x.id===String(v||''));
  if(d){
   const targets=[...d.words,d.sentence].map((prompt,i)=>({id:'demo-'+d.id+'-'+i,prompt}));
   startPronSet({skill:'free',targets});
  }
  return true;
 }
 if(a==='pronWeakPractice21'){startWeakSoundSession21();return true}
 if(a==='pronMouthPart21'||a==='pronMouthMode21'||a==='pronMouthSwap21'){
  const raw=String(v||'');
  let key=raw;
  if(a==='pronMouthPart21'){const parts=raw.split('|');pronMouthState21.part=parts[0]||'tongue';key=parts[1]||'';}
  else if(a==='pronMouthMode21'){const parts=raw.split('|');pronMouthState21.mode=parts[0]==='release'?'release':'start';key=parts[1]||'';}
  else if(a==='pronMouthSwap21'){pronMouthState21.compare=!pronMouthState21.compare;}
  if(key.startsWith('d:'))pronDemoSheet21(key.slice(2));
  else if(key.startsWith('w:')&&usable){const [wi,pi]=key.slice(2).split('-').map(Number);pronWatchSheet21(result,wi,pi);}
  return true;
 }
 if(a==='pronSyllSheet21'||a==='pronHearSyll21'||a==='pronSliceSyll21'||a==='pronRecordSyll21'){
  if(!usable)return true;
  const [wi,si]=String(v).split('-').map(Number);
  const w=pronAligned21(result)?.words?.[wi];
  const s=w?.syllables?.[si];
  if(!w||!s)return true;
  if(a==='pronSyllSheet21'){pronSyllableSheet21(result,wi,si);return true}
  if(a==='pronHearSyll21'){clearSound();send('speak',{text:w.word,rate:.7,offline31:true});return true}
  if(a==='pronSliceSyll21'){
   if((guided||canPlay(result))&&s.clip)send('play',{id:result.id,speed:.75,from21:s.clip[0],to21:s.clip[1]});
   return true;
  }
  if(a==='pronRecordSyll21'&&!guided){
   const prompt=w.word, syllable21=s.key||result.syllable21;
   if(!zipaSyllableTarget(prompt,syllable21)){toast('Syllable unavailable. Try the whole word.');return}
   clearSound();
   if(pronQueue?.take===item&&pronQueue.lesson===lesson){
    const parent=pronQueue;
    startPronSet({skill:'free',syllable21,targets:[{id:'syll-retry-'+wi+'-'+si,prompt}]});
    pronQueue.returnQueue=parent;
   }else startLine39(prompt,'Syllable practice - '+w.word,syllable21);
   return true;
  }
  return true;
 }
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
   if(words?.length===1)pronWordSheet21(result,words[0],0);
   else if(words?.length>1)pronBreakdownSheet21(result,words);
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
  if(typeof v==='string'&&/^[\p{L}]+(?:['’\-][\p{L}]+)*$/u.test(v)&&v.length<=60){
   clearSound();
   const prevQ=(pronQueue&&pronQueue.lesson===lesson&&['setup','report'].includes(page))?pronQueue:null;
   if(prevQ)startPronSet({skill:'words',title:'Word practice',returnQueue:prevQ,targets:[{id:'word-drill-'+v.toLowerCase(),prompt:v,cue:'Practise “'+v+'” clearly, then tap Done to return.'}]});
   else startLine39(v,'Word practice');
  }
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
 if(!['pronWord21','pronWordTip21','pronHear21','pronTake21','pronRetry21'].includes(a))return false;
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
 if(a==='pronWordTip21'){pronTipSheet21(result,false,Number(v));return true;}
 if(a==='pronHear21'){
  clearSound();
  send('speak',{text:word.word,rate:pronRate21,offline31:true});
 }
 if(a==='pronRetry21'&&!guided){
  if(item.syllable21)startLine39(word.word,'Whole word practice');
  else if(target21(item.phone21))startPhone21(item.phone21);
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
  Array.isArray(u)&&u.length>=3&&u.length<=6&&typeof u[0]==='string'&&u[0].length===1&&
  Number.isInteger(u[1])&&u[1]>=0&&u[1]<60000&&(!i||u[1]>=z.units[i-1][1])&&
  Number.isFinite(u[2])&&u[2]>=-90&&u[2]<=0&&
  (u.length<4||Number.isFinite(u[3])&&u[3]>=0&&u[3]<=1)&&
  (u.length<5||Number.isFinite(u[4])&&u[4]>=0&&u[4]<=10000)&&
  (u.length<6||Number.isFinite(u[5])&&u[5]>=0&&u[5]<=1000))&&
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
 recordPronBackground21(r,true);
 const sc=pronScore21(r);
 if(Number.isFinite(sc))pronCue21(sc>=80?'clear':'retry');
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
 recordPronBackground21(r,true);
 if(page==='report'&&item===r)render(false);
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
 return r.video21?box(eyebrow(esc(r.video21))+'<small>Recorded from a local video clip.</small>'):'';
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
 case 'pronDaily10Start21':pronDaily10Start21();break;
 case 'pronWeakDrill21':pronWeakStart21();break;
 case 'pronJustSpeak21':pronJustSpeak21();break;
 case 'pronDismissPrimer21':if(typeof state!=='undefined'&&state.prefs){state.prefs.pronPrimerDismissed=true;if(typeof persist==='function')persist();render(false);}break;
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
const PRON_PRACTICE_BANK_21=[
 {id:'vowels',title:'Short & Long Vowels',sounds:'/ɪ/ /iː/ /ʊ/ /uː/ /e/ /æ/ /ʌ/ /ɑː/ /ɒ/ /ɔː/ /ɜː/ /ə/',
  words:['ship','sheep','full','fool','bed','bad','cup','cart','cot','caught','bird','about'],
  sentences:['The sheep slept quietly on the ship.','He felt full after swimming in the cool pool.','Put the red pen next to the black bag.','She drank a hot cup of coffee in the park.','We bought a small clock on a warm August morning.','The early bird heard a gentle murmur about work.','Leave the green seat free for three people.','A clever learner checks every syllable carefully.']},
 {id:'diphthongs',title:'Diphthongs (Gliding Vowels)',sounds:'/eɪ/ /aɪ/ /ɔɪ/ /aʊ/ /oʊ/ /ɪə/ /eə/',
  words:['train','rain','light','smile','voice','choice','house','cloud','phone','stone'],
  sentences:['The morning train arrived late in the rain.','Her bright smile made the night feel lighter.','Use a clear voice to explain your choice.','Dark clouds gathered above the brown house.','Please hold the phone near the open window.','We can hear the clear ocean air from here.','They shared a quiet pair of chairs upstairs.']},
 {id:'th',title:'TH & Dental Sounds',sounds:'/θ/ (voiceless) · /ð/ (voiced)',
  words:['think','thank','three','thumb','healthy','both','this','that','mother','breathe'],
  sentences:['I think three thousand people attended the marathon.','Thank you for bringing both of those thick notebooks.','This weather is much smoother than last Thursday.','My mother and brother gather together every month.','Breathe in slowly through your nose and relax your throat.','Neither path through the forest was anything like the other.']},
 {id:'fricatives',title:'Fricatives & Sibilants',sounds:'/f/ /v/ /s/ /z/ /ʃ/ /ʒ/ /h/',
  words:['fine','vine','safe','save','sip','zip','shoe','measure','vision','habit','hotel','voice'],
  sentences:['Five fresh figs sat beside a bowl of sweet grapes.','Please save the safe copy before leaving the office.','The busy bees buzzed softly near the sunny fence.','She washed the shiny dishes and brushed her shoes.','It was a real pleasure to share that clear vision.','He hurried home to the quiet hotel on the hill.','A gentle breeze moved across the zebra enclosure.','Focus on smooth airflow for every fricative sound.']},
 {id:'stops',title:'Stops & Plosives',sounds:'/p/ /b/ /t/ /d/ /k/ /g/',
  words:['paper','baker','time','dime','cold','gold','people','bottle','ticket','doctor','kitchen','garden'],
  sentences:['Pat packed a crisp paper bag for the picnic.','The baker brought warm bread back before breakfast.','Take ten minutes to double-check the departure time.','The doctor wrote down every detail on the pad.','Keep a clean cup of cold water in the kitchen.','The green gate opened onto a quiet garden path.']},
 {id:'affricates',title:'Affricates (CH & J)',sounds:'/tʃ/ · /dʒ/',
  words:['chair','check','watch','kitchen','juice','jacket','bridge','language'],
  sentences:['Check the wooden chair beside the kitchen table.','Choose a fresh peach and a glass of orange juice.','The cheerful teacher watched each student closely.','Jack wore a dark jacket while jogging across the bridge.','Learning a new language takes patience and courage.','Which gentle joke made the whole audience chuckle?']},
 {id:'liquids',title:'Liquids, Glides & Nasals',sounds:'/ɹ/ /l/ /w/ /j/ /m/ /n/ /ŋ/',
  words:['right','light','really','yellow','water','window','young','music','morning','singing','strong','evening'],
  sentences:['Turn right at the bright yellow traffic light.','Please leave a little room along the rail.','Warm water washed over the wooden window sill.','The young musician played a familiar tune yesterday.','Many neighbours met in the market this morning.','She was singing a relaxing song during the long evening.','We really enjoy walking slowly along the river.','Bring your strong running shoes for the morning trail.']},
 {id:'clusters',title:'Consonant Clusters & Endings',sounds:'str-/spl- · -ed (/t/ /d/ /ɪd/) · -s/-z',
  words:['street','spring','splash','helped','played','wanted','books','friends','months','clothes'],
  sentences:['Strong spring winds swept straight down the street.','She helped her friends pack six boxes of books.','They played outside until the rain splashed the steps.','We wanted to visit three different places this month.','He folded his clean clothes and placed them on the shelf.','The crisp script explained every complex step clearly.','She asked for twelve fresh tickets at the desk.']}
];
function pronBankSectionStats21(c){
 if(!c)return {avg:null,count:0};
 const scores=[];
 const mem=cleanPronMemory21(typeof state!=='undefined'?state?.pronMemory21:null);
 const saved=mem.sections?.[c.id];
 const wordSet=new Set((c.words||[]).map(w=>w.trim().toLowerCase()));
 const sentSet=new Set((c.sentences||[]).map(s=>s.trim().toLowerCase()));
 for(const w of wordSet){
  const rec=mem.words?.[w];
  if(rec&&Number.isFinite(rec.lastScore))scores.push(rec.lastScore);
 }
 const log=typeof state!=='undefined'&&Array.isArray(state.log)?state.log:[];
 const seenTake=new Set();
 for(const row of log){
  if(!row||row.mode!=='shadow'||row.flagged||!(row.seconds>0))continue;
  const t=pronTake21(row),txt=(t.text||'').trim().toLowerCase();
  if(!txt||seenTake.has(txt))continue;
  if(!wordSet.has(txt)&&!sentSet.has(txt))continue;
  const sc=pronScore21(t);
  if(Number.isFinite(sc)){seenTake.add(txt);if(!wordSet.has(txt)||!Number.isFinite(mem.words?.[txt]?.lastScore))scores.push(sc);}
 }
 if(scores.length){
  const avg=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
  return {avg,count:scores.length};
 }
 if(saved&&Number.isFinite(saved.avg))return {avg:saved.avg,count:saved.count||1};
 return {avg:null,count:0};
}
function pronBankHub21(){
 const totalW=PRON_PRACTICE_BANK_21.reduce((n,c)=>n+c.words.length,0);
 const totalS=PRON_PRACTICE_BANK_21.reduce((n,c)=>n+c.sentences.length,0);
 sheet('Practice bank','<p class="psSheetEstimate">'+totalW+' words & '+totalS+' sentences across all English phoneme sounds. Pick a sound group to start.</p>'+list(
  PRON_PRACTICE_BANK_21.map(c=>{
   const st=pronBankSectionStats21(c);
   const avgTxt=st.avg!=null?'Avg '+st.avg+'%':'Not practised yet';
   return line(c.title,c.sounds+' · '+c.words.length+'w, '+c.sentences.length+'s · '+avgTxt,'sound','pronBankCat21',c.id);
  }).join('')),
  btn('dismiss','Close','link'));
}
function pronBankCat21(id){
 const c=PRON_PRACTICE_BANK_21.find(x=>x.id===id);
 if(!c)return;
 const st=pronBankSectionStats21(c);
 const band=st.avg!=null&&typeof zipaBand==='function'?zipaBand(st.avg):null;
 const avgCard=st.avg!=null?'<div class="psSectionAvgCard'+(band?' band-'+band.id:'')+'"><div><b>Your section average</b><small style="display:block">Based on '+st.count+' scored '+(st.count===1?'item':'items')+'</small></div><strong>'+st.avg+'%</strong></div>':'';
 const wordChips='<div class="psBankPreview21">'+c.words.map(w=>'<span class="psSyllChip">'+esc(w)+'</span>').join('')+'</div>';
 const sentList='<ul class="psBankSents21">'+c.sentences.slice(0,3).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
 sheet(c.title,'<div class="psBankCatSheet21"><small>'+esc(c.sounds)+'</small>'+avgCard+section('Sample words ('+c.words.length+')')+wordChips+section('Sample sentences ('+c.sentences.length+')')+sentList+'</div>',
  btn('pronBankStart21','Practise mixed (words + sentences)','btn','mic',c.id+':mixed')+
  btn('pronBankStart21','Practise words ('+c.words.length+')','btn alt','book',c.id+':words')+
  btn('pronBankStart21','Practise sentences ('+c.sentences.length+')','btn alt','sound',c.id+':sentences')+
  btn('pronBankHub21','All sound groups','link','back'));
}
function pronBankStart21(spec){
 const [id,mode]=String(spec||'').split(':');
 const c=PRON_PRACTICE_BANK_21.find(x=>x.id===id);
 if(!c)return;
 const items=mode==='words'?c.words:mode==='sentences'?c.sentences:[...c.words.slice(0,6),...c.sentences.slice(0,4)];
 hide();clearSound();
 startPronSet({skill:'free',sectionId:c.id,sectionTitle:c.title,targets:items.map((prompt,i)=>({id:'bank-'+c.id+'-'+mode+'-'+i,prompt}))});
}
function practiceBank39(){
 return section('Guided practice')+list(
   line('Practice bank (All sounds)','86 words & 56 sentences covering every phoneme','book','pronBankHub21')+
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
     if(!phone.expected||pronUnclearPhone21(phone)||!['practice','match'].includes(phone.status))continue;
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
function startLine39(text,heading,syllable21){
 if(!text)return;
 begin('shadow',{seconds:30,override:{text,heading,...(syllable21?{syllable21}:{}),prompt:'Listen, then echo the line. Match the pauses and stress.',hint:[],slot:-1,prep:0}});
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
const PRON_SOUND_WORDS_21={
 'θ':['think','thank','three','thumb','healthy','both','thin','through'],
 'ð':['this','that','mother','breathe','weather','brother','smooth','other'],
 'ɹ':['right','really','red','around','spring','street','bright','river'],
 'l':['light','late','glass','yellow','little','leave','feel','clean'],
 'ɪ':['ship','live','sit','ticket','kitchen','build','finish','six'],
 'i':['sheep','leave','seat','people','evening','green','sweet','free'],
 'ɛ':['bed','red','check','healthy','friend','every','gentle','letter'],
 'æ':['bad','cap','matter','jacket','habit','black','pack','back'],
 'ʌ':['cup','thumb','mother','month','brother','sunny','double','country'],
 'ɑ':['cot','cart','doctor','garden','calm','bottle','father','park'],
 'ɔ':['caught','warm','morning','walk','talk','water','broad','coffee'],
 'ʊ':['full','pull','book','good','wooden','could','should','foot'],
 'u':['fool','pool','shoe','juice','music','smooth','choose','through'],
 'ɝ':['bird','early','work','world','learn','first','turn','heard'],
 'ɚ':['over','mother','doctor','water','paper','baker','better','letter'],
 'ə':['about','develop','comfortable','banana','around','today','quiet','problem'],
 'eɪ':['train','rain','safe','save','paper','baker','late','day'],
 'aɪ':['light','smile','right','fine','time','dime','bright','night'],
 'ɔɪ':['voice','choice','enjoy','point','noise','join','boy','coin'],
 'aʊ':['house','cloud','around','sound','about','down','brown','thousand'],
 'oʊ':['phone','stone','cold','gold','coat','hotel','window','both'],
 'f':['fine','safe','fresh','coffee','office','five','leaf','laugh'],
 'v':['vine','save','very','voice','over','evening','leave','live'],
 's':['sip','safe','seat','smile','street','spring','house','nice'],
 'z':['zip','zebra','music','busy','breeze','choose','friends','easy'],
 'ʃ':['shoe','ship','sheep','splash','finish','she','fresh','wash'],
 'ʒ':['measure','vision','pleasure','usual','decision','treasure','leisure'],
 'h':['habit','hotel','healthy','house','helped','hill','hurry','behind'],
 'p':['paper','people','pool','pack','spring','splash','cup','cap'],
 'b':['baker','bottle','bridge','bad','bed','bird','both','book'],
 't':['time','ticket','train','street','light','coat','wanted','water'],
 'd':['dime','doctor','day','dark','cold','gold','garden','played'],
 'k':['cold','kitchen','cup','cap','check','clock','clean','ticket'],
 'ɡ':['gold','garden','glass','green','goat','bag','big','good'],
 'g':['gold','garden','glass','green','goat','bag','big','good'],
 'tʃ':['chair','check','watch','kitchen','choice','peach','teacher','much'],
 'dʒ':['juice','jacket','bridge','language','gentle','orange','jog','joke'],
 'w':['water','window','watch','warm','weather','wine','walk','word'],
 'j':['young','yellow','yesterday','music','usual','year','yes','you'],
 'm':['mother','morning','music','measure','smile','time','thumb','warm'],
 'n':['nice','night','fine','vine','train','rain','phone','stone'],
 'ŋ':['singing','strong','morning','evening','long','think','thank','young']
};
function cleanPronMemory21(raw){
 const out={words:{},sounds:{},sections:{}};
 if(!raw||typeof raw!=='object')return out;
 const wOk=w=>typeof w==='string'&&/^[a-zA-Z'’-]{2,28}$/.test(w.trim());
 if(raw.words&&typeof raw.words==='object'){
  for(const [k,v] of Object.entries(raw.words).slice(0,160)){
   if(!v||typeof v!=='object'||!wOk(v.word||k))continue;
   const word=String(v.word||k).trim(),key=word.toLowerCase();
   const misses=Number.isFinite(v.misses)?Math.max(0,Math.min(999,Math.round(v.misses))):0;
   const lastScore=Number.isFinite(v.lastScore)?Math.max(0,Math.min(100,Math.round(v.lastScore))):null;
   const worstScore=Number.isFinite(v.worstScore)?Math.max(0,Math.min(100,Math.round(v.worstScore))):lastScore;
   const lastAt=Number.isFinite(v.lastAt)&&v.lastAt>0?v.lastAt:0;
   const sounds=Array.isArray(v.sounds)?[...new Set(v.sounds.filter(s=>typeof s==='string'&&s.length>0&&s.length<=4))].slice(0,6):[];
   out.words[key]={word,misses,lastScore,worstScore,lastAt,sounds};
  }
 }
 if(raw.sounds&&typeof raw.sounds==='object'){
  for(const [k,v] of Object.entries(raw.sounds).slice(0,80)){
   if(!v||typeof v!=='object'||typeof k!=='string'||!k||k.length>4)continue;
   const misses=Number.isFinite(v.misses)?Math.max(0,Math.min(999,Math.round(v.misses))):0;
   const lastAt=Number.isFinite(v.lastAt)&&v.lastAt>0?v.lastAt:0;
   const words=Array.isArray(v.words)?[...new Set(v.words.filter(wOk).map(w=>w.trim()))].slice(0,12):[];
   out.sounds[k]={sound:k,misses,lastAt,words};
  }
 }
 if(raw.sections&&typeof raw.sections==='object'){
  for(const [k,v] of Object.entries(raw.sections).slice(0,32)){
   if(!v||typeof v!=='object'||typeof k!=='string'||!/^[a-z0-9_-]{1,32}$/i.test(k))continue;
   const avg=Number.isFinite(v.avg)?Math.max(0,Math.min(100,Math.round(v.avg))):null;
   if(avg==null)continue;
   const count=Number.isFinite(v.count)?Math.max(1,Math.min(999,Math.round(v.count))):1;
   const lastAt=Number.isFinite(v.lastAt)&&v.lastAt>0?v.lastAt:0;
   out.sections[k]={avg,count,lastAt};
  }
 }
 return out;
}
function recordPronBackground21(r,saveNow=false){
 if(!r||typeof state==='undefined'||!state)return;
 const mem=cleanPronMemory21(state.pronMemory21);
 const now=Date.now();
 const wOk=w=>typeof w==='string'&&/^[a-zA-Z'’-]{2,28}$/.test(w.trim());
 const bumpSound=(sound,word)=>{
  if(!sound||typeof sound!=='string'||sound.length>4)return;
  const cur=mem.sounds[sound]||{sound,misses:0,lastAt:0,words:[]};
  cur.misses=Math.min(999,(cur.misses||0)+1);
  cur.lastAt=now;
  if(wOk(word)&&!cur.words.some(x=>x.toLowerCase()===word.trim().toLowerCase())){
   cur.words=[word.trim(),...cur.words].slice(0,12);
  }
  mem.sounds[sound]=cur;
 };
 const recordWord=(rawWord,score,weakSounds)=>{
  if(!wOk(rawWord))return;
  const word=rawWord.trim(),key=word.toLowerCase();
  const prev=mem.words[key];
  const isMiss=(Number.isFinite(score)&&score<80)||(Array.isArray(weakSounds)&&weakSounds.length>0);
  if(isMiss){
   const sc=Number.isFinite(score)?Math.round(score):(prev?.lastScore??55);
   const sounds=[...new Set([...(weakSounds||[]),...(prev?.sounds||[])])].slice(0,6);
   mem.words[key]={word,misses:Math.min(999,(prev?.misses||0)+1),lastScore:sc,worstScore:prev?.worstScore!=null?Math.min(prev.worstScore,sc):sc,lastAt:now,sounds};
  }else if(prev&&Number.isFinite(score)){
   mem.words[key]={...prev,lastScore:Math.round(score),lastAt:now};
  }
 };
 let changed=false;
 if(target21(r.phone21)&&r.match21&&Number.isFinite(r.match21.score)){
  const n=r.phone21,pair=phonePair21(n),word=pair[n%2];
  const sound=typeof zipaPhones==='function'?zipaPhones(pair[2+n%2]).join(''):pair[2+n%2];
  const weak=r.match21.score<80?[sound]:[];
  recordWord(word,r.match21.score,weak);
  if(weak.length)bumpSound(sound,word);
  changed=true;
 }else if(r.zipa21?.ipa){
  const aligned=pronAligned21(r);
  for(const w of (aligned?.words||[])){
   if(!wOk(w?.word))continue;
   const weakPhones=(w.phones||[]).filter(p=>p?.expected&&!pronUnclearPhone21(p)&&(p.status==='practice'||(Number.isFinite(p.score)&&p.score<75))).map(p=>p.expected);
   recordWord(w.word,w.score,weakPhones);
   for(const s of new Set(weakPhones))bumpSound(s,w.word);
   changed=true;
  }
 }
 if(!changed)return;
 const wEntries=Object.entries(mem.words).sort((a,b)=>(b[1].lastAt||0)-(a[1].lastAt||0)).slice(0,120);
 const sEntries=Object.entries(mem.sounds).sort((a,b)=>(b[1].misses||0)-(a[1].misses||0)||(b[1].lastAt||0)-(a[1].lastAt||0)).slice(0,60);
 state.pronMemory21={words:Object.fromEntries(wEntries),sounds:Object.fromEntries(sEntries),sections:mem.sections||{}};
 if(saveNow&&typeof persist==='function')persist();
}
function pronWordsForSound21(sound){
 if(!sound)return [];
 const seen=new Set(),out=[];
 const push=w=>{if(typeof w!=='string')return;const clean=w.trim(),key=clean.toLowerCase();if(!/^[a-zA-Z'’-]{2,28}$/.test(clean)||seen.has(key))return;seen.add(key);out.push(clean);};
 const demo=pronDemoForSound21(sound);
 if(demo?.words)for(const w of demo.words)push(w);
 if(Array.isArray(PRON_SOUND_WORDS_21[sound]))for(const w of PRON_SOUND_WORDS_21[sound])push(w);
 if(typeof pairs21!=='undefined'&&typeof zipaPhones==='function'){
  for(const p of pairs21){
   if(zipaPhones(p[2]).join('')===sound)push(p[0]);
   if(zipaPhones(p[3]).join('')===sound)push(p[1]);
  }
 }
 return out;
}
function pronDailyTen21(){
 const wordOk=w=>typeof w==='string'&&/^[a-zA-Z'’-]{2,28}$/.test(w.trim());
 const now=Date.now();
 const daySeed=typeof C!=='undefined'&&typeof C.dayNo==='function'?C.dayNo(now):Math.floor(now/86400000);
 const dateKey=typeof C!=='undefined'&&typeof C.dateKey==='function'?C.dateKey(now):new Date(now).toISOString().slice(0,10);
 const mem=cleanPronMemory21(typeof state!=='undefined'?state?.pronMemory21:null);
 const wordMap=new Map();
 const soundMap=new Map();
 for(const [k,v] of Object.entries(mem.words))wordMap.set(k,{...v,sounds:[...(v.sounds||[])]});
 for(const [k,v] of Object.entries(mem.sounds))soundMap.set(k,{...v,words:[...(v.words||[])]});
 // Merge historical shadow takes so earlier pronunciation misses are immediately included
 const log=typeof state!=='undefined'&&Array.isArray(state.log)?state.log:[];
 const takes=log.filter(r=>r&&r.mode==='shadow'&&!r.flagged&&r.seconds>0).sort((a,b)=>b.time-a.time).slice(0,40);
 const seenLatest=new Set();
 for(const row of takes){
  const r=pronTake21(row);
  if(target21(r.phone21)&&r.match21&&Number.isFinite(r.match21.score)){
   const n=r.phone21,pair=phonePair21(n),w=pair[n%2],key=w.toLowerCase();
   const sound=typeof zipaPhones==='function'?zipaPhones(pair[2+n%2]).join(''):pair[2+n%2];
   if(!seenLatest.has(key)){seenLatest.add(key);if(wordMap.has(key)&&!wordMap.get(key).lastAt)wordMap.get(key).lastScore=r.match21.score;}
   if(r.match21.score<80){
    if(!wordMap.has(key))wordMap.set(key,{word:w,misses:1,lastScore:r.match21.score,worstScore:r.match21.score,lastAt:r.time||0,sounds:[sound]});
    if(!soundMap.has(sound))soundMap.set(sound,{sound,misses:1,lastAt:r.time||0,words:[w]});
   }
  }else if(r?.zipa21?.ipa){
   const aligned=pronAligned21(r);
   for(const w of (aligned?.words||[])){
    if(!wordOk(w?.word))continue;
    const clean=w.word.trim(),key=clean.toLowerCase();
    const weakPhones=(w.phones||[]).filter(p=>p?.expected&&!pronUnclearPhone21(p)&&(p.status==='practice'||(Number.isFinite(p.score)&&p.score<75))).map(p=>p.expected);
    if(!seenLatest.has(key)){
     seenLatest.add(key);
     if(wordMap.has(key)&&Number.isFinite(w.score)&&!(wordMap.get(key).lastAt>(r.time||0)))wordMap.get(key).lastScore=Math.round(w.score);
    }
    if((Number.isFinite(w.score)&&w.score<80)||weakPhones.length){
     if(!wordMap.has(key))wordMap.set(key,{word:clean,misses:1,lastScore:Number.isFinite(w.score)?Math.round(w.score):60,worstScore:Number.isFinite(w.score)?Math.round(w.score):60,lastAt:r.time||0,sounds:weakPhones});
     for(const s of new Set(weakPhones)){
      if(!soundMap.has(s))soundMap.set(s,{sound:s,misses:1,lastAt:r.time||0,words:[clean]});
     }
    }
   }
  }
 }
 for(const rec of pronRecommendations21()){
  if(!rec?.sound)continue;
  const cur=soundMap.get(rec.sound)||{sound:rec.sound,misses:0,lastAt:0,words:[]};
  cur.misses=Math.max(cur.misses,rec.count||1);
  if(wordOk(rec.word)&&!cur.words.includes(rec.word))cur.words.push(rec.word);
  soundMap.set(rec.sound,cur);
 }
 const rankedSounds=[...soundMap.values()].filter(s=>s.misses>0).sort((a,b)=>b.misses-a.misses||(b.lastAt||0)-(a.lastAt||0));
 const repeatedSounds=new Set(rankedSounds.filter(s=>s.misses>=2).map(s=>s.sound));
 const topWeakSounds=rankedSounds.slice(0,5);
 const seen=new Set(),out=[];
 const pushItem=(word,reason,sound,score,source)=>{
  if(!wordOk(word)||out.length>=10)return false;
  const clean=word.trim(),key=clean.toLowerCase();
  if(seen.has(key))return false;
  seen.add(key);
  out.push({word:clean,reason,sound:sound||'',score:Number.isFinite(score)?score:null,source});
  return true;
 };
 // 1. Words that went wrong earlier (preferring ones with repeatedly wrong sounds)
 const wrongWords=[...wordMap.values()]
  .filter(w=>w.misses>0&&(w.lastScore==null||w.lastScore<85))
  .map(w=>{
   const repSound=(w.sounds||[]).find(s=>repeatedSounds.has(s))||(w.sounds||[])[0]||'';
   const repBonus=repSound&&repeatedSounds.has(repSound)?1000:0;
   const scorePenalty=100-(w.lastScore!=null?w.lastScore:50);
   return {...w,repSound,priority:repBonus+w.misses*30+scorePenalty};
  })
  .sort((a,b)=>b.priority-a.priority||(b.lastAt||0)-(a.lastAt||0));
 const wrongCap=topWeakSounds.length?6:10;
 for(const w of wrongWords){
  if(out.length>=wrongCap)break;
  const cue=w.repSound&&repeatedSounds.has(w.repSound)
   ?'Went wrong earlier ('+(w.lastScore!=null?w.lastScore+'%':'retry')+') · focuses on /'+w.repSound+'/.'
   :'Went wrong earlier'+(w.lastScore!=null?' ('+w.lastScore+'%)':'')+' — say it clearly today.';
  pushItem(w.word,cue,w.repSound,w.lastScore,'wrong');
 }
 // 2. Prefer words for any sound that is repeatedly wrong (rotated daily)
 if(topWeakSounds.length&&out.length<10){
  for(let pass=0;pass<4&&out.length<10;pass++){
   for(let si=0;si<topWeakSounds.length&&out.length<10;si++){
    const s=topWeakSounds[si];
    const pool=pronWordsForSound21(s.sound);
    if(!pool.length)continue;
    const start=(daySeed+pass*2+si)%pool.length;
    for(let step=0;step<pool.length;step++){
     const cand=pool[(start+step)%pool.length];
     const cue='Targets /'+s.sound+'/ ('+(s.misses>=2?'missed '+s.misses+'×':'needs practice')+') — '+(zipaTips[s.sound]||'listen to Coach and match the mouth shape.');
     if(pushItem(cand,cue,s.sound,null,'sound'))break;
    }
   }
  }
 }
 // 3. Any remaining earlier wrong words beyond initial cap
 for(const w of wrongWords){
  if(out.length>=10)break;
  pushItem(w.word,'Went wrong earlier'+(w.lastScore!=null?' ('+w.lastScore+'%)':'')+' — say it clearly today.',w.repSound,w.lastScore,'wrong');
 }
 // 4. Daily rotation from Practice Bank so there are always 10 words every day
 const bankPool=PRON_PRACTICE_BANK_21.flatMap(c=>c.words.map(w=>({word:w,cat:c.title})));
 if(bankPool.length&&out.length<10){
  const start=((daySeed*7)%bankPool.length+bankPool.length)%bankPool.length;
  const stride=5;
  for(let i=0;i<bankPool.length&&out.length<10;i++){
   const pick=bankPool[(start+i*stride)%bankPool.length];
   pushItem(pick.word,'Daily pronunciation drill · '+pick.cat,'',null,'daily');
  }
 }
 return {dateKey,words:out.slice(0,10),focusSounds:topWeakSounds.slice(0,3).map(s=>s.sound),wrongCount:wrongWords.length};
}
function pronDaily10Start21(){
 const daily=pronDailyTen21();
 if(!daily.words.length){toast('No practice words available yet.');return;}
 clearSound();
 startPronSet({skill:'words',title:'Today’s 10 words',returnTo:'hub',
  targets:daily.words.map((item,i)=>({id:'daily10-'+daily.dateKey+'-'+i,prompt:item.word,sound:item.sound||'',cue:item.reason}))});
}
function pronChallengeWords21(){
 return pronDailyTen21().words.map(x=>x.word);
}
function pronCue21(kind){
 try{
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'){
   navigator.vibrate(kind==='clear'?[12,24,12]:10);
  }
  const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
  if(!AC)return;
  const ctx=new AC(),osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
  osc.type='sine';
  if(kind==='clear'){osc.frequency.setValueAtTime(523.25,now);osc.frequency.exponentialRampToValueAtTime(659.25,now+0.11);}
  else if(kind==='start'){osc.frequency.setValueAtTime(440,now);}
  else{osc.frequency.setValueAtTime(330,now);}
  gain.gain.setValueAtTime(0.001,now);
  gain.gain.exponentialRampToValueAtTime(0.055,now+0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001,now+(kind==='clear'?0.18:0.1));
  osc.connect(gain);gain.connect(ctx.destination);
  osc.start(now);osc.stop(now+0.2);
  setTimeout(()=>{try{ctx.close();}catch{}},260);
 }catch{}
}
function pronProsodyCue21(s){
 if(!s)return '';
 const dur=Number.isFinite(s.duration)&&s.duration>0?s.duration:0;
 const pitch=Number.isFinite(s.pitchHz)&&s.pitchHz>0?s.pitchHz:0;
 if(s.strong){
  if(dur>0&&dur<110)return 'Stressed syllable sounded brief — hold it slightly longer with a clear vowel.';
  if(pitch>0&&pitch<105)return 'Try a small pitch lift on this stressed syllable so it stands out.';
  return 'Stressed syllable — keep the vowel full and slightly longer than its neighbours.';
 }
 if(dur>260)return 'Unstressed syllable ran long — keep it lighter and quicker.';
 return 'Unstressed syllable — keep it relaxed and steady.';
}
function pronWeakWords21(){
 const seen=new Set(),out=[];
 const log=typeof state!=='undefined'&&Array.isArray(state.log)?state.log:[];
 for(const row of log){
  if(!row||row.mode!=='shadow'||row.flagged||!(row.seconds>0))continue;
  const r=pronTake21(row);
  const aligned=r?.zipa21?.ipa?pronAligned21(r):null;
  for(const w of (aligned?.words||[])){
   if(!w?.word||!Number.isFinite(w.score)||w.score>=70)continue;
   const clean=w.word.trim(),key=clean.toLowerCase();
   if(!/^[a-zA-Z'’-]{2,28}$/.test(clean)||seen.has(key))continue;
   seen.add(key);out.push(clean);
   if(out.length>=12)return out;
  }
 }
 return out;
}
function pronWeakStart21(){
 const words=pronWeakWords21();
 if(!words.length){toast('No weak words queued yet — complete a pronunciation drill first.');return;}
 clearSound();
 startPronSet({skill:'words',title:'Retry weak words',returnTo:'hub',
  targets:words.map((w,i)=>({id:'weakw-'+i,prompt:w,cue:'Listen to Coach, then say “'+w+'” clearly.'}))});
}
function pronJustSpeak21(){
 clearSound();
 begin('shadow',{seconds:30,override:{text:'',heading:'Just speak (30s)',
  prompt:'Talk freely for 30 seconds about your day, a recent win, or a topic on your mind.',hint:[],slot:-1,prep:0}});
}
function pronSnapshot21(){
 const log=typeof state!=='undefined'&&Array.isArray(state.log)?state.log:[];
 const takes=log.filter(r=>r&&r.mode==='shadow'&&!r.flagged&&r.seconds>0);
 const scores=takes.slice(0,20).map(r=>pronScore21(pronTake21(r))).filter(Number.isFinite);
 const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;
 return {takes:takes.length,avg,weakCount:pronWeakWords21().length};
}
function pronCoach21(){
 if(pronPanel)return window.PronView.render(pronPanel);
 const snapshot=pronSnapshot21();
 const takes=snapshot.takes;
 const assessmentSummary=pronAssessmentSummary21();
 const daily=pronDailyTen21();
 const challengeWords=daily.words.map(x=>x.word);
 const showPrimer=!(typeof state!=='undefined'&&state?.prefs?.pronPrimerDismissed);
 return window.PronView.render({screen:'hub',itemId:'daily',offerAssessment:true,
  cue:'Choose a sound and practise it in words and sentences.',
  coachNote:daily.focusSounds.length?'Today\u2019s 10 words focus on '+daily.focusSounds.map(s=>'/'+s+'/').join(', ')+' and earlier misses'
   :takes?'Start today\u2019s 10 words or tap any word below'
   :'Start today\u2019s 10 words or take the 5-sentence sound check',
  days:pronHubDays21(),historyCount:takes,challengeWords,dailyFocusSounds:daily.focusSounds,assessmentSummary,snapshot,showPrimer});
}
function pronWeakSoundPlan21(takes=pronCheckedTakes21()){
 const recs=pronRecommendations21(takes).slice(0,4);
 const seen=new Set(),targets=[];
 const pushTarget=(prompt,sound,cue)=>{
  if(!prompt)return;
  const key=prompt.trim().toLowerCase();
  if(!key||seen.has(key))return;
  seen.add(key);
  targets.push({id:'weak-'+targets.length,prompt:prompt.trim(),sound:sound||'',cue:cue||'Focus on this weak sound slowly, then at natural pace.'});
 };
 for(const sample of recs){
  const label=pronSoundLabel21(sample.sound)+' (/'+sample.sound+'/)';
  const cue='Target '+label+' — '+(zipaTips[sample.sound]||'listen to Coach and match the mouth position.');
  const demo=pronDemoForSound21(sample.sound);
  if(sample.word)pushTarget(sample.word,sample.sound,cue);
  if(target21(sample.pair)){
   const pDef=phonePair21(sample.pair);
   pushTarget(pDef[sample.pair%2],sample.sound,cue);
  }
  if(demo){
   for(const w of demo.words.slice(0,2))pushTarget(w,sample.sound,cue);
   if(targets.length<8)pushTarget(demo.sentence,sample.sound,cue);
  }else if(pronPhoneSample21[sample.sound]){
   pushTarget(pronPhoneSample21[sample.sound],sample.sound,cue);
  }
  if(targets.length>=8)break;
 }
 const sounds=recs.map(r=>({sound:r.sound,label:pronSoundLabel21(r.sound),count:r.count,word:r.word}));
 return {
  sounds,
  targets:targets.slice(0,8),
  summary:sounds.length?'Targets '+sounds.map(s=>'/'+s.sound+'/').join(', ')+' from your recent audio checks.':'Record a few takes first so Cadence can detect your weak sounds.'
 };
}
function startWeakSoundSession21(){
 const plan=pronWeakSoundPlan21();
 if(!plan.targets.length){
  toast('Record a few takes first so Cadence can build your weak-sound plan.');
  return false;
 }
 startPronSet({skill:'free',targets:plan.targets});
 toast('Practising '+plan.sounds.map(s=>'/'+s.sound+'/').join(', '));
 return true;
}
function pronProsodyMetrics21(r,aligned){
 const words=(aligned?.words||[]).filter(w=>w.status!=='uncertain');
 const text=(r?.text||'').trim();
 // 1. Intonation (from r.pitch39 + punctuation)
 const rawPitch=Array.isArray(r?.pitch39)?r.pitch39:null;
 const voiced=rawPitch?rawPitch.filter(n=>Number.isFinite(n)&&n>=60&&n<=600):[];
 let intonation=null;
 if(voiced.length>=6){
  const sorted=voiced.slice().sort((a,b)=>a-b);
  const p10=sorted[Math.floor(sorted.length*0.1)]||sorted[0];
  const p90=sorted[Math.min(sorted.length-1,Math.floor(sorted.length*0.9))];
  const rangeSemi=Math.round(12*Math.log2(p90/Math.max(1,p10))*10)/10;
  const med=arr=>arr.slice().sort((a,b)=>a-b)[Math.floor(arr.length/2)];
  const tailShift=voiced.length>=8?Math.round(12*Math.log2(med(voiced.slice(-3))/Math.max(1,med(voiced.slice(-7,-3))))*10)/10:0;
  const contour=Math.abs(tailShift)<1.3?'Level':tailShift>0?'Rising':'Falling';
  const expectsRise=/\?$/.test(text)&&/^(are|is|am|was|were|do|does|did|can|could|will|would|should|have|has|had|may)\b/i.test(text);
  const expectsFall=/[.!]$/.test(text);
  const rating=rangeSemi<2.5?'Flat':rangeSemi<=9.5?'Natural':'Expressive';
  let cue='Good natural pitch movement across the phrase.';
  if(rangeSemi<2.5)cue='Pitch sounded fairly flat — lift your pitch slightly on the key content words.';
  else if(expectsRise&&contour!=='Rising')cue='Yes/no questions usually rise slightly on the last stressed syllable.';
  else if(expectsFall&&contour==='Rising')cue='Statements usually fall gently on the final word for a confident finish.';
  intonation={ready:true,rangeSemi,tailShift,contour,rating,cue};
 }else{
  intonation={ready:false,rangeSemi:null,contour:'Not measured',rating:'Pending',
   cue:'Tap Analyze intonation to measure your pitch curve and ending contour.'};
 }
 // 2. Fluency (from word timestamps, voice duration, and pauses)
 const timedWords=words.filter(w=>Array.isArray(w.clip)&&w.clip.length===2);
 const gaps=[];
 for(let i=1;i<timedWords.length;i++){
  const prevEnd=timedWords[i-1].clip[1]-150;
  const curStart=timedWords[i].clip[0]+100;
  const gap=Math.max(0,curStart-prevEnd);
  if(gap>=350)gaps.push(gap);
 }
 const speechSec=Number.isFinite(r?.voice)&&r.voice>0.4?r.voice
  :timedWords.length>=2?Math.max(0.5,(timedWords[timedWords.length-1].clip[1]-timedWords[0].clip[0])/1000)
  :Math.max(0.5,Number(r?.seconds)||1);
 const wordCount=words.length||text.split(/\s+/).filter(Boolean).length;
 const wpm=wordCount>0?Math.round(wordCount/(speechSec/60)):0;
 const longPauses=Math.max(gaps.length,Number.isInteger(r?.pauses)?r.pauses:0);
 const longestPauseMs=gaps.length?Math.round(Math.max(...gaps)):0;
 let fluencyRating='Steady',fluencyCue='Smooth pacing between words.';
 if(longPauses>=2||longestPauseMs>=750){
  fluencyRating='Choppy';
  fluencyCue='Link words inside each thought group instead of pausing mid-phrase.';
 }else if(wpm>0&&wpm<85){
  fluencyRating='Slow';
  fluencyCue='Try connecting short phrases together to build a natural rhythm (110–150 WPM).';
 }else if(wpm>185){
  fluencyRating='Fast';
  fluencyCue='Slow down slightly so final consonants and stressed vowels stay crisp.';
 }else if(longPauses===0&&wpm>=105&&wpm<=165){
  fluencyRating='Smooth';
  fluencyCue='Natural conversational pace with clean phrasing.';
 }
 const fluency={wpm,wordCount,longPauses,longestPauseMs,speechSec:Math.round(speechSec*10)/10,rating:fluencyRating,cue:fluencyCue};
 return {intonation,fluency};
}
function pronProsodyCards21(r,aligned){
 if(!aligned?.words||aligned.words.length<2)return '';
 const {intonation,fluency}=pronProsodyMetrics21(r,aligned);
 const intoBadge=intonation.ready?intonation.rating+' · '+intonation.contour+' ('+intonation.rangeSemi+' st)':'Tap to measure';
 const intoAction=!intonation.ready&&canPlay(r)?'<button class="psProsodyBtn" type="button" data-a="pitch39">Analyze intonation</button>':'';
 const fluBadge=(fluency.wpm?fluency.wpm+' WPM · ':'')+fluency.rating+(fluency.longPauses?' · '+fluency.longPauses+' pause'+(fluency.longPauses===1?'':'s'):'');
 return '<div class="psProsodyGrid" aria-label="Intonation and fluency feedback">'+
  '<div class="psProsodyCard"><div class="psProsodyHead"><b>Intonation</b><span class="psProsodyTag">'+esc(intoBadge)+'</span></div><p>'+esc(intonation.cue)+'</p>'+intoAction+'</div>'+
  '<div class="psProsodyCard"><div class="psProsodyHead"><b>Fluency</b><span class="psProsodyTag">'+esc(fluency.rating)+'</span></div><small class="psProsodyMeta">'+esc(fluBadge)+'</small><p>'+esc(fluency.cue)+'</p></div>'+
 '</div>';
}
function pronHistoryCharts21(attempts){
 const scored=[];
 for(const row of (attempts||[]).slice().sort((a,b)=>a.time-b.time)){
  const s=pronScore21(pronTake21(row));
  if(Number.isFinite(s))scored.push({time:row.time,score:Math.round(s)});
 }
 const recent=scored.slice(-20);
 let trendHtml='';
 if(recent.length>=2){
  const W=300,H=110,padL=28,padR=10,padT=12,padB=20;
  const xOf=i=>padL+(W-padL-padR)*(i/(recent.length-1));
  const yOf=s=>padT+(H-padT-padB)*(1-Math.max(0,Math.min(100,s))/100);
  const pts=recent.map((p,i)=>xOf(i).toFixed(1)+','+yOf(p.score).toFixed(1));
  const area='M '+pts[0]+' L '+pts.slice(1).join(' L ')+' L '+xOf(recent.length-1).toFixed(1)+','+(H-padB)+' L '+padL+','+(H-padB)+' Z';
  const first=recent[0].score,last=recent[recent.length-1].score,delta=last-first;
  const guides=[90,80,60].map(v=>'<line x1="'+padL+'" y1="'+yOf(v).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+yOf(v).toFixed(1)+'" stroke="var(--border)" stroke-dasharray="3 3"/><text x="2" y="'+(yOf(v)+3).toFixed(1)+'" font-size="8" fill="var(--muted)">'+v+'</text>').join('');
  const dots=recent.map((p,i)=>'<circle cx="'+xOf(i).toFixed(1)+'" cy="'+yOf(p.score).toFixed(1)+'" r="3" fill="var(--primary)"/>').join('');
  trendHtml='<div class="psHistChartCard"><div class="psHistChartHead"><b>Score trend (last '+recent.length+' takes)</b>'+
   '<span class="psHistDelta '+(delta>=0?'is-up':'is-down')+'">'+first+'% → '+last+'% ('+(delta>=0?'+':'')+delta+'%)</span></div>'+
   '<svg class="psHistSvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Pronunciation score trend from '+first+' percent to '+last+' percent">'+
   guides+'<path d="'+area+'" fill="var(--primary)" opacity=".12"/>'+
   '<polyline points="'+pts.join(' ')+'" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+dots+
   '</svg></div>';
 }
 // Per-phoneme accuracy bars from recent aligned takes
 const phStats=new Map();
 for(const row of (attempts||[]).slice(0,20)){
  const t=pronTake21(row);
  if(target21(t.phone21))continue;
  for(const w of pronAligned21(t)?.words||[]){
   for(const p of w.phones||[]){
    if(!p.expected||!Number.isFinite(p.score))continue;
    const cur=phStats.get(p.expected)||{sound:p.expected,sum:0,n:0};
    cur.sum+=p.score;cur.n++;
    phStats.set(p.expected,cur);
   }
  }
 }
 const phRows=[...phStats.values()].filter(x=>x.n>=2).map(x=>({sound:x.sound,avg:Math.round(x.sum/x.n),n:x.n}))
  .sort((a,b)=>a.avg-b.avg).slice(0,6);
 const phHtml=phRows.length?'<div class="psHistChartCard"><div class="psHistChartHead"><b>Sound accuracy breakdown</b><small>Lowest average first</small></div>'+
  '<div class="psHistBars">'+phRows.map(x=>
   '<div class="psHistBarRow"><span class="psHistPhone">/'+esc(x.sound)+'/ <small>'+esc(pronSoundLabel21(x.sound))+'</small></span>'+
   '<div class="psHistBarTrack"><i class="psHistBarFill'+pronBandClass21(x.avg)+'" style="width:'+Math.max(8,x.avg)+'%"></i></div>'+
   '<b class="psHistBarVal">'+x.avg+'%</b></div>'
  ).join('')+'</div></div>':'';
 return trendHtml+phHtml;
}
function pronSkills(){
 const weakPlan=pronWeakSoundPlan21();
 sheet('All skills',list(
  (weakPlan.sounds.length?line('Weak-sound practice',weakPlan.summary,'bolt','pronWeakPractice21'):'')+
  line('Sound demonstrations','10 step-by-step mouth & audio guides','book','pronDemosHub21')+
  line('Sound pairs','Compare similar words','ear','lab21')+
  line('Tongue twisters','Practise clear speech','sound','twisterHub21'))+
  practiceBank39(),btn('dismiss','Close','link'));
}
function pronStage(r,phase,feedback=''){
 const review=phase==='review',active=phase==='recording',pair=target21(r.phone21);
 const text=r.text||r.prompt,playable=review&&canPlay(r);
 const queued=pronQueue&&pronQueue.lesson===lesson&&(!review||pronQueue.take===r);
 const q=queued?window.PronSession.view(pronQueue.state):null;
 const m=pair&&r.match21?cleanMatch21(r.match21):null;
 const model={hosted:true,paused:active&&paused,screen:q?.skill==='assessment'?'assessment':'practice',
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
  const retryCheck=!checking&&!r.flagged&&!pair&&!r.zipa21?.ipa?shadowZipaCard21(r):'';
  extra=(checking?'<p role="status" class="psCheckingNote">Checking sounds…</p>':'')+noiseNote+retryCheck+
   (!pair&&r.zipa21?.truncated?'<p class="psCheckingNote">Only part of the recording was clear. Try a shorter line.</p>':'');
  if(pair&&m?.score!=null&&!r.flagged&&!checking)zipaScore=m.score;
  if(!pair&&!r.flagged&&r.zipa21?.issue)model.cue=r.zipa21.issue;
  if(!pair&&!r.flagged&&r.zipa21?.ipa&&shadowZipaBusy21!==r.id){
   zipaScore=pronScore21(r);
   model.cue=!r.text?'Listen back to your recording and check your clarity.':zipaScore==null?'No reliable sound match. Listen and compare, or retry a shorter line.':'Tap any highlighted word to polish its syllables.';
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
  model.cue=tips.length?'Tap a highlighted word to drill its syllables.':zipaScore>=80?'Clear — ready for Next.':'Tap a word to compare with Coach.';
 }
 if(review&&!r.flagged){
  model.hasBreakdown=!!words?.some(w=>w.status!=='uncertain'&&w.phones.length);
  model.agreementOnly=!pair&&zipaScore!=null&&!Number.isFinite(pronAligned21(r)?.score);
  if(zipaScore!=null){
   model.band=typeof zipaBand==='function'?zipaBand(zipaScore):null;
   const delta=pronDelta21(r,zipaScore);
   if(delta&&delta.previous!==null)model.delta=delta;
   model.verdict=zipaScore>=80?{label:'Clear · Ready for Next',tone:'ok'}:zipaScore>=60?{label:'Close · Tap a highlighted word',tone:'warn'}:{label:'Needs work · Listen & retry',tone:'err'};
   if(model.agreementOnly)model.coachMessage='Sound agreement only. This take has no confidence data.';
   else if(!pair)model.coachMessage=zipaScore>=90?'Excellent \u2014 clear, confident delivery.'
    :zipaScore>=80?'Good \u2014 clear overall. Tap Next or polish a word.'
    :zipaScore>=60?'Close \u2014 tap a highlighted word to polish its syllables.'
    :'Listen to Coach once, then retry slowly.';
  }
  const firstTip=tips[0],alignedWords=words||[];
  const weakest=alignedWords.map((w,i)=>({w,word:w.word,index:i,score:Number.isFinite(w.score)?w.score:999})).sort((a,b)=>a.score-b.score)[0];
  const focusEntry=alignedWords.length===1?{w:alignedWords[0],word:alignedWords[0].word,index:0}:(weakest||null);
  if(focusEntry&&!pair){
   model.focusWord={word:focusEntry.word,index:focusEntry.index};
   model.respellingHtml=pronRespellingChip21(focusEntry.w,alignedWords.length>1);
  }
  const stressWord=alignedWords.find(w=>w.stressHint);
  model.hasStress=!!stressWord&&!firstTip;
  if(!pair)model.coachTip=firstTip
   ?'Focus on “'+firstTip.word+'”. '+firstTip.tip
   :stressWord?stressWord.stressHint.message+'. Listen for pitch as well as length.'
   :model.cue;
  if(!pair&&!model.agreementOnly&&zipaScore!=null&&(firstTip||stressWord))model.coachMessage=model.coachTip;
  if(!pair&&zipaScore!=null&&zipaScore<60&&r.text&&Array.isArray(state?.log)){
   const key=r.text.trim().toLowerCase();
   const weakTries=state.log.filter(x=>x&&x.mode==='shadow'&&!x.flagged&&pronTake21(x).syllable21===r.syllable21&&(x.text||'').trim().toLowerCase()===key&&(x.id===r.id?zipaScore:pronScore21(x))<60).length;
   if(weakTries>=3){
    if(!r.star20&&typeof change20==='function')change20(r,{star20:true});
    model.bookmarked=true;
    model.coachMessage='Good effort — bookmarked to revisit later. Tap Next when ready.';
   }
  }
 }
 if(r.syllable21){
  const part=zipaSyllableTarget(r.text,r.syllable21);
  model.prompt=part?part.hint+' /'+part.ipa+'/':r.text;
  extra='<p class="psCheckingNote">'+(part?'Coach plays the whole word &ldquo;'+esc(r.text)+'&rdquo;. Record only syllable '+(part.index+1)+' - '+esc(part.hint)+'.':'Waiting for the offline pronunciation dictionary.')+'</p>'+extra;
 }
 const sentenceWords=!pair&&!r.syllable21&&text?wordPractice39(text):[];
 if(sentenceWords.length>1){model.canDrillWords=true;model.sentenceWordCount=sentenceWords.length;}
 let marked=words?.length?'<div class="pronWords21 is-graded'+(words.length===1?' singleWord21':'')+'" role="group" aria-label="Graded words — tap any word for sound breakdown">'+words.map((w,i)=>{
  const band=Number.isFinite(w.score)&&typeof zipaBand==='function'?zipaBand(w.score):null;
  const statusLabel=Number.isFinite(w.score)?Math.round(w.score)+' percent':(pronWordStatus21[w.status]||'Unclear');
  return '<button class="pronWord21 is-gradedWord '+w.status+(band?' band-'+band.id:'')+'" type="button" data-a="pronWord21" data-v="'+i+'" aria-haspopup="dialog" aria-label="'+esc(w.word)+', '+esc(statusLabel)+'">'+pronSyllableSpans21(w)+'</button>';
 }).join('')+'</div>':'';
 if(!marked&&!review&&!active&&sentenceWords.length>1){
  const tokens=String(text).trim().split(/\s+/);
  marked='<div class="psSentenceTapWords" role="group" aria-label="Tap any word to practise it individually">'+tokens.map(tok=>{
   const clean=(tok.match(/[\p{L}]+(?:['’\-][\p{L}]+)*/u)||[''])[0];
   return clean?'<button class="psSentenceWordBtn" type="button" data-a="pronDrillWord21" data-v="'+esc(clean)+'" aria-label="Practise '+esc(clean)+'">'+esc(tok)+'</button>':'<span>'+esc(tok)+'</span>';
  }).join('')+'</div>';
 }
 return window.PronView.render(model,extra,marked,zipaScore);
}
function pronLine(){
 const view=window.PronSession.view(pronQueue.state);
 startLine39(view.prompt,pronQueue.syllable21?'Syllable practice':view.skill==='assessment'?'Sound check':'Pronunciation',pronQueue.syllable21);
 pronQueue.lesson=lesson;
 pronQueue.take=null;render();
}
function startPronSet(context){
 pronPanel=null;
 pronQueue={syllable21:context.syllable21,returnQueue:context.returnQueue||null,sectionId:context.sectionId||'',sectionTitle:context.sectionTitle||context.title||'',scores:[],state:window.PronSession.initial({...context,screen:context.skill==='assessment'?'assessment':'practice'})};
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
  if(!p.expected||p.status==='uncertain'||pronUnclearPhone21(p))continue;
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
function showPronSectionSummary21(finishedQueue){
 const scores=(finishedQueue?.scores||[]).filter(x=>Number.isFinite(x.score));
 const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b.score,0)/scores.length):null;
 if(finishedQueue?.sectionId&&avg!=null&&typeof state!=='undefined'&&state){
  const mem=cleanPronMemory21(state.pronMemory21);
  mem.sections[finishedQueue.sectionId]={avg,count:scores.length,lastAt:Date.now()};
  state.pronMemory21=mem;
  if(typeof persist==='function')persist();
 }
 const band=avg!=null&&typeof zipaBand==='function'?zipaBand(avg):null;
 const weakItems=scores.filter(x=>x.score<70);
 const title=finishedQueue?.sectionTitle||'Practice complete';
 const avgHtml=avg!=null?'<div class="psSectionAvgCard'+(band?' band-'+band.id:'')+'"><div><b>Section average</b><small style="display:block">'+scores.length+' scored '+(scores.length===1?'item':'items')+(band?' · '+band.label:'')+'</small></div><strong>'+avg+'%</strong></div>':'<p class="psSheetEstimate">Section finished! Record clearly to see your average score.</p>';
 const weakHtml=weakItems.length?section('Needs another pass ('+weakItems.length+')')+'<div class="psBankPreview21">'+weakItems.slice(0,8).map(w=>'<button type="button" class="psSyllChip" data-a="pronDrillWord21" data-v="'+esc(w.prompt)+'">'+esc(w.prompt)+' · '+w.score+'%</button>').join('')+'</div>':'';
 sheet(title,avgHtml+weakHtml,
  (finishedQueue?.sectionId?btn('pronBankHub21','Back to Practice bank','btn','book'):'')+
  btn('dismiss','Done','link'));
}
function advancePronSet(){
 const ps=window.PronSession;
 let s=pronQueue.state;
 const itemId=ps.view(s).itemId,attemptId=item.id;
 const takeScore=pronScore21(item);
 if(Number.isFinite(takeScore)){
  pronQueue.scores=Array.isArray(pronQueue.scores)?pronQueue.scores:[];
  pronQueue.scores.push({prompt:item.text||ps.view(s).prompt||'',score:takeScore});
 }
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
 const finishedQueue=pronQueue;
 if(s.skill==='assessment'){
  s=ps.reduce(s,{type:'pronNext',itemId:ps.view(s).itemId});
  showPronResults21(s);
 }else if(s.parent)showPronResults21(s.parent);
 else{
  go('coach21');
  if((finishedQueue?.scores?.length||0)>0||finishedQueue?.sectionId)showPronSectionSummary21(finishedQueue);
 }
}
function pronHostAction(a,v){
 if(playSyllableWord21(a,v))return true;
 if(a==='pronBankHub21'){pronBankHub21();return true}
 if(a==='pronBankCat21'){pronBankCat21(v);return true}
 if(a==='pronBankStart21'){pronBankStart21(v);return true}
 if(a==='pronSentenceWords21'){
  const cur=page==='report'?item:lesson;
  const txt=(cur?.text||cur?.prompt||'').trim();
  const words=wordPractice39(txt);
  if(words.length>1){
   clearSound();
   const prevQ=(pronQueue&&pronQueue.lesson===lesson)?pronQueue:null;
   startPronSet({skill:'words',title:'Word by word',returnQueue:prevQ,targets:words.map((w,i)=>({id:'sw-'+i,prompt:w,cue:'Word '+(i+1)+' of '+words.length+' from this sentence.'}))});
  }
  return true;
 }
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
  if(page==='coach21')pronDaily10Start21();
  return true;
 }

 if(a==='pronResetConfirm21'){
  sheet('Reset pronunciation memory',
   '<p class="psSheetEstimate">This clears your tracked weak words, sound scores, section averages, and pronunciation progress so Today\u2019s 10 words starts fresh. Your grammar, journal, and speaking history are not affected.</p>',
   '<button class="psResetPronBtn is-danger" type="button" data-a="pronResetMemory21">Reset pronunciation memory</button>'+btn('dismiss','Cancel','link'));
  return true;
 }
 if(a==='pronResetMemory21'){
  if(typeof state!=='undefined'&&state){
   state.pronMemory21={words:{},sounds:{},sections:{}};
   state.guidedAttempts=[];
   if(Array.isArray(state.log))state.log=state.log.filter(r=>!(r&&(r.mode==='shadow'||target21(r.phone21))));
   if(typeof persist==='function')persist();
  }
  if(typeof act==='function')act('dismiss');
  if(typeof toast==='function')toast('Pronunciation memory reset.');
  if(typeof render==='function')render();
  return true;
 }
 if(a==='pronHistory'){
  const attempts=state.log.filter(r=>r.mode==='shadow'&&!r.flagged&&r.seconds>0);
  const focus=pronRecommendations21().slice(0,3);
  const charts=pronHistoryCharts21(attempts);
  const weakBtn=focus.length?'<div class="psWeakCtaWrap">'+btn('pronWeakPractice21','Practise my weak sounds ('+focus.map(s=>'/'+s.sound+'/').join(', ')+')','btn','bolt')+'</div>':'';
  sheet('Pronunciation progress',charts+weakBtn+
   (focus.length?section('Sounds to revisit')+list(focus.map(sample=>pronRecommendationRow21(sample)).join('')):'<p class="psSheetEstimate">Your pronunciation scores are tracked quietly in the background to build Today\u2019s 10 words and section averages.</p>'),
   btn('pronDaily10Start21','Start Today\u2019s 10 words','btn','mic')+
   '<button class="psResetPronBtn" type="button" data-a="pronResetConfirm21">Reset pronunciation memory</button>'+
   btn('dismiss','Close','link'));return true;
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
   const input=$('pronFreeInput');if(!input)return true;input.focus();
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
   const input=$('pronFreeInput');
   const lines=readPronLines((input?.value||'').slice(0,1600));
   if(!lines.length)toast('Enter English words separated by spaces.');
   else if(lines.some(l=>l.length>145))toast('Keep each line under 145 characters.');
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
  if(r.syllable21){clearSound();send('speak',{text:r.text,rate:.7,offline31:true})}
  else if(pair)act('hearPhone21',String(r.phone21));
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
  else if(r.syllable21)startLine39(r.text,'Whole word practice');
  else action21(pair||Number.isInteger(r.twisterIdx21)||r.soundKey||pairLines39.includes(r.text)?'nextPron21':'nextShadow39',r.id);
 }
 return true;
}
