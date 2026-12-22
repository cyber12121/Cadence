'use strict';
// Versioned original mini-papers. Store option indices, never trust an imported score.
// Each row holds the extract, question, three options, key and a listening cue.
const papers41=[
 [
 ['My bag is red. The blue one is my brother’s.','Which bag is mine?','Blue','Red','Green',1,'Listen for who owns the blue one.'],
 ['We eat at six. Please come at five to help me cook.','When should you arrive?','Five','Six','Seven',0,'Come refers to arrival. Eat refers to dinner.'],
 ['I am at the café next to the bank. Meet me here.','Where will you meet?','At the bank','At home','At the café',2,'Here means the café.'],
 ['We have bread and milk. Can you get some eggs?','What should you buy?','Milk','Eggs','Bread',1,'The first two items are already there.']
 ],
 [
 ['Our train leaves at ten past nine. Let’s meet twenty minutes before it goes.','When will they meet?','8:50','9:10','9:30',0,'Count back twenty minutes from 9:10.'],
 ['I went to the pool but it was closed. I walked home through the park instead.','What exercise did the speaker do?','Swimming','Running','Walking',2,'Instead signals a change of plan.'],
 ['Bring your own towel. You can borrow a racket here, and we provide balls.','What must you bring?','A racket','A towel','Some balls',1,'Borrow and provide mean the club has the equipment.'],
 ['I thought the film would be boring. In the end I laughed so much I saw it twice.','How did the speaker feel afterwards?','Amused','Bored','Confused',0,'In the end introduces the actual reaction.']
 ],
 [
 ['The library will stay open as usual during repairs. To return books, use the box by the side entrance. The main desk is moving upstairs.','What should borrowers do with returns?','Go upstairs','Wait until repairs finish','Use the side entrance box',2,'The desk is moving but returns have a separate location.'],
 ['I could have taken the weekend job. The pay was fine, but it would have meant giving up the only time I see my family.','Why did the speaker turn down the job?','Low wages','Family commitments','A long journey',1,'The contrast after but gives the deciding reason.'],
 ['The guide told us to pack boots. Mine stayed in the bag because they changed the route to a paved path.','Why were the boots unnecessary?','The route changed','The walk was cancelled','The guide supplied boots',0,'A paved path replaced the original walk.'],
 ['I used to plan every sentence before speaking. These days I take a few notes and let the audience guide me. I still get nervous, though.','What has changed?','The audience size','The speaker’s nerves have gone','The preparation method',2,'Compare every sentence with a few notes.']
 ],
 [
 ['We expected the free tickets to bring in new faces. Attendance certainly went up, but the names on the bookings looked remarkably familiar.','What disappointed the organiser?','Low attendance','Limited reach beyond regular visitors','The cost of advertising',1,'Familiar names suggest existing visitors returned.'],
 ['I nearly dismissed the flat because of the traffic. What won me over was being able to leave the car behind and walk to work.','What settled the decision?','A short commute on foot','Quiet streets','Free parking',0,'Won me over signals the decisive advantage.'],
 ['Everyone talks about the beautiful sets. Fair enough, but take away that remarkably restrained performance in the central role and there is very little holding the production together.','What does the critic value most?','The stage design','The pace of the plot','The lead actor’s subtlety',2,'Restrained performance describes the acting.'],
 ['The pilot cut waiting times, although only on quiet days. I would want figures from the holiday rush before we commit another penny.','What does the speaker recommend?','Stop the project immediately','Collect evidence at busy times','Roll it out now',1,'The holiday rush is the missing test.']
 ],
 [
 ['The panel was described as independent. I suppose that depends on how comfortable you are with its members being appointed by the very body under scrutiny.','What is implied?','The selection process may compromise independence','The panel has too few members','The investigation has ended',0,'The appointing body is itself being examined.'],
 ['I would hardly call the restoration faithful. Yet in departing from the original layout, the architect has recovered something of the building’s former generosity of space.','What is the speaker’s judgement?','Accuracy guarantees quality','The alterations wasted space','A change restored an earlier quality',2,'The layout differs but the sense of space returns.'],
 ['Our figures look reassuring until you notice who stopped answering the questionnaire. People who left the programme were under no obligation to reply.','What is the methodological concern?','Questions were too technical','Selective responses may distort results','The sample included outsiders',1,'Those who dropped out may be absent from the findings.'],
 ['The proposal has no shortage of admirers. Finding someone prepared to put their departmental budget behind it has proved a rather different matter.','What is lacking?','Financial commitment','General approval','A written proposal',0,'Admiration has yet to translate into funding.']
 ],
 [
 ['For a book so anxious to dislodge the myth of the solitary genius, it devotes curiously little space to anyone other than its celebrated protagonist.','What irony does the reviewer identify?','The author avoids biography altogether','The central figure disliked publicity','The narrative reinforces its declared target',2,'The focus on a single figure perpetuates the myth.'],
 ['The concession is welcome, if only because it puts paid to the notion that the original deadline was ever anything more than a bargaining position.','What does the speaker infer?','The date was a negotiating tactic','The extension was accidental','The parties have settled every issue',0,'A bargaining position is open to negotiation.'],
 ['I would hesitate to attribute the reversal to the campaign. That said, to dismiss its contribution merely because the trend was already discernible is to confuse initiating a change with accelerating it.','Which claim does the speaker allow?','The campaign started the trend','The campaign may have hastened the shift','The trend ruled out any campaign effect',1,'Starting and speeding up a trend are distinguished.'],
 ['The archive’s apparent silence on the dispute tells us rather more about the priorities of those who catalogued it than about the intensity with which it was fought.','What does the historian caution against?','Assuming catalogues are exhaustive accounts of public interest','Comparing disputes across periods','Questioning the authenticity of surviving documents',0,'An absence in a catalogue can reflect selection decisions.']
 ]
];
const speaking41=[
 ['Free time','What do you do after school or work?','Describe a park and a café. Which do you like?','Choose a place to meet and agree on a time.','Is it better to go out with friends or family? Why?'],
 ['A day out','Where do you usually go at weekends?','Compare a trip to the beach with a visit to a museum.','Plan a day out together. Agree on transport and lunch.','What can people do on a rainy day?'],
 ['Learning a skill','Tell me about something you learned recently.','Compare learning from a video with learning in a class.','Choose between a weekend course, a tutor and a study group on a small budget.','Should schools spend more time on practical skills?'],
 ['A better neighbourhood','What makes your area a good place to live?','Compare a busy street market with a quiet public garden. Who benefits from each?','Agree on one investment for your area. Consider a bus route, a library and a sports centre.','How should a city balance visitors’ needs with residents’ interests?'],
 ['The future of work','How have your expectations of work changed?','Compare informal mentoring with formal training. Consider who might be excluded.','Negotiate a policy for a small employer. Weigh flexible hours, remote work and paid training.','To what extent should employers be responsible for lifelong learning?'],
 ['Trust in information','When have you reconsidered a strongly held view?','Contrast eyewitness testimony with statistical reporting. Explain when each can mislead.','Agree on a newsroom policy balancing speed, anonymity and independent verification.','Can insisting on neutrality ever undermine public trust? Address a counterexample.']
];
const mockParts=['Interview','Long turn','Joint decision','Discussion'];
const mockTimes=[60,60,120,90];
let exam=null,examLevel='',examOrigin='practice';
const paperTitles={reading:'Reading',usage:'Use of English',writing:'Writing',listening:'Listening'};
function paperType(r){return r.version===42?r.kind:'listening'}
function paperDone(r){return r.kind==='writing'?!!r.time:r.answers.length===4}
let paperForm=0,timedPaper=false,paperClock=null;
const oralBank=form=>form===3?oral80:form===2?oral70:form===1?oral60:speaking41;
const isGap=r=>[1,3].includes(r.form)&&r.kind==='usage';
const normalGap=s=>s.trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').replace(/[.!?]$/,'');
function correctItem(r,i){
 const q=paperFor(r)[i];
 return isGap(r)?q[2].split('|').some(v=>normalGap(v)===normalGap(r.answers[i])):r.answers[i]===q[5];
}
function gradeLine(r,q,i){
 const right=correctItem(r,i),given=r.answers[i],gap=isGap(r);
 const key=gap?q[2].split('|')[0]:q[2+q[5]];
 return box(eyebrow('Question '+(i+1)+' · '+(right?'Correct':'Review'))+'<h2>'+esc(q[1])+'</h2>'+
  dataLine('Your choice',gap?(given||'Blank'):(given<0?'Blank':q[2+given]))+
  (right?'':dataLine('Answer',key))+'<p>'+esc(q[6])+'</p>'+
  (q[0]?'<details><summary>'+(r.kind?'Read passage':'Read extract')+'</summary><p>'+esc(q[0])+'</p></details>':''));
}
function startPaper(kind){
 const limit=kind==='writing'?[5,8,12,18,25,30][C.levels.indexOf(examLevel)]:!kind?5:4;
 exam={version:kind?42:41,kind,level:examLevel,repeat:seePaper(kind||"listening",examLevel,paperForm),form:paperForm,answers:[],plays:0,pick:null,text:''};
 if(timedPaper){
  exam.until=Date.now()+limit*60000;
  paperClock=setInterval(tickPaper,500);
 }
 render();
}
function tickPaper(){
 if(page!=='exams'||!exam?.until||paperDone(exam))return;
 const left=Math.ceil((exam.until-Date.now())/1000);
 if($('paperTime'))$('paperTime').textContent=clock(Math.max(left,0))+' remaining';
 if(left>0)return;
 hide();clearSound();exam.token='';exam.expired=true;
 if(exam.kind==='writing'){
  if(!wordTotal(exam.text)){exitPaper();toast('Time ended with no written answer.');return}
 }else{
  const answer=isGap(exam)?exam.entry||'':exam.pick??-1;
  exam.answers.push(answer);
  while(exam.answers.length<4)exam.answers.push(isGap(exam)?'':-1);
 }
 exam.time=Date.now();savePaper();toast('Time is up. Review your work.');
}
function timerLabel(r){
 if(r.repeat)return '<small>Repeat practice · Set '+formTitle(r.form)+'</small>'+timeNote(r);
 return timeNote(r);
}
function timeNote(r){
 if(r.time)return r.expired?(r.kind==='writing'?'<p>Time expired. Your draft was submitted.</p>':'<p>Time expired. Unanswered questions count as missed.</p>'):r.timed?'<small>Timed attempt</small>':'';
 return r.until?normalTimer(r):'';
}
function normalTimer(r){
 return '<div id="paperTime" class="pill">'+clock(Math.max(0,Math.ceil((r.until-Date.now())/1000)))+' remaining</div>';
}
function restorePapers(rows){
 if(!Array.isArray(rows))return [];
 const clean=[];
 for(const r of rows){
  if(!C.levels.includes(r?.level)||!Number.isFinite(r.time)||r.time<=0||r.time>Date.now()+86400000)continue;
  const {version,level,time}=r;
  const row={version,level,time};
  if(r.repeat===true)row.repeat=true;
  if([1,2,3].includes(r.form))row.form=r.form;
  else if(r.form!=null&&r.form!==0)continue;
  if(r.timed||r.until)row.timed=true;
  if(row.timed&&r.expired===true)row.expired=true;
  if(version===42&&['reading','usage','writing'].includes(r.kind))row.kind=r.kind;
  else if(version!==41)continue;
  if(row.kind==='writing'){
   if(typeof r.text!=='string'||!r.text.trim()||r.text.length>6000)continue;
   row.text=r.text;
   const notes=writingNotes(r.notes,r.text);
   if(notes)row.notes=notes;
  }else{
   if(!Array.isArray(r.answers)||r.answers.length!==4||!r.answers.every(i=>isGap(row)?typeof i==='string'&&i.length<=90&&(row.expired||i.trim().length>0):Number.isInteger(i)&&i>=(row.expired?-1:0)&&i<=2))continue;
   row.answers=r.answers;
  }
  clean.push(row);
 }
 return clean.sort((x,y)=>y.time-x.time);
}
function paperFor(r){
 const n=C.levels.indexOf(r.level);
 const texts=r.form===3?reading80:r.form===2?reading70:r.form===1?reading60:reading42;
 if(r.kind==='reading')return texts[n].slice(1).map(q=>[texts[n][0],...q]);
 if(isGap(r))return (r.form===3?gaps80:gaps60)[n].map(([q,key,why])=>['',q,key,'','',0,why]);
 if(r.kind==='usage')return (r.form===2?usage70:usage42)[n].map(q=>['',...q]);
 return r.form===3?listening80[n]:r.form===2?listening70[n]:r.form===1?dialogue60[n]:papers41[n];
}
function paperLabel(r){
 return paperTitles[paperType(r)]+' '+formTitle(r.form)+' · '+(r.kind==='writing'?wordTotal(r.text)+' words':paperMark(r)+' / 4')+(r.repeat?' · Repeat':'');
}
const paperMark=r=>r.answers.filter((v,i)=>correctItem(r,i)).length;
function examHub(){
 const history=state.papers.filter(r=>r.level===examLevel);
 const talks=state.log.filter(r=>r.mock&&r.level===examLevel);
 return header('Practice exams')+'<h1>Mini mocks</h1><p>Choose a practice level. These original Cambridge-style tasks give practice feedback only. They do not change your level.</p>'+
  '<div class="choices">'+C.levels.map(l=>btn('examLevel',l,'choice '+(l===examLevel?'selected':''),'',l)).join('')+'</div>'+
  benchCard10(examLevel)+monthlyPapers(examLevel)+section('Paper')+'<div class="choices">'+[0,1,2,3].map(n=>btn('paperForm','Set '+formTitle(n),'choice '+(n===paperForm?'selected':''),'',n)).join('')+'</div>'+
  '<button class="switchline" role="switch" aria-checked="'+timedPaper+'" data-a="paperTimer">Timed papers<span class="switch '+(timedPaper?'yes':'')+'"></span></button>'+
  (timedPaper?'<small>Auto-submit at the limit. Listening 5 min · Reading and language 4 min each · Writing '+[5,8,12,18,25,30][C.levels.indexOf(examLevel)]+' min. Speaking has guided timings.</small>':'')+
  section(examLevel+' · Speaking')+box('<h2>'+esc(oralBank(paperForm)[C.levels.indexOf(examLevel)][0])+'</h2><p>Interview, long turn, joint decision and discussion. Allow about six minutes with Gemini Live.</p>'+btn('mockTalk','Set up speaking','btn','mic'))+
  section(examLevel+' · Listening')+box('<h2>Four short extracts</h2><p>Listen to four fixed recordings offline. Each extract can be played twice.</p><small>'+(paperForm>=2?'Messages and dialogues':paperForm?'Two speakers per extract':'One speaker per extract')+'</small>'+btn('mockListen','Start listening','btn alt','ear')+btn('roleLab','Interactive listening with Gemini Live','link','sound','listen'))+
  section(examLevel+' · Written papers')+list(line('Reading','One passage and four questions','book','written','reading')+
   line('Use of English',paperForm%2?'Type missing words and transformations':'Four grammar and vocabulary gaps','target','written','usage')+
   line('Writing','Write, review and revise','book','written','writing'))+
  '<small>Each level has four sets. Repeating a set uses the same tasks.</small>'+
  section('Saved results')+(history.length||talks.length?list([...history.map(r=>({time:r.time,html:line(paperLabel(r),fmt(r.time),r.kind?'book':'ear','paperResult',state.papers.indexOf(r))})),...talks.map(r=>({time:r.time,html:line('Speaking '+formTitle(r.mock.form)+' · '+r.mock.completed+' / 4 parts',fmt(r.time),'mic','history',r.id)}))].sort((x,y)=>y.time-x.time).map(x=>x.html).join('')):'<p>No saved attempts at this level.</p>');
}
function examScreen(){
 if(!exam)return examHub();
 if(exam.kind==='writing')return writingScreen(exam);
 const r=exam,bank=paperFor(r),i=r.answers.length,title=paperTitles[paperType(r)];
 if(i===4)return header(title+' review')+timerLabel(r)+eyebrow(r.level+' · '+fmt(r.time))+'<h1>'+paperMark(r)+' / 4 correct</h1>'+
  (r.unsaved?box('<p>Result not saved. Check your device storage.</p>'+btn('paperSave','Retry saving','btn alt')):'')+
  bank.map((q,i)=>gradeLine(r,q,i)).join('')+
  (!r.kind?btn('paperShadow','Shadow an extract','soft','sound'):'')+
  btn('paperExit','Back to exams','btn alt')+(r.unsaved?'':btn('paperDelete','Delete result','link negative'));
 const q=bank[i];
 if(isGap(r))return header(title+' · '+r.level)+timerLabel(r)+eyebrow('Question '+(i+1)+' of 4')+'<h2>'+esc(q[1])+'</h2>'+
  '<label for="gapAnswer">Type the missing word or phrase</label><input id="gapAnswer" maxlength="90" autocomplete="off" spellcheck="false" value="'+esc(r.entry||'')+'">'+btn('gapNext',i===3?'Submit paper':'Lock answer and continue','btn');
 if(r.kind)return header(title+' · '+r.level)+timerLabel(r)+eyebrow('Question '+(i+1)+' of 4')+
  (q[0]?box('<p>'+esc(q[0])+'</p>'):'')+'<h2>'+esc(q[1])+'</h2>'+paperChoices(r,q,i);
 return header('Listening · '+r.level)+timerLabel(r)+eyebrow('Extract '+(i+1)+' of 4')+'<h1>'+esc(q[1])+'</h1>'+
  box(dataLine('Plays used',r.plays+' / 2')+(r.token?'<p role="status">Playing extract…</p>'+btn('paperStop','Stop playback','link'):r.plays<2?btn('paperPlay',r.plays?'Play again':'Play extract','btn alt','sound'):'<p>Choose your answer.</p>'))+
  (r.plays&&!r.token?paperChoices(r,q,i):'<small>Answer choices appear after playback.</small>');
}
function paperChoices(r,q,i){
 return [0,1,2].map(k=>btn('paperChoose',esc(q[k+2]),'choice '+(k===r.pick?'selected':''),'',k)).join('')+(r.pick!=null?btn('paperNext',i===3?'Submit paper':'Lock answer and continue','btn'):'');
}

function savePaper(){
 clearInterval(paperClock);
 const row=restorePapers([exam])[0];
 if(!row)return toast('Check your answers before saving.');
 state.papers.unshift(row);
 if(persist())exam=row;
 else{state.papers.shift();exam.unsaved=true}
 render();
}
function paperFinished(token,success){
 if(page!=='exams'||!token||exam?.token!==token)return;
 exam.token='';
 if(success)exam.plays++;
 else toast('Playback interrupted. Try the recording again.');
 render(false);
}
function exitPaper(){
 clearInterval(paperClock);clearSound();writingConsent=null;exam=null;hide();render();
}
function examAction(action,v){
 if(action==='exams'){
  paperForm=0;timedPaper=false;examOrigin=page==='progress'?'progress':'practice';examLevel=state.level;exam=null;go('exams');return true;
 }
 if(page!=='exams'||['dismiss','back','cancel'].includes(action))return false;
 const r=exam;
 if(r?.until&&!r.time&&Date.now()>=r.until){tickPaper();return true}
 if(action==='paperExit'){exitPaper();return true}
 if(!r){
  if(action==='paperForm'&&['0','1','2','3'].includes(String(v))){paperForm=+v;render(false)}
  if(action==='paperTimer'){timedPaper=!timedPaper;render(false)}
  if(action==='examLevel'&&C.levels.includes(v)){examLevel=v;render(false)}
  if(action==='written'&&['reading','usage','writing'].includes(v)){
   startPaper(v);
  }
  if(action==='mockListen')startPaper();
  if(action==='paperResult'&&state.papers[+v]){exam=state.papers[+v];render()}
  if(action==='mockTalk'){
   const topic=oralBank(paperForm)[C.levels.indexOf(examLevel)][0];
   startConversation({scene:topic,check:true,seconds:330,mock:true,form:paperForm,level:examLevel});
  }
  return action!=='back'&&action!=='history';
 }
 if(action==='back')return false;
 if(r.kind==='writing'&&writingAction(action,r))return true;
 if(paperDone(r)){
  if(action==='paperSave'&&r.unsaved)savePaper();
  if(action==='paperShadow'&&!r.kind){
   sheet('Shadow an extract','<p>Listen, then echo the extract aloud for an offline ZIPA pronunciation check.</p>'+
    paperFor(r).map((q,i)=>line('Extract '+(i+1),q[1],'sound','paperShadowPick',i)).join(''),btn('dismiss','Cancel','link'));
  }
  if(action==='paperShadowPick'&&/^[0-3]$/.test(String(v))){
   const q=paperFor(r)[+v];
   if(q?.[0]){hide();begin('shadow',{seconds:30,override:{text:q[0],heading:'Listening extract',
    prompt:'Listen, then echo the extract. Match the rhythm and stress.',hint:[],prep:0,slot:-1}})}
  }
  if(action==='paperDelete')sheet('Delete this result?','<p>This removes this one attempt from your device.</p>',btn('paperRemove','Delete result','btn negative')+btn('dismiss','Cancel','link'));
  if(action==='paperRemove'&&state.papers.includes(r)){
   const old=state.papers;state.papers=old.filter(x=>x!==r);
   if(persist())exitPaper();else{state.papers=old;hide()}
  }
  return true;
 }
 if(isGap(r)){
  if(action==='gapNext'){
   const value=$('gapAnswer').value.trim().slice(0,90);
   if(!value){toast('Enter an answer first.');return true}
   r.answers.push(value);r.entry='';
   if(paperDone(r)){r.time=Date.now();savePaper()}else render();
  }
  return true;
 }
 if(action==='paperStop'&&r.token){r.token='';r.plays++;clearSound();render(false)}
 if(action==='paperPlay'&&!r.kind&&r.plays<2&&!r.token){
  r.token='exam-'+liveId();render(false);
  send('paperAudio',{clip:[r.form||0,C.levels.indexOf(r.level),r.answers.length].join('-'),utterance:r.token});
 }
 if(r.kind||r.plays&&!r.token){
  if(action==='paperChoose'&&/^[012]$/.test(v)){r.pick=+v;render(false)}
  if(action==='paperNext'&&r.pick!=null){
   r.answers.push(r.pick);r.pick=null;r.plays=0;
   if(paperDone(r)){r.time=Date.now();savePaper()}else render();
  }
 }
 return true;
}
function mockSetup(){
 return box(eyebrow('Speaking mock · '+liveLevel)+mockParts.map((part,i)=>dataLine((i+1)+' · '+part,clock(mockTimes[i]))).join('')+
  '<p>Tap Next part after each answer or exchange. The timer is a guide. Finish &amp; review requests audio feedback. Save your draft to keep the result.</p><small>No tutor memory or coaching during the exam. You can request a separate text report afterwards.</small>');
}
function mockPrompt(level,i){return oralBank(liveTask.form)[C.levels.indexOf(level)][i+1]}
function mockInstruction(level,i){
 return 'Cadence speaking part '+(i+1)+' of 4. '+['Interview the learner. Ask one short follow-up based on their reply.','Invite an uninterrupted comparison. Give time to think. Do not supply ideas.','Switch to a fellow candidate. Offer one alternative, listen, negotiate and seek agreement.','Return to examiner role. Ask for a reason and explore a different perspective.'][i]+' Task: '+mockPrompt(level,i)+' Stay on this part until a Cadence part change or the closing recap.';
}
function mockCard(){
 const i=call.part||0;
 return box(eyebrow('Part '+(i+1)+' / 4 · '+mockParts[i])+'<h2>'+esc(mockPrompt(liveLevel,i))+'</h2><p id="partTime"></p>'+(i<3?btn('mockNext','Next part','btn alt','arrow'):'<small>Use Finish &amp; review after your discussion.</small>'));
}
function hasPartAnswer(session){
 return session.turns.slice(session.partStart||0).some(t=>t.who==='input'&&t.text.trim());
}
function advanceMock(){
 if(!call?.active||!call.lesson?.mock||call.closing||(call.part||0)>=3)return;
 if(!hasPartAnswer(call))return toast('Give an answer first and wait for your caption.');
 call.part=(call.part||0)+1;call.partStart=call.turns.length;call.partSince=Date.now();
 call.newLine.input=call.newLine.output=true;
 call.send({realtimeInput:{text:mockInstruction(call.lesson.level,call.part)}});
 updateCall(true);
}
function mockResult(r){
 const n=r.mock.completed;
 const ratings={...r.ai?.levels,fluency:r.audioCheck?.fluency,clarity:r.audioCheck?.clarity};
 return box(eyebrow('Speaking mock · '+r.level+' · Set '+formTitle(r.mock.form)+(r.mock.repeat?' · Repeat':''))+'<h2>'+n+' / 4 parts answered</h2>'+
  mockParts.map((part,i)=>dataLine(part,i<n?'Answered':'No answer')).join('')+
  (r.audioCheck||r.ai?.usable?section('Practice estimates')+Object.entries(C.skills).map(([k,label])=>dataLine(label,ratings[k]||'—')).join(''):'')+
  '<small>Audio supports fluency and clarity. The optional text report covers the other skills. These estimates do not count as a level check.</small>');
}

 
// Original 4.2 papers. Each reading set shares one passage. Key positions are zero-based.
const reading42=[
 ['Hi Max, I am at the library with Jo. We finish at three. Please meet us outside the café at four. Bring your blue ball. We can play in the park before dinner. Ana',
 ['Who wrote the message?','Jo','Ana','Max',1,'Ana signs the note.'],
 ['Where is Ana now?','In the library','In the park','At the café',0,'Ana says she is at the library.'],
 ['When should Max arrive?','At three','After dinner','At four',2,'Three is when Ana finishes. Four is the meeting time.'],
 ['What should Max bring?','A book','A ball','Dinner',1,'Ana asks for the blue ball.']],
 ['Saturday cycle club. Our usual meeting place by the river is closed for repairs. This week, come to the school gate at nine. We leave at a quarter past. Members can borrow helmets at no cost, but everyone needs their own bike. If it rains, check your phone before leaving home. We may move the ride to Sunday.',
 ['Why is the meeting place different?','Building work','A race','Bad weather',0,'Repairs have closed the usual meeting place.'],
 ['When does the ride begin?','8:45','9:00','9:15',2,'A quarter past nine is 9:15.'],
 ['What is available free of charge?','Bikes','Helmets','Phones',1,'Members can borrow helmets at no cost.'],
 ['What happens if it rains?','The club will send an update','The ride is always cancelled','Meet by the river',0,'Checking a phone lets members learn about a possible change.']],
 ['When our school started a repair club, I signed up because my desk lamp had stopped working. I expected an expert to take it away. Instead, a volunteer sat beside me and asked what I had already tried. By closing time the lamp was working and I could explain why. The following week I came back without anything broken. A younger student had brought a toy car, and this time I was the one asking the questions.',
 ['What first brought the writer to the club?','A teaching role','A faulty lamp','A friend’s invitation',1,'The lamp had stopped working.'],
 ['What surprised the writer?','The cost','The closing time','Being involved in the repair',2,'The writer expected someone else to do the work.'],
 ['Why return the next week?','To help another student','To buy a toy','To collect the lamp',0,'The writer guided a younger student.'],
 ['What is the central change?','The club became cheaper','The learner became a helper','Experts stopped attending',1,'The writer moves from receiving guidance to offering it.']],
 ['When the council proposed turning six parking spaces into a tiny garden, traders predicted a fall in sales. Six months later, café owners reported longer visits, while the hardware shop recorded fewer customers collecting bulky orders. The council celebrated a rise in pedestrian traffic. Yet it had counted visitors during a festival and compared them with an ordinary week in March. A second trial will keep the garden but reserve a nearby loading bay. This modest adjustment may teach us more than another argument about whether the scheme was a success.',
 ['What had traders initially expected?','More festivals','Higher rents','Less business',2,'A fall in sales means less business.'],
 ['Why question the pedestrian figures?','The periods were unlike each other','Only residents were counted','The figures were invented',0,'A festival week is compared with an ordinary week.'],
 ['Who might benefit most from the loading bay?','Festival musicians','Customers moving heavy goods','Garden designers',1,'Bulky collections are the difficulty identified.'],
 ['What does the writer favour?','Removing all parking','Declaring the trial a success','Testing a practical compromise',2,'The last sentence endorses learning from a small adjustment.']],
 ['The museum’s decision to display unfinished sketches beside celebrated paintings was billed as an invitation to witness creativity at work. It succeeds, though perhaps less neatly than the curators intended. The labels trace an apparently inevitable journey from tentative line to resolved image. Yet several abandoned compositions are more daring than the canvases that replaced them. A visitor following the dates rather than the arrows can see the artist returning to problems supposedly settled years earlier. The exhibition is at its most revealing precisely where its arrangement fails to convince.',
 ['What was the stated aim?','To reveal the creative process','To sell early drawings','To challenge the dates',0,'The publicity invites visitors to witness creativity.'],
 ['What assumption underlies the labels?','Sketches are always superior','Development follows a clear path','The artist worked anonymously',1,'The journey is presented as inevitable.'],
 ['Why follow the dates?','To identify missing paintings','To establish prices','To detect recurring concerns',2,'Dates reveal a return to earlier problems.'],
 ['What is the reviewer’s position?','The exhibits reward questioning the narrative','The display is entirely misleading','The labels explain every choice',0,'The tension between works and labels is revealing.']],
 ['To say that a translation has aged is often to pay its original readers a curious compliment. It supposes that the idiom which now strikes us as mannered was once transparent to them. Contemporary reviews, however, record precisely the discomfort we congratulate ourselves on detecting. The translator had elected to preserve something of the friction of the original. A new version, admirable in its fluency, removes that obstacle. Whether it thereby brings us closer to the author depends on what, exactly, we imagine the author wanted us to stumble over.',
 ['What assumption does the opening unsettle?','Earlier readers disliked all translations','Earlier readers found the phrasing natural','The original has been lost',1,'The supposed transparency is disputed by early reviews.'],
 ['What do the reviews establish?','The discomfort is longstanding','The new version is inaccurate','The translator lacked skill',0,'The first readers also noticed the friction.'],
 ['What does friction represent here?','A dispute over publication','A grammatical accident','A deliberate resistance to easy reading',2,'The translator elected to retain a difficulty.'],
 ['What remains open in the final sentence?','Whether reviews matter','Whether fluency serves the author’s purpose','Whether the new text is fluent',1,'Fluency is conceded. Its fidelity to intention is questioned.']]
];
const usage42=[
 [['My sister ___ a nurse.','are','is','am',1,'Use is with a singular third-person subject.'],['I have ___ apple.','an','a','two',0,'Apple starts with a vowel sound.'],['We ___ football on Sundays.','plays','playing','play',2,'Use the base verb with we in the present simple.'],['These are my ___.','book','books','a book',1,'These needs a plural noun.']],
 [['I ___ my friend yesterday.','saw','see','seen',0,'Yesterday calls for the past simple.'],['This bag is ___ than mine.','heavy','heaviest','heavier',2,'Than introduces a comparison.'],['There is not ___ milk left.','many','much','a few',1,'Milk is uncountable here.'],['She is good ___ swimming.','at','on','by',0,'The expression is good at an activity.']],
 [['I have lived here ___ 2020.','for','since','during',1,'Since introduces the starting point.'],['If it rains tomorrow, we ___ indoors.','stayed','would stayed','will stay',2,'Use will for a likely future result.'],['He suggested ___ a taxi.','taking','to take','take',0,'Suggest can be followed by an -ing form.'],['The room was full, ___ we waited outside.','although','so','unless',1,'So introduces the result.']],
 [['I wish I ___ more attention yesterday.','pay','would pay','had paid',2,'Past regrets use wish with the past perfect.'],['The meeting was put ___ until Friday.','off','out','away',0,'Put off means postpone.'],['Despite ___ tired, she finished the report.','was','being','be',1,'A verb after despite takes the -ing form.'],['We need a more ___ solution.','practice','practically','practical',2,'An adjective modifies solution.']],
 [['Rarely ___ such a convincing case.','have I heard','I have heard','I heard',0,'Initial rarely triggers auxiliary inversion.'],['The decision was made ___ the grounds of cost.','by','on','with',1,'The fixed phrase is on the grounds of.'],['His account bears little ___ to the record.','resemble','resembling','resemblance',2,'Bear little resemblance to requires a noun.'],['Had I known, I ___ differently.','would have acted','will act','had acted',0,'An inverted past condition takes a counterfactual result.']],
 [['The evidence falls well ___ of establishing intent.','below','short','wide',1,'Fall short of means fail to reach a standard.'],['So persuasive ___ that even critics applauded.','was her argument','her argument was','her argument being',0,'Fronted so plus adjective takes inversion here.'],['His apology did little to ___ the suspicion of bias.','disperse','dissolve','dispel',2,'Dispel suspicion is the conventional collocation.'],['The agreement remains in force, ___ either party gives notice.','lest','unless','albeit',1,'Unless introduces the exception to continuing validity.']]
];
const writing42=[
 ['A message to a friend','Invite a friend to lunch. Say where to meet, when to come and what to bring.',20,35,'Use a friendly greeting and clear times.'],
 ['A change of plan','Email a classmate. Explain why you cannot meet today, suggest another time and ask if it works.',40,65,'Make the new arrangement easy to confirm.'],
 ['A useful experience','Write a school blog post about learning something difficult. Describe a setback, explain what helped and offer advice.',90,120,'Connect the setback to the lesson you learned.'],
 ['A local proposal','Write to your council about converting an empty building into a youth centre. Explain a benefit, address a concern and suggest a practical first step.',140,190,'Use a respectful tone and justify your proposal.'],
 ['A balanced argument','Write an essay on whether universities should replace final exams with continuous assessment. Compare fairness and workload, consider an objection and defend your conclusion.',220,260,'Develop both criteria before weighing their importance.'],
 ['An editorial','A city plans to measure cultural value by attendance alone. Write an editorial evaluating this approach. Concede its strongest advantage, challenge an assumption and propose a workable alternative.',260,320,'Use precise concessions and sustain a distinct editorial voice.']
];

const wordTotal=text=>(text.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g)||[]).length;
function writingTask(r){
 const n=C.levels.indexOf(r.level),base=writing42[n];
 return r.form?[...(r.form===3?essays80:r.form===2?essays70:essays60)[n],base[2],base[3],'Keep the purpose and audience clear.']:base;
}
function wordGuide(r){
 const [, ,min,max]=writingTask(r),n=wordTotal(r.text);
 return n+' words · '+(n<min?(min-n)+' more to reach the target':n>max?(n-max)+' over the target':'Within target');
}
function writingScreen(r){
 const [name,prompt,min,max,tip]=writingTask(r);
 const head=header('Writing · '+r.level)+timerLabel(r)+eyebrow(min+'–'+max+' words')+'<h1>'+esc(name)+'</h1><p>'+esc(prompt)+'</p>';
 if(!r.time)return head+'<label for="composition">Your answer</label><textarea id="composition" rows="12" maxlength="6000" spellcheck="false" autocorrect="off" placeholder="Write here…">'+esc(r.text)+'</textarea>'+
  '<p id="wordGuide">'+wordGuide(r)+'</p><small>Submitting saves this answer on your device. Leaving before submission discards your draft.</small>'+btn('submitText','Submit writing','btn');
 const n=r.notes,p=state.reportProvider;
 return head+box(eyebrow(wordGuide(r))+'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(r.text)+'</p>')+
  section('Self-review')+box('<p>Did you cover every part of the task? '+esc(tip)+'</p><p>Check how your ideas connect. Read once more for repeated words, verb forms and punctuation.</p>')+
  (r.unsaved?btn('paperSave','Retry saving','btn alt'):n?
   box(eyebrow('Writing feedback')+'<small class="modelId">'+esc(providerName(n.provider)+' · '+n.model)+'</small>'+
    '<p>“'+esc(n.quote)+'”</p>'+Object.entries(writingFields).map(([key,label])=>'<b>'+label+'</b><p>'+esc(n[key])+'</p>').join('')):
   box('<h2>Optional feedback</h2><p>'+esc(providerName(p))+' · Writing only. No tutor memory.</p>'+
    (hasKey(p)&&selectedModel(p)?btn('previewText','Preview AI request','btn alt'):'<small>Set up a text report model in Settings to use AI feedback.</small>')))+
  (r.unsaved?'':btn('rewriteText','Revise as a new attempt','btn alt'))+btn('paperExit','Back to exams','link')+(r.unsaved?'':btn('paperDelete','Delete result','link negative'));
}
document.addEventListener('input',e=>{
 if(e.target.id==='gapAnswer'&&page==='exams'&&exam&&isGap(exam))exam.entry=e.target.value.slice(0,90);
 if(e.target.id==='composition'&&page==='exams'&&exam?.kind==='writing'&&!exam.time){
  exam.text=e.target.value.slice(0,6000);
  $('wordGuide').textContent=wordGuide(exam);
 }
});
const writingFields={strength:'Strength',content:'Task coverage',audience:'Tone and purpose',organisation:'Organisation',language:'Language',focus:'Next change',drill:'Revision task'};
function writingNotes(v,text){
 if(!v||!validProvider(v.provider)||typeof v.model!=='string'||!v.model.trim()||typeof v.quote!=='string')return null;
 const quote=v.quote.trim();
 if(!quote||quote.length>220||!text.includes(quote))return null;
 const n={provider:v.provider,model:v.model.slice(0,180),quote};
 if(typeof v.priority==='string'&&Object.prototype.hasOwnProperty.call(writingPriorities,v.priority))n.priority=v.priority;
 for(const k of Object.keys(writingFields)){
  if(typeof v[k]!=='string'||!v[k].trim())return null;
  n[k]=v[k].trim().slice(0,600);
 }
 return n;
}
let writingConsent=null;
function writingAction(action,r){
 if(!r.time){
  if(action==='submitText'){
   r.text=$('composition').value.slice(0,6000).trim();
   if(!wordTotal(r.text)){toast('Write your answer in English first.');return true}
   r.time=Date.now();savePaper();
  }
  return true;
 }
 if(r.unsaved||r.notes&&action!=='rewriteText')return false;
 if(action==='rewriteText'){
  exam={version:42,form:r.form,repeat:true,kind:'writing',level:r.level,text:r.text};render();return true;
 }
 const provider=state.reportProvider,model=selectedModel(provider);
 if(!hasKey(provider)||!model)return false;
 const [,prompt,min,max]=writingTask(r);
 const text=JSON.stringify({level:r.level,prompt,wordTarget:[min,max],answer:r.text},null,2);
 if(action==='previewText'){
  writingConsent={r,provider,model,text};
  sheet('Review your writing?', '<p>Send the text below to '+esc(providerName(provider))+' and its model provider. Quota or charges may apply. No fallback providers.</p><small class="modelId">'+esc(model)+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(text)+'</p>'+(D.writingInstruction?'<details class="preview"><summary>See the coaching prompt</summary><p class="transcript">'+esc(D.writingInstruction())+'</p></details>':''),btn('sendText','Send for feedback','btn')+btn('dismiss','Cancel','link'));return true;
 }
 if(action==='sendText'&&writingConsent?.r===r&&writingConsent.provider===provider&&writingConsent.model===model&&writingConsent.text===text){
  writingConsent=null;requested='writing';showBusy('Reviewing your writing');
  send('liveReview',{provider,model,text,writing:true});return true;
 }
 return false;
}
function receiveWriting(v){
 if(!busy||page!=='exams'||exam?.kind!=='writing'||!exam.time)return;
 busy=requested='';hide();
 const notes=v?.usable===true&&writingNotes({...v,provider:v._provider,model:v._model},exam.text);
 if(!notes){toast('Incomplete feedback. Your writing is saved. Try again.');return}
 exam.notes=notes;
 if(!persist())delete exam.notes;
 render();
}
