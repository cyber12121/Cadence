'use strict';

// Only one set of source sessions is counted for a day. Reports are advice,
// never new attempts, exam marks or proof of independent proficiency.
let day20=0,fromDay20=false,daySelection20=new Set(),dayRequest20=null,audioRequest20=null;
let caption20='',partial20=false,closing20=false,rate20=1,dayOrigin20='progress',dayScroll20=0;
const clean20=(s,n=450)=>typeof s==='string'?s.trim().slice(0,n):'';
const id20=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
const isLive20=r=>r?.mode==='live';
const device20=()=>!!D?.offlineEnglish?.()&&state.prefs.captions20!==false;
const speech20=r=>isLive20(r)?learnerText(r):(r.caption||r.ai?.transcript||'').trim();
const title20=r=>r.title20||({live:r.adaptive?'Conversation':'Live speaking',topic:'Surprise me'}[r.mode]||C.modes[r.mode]?.[0]||'Practice');
const transcriptReady20=r=>!!r&&(isLive20(r)||r.hasCaption20||r.ai?.usable||r.caption||r.ai?.transcript);
function restoreAudio20(x,r){
 if(r.edited===true)x.edited=true;
 x.rev20=Number.isSafeInteger(r.rev20)&&r.rev20>0?r.rev20:0;
 if(r.star20===true)x.star20=true;
 if(!isLive20(x)&&Object.prototype.hasOwnProperty.call(C.scenes,r.goal))x.goal=r.goal;
 if(typeof r.title20==='string'&&clean20(r.title20,80))x.title20=clean20(r.title20,80);
 if(!isLive20(x)){
  x.caption=clean20(r.caption,60000);
  if(x.caption){
   x.incomplete=r.incomplete===true;
   x.captionBy=clean20(r.captionBy,160);
   x.sound20=clean20(r.sound20,1100);
   x.marks20=cleanMarks20(r.marks20,x);
  }
  if(r.textReview20===true&&x.ai){
   x.textReview20=true;x.ai.confidence='low';
   x.ai.levels.clarity=x.ai.levels.fluency=null;
   if(validProvider(r.provider))x.provider=r.provider;
  }
 }
}
function cleanMarks20(rows,r){
 return Array.isArray(rows)?rows.slice(0,120).filter(m=>Number.isInteger(m?.at)&&m.at>=0&&m.at<r.seconds&&Number.isInteger(m.start)&&m.start>=0&&m.start<r.caption.length).map(({at,start})=>({at,start})):[];
}
function recordCaption20(){
 if(preparing||!captionSocket20&&!device20())return '';
 return '<section class="caption20"><b id="captionStatus20">'+(partial20?'Partial captions':captionSocket20?'Gemini Live captions':'Live captions')+'</b><p id="words20">'+esc(caption20|| (partial20?'Continue recording. Add a transcript afterwards.':'Start speaking…'))+'</p></section>';
}
function updateCaption20(v){
 if(page!=='record'||preparing||v.id!==met?.id)return;
 caption20=clean20(v.text,60000);partial20=!!v.partial;
 const output=$('words20');
 if(output){
  output.textContent=caption20||(partial20?'Recording continues. Add a transcript afterwards.':'Listening…');
  output.scrollTop=output.scrollHeight;
  $('captionStatus20').textContent=partial20?'Partial captions':captionSocket20?'Gemini Live captions':'Live captions';
 }
}
function audioOptions20(){
 const option=(action,title,on)=>'<button class="switchline" data-a="'+action+'" role="switch" aria-checked="'+on+'">'+title+'<span class="switch '+(on?'yes':'')+'"></span></button>';
 return option('audio','Keep recorded practice',!!state.saveAudio)+option('liveTape20','Record my Live voice',!!state.prefs.liveTape20)+
 (D?.offlineEnglish?.()?option('captions20','On-device captions',device20()):'')+
 '<small>Live recordings contain your unmuted microphone only. Audio uses about 2 MB per minute. Choose an encrypted audio backup to include it. You can keep a single practice take from its review.</small>';
}
let scrubId20='',scrubPos20=0,scrubDur20=0,scrubTick20=null,scrubAt20=0,scrubDrag20=false;
function stopScrub20(reset=true){
 if(scrubTick20){clearInterval(scrubTick20);scrubTick20=null}
 scrubAt20=0;scrubDrag20=false;
 if(reset){scrubId20='';scrubPos20=0;scrubDur20=0}
}
function scrubText20(pos,dur){return clock(pos)+' of '+clock(dur)}
function updateScrubUI20(pos,dur){
 const clamped=Math.max(0,Math.min(dur||0,pos||0));
 const el=$('scrub20');
 if(el){
  el.max=String(Math.max(1,dur||1));
  el.value=String(Math.round(clamped));
  el.setAttribute('aria-valuetext',scrubText20(clamped,dur));
  const pct=dur>0?(clamped/dur)*100:0;
  el.style?.setProperty?.('--scrub-pct',pct.toFixed(1)+'%');
 }
 const now=$('scrubNow20');
 if(now)now.textContent=clock(clamped);
}
function startScrub20(id,dur){
 if(scrubTick20)clearInterval(scrubTick20);
 scrubId20=id;scrubDur20=dur;scrubAt20=Date.now();
 scrubTick20=setInterval(()=>{
  if(playing!==id||!$('scrub20')){stopScrub20(playing!==id);return}
  const now=Date.now();
  const elapsed=Math.max(0,(now-scrubAt20)/1000)*rate20;
  scrubAt20=now;
  if(!scrubDrag20){
   scrubPos20=Math.min(scrubDur20,scrubPos20+elapsed);
   updateScrubUI20(scrubPos20,scrubDur20);
  }
 },250);
}
function playback20(r){
 if(!canPlay(r))return '';
 const active=playing===r.id;
 const dur=Math.max(0,Math.round(Number(r.seconds)||0));
 if(active){
  if(scrubId20!==r.id){scrubId20=r.id;scrubPos20=0}
  scrubDur20=dur;
  startScrub20(r.id,dur);
 }else if(scrubId20===r.id||playing!==scrubId20){
  stopScrub20(true);
 }
 const pos=active?Math.max(0,Math.min(dur,scrubPos20)):0;
 const pct=dur>0?(pos/dur)*100:0;
 const scrubber=dur>0?'<div class="scrub20"><div class="scrubTimes" aria-hidden="true"><span id="scrubNow20">'+clock(pos)+'</span><span>'+clock(dur)+'</span></div>'+
  '<input type="range" id="scrub20" data-id="'+esc(r.id)+'" min="0" max="'+dur+'" step="1" value="'+Math.round(pos)+'" aria-label="Playback position" aria-valuetext="'+esc(scrubText20(pos,dur))+'" style="--scrub-pct:'+pct.toFixed(1)+'%"></div>':'';
 return scrubber+'<div class="tools playback">'+playBtn(r,'Play')+
 (active?btn('seek20','−10 s','soft','','-10000')+btn('seek20','+10 s','soft','','10000'):'')+
 (active?btn('speed20',rate20+'×','soft'):'')+
 (isLive20(r)||canRepeatTopic(r)?'':btn('retry','Try again','soft','refresh'))+
 btn('retain',r.keep?'Audio saved':'Keep audio','soft',r.keep?'tick':'')+'</div>'+
 (!r.keep?'<small>Leaving this review deletes the audio. Your saved transcript stays.</small>':'');
}
function transcriptContent22(r,words){
 const timed=words===r.caption&&r.marks20?.length>1&&canPlay(r);
 return timed?r.marks20.map((m,i)=>'<p>'+btn('jump20',clock(m.at),'soft','play',m.at)+' '+esc(words.slice(m.start,r.marks20[i+1]?.start))+'</p>').join(''):'<p class="transcript">'+esc(words)+'</p>';
}
function recordingReview20(r){
 const words=speech20(r);
 const audioFirst=['topic','shadow'].includes(r.mode)&&!target21(r.phone21)&&canPlay(r);
 const labels=(r.captionBy?esc(r.captionBy)+' · ':'')+(r.incomplete?'Partial · check before sharing':r.edited?'Edited':'Check before sharing');
 const content=transcriptContent22(r,words);
 const tools=!r.ai?'<div class="tools">'+btn('edit20',words?'Edit transcript':'Type or paste','soft')+
 (!audioFirst&&canPlay(r)?btn('audio20','Transcribe with Gemini','soft'):'')+'</div>':'';
 const view=words?'<details id="spoken20" class="card"><summary>Transcript · '+words.split(/\s+/).length+' words</summary><small>'+labels+'</small>'+content+tools+'</details>':
 audioFirst?'':box('<b>Transcript</b><small>'+(r.incomplete?'Device captions stopped. ':'')+'Add your words for text feedback and daily review.</small>'+tools);
 const coaching=!r.ai&&words&&!audioFirst?group(fold('text20','Get a coaching report',providerName(state.reportProvider)+' · Text only',reportControls(),'book')):'';
 return view+(r.sound20?box('<b>Voice practice</b><p>'+esc(r.sound20)+'</p>'):'')+coaching+
 (r.textReview20?'<small>'+esc(providerName(r.provider)+' · '+r.reportModel)+' · Transcript feedback</small>':'')+
 btn('day20','Review this day','link','chart',C.dayNo(r.time));
}
function asReview20(r){
 if(isLive20(r))return r;
 return {...r,goal:r.goal||state.goal,turns:[{who:'input',text:speech20(r)}],check:['monthly','placement','check'].includes(r.mode)};
}
function change20(r,fields,revise=false){
 const prior={...r};
 Object.assign(r,fields);
 if(revise)r.rev20=(r.rev20||0)+1;
 const language=state.journal.language;
 if(fields.ai&&r.dayStep&&!isDraft())DayFlow.observe(r);
 if(isDraft()||persist())return true;
 state.journal.language=language;
 for(const k of Object.keys(fields))if(!(k in prior))delete r[k];
 Object.assign(r,prior);
 if(!('rev20' in prior))delete r.rev20;
 return false;
}
function askAudio20(){
 if(!item||item.ai||isLive20(item)||!canPlay(item))return;
 if(!googleReady)return send('googleKey');
 if(!selectedModel('transcription'))return openModels('transcription',false);
 const parts=Math.ceil(item.seconds/110);
 if(allowance8(false).left<parts)return toast('Not enough requests left in your Cadence limit.');
 audioRequest20={id:item.id,model:selectedModel('transcription'),parts};
 sheet('Transcribe with Gemini?', '<p>Send '+clock(item.seconds)+' of microphone audio to Google for a transcript and a pronunciation tip. This replaces any draft captions. No tutor history is sent.</p><b class="modelId">'+esc(audioRequest20.model)+'</b><p>Choose an audio-capable model. Up to '+parts+' requests may use paid quota.</p>',
 btn('confirmAudio20','Send recording','btn','mic')+btn('pickModel','Change transcription model','link','','transcription')+btn('dismiss','Keep offline','btn alt'));
}
function finishAudio20(v){
 if(!busy||requested!=='audio20'||!audioRequest20||item?.id!==v.id||v.id!==audioRequest20.id)return;
 const caption=clean20(v.text,60000),captionBy='Gemini · '+audioRequest20.model;
 requested=busy='';audioRequest20=null;hide();
 if(!caption)return toast('No transcript received.');
 if(change20(item,{caption,captionBy,incomplete:false,sound20:clean20(v.sound,1100),marks20:cleanMarks20(v.segments,{...item,caption})},true)){
  render(false);if($('spoken20'))$('spoken20').open=true;
 }
}
function dayRows20(day){
 return state.log.filter(r=>!isFeedback(r)&&C.dayNo(r.time)===day);
}
function read20(r){
 if(!compactRows.has(r))return r;
 const full=JSON.parse(D.session(r.id));
 if(!full||r.id!==full.id||r.mode!==full.mode)throw Error('Session unavailable');
 return full;
}
function date20(day){
 return new Date(day*86400000).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
}
function selectDay20(day){
 day20=day;
 daySelection20=new Set(dayRows20(day).filter(r=>!r.flagged&&transcriptReady20(r)).map(r=>r.id));
}
function enterDay20(day){
 if(page!=='journal20'){
  dayOrigin20=primaryPage(page)?page:'progress';dayScroll20=0;
 }
 if(page==='report'&&isDraft()&&!saveConversation())return;
 fromDay20=false;
 selectDay20(day);
 go('journal20');
}
function accessDay20(){
 const count=dayRows20(C.dayNo(Date.now())).length;
 return group(line('Speaking journal',count?count+' today · Listen and review':'Recordings, transcripts and daily reports','sound','day20'));
}
function journalScreen20(){
 const days=[...new Set([C.dayNo(Date.now()),...state.log.filter(r=>!isFeedback(r)).map(r=>C.dayNo(r.time))])].sort((a,b)=>b-a);
 if(!days.includes(day20))selectDay20(days[0]);
 const rows=dayRows20(day20);
 const ready=rows.filter(r=>!r.flagged&&transcriptReady20(r));

 const takeRow=(r,selectable)=>{
  const enabled=!r.flagged&&transcriptReady20(r);
  const title=r.mode==='shadow'&&!target21(r.phone21)&&r.text?r.text:title20(r);
  const status=target21(r.phone21)?'Sound check':r.flagged?'Flagged':!enabled?'Add transcript':r.incomplete?'Partial captions':r.ai?'Reviewed':'Transcript ready';
  const at=new Date(r.time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  return '<div class="take20">'+(selectable&&enabled?'<label><input type="checkbox" data-select20="'+r.id+'" aria-label="Include '+esc(title)+'" '+(daySelection20.has(r.id)?'checked':'')+'></label>':'<span class="stub">'+ic('mic',19)+'</span>')+
   '<button class="grow" data-a="view20" data-v="'+r.id+'"><b>'+esc(title)+'</b><small>'+at+' · '+clock(r.seconds)+(status==='Add transcript'?'':' · '+status)+'</small>'+ic('right',16)+'</button>'+
   (r.keep&&r.audio?'<button class="circle" aria-label="Play or stop '+esc(title)+'" data-a="play" data-v="'+r.id+'">'+ic(playing===r.id?'stop':'play')+'</button>':'')+'</div>';
 };
 const summary=rows.map(r=>takeRow(r,true)).join('');
 const otherDates=days.filter(d=>d!==day20).slice(0,6).map(d=>[d,dayRows20(d)]).filter(([,takes])=>takes.length).slice(0,5).map(([d,takes])=>{
  return fold('journalDate'+d,date20(d),takes.length+' session'+(takes.length===1?'':'s'),
   '<div class="sessions20">'+takes.slice(0,3).map(r=>takeRow(r,false)).join('')+'</div>'+
   btn('day20','Open day for review','soft','chart',d),'clock');
 }).join('');
 const report=reportFor20(day20);
 return '<div class="journalScreen20">'+header('Speaking journal',circle('find20','Find sessions','search'))+'<div class="date20">'+
  '<select id="date20" aria-label="Practice date">'+days.map(d=>'<option value="'+d+'" '+(day20===d?'selected':'')+'>'+date20(d)+'</option>').join('')+'</select></div>'+
  (!rows.length?box('<h2>No speaking sessions today</h2><p>Record an answer or save a Live conversation to begin.</p>'+btn('go','Explore practice','btn','mic','practice')):'')+
  (rows.length?section(rows.length+' session'+(rows.length===1?'':'s'),ready.length?btn('select20',daySelection20.size===ready.length?'Clear all':'Select all','link'):'')+
  '<div class="group sessions20">'+summary+'</div>'+
  (ready.length?btn('analyse20','Review selected · '+daySelection20.size,'btn','chart')+'<small class="center">'+esc(providerName(state.reportProvider))+' · Preview text before sending</small>':''):'')+
  (report?showDayReport20(report):'')+(otherDates?section('Recent dates')+group(otherDates):'')+'</div>';
}

// Full transcripts are hydrated only for the selected date and the consent preview.
function dayPayload20(){
 const sessions=dayRows20(day20).filter(r=>daySelection20.has(r.id)&&!r.flagged).map(read20);
 if(!sessions.length||sessions.some(r=>!speech20(r)))return null;
 const blocks=[],ids=sessions.map(r=>[r.id,r.rev20||0]);
 const context={level:state.level,goal:state.goal,minutes:state.prefs.minutes};
 let rows=[];
 const encode=()=>JSON.stringify({...context,sessions:rows},null,1);
 sessions.forEach((r,i)=>{
  const words=speech20(r);
  for(let p=0;p<words.length;p+=40000){
   const row={session:i+1,activity:title20(r),topic:r.prompt,assisted:!!(r.edited||r.usedHint||r.parent),partial:!!r.incomplete,learner:words.slice(p,p+40000)};
   rows.push(row);
   if(encode().length>95000&&rows.length>1){rows.pop();blocks.push(encode());rows=[row];}
   if(encode().length>100000)throw Error('Oversize transcript');
  }
 });
 if(rows.length)blocks.push(encode());
 return {day:day20,ids,blocks};
}
function previewDay20(){
 const provider=state.reportProvider,model=selectedModel(provider);
 if(!daySelection20.size)return toast('Select at least one transcript.');
 if(!hasKey(provider))return send(provider==='google'?'googleKey':'nvidiaKey');
 if(!model)return openModels(provider,false);
 let source;
 try{source=dayPayload20()}catch(e){return toast('Could not load every transcript. Try a smaller selection.')}
 if(!source)return toast('Select sessions with transcripts.');
 const count=source.blocks.length;
 if(allowance8(false).left<count)return toast('Not enough requests left in your Cadence limit.');
 const fallbacks=readyFallbacks(provider,model).slice(0,Math.min(MAX_FALLBACKS,Math.floor(allowance8(false).left/count)-1));
 dayRequest20={...source,provider,model,fallbacks,parts:[],index:0};
 const view=dayRequest20;
 sheet('Review your day','<b class="modelId">'+esc(providerName(provider)+' · '+model)+'</b>'+
 (fallbacks.length?'<p>On failure, try in order</p>'+fallbacks.map(m=>'<small>'+esc(providerName(m.provider)+' · '+m.model)+'</small>').join(''):'')+
 '<p>'+view.ids.length+' selected · Learner text, topics and practice settings only. No audio or private memory notes. Provider terms and quotas apply.</p>'+
 (count>1?'<p>Long day · '+count+' requests. Each part gets a separate review.</p>':'')+
 (reportFor20(day20)?'<small>A successful review replaces this date’s previous report.</small>':'')+
 '<details class="preview"><summary>See the exact text</summary><p class="transcript">'+esc(view.blocks.join('\n\n— Next request —\n\n'))+'</p></details>'+
 (D.dailyPrompt?'<details><summary>Coaching prompt</summary><p>'+esc(D.dailyPrompt())+'</p></details>':''),
 btn('confirmDay20','Send to '+providerName(provider),'btn','arrow')+btn('dismiss','Keep private','btn alt'));
}
function sendDay20(){
 const q=dayRequest20;
 if(!q||page!=='journal20'||q.day!==day20||state.reportProvider!==q.provider||selectedModel(q.provider)!==q.model)return;
 if(!q.index){
  let source;
  try{source=dayPayload20()}catch(e){}
  if(!source||JSON.stringify(source.blocks)!==JSON.stringify(q.blocks)||JSON.stringify(source.ids)!==JSON.stringify(q.ids))return noteError('Selection changed. Preview the updated text.');
 }
 requested='day20';showBusy('Reviewing '+(q.blocks.length>1?'part '+(q.index+1)+' of '+q.blocks.length:'your day'));
 send('liveReview',{day20:true,text:q.blocks[q.index],model:q.model,provider:q.provider,fallbacks:q.fallbacks});
}
function cleanPart20(v,ids,rows){
 if(!v||v.usable!==true||!clean20(v.focus)||!clean20(v.drill)||!clean20(v.strength))return null;
 const seen=new Set(),corrections=[],phrases=[];
 if(Array.isArray(v.corrections))for(const c of v.corrections.slice(0,8)){
  const session=c?.session,quote=clean20(c?.quote,300),better=clean20(c?.better,350);
  if(!Number.isInteger(session)||!ids[session-1]||!quote||!better||quote===better||seen.has(quote))continue;
  if(rows&&!rows.some(r=>r.session===session&&r.learner.includes(quote)))continue;
  seen.add(quote);
  corrections.push({session,quote,better,why:clean20(c.why,240),tag:clean20(c.tag,80)});
 }
 if(Array.isArray(v.phrases))for(const p of v.phrases.slice(0,20)){
  const phrase=clean20(p?.phrase||p?.word,100),example=clean20(p?.example,240);
  if(!phrase||!example||phrases.some(w=>normalPhrase(w.phrase)===normalPhrase(phrase)))continue;
  phrases.push({phrase,example,meaning:clean20(p.meaning,160),usage:clean20(p.usage,180)});
  if(phrases.length===10)break;
 }
 return {usable:true,focus:clean20(v.focus),strength:clean20(v.strength),drill:clean20(v.drill),strategy:clean20(v.strategy),corrections,phrases,
  plan:Array.isArray(v.plan)?v.plan.map(s=>clean20(s,240)).filter(Boolean).slice(0,3):[],by:clean20(v.by,220)};
}
function validDays20(raw){
 if(!Array.isArray(raw))return [];
 const reports=[],dates=new Set();
 for(const r of raw.slice(0,366)){
  if(!Number.isInteger(r?.day)||r.day<=0||dates.has(r.day)||!Array.isArray(r.ids)||!r.ids.length||r.ids.length>1500||
   !r.ids.every(p=>Array.isArray(p)&&p.length===2&&id20(p[0])&&Number.isSafeInteger(p[1]))||
   !Array.isArray(r.parts)||!r.parts.length||r.parts.length>100)continue;
  const parts=r.parts.map(v=>cleanPart20(v,r.ids,null));
  if(parts.includes(null))continue;
  reports.push({day:r.day,ids:r.ids,parts});dates.add(r.day);
 }
 return reports;
}
function currentDays20(){
 const rows=new Map(state.log.map(r=>[r.id,r]));
 return (state.journal.days20||[]).filter(d=>d.ids.every(([id,rev])=>{
  const r=rows.get(id);return r&&!r.flagged&&(r.rev20||0)===rev;
 }));
}
const reportFor20=day=>currentDays20().find(r=>r.day===day);
function receiveDay20(v){
 const q=dayRequest20;
 if(!q||!busy||requested!=='day20'||q.day!==day20||page!=='journal20')return;
 const part=cleanPart20(v,q.ids,JSON.parse(q.blocks[q.index]).sessions);
 if(!part)return noteError('No usable review. Try a longer sample or another model. Your transcripts are safe.');
 part.by=providerName(validProvider(v._provider)?v._provider:q.provider)+' · '+(clean20(v._model,160)||q.model);
 q.parts.push(part);
 if(++q.index<q.blocks.length)return sendDay20();
 const old=state.journal.days20;
 const reviewed={day:q.day,ids:q.ids,parts:q.parts};
 state.journal.days20=[reviewed,...currentDays20().filter(d=>d.day!==q.day)].slice(0,366);
 busy=requested='';dayRequest20=null;hide();
 if(!persist()){state.journal.days20=old;return}
 render(false);
 $('report20')?.scrollIntoView?.({block:'start'});
}
function showDayReport20(d){
 const pool=new Map();
 const add=w=>{if(w.phrase&&!pool.has(normalPhrase(w.phrase))&&pool.size<10)pool.set(normalPhrase(w.phrase),w)};
 for(const part of d.parts)part.phrases.forEach(add);
 const ids=new Set(d.ids.map(pair=>pair[0]));
 const sessions=state.log.filter(r=>ids.has(r.id)&&!r.flagged);
 for(const r of sessions)r.ai?.phrases?.forEach((phrase,i)=>add({phrase,example:r.ai.examples?.[i],...r.ai.phraseDetails?.[i]}));
 const vocab=[...pool.values()].map((w,i)=>phraseRow22(w,i,true));
 const first=d.parts[0];
 const grouped=new Map(),chapters=new Map();
 for(const part of d.parts)for(const c of part.corrections){
  if(!grouped.has(c.session))grouped.set(c.session,[]);
  grouped.get(c.session).push(c);
 }
 const selected=new Set();
 for(const [number,fixes] of grouped){
  const session=sessions.find(row=>row.id===d.ids[number-1]?.[0]);
  if(!session)continue;
  const corrections=fixes.map(c=>({...c,said:c.quote}));
  const indices=topMistakes36({...session,ai:{...session.ai,corrections}});
  for(const i of indices)selected.add(fixes[i]);
  for(const p of sessionChapters(fixes))chapters.set(p.correction,p.id);
 }
 return '<div id="report20">'+section('Daily report',pil(d.ids.length+' reviewed'))+
  '<article class="coach review22">'+eyebrow(d.parts.length===1?'Next focus':'First focus · '+d.parts.length+' parts')+'<h2>'+esc(first.focus)+'</h2><p>'+esc(first.strength)+'</p>'+btn('drill20','Practise now','btn lime','mic',0)+'</article>'+
  (vocab.length?section('Vocabulary from today')+box(vocab.slice(0,3).join('')+more22('dayWords22','More vocabulary · '+(vocab.length-3),vocab.slice(3).join(''))+btn('bank22','Vocabulary bank','link','book')):'<p>No vocabulary was returned. Open a session to ask for suggestions.</p>')+
  repetitionCard22(sessions)+d.parts.map((r,i)=>{
  const corrections=r.corrections.filter(c=>selected.has(c)).map(c=>{
   const unit=chapters.get(c);
   return '<div class="fix"><small>'+(C.optionalWording(c)?'Optional wording':esc(c.tag))+'</small><p>'+esc(c.quote)+'</p><b>'+esc(c.better)+'</b><p>'+esc(c.why)+'</p>'+
    btn('view20','Session '+c.session,'link','arrow',d.ids[c.session-1][0])+
    (unit?btn('unit','Murphy · '+unit,'link','book',unit):'')+'</div>';
  }).join('');
  return more22('dayDetail22_'+i,i?'Part '+(i+1)+' · '+r.focus:'Corrections and practice plan',
    (i?'<p>'+esc(r.strength)+'</p>'+btn('drill20','Practise this focus','link','mic',i):'')+
    corrections+'<p>'+esc(r.strategy)+'</p>'+r.plan.map(s=>'<p>'+esc(s)+'</p>').join('')+'<small>'+esc(r.by)+'</small>');
 }).join('')+btn('clearDay20','Remove report','link negative')+'</div>';
}
function nextDay20(){
 const today=C.dayNo(Date.now());
 const d=currentDays20().filter(d=>d.day<=today&&d.day>=today-1).sort((a,b)=>b.day-a.day)[0];
 if(!d)return '';
 return group(line('From your speaking journal',d.parts[0].focus,'target','dayPlan20',d.day));
}
function action20(a,v){
 if(extra20(a,v))return true;
 switch(a){
 case 'day20':enterDay20(v!==''&&v!==undefined?Number(v):C.dayNo(Date.now()));break;
 case 'dayPlan20':enterDay20(+v);$('report20')?.scrollIntoView?.({block:'start'});break;
 case 'select20':{
  const ready=dayRows20(day20).filter(r=>!r.flagged&&transcriptReady20(r));
  daySelection20=new Set(daySelection20.size===ready.length?[]:ready.map(r=>r.id));render(false);break}
 case 'view20':{
  const r=state.log.find(row=>row.id===v&&!isFeedback(row));if(!r)break;
  dayScroll20=window.scrollY||0;clearSound();openSession(v);fromDay20=page==='report';break}
 case 'analyse20':previewDay20();break;
 case 'confirmDay20':sendDay20();break;
 case 'clearDay20':sheet('Remove daily report?','<p>Your recordings, transcripts and individual reports will stay in the journal.</p>',btn('forgetDay20','Remove report','btn danger')+btn('dismiss','Cancel','btn alt'));break;
 case 'forgetDay20':{
  const old=state.journal.days20;
  state.journal.days20=currentDays20().filter(d=>d.day!==day20);
  if(!persist())state.journal.days20=old;
  hide();render(false);break}
 case 'drill20':{
  const drill=reportFor20(day20)?.parts[+v]?.drill;
  if(drill)begin('review',{override:{level:state.level,seconds:60,prompt:drill,text:'',hint:[]}});
  break}
 case 'cloud20':chooseCloud20();break;
 case 'agreeCloud20':if(page==='setup'&&googleReady&&!target21(lesson.phone21)&&v===selectedModel('captions')){cloudChoice20={lesson,model:v};hide();render(false)}break;
 case 'liveTape20':if(savePreferences({liveTape20:!state.prefs.liveTape20}))render(false);break;
 case 'captions20':if(savePreferences({captions20:!device20()}))render(false);break;
 case 'speed20':
  if(playing&&scrubId20===playing&&scrubAt20){
   scrubPos20=Math.min(scrubDur20,scrubPos20+Math.max(0,(Date.now()-scrubAt20)/1000)*rate20);
   scrubAt20=Date.now();
  }
  rate20=({.5:.75,.75:1,1:1.25,1.25:1.5,1.5:.5})[rate20]||1;
  if(playing)send('speed20',{id:playing,speed:rate20});render(false);break;
 case 'seek20':
  if(playing){
   if(scrubId20===playing){
    scrubPos20=Math.max(0,Math.min(scrubDur20,scrubPos20+(+v/1000)));
    scrubAt20=Date.now();
    updateScrubUI20(scrubPos20,scrubDur20);
   }
   send('seek20',{id:playing,delta:+v});
  }
  break;
 case 'jump20':
  if(canPlay(item)){
   const dur=Math.max(0,Math.round(Number(item.seconds)||0));
   scrubId20=item.id;scrubDur20=dur;scrubPos20=Math.max(0,Math.min(dur,+v));scrubAt20=Date.now();
   updateScrubUI20(scrubPos20,dur);
   send('play',{id:item.id,position:+v*1000,speed:rate20});
  }
  break;
 case 'edit20':
  if(!item?.ai&&!isLive20(item))sheet('Transcript','<p>Enter the words you actually said. Editing retires any daily report based on this transcript.</p><textarea id="edit20" rows="7" maxlength="60000" aria-label="My words">'+esc(item.caption)+'</textarea>',
    btn('saveEdit20','Save transcript','btn')+btn('dismiss','Cancel','btn alt'));break;
 case 'saveEdit20':{
  const text=clean20($('edit20')?.value,60000);
  if(!text)return toast('Enter some words first.'),true;
  if(!item||item.ai||isLive20(item))break;
  if(text!==item.caption&&!change20(item,{caption:text,edited:true,incomplete:false,marks20:[],captionBy:'Manual'},true))break;
  hide();render(false);break}
 case 'audio20':askAudio20();break;
 case 'confirmAudio20':{
  const job=audioRequest20;
  if(!job||!item||item.ai||item.id!==job.id||!googleReady||job.model!==selectedModel('transcription')||!canPlay(item)||job.parts>allowance8(false).left)break;
  clearSound();requested='audio20';showBusy('Transcribing your recording');
  send('transcribe20',{id:item.id,model:job.model});break}
 default:return false;
 }
 return true;
}
function leaveReport20(){
 fromDay20=false;go('journal20');
 const available=new Set(dayRows20(day20).filter(r=>!r.flagged&&transcriptReady20(r)).map(r=>r.id));
 daySelection20=new Set([...daySelection20].filter(id=>available.has(id)));
 render(false);window.scrollTo(0,dayScroll20);
}
document.addEventListener('change',e=>{
 if(e.target.id==='scrub20'){
  scrubDrag20=false;
  const id=e.target.dataset?.id||item?.id||'';
  const dur=Math.max(0,Number(e.target.max)||0);
  const pos=Math.max(0,Math.min(dur,Number(e.target.value)||0));
  if(!id)return;
  scrubId20=id;scrubDur20=dur;scrubPos20=pos;scrubAt20=Date.now();
  updateScrubUI20(pos,dur);
  if(playing===id)send('seek20',{id,position:Math.round(pos*1000)});
  else if(canPlay(item)&&item.id===id)send('play',{id,position:Math.round(pos*1000),speed:rate20});
  return;
 }
 if(page!=='journal20')return;
 const id=e.target.dataset?.select20;
 if(id){
  if(e.target.checked)daySelection20.add(id);else daySelection20.delete(id);
  const button=$('app').querySelector('[data-a=analyse20]');
  if(button)button.innerHTML=ic('chart',19)+'Review selected · '+daySelection20.size;
  const all=$('app').querySelector('[data-a=select20]');
  if(all)all.textContent=daySelection20.size===dayRows20(day20).filter(r=>!r.flagged&&transcriptReady20(r)).length?'Clear all':'Select all';
 }else if(e.target.id==='date20')enterDay20(+e.target.value);
});

// A generated task may occupy one unused practice slot, never a due review,
// a calibration task or a Live instruction. Its completion uses the existing timer.
function journalPlan20(plan,p){
 const today=C.dayNo(Date.now());
 const index=plan.length>4?5:1,step=plan[index];
 if(!step||step.done||step.error||step.reviewId||step.override?.focusKey||step.override?.unit||step.override?.method10)return plan;
 const ids=new Set(p.log.map(r=>r.id));
 const report=currentDays20().filter(d=>d.day>=today-1&&d.day<=today&&d.ids.every(([id])=>ids.has(id))).sort((a,b)=>b.day-a.day)[0];
 if(!report)return plan;
 const advice=report.parts[0];
 if(p.log.some(r=>r.prompt===advice.drill&&C.dayNo(r.time)>=report.day&&C.participation(r).done))return plan;
 plan[index]={mode:'drill',slot:index,seconds:step.seconds,title:'Journal practice',reason:advice.focus,done:false,
  override:{heading:'From your speaking journal',prompt:advice.drill,text:'',hint:[]}};
 return plan;
}
function journalWords20(log,words,grades){
 const ids=new Set(log.map(r=>r.id));
 for(const d of currentDays20()){
  if(!d.ids.every(([id])=>ids.has(id)))continue;
  for(const part of d.parts)for(const {phrase,example,meaning,usage} of part.phrases){
   const id=normalPhrase(phrase);
   if(!id||words.has(id))continue;
   // Use a stable practice key so changing the order of suggestions cannot move a grade.
   let code=0;
   for(let i=0;i<id.length;i++)code=(Math.imul(31,code)+id.charCodeAt(i))>>>0;
   const key=d.ids[0][0]+':d'+code.toString(16),g=grades.get(key);
   words.set(id,{key,phrase,example,meaning,usage,stage:g?.stage||0,lapses:g?.lapses||0,due:g?g.day+spacing[g.stage]:d.day+1,day:g?.day||-1});
  }
 }
}
function find20(query){
 const q=clean20(query,80).toLowerCase();
 const rows=state.log.filter(r=>!isFeedback(r)&&(!q?r.star20:(title20(r)+' '+r.prompt+' '+date20(C.dayNo(r.time))).toLowerCase().includes(q)));
 return rows.slice(0,80).map(r=>line(title20(r),date20(C.dayNo(r.time))+' · '+clock(r.seconds),'mic','findTake20',r.id)).join('')||'<p>Search by title, date or topic. Star a take to find it here.</p>';
}
document.addEventListener('input',e=>{
 if(e.target.id==='scrub20'){
  scrubDrag20=true;
  const id=e.target.dataset?.id||item?.id||'';
  const dur=Math.max(0,Number(e.target.max)||0);
  const pos=Math.max(0,Math.min(dur,Number(e.target.value)||0));
  scrubId20=id;scrubDur20=dur;scrubPos20=pos;scrubAt20=Date.now();
  updateScrubUI20(pos,dur);
  return;
 }
 if(e.target.id==='find20'&&$('matches20'))$('matches20').innerHTML=find20(e.target.value);
});
function takeMenu20(r,inline=false){
 if(isDraft())return '';
 return (inline?'<div class="more20" id="more20">':'<details class="more20" id="more20"><summary>Session options</summary>')+
  '<label>Title<input id="title20" maxlength="80" value="'+esc(title20(r))+'"></label>'+
  '<div class="tools">'+btn('rename20','Save title','soft')+btn('star20',r.star20?'Unstar session':'Star session','soft')+'</div>'+
  (canPlay(r)&&r.keep?btn('dropVoice20','Delete audio only','link negative'):'')+(inline?'</div>':'</details>');
}
function extra20(a,v){
 switch(a){
 case 'find20':sheet('Find a session','<input type="search" id="find20" placeholder="Search titles and topics" aria-label="Search titles and topics" maxlength="80">'+section('Starred or matching sessions')+'<div id="matches20">'+find20('')+'</div>');break;
 case 'findTake20':{
  const r=state.log.find(t=>t.id===v&&!isFeedback(t));
  if(r){hide();selectDay20(C.dayNo(r.time));action20('view20',v)}
  break}
 case 'rename20':{
  const title=clean20($('title20')?.value,80);
  if(title&&change20(item,{title20:title})){render(false);toast('Title saved')}
  break}
 case 'star20':if(change20(item,{star20:!item.star20}))render(false);break;
 case 'dropVoice20':sheet('Delete this recording?','<p>Your transcript and reports will stay. Audio cannot be recovered from a backup.</p>',btn('confirmDrop20','Delete audio','btn danger')+btn('dismiss','Cancel','btn alt'));break;
 case 'confirmDrop20':if(item&&canPlay(item)&&change20(item,{keep:false,audio:false})){clearSound();send('delete',{id:item.id});hide();render(false)}break;
 default:return false;
 }
 return true;
}

// A failed transcript must not throw away a mic take the learner chose to keep.
function recoverTape20(session){
 if(!session.lesson?.prefs?.liveTape20||!session.draftId)return false;
 const seconds=D.tapeSeconds20?.(session.draftId)||0;
 if(seconds<1||seconds>1800)return false;
 item={id:session.draftId,mode:'conversation',title20:'Live voice',time:Date.now(),level:session.lesson.level,
  goal:session.lesson.goal,prompt:session.lesson.scene,seconds,voice:0,pauses:0,planned:seconds,turn:0,
  slot:-1,usedHint:true,keep:true,audio:true,incomplete:true,ai:null};
 state.log.unshift(item);if(persist())forgetCheckpoint();
 page='report';return true;
}
