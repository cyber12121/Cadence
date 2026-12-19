'use strict';
let recoveredDraft=null;
function checkpointCall(s,force=false){
 if(!D.checkpoint||s.test||!s.active||s.closed||!s.turns.length)return;
 const now=Date.now();
 if(!force&&s.lastCopy&&now-s.lastCopy<8000)return;
 const turns=s.turns.filter(t=>t.text.trim()).map(({who,text})=>({who,text}));
 if(!turns.some(t=>t.who==='input'))return;
 s.lastCopy=now;s.draftId=s.draftId||liveId();
 const l=s.lesson;
 checkpointItem({id:s.draftId,time:now,mode:'live',level:l.level,goal:l.goal,prompt:l.scene,
  coaching:l.mode,turns,seconds:Math.max(1,Math.floor((now-s.since)/1000)),voiceModel:s.model});
}
function checkpointItem(r){
 if(!D.checkpoint)return;
 // Persist only captions and display fields. Never write tokens, audio, memory or hidden reference notes.
 const {id,time,level,goal,prompt,coaching,turns,seconds,voiceModel}=r;
 D.checkpoint(JSON.stringify({id,time,level,goal,prompt,coaching,turns,seconds,voiceModel}));
}
function forgetCheckpoint(){
 if(recoveredDraft?.audio&&!state.log.some(r=>r.id===recoveredDraft.id))send('delete',{id:recoveredDraft.id});
 recoveredDraft=null;
 if(D.checkpoint)D.checkpoint('');
}
function loadCheckpoint(){
 recoveredDraft=null;
 const data=D.loadCheckpoint?.();
 if(!data)return;
 try{
  const {id,time,level,goal,prompt,coaching,turns,seconds,voiceModel}=JSON.parse(data);
  if(state.log.some(r=>r.id===id)||time<=state.journal.since||Date.now()-time>86400000)return forgetCheckpoint();
  const row={id,time,level,goal,prompt,coaching,turns,seconds,voiceModel,mode:'live',adaptive:true,
    usedHint:true,memoryUsed:true,slot:-1,voice:0,pauses:0};
  recoveredDraft=validateBackup(JSON.stringify({...defaults(),log:[row]})).log[0];
  if(D.tapeSeconds20?.(id)>0)recoveredDraft.audio=recoveredDraft.keep=true;
 }catch(e){if(data!=='unavailable')forgetCheckpoint();else recoveredDraft={locked:true}}
}
function recoveryCard(){
 if(!recoveredDraft)return '';
 if(!recoveredDraft.locked&&Date.now()-recoveredDraft.time>86400000){forgetCheckpoint();return ''}
 return box(eyebrow('Interrupted conversation')+
  '<p>'+(recoveredDraft.locked?'The recovery copy could not be unlocked.':esc(recoveredDraft.prompt))+'</p>'+
  btn('recovery8','Review recovery options','btn alt','refresh'));
}
function showRecovery(){
 const r=recoveredDraft;if(!r)return;
 if(!r.locked&&Date.now()-r.time>86400000){forgetCheckpoint();render();return}
 sheet('Recover a conversation?',r.locked?'<p>Restart Cadence to try unlocking the draft again. Discarding removes it permanently.</p>':
  '<p>'+esc(r.prompt)+'</p><small>Review the last available captions. The recovered draft counts as guided practice. Saving keeps the captions in Progress. Starting another call requires a new confirmation.</small>',
  (r.locked?'':btn('restore8','Review captions','btn','book'))+btn('drop8','Discard recovery copy','link negative')+btn('dismiss','Cancel','link'));
}
function releaseAction(a,v){
 if(personalAction8(a,v))return true;
 if(a==='startPlan8')programPractice();
 else if(a==='use8'&&item?.ai?.wordUse?.[+v]){
  const x=item.ai.wordUse[+v];
  begin('vocab',{seconds:120,override:{heading:'Use the expression',text:x.phrase,prompt:x.why+' Give a new example and then paraphrase it.',hint:[]}});
 }
 else if(a==='recovery8')showRecovery();
 else if(a==='restore8'&&recoveredDraft&&!recoveredDraft.locked){
  item=recoveredDraft;recoveredDraft=null;shareReport=false;reviewError='';go('report');
 }else if(a==='drop8'){
  forgetCheckpoint();hide();render(false);
 }else return false;
 return true;
}

function evidencePanel(r){
 const a=r.ai,uses=(a.wordUse||[]).slice(0,1);
 const grammar=(a.grammarUse||[]).filter(u=>has10(skills10,u.key)).slice(0,1);
 const examples=Object.entries(a.proof||{}).slice(0,3-uses.length-grammar.length);
 if(!examples.length&&!uses.length&&!grammar.length)return '';
 return fold('evidence8','What the coach heard',(grammar.length+examples.length)+' supporting quotes · '+uses.length+' expressions',
  examples.map(([k,q])=>'<p><b>'+esc(C.skills[k])+' · '+esc(a.levels[k])+'</b></p><div class="quote">'+esc(q)+'</div>').join('')+
  grammar.map(u=>'<p><b>'+esc(skills10[u.key][0])+'</b> '+pil('Coach example')+'</p><div class="quote">'+esc(u.quote)+'</div>').join('')+
  uses.map((x,i)=>'<p><b>'+esc(x.phrase)+'</b> '+pil(x.verdict==='fits'?'Fits here':'Revise')+'</p><div class="quote">'+esc(x.quote)+'</div><p>'+esc(x.why)+'</p>'+btn('use8','Try a new context','link','mic',i)).join('')+
  '<small>Quotes match learner captions. The model’s interpretation can be wrong. A phrase match alone cannot confirm correct usage.</small>','book');
}
const phases8=[
 ['Tell a clear story','Describe a routine','Retell a change of plan','Connect cause and effect','Add a contrasting detail','Tell it from another viewpoint'],
 ['Speak with precision','Name the key detail','Paraphrase a difficult word','Choose a stronger verb','Explain a small difference','Summarise without repetition'],
 ['Listen and respond','Identify the main point','Clarify a detail','Check an assumption','Respond to an objection','Summarise both sides'],
 ['Adjust your tone','Make a friendly request','Explain a delay','Decline politely','Offer an alternative','Address a different audience'],
 ['Build an argument','State a preference','Give a concrete reason','Consider a drawback','Defend a compromise','Qualify a claim'],
 ['Apply it independently','Use a saved expression','Explain a new situation','Handle a surprise','Review your weakest skill','Take a fresh assessment']
];
const dayTasks8=[
 'Describe what usually happens.','Tell what changed from beginning to end.','Explain why it happened and what followed.','Add one unexpected detail.','Retell it as someone else.',
 'Give the most important detail first.','Explain a key word without using it.','Replace an ordinary verb with a more precise one.','Compare two similar choices.','Make the same point in fewer words.',
 'Ask someone about it and repeat the main idea.','Ask which detail matters.','Check one thing you may have misunderstood.','Answer a different opinion.','Explain each side fairly.',
 'Ask a friend for help.','Explain a delay to a customer.','Decline an invitation politely.','Suggest a different way forward.','Explain this to a friend, then to a manager.',
 'Choose one option.','Give a reason and a real example.','Explain what could go wrong.','Offer a compromise and defend it.','Say when your answer might change.',
 'Use a familiar expression in a new situation.','Change the place and give a fresh example.','Now imagine you have half the time. Adapt your answer.','Speak once, notice a weak point and improve it.','Try a fresh task without hints.'
];
function roadmap(p,now=Date.now()){
 const today=C.dayNo(now),start=state.journal.program||today;
 const elapsed=Math.max(0,today-start),index=elapsed%30,base=today-index;
 const dates=new Set();
 for(const r of p.log){
  if(r.level===state.level&&!isFeedback(r)&&r.time<=now&&C.dayNo(r.time)>=base&&
     (r.slot>=0?C.participation(r).done:r.mode==='live'?r.seconds>=60&&r.participation?.words>=15:r.voice>=20))dates.add(C.dayNo(r.time));
 }
 for(const r of state.papers)if(r.level===state.level&&r.time>state.journal.since&&r.time<=now&&C.dayNo(r.time)>=base)dates.add(C.dayNo(r.time));
 const route=p.route||curriculum(p,now),focus=route.next?.label||p.recurring[0]?.[0]||focusLabels[priorities(p).main];
 const phase=Math.floor(index/5);
 return {base,index,phase,cycle:1+Math.floor(elapsed/30),dates,focus,title:phases8[phase][1+index%5],task:dayTasks8[index],route};
}
function programBody8(p){
 const m=roadmap(p),active=!!state.journal.program;
 const blocks=phases8.map(([label,...days],i)=>'<details class="block8" '+(i===m.phase?'open':'')+'><summary>'+esc(label)+' · '+(5*i+1)+'–'+(5*i+5)+'</summary>'+
  days.map((title,j)=>{
   const ix=i*5+j;
   return '<div class="day8'+(ix===m.index?' current8':'')+'"><b>'+(ix+1)+'</b><span>'+esc(title)+'</span>'+(active&&m.dates.has(m.base+ix)?ic('tick',17):ix===m.index?pil(active?'Today':'Start'):'')+'</div>';
  }).join('')+'</details>').join('');
 return {m,active,body:eyebrow(state.level+' · Cycle '+m.cycle)+'<h2>'+esc(m.title)+'</h2><p>'+esc(m.task)+'</p>'+
  dataLine('Current priority',m.focus)+(active?dataLine('Active days',m.dates.size+' / 30'):'')+
  btn('startPlan8',active?'Practise today’s focus':'Start my plan','btn','arrow')+
  (m.route.next?btn('coursePractice',esc('Due today · '+m.route.next.label),'link','target',m.route.next.key):'')+
  '<small>One theme every five days. The plan advances by calendar day. Ticks show participation at this level, including papers. Unpractised days stay visible. The cycle repeats with new topics.</small>'+blocks};
}
function programPanel(p){
 const {m,active,body}=programBody8(p);
 return fold('plan8','30-day plan',active?'Day '+(m.index+1)+' · '+m.title:'Build a routine around your goals',body,'clock');
}
function openPlan8(){
 sheet('30-day plan','<div id="plan8">'+programBody8(profile()).body+'</div>');
}
function programPractice(){
 const p=profile(),m=roadmap(p);
 if(!state.journal.program){state.journal.program=m.base;if(!persist()){state.journal.program=0;return}}
 if(m.index===29){act('exams');$('monthPapers').open=true;return}
 if(m.index===28&&m.route.next)return startCourseFocus(m.route.next.key);
 if(m.phase===2){
  const step=listeningLesson(state.level,-1,240);
  step.override.prompt+=' '+m.task;
  return begin(step.mode,step);
 }
 const n=C.levels.indexOf(state.level),bank=C.bank[n],topic=bank[(m.index+m.cycle-1)%bank.length];
 const word=p.due[0]||p.deck[0];
 const detail=m.index===25&&word?' Use “'+word.phrase+'”.':'';
 const priority=m.route.next;
 if(priority&&m.index%5===3){
  const practice=courseTask(priority,-1,240);
  practice.override.prompt+=' '+m.task;
  return begin(practice.mode,practice);
 }
 const goal=n<2?'Use simple sentences.':n<4?'Add a reason and an example.':'Qualify your point and adapt your tone to the listener.';
 begin('drill',{seconds:180,override:{heading:'Day '+(m.index+1)+' · '+m.title,prompt:topic+' '+m.task+detail+' '+goal,text:'',hint:[]}});
}
function routine8(steps,p){
 if(!state.journal.program||steps[3].done)return steps;
 const m=roadmap(p);
 const step=steps[3];
 step.reason='Day '+(m.index+1)+' · '+m.title+'. '+step.reason;
 if(m.index<29&&m.index!==25&&step.scene&&step.scene.length+m.task.length<179)step.scene+=' '+m.task;
 return steps;
}

function startGuide8(){
 const step1=googleReady,step2=!!(state.prefs.testedGoogle||testedLive),step3=!!state.setup;
 const stepRow=(num,title,sub,done,action,val='')=>line(num+'. '+title,done?'Done · '+sub:'To do · '+sub,done?'tick':'arrow',action,val,done?pil('Done'):ic('right',17));
 const checklist=list(
  stepRow(1,'Paste Google API key','Saved on this phone',step1,'googleKey')+
  stepRow(2,'Test connection','No-mic check',step2,step1?'testGoogle':'googleKey')+
  stepRow(3,'Start the 3-minute level check','Find your level',step3,'mode','placement')
 );
 return group(fold('intro8','Getting started','3-step setup checklist',
  checklist+
  '<p>Or record offline first, listen back and choose a starting level at any time.</p>'+
  btn('chooseLevel','Choose my level','link','flag')+
  btn('recommended22','Recommended settings','btn alt','tick')+btn('go','Advanced model settings','link','settings','settings')+btn('data8','How my data is used','link','lock'),'book'));
}
function dataNotice8(){
 sheet('Privacy on this phone',
 '<p>Cadence stores saved sessions, reports, goals and progress in the app’s private storage. Kept recordings stay on this phone. Journal text and reports use authenticated encryption with a key protected by Android Keystore. Saved keys and temporary captions are encrypted. Recording starts in a private WAV file. Cadence encrypts kept audio on this device after review. If encryption fails, the private WAV remains and Cadence warns you.</p>'+
 '<p>Google receives your microphone audio during Gemini Live. Only if enabled, Cadence saves your Live microphone track on this device. Audio for Gemini transcription requires separate approval. During a call, an encrypted copy of captions and basic session information is refreshed periodically. Saving, discarding or clearing data removes it. Copies older than 24 hours are discarded on the next check.</p>'+
 '<p>Text requests go to the providers you approve. Review fallback providers before sending. Optional OpenRouter recording analysis sends your recording. Tests, model lists and previews contact the selected service. Provider quotas and retention policies apply.</p>'+
 '<p>The local study plan and fixed exam answer keys run offline. Choose an offline English voice for Android speech. Only encrypted audio backups include kept recordings. Backups omit videos, recovery drafts and keys. Readable JSON exports include personal text. Clear local data in Settings and remove external backups separately.</p>'+
 '<p>You can flag a saved response to exclude its session from tutor memory. Flags stay local in this personal edition.</p>',btn('dismiss','Done','btn'));
}
const capChoices8=[0,5,10,20,30,50,100,200,500];
const cap8=x=>capChoices8.includes(x)?x:0;
function allowance8(live){
 const key=live?'callCap':'reportCap',cap=cap8(state.prefs[key]),c=state.usage?.month===monthCode(Date.now())?state.usage:{};
 const used=(live?['live']:['google','nvidia','free','audio']).reduce((sum,k)=>sum+(c[k]||0),0);
 const limit=cap8(live?state.studio.liveDay:state.studio.textDay);
 const today=c.day===C.dayNo(Date.now())?(live?c.voiceToday:c.textToday)||0:0;
 const monthly=cap?Math.max(0,cap-used):Infinity,daily=limit?Math.max(0,limit-today):Infinity;
 return {cap,used,today,limit,daily:daily<monthly,left:Math.min(monthly,daily)};
}
function controls8(){
 const field=(live,id,label)=>{
  const {cap,used}=allowance8(live);
  return selectField(id,label,Object.fromEntries(capChoices8.map(n=>[n,n?String(n):'No limit'])),cap)+
   '<small>'+used+' attempts this month'+(cap&&used>=cap?' · Limit reached':'')+'</small>';
 };
 const daily=(live,id,title)=>{
  const a=allowance8(live);
  return selectField(id,title,Object.fromEntries(capChoices8.map(n=>[n,n?String(n):'No limit'])),a.limit)+'<small>'+a.today+' attempts today</small>';
 };
 return section('Daily limits')+daily(true,'dayLive10','Live conversations')+daily(false,'dayText10','Report and recording requests')+section('Monthly limits')+field(true,'callCap8','Live conversations')+field(false,'reportCap8','Reports, audio analysis and AI topics')+
  btn('caps8','Save limits','btn alt','tick')+
  '<small>Limits apply to new attempts on this installation. A call can last many minutes. Tests, previews and model lists are excluded. These settings cannot cap provider charges. Restoring a backup resets counters.</small>';
}
function requestAllowed8(live){
 const a=allowance8(live);
 if(!a.left){toast((a.daily?'Daily':'Monthly')+' limit reached. See Settings → AI usage.');return false}
 if(a.left<=Math.max(1,Math.ceil((a.daily?a.limit:a.cap)*.2)))toast(a.left+' attempts left '+(a.daily?'today':'this month')+', including this one.');
 return true;
}
function flagControl8(r){
 return btn('flag8',r.flagged?'Flagged · Review flag':'Flag AI content','link negative','flag');
}
function flagSheet8(r){
 if(!r)return;
 sheet(r.flagged?'Remove flag?':'Flag AI content?',
 '<p>'+(r.flagged?'This will return the session to tutor memory.':'Flag inaccurate, offensive or unsafe output. This session will be excluded from your learning profile, scheduled practice and level checks.')+'</p>'+
 '<small>This personal build stores flags on your phone. No report is sent to a developer. '+(isDraft()?'Save the conversation to keep the flag.':'')+'</small>',
 btn('confirmFlag8',r.flagged?'Restore to memory':'Flag and exclude','btn')+btn('dismiss','Cancel','link'));
}
function personalAction8(a,v){
 if(a==='clip8'&&page==='practice')send('chooseClip');
 else if(a==='clipListen8'&&page==='setup'&&lesson?.localClip)send(lesson.clipPlaying?'silence':'listenClip');
 else if(a==='data8')dataNotice8();
 else if(a==='caps8'){
  const old=state.studio;
  state.studio={...old,liveDay:cap8(+$('dayLive10').value),textDay:cap8(+$('dayText10').value)};
  if(savePreferences({callCap:cap8(+$('callCap8').value),reportCap:cap8(+$('reportCap8').value)})){render(false);toast('Usage limits saved.')}else state.studio=old;
 }else if(a==='flag8')flagSheet8(item);
 else if(a==='confirmFlag8'&&item){
  const old=item.flagged;item.flagged=!old;
  if(!isDraft()&&!persist()){item.flagged=old;return true}
  hide();render(false);
 }else return false;
 return true;
}

function soundTip8(track){
 const note=track.notes[0].note;
 const detail=note.observation.toLowerCase();
 const cue=/stress|emphasi/.test(detail)?'Tap the strongest syllable, then say the sentence with natural emphasis.':
  /ending|final|consonant/.test(detail)?'Slow down at the end of the word. Keep the final sound clear when you return to normal speed.':
  /link|connect/.test(detail)?'Join the final sound of one word to the first sound of the next.':
  /rhythm|paus|pace/.test(detail)?'Group a few words together, pause between ideas and then speak at a natural pace.':
  /vowel/.test(detail)?'Listen for the vowel quality and length. Compare your recording with the model.':'Repeat the line slowly and then naturally.';
 return cue+' Use the same sound in a new sentence.'+(track.takes[0]?.grade==='again'?' Start with just the target word this time.':'');
}
function beginClip8(){
 const n=C.levels.indexOf(state.level);
 const goal=['Name the speaker and one thing you heard.','Retell who did what and where.','Give the main idea and two details.','Separate the speaker’s opinion from the facts.','Explain the attitude and quote a clue in your own words.','Explain an implication and give a plausible alternative interpretation.'][n];
 begin('drill',{seconds:180,override:{localClip:true,heading:'Listen and retell',prompt:goal,text:'',hint:[]}});
}
function clipControls8(l){
 return box(eyebrow('Audio from your device')+btn('clipListen8',l.clipPlaying?'Stop clip':'Play selected clip','btn alt',l.clipPlaying?'stop':'ear')+
  '<small>Use a short extract. Cadence records your retelling only. It does not copy the source or send it for marking. A document provider may download the file.</small>');
}

function paperComparison8(level){
 const groups=['listening','reading','usage'].map(kind=>{
  const first=new Map();
  for(const r of state.papers){
   if(r.level!==level||r.time<=state.journal.since||paperType(r)!==kind||r.repeat)continue;
   const f=formTitle(r.form);
   if(!first.has(f)||r.time<first.get(f).time)first.set(f,r);
  }
  const marks=[...first.values()].sort((a,b)=>a.time-b.time);
  if(!marks.length)return '';
  return dataLine(paperTitles[kind],marks.reduce((n,r)=>n+paperMark(r),0)+' / '+4*marks.length)+
   '<small>'+marks.map(r=>formTitle(r.form)+' · '+paperMark(r)+'/4').join('  ·  ')+
   (marks.length===1?' · One sample':' · '+marks.length+' different sets')+'</small>';
 });
 if(!groups.some(Boolean))return '';
 return '<details><summary>First attempts across sets</summary>'+groups.join('')+
  '<small>Earliest saved result per set since the last reset. Marked repeats are excluded. Tasks can vary in difficulty.</small></details>';
}
