'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const elements={};
const node=(id='')=>({
 id,innerHTML:'',style:{setProperty(){},removeProperty(){}},dataset:{},textContent:'',value:'',open:false,hidden:false,children:[],
 classList:{_s:new Set(),add(...a){a.forEach(x=>this._s.add(x))},remove(...a){a.forEach(x=>this._s.delete(x))},contains(x){return this._s.has(x)},toggle(x,f){const on=f===undefined?!this._s.has(x):!!f;on?this._s.add(x):this._s.delete(x);return on}},
 setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},focus(){},scrollIntoView(){},querySelector(){return null},querySelectorAll(){return []},closest(){return null}
});
let fakeNow=Date.UTC(2026,11,22,10,0,0); // 2026-12-22T10:00:00Z
function makeCtx(){
 const RealDate=Date;
 class FakeDate extends RealDate{
  constructor(...args){if(!args.length)super(fakeNow);else super(...args);}
  static now(){return fakeNow;}
 }
 const ctx=vm.createContext({
  Date:FakeDate,
  document:{getElementById:k=>elements[k]??=node(k),body:node('body'),documentElement:node('html'),addEventListener(){},querySelector(){return null},querySelectorAll(){return []}},
  scrollTo(){},location:{hash:''},innerWidth:390,console,crypto:require('node:crypto').webcrypto,
  setTimeout(){return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},
  navigator:{clipboard:{writeText:async()=>{}}}
 });
 ctx.window=ctx;
 const load=file=>vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 load(path.join(__dirname,'device.js'));
 scripts.forEach(file=>load(path.join(assets,file)));
 return ctx;
}
const ctx=makeCtx();
const run=code=>vm.runInContext(code,ctx);
const runBlock=code=>vm.runInContext(`(()=>{${code}})()`,ctx);

const results=[];
function test(name,fn){
 try{fn();results.push({name,ok:true});console.log('PASS:',name);}
 catch(err){results.push({name,ok:false,err:err.message});console.log('FAIL:',name,'->',err.message);}
}

// Helper inside VM
run(`
 const DAY=86400000;
 const mkId=n=>n.toString(16).padStart(32,'0');
 const mkReport=(id,time,ai,extra={})=>({
  id:mkId(id),time,mode:'topic',seconds:60,voice:40,pauses:1,level:'B1',goal:'Work',
  prompt:'Tell me about your weekend.',caption:'Yesterday I go to the park and I go to the shop.',
  ai:{usable:true,confidence:'high',strength:'Clear structure.',focus:'Focus on past tense.',
   drill:'Tell a short story about yesterday.',corrections:[],phrases:[],examples:[],phraseDetails:[],...ai},
  ...extra
 });
 const mkReview=(id,time,repair,prompt,grade='good',extra={})=>({
  id:mkId(id),time,mode:'review',seconds:30,voice:15,pauses:0,level:'B1',goal:'Work',
  repair,prompt,grade,usedHint:false,edited:false,incomplete:false,parent:'',...extra
 });
 state.setup=true;state.level='B1';state.goal='Work';state.journal.since=0;
`);

// =========================================================================
// P0 #1: MASTERY
// =========================================================================
test('P0-1a: 3 independent review days with IDENTICAL prompt must NOT be mastered',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(101,t-1*DAY,'past tense','Describe yesterday','good'),
   mkReview(102,t-2*DAY,'past tense','Describe yesterday','good'),
   mkReview(103,t-3*DAY,'past tense','Describe yesterday','good'),
   mkReport(100,t-5*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 const e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,3);
 assert.equal(e.contexts,1);
 assert.equal(e.strictMastered,false,'strictMastered should be false for 1 context');
 assert.equal(e.mastered,false,'mastered must match strictMastered (false for 1 context)');
 assert.notEqual(e.stage,'mastered');
 // Consumer agreement: masteryCard, mistakeRow32, nextSpeaking32, curriculum, memory
 assert.doesNotMatch(run('masteryCard()'),/1 of 1 mastered/);
 assert.doesNotMatch(run('mistakeRow32(C.errors(learningState())[0],0)'),/Mastered/);
 assert.match(run('Learning31.today(profile())'),/past tense/i,'Learning31.today must still suggest unmastered target');
 assert.equal(run('profile().mastered.includes("past tense")'),false,'profile().mastered must exclude 1-context target');
});

test('P0-1b: Fresh situation recommendation appears when context is repeatedly identical',()=>{
 run('mistakeCard32(0)');
 const sheetHtml=run("$('layer').innerHTML");
 assert.match(sheetHtml,/new situation|fresh situation|different situation/i);
});

test('P0-1c: 3 independent review days across >=2 DISTINCT prompts IS mastered',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(201,t-1*DAY,'past tense','Talk about a trip','good'),
   mkReview(202,t-2*DAY,'past tense','Describe yesterday','good'),
   mkReview(203,t-3*DAY,'past tense','Describe yesterday','good'),
   mkReport(200,t-5*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 const e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,3);
 assert.equal(e.contexts,2);
 assert.equal(e.strictMastered,true);
 assert.equal(e.mastered,true);
 assert.equal(e.stage,'mastered');
 assert.match(run('masteryCard()'),/1 of 1 mastered/);
 assert.match(run('mistakeRow32(C.errors(learningState())[0],0)'),/Mastered/);
 assert.equal(run('profile().mastered.includes("past tense")'),true);
});

test('P0-1d: Same date counted twice only gives 1 win',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(301,t-1*DAY,'past tense','Prompt A','good'),
   mkReview(302,t-1*DAY-3600000,'past tense','Prompt B','good'),
   mkReview(303,t-2*DAY,'past tense','Prompt C','good'),
   mkReport(300,t-5*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 const e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,2);
 assert.equal(e.mastered,false);
 assert.equal(e.strictMastered,false);
});

test('P0-1e: Hints, edited, incomplete, immediate retry (parent), and <5s do NOT count as independent wins',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(401,t-1*DAY,'past tense','A','good',{usedHint:true}),
   mkReview(402,t-2*DAY,'past tense','B','good',{edited:true}),
   mkReview(403,t-3*DAY,'past tense','C','good',{incomplete:true}),
   mkReview(404,t-4*DAY,'past tense','D','good',{parent:mkId(400)}),
   mkReview(405,t-5*DAY,'past tense','E','good',{voice:4}),
   mkReport(400,t-7*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 const e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,0);
 assert.equal(e.mastered,false);
 assert.equal(e.strictMastered,false);
});

test('P0-1f: Later qualifying failure or genuine new correction reopens mastered target',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(504,t-1000,'past tense','Prompt Z','again'),
   mkReview(501,t-1*DAY,'past tense','Prompt A','good'),
   mkReview(502,t-2*DAY,'past tense','Prompt B','good'),
   mkReview(503,t-3*DAY,'past tense','Prompt C','good'),
   mkReport(500,t-5*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 let e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,0);
 assert.equal(e.mastered,false);
 assert.equal(e.strictMastered,false);

 run(`
  var t=Date.now();
  state.log=[
   mkReport(510,t-1000,{corrections:[{tag:'past tense',said:'I eat',better:'I ate',why:'Use past simple.'}]}),
   mkReview(501,t-1*DAY,'past tense','Prompt A','good'),
   mkReview(502,t-2*DAY,'past tense','Prompt B','good'),
   mkReview(503,t-3*DAY,'past tense','Prompt C','good'),
   mkReport(500,t-5*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}]})
  ];
 `);
 e=run('C.errors(learningState())[0]');
 assert.equal(e.wins,0);
 assert.equal(e.mastered,false);
 assert.equal(e.strictMastered,false);
});

test('P0-1g: Optional wording excluded and legacy records without prompt not mastered',()=>{
 run(`
  var t=Date.now();
  state.log=[
   mkReview(601,t-1*DAY,'past tense','','good'),
   mkReview(602,t-2*DAY,'past tense','','good'),
   mkReview(603,t-3*DAY,'past tense','','good'),
   mkReport(600,t-5*DAY,{corrections:[
    {tag:'optional wording',said:'big',better:'large',why:'Optional alternative.'},
    {tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'}
   ]})
  ];
 `);
 const errs=run('C.errors(learningState())');
 assert.equal(errs.length,1);
 assert.equal(errs[0].contexts,0);
 assert.equal(errs[0].mastered,false);
 assert.equal(errs[0].strictMastered,false);
});

// =========================================================================
// P0 #2: RECOMMENDATION
// =========================================================================
test('P0-2a: Past-tense focus with phrases and NO matching correction must NOT open vocabulary quiz',()=>{
 run(`
  var t=Date.now();
  state.prefs.feedbackView='Balanced';
  var r=mkReport(700,t,{
   focus:'Focus on past tense when describing finished events.',
   corrections:[],
   phrases:['call ahead'],
   examples:['Always call ahead before visiting.'],
   phraseDetails:[{meaning:'phone before arriving'}]
  });
  state.log=[r];
  page='report';item=r;reportView32={id:r.id,key:'overview'};
 `);
 const html=run('reportSections32(item,null,"")');
 const overview=html.split('id="review32-overview"')[1].split('</section>')[0];
 assert.doesNotMatch(overview,/data-a="wordQuiz33"/,'Past-tense focus must NOT offer vocabulary quiz button');
 assert.match(overview,/data-a="drill"/,'Should offer neutral retry action (drill)');
});

test('P0-2b: Vocabulary focus with phrases and no corrections opens wordQuiz33',()=>{
 run(`
  var t=Date.now();
  state.prefs.feedbackView='Balanced';
  var r=mkReport(701,t,{
   focus:'Expand your vocabulary using expressions like call ahead.',
   corrections:[],
   phrases:['call ahead'],
   examples:['Always call ahead before visiting.'],
   phraseDetails:[{meaning:'phone before arriving'}]
  });
  state.log=[r];
  page='report';item=r;reportView32={id:r.id,key:'overview'};
 `);
 const html=run('reportSections32(item,null,"")');
 const overview=html.split('id="review32-overview"')[1].split('</section>')[0];
 assert.match(overview,/data-a="wordQuiz33"[^>]*data-v="report:0"/);
});

test('P0-2c: Focus matching correction at index 1 selects report:1 (preserving original index)',()=>{
 run(`
  var t=Date.now();
  state.prefs.feedbackView='Balanced';
  var r=mkReport(702,t,{
   focus:'Work on articles with countable nouns.',
   caption:'I saw cat. Yesterday I go home. I bought apple. Yesterday I go out.',
   corrections:[
    {tag:'past tense',said:'I go',better:'I went',why:'Use past simple.'},
    {tag:'articles',said:'I saw cat',better:'I saw a cat',why:'Add an article before a singular countable noun.'}
   ],
   phrases:['grab a bite']
  });
  state.log=[r];
  page='report';item=r;reportView32={id:r.id,key:'overview'};
 `);
 const html=run('reportSections32(item,null,"")');
 const overview=html.split('id="review32-overview"')[1].split('</section>')[0];
 assert.match(overview,/data-a="choice32"[^>]*data-v="report:1"/,'Primary action should target matching correction report:1');
});

test('P0-2d: Optional-only corrections with grammar focus do NOT open vocabulary quiz or optional fix',()=>{
 run(`
  var t=Date.now();
  state.prefs.feedbackView='Balanced';
  var r=mkReport(703,t,{
   focus:'Focus on past tense verbs.',
   corrections:[{tag:'optional wording',said:'very good',better:'great',why:'Optional more natural phrasing.'}],
   phrases:['spot on']
  });
  state.log=[r];
  page='report';item=r;reportView32={id:r.id,key:'overview'};
 `);
 const html=run('reportSections32(item,null,"")');
 const overview=html.split('id="review32-overview"')[1].split('</section>')[0];
 assert.doesNotMatch(overview,/data-a="wordQuiz33"/);
 assert.doesNotMatch(overview,/data-a="choice32"/);
 assert.match(overview,/data-a="drill"/);
});

// =========================================================================
// P0 #3: PROGRESS
// =========================================================================
test('P0-3a: Live call duration is separated from estimated recorded speech (never summed as one)',()=>{
 run(`
  var t=Date.now();
  progressTab='overview';filter=7;
  state.log=[
   {id:mkId(801),time:t-3600000,mode:'live',seconds:300,voice:0,pauses:0,level:'B1',goal:'Work'},
   {id:mkId(802),time:t-7200000,mode:'topic',seconds:90,voice:60,pauses:1,level:'B1',goal:'Work'}
  ];
 `);
 const html=run('progress()');
 assert.match(html,/5\s*min|5m/i,'Live call time 300s should appear');
 assert.match(html,/1\s*min|1m/i,'Estimated recorded speech 60s should appear');
 assert.doesNotMatch(html,/<b>6m<\/b>|<b>6 min<\/b>/,'Must NOT sum Live 300s + recorded 60s into 6m');
 assert.match(html,/Live call/i);
 assert.match(html,/Recorded speech|Estimated speech/i);
});

test('P0-3b: Missing / NaN / negative durations never produce NaN',()=>{
 run(`
  var t=Date.now();
  progressTab='overview';filter=0;
  state.log=[
   {id:mkId(811),time:t-3600000,mode:'topic',seconds:60,level:'B1',goal:'Work'},
   {id:mkId(812),time:t-7200000,mode:'live',seconds:-20,level:'B1',goal:'Work'},
   {id:mkId(813),time:t-10800000,mode:'topic',seconds:40,voice:NaN,level:'B1',goal:'Work'},
   {id:mkId(814),time:t-14400000,mode:'live',seconds:Infinity,level:'B1',goal:'Work'}
  ];
 `);
 const html=run('progress()');
 const bad=html.match(/.{0,60}(?:NaN|Infinity).{0,60}/gi);
 assert.equal(bad,null,'Progress must never display NaN or Infinity: '+JSON.stringify(bad));
});

test('P0-3c: Progress31 weekly/monthly report separates Live call minutes from recorded speech minutes',()=>{
 run(`
  var t=Date.now();
  state.log=[
   {id:mkId(821),time:t-3600000,mode:'live',seconds:300,voice:0,pauses:0,level:'B1',goal:'Work'},
   {id:mkId(822),time:t-7200000,mode:'topic',seconds:90,voice:60,pauses:1,level:'B1',goal:'Work'},
   {id:mkId(823),time:t-3600000,mode:'topic',seconds:90,voice:60,flagged:true,level:'B1',goal:'Work'},
   {id:mkId(824),time:t+86400000*2,mode:'topic',seconds:90,voice:60,level:'B1',goal:'Work'}
  ];
 `);
 const p31=run('Progress31.view(state.log,profile())');
 assert.match(p31,/Live call/i);
 assert.match(p31,/Recorded speech|Estimated speech/i);
 assert.doesNotMatch(p31,/Practice minutes<\/th><td>6<\/td>/);
});

test('Speaking paths: all stages open an offline, unassisted recording setup',()=>{
 run("go('practice'); act('path40','')");
 assert.match(run("$('layer').innerHTML"),/Job interview/);
 for(const path of run('SpeakingTransfer.listAdvancedPaths()')){
  for(const [n,stage] of path.stages.entries()){
   const key=JSON.stringify(path.id+'/'+n);
   run("act('path40',"+key+")");
   assert.match(run("$('layer').innerHTML"),/What to aim for/);
   run("act('pathRecord40',"+key+")");
   assert.equal(run('lesson.prompt'),stage.prompt);
   assert.equal(run('lesson.question'),stage.followUps[0]);
   assert.equal(run('lesson.seconds'),stage.seconds);
   assert.match(run('setup()'),/data-a="start"/);
   assert.doesNotMatch(run('setup()'),/data-a="lessonLive33"/);
   run("go('practice')");
  }
 }
});

test('Grammar and vocabulary: model answer is withheld from independent recording',()=>{
 run(`
  state.log=[mkReport(910,Date.now()-DAY,{corrections:[{said:'I go',better:'I went',tag:'Past tense',why:'A finished event.'}],
    phrases:['set aside'],examples:['I set aside an hour each day.']})];
  go('practice');
 `);
 for(const [kind,answer] of [['grammar','I went'],['vocabulary','set aside']]){
  run("act('transfer40','"+kind+"')");
  const sheet=run("$('layer').innerHTML");
  assert.ok(sheet.includes(answer),sheet);
  assert.ok(sheet.indexOf('transferAnswer40')<sheet.indexOf(answer));
  run("act('transfer40','recall')");
  assert.match(run("$('layer').innerHTML"),/Try on my own/);
  run("act('transfer40','record')");
  assert.equal(run('page'),'setup');
  assert.equal(run('lesson.hint.length'),0);
  assert.equal(run('lesson.text'),'');
  assert.equal(run('lesson.mode'),'drill');
  assert.equal(run('lesson.slot'),-1);
  assert.ok(!run('setup()').includes(answer));
  const first=run('lesson.prompt');
  run("state.log.unshift({...lesson, id:mkId(state.log.length+950), time:Date.now(),voice:25});go('practice')");
  run("act('transfer40','"+kind+"');act('transfer40','recall');act('transfer40','record')");
  assert.notEqual(run('lesson.prompt'),first);
  run("go('practice')");
 }
});

test('Personalised exercise respects dismissals, learner memory reset and report identity',()=>{
 run(`
  state.log=[mkReport(930,Date.now()-DAY,{corrections:[{said:'I go',better:'I went',tag:'Past tense'}]})];
  item=state.log[0];page='report';act('transfer40','report');
 `);
 assert.match(run("$('layer').innerHTML"),/I went/);
 run("hide();item.ai.dismissedCorrections=['I go'];act('transfer40','report')");
 assert.doesNotMatch(run("$('layer').innerHTML"),/I went/);
 run("hide();state.journal.since=Date.now();go('practice');act('transfer40','grammar')");
 assert.doesNotMatch(run("$('layer').innerHTML"),/I went/);
 run('hide();state.journal.since=0');
});

test('Due queue: mastered items stay out even after their former due date',()=>{
 run(`
  state.log=[mkReview(961,Date.now()-30*DAY,'past tense','One'),
   mkReview(962,Date.now()-31*DAY,'past tense','Two'),
   mkReview(963,Date.now()-32*DAY,'past tense','Three'),
   mkReport(960,Date.now()-35*DAY,{corrections:[{said:'I go',better:'I went',tag:'Past tense'}]})];
 `);
 assert.equal(run('C.errors(learningState())[0].strictMastered'),true);
 assert.equal(run('C.schedule(learningState())[1].error'),undefined);
 assert.equal(run('C.dueCorrections(profile().errors,C.dayNo(Date.now())).length'),0);
});

test('Progress routes back to the displayed phrase and correction despite list reordering',()=>{
 run(`
  state.log=[mkReport(970,Date.now()-3*DAY,{corrections:[
   {tag:'Articles',said:'to park',better:'to the park'},
   {tag:'Past tense',said:'I go',better:'I went'}]})];
  go('progress');
 `);
 const result=runBlock(String.raw`
  const initial=profile;
  const p=initial(),raw=C.errors(learningState());
  const word={key:'b',phrase:'set aside',due:0};
  try{
   profile=()=>({...p,errors:[{...raw[1],failCount:4},raw[0]]});
   const fix=progress().match(/data-a="notebook" data-v="(\d+)"/);
   act('notebook',fix[1]);
   const detail=$('layer').innerHTML;hide();
   profile=()=>({...p,errors:[],due:[word],deck:[{key:'a',phrase:'other'},word]});
   const recall=progress().match(/data-a="recall" data-v="(\d+)"/);
   return [fix[1],detail,recall[1]];
  }finally{profile=initial}
 `);
 assert.equal(result[0],'1');
 assert.match(result[1],/past tense/i);
 assert.equal(result[2],'1');
});

test('Today offers recent sessions and scheduled revision using the Mistakes workflow',()=>{
 run(`
  var t=Date.now();
  state.setup=true;state.level='B1';state.goal='Work';
  state.log=[
   mkReport(903,t+DAY,{}, {prompt:'Future session'}),
   mkReport(902,t-3*3600000,{corrections:[{tag:'articles',said:'I saw cat',better:'I saw a cat',why:'Use a.'}]},{prompt:'Recent with notes'}),
   mkReport(901,t-6*3600000,{}, {prompt:'Recent without notes'}),
   mkReport(900,t-3*DAY,{corrections:[{tag:'past tense',said:'I go',better:'I went',why:'Use past.'}],phrases:['follow through','clarify']},{prompt:'Old session'})
  ];
  state.journal.reviews=[{key:mkId(900)+':1',stage:4,day:C.dayNo(t),lapses:0}];
  go('home');
 `);
 const html=run("$('app').innerHTML"),revision=run('todayRevision(t)');
 assert.match(html,/id="dayHeading"/);
 assert.match(html,/data-a="dayStart"/);
 assert.doesNotMatch(html,/15-minute lesson|id="moreSteps"|id="moreToday"|id="pipToday"|Continue this conversation|studioStrip|class="wave"|dayWeek|dayReason|Suggested grammar/);
 assert.match(revision,/Review practice.*Last 24 hours.*Recent with notes.*Recent without notes/);
 assert.match(revision,/data-a="history"/);
 assert.doesNotMatch(revision,/\bSRS\b|Old session|Future session|I went|I saw a cat/);
 assert.equal(run('recentRevisionSessions(t).length'),2);
 assert.equal(run('recentRevisionSessions(t-3*3600000+DAY).length'),0);
 run(`act('todayRevQuiz','due')`);
 assert.match(run("JSON.stringify(dayRound36.questions)"),/I went/);
 assert.match(run("JSON.stringify(dayRound36.questions)"),/follow through/);
 assert.doesNotMatch(run("JSON.stringify(dayRound36.questions)"),/I saw a cat|clarify/);
 run(`hide();act('todayRevLive',mkId(902))`);
 assert.equal(run("page"),'live');
 assert.match(run('JSON.stringify(liveTask)'),/I saw a cat/);
 assert.doesNotMatch(run('JSON.stringify(liveTask)'),/I went/);
 run(`go('home');act('todayRevLive','due')`);
 assert.deepEqual(JSON.parse(run('JSON.stringify(liveTask.batch36.map(x=>x.better))')),['I went','follow through']);
 assert.deepEqual(JSON.parse(run('JSON.stringify(liveTask.batch36.map(category36))')),['Grammar','Phrases']);
 // Practice page places Continue below Practice by skill (not at the top)
 run(`
  state.log=[{id:mkId(950),time:Date.now()-3600000,mode:'live',seconds:120,voice:0,level:'B1',goal:'Work',prompt:'Coffee chat',turns:[{who:'input',text:'hi'},{who:'output',text:'hello'}]}];
  go('practice');
 `);
 const pHtml=run("$('app').innerHTML");
 assert.ok(pHtml.indexOf('Practice by skill')<pHtml.indexOf('Continue this conversation'),'Continue must sit below Practice by skill');
 // Grammar remains outside Today even when the index is available
 run(`
  grammarIndex=[{id:5,term:'past simple',title:'past simple',words:new Set(['past','simple'])}];
  state.log=[mkReport(960,Date.now()-3*DAY,{corrections:[{tag:'past simple',said:'I go yesterday',better:'I went yesterday',why:'Use past simple.'}]})];
  go('home');
 `);
 assert.doesNotMatch(run("$('app').innerHTML"),/Suggested grammar|data-a="unit"/);
});


test('Daily lesson budgets, focus, skip, restore, rollback and next day',()=>{
 run(`state=defaults();state.setup=true;go('home');`);
 for(const minutes of [15,30,45,60]){
  run(`act('dayPrefs');$('dayMinutes').value='${minutes}';$('dayTarget').value='C1';$('dayFocus').value='fluency';act('daySave')`);
  assert.equal(run('DayFlow.plan().steps.reduce((t,x)=>t+x.minutes,0)'),minutes);
  assert.equal(run('DayFlow.plan().steps.length'),4);
  assert.equal(run('DayFlow.plan().target'),'C1');
 }
 run("act('daySkip','live');state=validateBackup(saved);go('home')");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'skipped');
 run("act('dayRestore','live');var oldSave=Device.save;Device.save=()=>false;act('daySkip','live');Device.save=oldSave");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'pending');
 run("act('dayPrefs');$('dayFocus').value='pronunciation';$('dayMinutes').value='60';act('daySave');act('daySkip','listen');savePreferences({minutes:15});savePreferences({minutes:60})");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='listen').status"),'skipped');
 fakeNow+=86400000;
 assert.ok(run("DayFlow.plan().steps.every(s=>s.status==='pending')"));
});
test('Focused solo path, fresh grammar, story and linked retry',()=>{
 run(`state=defaults();state.setup=true;googleReady=false;state.prefs.minutes=60;go('home');
  const firstKey=DayFlow.plan().steps[0].key;act('dayStart',firstKey);`);
 assert.match(run("$('layer').innerHTML"),/Vocabulary.*1 of 6/);
 run(`act('dayReveal');act('dayApply','good');hide();act('dayStart',firstKey);`);
 assert.match(run("$('layer').innerHTML"),/2 of 6/);
 run(`
  for(let i=0;i<6&&$('layer').innerHTML.includes('dayReveal');i++){act('dayReveal');act('dayApply','good')}`);
 assert.equal(run('page'),'live');
 assert.equal(run('liveTask.dayStep.key'),'live');
 assert.equal(run('liveTask.dailyShared'),false);
 assert.equal(run('shareCall'),false);
 assert.ok(run("!$('app').innerHTML.includes('data-a=\"nextScene\"')"));
 run(`act('solo');completed({id:mkId(1201),seconds:60,voice:35,pauses:2});`);
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'done');
 assert.match(run("$('app').innerHTML"),/Next step|Next activity/);
 fakeNow+=3000;
 run(`act('dayStart','surprise');completed({id:mkId(1202),seconds:30,voice:20,pauses:1});
  item.ai=mkReport(900,Date.now(),{levels:{fluency:'A2'},corrections:[{said:'I go yesterday',better:'I went yesterday',tag:'past tense',why:'Finished past event.'}]}).ai;
  persist();`);
 assert.equal(run('DayFlow.plan().retryId'),run('mkId(1202)'));
 fakeNow+=3000;
 run(`act('dayStart','retry')`);
 assert.equal(run('lesson.parent'),run('mkId(1202)'));
 assert.equal(run('lesson.prompt'),run('state.log.find(r=>r.id===mkId(1202)).prompt'));
 fakeNow+=3000;
 run(`completed({id:mkId(1204),seconds:60,voice:40,pauses:2});go('home')`);
 assert.ok(run("DayFlow.plan().steps.every(s=>s.status==='done')"));
 assert.match(run("$('app').innerHTML"),/Lesson complete/);
 assert.match(run("$('app').innerHTML"),/dayDifficulty/);
 run("act('dayDifficulty','hard')");
 assert.equal(run("validateBackup(saved).journal.dayDifficulty"),'hard');
 assert.ok(run("Object.keys(validateBackup(saved).journal.language).length>0"));
 assert.equal(run("journal({dayDifficulty:'bad',language:{bad:{stage:'fake'}}}).dayDifficulty"),'');
 assert.equal(run("Object.keys(journal({language:{bad:{stage:'fake'}}}).language).length"),0);
 run("state=validateBackup(saved);go('home')");
 assert.ok(run("DayFlow.plan().steps.every(s=>s.status==='done')"));
 assert.equal(run(`($('app').innerHTML.match(/data-a="dayRevisit"/g)||[]).length`),4);
 const beforeReview=run("JSON.stringify(state.journal)");
 run(`act('dayRevisit',firstKey);
  for(let i=0;i<6&&$('layer').innerHTML.includes('dayReveal');i++){act('dayReveal');act('dayApply')}`);
 assert.equal(run('page'),'home');
 assert.equal(run('JSON.stringify(state.journal)'),beforeReview);
 fakeNow+=3000;
 run("act('dayRevisit','surprise');completed({id:mkId(1205),seconds:30,voice:21,pauses:1});go('home')");
 assert.equal(run('DayFlow.plan().retryId'),run('mkId(1202)'));
 assert.ok(run("DayFlow.plan().steps.every(s=>s.status==='done')"));
 // Deleting the session linked to a completed step reopens that step
 run("state.log=state.log.filter(r=>r.id!==mkId(1204));persist();go('home')");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='retry').status"),'pending');
 run("go('settings');act('settingsCat','learning')");
 assert.match(run("$('app').innerHTML"),/60 minutes · /);
 assert.doesNotMatch(run("$('app').innerHTML"),/minutes \? /);
 // Fresh memory clears daily lesson state, difficulty and language progress
 run("act('freshMemory')");
 assert.equal(run("state.journal.dayDifficulty"),'');
 assert.equal(run("Object.keys(state.journal.language).length"),0);
 assert.equal(run("state.journal.dayLesson.steps.length"),0);
});
test('Daily Live privacy, unsaved draft and explicit save, independent video route',()=>{
 run(`state=defaults();state.setup=true;state.prefs.minutes=60;
  state.log=[mkReport(1222,Date.now()-3*DAY,{corrections:[{said:'I see bird',better:'I see a bird',tag:'articles',why:'Singular noun.'}]})];
  googleReady=true;go('home');act('daySkip',DayFlow.plan().steps[0].key);act('dayStart','live')`);
 assert.equal(run('liveTask.dailyShared'),false);
 run(`go('home');state.sharing.google=true;act('dayStart','live')`);
 assert.doesNotMatch(run('liveTask.text'),/I see a bird/);
 assert.match(run("$('app').innerHTML"),/Practice details sent to Google/);
 run(`item={id:mkId(1223),mode:'live',level:'B1',time:Date.now(),seconds:30,voice:0,pauses:0,turns:[{who:'input',text:'Yes, please'}],prompt:'Conversation',dayStep:liveTask.dayStep};page='report'`);
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'pending');
 assert.match(run('DayFlow.after(item)'),/Save attempt/);
 run("act('daySaveLive')");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'pending');
 assert.match(run('DayFlow.after(item)'),/three replies/);
 run(`item={...item,id:mkId(1226),turns:[{who:'input',text:'I prefer mornings'},{who:'output',text:'Why?'},{who:'input',text:"It's quieter then"}]};
  act('daySaveLive')`);
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'pending');
 assert.equal(run("state.log.filter(r=>[mkId(1223),mkId(1226)].includes(r.id)).length"),2);
 assert.equal(run("DayFlow.plan().summary.independent"),0);
 run(`item={...item,id:mkId(1225),turns:[{who:'input',text:'I prefer the morning.'},{who:'output',text:'Why?'},{who:'input',text:'It is quieter.'},{who:'output',text:'What time?'},{who:'input',text:'Let us meet at nine.'}]}`);
 assert.match(run('DayFlow.after(item)'),/Save and continue/);
 run("act('daySaveLive')");
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='live').status"),'done');
 assert.equal(run('lesson.dayStep.key'),'surprise');
 run(`go('home');state.prefs.dayFocus='pronunciation';act('dayStart','listen');act('dayStory')`);
 assert.equal(run('lesson.dayStep.key'),'listen');
 assert.equal(run('lesson.transfer40'),true);
 run(`completed({id:mkId(1224),seconds:15,voice:0,pauses:1})`);
 assert.equal(run("DayFlow.plan().steps.find(s=>s.key==='listen').status"),'pending');
});
const failed=results.filter(r=>!r.ok);
console.log(`\nSummary: ${results.length-failed.length} passed, ${failed.length} failed out of ${results.length}`);
if(failed.length)process.exitCode=1;
