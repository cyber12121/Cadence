// Executes only in the local test harness.
const demoResult={usable:true,phrases:['As it turned out'],transcript:'Yesterday I miss the bus, so I took a taxi.',strength:'You gave a clear reason for your decision.',focus:'Keep the story in the past tense.',drill:'Describe a different trip that didn’t go to plan.',follow:'What did you do next?',corrections:[{tag:'Past tense',said:'I miss the bus',better:'I missed the bus',why:'It happened yesterday.'}],levels:{fluency:'B1',range:'A2',accuracy:'A2',clarity:'B1',coherence:'B1',interaction:null},confidence:'medium'};
function recordFixture(){
 act('start','');nativeEvent('started',{id:'a'.repeat(32),seconds:0,voice:0});clearInterval(timer);
 meter();nativeEvent('stopped',{id:'a'.repeat(32),seconds:85,voice:65,pauses:3});
}
const fullFeedback="Topic: A delayed train\nStrength: “I called ahead” explains how you handled the delay.\nFocus: Keep your story in the past tense when you describe a finished event.\nCorrection: Yesterday I miss the train → Yesterday I missed the train | Past simple | Use the past form for a finished event.\nCorrection: I waited since an hour → I waited for an hour | For vs since | Use “for” with a duration.\nCorrection: I reached to the office → I reached the office | Verb preposition | Reach takes a direct object here.\nGrammar: Past simple\nPhrase: call ahead | I called ahead to reserve a table.\nPhrase: run late | Let me know if you are running late.\nPhrase: make up for lost time | We took a shortcut to make up for lost time.\nPhrase: catch the next one | If we miss this bus, we can catch the next one.\nPhrase: as it turned out | As it turned out, the interview went well.\nOriginal: Yesterday I miss the train and I called ahead.\nA2: I missed the train yesterday. I called ahead.\nB1: Yesterday I missed the train, so I called ahead.\nB2: I called ahead after missing my train yesterday.\nC1: Having missed my train yesterday, I called ahead.\nC2: When I missed my train yesterday, I made a point of calling ahead.\nPronunciation: missed | The final sound was hard to hear. | I missed it. Link the final sound to “it”.\nPronunciation: ahead | The stress fell on the first syllable. | Call a-HEAD.\nDrill: Explain a delay at an airport and what you did next.\nConversation: Tell a colleague why you are late. Agree on a new meeting time and check whether it works for them.";
function snap(){
 let view=location.hash.slice(1);
 if(view.startsWith('plus31')){
  saveLevel('B1');go('practice');
  switch(view){
   case 'plus31Studio':act('studioOpen');break;
   case 'plus31Picture':act('studioLesson','picture');break;
   case 'plus31Sounds':act('studioLesson','sound');break;
   case 'plus31Dictate':act('studioLesson','dictation');act('studioModel');break;
   case 'plus31Memory':act('tutor');break;
   case 'plus31Profile':act('profile31');break;
   case 'plus31Stats':go('progress');for(const d of $('app').querySelectorAll?.('.progress31Fold')||[])d.open=true;break;
   case 'plus31Library':act('library31');break;
   case 'plus31Size':act('settingsCat','sound');act('font31','150');$('typeSize31').open=true;break;
   case 'plus31Reminder':D.reminder31=()=>1080;act('settingsCat','learning');act('remind31');break;
  }
  return;
 }
 if(view==='pipIntro'){act('studioIntro');return}
 if(view==='pipGame'){go('practice');act('studioGame','odd');act('studioPlay');return}
 if(view==='pipStress'){go('practice');act('studioLesson','stress');return}
 if(view==='pipGap'){act('studioLesson','gap');act('studioRecord');recordFixture();return}
 if(view==='pipChart'){saveLevel('B1');begin('topic');recordFixture();item.ai=C.normalise({...demoResult,levels:{...demoResult.levels,interaction:'B1'}});go('progress');return}
 if(view==='pipWords'){
  saveLevel('B1');act('studioLesson','stress');act('studioRecord');recordFixture();
  item.ai=C.normalise({usable:true,shadow:true,heard_transcript:item.text,strength:'Good timing.',chunk_drill:'Repeat slowly.',
   word_notes:[{index:'2',word:'need',heard:'Long vowel was distinct.',status:'clear',start_ms:'540',end_ms:'980'},
    {index:'5',word:'umbrella.',heard:'The middle syllable sounded light.',status:'retry'}]});
  render();return;
 }
 if(['focus22','words22','empty22','details22','vocabBank22','retry22'].includes(view)){
  saveLevel('B1');googleReady=true;state.googleText='gemini-text';state.reportProvider='google';
  state.saveAudio=true;begin('topic');recordFixture();
  const sparse=['empty22','retry22'].includes(view);
  item.ai=C.normalise({...demoResult,phrases:sparse?[]:[
    {phrase:'miss a connection',meaning:'Arrive too late for the next bus or train.',example:'Our train was delayed, so we missed our connection.'},
    {phrase:'as a result',source:'so',meaning:'Introduces a consequence.',example:'As a result, I arrived late.'},
    {phrase:'catch a ride',example:'I caught a ride with a friend.',usage:'Informal American English.'}
   ],original:demoResult.transcript,b1:'I missed the bus yesterday, so I took a taxi.',c1:'Having missed the bus yesterday, I took a taxi instead.'});
  item.provider='google';item.reportModel='gemini-text';item.textReview20=true;
  render();
  if(view==='details22')$('analysis22').open=true;
  if(view==='words22')$('app').querySelector?.('.word22')?.setAttribute('open','');
  if(view==='vocabBank22')act('bank22');
  if(view==='retry22')act('findWords22');
  document.body.dataset.result=page+'-ok';return;
 }
 if(['captionPicker','savedPicker','captionSetup','captionConsent','savedConsent'].includes(view)){
  googleReady=true;saveLevel('B1');
  state.captionModel='gemini-demo-live';state.transcriptionModel='gemini-audio-demo';
  if(view.endsWith('Picker')){go('settings');act('testModel',view==='savedPicker'?'transcription':'captions')}
  else{
   begin('topic');lesson.prep=0;
   if(view==='savedConsent'){recordFixture();act('audio20')}
   else {act('cloud20');if(view==='captionSetup')act('agreeCloud20',state.captionModel)}
  }
 }
 if(view.endsWith('21')){
  saveLevel('B1');go('practice');state.saveAudio=true;
  if(view==='video21')act('video21');
  else if(view==='shadow21')nativeEvent('videoPractice21',{start:'00:01',end:'00:04',shadow:true,line:'I started a new job last week.'});
  else{
   act('lab21');
   if(view!=='lab21'){
    act('choosePhone21','0');
    if(view!=='choose21'){
     recordFixture();nativeEvent('phoneMatch21',{id:item.id,target:0,score:81,votes:5,start:10,end:540,ipa:"ʃɪp"});
     if(view==='bundle21'){go('settings');act('withVoices21')}
    }
   }
  }
 }
 if(view.endsWith('10')){
  saveLevel('B2');googleReady=true;ready=true;
  state.log=[{id:'a'.repeat(32),time:Date.now()-172800000,mode:'drill',level:'B2',prompt:'A late arrival',ai:demoResult,seconds:80,voice:60,slot:-1,pauses:2}];
  state.journal.brain.notes=['Practise negotiating in a meeting.'];
  go('practice');
  if(view==='packs10'||view==='quiz10'||view==='score10'){
    act('example10');act('install10');
    if(view!=='packs10')act('quiz10','0');
    if(view==='score10')for(let i=0;i<4;i++)act('answer10',i+'-0');
  }
  if(view==='brain10'||view==='recall10'){act('tutor');$('strategy10').open=true;if(view==='recall10')act('recall10','past')}
  if(view==='bench10'){act('exams');act('benchmark10','C2')}
  if(view==='report10'){go('progress');act('progressSeg','history');$('month10').open=true}
  if(view==='story10'){act('story10','0');act('episode10','0')}
  if(view==='think10')act('think10','5');
  if(view==='health10'){
   D.diagnostics=()=>JSON.stringify({mic:true,tts:true,space:4321,audio:true,sdk:36});
   D.autoStatus=()=>JSON.stringify({enabled:true,dates:'20261210,20261209,',keep:3});
   go('settings');act('settingsCat','data');$('autoBackup').open=true;
  }
  if(view==='models10'){go('settings');act('testModel','nvidia')}
 }else if(['start8','month8','recover8','caps8','privacy8','setD8','network8','evidence8','flag8','partial8','clip8','examiner8'].includes(view)){
  if(view==='start8'){$('intro8').open=true;return}
  saveLevel('B2');googleReady=true;
  const r={id:'8'.repeat(32),time:Date.now()-60000,mode:'live',level:'B2',goal:'Work',prompt:'Making plans with a colleague',turns:[{who:'input',text:'Can we start over?'},{who:'output',text:'Of course.'}],ai:{...demoResult,proof:{interaction:'Can we start over?'},wordUse:[{phrase:'start over',quote:'Can we start over?',verdict:'fits',why:'A natural request for a fresh start.'}]},voice:0,seconds:15,slot:3,planned:1200,adaptive:true,coaching:'natural'};
  if(view==='recover8'){recoveredDraft=r;go('home');act('recovery8')}
  if(view==='evidence8'||view==='flag8'){state.log=[r];act('history',r.id);if(view==='flag8')act('flag8')}
  if(view==='month8'){state.journal.program=C.dayNo(Date.now())-11;go('home');act('openPlan8')}
  if(view==='caps8'||view==='privacy8'){go('settings');act('settingsCat','advanced-usage');$('requestStats').open=true;if(view==='privacy8')act('data8')}
  if(view==='setD8'){act('exams');act('paperForm',3);act('written','usage')}
  if(view==='network8'){
   act('live');act('startLive');call.configured=true;call.send=()=>{};call.native({id:call.id,type:'ready'});
   call.reconnecting=Date.now();call.retries=1;updateCall(true);
  }
  if(view==='partial8'){r.time=Date.now();state.log=[r,...[0,1,2].map(i=>({id:String(i).repeat(32),level:'B2',time:r.time,mode:'drill',prompt:'Try a fresh example',voice:90,seconds:110,planned:120,slot:i}))];go('home')}
  if(view==='clip8'){go('practice');nativeEvent('clipReady',true)}
  if(view==='examiner8'){state.prefs.style='examiner';act('live')}
 }else if(['hour7','plan7','studio7','drill7','advanced7','map7','month7','setC7','resume7','repair7'].includes(view)){
  saveLevel('B2');googleReady=true;
  const r={id:'6'.repeat(32),time:Date.now()-5000,mode:'live',level:'B2',goal:'Work',prompt:'A project update',turns:[{who:'input',text:'Can we reschedule?'},{who:'output',text:'Would Thursday work for you?'}],ai:demoResult,voice:0,seconds:120,slot:-1,coaching:'natural'};
  state.log=[r];go('practice');
  if(view==='hour7'||view==='plan7'){act('minutes',view==='hour7'?60:45);go('home');if($('moreSteps'))$('moreSteps').open=true}
  if(view==='studio7'){act('openCat','pron')}
  if(view==='advanced7'){act('live');act('liveRoles24')}
  if(view==='drill7')act('soundLesson7',3);
  if(view==='month7'||view==='setC7'){act('exams');act('paperForm','2');$('monthPapers').open=true;if(view==='setC7')act('mockListen')}
  if(view==='resume7'){act('history',r.id);act('resume7',r.id)}
  if(view==='repair7')act('notebook',0);
  if(view==='map7'){go('progress');act('progressSeg','overview');$('learnerMap').open=true}
 }else if(['labs','liveListen','hiddenPassage','weekPlan','weekSheet','examGap','examTimed','examDialog','route','targeted','targetReview','examRead','examUsage','examWrite','examWritten','examHub','examPaper','examScore','examTalk','voiceSetup','challenges','listening','quiz','skillMap','weekly','longPlan','deepGrammar','usage','checkReport'].includes(view)){
  saveLevel('B2');googleReady=true;
  if(['labs','liveListen','hiddenPassage'].includes(view)){
   go('live');act('liveRoles24');
   if(view!=='labs')act('roleLab','listen');
   if(view==='hiddenPassage'){
    act('startLive');call.configured=true;call.send=()=>{};call.native({id:call.id,type:'ready'});
    call.receive({serverContent:{outputTranscription:{text:'The train is ten minutes late.'},turnComplete:true}});
   }
  }
  if(['weekPlan','weekSheet'].includes(view)){
   state.papers=[{version:42,kind:'reading',level:'B2',answers:[0,1,0,1],form:1,time:Date.now()-1000}];
   state.reportProvider='google';state.googleText='gemini-test';
   go('progress');$('weekReview').open=true;$('weekReview').scrollIntoView?.();
   if(view==='weekSheet')act('weekPreview');
  }
  if(['route','targeted','targetReview'].includes(view)){
   state.papers=[{version:42,kind:'usage',level:'B2',answers:[1,0,1,2],time:Date.now()-60000}];
   go('progress');act('progressSeg','overview');$('learningRoute').open=true;$('learningRoute').scrollIntoView?.();
   if(view!=='route')act('coursePractice','usage0');
   if(view==='targetReview')recordFixture();
  }
  if(view.startsWith('exam')){
   go('practice');act('exams');
   if(view==='examGap'){act('examLevel','C2');act('paperForm','1');act('written','usage')}
   if(view==='examTimed'){act('paperForm','1');act('paperTimer');act('written','reading')}
   if(view==='examDialog'){act('paperForm','1');act('mockListen');exam.plays=1;exam.pick=0;render()}
   if(view==='examRead'){act('examLevel','C2');act('written','reading')}
   if(view==='examUsage')act('written','usage');
   if(view==='examWrite')act('written','writing');
   if(view==='examWritten'){exam={version:42,kind:'writing',level:'B2',text:'Dear councillors, I would like to suggest a centre for young people.',time:Date.now()};render()}
   if(view==='examTalk')act('mockTalk');
   if(view==='examPaper'){act('mockListen');exam.plays=1;exam.pick=1;render()}
   if(view==='examScore'){exam={level:'C2',answers:[1,0,2,0],time:Date.now()};render()}
  }
  if(view==='voiceSetup'){
   D.availableVoices=()=>JSON.stringify([{id:'en-au-x-voice-very-long-local-voice-identifier',region:'en-AU',quality:400}]);
   state.prefs=preferences({voice:'Achird',accent:'en-IN'});go('settings');act('voiceSetup');
  }
  if(view==='usage'){go('settings');act('settingsCat','advanced-usage');$('requestStats').open=true;$('requestStats').scrollIntoView?.()}
  if(view==='challenges'){go('practice');act('challenges')}
  if(view==='listening'||view==='quiz'){
   go('practice');act('challenge','2');
   if(view==='quiz'){act('hear');recordFixture()}
  }
  if(view==='longPlan'||view==='deepGrammar'){
   act('minutes',30);go('home');if($('moreSteps'))$('moreSteps').open=true;
   if(view==='deepGrammar')act('slot',2);
  }
  if(view==='weekly'){go('progress');act('checkLive')}
  if(view==='skillMap'||view==='checkReport'){
   const prompt='Explain a project delay to your team, then to a worried client.';
   const turns=[
    {who:'output',text:'Can you tell us why we are behind?'},
    {who:'input',text:'I should have called ahead when our supplier told us they could only deliver half of the order. We lost two days waiting for the remaining parts.'},
    {who:'output',text:'What would you tell the client?'},
    {who:'input',text:'I would explain that the delay affects one part of the project. We can still send a working version tomorrow and arrange the remaining work around their schedule.'},
    {who:'output',text:'Our deadline is fixed, though.'},
    {who:'input',text:'In that case I suggest we agree on the essential features today. Could you tell me which ones need to be ready for your event and which could wait until next week?'}
   ];
   closeConversation({lesson:{scene:prompt,level:'B2',goal:'Work',mode:'end',check:true,adaptive:true},since:Date.now()-168000,turns,
    audioCheck:{fluency:'B2',clarity:'C1',why:'Your pace stayed even when the deadline changed. Break the longer proposal into two phrases.'}});
   item.ai=normaliseReview(item,{...demoResult,corrections:[],focus:'Present the solution before the explanation.',levels:{accuracy:'B2',range:'B2',coherence:'C1',interaction:'C1'}});
   saveConversation();render();
   if(view==='skillMap'){go('progress');$('skillProfile').open=true;$('skillProfile').scrollIntoView?.()}
  }
  document.body.dataset.result=page+'-ok';return;
 }
 if(['coachPreview','coachReport','coachPlan','coachRewrites','coachWords','coachSounds','coachPatterns'].includes(view)){
   saveLevel('B1');go('progress');
   const loadReport=(reply=fullFeedback)=>{
    act('importFeedback');$('chatTopic').value='';$('chatReply').value=reply;act('previewFeedback');
    if(view!=='coachPreview'){
     if(feedbackDraft.note)$('chatAudio').checked=true;
     $('chatFocus').value=feedbackDraft.hints.focus;act('useFeedback');
    }
   };
   if(view==='coachPatterns'){
    loadReport('Topic: A weekend trip\nFocus: Describe the trip in the past.\nCorrection: We go to the coast → We went to the coast | Simple past | Use the past form.\nCorrection: We stayed since two days → We stayed for two days | For vs since | Use for with a length of time.');
    item.time-=7*86400000;
    go('progress');
   }
   loadReport();
   if(view==='coachPatterns'){go('progress');act('tutor')}
   if(view==='coachSounds'){go('progress');act('tutor')}
   const sectionId={coachPlan:'reportPlan',coachRewrites:'rewrites',coachWords:'studyPhrases',coachPatterns:'patterns',coachSounds:'tracker'}[view];
   if(sectionId){
     if(view==='coachPlan'||view==='coachRewrites')$('analysis22')&&($('analysis22').open=true);
     const section=$(sectionId);section&&(section.open=true);
    if(view==='coachSounds'){
     const first=section.querySelector?.('.soundRecord');if(first)first.open=true;
    }
     section?.scrollIntoView?.();
   }
 }
 if(['feedbackForm','feedbackPreview','feedbackSaved','feedbackNote'].includes(view)){
   saveLevel('B1');go('progress');act('importFeedback');
   if(view!=='feedbackForm'){
    $('chatTopic').value='A weekend trip';
    $('chatReply').value='Topic: A weekend trip\nStrength: You told the story in a clear order.\nFocus: Keep your story in the past tense.\nCorrection: Yesterday I go → Yesterday I went | Past simple | Use “went” for a completed trip.\nPhrase: As it turned out\nDrill: Talk for one minute about your last trip.';
    act('previewFeedback');
    if(view==='feedbackSaved'){$('chatFocus').value='Keep your story in the past tense.';act('useFeedback')}
    if(view==='feedbackNote')act('noteFeedback');
   }
 }
 if(['draft','finished','consent','recap','geminiReport','geminiConsent'].includes(view)){
   if(view.startsWith('gemini'))state.googleText='gemini-example';
   googleReady=nvidiaReady=opencodeReady=true;
   act('live');liveScene=0;act('startLive');
   call.configured=true;call.send=()=>{};
   call.native({id:call.id,type:'ready'});
   call.since-=132000;
   call.receive({serverContent:{outputTranscription:{text:'What should we do this weekend?'},turnComplete:true}});
   call.receive({serverContent:{inputTranscription:{text:'Yesterday I miss the bus, so I took a taxi. This weekend we could get up early and go for a long walk in the park before it gets too busy. What do you think?'}}});
   act('finishCall');
   if(view!=='recap'){
    call.note={observation:'Your pace was easy to follow. Give the final sound in “missed” a little more space.',practice:'I missed the bus.'};
    call.end();
    if(view==='geminiConsent')act('reviewWith','google');
    if(['consent','finished'].includes(view))act('reviewWith','nvidia');
    if(view==='finished'){
     act('confirmReview','nvidia');nativeEvent('liveReport',demoResult);
    }
   }
 }
 if(view==='monthly'||view==='monthReport'){
   saveLevel('B1');act('mode','monthly');
   if(view==='monthReport'){
     act('start');nativeEvent('started',{seconds:0});clearInterval(timer);
     met={seconds:42};act('followCheck');
     nativeEvent('stopped',{id:'b'.repeat(32),seconds:100,voice:80,pauses:3});
     act('criterion',0);act('criterion',2);act('criterion',5);
   }
 }
 if(view==='auto'){
   D.autoStatus=()=>JSON.stringify({enabled:true,pending:true,name:'Cadence-automatic.cadence'});
   go('settings');act('settingsCat','data');
 }
 if(view==='sounds'||view==='word'){
   saveLevel('B1');
   state.log.unshift({id:'c'.repeat(32),mode:'live',level:'B1',time:Date.now(),seconds:97,prompt:'A busy morning',note:{target:'missed',practice:'I missed the train.',observation:'Give the final sound in missed a little more space.'}});
   act('tutor');if(view==='word')act('wordCall',0);
 }
 if(view==='models'||view==='modelReply'){
  nvidiaReady=true;go('settings');act('pickModel','nvidia');
  if(view==='modelReply'){picker.wait='reply';picker.tested=NV_MODEL;picker.start=Date.now()-1350;nativeEvent('modelAnswer',{model:NV_MODEL,answer:'Hello! What did you learn today?'})}
 }
 if(view==='book')act('book');
 if(view==='lesson5')act('unit',5);
 if(view==='ex5')act('unitExercises',5);
 if(['adaptive','ownTopic','summaryTopic','ownDebate'].includes(view)){
  saveLevel('B1');googleReady=true;go('practice');
  act('mode',view==='ownDebate'?'debate':view==='summaryTopic'?'topic':'conversation');
  if(view!=='adaptive'){
   act('ownTopic');
   if(view!=='ownTopic'){
    $('ownTitle').value='Public transport';$('ownText').value='More frequent buses mean shorter waits.';$('ownSummary').checked=true;act('saveTopic');
   }
  }
 }
 if(['shadow','debate','check','placement','review','retell','switch','vocab','upgrade'].includes(view)){
   saveLevel('B1');begin(view);
 }
 if(view==='noKey'){act('live');liveScene=0;render()}
 if(view==='soloReport'){
   saveLevel('B1');begin('conversation');act('solo');recordFixture();
 }
 if(view==='providers'||view==='voiceTest'||view==='catalog'){
   googleReady=nvidiaReady=opencodeReady=true;go('settings');act('settingsCat','connections');
   if(view==='voiceTest')act('testModel','live');
   if(view==='catalog'){
     catalog.nvidia=[{id:'vendor/'+('longname'.repeat(18)),name:'Test provider'},{id:NV_MODEL,name:'Nemotron'}];
     act('pickModel','nvidia');
   }
 }
 if(view==='levels'){act('chooseLevel','')}
 if(view==='practice')go('practice');
 if(view==='roundPreview36'){
   saveLevel('B1');googleReady=true;
   const grammar=(tag,said,better,why,practice)=>({tag,said,better,why,practice});
   const batch=[
    grammar('Present simple','Usually, I didn’t drink coffee at a café.','Usually, I don’t drink coffee at a café.','Use the present simple (“don’t”, “buy”, “mix”, “know”) for regular habits, general facts, and current likes or dislikes. Use past simple (“didn’t”, “bought”) only for finished actions at a specific time in the past.','What is one drink or food you don’t usually have at cafés, and how do you make it at home?'),
    grammar('Past simple','Yesterday I go to the market.','Yesterday I went to the market.','Use the past form for a finished action at a specific past time.','Tell me about a trip you took last month.'),
    grammar('For or since','I waited since an hour.','I waited for an hour.','Use “for” with a length of time and “since” with a starting point.','How long have you lived in your town?'),
    grammar('Verb preposition','I reached to the office.','I reached the office.','“Reach” takes a direct object here, with no preposition.','Tell me how you get to work.'),
    grammar('Articles','I am going to a school.','I am going to school.','Use no article for school as a student.','Where did you study as a child?'),
    grammar('Comparatives','This bag is more heavier.','This bag is heavier.','Do not use “more” with -er comparatives.','Compare two bags you own.'),
    {tag:'Delay',said:'I did not tell them',better:'notify',why:'Use “notify” when you formally tell someone about a change.',practice:'Tell a colleague why you are late.',practiceType:'word'},
    {tag:'Travel',said:'We miss connection',better:'miss a connection',why:'“Miss a connection” means arriving too late for the next bus or train.',practice:'Describe a journey that went wrong.',practiceType:'word'},
    {tag:'Reason',said:'So I was late',better:'as a result',why:'“As a result” introduces a consequence.',practice:'Explain why a plan changed.',practiceType:'word'},
    {tag:'Time',said:'We make up lost time soon',better:'catch up',why:'“Catch up” means recovering time after a delay.',practice:'Talk about catching up after a holiday.',practiceType:'word'},
    {tag:'Work',said:'We discuss about the plan.',better:'talk it over',why:'“Talk it over” means discuss something together.',practice:'Talk a plan over with a friend.',practiceType:'word'},
    {tag:'Plans',said:'Let me know if you are running late',better:'run late',why:'“Run late” means arriving later than planned.',practice:'Tell me what you do when you run late.',practiceType:'word'}
   ];
   startRound36(batch);
   document.querySelector('.roundPreview36')?.setAttribute('open','');
   document.documentElement.setAttribute('data-theme','light');
 }
 if(['live','call','liveSmall','callSmall'].includes(view)){
   googleReady=true;act('live');liveScene=0;render();
   if(view.startsWith('call')){
     googleReady=true;act('startLive');
     call.configured=true;call.send=()=>{};
     call.native({id:call.id,type:'ready'});
     call.native({id:call.id,type:'speaking',data:true});
     call.receive({serverContent:{outputTranscription:{text:'A park sounds great! Shall we bring lunch and have a picnic?'},
        inputTranscription:{text:'I would love to visit the park this weekend.'}}});
   }
 }
 if(['caption20','journal20','daily20','consent20','take20'].includes(view)){
   D.offlineEnglish=()=>true;saveLevel('B1');begin('topic');lesson.prep=0;
   lesson.prompt='Which small habit has made your life easier?';
   state.saveAudio=true;state.reportProvider='opencode';opencodeReady=true;
   act('start','');nativeEvent('started',{id:'a'.repeat(32),seconds:0});clearInterval(timer);
   const caption='I started walking to work last spring. At first I was tired, but now I feel much more awake.';
   if(view==='caption20'){caption20=caption;render(false)}
   else{
    nativeEvent('stopped',{id:'a'.repeat(32),seconds:95,voice:78,pauses:2,caption});
    if(view!=='take20'){
     const other={...item,mode:'debate',id:'b'.repeat(32),time:item.time-500,caption:'I prefer the bus when it rains.'};
     state.log.push(other);go('progress');act('day20');
     if(view==='consent20'||view==='daily20')act('analyse20');
     if(view==='daily20'){
      act('confirmDay20');
      nativeEvent('liveReport',{usable:true,focus:'Connect the contrast',strength:'You anchored your story in time.',drill:'Describe a change using although.',plan:['Retell your journey in one minute.'],strategy:'Use a contrast to explain a change.',phrases:[{phrase:'on foot',example:'I go to work on foot.'}]});
     }
    }
   }
 }
 if(['setup','record','small','progress','progressOverview','progressHistory','report','returning','settings','tutor','recall','sharing','plain'].includes(view)){
   saveLevel('B1');begin('topic');lesson.prompt='Which small habit has made your life easier?';
   lesson.heading='Daily life';render();
   if(view!=='setup'&&view!=='small'){
     lesson.prep=0;
     if(view==='record'){act('start','');nativeEvent('started',{seconds:0});clearInterval(timer);for(let i=0;i<36;i++)meter()}
     else{
       state.saveAudio=true;state.googleText='gemini-text';recordFixture();googleReady=true;askGoogleAudio();requestGoogleAudio();nativeEvent('result',demoResult);
        if(view==='returning')go('home');
        if(view==='progress'||view==='progressOverview'||view==='progressHistory'){
          if(view!=='progress'){
            const seed=(ch,days,title20,mode)=>({...item,id:ch.repeat(32),time:Date.now()-days*86400000,title20,mode,prompt:title20,...(mode==='shadow'?{text:title20}:{})});
            state.log.push(seed('b',1,'A trip to the coast','topic'),seed('c',3,'My daily routine','topic'),seed('d',6,'A memorable meal','topic'),seed('e',9,'A job interview','shadow'));
            state.log.sort((a,b)=>b.time-a.time);
          }
          go('progress');
          if(view==='progressHistory'){act('progressSeg','history');document.querySelectorAll('.histGroup').forEach(d=>d.open=true);}
          if(view!=='progress')document.documentElement.setAttribute('data-theme','light');
        }
       if(view==='settings')go('settings');
       if(view==='tutor'||view==='recall'){go('home');act('tutor');if(view==='recall')act('recall',0)}
       if(view==='sharing'){googleReady=true;go('home');act('live');act('shareCall')}
       if(view==='plain'){go('settings');act('plainWarning')}
     }
   }
 }
 document.body.dataset.result=page+(document.documentElement.scrollWidth>innerWidth?'-overflow':'-ok');
}
snap();
