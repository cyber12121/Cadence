'use strict';
// Render the same fixtures used by render.py in isolated WebView test contexts.
// This checks the generated HTML and actions, not pixel dimensions.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>path.join(assets,m[1]));
if(!scripts.some(s=>s.endsWith('murphy.js'))){const gi=scripts.findIndex(s=>s.endsWith('grammar.js'));scripts.splice(gi>=0?gi:0,0,path.join(assets,'murphy.js'));}
const cases={
 focus22:'Your next step',words22:'as a result',empty22:'Ask for vocabulary',details22:'Detailed feedback',vocabBank22:'Find a word or phrase',retry22:'Find vocabulary',
 captionPicker:'Test with sample',savedPicker:'Test with sample',captionSetup:'gemini-demo-live',captionConsent:'Change caption model',savedConsent:'Change transcription model',
 lab21:'Sound pairs',choose21:'Record one word',sound21:'Sound check',video21:'Video immersion',shadow21:'Video shadowing',bundle21:'Include 1 recording',caption20:'Live captions',journal20:'Speaking journal',daily20:'Daily report',consent20:'Review your day',take20:'Transcript',packs10:'Start practice test',quiz10:'Practice test',score10:'Test review',brain10:'Learning strategy',recall10:'Delayed review',bench10:'C2 · 1 / 4',report10:'Median reply delay',story10:'Your first episode',think10:'Listen once',health10:'Local restore points',models10:'nvidia/nemotron-3-ultra-550b-a55b',
 start8:'Getting started',month8:'30-day plan',recover8:'Review captions',caps8:'Monthly limits',privacy8:'Privacy on this phone',setD8:'Type the missing',network8:'Live captions',evidence8:'What the coach heard',flag8:'Flag and exclude',partial8:'Partial',clip8:'Play selected clip',examiner8:'Examiner feedback',
 hour7:'Your 60-minute lesson',plan7:'Your 45-minute lesson',studio7:'Contrastive stress',drill7:'Listen, repeat',advanced7:'Evidence and synthesis',map7:'My skill profile',month7:'Monthly assessment',setC7:'What reservation',resume7:'Edit the context',repair7:'Mistake notebook',
 labs:'Salary negotiation',liveListen:'Live listening',hiddenPassage:'Reveal partner captions',weekPlan:'Weekly review',weekSheet:'Send summary',
 examGap:'Type the missing',examTimed:'remaining',examDialog:'What concern is implied',
 route:'Next seven days',targeted:'Past regrets',targetReview:'Could you do this independently?',
 examRead:'translation',examUsage:'Use of English',examWrite:'Your answer',examWritten:'Self-review',
 examHub:'Mini mocks',examPaper:'What disappointed',examScore:'Listening review',examTalk:'Start speaking mock',
 voiceSetup:'Conversation voice',challenges:'Negotiation',listening:'Listen first',quiz:'Listening check',skillMap:'Speaking and listening',weekly:'Live check',longPlan:'Your 30-minute lesson',deepGrammar:'Open exercises',usage:'Live previews',checkReport:'Fluency · audio',
 coachPreview:'Phrases · 5',coachReport:'More corrections · 2',coachPlan:'4 exercises',coachRewrites:'C2 example',coachWords:'call ahead',coachPatterns:'2 reports',coachSounds:'2 targets',
 geminiReport:'Review for Gemini',geminiConsent:'Send to Gemini',feedbackForm:'Copy prompt',feedbackPreview:'Save and use for practice',feedbackSaved:'Study unit 5',feedbackNote:'Saved in Progress',
 shadow:'Shadowing',debate:'Debate',check:'Level check',placement:'Find my level',review:'Repair a mistake',retell:'Show story',switch:'Switch audiences',vocab:'Active vocabulary',upgrade:'Sentence upgrade',
 noKey:'Add Google API key',soloReport:'Try again',providers:'Test connection',voiceTest:'Test prompt',catalog:'Search models',
 adaptive:'Guided Q&amp;A',ownTopic:'I’ll speak first',summaryTopic:'Summarise in your own words',ownDebate:'Summarise both sides',
 book:'Murphy grammar',lesson5:'Past Simple',ex5:'data-answer',
 models:'Import models',modelReply:'What did you learn today?',
 monthly:'Monthly speaking task',monthReport:'Monthly result',auto:'Back up now',sounds:'Check in Gemini Live',word:'Pronunciation check',
 tutor:'Your level journey',recall:'Recall in context',sharing:'Preview learning summary',plain:'Export readable text?',
 home:'Set up live speaking',levels:'Your starting point',live:'Start live call',call:'Finish &amp; review',
 liveSmall:'Natural',callSmall:'Live captions',draft:'Save to Progress',recap:'Skip to review',
 finished:'Your practice plan',consent:'See the exact text',settings:'Data and backup',
 practice:'Live speaking',setup:'Start preparation',record:'Time remaining',report:'Past tense',progress:'Mistakes and words',returning:'More from today'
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
 if(name==='settings')assert.match(elements.app.innerHTML,/Cadence Live · Android · 30\.0/);
 const output=elements.app.innerHTML+(elements.layer?.innerHTML||'')+(elements.reader?.innerHTML||'');
 assert.ok(output.includes(expected),name+' missing '+expected);
 assert.doesNotMatch(output,/undefined|NaN|<script|auth_tokens\/|nvapi-|sk-or-/);
 const ids=[...output.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,name+' duplicate HTML IDs');
 if(name==='voiceTest')assert.match(output,/class="testPanel" open/);
 if(name==='models')assert.doesNotMatch(output,/Search models/);
 if(name==='providers'){
  assert.match(output,/id="googleSettings"/);
  assert.match(output,/id="nvidiaSettings"/);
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
  assert.match(output,/Recent/);
  for(const cat of ['Speak','Listen and sounds','Grammar and words','Exams and custom'])assert.ok(output.includes(cat),cat);
  assert.ok(!output.includes('Video and audio')&&!output.includes('Packs · '));
  const allItems=vm.runInContext('practiceCategories.flatMap(([id])=>categoryItems(id).map(x=>x.a+":"+x.v))',ctx);
  assert.equal(new Set(allItems).size,allItems.length,'every activity appears once across categories');
  assert.ok(allItems.includes('mode:conversation')&&allItems.includes('lab21:')&&allItems.includes('bank22:')&&allItems.includes('exams:')&&allItems.includes('video21:')&&allItems.includes('file10:')&&allItems.includes('roleLab:listen')&&allItems.includes('journal20:'));
 }
 if(name==='progress')assert.match(output,/data-a="progressSeg"/);
 if(name==='returning'){
  assert.match(output,/data-a="allSessions"/);
  const foundNv=vm.runInContext("findMarkup('NVIDIA')",ctx);
  assert.match(foundNv,/NVIDIA API key/);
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
  assert.match(elements.app.innerHTML,/Add NVIDIA key|Replace NVIDIA key/);
  vm.runInContext("act('settingsHome');act('toggleAdvanced')",ctx);
  assert.equal(vm.runInContext('state.prefs.advanced',ctx),true);
  assert.match(elements.app.innerHTML,/AI usage limits/);
 }
 if(name==='sharing')assert.match(output,/Tutor memory is included/);
 if(name==='live'){
  listeners.change({target:{id:'liveGoal',value:'Work'}});
  listeners.change({target:{id:'liveLevel',value:'C1'}});
  listeners.click({target:{closest:()=>({dataset:{a:'coachMode',v:'end'}})}});
  assert.ok(elements.app.innerHTML.includes('C1</option>'));
  assert.match(elements.app.innerHTML,/Stay in the role-play/);
  assert.equal(vm.runInContext('JSON.parse(saved).goal',ctx),'Work');
  assert.equal(vm.runInContext('JSON.parse(saved).level',ctx),'C1');
  assert.equal(vm.runInContext('JSON.parse(saved).coaching',ctx),'end');
 }
}
console.log('PASS: '+Object.keys(cases).length+' screen fixtures, script ordering, labels, unique IDs and practice settings');
