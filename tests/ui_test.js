'use strict';
// Render the same fixtures used by render.py in isolated WebView test contexts.
// This checks the generated HTML and actions, not pixel dimensions.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>path.join(assets,m[1]));
if(!scripts.some(s=>s.endsWith('murphy.js'))){const gi=scripts.findIndex(s=>s.endsWith('grammar.js'));scripts.splice(gi>=0?gi:0,0,path.join(assets,'murphy.js'));}
if(!scripts.some(s=>s.endsWith('zipadictionary.js'))){const zi=scripts.findIndex(s=>s.endsWith('alignzipa.js'));scripts.splice(zi>=0?zi:0,0,path.join(assets,'zipadictionary.js'));}
const cases={
 plus31Studio:'Sound games',plus31Picture:'Picture description',plus31Sounds:'studio',plus31Dictate:'Write what you hear',
 plus31Memory:'Memory center',plus31Profile:'My profile',plus31Stats:'Your badges',plus31Library:'Offline collections',
 plus31Size:'Reading size',plus31Reminder:'Local time',
 pipIntro:'Meet Pip',pipGame:'Odd sound out',pipStress:'brel',pipGap:'One possible answer',pipChart:'Six skills',pipWords:'Checking your sounds',
 focus22:'Your next step',words22:'as a result',empty22:'Ask for vocabulary',details22:'Detailed feedback',vocabBank22:'Find a word or phrase',retry22:'Find vocabulary',
 captionPicker:'Test with sample',savedPicker:'Test with sample',captionSetup:'speakStage',captionConsent:'Change caption model',savedConsent:'Change transcription model',
 lab21:'Sound pairs',choose21:'pronRecord',sound21:'Acoustic match estimate',video21:'Pronunciation',shadow21:'Pronunciation',bundle21:'Include 1 recording',caption20:'Live captions',journal20:'Speaking journal',daily20:'Daily report',consent20:'Review your day',take20:'Transcript',packs10:'Start practice test',quiz10:'Practice test',score10:'Test review',brain10:'Learning strategy',recall10:'Delayed review',bench10:'C2 · 1 / 4',report10:'Median reply delay',story10:'speakStage',think10:'Listen once',health10:'Local restore points',models10:'nvidia/nemotron-3-ultra-550b-a55b',
 start8:'Getting started',month8:'30-day plan',recover8:'Review captions',caps8:'Monthly limits',privacy8:'Privacy on this phone',setD8:'Type the missing',network8:'Live captions',evidence8:'Summary',flag8:'Flag and exclude',partial8:'todayRevision',clip8:'Listen and retell',examiner8:'speakStage',
 hour7:'todayRevision',plan7:'todayRevision',studio7:'Pronunciation',drill7:'pronRecord',advanced7:'Evidence and synthesis',map7:'My skill profile',month7:'Monthly assessment',setC7:'What reservation',resume7:'Edit the context',repair7:'Practise this mistake',
 labs:'Salary negotiation',liveListen:'Live listening',hiddenPassage:'Reveal partner captions',weekPlan:'Weekly review',weekSheet:'Send summary',
 examGap:'Type the missing',examTimed:'remaining',examDialog:'What concern is implied',
 route:'Next seven days',targeted:'Past regrets',targetReview:'Could you do this independently?',
 examRead:'translation',examUsage:'Use of English',examWrite:'Your answer',examWritten:'Self-review',
 examHub:'Mini mocks',examPaper:'What disappointed',examScore:'Listening review',examTalk:'speakMicBtn',
 voiceSetup:'Conversation voice',challenges:'Negotiation',listening:'Listen first',quiz:'Listening check',skillMap:'Speaking and listening',weekly:'speakStage',longPlan:'todayRevision',deepGrammar:'Grammar in conversation',usage:'Live previews',checkReport:'Fluency · audio',
 coachPreview:'phrases · 5',coachReport:'No recurring mistakes',coachPlan:'4 exercises',coachRewrites:'C2 example',coachWords:'call ahead',coachPatterns:'2 reports',coachSounds:'2 targets',
 geminiReport:'Review for Gemini',geminiConsent:'Send to Gemini',feedbackForm:'Copy prompt',feedbackPreview:'Save and use for practice',feedbackSaved:'Study unit 5',feedbackNote:'Saved in Progress',
 shadow:'Shadowing',debate:'Defend a position',check:'B2 challenge',placement:'Starting point',review:'Try a new situation',retell:'Retell it without reading',switch:'Informal to formal',vocab:'Use new phrases',upgrade:'Rephrase',
 noKey:'Add Google API key',soloReport:'Try again',providers:'Test connection',voiceTest:'Test prompt',catalog:'Search models',
 adaptive:'Guided Q&amp;A',ownTopic:'I’ll speak first',summaryTopic:'Summarise in your own words',ownDebate:'Summarise both sides',
 book:'Murphy grammar',lesson5:'Past Simple',ex5:'data-answer',
 models:'Import models',modelReply:'What did you learn today?',
 monthly:'Monthly speaking task',monthReport:'Monthly result',auto:'Back up now',sounds:'soundPractice',word:'Listen to Coach, then repeat.',
 tutor:'Your level journey',recall:'Recall in context',sharing:'speakStage',plain:'Export readable text?',
 home:'Set up live speaking',levels:'Your starting point',live:'Start live speaking',call:'Finish &amp; review',
 liveSmall:'speakStage',callSmall:'Live captions',draft:'Save to Progress',recap:'Skip to review',
 finished:'Your practice plan',consent:'See the exact text',settings:'Data and backup',
 practice:'Live speaking',setup:'30s prep',record:'Listening…',report:'Past tense',progress:'Weekly report',returning:'todayRevision'
};
for(const [name,expected] of Object.entries(cases)){
 const elements={},listeners={};
 const element=()=>({innerHTML:'',style:{},dataset:{},textContent:'',children:[],classList:{add(){},remove(){}}});
 const context={
  document:{getElementById:k=>elements[k]??=element(),body:element(),documentElement:{},addEventListener:(type,fn)=>listeners[type]=fn},
  scrollTo(){},location:{hash:'#'+name},innerWidth:380,console,crypto:require('node:crypto').webcrypto,
  setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}
 };
 context.window=context;
 const ctx=vm.createContext(context);
 for(const file of [path.join(__dirname,'device.js'),...scripts,path.join(__dirname,'screens.js')]){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 }
 if(name==='settings'){
  const version=fs.readFileSync(path.join(__dirname,'../app/build.gradle'),'utf8').match(/versionName\s+['"]([^'"]+)/)[1];
  assert.ok(elements.app.innerHTML.includes('Cadence Live \u00b7 Android \u00b7 '+version));
 }
 const output=elements.app.innerHTML+(elements.liveChatLog?.innerHTML||'')+(elements.layer?.innerHTML||'')+(elements.reader?.innerHTML||'');
 assert.ok(output.includes(expected),name+' missing '+expected);
 assert.doesNotMatch(output,/undefined|NaN|<script|auth_tokens\/|nvapi-|sk-or-/);
 const ids=[...output.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,name+' duplicate HTML IDs');
 if(name==='focus22'){
  const run=code=>vm.runInContext(code,ctx);
  assert.equal(run('preferences({}).feedbackView'),'Balanced');
  assert.equal(run("preferences({feedbackView:'invalid'}).feedbackView"),'Balanced');
  assert.match(output,/saveReview31/);
  assert.match(run("state.prefs.feedbackView='Quick';report()"),/No recurring mistakes/);
  const full=run("state.prefs.feedbackView='Detailed';report()");
  assert.match(full,/id="analysis22" open/);
  assert.doesNotMatch(full,/class="reviewFix" open/);
  run("state.prefs.feedbackView='Balanced';Learning31.action('saveReview31','0')");
  assert.equal(elements.term31.value,'miss a connection');
  const compare=run(`(()=>{
   const prior={item,log:state.log,googleReady,model:state.googleText,command:D.command,view:state.prefs.feedbackView};
   const calls=[];
   try{
    googleReady=true;state.googleText='gemini-demo';state.prefs.feedbackView='Detailed';
    D.command=(a,b)=>{if(a==='liveReview')calls.push(JSON.parse(b))};
    item={...item,mode:'live',level:'B1',turns:[],ai:{...item.ai,usable:true}};
    for(let n=1;n<=6;n++)item.turns.push({who:'output',text:'Where <'+n+'>?'},{who:'input',text:'I go home yesterday.'});
    item.turns.push({who:'output',text:'What next?'});
    if(plan37(item).batches.length!==1)throw Error('short answers must share one call');
    item.turns[1].text='word '.repeat(3190);
    const short=item;
    item={...item,turns:[{who:'input',text:'word '.repeat(7000)}]};
    state.log=[item];askUpgrade37();
    if(calls.length||upgradeJob37.batches.length!==3||!preview37(upgradeJob37).includes('Long transcript'))throw Error('missing approval');
    action22('dismiss');sendUpgrade37();
    if(calls.length)throw Error('sent after dismissal');
    askUpgrade37();sendUpgrade37();
    for(let n=1;n<=3;n++)receiveUpgrade37({upgrades:[{id:'1',corrected:'Part '+n,upgrade:'Improved '+n,why:'Why '+n}]});
    if(calls.length!==3||item.upgrades37[0].corrected!=='Part 1 Part 2 Part 3')throw Error('incomplete split answer');
    calls.length=0;item=short;
    state.log=[item];
    askUpgrade37();
    const preview=calls.length===0&&upgradeJob37.batches.length===2;
    item.turns[0].text='Changed?';sendUpgrade37();
    const stale=calls.length===0;
    askUpgrade37();sendUpgrade37();
    receiveUpgrade37({upgrades:[{id:'999',corrected:'fake',upgrade:'fake',why:'fake'}]});
    const rejected=!item.upgrades37;
    askUpgrade37();sendUpgrade37();
    for(let n=0;n<2;n++){
     const answers=JSON.parse(calls.at(-1).text).answers;
     receiveUpgrade37({upgrades:answers.reverse().map(a=>({id:a.id,question:'Fake question',corrected:'I went home yesterday.',upgrade:'Yesterday I headed home.',why:'Flow '+a.id}))});
    }
    const html=detailedCoach35(item);
    const count=validUpgrades37(item,JSON.parse(JSON.stringify(item.upgrades37))).length;
    item.turns[1].text='Updated';
    return [preview,stale,rejected,calls.length,count,html,validUpgrades37(item).length];
   }finally{
    item=prior.item;state.log=prior.log;googleReady=prior.googleReady;state.googleText=prior.model;
    state.prefs.feedbackView=prior.view;D.command=prior.command;upgradeJob37=null;
   }
  })()`);
  assert.deepEqual(Array.from(compare.slice(0,5)),[true,true,true,3,6]);
  assert.match(compare[5],/Changed\?.*Original.*Corrected · B1.*<mark>went<\/mark>.*Next level · B2.*<mark>headed<\/mark>.*Flow 1.*Where &lt;2&gt;.*Flow 6.*No answer captured/s);
  assert.doesNotMatch(compare[5],/Fake question/);
  assert.equal(compare[6],5);
  const qa=run(`(()=>{
   const r={...item,mode:'live',level:'B1',esl23:{kind:'topic',title:'Travel',category:'Life'},turns:[
    {who:'output',text:'Where did you go?'},{who:'input',text:'I go'},{who:'input',text:'home yesterday.'},
    {who:'output',text:'Why?'},{who:'input',text:'I was tired.'},{who:'output',text:'What next?'}]};
   const answerReviews=[{id:'2',quote:'I was tired.',corrected:'I was tired.',upgrade:'I was exhausted.',coach:'Good use of past tense.'},
    {id:'1',quote:'I go home yesterday.',corrected:'I went home yesterday.',upgrade:'Yesterday I headed home.',coach:'Use went.'},
    {id:'3',quote:'invented',corrected:'fake'}];
   r.ai=normaliseReview(r,{...item.ai,usable:true,answerReviews});
   r.ai=normaliseReview(r,JSON.parse(JSON.stringify(r.ai)));
   return [reviewText(r),detailedCoach35(r),validatedAnswers35(r,[{...answerReviews[0],id:'1'}]).length,
    detailedCoach35({...r,level:'C2'}),detailedCoach35({...r,ai:{...r.ai,answerReviews:[]}})];
  })()`);
  assert.match(qa[0],/Answer ID: 2/);
  assert.match(qa[1],/I go\s+home yesterday.*Corrected · B1.*I went home yesterday.*Next level · B2.*Yesterday I headed home.*Use went.*Why\?.*I was exhausted.*What next.*No answer captured/s);
  assert.doesNotMatch(qa[1],/fake/);
  assert.equal(qa[2],0);
  assert.doesNotMatch(qa[3],/Next level ·/);
  assert.match(qa[4],/Not all versions/);
 }
 if(name==='voiceTest')assert.match(output,/class="testPanel" open/);
 if(name==='models')assert.doesNotMatch(output,/Search models/);
 if(name==='providers'){
  assert.match(output,/id="googleSettings"/);
  assert.match(output,/id="opencodeSettings"/);
  assert.doesNotMatch(output,/id="nvidiaSettings"/);
 }
 if(name==='home'){
  assert.match(output,/id="moreToday"><summary>/);
  assert.match(output,/id="daily"/);
  assert.match(output,/Recommended settings/);
  assert.match(output,/Paste Google API key/);
  assert.match(output,/Test connection/);
  assert.match(output,/Start the 3-minute level check/);
  assert.ok(output.indexOf('Start assessment')<output.indexOf('More from today'));
  assert.match(vm.runInContext("issue22('Connection lost <b>test</b>')",ctx),/Details.*&lt;b&gt;/);
 }
 if(name==='practice'){
  assert.doesNotMatch(output,/Quick response/);
  assert.match(output,/id="findInput"/);
  assert.equal(output.includes('Recent activities'),vm.runInContext('state.log.length>0',ctx));
  assert.match(vm.runInContext("(()=>{const log=state.log;try{state.log=[{mode:'topic'}];return practiceHomeBody()}finally{state.log=log}})()",ctx),/Recent activities/);
  for(const cat of ['Speaking','Pronunciation','Grammar','Vocabulary'])assert.ok(output.includes(cat),cat);
  assert.ok(!output.includes('Assessments &amp; custom practice')&&!output.includes('Speaking studio')&&!output.includes('Speaking journal'));
  assert.ok(!output.includes('Video and audio')&&!output.includes('Packs · '));
  const allItems=vm.runInContext('practiceCategories.flatMap(([id])=>categoryItems(id).map(x=>x.a+":"+x.v))',ctx);
  assert.equal(new Set(allItems).size,allItems.length,'every activity appears once across categories');
  assert.ok(allItems.includes('mode:conversation')&&allItems.includes('lab21:')&&allItems.includes('shadow39:')&&allItems.includes('coach21:')&&allItems.includes('twisterHub21:')&&allItems.includes('bank22:')&&allItems.includes('exams:')&&allItems.includes('file10:')&&allItems.includes('journal20:'));
  assert.ok(!allItems.includes('video21:')&&!allItems.includes('roleLab:listen')&&!allItems.includes('clip8:')&&!allItems.includes('mode:retell'));
 }
 if(name==='progress'){
  assert.match(output,/data-a="progressSeg"/);
  const sample=vm.runInContext(`(()=>{
   const now=new Date(2026,7,12,12).getTime(),log=state.log,since=state.journal.since;
   try{
    state.journal.since=0;
    state.log=[0,1,2].map(i=>({id:'day'+i,mode:'live',time:now-i*86400000,note:{observation:'sound'+i},
     ai:{usable:true,corrections:[{kind:'grammar',tag:'Past tense',said:'go'+i,better:'went'+i}],phrases:['word'+i,'two words'+i]}}));
    const allDatesViews=progressMistakeTabs.map(([key])=>{progressMistakeTab=key;mistakeDay36=null;return yesterdayMistakes36(now)});
    mistakeDay36=C.dayNo(now)-1;
    const views=progressMistakeTabs.map(([key])=>{progressMistakeTab=key;return yesterdayMistakes36(now)});
    mistakeDay36=C.dayNo(now)-2;
    progressMistakeTab='phrases';
    const past=yesterdayMistakes36(now);
    act('dayWordDetail36','1:day2');const detail=$('layer').innerHTML;
    act('dayWordLive36','1:day2');const liveTarget=liveTask.mistake28;
    act('quizDayWord36','1:day2');
    const single=dayRound36.questions[0];
    act('answerDay36',String(single.options.indexOf(single.answer)));const result=$('layer').innerHTML;
    act('practiceDay36');
    return [...views,grammarMistakeRows36(state.log).join(''),historicalFix36('history:0:day2').better,
     past,detail,result,dayRound36.questions.map(q=>q.category+'='+q.answer).join('/'),liveTarget,liveTask.noHistory,call,allDatesViews];
   }finally{state.log=log;state.journal.since=since;progressMistakeTab='grammar';mistakeDay36=null;dayRound36=null}
  })()`,ctx);
  ['went','word','two words','sound'].forEach((label,i)=>{
   assert.ok(sample[i].includes(label+'1'));
   assert.ok(!sample[i].includes(label+'0')&&!sample[i].includes(label+'2'));
   assert.ok(sample[13][i].includes(label+'0')&&sample[13][i].includes(label+'1')&&sample[13][i].includes(label+'2'));
  });
  assert.match(sample[4],/went0.*went1.*went2/);assert.equal(sample[5],'went2');
  assert.match(sample[6],/Practice now/);
  assert.match(sample[6],/data-a="dayWordDetail36" data-v="1:day2"/);
  assert.doesNotMatch(sample[6],/two words1|data-a="history"/);
  assert.match(sample[7],/Phrase.*two words2.*Listen.*Multiple choice/);
  assert.match(sample[7],/data-a="dayWordLive36" data-v="1:day2"/);
  assert.match(sample[8],/1 of 1 correct/);
  assert.doesNotMatch(sample[7]+sample[8],/wordLive33/);
  assert.equal(sample[9],'Grammar=went2/Vocabulary=word2/Phrases=two words2');
  assert.equal(sample[10].practiceType,'word');assert.equal(sample[10].better,'two words2');
  assert.equal(sample[10].tag,'Recall in context');assert.equal(sample[10].recall,true);
  assert.equal(sample[11],true);assert.equal(sample[12],null);
 }
 if(name==='progress'){
  const run=code=>vm.runInContext(code,ctx);
  run(`progressTab='history';historyFilter='all';filter=0;
   state.log=Array.from({length:8},(_,i)=>({...state.log[0],id:'take'+i,mode:'topic',time:new Date(2026,7,i<6?12:11,12).getTime()}));
   state.journal.reviews=[{key:'take0:grade'},{key:'take7:grade'}]`);
  assert.equal((run('progress()').match(/data-history-id=/g)||[]).length,6);
  assert.match(run('progress()'),/Show more/);
  run("act('moreHistory')");
  assert.equal((run('progress()').match(/data-history-id=/g)||[]).length,8);
  run("selectedHistoryIds.add('take0');selectedHistoryIds.add('take1');act('histDelete');act('dismiss');act('histDeleteNow')");
  assert.equal(run('state.log.length'),8);
  run("act('histDelete');const originalSave=persist;persist=()=>false;act('histDeleteNow')");
  assert.equal(run('state.log.length'),8);
  assert.equal(run('state.journal.reviews.length'),2);
  run("persist=()=>true;act('histDeleteNow');persist=originalSave");
  assert.equal(run('state.log.length'),6);
  assert.equal(run('state.journal.reviews[0].key'),'take7:grade');
 }
 if(name==='returning'){
  assert.match(output,/todayRevision/);
  assert.doesNotMatch(output,/moreSteps|moreToday|pipToday|resume7|studioStrip/);
  const foundOc=vm.runInContext("findMarkup('OpenCode')",ctx);
  assert.match(foundOc,/OpenCode API key/);
  const found=vm.runInContext("findMarkup('OpenRouter')",ctx);
  assert.match(found,/Nothing matched “OpenRouter”/);
  vm.runInContext("act('runFind','settingsCat|advanced-reports|1')",ctx);
  assert.equal(vm.runInContext('page',ctx),'settings');
  assert.equal(vm.runInContext('state.prefs.advanced',ctx),true);
  assert.match(elements.app.innerHTML,/Text reports and fallbacks/);
 }
 if(name==='settings'){
  assert.equal(vm.runInContext('state.prefs.advanced',ctx),false);
  assert.match(output,/aria-checked="false"[^>]*data-a="toggleAdvanced"/);
  assert.doesNotMatch(output,/AI usage limits/);
  vm.runInContext("act('settingsCat','connections')",ctx);
  assert.match(elements.app.innerHTML,/Add OpenCode key|Replace OpenCode key/);
  vm.runInContext("act('settingsHome');act('toggleAdvanced')",ctx);
  assert.equal(vm.runInContext('state.prefs.advanced',ctx),true);
  assert.match(elements.app.innerHTML,/AI usage limits/);
 }
 if(name==='sharing')assert.match(output,/Tutor memory is included/);
 if(name==='pipWords'){
  const run=s=>vm.runInContext(s,ctx);
  assert.equal(run('Studio.words(item)[1].status'),'clear');
  assert.equal(run('Studio.words(item)[0].status'),'uncertain');
  assert.equal(run('Studio.words({...item,textReview20:true}).length'),0);
  assert.equal(run('Studio.words({...item,flagged:true}).length'),0);
  assert.equal(run('Studio.words({...item,text:"I saw a new umbrella."})[1].status'),'uncertain');
  assert.equal(run('Studio.words({...item,seconds:.3})[1].to'),undefined);
  assert.equal(run('Studio.words({...item,ai:C.normalise(item.ai)})[1].to'),980);
  assert.equal(run('summaryOf(item).ai.word_notes'),undefined);
  assert.equal(run('Studio.words(validateBackup(JSON.stringify(state)).log[0])[1].heard'),'Long vowel was distinct.');
  assert.equal(run('Studio.words({...item,ai:{...item.ai,word_notes:undefined}}).length'),0);
  assert.equal(run("Studio.words({...item,ai:C.normalise({...item.ai,word_notes:[{index:'2',word:'need',status:'clear',heard:'unclear'}]})})[1].status"),'uncertain');
  run("act('studioWord','1');act('studioClip','1')");
  assert.equal(run("calls.filter(c=>c[0]==='play').at(-1)[1].from21"),540);
  run("item.ai.word_notes.push(item.ai.word_notes[0])");
  assert.equal(run('Studio.words(item)[1].status'),'uncertain');
  run("act('studioRetry')");
  assert.equal(run('lesson.text'),'I need a new umbrella.');
  run("snap();act('studioWord','1');act('studioIsolate','1')");
  assert.equal(run('lesson.text'),'need. need. need.');
 }
 if(name==='pipIntro'){
  const run=s=>vm.runInContext(s,ctx);
  run("act('studioGame','intro');act('studioPlay');act('studioPick','0')");
  assert.match(elements.layer.innerHTML,/Choose my level/);
  assert.equal(run("calls.some(c=>['start','liveReview','analyse'].includes(c[0]))"),false);
  run("act('studioNext')");
  assert.match(elements.layer.innerHTML,/A1/);
 }
 if(name==='pipGame'){
  vm.runInContext("act('studioPick','0');act('studioNext')",ctx);
  assert.match(elements.layer.innerHTML,/Round 2 of 5/);
  vm.runInContext("act('studioOpen');act('studioLesson','change');act('studioReveal')",ctx);
  assert.match(elements.layer.innerHTML,/Was the train late/);
  vm.runInContext("act('studioRecord');recordFixture()",ctx);
  assert.match(elements.app.innerHTML,/Compare your take/);
 }
 if(name==='pipChart'){
  assert.match(output,/First voice/);
  assert.match(output,/class="studioRadar"/);
  const textOnly=vm.runInContext("Progress31.view([{...state.log[0],textReview20:true}])",ctx);
  assert.doesNotMatch(textOnly,/<g class="recent"><polygon/);
 }
 if(name==='live'){
  listeners.change({target:{id:'liveGoal',value:'Work'}});
  listeners.change({target:{id:'liveLevel',value:'C1'}});
  listeners.click({target:{closest:()=>({dataset:{a:'coachMode',v:'end'}})}});
  vm.runInContext("act('liveGear')",ctx);
  assert.ok(elements.layer.innerHTML.includes('C1</option>'));
  assert.match(elements.layer.innerHTML,/Stay in the role-play/);
  assert.equal(vm.runInContext('JSON.parse(saved).goal',ctx),'Work');
  assert.equal(vm.runInContext('JSON.parse(saved).level',ctx),'C1');
  assert.equal(vm.runInContext('JSON.parse(saved).coaching',ctx),'end');
 }
}
console.log('PASS: '+Object.keys(cases).length+' screen fixtures, script ordering, labels, unique IDs and practice settings');
