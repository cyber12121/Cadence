'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);

function makeCtx(){
 const elements={};
 const node=(id='')=>({
  id,innerHTML:'',style:{setProperty(){},removeProperty(){}},dataset:{},textContent:'',value:'',open:false,hidden:false,children:[],
  classList:{_s:new Set(),add(...a){a.forEach(x=>this._s.add(x))},remove(...a){a.forEach(x=>this._s.delete(x))},contains(x){return this._s.has(x)},toggle(x,f){const on=f===undefined?!this._s.has(x):!!f;on?this._s.add(x):this._s.delete(x);return on}},
  setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},focus(){},scrollIntoView(){},querySelector(){return null},querySelectorAll(){return []},closest(){return null}
 });
 const ctx=vm.createContext({
  Date,
  document:{getElementById:k=>elements[k]??=node(k),body:node('body'),documentElement:node('html'),addEventListener(){},querySelector(){return null},querySelectorAll(){return []}},
  scrollTo(){},location:{hash:''},innerWidth:390,console,assert,crypto:require('node:crypto').webcrypto,
  setTimeout(){return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},
  navigator:{clipboard:{writeText:async()=>{}}}
 });
 ctx.window=ctx;
 const load=file=>vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 load(path.join(__dirname,'device.js'));
 scripts.forEach(file=>load(path.join(assets,file)));
 return ctx;
}

function attachIndexedStore(ctx){
 vm.runInContext(`
  window.__store={meta:'',rows:new Map(),staged:[],commits:0,failCommit:false,failStage:false};
  D.commit=(meta,changes,remove,stagedCount,action)=>{
   __store.commits++;
   if(__store.failCommit){__store.staged=[];return false;}
   __store.meta=meta;
   for(const [id,time,data] of [...__store.staged,...JSON.parse(changes)])__store.rows.set(id,data);
   for(const id of JSON.parse(remove))__store.rows.delete(id);
   __store.staged=[];
   return true;
  };
  D.stage=(changes,first)=>{
   if(__store.failStage){__store.staged=[];return false;}
   if(first)__store.staged=[];
   __store.staged.push(...JSON.parse(changes));
   return true;
  };
  D.session=id=>__store.rows.get(id)||'';
  D.exists=()=>true;
 `,ctx);
}

let failures=0;
function test(name,fn){
 try{fn();console.log('PASS:',name);}
 catch(err){failures++;console.log('FAIL:',name,'->',err.message);}
}

// =========================================================================
// Phase 1 Item 1: failed recording save, retry / explicit discard
// =========================================================================
test('completed() rolls back phantom progress on failed D.commit',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  const prevLogLen=state.log.length;
  __store.failCommit=true;
  const deleted=[];const origCmd=D.command.bind(D);
  D.command=(a,x)=>{if(a==='delete')deleted.push(JSON.parse(x).id);return origCmd(a,x);};
  begin('topic',{seconds:60});
  state.setup=false;
  DayFlow.bind(lesson,'live');
  const id='1'.repeat(32);
  completed({id,seconds:30,voice:20,pauses:1,caption:'I went to the park yesterday.'});
  // No phantom progress in log, setup, or dayLesson.
  assert.equal(state.log.length,prevLogLen,'state.log must not contain unsaved take');
  assert.equal(state.setup,false,'state.setup must roll back');
  assert.equal((state.journal.dayLesson?.steps||[]).length,0,'dayLesson must not record phantom step');
  assert.equal(unsavedReport,item,'unsavedReport must hold the recoverable take');
  assert.equal(deleted.length,0,'audio must not be deleted on failed save');
  assert.equal(page,'report');
  const ui=$('app').innerHTML;
  assert.ok(ui.includes('role="alert"'),'unsaved alert must be rendered');
  assert.ok(ui.includes('data-a="saveTake"'),'retry save button must be offered');
  assert.ok(ui.includes('data-a="confirmDiscardTake"'),'explicit discard button must be offered');
  // Leaving report via goBack must ask confirmation instead of dropping take.
  goBack();
  assert.ok($('layer').innerHTML.includes('data-a="discardTake"'),'back must confirm before discarding');
  assert.equal(deleted.length,0,'back alone must not delete audio');
  // leaveReport must not delete unsaved take audio either
  leaveReport();
  assert.equal(deleted.length,0,'leaveReport must not delete unsaved take audio');
 })()`,ctx);
});

test('completed() retry saves exactly once with no duplicates and consistent day state',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  __store.failCommit=true;
  begin('topic',{seconds:60});
  state.setup=false;
  DayFlow.bind(lesson,'live');
  const id='2'.repeat(32);
  completed({id,seconds:35,voice:25,pauses:1,caption:'Today I talked with my manager about our schedule.'});
  assert.equal(state.log.length,0);
  assert.equal(state.setup,false);
  // First retry while still failing
  act('saveTake');
  assert.equal(state.log.length,0);
  assert.equal(state.setup,false);
  assert.equal(unsavedReport,item);
  // Storage recovers -> retry succeeds
  __store.failCommit=false;
  act('saveTake');
  assert.equal(unsavedReport,null);
  assert.equal(state.log.length,1,'exactly one saved entry');
  assert.equal(state.log.filter(r=>r.id===id).length,1,'no duplicates');
  assert.equal(state.setup,true,'setup updates after successful save');
  const steps=state.journal.dayLesson?.steps||[];
  assert.equal(steps.filter(s=>s.key==='live'&&s.status==='done'&&s.sessionId===id).length,1,'dayLesson step consistent');
  // Tapping saveTake again is a no-op (no duplicate)
  act('saveTake');
  assert.equal(state.log.length,1);
  // Verify persisted snapshot matches
  assert.equal(JSON.parse(D.session(id)).id,id);
 })()`,ctx);
});

test('completed() explicit discard deletes audio only after confirmation and clears state',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  __store.failCommit=true;
  const deleted=[];const origCmd=D.command.bind(D);
  D.command=(a,x)=>{if(a==='delete')deleted.push(JSON.parse(x).id);return origCmd(a,x);};
  begin('topic',{seconds:60});
  state.setup=false;
  DayFlow.bind(lesson,'live');
  const id='3'.repeat(32);
  completed({id,seconds:30,voice:20,pauses:0,caption:'Short sample recording.'});
  // Clicking confirmDiscardTake opens dialog without deleting yet
  act('confirmDiscardTake');
  assert.ok($('layer').innerHTML.includes('data-a="discardTake"'));
  assert.equal(deleted.length,0);
  // Dismiss keeps take recoverable
  act('dismiss');
  assert.equal(unsavedReport?.id,id);
  assert.equal(deleted.length,0);
  // Confirm discard removes audio and clears unsaved take
  act('confirmDiscardTake');
  act('discardTake');
  assert.deepEqual(deleted,[id]);
  assert.equal(unsavedReport,null);
  assert.equal(item,null);
  assert.equal(state.log.length,0);
  assert.equal(page,'home');
 })()`,ctx);
});

test('completed() failed save with D.save fallback rolls back dayLesson, language and memorySnapshot',()=>{
 const ctx=makeCtx();
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  const origCommit=D.commit,origSave=D.save,origExists=D.exists;
  D.commit=undefined;D.save=()=>false;D.exists=()=>true;
  begin('topic',{seconds:60});
  DayFlow.bind(lesson,'live');
  const prevLang=JSON.stringify(state.journal.language);
  const prevDay=JSON.stringify(state.journal.dayLesson);
  const prevSnap=JSON.stringify(state.journal.memorySnapshot);
  completed({id:'4'.repeat(32),seconds:30,voice:20,pauses:0,caption:'I would like to explain my point clearly.'});
  assert.equal(state.log.length,0);
  assert.equal(JSON.stringify(state.journal.language),prevLang);
  assert.equal(JSON.stringify(state.journal.dayLesson),prevDay);
  assert.equal(JSON.stringify(state.journal.memorySnapshot),prevSnap);
  assert.equal(unsavedReport,item);
  D.commit=origCommit;D.save=origSave;D.exists=origExists;
 })()`,ctx);
});

test('Participation needs sustained speech or three substantive learner replies',()=>{
 vm.runInContext(`(()=>{
  const ok=DayFlow.participated;
  assert.ok(!ok({voice:3})&&ok({voice:8})&&!ok({voice:12,incomplete:true}));
  const r={mode:'live',turns:[{who:'input',text:'I would like a later train.'},{who:'output',text:'How late?'}]};
  assert.ok(!ok(r));r.turns.push({who:'input',text:'After six.'});assert.ok(!ok(r));
  r.turns.push({who:'input',text:'I finish work at five.'});assert.ok(ok(r));
  // Owner calibration, 2026-12-22. Both attempts are worth saving but too short for completion.
  for(const lines of [['Yes, please'],['I prefer mornings',"It's quieter then"]])
   assert.ok(!ok({mode:'live',turns:lines.map(text=>({who:'input',text}))}));
  r.flagged=true;assert.ok(!ok(r));
 })()`,makeCtx());
});
test('saveConversation() rolls back fresh draft on failed save and saves once on retry',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  __store.failCommit=true;
  const id='5'.repeat(32);
  item={id,mode:'live',time:Date.now(),level:'B1',goal:'Everyday',prompt:'Test call',seconds:40,voice:20,pauses:0,planned:60,turn:1,turns:[{who:'input',text:'Hello, I want to practise speaking.'},{who:'output',text:'What topic?'},{who:'input',text:'Work meetings.'},{who:'output',text:'What happens?'},{who:'input',text:'I explain the project schedule.'}],audio:false,keep:false,ai:null,dayStep:{date:C.dateKey(Date.now()),key:'live'}};
  page='report';
  assert.equal(saveConversation(true),false);
  assert.equal(state.log.length,0);
  assert.equal((state.journal.dayLesson?.steps||[]).length,0);
  assert.equal(isDraft(),true);
  // Retry succeeds -> one saved entry, no duplicate
  __store.failCommit=false;
  assert.equal(saveConversation(true),true);
  assert.equal(state.log.length,1);
  assert.equal(state.log.filter(r=>r.id===id).length,1);
  assert.equal((state.journal.dayLesson?.steps||[]).filter(s=>s.sessionId===id).length,1);
  assert.equal(isDraft(),false);
 })()`,ctx);
});

test('prune() retains unsavedReport audio id while unsaved',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  __store.failCommit=true;
  const pruned=[];const origCmd=D.command.bind(D);
  D.command=(a,x)=>{if(a==='prune')pruned.push(JSON.parse(x).ids);return origCmd(a,x);};
  begin('topic',{seconds:60});
  const id='6'.repeat(32);
  completed({id,seconds:30,voice:20,pauses:0,caption:'Keep this take during prune.'});
  prune();
  assert.ok(pruned.at(-1).includes(id),'prune must retain unsaved take audio');
 })()`,ctx);
});

// =========================================================================
// Phase 1 Item 2: backup round-trips, field validation, boot recovery
// =========================================================================
test('validateBackup() round-trips dayStep, dayTheme, dayChecks, dayLesson, dayDifficulty and language memory',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.setup=true;state.level='B1';state.goal='Everyday';
  const today=C.dateKey(Date.now());
  const now=Date.now();
  const liveId='a'.repeat(32),topicId='b'.repeat(32);
  const langId='B1-0-0';
  state.journal.dayDifficulty='hard';
  state.journal.language=DayLanguage.record({},langId,'recalled',now-86400000,'work');
  state.journal.dayLesson={date:today,ids:[langId],steps:[
   {key:'live',status:'done',minutes:10,sessionId:liveId},
   {key:'surprise',status:'done',minutes:5,sessionId:topicId}
  ]};
  state.log=[
   {id:liveId,time:now-5000,mode:'live',level:'B1',goal:'Everyday',prompt:'Daily call',seconds:45,voice:0,pauses:0,planned:60,turn:1,
    turns:[{who:'input',text:'I find this early train reliable for my commute.'},{who:'output',text:'Good to hear.'}],
    audio:false,keep:false,coaching:'natural',dayStep:{date:today,key:'live'},dayTheme:'Tell a story',
    dayChecks:[{phrase:'reliable',quote:'I find this early train reliable for my commute.',why:'Natural use.',verdict:'fits'}],
    ai:{usable:true,strength:'Clear.',focus:'Keep going.',drill:'Say more.',promptVersion:'review-30.0',dismissedCorrections:['good to hear'],dismissedTags:['articles'],corrections:[],phrases:[],levels:{}}},
   {id:topicId,time:now-2000,mode:'topic',level:'B1',goal:'Everyday',prompt:'Weekend',seconds:30,voice:20,pauses:1,planned:60,turn:0,slot:-1,
    caption:'Even though it rained we enjoyed the park.',captionBy:'Android on device',audio:false,keep:false,
    dayStep:{date:today,key:'surprise'},dayTheme:'Tell a story',
    dayChecks:[{phrase:'even though',quote:'Even though it rained we enjoyed the park.',why:'Clear contrast.',verdict:'fits'}],
    ai:null}
  ];
  const backup=JSON.stringify(state);
  const restored=validateBackup(backup);
  const rLive=restored.log.find(r=>r.id===liveId);
  const rTopic=restored.log.find(r=>r.id===topicId);
  assert.deepEqual(rLive.dayStep,{date:today,key:'live'},'live dayStep must round-trip');
  assert.equal(rLive.dayTheme,'Tell a story','live dayTheme must round-trip');
  assert.equal(rLive.dayChecks.length,1,'live dayChecks must round-trip');
  assert.equal(rLive.dayChecks[0].phrase,'reliable');
  assert.equal(rLive.dayChecks[0].verdict,'fits');
  assert.equal(rLive.ai.promptVersion,'review-30.0');
  assert.deepEqual(rTopic.dayStep,{date:today,key:'surprise'},'topic dayStep must round-trip');
  assert.equal(rTopic.dayTheme,'Tell a story','topic dayTheme must round-trip');
  assert.equal(rTopic.dayChecks.length,1,'topic dayChecks must round-trip');
  assert.equal(rTopic.dayChecks[0].phrase,'even though');
  assert.equal(restored.journal.dayDifficulty,'hard');
  assert.equal(restored.journal.dayLesson.steps.length,2);
  assert.equal(restored.journal.language[langId].stage,'recalled');
  // Restoring into state preserves plan step links
  state=restored;initJournal();
  const plan=DayFlow.plan();
  assert.equal(plan.steps.find(s=>s.key==='live').sessionId,liveId);
  assert.equal(plan.steps.find(s=>s.key==='surprise').sessionId,topicId);
 })()`,ctx);
});

test('validateBackup() strips spoofed/invalid day metadata and bad textReview20 / days20 values',()=>{
 const ctx=makeCtx();
 vm.runInContext(`(()=>{
  const now=Date.now(),today=C.dateKey(now);
  const id='c'.repeat(32),badId='d'.repeat(32);
  const raw={
   version:1,level:'B1',goal:'Everyday',
   journal:{dayLesson:{date:today,ids:['B1-0-0','not-an-id'],steps:[{key:'live',status:'done',minutes:999,sessionId:'bad'}]},
    days20:[{day:-5,ids:[[id,1]],parts:[{usable:true,focus:'f',strength:'s',drill:'d'}]}]},
   log:[
    {id,time:now-1000,mode:'live',level:'B1',goal:'Everyday',prompt:'Test',seconds:30,voice:0,pauses:0,planned:60,
     turns:[{who:'input',text:'I walked to the station yesterday.'}],
     dayStep:{date:today,key:'live'},dayTheme:'Focus',
     dayChecks:[
      {phrase:'reliable',quote:'I never actually said reliable here.',why:'Spoofed.',verdict:'fits'},
      {phrase:'walked',quote:'I walked to the station yesterday.',why:'Bad verdict.',verdict:'perfect'}
     ],
     ai:{usable:true,strength:'Ok.',focus:'Tenses.',drill:'Try.',promptVersion:'<script>bad</script>',dismissedCorrections:[123,''],corrections:[],phrases:[],levels:{}}},
    {id:badId,time:now-2000,mode:'topic',level:'B1',goal:'Everyday',prompt:'Old',seconds:20,voice:10,pauses:0,planned:60,
     caption:'Some words spoken clearly.',textReview20:'yes',
     dayStep:{date:'2026-02-31',key:'live'},dayTheme:'Should drop',
     ai:{usable:true,strength:'Ok.',focus:'Focus.',drill:'Drill.',transcript:'Some words spoken clearly.',corrections:[],phrases:[],levels:{fluency:'B1',clarity:'B1'}}}
   ]
  };
  const restored=validateBackup(JSON.stringify(raw));
  const r1=restored.log.find(r=>r.id===id);
  const r2=restored.log.find(r=>r.id===badId);
  assert.deepEqual(r1.dayStep,{date:today,key:'live'});
  assert.equal(r1.dayChecks,undefined,'spoofed/invalid dayChecks must be stripped');
  assert.equal(r1.ai.promptVersion,undefined,'invalid promptVersion must be stripped');
  assert.equal(r2.dayStep,undefined,'impossible calendar date must be rejected');
  assert.equal(r2.dayTheme,undefined,'dayTheme without valid dayStep must be stripped');
  assert.equal(r2.textReview20,undefined,'non-boolean truthy textReview20 must not trigger');
  assert.equal(restored.journal.days20.length,0,'negative day number in days20 must be dropped');
  assert.equal(restored.journal.dayLesson.steps[0].minutes,60,'minutes clamped to 60');
  assert.equal(restored.journal.dayLesson.steps[0].sessionId,'','invalid sessionId cleared');
 })()`,ctx);
});

test('validateBackup() accepts older backups missing modern journal/day/prefs fields',()=>{
 const ctx=makeCtx();
 vm.runInContext(`(()=>{
  const now=Date.now();
  const id='e'.repeat(32);
  const legacy={
   version:1,level:'A2',goal:'Work',
   log:[{id,time:now-86400000,mode:'topic',level:'A2',prompt:'My job',seconds:45,voice:30,pauses:2}]
  };
  const restored=validateBackup(JSON.stringify(legacy));
  assert.equal(restored.log.length,1);
  assert.equal(restored.log[0].id,id);
  assert.equal(restored.journal.dayDifficulty,'');
  assert.deepEqual(restored.journal.language,{});
  assert.equal(restored.prefs.dayFocus,'fluency');
  assert.equal(restored.prefs.dayTarget,'');
  assert.deepEqual(restored.journal.days20,[]);
 })()`,ctx);
});

test('boot() recovers safely from corrupt data, loadPage errors, and failed boot commit without erasing storage',()=>{
 for(const mode of ['null','corrupt','badPage','badSchema','failCommit']){
  const ctx=makeCtx();
  vm.runInContext(`(()=>{
   const savedBefore=JSON.stringify(state);
   const mutations=[];
   const origSave=D.save,origCmd=D.command.bind(D);
   D.save=x=>{mutations.push('save');return origSave(x);};
   D.command=(a,x)=>{if(['prune','delete'].includes(a))mutations.push(a);return origCmd(a,x);};
   const mode=${JSON.stringify(mode)};
   if(mode==='null')D.load=()=>null;
   if(mode==='corrupt')D.load=()=>'{not-json';
   if(mode==='badPage'){
    D.load=()=>JSON.stringify({...state,indexed:true,log:undefined});
    D.loadPage=()=>JSON.stringify([{id:'dup',mode:'topic',level:'B1',time:Date.now()},{id:'dup',mode:'topic',level:'B1',time:Date.now()}]);
   }
   if(mode==='badSchema')D.load=()=>JSON.stringify({version:99,log:[]});
   if(mode==='failCommit'){
    D.load=()=>savedBefore;
    D.commit=()=>{mutations.push('commit-fail');return false;};
   }
   boot();
   assert.ok($('app').textContent.includes('Could not load your progress'),mode+': shows safe recovery message');
   assert.ok(!mutations.includes('save')&&!mutations.includes('prune')&&!mutations.includes('delete'),mode+': must never erase or prune data on boot failure');
   assert.equal(JSON.stringify(state),savedBefore,mode+': global state must not be half-mutated');
  })()`,ctx);
 }
});

test('commitState() rolls back mutations and surfaces auth_failed storage errors',()=>{
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  state.level='B1';state.goal='Everyday';state.coaching='natural';state.saveAudio=false;
  const origModel=state.liveModel;
  __store.failCommit=true;
  D.lastStorageError=()=>'auth_failed';
  act('goal','Work');
  assert.equal(state.goal,'Everyday','goal must roll back on failed commit');
  assert.ok($('toast').textContent.includes('Unable to unlock saved data'),'auth_failed must show unlock guidance');
  D.lastStorageError=()=>'commit_failed';
  act('coachMode','strict');
  assert.equal(state.coaching,'natural','coaching mode must roll back on failed commit');
  assert.ok($('toast').textContent.includes('Check device storage'),'generic commit failure must keep storage toast');
  act('audio');
  assert.equal(state.saveAudio,false,'saveAudio toggle must roll back on failed commit');
  assert.equal(saveLevel('C1'),false,'saveLevel must return false on failed commit');
  assert.equal(state.level,'B1','level must roll back on failed commit');
  assert.equal(state.liveModel,origModel,'liveModel must remain unchanged');
  __store.failCommit=false;
  assert.equal(saveLevel('B2'),true,'saveLevel succeeds once storage recovers');
  assert.equal(state.level,'B2','level updates on successful commit');
 })()`,ctx);
});

test('BridgeGuard allows all JS commit actions and commands, and invalid_commit avoids misleading storage message',()=>{
 const repoRoot=path.join(__dirname,'..');
 const bg=fs.readFileSync(path.join(repoRoot,'app/src/main/java/app/cadence/coach/BridgeGuard.java'),'utf8');
 const extractSet=name=>{
  const m=bg.match(new RegExp(name+'\\s*=\\s*Collections\\.unmodifiableSet\\(new HashSet<>\\(Arrays\\.asList\\(([\\s\\S]*?)\\)\\)\\)'));
  assert.ok(m,'found '+name+' in BridgeGuard.java');
  return new Set([...m[1].matchAll(/"([^"]*)"/g)].map(x=>x[1]));
 };
 const allowedCommits=extractSet('ALLOWED_COMMIT_ACTIONS');
 const allowedCommands=extractSet('ALLOWED_COMMANDS');
 const allowedCues=extractSet('ALLOWED_CUE_EVENTS');
 assert.ok(allowedCommits.has('change'),'BridgeGuard.ALLOWED_COMMIT_ACTIONS must allow default "change" action');
 const assetsDir=path.join(repoRoot,'app/src/main/assets');
 for(const fn of fs.readdirSync(assetsDir)){
  if(!fn.endsWith('.js')||fn==='murphy.js'||fn==='zipadictionary.js')continue;
  const src=fs.readFileSync(path.join(assetsDir,fn),'utf8');
  for(const m of src.matchAll(/\b(?:persist|saveJournal)\(\s*['"]([A-Za-z0-9_-]*)['"]/g)){
   assert.ok(allowedCommits.has(m[1]),`BridgeGuard blocks commit action "${m[1]}" used in ${fn}`);
  }
  for(const m of src.matchAll(/\bsend\(\s*['"]([A-Za-z0-9_]+)['"]/g)){
   assert.ok(allowedCommands.has(m[1]),`BridgeGuard blocks send("${m[1]}") used in ${fn}`);
  }
  for(const m of src.matchAll(/\bfeel\(\s*['"]([A-Za-z0-9_]+)['"]/g)){
   assert.ok(allowedCues.has(m[1]),`BridgeGuard blocks feel("${m[1]}") used in ${fn}`);
  }
 }
 const ctx=makeCtx();
 attachIndexedStore(ctx);
 vm.runInContext(`(()=>{
  __store.failCommit=true;
  D.lastStorageError=()=>'invalid_commit';
  act('goal','Work');
  assert.ok(!$('toast').textContent.includes('Check device storage'),'invalid_commit must not blame device storage');
  assert.ok($('toast').textContent.includes('Reopen Cadence'),'invalid_commit must show recovery message');
  __store.failCommit=false;
  D.autoStatus=()=>JSON.stringify({enabled:true,error:true,errorCode:'permission'});
  assert.ok(backupAlert().includes('Backup folder permission was lost'),'backupAlert must read D.autoStatus()');
  const sid='f'.repeat(32);
  state.log.push({id:sid,time:Date.now(),mode:'topic',level:'B1',prompt:'Test',seconds:30,voice:20,pauses:0,audio:true});
  queuePendingReview(sid);
  assert.deepEqual(readPendingReviews(),[sid],'queuePendingReview persists in state.journal without localStorage');
  clearPendingReview(sid);
  assert.deepEqual(readPendingReviews(),[],'clearPendingReview removes queued id');
 })()`,ctx);
});

if(failures)process.exit(1);
console.log('ALL PHASE 1 TESTS PASSED');
