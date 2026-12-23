'use strict';
// Boot the production scripts against the SQLite bridge contract, preserving the
// device between restarts. storage_test.py separately exercises native storage.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const assets=path.resolve(__dirname,'../app/src/main/assets');
const scripts=Array.from(fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
if(!scripts.includes('murphy.js')){const gi=scripts.indexOf('grammar.js');scripts.splice(gi>=0?gi:0,0,'murphy.js');}
if(!scripts.includes('zipadictionary.js')){const zi=scripts.indexOf('alignzipa.js');scripts.splice(zi>=0?zi:0,0,'zipadictionary.js');}
const day=86400000;
let now=new Date(2026,7,10,12).getTime();
class Clock extends Date {
 constructor(...args){super(...(args.length?args:[now]))}
 static now(){return now}
}
const makeId=i=>i.toString(16).padStart(32,'0');
function makeRow(i){
 return {id:makeId(i),time:now-i*day,mode:'live',goal:'Work',level:i>=14?'A1':'A2',coaching:'natural',prompt:'An interview',
  turns:[{who:'input',text:'Private dialogue I go yesterday. '+'a fairly long sentence. '.repeat(450)}],
  ai:{usable:true,focus:'Practise verbs.',drill:'Describe last weekend.',strength:'Clear explanations.',transcript:'',
   corrections:[{tag:'Past tense',said:'I go yesterday',better:'I went yesterday',why:'Time reference.'}],levels:{accuracy:'A2'},phrases:['at the last minute']},
  provider:'nvidia',note:{target:'missed',observation:'Use a little more stress.',practice:'I missed it.'},seconds:91,voice:0,pauses:0,audio:false,keep:false,slot:-1};
}
const rows=new Map(),commands=[];
let lastAction,staged=[],meta,fail=false,reads=0,updates=0,stages=0,importing=null;
const old={version:1,model:'google/gemini-3.5-flash',level:'A2',setup:true,goal:'Work',log:Array.from({length:48},(_,i)=>makeRow(i))};
const bridge={
 load(){
  if(!meta)return JSON.stringify(old);
  return JSON.stringify({...JSON.parse(meta),indexed:true,log:[...rows.values()].map(r=>JSON.parse(r[3])).sort((a,b)=>b.time-a.time)});
 },
 session(id){reads++;return rows.get(id)[2]},
 stage(value,first){if(first)staged=[];stages++;staged.push(...JSON.parse(value));return true},
 autoStatus(){return JSON.stringify({enabled:true,last:now,name:'Practice <file>.cadence'})},
 commit(data,value,drop,n,action){
  lastAction=action;
  assert.equal(n,staged.length);
  const changes=staged.concat(JSON.parse(value));staged=[];
  if(fail)return false;
  for(const id of JSON.parse(drop))rows.delete(id);
  meta=data;updates+=changes.length;
  for(const row of changes)rows.set(row[0],row);
  return true;
 },
 command(action,value){commands.push([action,JSON.parse(value)])},
 takeImport(){let v=importing;importing=null;return v},
 ready:()=>true,googleReady:()=>true,nvidiaReady:()=>true,exists:()=>false
};
function restart(){
 const elements={};
 const dom=()=>({innerHTML:'',style:{},dataset:{},textContent:'',children:[],classList:{add(){},remove(){}}});
 const ctx={Date:Clock,Device:bridge,console,assert,crypto:require('node:crypto').webcrypto,
  document:{getElementById:k=>elements[k]??=dom(),body:dom(),addEventListener(){}},
  WebSocket:class{constructor(){this.readyState=1;this.bufferedAmount=0;this.sent=[]}send(data){const o=JSON.parse(data);this.sent.push(o);if(o.setup)this.setup=o.setup}close(){}},
  setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},scrollTo(){}};
 ctx.window=ctx;vm.createContext(ctx);
 const run=src=>vm.runInContext(src,ctx);
 for(const file of scripts)vm.runInContext(fs.readFileSync(path.join(assets,file),'utf8'),ctx,{filename:file});
 assert.match(run("$('app').innerHTML"),/todayRevision|Tutor memory/);
 return run;
}
let run=restart();assert.equal(lastAction,"boot");
assert.equal(rows.size,48);assert.ok(stages>0);
run("act('book');act('unit',5);act('unitDone');act('bookClose')");
run=restart();
assert.equal(run('state.grammar.last'),5);assert.equal(run('state.grammar.done[0]'),5);
assert.equal(run('profile().streak'),48);
assert.equal(run('profile().recurring[0][1].count'),48);
assert.equal(run('state.journal.levels.map(x=>x.level).join()'),'A1,A2');
assert.equal(run('state.log[0].turns'),undefined);
run("act('progress')");
assert.match(run("$('app').innerHTML"),/Try a speaking challenge/);
assert.doesNotMatch(run("$('app').innerHTML"),/Take level check/);
run("act('stretch')");
assert.equal(run("lesson.heading"),'Speaking challenge');
assert.equal(run("lesson.seconds"),120);
run("go('home')");
assert.equal(run('profile().deck.length'),1);
assert.doesNotMatch(run('profile().brief'),/Private dialogue/);
assert.ok(run('profile().brief.length')<1100);
run("act('tutor');act('editAim');$('captionEdit').value='Handle difficult interviews <img>';act('saveAim');act('level','B1')");
assert.doesNotMatch(run("$('app').innerHTML"),/<img>/);
run("$('liveModel').value='gemini-future-live';act('saveLiveModel')");
run=restart();
assert.equal(updates,48);assert.equal(reads,0);
assert.equal(run('state.liveModel'),'gemini-future-live');
assert.equal(run('state.journal.aim'),'Handle difficult interviews <img>');
assert.equal(run('state.journal.levels.map(x=>x.level).join()'),'A1,A2,B1');
const newCall=()=>run("act('live');act('startLive');call.connect('auth_tokens/test');call.socket.onopen();call.socket.setup.systemInstruction.parts[0].text");
assert.doesNotMatch(newCall(),/Handle difficult interviews|Private dialogue|Use a little more stress/);
run("act('hangup');act('shareCall');act('startLive');call.connect('auth_tokens/test');call.socket.onopen()");
const shared=run('call.socket.setup.systemInstruction.parts[0].text');
assert.match(shared,/Handle difficult interviews/);assert.match(shared,/Past voice|Prior voice/);assert.match(shared,/past tense/);assert.doesNotMatch(shared,/Private dialogue/);
run("act('hangup');act('back');act('tutor')");
assert.equal(run('shareCall'),false);
run("act('memoryDefault','google');act('memoryDefault','nvidia')");
run=restart();
assert.match(newCall(),/Handle difficult interviews/);
run("act('hangup');act('back');act('tutor')");
run("act('recallTest')");
const recallMarkup=run("$('layer').innerHTML");
assert.doesNotMatch(recallMarkup.split('<details')[0],/at the last minute/i);
assert.doesNotMatch(recallMarkup,/speakGap32|practiceBank22/);
assert.match(recallMarkup,/<details><summary>Reveal the phrase<\/summary>.*at the last minute/i);
assert.equal(run("profile().deck[0].stage"),0);
for(const [stage,delta] of [[1,1],[2,3],[3,7],[4,14],[5,30],[6,60],[7,90]]){
 run("act('recall',0);act('good',0);act('good',0)");
 assert.equal(run('profile().deck[0].stage'),stage);
 assert.equal(run('profile().due.length'),0);
 assert.equal(run('profile().deck[0].due-C.dayNo(Date.now())'),delta);
 now+=day*delta;run=restart();assert.equal(run('profile().due.length'),1);
}
run("act('again',0)");assert.equal(run('profile().deck[0].stage'),0);
assert.equal(run('state.journal.reviews.length'),1);
assert.equal(run('profile().deck[0].lapses'),1);
assert.equal(run('profile().deck[0].usage'),'Relearning');
run("act('progress');act('filter',0);act('moreHistory')");
assert.equal(run("($('app').innerHTML.match(/data-a=\"history\"/g)||[]).length"),48);
run("act('history',state.log[0].id)");assert.equal(reads,1);
assert.match(run('item.turns[0].text'),/Private dialogue/);
const source=run('item.id');
run("act('remove');act('removeNow')");assert.ok(!rows.has(source));assert.equal(run('profile().recurring[0][1].count'),47);
run("act('live');closeConversation({since:Date.now()-8000,lesson:{level:'B1',goal:'Work',scene:'Test',mode:'natural'},turns:[{who:'input',text:'Only today'}],note:null});render()");
run("act('reviewWith','nvidia')");
assert.match(run('consent.text'),/Handle difficult interviews/);
run("act('shareReport')");
assert.doesNotMatch(run('consent.text'),/Handle difficult interviews/);
run("act('shareReport')");assert.match(run('consent.text'),/Handle difficult interviews/);
run("act('dismiss');state.googleText='gemini-text';state.sharing.geminiText=false;act('reviewWith','google')");assert.doesNotMatch(run('consent.text'),/Handle difficult interviews/);
run("act('shareReport');act('confirmReview','google')");
const [kind,req]=commands.at(-1);assert.equal(kind,'liveReview');assert.equal(req.provider,'google');
assert.match(req.text,/Handle difficult interviews/);assert.doesNotMatch(req.text,/Private dialogue/);
run("act('cancel');act('saveCall');act('settings');act('protectedExport')");
assert.equal(commands.at(-1)[0],'protectedExport');
run("nativeEvent('backupDone','Backup saved.');act('import')");
importing=JSON.stringify(old);run("nativeEvent('backupReady',true)");assert.equal(run('importData.log.length'),48);
fail=true;run("act('restore')");fail=false;
assert.equal(run("state.level"),'B1');assert.ok(!rows.has(source));
run("act('import')");importing=JSON.stringify(old);run("nativeEvent('backupReady',true);act('restore')");
assert.equal(lastAction,'replace');
run=restart();assert.equal(run('state.level'),'A2');assert.ok(rows.has(source));assert.equal(run('state.allowCredits'),undefined);
assert.equal(run('state.journal.aim'),'');
assert.equal(run('state.sharing.google||state.sharing.nvidia'),false);assert.equal(run('state.grammar.done.length'),0);
// Exercise actual saved attempts rather than only testing the scoring functions.
assert.equal(run('soundHistory().length'),1);
assert.equal(run('soundHistory()[0].notes.length'),48);
assert.equal(run('profile().deck.length'),1);
assert.equal(run('dailyPlan().reduce((n,x)=>n+x.seconds,0)'),900);
assert.equal(run('dailyPlan()[1].mode'),'review');
assert.equal(run('dailyPlan()[2].mode'),'vocab');
assert.equal(run('dailyPlan()[0].override.text'),'I missed it.');
run("act('tutor');act('wordCall',0)");
assert.match(run("$('app').innerHTML"),/Listen to Coach, then repeat/);
assert.equal(run('lesson.text'),'missed');
assert.equal(run('call'),null,'legacy pronunciation shortcut stays offline');
assert.doesNotMatch(run("$('app').innerHTML"),/Use a little more stress|Private dialogue|startLive/);
run("go('home');act('slot',0)");
let n=100;
const stop=(voice=36)=>run("nativeEvent('stopped',{id:'"+makeId(++n)+"',seconds:90,voice:"+voice+",pauses:3})");
stop();run("act('gradeTake','good')");
assert.equal(run('soundHistory()[0].takes[0].grade'),'good');
assert.equal(run('dailyPlan()[0].done'),true);
assert.equal(lastAction,'change');
run=restart();assert.equal(run('soundHistory()[0].takes[0].grade'),'good');
const win=()=>{run("act('tutor');act('notebook',0);act('fresh32',0)");stop();run("act('gradeTake','good');go('home')")};
win();win();assert.equal(run('C.errors(state)[0].wins'),1);
// Repeated identical prompts on 3 separate days must NOT grant strict mastery (contexts < 2).
now+=day;win();now+=day;win();run=restart();
assert.equal(run('C.errors(state)[0].wins'),3);
assert.equal(run('C.errors(state)[0].contexts'),1);
assert.equal(run('C.errors(state)[0].strictMastered'),false);
assert.equal(run('C.errors(state)[0].mastered'),false);
assert.match(run('profile().brief'),/Repeated corrections|past|articles|tense/i);
// A varied independent prompt on a new day gives 2 distinct contexts and grants strict mastery.
const variedWin=(prompt)=>{run("begin('review',{error:C.errors(state)[0],override:{prompt:"+JSON.stringify(prompt)+"}})");stop();run("act('gradeTake','good');go('home')")};
now+=day;variedWin('Describe a different situation using this structure.');run=restart();
assert.equal(run('C.errors(state)[0].contexts'),2);
assert.equal(run('C.errors(state)[0].strictMastered'),true);
assert.equal(run('C.errors(state)[0].mastered'),true);
assert.doesNotMatch(run('profile().brief'),/Repeated corrections/);
assert.equal(run('C.errors({log:[state.log.find(r=>r.ai),...state.log]})[0].wins'),0);
run("act('history',state.log[0].id);act('gradeTake','again')");
assert.equal(run('C.errors(state)[0].wins'),0);
run("go('home');act('mode','monthly')");stop(9);
assert.equal(run('monthlySamples().length'),0);
const monthly=()=>{
 run("go('home');act('mode','monthly');met={seconds:40};act('followCheck')");
 stop(69);run("act('criterion',0);act('criterion',3);act('criterion',4)");
 assert.equal(run("item.criteria.join()"),'true,false,true');
};
monthly();monthly();
assert.equal(run('monthlySamples().length'),1);
const prompt=run('item.prompt');
now+=32*day;run=restart();monthly();
assert.equal(run('item.prompt'),prompt);
assert.equal(run('monthlySamples().length'),2);
assert.match(run("$('app').innerHTML"),/2 \/ 3 → 2 \/ 3/);
run=restart();run("act('settings');act('settingsCat','data')");
assert.match(run("$('app').innerHTML"),/Automatic encrypted backup/);
assert.doesNotMatch(run("$('app').innerHTML"),/<file>/);
run("act('autoNow')");assert.equal(commands.at(-1)[0],'autoNow');
run("act('autoSetup')");assert.equal(commands.at(-1)[0],'autoSetup');
run("nativeEvent('backupDone','OK')");
const snapshot=JSON.stringify({...JSON.parse(meta),log:[...rows.values()].map(r=>JSON.parse(r[2]))});
run('importData=validateBackup('+JSON.stringify(snapshot)+');act("restore")');
assert.equal(lastAction,'replace');
run=restart();
assert.equal(run("monthlySamples()[0].criteria.join()"),'true,false,true');
assert.equal(run('soundHistory()[0].takes[0].grade'),'good');
const savedCount=rows.size;
run("act('tutor');act('clearMemory');act('freshMemory')");
run=restart();assert.equal(run('profile().log.length'),0);assert.equal(run('state.log.length'),savedCount);assert.equal(run('monthlySamples().length'),0);assert.equal(run('soundHistory().length'),0);
assert.doesNotMatch(run('profile().brief'),/Practise verbs|stress|past tense/);
assert.equal(run("C.errors(learningState()).length"),0);
run("act('erase')");assert.equal(lastAction,'replace');run=restart();assert.equal(rows.size,0);assert.equal(run('state.journal.levels.length'),0);
console.log('PASS: adaptive lessons, mastery, pronunciation checks, monthly comparison, automatic backup actions, migration, lazy sessions, model changes, opt-in sharing, seven recall intervals, deletion, rollback, restore and fresh start');

 
// 4.3 curriculum, using the persistent bridge and a controllable calendar.
run("saveLevel('B2');state.papers=[{version:42,kind:'usage',level:'B2',answers:[1,0,1,2],time:Date.now()-1000}];persist();go('home')");
const pathNow=()=>run('curriculum(profile())');
assert.equal(pathNow().next.key,'usage0');
assert.equal(run('dailyPlan()[2].override.unit'),41);
run(`
 const locked=adaptPlan([{},{mode:'review',error:{tag:'articles'}},{mode:'vocab'},{}],{...profile(),due:[{phrase:'keep'}]},{due:{tag:'articles'}});
 assert.equal(locked[1].mode,'review');assert.equal(locked[2].mode,'vocab');
 assert.ok(extraReview(curriculum(profile()),locked).includes('coursePractice'));
 assert.equal(extraReview(curriculum(profile()),dailyPlan()),'');
`);
assert.equal(run('dailyPlan().reduce((a,x)=>a+x.seconds,0)'),900);
run("act('minutes',30)");
assert.equal(run('dailyPlan()[5].override.focusKey'),'usage0');
assert.ok(run('dailyPlan()[2].override.unit'));
assert.equal(run('dailyPlan().reduce((a,x)=>a+x.seconds,0)'),1800);
run("act('minutes',15);act('slot',2)");
assert.equal(run('lesson.focusKey'),'usage0');
stop();run("act('gradeTake','good');go('home')");
assert.equal(pathNow().active[0].stage,1);
assert.equal(pathNow().next,undefined);
assert.ok(run('dailyPlan()[2].done'));
run("state.reportProvider='nvidia';state.nvidiaModel='vendor/replacement';persist()");
run=restart();
assert.equal(pathNow().active[0].stage,1);
assert.equal(run('validateBackup(JSON.stringify({...state,log:[JSON.parse(D.session(state.log[0].id))]})).log[0].focusKey'),'usage0');
now+=day;
run("act('go','progress');act('coursePractice','usage0')");
stop();run("act('gradeTake','again');go('home')");
assert.equal(pathNow().active[0].stage,0);
assert.equal(pathNow().active[0].due,pathNow().today+1);
for(const [stage,gap] of [1,1,3,7,21].entries()){
 now+=day*gap;
 assert.equal(pathNow().next.key,'usage0');
 run("act('coursePractice','usage0')");
 stop();run("act('gradeTake','good');go('home')");
 assert.equal(pathNow().next,undefined);
 if(stage<4)assert.equal(pathNow().active[0].stage,stage+1);
}
run=restart();assert.equal(pathNow().retired,1);
run("state.papers=[];persist()");
assert.equal(pathNow().retired,0);
run("state.papers=[{version:42,kind:'reading',level:'B2',answers:[0,1,2,1],time:Date.now()-500}];persist()");
assert.equal(pathNow().next.key,'reading');
run("saveLevel('C1')");assert.equal(pathNow().next,undefined);
run("saveLevel('B2');act('tutor');act('clearMemory');act('freshMemory')");
run=restart();assert.equal(pathNow().active.length,0);assert.equal(run('state.papers.length'),1);
run(`
 for(const level of C.levels){
  state.level=level;
  for(const key of [...Object.keys(pathTargets),'usage0','usage1','usage2','usage3']){
   const t={key,stage:1,label:focusLabel(key,level)};
   const step=courseTask(t,2,240);
   assert.ok(step.override.prompt&&step.title&&step.override.focusKey===key);
   assert.ok(!step.override.prompt.includes('undefined'));
   if(step.override.unit)assert.ok(Murphy[step.override.unit-1]);
  }
 }
 state.level='C1';state.journal.since=0;state.papers=[];
 const sampleDays=Array.from({length:6},(_,i)=>({time:Date.now()-i*86400000,level:'C1',mode:'live',provider:i%2?'google':'nvidia',ai:{usable:true,confidence:'medium',levels:{accuracy:i<3?'C1':'B2'},nextPractice:{skill:'accuracy',quote:'private quote',reason:'private comment'}}}));
 const modelHistory=curriculum({log:sampleDays});
 assert.equal(modelHistory.next.hints,5);
 assert.equal(modelHistory.trends[0].before,'B2');assert.equal(modelHistory.trends[0].after,'C1');
 assert.equal(curriculum({log:[sampleDays[0],sampleDays[0]]}).next.hints,1);
 for(const changed of [{usedHint:true},{edited:true},{memoryUsed:true},{parent:'retry'},{ai:{...sampleDays[0].ai,confidence:'low'}}]){
  assert.equal(curriculum({log:[{...sampleDays[0],...changed}]}).next,undefined);
 }
 assert.equal(focusResult({focusKey:'listening',voice:14,listened:true,listening:{answers:[true,false]}}),'again');
 assert.equal(focusResult({focusKey:'listening',voice:14,listened:true,listening:{answers:[true,true]}}),'good');
 for(const changed of [{usedHint:true},{parent:'retry'},{voice:9},{edited:true}])assert.equal(focusResult({focusKey:'usage0',voice:20,grade:'good',...changed}),'');
 assert.equal(validFocus('__proto__'),false);
 const privateNote={priority:'audience',quote:'private quote',focus:'private focus'};
 state.papers=[{version:42,kind:'writing',level:'C1',text:'private composition',time:Date.now(),notes:privateNote}];
 assert.ok(!/private/.test(conciseMemory(profile(),false)));
 assert.ok(dailyPlan()[2].override.prompt.includes('tone'));
`);
console.log('PASS: spaced curriculum, outcomes, persistence, levels, protected data, reset, local tasks and six-day trends');

run("act('minutes',60);go('practice');act('exams');act('paperForm','2');act('mockListen');act('paperExit')");
run=restart();
assert.equal(run('state.prefs.minutes'),60);
assert.equal(run('state.log.filter(x=>x.turns).length'),0);
assert.equal(run("seenBefore('listening',state.level,2)"),true);
assert.equal(run('dailyPlan().length'),7);
run("act('exams');act('paperForm','2');act('mockListen')");
assert.equal(run('exam.repeat'),true);
run("act('paperExit');go('home');act('tutor');act('freshMemory')");
assert.equal(run('state.journal.seen.length'),0);
assert.equal(run('profile().deck.length'),0);
run("go('home');act('startPlan8');go('settings');savePreferences({callCap:20,reportCap:30,style:'tutor'});act('exams');act('paperForm','3');act('mockListen');act('paperExit')");
run=restart();
assert.equal(run('state.journal.program'),run('C.dayNo(Date.now())'));
assert.equal(run('state.prefs.callCap'),20);assert.equal(run('state.prefs.reportCap'),30);
assert.equal(run("seenBefore('listening',state.level,3)"),true);
assert.equal(run("state.prefs.style"),'tutor');
assert.equal(run("validateBackup(JSON.stringify({...state,log:[]})).journal.program"),run('state.journal.program'));
console.log('PASS: v8 plan, limits, style and Set D exposure after restart');
console.log('PASS: 7.0 restart, longer lesson preference, repeat paper tracking and memory reset');

run("go('settings');act('erase');saveLevel('B1')");
now+=day;
const first=makeRow(960);first.time=now;
run("state.log.unshift("+JSON.stringify(first)+");state.journal.brain.notes=['I need confidence in job interviews.'];state.studio.auto=true;persist()");
now+=day;
run=restart();
assert.ok(run("recallNotes10(profile(),'An office meeting').length"));
assert.ok(!run("conciseMemory(profile(),true)").includes('confidence in job'));
assert.equal(run("brain10().due[0].key"),'past');
run("act('tutor');act('learn10','past');assert.ok(lesson.method10);completed({id:'b'.repeat(32),seconds:70,voice:50,pauses:1});go('home')");
now+=day;run=restart();
run("act('recall10','past');$('blank10').value='wrong';act('grade10')");
assert.equal(run('brain10().due.length'),0);
assert.equal(run('brain10().all[0].fails'),1);
assert.ok(run('brain10().all[0].next!==brain10().all[0].method'));
assert.equal(run("Object.values(brain10().stats).reduce((s,n)=>s+n.n,0)"),1);
run("act('dismiss');act('reportProvider','nvidia');go('practice');act('example10');act('install10');act('dismiss')");
for(const [i,delay] of [1,3,7,14,30,60,90].entries()){
 now+=delay*day;
 run=restart();
 assert.equal(run("brain10().due[0].stage"),i);
 assert.equal(run("state.reportProvider"),"nvidia");
 run("act('recall10','past');$('blank10').value=skills10.past[5][recall10.index][1];act('grade10');act('dismiss')");
 assert.equal(run("brain10().all[0].stage"),i+1);
 assert.equal(run("brain10().all[0].solid"),false);
}
assert.equal(run('state.studio.packs.length'),1);
for(let i=0;i<2;i++){
 now+=day;
 const r=makeRow(961+i);r.time=now;r.prompt='New setting '+i;r.ai.corrections=[];
 r.turns=[{who:'input',text:i?'We visited a small town.':'I missed my train home.'}];
 r.ai.grammarUse=[{key:'past',quote:r.turns[0].text}];
 run("state.log.unshift("+JSON.stringify(r)+");persist()");
}
run=restart();
assert.equal(run("brain10().all[0].solid"),true);
run("state.log[0].memoryUsed=true");assert.equal(run("brain10().all[0].solid"),false);
run("state.log[0].memoryUsed=false");
now+=day;
let relapse=makeRow(965);relapse.time=now;
run("state.log.unshift("+JSON.stringify(relapse)+");persist()");
run=restart();
assert.equal(run('brain10().all[0].stage'),0);
assert.equal(run('brain10().all[0].uses.size'),0);
run("act('tutor');act('freshMemory')");
run=restart();assert.equal(run('brain10().all.length'),0);
assert.equal(run('state.journal.brain.notes.length'),0);
assert.equal(run('state.studio.packs.length'),1);
run("go('settings');act('verify10')");
const beforeVerify=meta;
importing=JSON.stringify(old);run("nativeEvent('backupReady',true)");
assert.ok(run("$('layer').innerHTML.includes('Backup readable')"));
assert.equal(run("importData"),null);assert.equal(meta,beforeVerify);
console.log('PASS: 10.0 delayed reviews through 90 days, method adjustment, recall distinct from independent use, recurrence, private note matching and reset across restarts');

now+=3*day;bridge.exists=()=>true;
bridge.offlineEnglish=()=>true;
run=restart();
run(`
act('erase');saveLevel('B1');googleReady=nvidiaReady=true;
state.reportProvider='nvidia';state.googleText='gemini-test';state.saveAudio=true;
state.captionModel='gemini-captions-live';state.transcriptionModel='gemini-audio';
begin('topic');lesson.prep=0;act('start');
const a20='a'.repeat(32),b20='b'.repeat(32);
nativeEvent('started',{id:a20,seconds:0});
nativeEvent('caption20',{id:a20,text:"I walk there yesterday"});
assert.equal(caption20,'I walk there yesterday');
nativeEvent('stopped',{id:a20,caption:'I walk there yesterday',seconds:45,voice:36,pauses:3});
assert.equal(item.keep,true);
act('audio20');assert.match($('layer').innerHTML,/Send recording/);
assert.match($('layer').innerHTML,/gemini-audio/);assert.doesNotMatch($('layer').innerHTML,/gemini-test/);
state.transcriptionModel='changed-audio';act('confirmAudio20');assert.equal(busy,'');
state.transcriptionModel='gemini-audio';act('audio20');
act('confirmAudio20');
nativeEvent('transcript20',{id:a20,text:'I walk there yesterday.',sound:'Stress the first syllable.',segments:[{at:0,start:0}]});
assert.ok(!busy);assert.equal(item.caption,'I walk there yesterday.');assert.equal(item.captionBy,'Gemini · gemini-audio');
act('reviewWith','nvidia');assert.match($('layer').innerHTML,/I walk there yesterday/);
act('confirmReview','nvidia');
nativeEvent('liveReport',{usable:true,strength:'Time marker',focus:'Past simple',drill:'Tell a story.',levels:{clarity:'C1'},corrections:[{said:'I walk',better:'I walked',tag:'Past simple'}]});
assert.ok(item.ai?.usable);assert.equal(item.ai.levels.clarity,null);
act('done');act('live');act('liveTape20');act('startLive');
const savedId=call.draftId;assert.match(savedId,/^[a-f0-9]{32}$/);
call.active=true;call.since=Date.now()-50000;
call.turns=[{who:'input',text:'My day was good.'},{who:'output',text:'PRIVATE PARTNER'}];call.end();
assert.equal(item.id,savedId);assert.ok(item.audio);act('saveCall');
act('day20');assert.equal(daySelection20.size,2);
act('analyse20');assert.ok(dayRequest20);
assert.match(dayRequest20.blocks[0],/My day was good/);
assert.doesNotMatch(dayRequest20.blocks[0],/PRIVATE PARTNER/);
act('confirmDay20');
nativeEvent('liveReport',{usable:true,focus:'Practise past',strength:'Time word',drill:'Tell the story of last week.',phrases:[{phrase:'get ahead',example:'I will get ahead.'}],corrections:[
 {session:2,quote:'I walk',better:'I walked',tag:'Past simple'},
 {session:1,quote:'I walk',better:'I walked',tag:'Past simple'},
 {session:1,quote:'invention',better:'fake',tag:'Past simple'}]});
assert.ok(reportFor20(day20));assert.equal(reportFor20(day20).parts[0].corrections.length,1);
assert.equal(profile().deck.filter(w=>w.phrase==='get ahead').length,1);
assert.ok(observedPhrases({mode:'topic',time:Date.now()+1,ai:{transcript:'We need to get ahead.'}}).includes('get ahead'));
assert.ok(!more22('part','<b>test</b>','x').includes('<b>test</b>'));
assert.equal(state.log.length,2);
`);
assert.equal(commands.filter(([a])=>a==='transcribe20').length,1);
assert.equal(commands.findLast(([a])=>a==='transcribe20')[1].model,'gemini-audio');
assert.equal(commands.filter(([a])=>a==='liveReview').slice(-2).length,2);
assert.equal(commands.filter(([a])=>a==='liveStart').at(-1)[1].voiceId,run("savedId"));
run=restart();
run(`
go('progress');act('day20');
assert.equal(daySelection20.size,2);
assert.ok(state.log.every(r=>!r.caption&&!r.turns));
const q=dayPayload20();assert.match(q.blocks[0],/I walk/);
assert.ok(reportFor20(day20));assert.equal(state.log.length,2);
const snapshot20=validateBackup(JSON.stringify({...state,log:state.log.map(read20)}));
assert.ok(snapshot20.log.every(r=>!r.audio));assert.equal(snapshot20.journal.days20.length,1);
act('view20',state.log.find(r=>r.mode==='live').id);
assert.equal(item.keep,true);act('editTurn',0);
$('captionEdit').value='I enjoyed my day.';act('applyEdit',0);
assert.ok(!reportFor20(day20));assert.equal(item.turns[0].text,'I enjoyed my day.');
act('done');assert.equal(page,'journal20');
daySelection20=new Set([state.log.find(r=>r.mode==='topic').id]);act('analyse20');
assert.doesNotMatch(dayRequest20.blocks[0],/I enjoyed/);act('confirmDay20');act('cancel');
nativeEvent('liveReport',{usable:true,focus:'late reply',strength:'ignored',drill:'ignore'});assert.ok(!reportFor20(day20));
act('view20',[...daySelection20][0]);act('dropVoice20');act('confirmDrop20');assert.equal(item.audio,false);
assert.equal(item.caption,'I walk there yesterday.');
`);
console.log('PASS: 20.0 microphone opt-in, offline captions, Gemini transcript, private daily selection, grounded corrections, persistence, editing, cancellation and audio deletion');

run=restart();
run(`
go('home');googleReady=true;begin('topic');lesson.prep=0;
act('cloud20');assert.equal(cloudChoice20,null);
assert.equal(state.captionModel,'gemini-captions-live');assert.equal(state.transcriptionModel,'gemini-audio');
assert.match($('layer').innerHTML,/gemini-captions-live/);
act('agreeCloud20','different-model');assert.equal(cloudChoice20,null);
act('agreeCloud20',state.captionModel);act('start');const stream=captionSocket20;
assert.ok(stream&&stream.test);
nativeEvent('live',{id:stream.id,type:'token',data:'auth_tokens/one'});
stream.socket.onopen();
assert.equal(stream.socket.setup.realtimeInputConfig.automaticActivityDetection.disabled,true);
assert.equal(stream.socket.setup.tools,undefined);assert.equal(stream.socket.setup.model,'models/gemini-captions-live');
const events=[];stream.socket.send=x=>events.push(JSON.parse(x));
stream.receive({setupComplete:{}});
assert.ok(events[0].realtimeInput.activityStart);
const id='e'.repeat(32);
nativeEvent('started',{id,seconds:0,voice:0});
nativeEvent('pcm20',{id:stream.id+1,data:'bad'});
nativeEvent('pcm20',{id:stream.id,data:'first'});
assert.equal(events.length,2);assert.equal(events[1].realtimeInput.audio.data,'first');
stream.receive({serverContent:{inputTranscription:{text:'Today I '},outputTranscription:{text:'ignore me'}}});
assert.equal(caption20,'Today I');
act('finish');
nativeEvent('stopped',{id,seconds:65,voice:41,pauses:1});
assert.ok(events.at(-1).realtimeInput.activityEnd);
stream.receive({serverContent:{inputTranscription:{text:'walked home.',finished:true},turnComplete:true}});
assert.equal(page,'report');assert.equal(item.caption,'Today I walked home.');assert.equal(item.captionBy,'Gemini Live · gemini-captions-live');assert.ok(!item.incomplete);
assert.equal(captionSocket20,null);assert.equal(cloudChoice20,null);
act('done');begin('topic');lesson.prep=0;act('start');
assert.equal(captionSocket20,null);
`);
assert.equal(commands.at(-1)[0],'record');
assert.ok(!commands.at(-1)[1].stream20);
console.log('PASS: single-take Live captions consent, no partner text or memory, stale events ignored, final captions drained, next take stays local');

run=restart();
run(`
act('erase');saveLevel('B1');state.saveAudio=true;
act('lab21');act('choosePhone21','0');assert.equal(lesson.phone21,0);
act('start');
const take='8'.repeat(32);
nativeEvent('started',{id:take,seconds:0});
nativeEvent('stopped',{id:take,seconds:3,voice:1,pauses:0});
assert.equal(scoring21,take);
`);
assert.equal(commands.at(-1)[0],'score21');
assert.equal(commands.findLast(x=>x[0]==='record')[1].captions,false);
run(`
nativeEvent('phoneMatch21',{id:'ignored',score:96});
assert.equal(scoring21,take);
nativeEvent('phoneMatch21',{id:take,target:0,score:79,votes:5,start:350,end:830,ipa:"ʃɪp"});
assert.equal(item.match21.score,79);
const shortRow={...item,seconds:.45,voice:.3,keep:false,audio:false};
assert.equal(validateBackup(JSON.stringify({...defaults(),log:[shortRow]})).log[0].seconds,.45);
assert.throws(()=>validateBackup(JSON.stringify({...defaults(),log:[{...shortRow,seconds:0}]})));
const withIpa=pronStage(item,'review');
assert.ok(withIpa.includes('Acoustic match estimate · Closer to “ship”'));
assert.ok(withIpa.includes('79% · Practice estimate'));
assert.ok(withIpa.includes('soundStrip21')&&withIpa.includes('>ʃ<')&&withIpa.includes('>ɪ<')&&withIpa.includes('>p<'));
const acousticOnly=pronStage({...item,match21:{...item.match21,ipa:''}},'review');
assert.ok(acousticOnly.includes('Acoustic match estimate · Closer to “ship”'));
assert.ok(acousticOnly.includes('79% · Practice estimate'));
assert.ok(!acousticOnly.includes('soundStrip21'));
assert.equal(cleanMatch21({...item.match21,ipa:'θɪn'}).ipa,'θɪn');
assert.ok(!cleanMatch21({...item.match21,ipa:'<script>'}).ipa);
Device.exists=()=>true;act('focus21');Device.exists=()=>false;
act('done');act('settings');act('withVoices21');act('bundle21');
`);
assert.equal(commands.at(-1)[0],'bundle21');
assert.deepEqual(commands.findLast(x=>x[0]==='play')[1],{id:'8'.repeat(32),speed:.75,from21:350,to21:830});
assert.equal(commands.at(-1)[1].ids.join(),'8'.repeat(32));
run("nativeEvent('backupDone','ok')");
run=restart();
assert.equal(run('state.log[0].match21.score'),79);
assert.equal(run('state.log[0].match21.ipa'),'ʃɪp');
run(`
videoLesson21({shadow:true,start:'01:14',end:'01:18',line:'The train is late.'});
assert.equal(lesson.video21,'01:14 – 01:18');
assert.equal(lesson.text,'The train is late.');
videoLesson21({shadow:false,start:'00:00',end:'00:28',line:'Ignore me.'});
assert.equal(lesson.mode,'topic');assert.equal(lesson.text,'');
`);
const folder='voices-'+'c'.repeat(32);
bridge.stagedAudio=()=>JSON.stringify({folder,ids:[makeRow(0).id]});
importing=JSON.stringify(old);
run("act('import');nativeEvent('backupReady',true);assert.equal(importData.log.filter(r=>r.keep).length,1);act('dismiss')");
assert.equal(commands.at(-1)[0],'discardBundle21');
assert.equal(rows.size,1);
importing=JSON.stringify(old);
run("act('import');nativeEvent('backupReady',true);act('restore')");
assert.equal(lastAction,'replace');
assert.equal(JSON.parse(meta).voiceSet21,folder);
assert.equal(JSON.parse(rows.get(makeRow(0).id)[2]).keep,true);
run=restart();
assert.equal(run('state.log.filter(r=>r.keep&&r.audio).length'),1);
bridge.stagedAudio=()=>JSON.stringify({folder,ids:['f'.repeat(32)]});
run("assert.throws(()=>attachBackup21({log:[]}))");
console.log('PASS: offline sound check, replay history, video shadow and summary, cancelled and confirmed audio restore, unmatched audio rejection');

now+=day;
run=restart();
run(`
act('erase');saveLevel('B1');googleReady=true;
state.reportProvider='google';state.googleText='gemini-test';state.saveAudio=true;
begin('topic');lesson.prep=0;act('start');
const sample22='Timing was very important for our team.',id22='f'.repeat(32);
nativeEvent('started',{id:id22,seconds:0});
nativeEvent('stopped',{id:id22,caption:sample22,seconds:45,voice:36,pauses:3});
act('reviewWith','google');act('confirmReview','google');
nativeEvent('liveReport',{usable:true,strength:'Clear point',focus:'Explain why',drill:'Give a reason.',phrases:[]});
assert.equal(item.ai.phrases[0],'crucial');
const firstReview=JSON.stringify(item);
act('reviewWith','google');assert.match($('layer').innerHTML,/Temporary second opinion/);
act('confirmReview','google');
nativeEvent('liveReport',{usable:true,focus:'Try another link',strength:'Clear',drill:'Say it again.'});
assert.match($('layer').innerHTML,/Try another link/);
assert.equal(JSON.stringify(item),firstReview);act('dismiss');
assert.equal(item.ai.phraseDetails[0].source,'very important');
act('findWords22');assert.ok(wordJob22);act('dismiss');assert.equal(wordJob22,null);
act('findWords22');act('sendWords22');
`);
const [command22,request22]=commands.at(-1);
assert.equal(command22,'liveReview');assert.equal(request22.vocabulary22,true);
assert.equal(request22.model,'gemini-test');assert.equal(request22.provider,'google');
assert.deepEqual(JSON.parse(request22.text),{level:'B1',learner:'Timing was very important for our team.'});
assert.ok(!request22.audio&&!request22.fallbacks);
run(`
nativeEvent('liveReport',{focus:'Overwrite',phrases:[
 {source:'invented quote',phrase:'essential',meaning:'Needed',example:'Timing is essential.'},
 {source:'very important',phrase:'vital',example:'Timing is vital.'},
 {phrase:'Vital',example:'Duplicate.'}]});
assert.equal(item.ai.focus,'Explain why');assert.equal(item.ai.phrases.length,3);
assert.equal(item.ai.phraseDetails[1].source,'');assert.equal(item.ai.phraseDetails[2].source,'very important');
assert.equal(wordRows22(item)[0].phrase,'essential');assert.equal(wordRows22(item)[0].index,1);
assert.equal(validateBackup(JSON.stringify(state)).log[0].ai.phraseDetails[1].meaning,'Needed');
act('done');
`);
now+=day;
run=restart();
run(`
const idx22=profile().deck.findIndex(w=>w.phrase==='essential');
assert.ok(idx22>=0);assert.equal(profile().deck[idx22].meaning,'Needed');
act('bank22');act('recall',idx22);assert.match($('layer').innerHTML,/wordQuiz33/);
assert.match($('layer').innerHTML,/wordLive33/);
const guided={mode:'vocab',text:'essential',ai:{transcript:'Timing is essential.'},time:Date.now()};
guided.spoken=observedPhrases(guided);
assert.equal(guided.spoken[0],'essential');
assert.equal(wordStage({stage:0},usageByPhrase([guided]).get('essential')),'Applied');
assert.equal(usageByPhrase([guided]).get('essential').days.size,0);
`);
console.log('PASS: 22.0 local suggestions, vocabulary consent, quote checks, recovery, backup, restart and guided practice');

const cues=[];
bridge.feel=(...args)=>cues.push(args);
run=restart();
run(`act('erase');saveLevel('B1');feel('connected');act('cuePref','sounds');feel('ended');act('cuePref','haptics');feel('correct');`);
assert.deepEqual(cues,[['connected',true,true],['ended',false,true]]);
run=restart();
run(`assert.equal(state.prefs.haptics,false);assert.equal(state.prefs.sounds,false);
act('cuePref','sounds');act('cuePref','haptics');
const steps=dailyPlan().map((s,i)=>({slot:i,mode:'topic',level:'B1',planned:60,seconds:60,voice:48,time:Date.now(),id:String(i+1).repeat(32),prompt:'Test',ai:null}));
for(const row of steps){state.log.unshift(row);assert.equal(lessonCue(row),true)}
`);
assert.deepEqual(cues.slice(2).map(c=>c[0]),['step','step','step','done']);
console.log('PASS: cue switches, restart and lesson milestones');

run(`
const now22=Date.now(),review22={mode:'topic',time:now22,ai:{transcript:'Yesterday I walked home.'},speech:{pace:119}};
state.log=[];
assert.equal(progressSince22(review22),'');
state.log=[120,110,140].map((pace,i)=>({mode:'topic',time:now22-i-1,speech:{pace},ai:{usable:true,corrections:[{said:'I walk',better:'I walked'}],phrases:[]}}));
assert.match(progressSince22(review22),/median 120 wpm/);
assert.match(progressSince22(review22),/Earlier correction/);
assert.doesNotMatch(progressSince22({...review22,ai:{transcript:'I stayed home.'}}),/Earlier correction/);
assert.equal(progressSince22({...review22,edited:true}),'');
const priorRecallId='c'.repeat(32);
state.journal.reviews=[{key:priorRecallId+':0',stage:1,day:C.dayNo(now22)-2,due:C.dayNo(now22)}];
state.log=[{id:priorRecallId,mode:'topic',time:now22-86400000,ai:{usable:true,corrections:[],phrases:['call ahead']}}];
assert.match(progressSince22({mode:'topic',time:now22,spoken:['Calling ahead!'],ai:{transcript:'We always call ahead before visiting.'}}),/Previously reviewed and used here · “call ahead”/);
state.journal.reviews=[];
state.log=[];
`);

run(`
assert.ok(patterns22.length>=60);
assert.equal(patternById22.size,patterns22.length);
assert.equal(patternById22.get(2)[1],'exhausted');
assert.ok(!patternById22.has(8));
for(const [word,phrase,meaning,example,level] of patterns22){
 assert.ok(meaning&&example.toLowerCase().includes(phrase)&&C.levels.includes(level),phrase);
 assert.equal(matchingWords22({caption:word})[0].row[1],phrase);
}
assert.equal(matchingWords22({caption:'I think a lot of people are very good, for example.'}).length,0);
assert.equal(matchingWords22({caption:'A very big difference.'}).length,1);
assert.equal(matchingWords22({mode:'live',turns:[{who:'output',text:'very tired'}]}).length,0);
`);

run=restart();
run("go('home')");
const priorCount22=commands.length;
run(`
googleReady=false;
state.googleText='existing-choice';state.reportProvider='nvidia';
act('recommended22');assert.match($('layer').innerHTML,/gemini-3.1-flash-lite/);
act('dismiss');assert.equal(state.googleText,'existing-choice');assert.equal(state.reportProvider,'nvidia');
act('recommended22');act('applyRecommended22');
assert.equal(state.reportProvider,'google');
assert.equal(selectedModel('live'),LIVE_MODEL);assert.equal(selectedModel('captions'),LIVE_MODEL);
assert.equal(selectedModel('google'),'gemini-3.1-flash-lite');
assert.equal(selectedModel('transcription'),'gemini-3.1-flash-lite');
`);
assert.deepEqual(commands.slice(priorCount22).map(x=>x[0]),['googleKey']);
run=restart();run("assert.equal(state.transcriptionModel,'gemini-3.1-flash-lite')");
console.log('PASS: recommended setup, cancel, no provider requests and persisted choices');

run(`
googleReady=true;
state.liveModel='existing-live';state.googleText='my-model';state.reportFallbacks=[{provider:'google',model:'old'}];
const fb=JSON.stringify(state.reportFallbacks);
act('recommended22');act('importPreset');nativeEvent('modelList',{rows:[{id:LIVE_MODEL,known:true,live:true}]});
assert.match($('layer').innerHTML,/unavailable/);
act('applyRecommended22');assert.equal(state.googleText,'my-model');assert.equal(state.liveModel,LIVE_MODEL);
assert.equal(JSON.stringify(state.reportFallbacks),fb);assert.ok(googleReady);
`);
assert.equal(commands.at(-1)[0],'googleModels');

bridge.exists=()=>true;
run=restart();
run(`
act('erase');saveLevel('B1');googleReady=true;state.saveAudio=true;state.transcriptionModel='gemini-audio';
begin('topic');lesson.prep=0;act('start');
const tId='d'.repeat(32);
nativeEvent('started',{id:tId,seconds:0});
nativeEvent('stopped',{id:tId,caption:'Today I walked to the market and talked to friends.',seconds:90,voice:70,pauses:2});
assert.doesNotMatch($('app').innerHTML,/Get a coaching report/);
assert.doesNotMatch($('app').innerHTML,/id="text20"/);
assert.match($('app').innerHTML,/Check all skills with audio/);
act('sendGoogleAudio');assert.match($('layer').innerHTML,/Google · gemini-audio/);assert.match($('layer').innerHTML,/fluency, clarity, accuracy, range, coherence/);
act('analyseGoogle');
`);
assert.equal(commands.at(-1)[0],'analyse');
assert.equal(commands.at(-1)[1].provider,'google');
assert.equal(commands.at(-1)[1].model,'gemini-audio');
assert.equal(commands.at(-1)[1].context.mode,'topic');
run(`
nativeEvent('result',{
 _provider:'google',_model:'gemini-audio',usable:true,
 transcript:'Today I walked to the market and talked to friends.',
 strength:'Clear story.',focus:'Add more detail.',drill:'Tell another story.',
 corrections:[{said:'talked to friends',better:'spoke with friends',tag:'Vocabulary'}],
 levels:{fluency:'B1',clarity:'B1',accuracy:'B1',range:'B1',coherence:'B1',interaction:null},
 confidence:'medium',
 pronunciation:[{target:'walked',observation:'Clear final sound.',practice:'I walked home.'}]
});
assert.equal(item.provider,'google');assert.equal(item.reportModel,'gemini-audio');assert.equal(item.textReview20,false);
assert.match(item.ai.promptVersion,/^audio-/);
assert.equal(item.ai.levels.fluency,'B1');assert.equal(item.ai.levels.clarity,'B1');assert.equal(C.estimate(item),'B1');
assert.match($('app').innerHTML,/Gemini · gemini-audio · Audio review/);

begin('shadow',{seconds:60,override:{heading:'Short and long vowels',text:'The ship carried six sheep.',prompt:'Listen once, then echo the line.',soundKey:'Short and long vowels',hint:[]}});
lesson.prep=0;act('start');
const sId='e'.repeat(32);
nativeEvent('started',{id:sId,seconds:0});
nativeEvent('stopped',{id:sId,seconds:18,voice:12,pauses:0});
assert.doesNotMatch($('app').innerHTML,/Get a coaching report/);
assert.doesNotMatch($('app').innerHTML,/id="text20"/);
assert.match($('app').innerHTML,/data-phase="checking"/);
assert.match($('app').innerHTML,/Checking sounds…/);
assert.equal(shadowZipaBusy21,sId);
assert.doesNotMatch($('app').innerHTML,/Check with Gemini audio|Live coaching/);
nativeEvent('delivery39',{id:sId,pitch:[0,110,150,190,150,120]});
assert.match(pronPitchPanel21(item),/┄ You/);
act('reference39');
nativeEvent('reference39',{id:sId,pitch:[120,140,130,110]});
assert.match(pronPitchPanel21(item),/━ Coach/);
act('chunk39','0'); `);assert.equal(commands.at(-1)[1].offline31,true);run(`
act('word39','1');assert.match($('layer').innerHTML,/Practise/);act('dismiss');
assert.equal(shadowZipaBusy21,sId);
nativeEvent('shadowIpa21',{id:sId,ipa:'ʃɪp',truncated:false,clips:[[100,550]]});
assert.match($('app').innerHTML,/data-a="loop39"[^>]*>.*ʃɪp/);
act('loop39','0'); `);assert.equal(commands.at(-1)[1].to21,550);run(`
act('coach21');
assert.match($('app').innerHTML,/Pronunciation/);
assert.match($('app').innerHTML,/data-v="twisters"/);
assert.match($('app').innerHTML,/data-v="free"/);
act('custom39');assert.match($('app').innerHTML,/Free practice/);
$('pronFreeInput').value='Try a new sentence.';act('pronStart','free:start');
assert.equal(lesson.text,'Try a new sentence.');
assert.match($('app').innerHTML,/pronRecord/);
act('history',sId);
act('sendGoogleAudio');assert.match($('layer').innerHTML,/target sentence/);
act('analyseGoogle');
`);
assert.equal(commands.at(-1)[0],'analyse');
assert.equal(commands.at(-1)[1].provider,'google');
assert.equal(commands.at(-1)[1].context.mode,'shadow');
assert.equal(commands.at(-1)[1].context.text,'The ship carried six sheep.');
run(`
nativeEvent('result',{
 _provider:'google',_model:'gemini-audio',usable:true,
 heard_transcript:'The ship carried six sheep.',
 strength:'Clear consonant endings on carried.',
 targets:[{word:'sheep',observed:'slightly short vowel',target_sound_or_stress:'/i:/ long vowel',drill:'six sheep slowly'}],
 chunk_drill:'six SHEEP — slowly three times',
 overall_score:null,confidence:'medium'
});
assert.equal(item.ai.shadow,true);
assert.equal(item.ai.heard_transcript,'The ship carried six sheep.');
assert.equal(item.ai.targets.length,1);
assert.equal(item.ai.overall_score,null);
assert.equal(item.ai.phrases.length,0);
assert.match($('app').innerHTML,/Target vs what Gemini heard/);
assert.match($('app').innerHTML,/six SHEEP — slowly three times/);
assert.match($('app').innerHTML,/slightly short vowel/);
assert.doesNotMatch($('app').innerHTML,/Grammar ·/);
act('speakShadowChunk');
`);
assert.equal(commands.at(-1)[0],'speak');
assert.equal(commands.at(-1)[1].text,'six SHEEP — slowly three times');
run(`act('speakShadowTarget','0')`);
assert.equal(commands.at(-1)[0],'speak');
assert.equal(commands.at(-1)[1].text,'sheep');
run(`
const savedBackup=JSON.stringify({...state,sharing:undefined,allowCredits:false,log:state.log.map(r=>({...read20(r),audio:false,keep:false}))});
const restored=validateBackup(savedBackup);
const restoredTopic=restored.log.find(r=>r.id===tId);
const restoredShadow=restored.log.find(r=>r.id===sId);
assert.equal(restoredTopic.provider,'google');
assert.equal(restoredTopic.ai.levels.fluency,'B1');
assert.equal(restoredShadow.provider,'google');
assert.equal(restoredShadow.ai.shadow,true);
assert.equal(restoredShadow.ai.heard_transcript,'The ship carried six sheep.');
assert.equal(restoredShadow.ai.chunk_drill,'six SHEEP — slowly three times');
assert.equal(restoredShadow.ai.targets[0].word,'sheep');

act('sendGoogleAudio');act('analyseGoogle');
nativeEvent('result',{_provider:'google',_model:'gemini-audio',usable:false,focus:'Record again, closer to the microphone, saying the full sentence.'});
assert.equal(item.ai.usable,false);
assert.match($('app').innerHTML,/Try audio feedback again/);
`);
bridge.exists=()=>false;
console.log('PASS: Gemini full-audio Surprise Me, Shadowing pronunciation coach, TTS and backup restore');

// A failed second recording review is temporary, including after a cold launch.
bridge.exists=()=>true;
run(`
assert.equal(previousAudio22().ai.targets[0].word,'sheep');
assert.match($('app').innerHTML,/Back to saved report/);
act('savedAudio22');assert.equal(item.ai.usable,true);
`);
run=restart();
run(`
act('history','e'.repeat(32));assert.equal(item.ai.targets[0].word,'sheep');
act('done');act('erase');saveLevel('B1');googleReady=true;state.saveAudio=true;state.transcriptionModel='gemini-audio';
begin('topic');lesson.prep=0;act('start');
const originalId='1'.repeat(32);
nativeEvent('started',{id:originalId,seconds:0});
nativeEvent('stopped',{id:originalId,seconds:70,voice:55,pauses:1});
const answerSample={usable:true,transcript:'I go yesterday. It was very cold and I was very tired.',
 strength:'Clear story',focus:'Use past tense',drill:'Talk about yesterday.',_provider:'google',_model:'gemini-audio',
 corrections:[{tag:'Past simple',said:'I go yesterday',better:'I went yesterday',why:'Finished time.'},
 {tag:'Naturalness',said:'very tired',better:'exhausted',why:'Optional alternative.'}],
 phrases:[{phrase:'head home',example:'I headed home.'}]};
function reviewAudio(v){act('sendGoogleAudio');act('analyseGoogle');nativeEvent('result',v)}
reviewAudio(answerSample);
assert.equal(item.ai.phrases.length,3);
assert.ok(item.ai.phrases.includes('exhausted')&&item.ai.phrases.includes('freezing'));
assert.equal(item.ai.phraseDetails[1].local,true);
assert.doesNotMatch(correctionPanel(item),/Optional wording/);
assert.equal(correctionPanel(item).split('class="said"').length,1);
assert.equal(C.errors(state).length,1);
assert.equal(sessionChapters([item.ai.corrections[1]]).length,0);
gradePhrase(profile().deck.findIndex(w=>w.phrase==='head home'),'good');
const keyBefore=JSON.stringify(state.journal.reviews),beforeSample=JSON.stringify(item);
const updatedReport={...answerSample,focus:'Add a detail.',phrases:['go for a walk','Head home']};
`);
fail=true;
run(`
reviewAudio(updatedReport);
assert.equal(JSON.stringify(item),beforeSample);
assert.equal(JSON.stringify(state.journal.reviews),keyBefore);
`);
fail=false;
run(`
reviewAudio({...updatedReport,drill:''});
assert.equal(JSON.stringify(state.log[0]),beforeSample);
goBack();assert.equal(item.ai.focus,'Use past tense');
reviewAudio(updatedReport);
assert.equal(item.ai.focus,'Add a detail.');
assert.equal(profile().deck.find(w=>w.phrase==='Head home').stage,1);
assert.equal(profile().deck.find(w=>w.phrase==='go for a walk').stage,0);
assert.equal(state.journal.reviews[0].key,originalId+':1');
reviewAudio({...updatedReport,phrases:['catch a train']});
assert.equal(profile().deck.find(w=>w.phrase==='Head home').stage,1);
`);
run=restart();
const repeatStart=commands.length;
run(`
act('history','1'.repeat(32));
assert.equal(profile().deck.find(w=>w.phrase==='Head home').stage,1);
act('repeatFix22',0);assert.equal(lesson.text,'I went yesterday');assert.equal(lesson.usedHint,true);
act('start');const guidedId='2'.repeat(32);
nativeEvent('started',{id:guidedId,seconds:0});
assert.match($('app').innerHTML,/I went yesterday/);
nativeEvent('stopped',{id:guidedId,seconds:8,voice:6,pauses:1,caption:'I went yesterday!'});
assert.match($('app').innerHTML,/transcript matches the target/);
assert.equal(attemptGrade(item),'');
assert.match(repeatResult22({...item,caption:''}),/Add a transcript/);
assert.match(repeatResult22({...item,caption:'I go yesterday'}),/wording differs.*I went yesterday/);
assert.match(repeatResult22({...item,text:'I have been working from home',caption:'I have been working at home'}),/working from home/);
assert.match(repeatResult22({...item,incomplete:true}),/Only part/);
assert.ok(guidedFix22(validateBackup(JSON.stringify({...state,log:[item]})).log[0]));
act('independent22');assert.equal(lesson.text,'');assert.ok(!lesson.parent&&!lesson.usedHint);
act('start');const freshId='3'.repeat(32);
nativeEvent('started',{id:freshId,seconds:0});
nativeEvent('stopped',{id:freshId,seconds:18,voice:12,pauses:1});
act('gradeTake','good');assert.match(attemptGrade(item),/Next review in 3 days/);
`);
assert.ok(commands.slice(repeatStart).every(([a])=>!['analyse','liveReview','transcribe20'].includes(a)));
run(`
{
const dayMs=86400000,startTime=Date.now()-45*dayMs;
const fixSample={tag:'Past simple',said:'I go yesterday',better:'I went yesterday'};
const sourceSample={mode:'topic',time:startTime,ai:{usable:true,corrections:[fixSample],phrases:[]}};
const log=[sourceSample],skillSample=()=>C.errors({log})[0];
assert.equal(skillSample().due,C.dayNo(startTime)+1);
for(const [offset,wait] of [[1,3],[4,7],[11,14]]){
 log.unshift({repair:'past tense',time:startTime+offset*dayMs,voice:10,grade:'good'});
 assert.equal(skillSample().due,C.dayNo(startTime+offset*dayMs)+wait);
}
assert.equal(skillSample().wins,3);
log.unshift({repair:'past tense',time:startTime+12*dayMs,voice:10,grade:'good',parent:'2'.repeat(32)});
assert.equal(skillSample().due,C.dayNo(startTime+25*dayMs));
log.unshift({repair:'past tense',time:startTime+26*dayMs,voice:10,grade:'again'});
assert.equal(skillSample().wins,0);assert.equal(skillSample().due,C.dayNo(startTime+27*dayMs));
state.log=[{...sourceSample,time:startTime+5*dayMs,ai:{usable:true,corrections:[],phrases:[]}},sourceSample];
const reuseSample={mode:'live',time:Date.now(),turns:[{who:'input',text:'I went yesterday.'}]};
assert.match(progressSince22(reuseSample),/Earlier correction/);
assert.equal(progressSince22({...reuseSample,turns:[...reuseSample.turns,{who:'output',text:'I went yesterday.'}]}),'');
assert.equal(progressSince22({...reuseSample,parent:'1'.repeat(32)}),'');
assert.equal(progressSince22({...reuseSample,ai:{corrections:[fixSample]}}),'');
}
`);
bridge.exists=()=>false;
console.log('PASS: guided repetition, optional wording, personal vocabulary, spaced recall, evidence and safe re-evaluation');
run=restart();
bridge.grammarInstruction=()=>'GRAMMAR_PROMPT';
run(`
state.googleText='gemini-text';state.transcriptionModel='gemini-audio';
assert.equal(ESL_TOPICS.length,73);assert.equal(ESL_GRAMMAR.length,46);assert.equal(ESL_ALL.length,119);
assert.equal(ESL_TOPIC_CATEGORIES.length,7);assert.equal(ESL_GRAMMAR_CATEGORIES.length,6);
for(const t of ESL_ALL){
 assert.ok(t.id&&t.title&&t.questions.length>0);
 assert.ok((t.kind==='grammar'?ESL_GRAMMAR_CATEGORIES:ESL_TOPIC_CATEGORIES).includes(t.category));
}
act('go','home');act('live');
assert.equal(activeEslTopic23(),null);
assert.doesNotMatch($('app').innerHTML,/ESL Topics \\(73\\)|Grammar \\(46\\)/);
assert.ok($('app').innerHTML.includes(C.scenes[state.goal][liveScene]));
act('mode','conversation');
act('liveGear');
assert.match($('layer').innerHTML,/ESL Topics \\(73\\)/);
assert.match($('layer').innerHTML,/Grammar \\(46\\)/);
assert.match($('layer').innerHTML,/id="liveQs23"/);
assert.doesNotMatch($('layer').innerHTML,/Gemini adapts to what you say/);
act('dismiss');
act('liveKind23','grammar');
assert.equal(activeEslTopic23().kind,'grammar');
act('browseLive23');
act('browseCat23',ESL_GRAMMAR_CATEGORIES[1]);
const secondCond=ESL_GRAMMAR.find(t=>t.category===ESL_GRAMMAR_CATEGORIES[1]&&t.questions.length>=2);
liveQuery23=secondCond.title.slice(0,6);
$('liveBrowserBody23').innerHTML=liveBrowserBody23();
assert.ok($('liveBrowserBody23').innerHTML.includes(secondCond.title));
act('pickTopic23',secondCond.id);
assert.equal(ensureLiveItem23().id,secondCond.id);
act('pickQ23',1);
assert.equal(activeEslTopic23().questions[0],secondCond.questions[1]);
assert.ok(liveScreen().includes(esc(secondCond.questions[1])));
const beforeShuffle=ensureLiveItem23().id;
act('nextScene');
if(pool23('grammar',liveCat23).length>1)assert.notEqual(ensureLiveItem23().id,beforeShuffle);
act('pickTopic23',secondCond.id);
act('pickQ23',1);
state.level='B1';liveLevel='B1';
act('startLive');
call.connect('auth_tokens/gram');call.socket.onopen();
const gramSys=call.socket.setup.systemInstruction.parts[0].text;
assert.ok(gramSys.includes('strictly scripted ESL grammar Q&A'));
assert.ok(gramSys.includes('Do NOT invent'));
assert.ok(gramSys.includes('Do NOT adapt'));
assert.ok(!gramSys.includes('Match their conversational energy'));
assert.ok(gramSys.includes('ONE AT A TIME'));
assert.ok(gramSys.includes(secondCond.title));
assert.ok(gramSys.includes(secondCond.questions[1]));
assert.ok(!gramSys.split(untrustedTag)[0].includes(secondCond.title));
assert.equal(call.lesson.eslTopic.kind,'grammar');
call.socket.onmessage({data:JSON.stringify({setupComplete:{}})});
nativeEvent('live',{id:call.id,type:'ready',data:true});
assert.match(call.socket.sent.at(-1).realtimeInput.text,/Ask only the first question from the questions list verbatim now/);
call.socket.onmessage({data:JSON.stringify({serverContent:{outputTranscription:{text:secondCond.questions[1]},turnComplete:true}})});
act('clarify','next');
assert.match(call.socket.sent.at(-1).realtimeInput.text,/ask question 2 from the supplied array verbatim now/);
call.turns=[
 {who:'output',text:'Partner: '+secondCond.questions[1]},
 {who:'input',text:'learner answer '.repeat(34)+'If I have more time I would travel abroad every single year with friends.'}
];
act('finishCall');
assert.ok(!call.socket.sent.some(m=>m.realtimeInput?.text?.includes('closing recap')));
call.end();
assert.equal(item.esl23.kind,'grammar');
assert.equal(item.esl23.id,secondCond.id);
assert.match($('app').innerHTML,/Get grammar feedback/);
assert.doesNotMatch($('app').innerHTML,/Check all 6 skills with audio/);
act('reviewWith','google');
assert.equal(consent.grammar23,true);
assert.match($('layer').innerHTML,/GRAMMAR_PROMPT/);
assert.doesNotMatch(reviewText(item),/Gemini listening notes/);
act('confirmReview','google');
`);
assert.equal(commands.at(-1)[0],'liveReview');
assert.equal(commands.at(-1)[1].grammar23,true);
run(`
nativeEvent('liveReport',{usable:true,_provider:'google',_model:'gemini-text',
 strength:'Good use of would travel.',focus:'Use past tense after if.',grammar:'Second conditional',
 drill:'Say two things you would do with more free time.',
 corrections:[{tag:'Second conditional',said:'If I have more time',better:'If I had more time',why:'Use past simple in second conditional.'}],
 phrases:[{phrase:'travel abroad',example:'Should be stripped in grammar mode'}],
 wordUse:[{phrase:'travel abroad',quote:'travel abroad',verdict:'fits',why:'Should be stripped'}],
 b2:'If I had more time, I would travel abroad.',
 levels:{accuracy:'B1',range:'B2',coherence:'B1',interaction:'B1',fluency:'B1',clarity:'B1'}});
assert.equal(item.ai.grammarOnly,true);
assert.equal(item.ai.phrases.length,0);
assert.equal(item.ai.wordUse.length,0);
assert.equal(item.ai.b2,'');
assert.equal(item.ai.levels.accuracy,'B1');
assert.equal(item.ai.levels.range,null);assert.equal(item.ai.levels.coherence,null);
assert.equal(item.ai.levels.interaction,null);assert.equal(item.ai.levels.accuracy,'B1');assert.equal(item.ai.levels.fluency,null);assert.equal(item.ai.levels.clarity,null);
assert.match($('app').innerHTML,/Grammar review/);
assert.match($('app').innerHTML,/Grammar focus/);
assert.doesNotMatch($('app').innerHTML,/<h2>Vocabulary<\\/h2>|Check all 6 skills|Should be stripped/);
assert.match(skills(item),/Grammar/);
assert.doesNotMatch(skills(item),/Vocabulary|Coherence|Interaction|Fluency|Clarity/);
const gramRound=validateBackup(JSON.stringify(state));
assert.equal(gramRound.log[0].esl23.kind,'grammar');
assert.equal(gramRound.log[0].ai.grammarOnly,true);
assert.equal(gramRound.log[0].ai.phrases.length,0);
assert.equal(gramRound.log[0].ai.levels.range,null);
`);
bridge.exists=()=>true;
run(`
act('go','home');act('mode','conversation');
act('liveKind23','topic');
const eslTopicItem=ESL_TOPICS.find(t=>t.category==='Work, Education & Money')||ESL_TOPICS[0];
act('pickTopic23',eslTopicItem.id);
if(!state.prefs.liveTape20)act('liveTape20');
assert.equal(state.prefs.liveTape20,true);
act('startLive');
call.connect('auth_tokens/esl');call.socket.onopen();
const topicSys=call.socket.setup.systemInstruction.parts[0].text;
assert.ok(topicSys.includes('strictly scripted ESL Q&A'));
assert.ok(topicSys.includes('Do NOT adapt'));
assert.ok(topicSys.includes(eslTopicItem.title));
call.socket.onmessage({data:JSON.stringify({setupComplete:{}})});
nativeEvent('live',{id:call.id,type:'ready',data:true});
call.turns=[
 {who:'output',text:eslTopicItem.questions[0]},
 {who:'input',text:'I work in a software office and handle challenging projects with teammates every week. '.repeat(6)}
];
call.draftId='9'.repeat(32);
call.end();
assert.equal(item.esl23.kind,'topic');
assert.equal(item.audio,true);assert.equal(item.keep,true);
assert.match($('app').innerHTML,/Check all 6 skills with audio/);
// Missing transcription model on Live report flows smoothly back into audio consent once saved
state.transcriptionModel='';state.googleText='';
act('sendGoogleAudio');
assert.equal(picker.role,'transcription');
$('candidate').value='gemini-audio';act('applyModel');
assert.equal(googleAudioConsent?.id,item.id);
act('dismiss');
// Missing text model on Live report flows smoothly back into reviewConsent once saved
act('pickModel','google');
$('candidate').value='gemini-text';act('applyModel');
assert.equal(consent?.provider,'google');
act('dismiss');
// Unusable draft AI review still allows retry and saves cleanly instead of Second opinion modal
item.ai={usable:false,focus:'Try a longer answer.'};
render();
assert.match($('app').innerHTML,/id="reviewAgain"/);
act('reviewWith','google');
assert.equal(consent.grammar23,false);
act('confirmReview','google');
nativeEvent('liveReport',{usable:true,_provider:'google',_model:'gemini-text',
 strength:'Clear work vocabulary.',focus:'Add concrete examples.',grammar:'Prepositions',
 drill:'Explain one recent project in 60 seconds.',
 corrections:[{tag:'Prepositions',said:'in a software office',better:'at a software company',why:'Company fits better.'}],
 phrases:[{phrase:'handle projects',source:'handle challenging projects',meaning:'manage work',usage:'Work',example:'I handle big projects.'}],
 levels:{accuracy:'B1',range:'B1',coherence:'B1',interaction:'B1',fluency:'C1',clarity:'C1'}});
assert.equal(item.ai.usable,true);
assert.equal($('layer').innerHTML,'');
assert.equal(item.ai.promptVersion,REVIEW_PROMPT_VERSION);
assert.ok($('app').innerHTML.indexOf('id="facts22"')>=0);
assert.ok($('app').innerHTML.indexOf(REVIEW_PROMPT_VERSION)>$('app').innerHTML.indexOf('id="facts22"'));
assert.equal(item.ai.levels.accuracy,'B1');assert.equal(item.ai.levels.fluency,null);assert.equal(item.ai.levels.clarity,null);
assert.match($('app').innerHTML,/Check all 6 skills with audio/);
// Verify audioContext trims oversized Live conversations strictly under Coach.java 9500 limit
const bigCtx=audioContext({...item,turns:Array.from({length:80},(_,i)=>({who:i%2?'input':'output',text:'Long turn '+i+' '+'word '.repeat(80)}))});
assert.ok(JSON.stringify(bigCtx).length<=8800);
act('sendGoogleAudio');
assert.match($('layer').innerHTML,/Check all 6 skills with Gemini/);
const ctxSent=audioContext(item);
assert.equal(ctxSent.esl_topic.id,undefined);
assert.equal(ctxSent.esl_topic.title,eslTopicItem.title);
assert.equal(ctxSent.turns[0].speaker,'Partner');
assert.equal(ctxSent.turns[1].speaker,'Learner');
act('analyseGoogle');
`);
assert.equal(commands.at(-1)[0],'analyse');
assert.equal(commands.at(-1)[1].provider,'google');
run(`
nativeEvent('result',{usable:true,_provider:'google',_model:'gemini-audio',
 transcript:'I work in a software office and handle challenging projects with teammates every week.',
 strength:'Smooth rhythm across work examples.',focus:'Develop a counterpoint on deadlines.',grammar:'Prepositions',
 drill:'Compare remote work and office work.',
 corrections:[{tag:'Prepositions',said:'in a software office',better:'at a software company',why:'More natural collocation.'}],
 phrases:[{phrase:'handle projects',example:'I handle multiple projects.'}],
 pronunciation:[{target:'challenging',observation:'Clear primary stress.',practice:'CHAL-lenging projects'}],
 levels:{accuracy:'B1',range:'B2',coherence:'B1',interaction:'B1',fluency:'B1',clarity:'B2'}});
assert.equal(item.audioReview23,true);
assert.ok(!item.ai.grammarOnly);
assert.equal(item.ai.levels.fluency,'B1');assert.equal(item.ai.levels.clarity,'B2');
assert.match($('app').innerHTML,/Audio \\+ Q&amp;A review/);
assert.match($('app').innerHTML,/Vocabulary/);
assert.match(skills(item),/Fluency/);assert.match(skills(item),/Clarity/);
const fullExport=JSON.stringify({...state,log:state.log.map(r=>compactRows.has(r)?JSON.parse(D.session(r.id)):r)});
const eslRound=validateBackup(fullExport);
assert.equal(eslRound.log[0].esl23.kind,'topic');
assert.equal(eslRound.log[0].audioReview23,true);
assert.equal(eslRound.log[0].ai.levels.fluency,'B1');
assert.equal(eslRound.log[0].ai.levels.clarity,'B2');
assert.equal(eslRound.log[1].esl23.kind,'grammar');
assert.equal(eslRound.log[1].ai.grammarOnly,true);
assert.equal(eslRound.log[1].ai.levels.range,null);
act('repeatLive');
assert.equal(ensureLiveItem23().id,eslTopicItem.id);
begin('topic');
assert.equal(lesson.mode,'topic');
assert.equal(lesson.eslTopic,undefined);
`);
run=restart();
run(`
act('progress');
act('history','9'.repeat(32));
assert.equal(item.esl23.kind,'topic');
assert.equal(item.audioReview23,true);
assert.equal(item.ai.levels.fluency,'B1');
assert.match($('app').innerHTML,/Audio \\+ Q&amp;A review/);
assert.match(skills(item),/Fluency/);
act('progress');
act('history',state.log.find(r=>r.esl23?.kind==='grammar').id);
assert.equal(item.esl23.kind,'grammar');
assert.equal(item.ai.grammarOnly,true);
assert.doesNotMatch($('app').innerHTML,/<h2>Vocabulary<\\/h2>/);
// Level 2 consolidation checks: 4 Practice categories, clean ESL Q&A vs collapsed Live options, liveRoles24, voiceMore & googleExtraModels
go('practice');
assert.deepEqual(practiceCategories.map(c=>c[0]),['speak','pron','grammar','vocab','exams']);
assert.doesNotMatch($('app').innerHTML,/data-a="openCat" data-v="exams"|data-a="studioOpen"|data-a="day20"/);
act('openCat','speak');
assert.match($('app').innerHTML,/data-a="mode" data-v="debate"/);
assert.match($('app').innerHTML,/data-a="liveRoles24"/);
assert.doesNotMatch($('app').innerHTML,/id="lifeLab"|id="soloDrills24"|data-a="path40"/);
assert.match($('app').innerHTML,/<details class="fold" id="speakAssessments"><summary>/);
act('openCat','listen');
assert.equal(page,'coach21');
assert.match($('app').innerHTML,/data-v="twisters"/);
go('practice');
act('openCat','grammar');
assert.doesNotMatch($('app').innerHTML,/Speak with your correction/);
assert.match($('app').innerHTML,/<details class="fold" id="customPacks24"><summary>/);
act('openCat','vocab');
assert.doesNotMatch($('app').innerHTML,/Use an expression/);
assert.match($('app').innerHTML,/data-a="bank22"/);
act('openCat','exams');
assert.match($('app').innerHTML,/<details class="fold" id="extraExams24"><summary>/);
act('mode','conversation');
assert.doesNotMatch($('app').innerHTML,/id="liveGoal"|id="liveStyle"|data-a="coachMode"|data-a="shareCall"/);
act('live');
act('liveGear');
assert.match($('layer').innerHTML,/<details class="fold" id="liveMoreOptions"><summary>/);
act('dismiss');
assert.match($('app').innerHTML,/data-a="liveRoles24"/);
act('liveRoles24');
assert.match($('layer').innerHTML,/Real-world role-plays/);
assert.match($('layer').innerHTML,/Story practice/);
act('dismiss');
act('settings');act('settingsCat','connections');
assert.match($('app').innerHTML,/<details class="fold" id="googleExtraModels"><summary>/);
act('voiceSetup');
assert.match($('layer').innerHTML,/<details class="fold" id="voiceMore"><summary>/);
$('vStyle').value='tutor';$('vVoice').value='Sulafat';$('vAccent').value='';$('vTempo').value='regular';$('vPause').value='auto';$('vReader').value='';$('vRate').value='0.93';act('saveVoice');
assert.equal(state.prefs.style,'tutor');assert.equal(state.prefs.voice,'Sulafat');assert.equal(state.prefs.tempo,'regular');
`);
bridge.exists=()=>false;
delete bridge.grammarInstruction;
console.log('PASS: ESL topics (73) and Grammar (46) live Q&A, grammar-only reviews, 6-skill audio+Q&A, Level 2 consolidation and backup preservation');

// Restore legacy sessions without exclusions, dismiss one disputed quote and
// verify the independently derived counters, including after a cold launch.
const legacyPair=JSON.stringify({...old,log:[makeRow(0),makeRow(1)]});
run('importData=validateBackup('+JSON.stringify(legacyPair)+');act("restore")');
run(`
openSession(state.log[0].id);
assert.equal(item.ai.promptVersion,undefined);
assert.equal(item.ai.dismissedCorrections,undefined);
assert.equal(profile().recurring[0][1].count,2);
assert.equal(brain10().all[0].count,2);
assert.doesNotMatch($('app').innerHTML,/data-a="dismissCorrection"/);
assert.equal(topMistakes36(item).length,0,'recurrence across sessions does not count');
`);
fail=true;
run("act('dismissCorrection','0');assert.equal(item.ai.corrections.length,1);assert.equal(item.ai.dismissedCorrections,undefined)");
fail=false;
run(`
act('dismissCorrection','0');
assert.equal(item.ai.corrections.length,0);
assert.equal(item.ai.dismissedCorrections[0],'i go yesterday');
assert.equal(profile().recurring.length,0);assert.equal(brain10().all[0].count,1);
`);
run=restart();
const disputedBackup=run(`
openSession(state.log[0].id);
assert.equal(item.ai.corrections.length,0);
assert.equal(item.ai.dismissedCorrections[0],'i go yesterday');
JSON.stringify({...state,log:state.log.map(read20)});
`);
run('importData=validateBackup('+JSON.stringify(disputedBackup)+');act("restore")');
run=restart();
run(`
openSession(state.log[0].id);
assert.equal(item.ai.corrections.length,0);
assert.equal(item.ai.dismissedCorrections[0],'i go yesterday');
assert.equal(profile().recurring.length,0);
openSession(state.log[1].id);act('dismissCorrection','0');
assert.equal(brain10().all.length,0);
assert.equal(C.errors(learningState()).length,0);
`);
console.log('PASS: disputed correction rollback, journal reload, backup restore, legacy reports and tutor counts');

// Android passes the profile separately. Fill one page plus one older summary
// so a single-page boot cannot silently erase history or recall grades.
const savedHeader=JSON.parse(meta);
delete savedHeader.log;
bridge.load=()=>JSON.stringify({...savedHeader,indexed:true});
const offsets=[];
let pageSize;
bridge.loadPage=(limit,offset)=>{
 assert.ok(Number.isInteger(limit)&&limit>0&&limit<=1000);
 pageSize??=limit;
 assert.equal(limit,pageSize);
 offsets.push(offset);
 const page=Array.from({length:Math.min(limit,pageSize+1-offset)},(_,i)=>{
  const row=makeRow(offset+i);
  delete row.turns;
  return row;
 });
 return JSON.stringify(page);
};
const beforePaging=updates;
run=restart();
assert.deepEqual(offsets,pageSize===1?[0,1,2]:[0,pageSize]);
assert.equal(run('state.log.length'),pageSize+1);
assert.equal(run('state.log.at(-1).id'),makeId(pageSize));
assert.equal(run('state.log.every(row=>compactRows.has(row))'),true);
assert.equal(updates,beforePaging);
bridge.loadPage=()=>null;
assert.throws(()=>run('loadProfile(Device.load())'));
assert.equal(run('state.log.length'),pageSize+1);
console.log('PASS: paged journal boot preserves older summaries without writing them back');

// Restore normal bridge.loadPage and run unified learner memory checks.
bridge.load=()=>JSON.stringify({...JSON.parse(meta),indexed:true,log:[...rows.values()].map(r=>JSON.parse(r[3])).sort((a,b)=>b.time-a.time)});
delete bridge.loadPage;
run=restart();

// 1. Cross-model tag normalization: variants group into one canonical skill & align with C.skillKey.
{
 const s1={...makeRow(0),id:makeId(901),time:now-day,turns:[{who:'input',text:'I go yesterday to the park.'}],ai:{usable:true,focus:'Past forms',drill:'Tell a story.',strength:'Good flow.',transcript:'',
  corrections:[{tag:'Simple past',said:'I go yesterday',better:'I went yesterday',why:'Finished time.'}],levels:{accuracy:'A2'},phrases:[]}};
 const s2={...makeRow(1),id:makeId(902),time:now-2*day,turns:[{who:'input',text:'She eat lunch at noon.'}],ai:{usable:true,focus:'Verb endings',drill:'Talk about last week.',strength:'Clear pace.',transcript:'',
  corrections:[{tag:'Past tense',said:'She eat lunch',better:'She ate lunch',why:'Past time.'}],levels:{accuracy:'A2'},phrases:[]}};
 const s3={...makeRow(2),id:makeId(903),time:now-3*day,turns:[{who:'input',text:'He go daily to the office.'}],ai:{usable:true,focus:'Agreement',drill:'Describe your team.',strength:'Good examples.',transcript:'',
  corrections:[{tag:'Subject verb agreement',said:'He go daily',better:'He goes daily',why:'Third person singular.'}],levels:{accuracy:'A2'},phrases:[]}};
 const s4={...makeRow(3),id:makeId(904),time:now-4*day,turns:[{who:'input',text:'I bought apple at the shop.'}],ai:{usable:true,focus:'Articles',drill:'Describe a room.',strength:'Clear detail.',transcript:'',
  corrections:[{tag:'a/an/the',said:'I bought apple',better:'I bought an apple',why:'Singular noun.'}],levels:{accuracy:'A2'},phrases:[]}};
 const normBackup=JSON.stringify({...old,log:[s1,s2,s3,s4]});
 run('importData=validateBackup('+JSON.stringify(normBackup)+');act("restore")');
 run(`(()=>{
  assert.equal(C.skillTag('Simple past'),'past tense');
  assert.equal(C.skillTag('Past tense'),'past tense');
  assert.equal(C.skillKey('Simple past'),'past');
  assert.equal(C.skillKey('Past tense'),'past');
  assert.equal(C.skillTag('Subject verb agreement'),'subject-verb agreement');
  assert.equal(C.skillKey('Subject verb agreement'),'agreement');
  assert.equal(C.skillTag('a/an/the'),'articles');
  assert.equal(C.skillKey('a/an/the'),'articles');
  const p=profile();
  assert.equal(p.recurring.length,1);
  assert.equal(p.recurring[0][0],'past tense');
  assert.equal(p.recurring[0][1].count,2);
 })()`);
}

// 2. Multi-session focus stability & fallback priority (recurring -> due brain10 -> last.focus -> level default).
{
 const rec1={...makeRow(0),id:makeId(911),time:now-5*day,turns:[{who:'input',text:'Yesterday I walk home late.'}],ai:{usable:true,focus:'Past simple focus',drill:'Tell a story.',strength:'Good pace.',transcript:'',
  corrections:[{tag:'Past tense',said:'I walk home',better:'I walked home',why:'Yesterday.'}],levels:{accuracy:'A2'},phrases:['run late']}};
 const rec2={...makeRow(1),id:makeId(912),time:now-10*day,turns:[{who:'input',text:'Last night I see him at the station.'}],ai:{usable:true,focus:'Past simple focus',drill:'Tell a story.',strength:'Good pace.',transcript:'',
  corrections:[{tag:'Simple past',said:'I see him',better:'I saw him',why:'Last night.'}],levels:{accuracy:'A2'},phrases:[]}};
 const noisy={...makeRow(2),id:makeId(913),time:now-day,turns:[{who:'input',text:'I want to make a photo of the bridge.'}],ai:{usable:true,focus:'One-off noisy idiom focus',drill:'Use idioms.',strength:'Good tone.',transcript:'',
  corrections:[{tag:'Word choice',said:'make a photo',better:'take a photo',why:'Collocation.'}],levels:{accuracy:'A2'},phrases:[]}};
 const stableBackup=JSON.stringify({...old,log:[noisy,rec1,rec2]});
 run('importData=validateBackup('+JSON.stringify(stableBackup)+');act("restore")');
 run(`(()=>{
  const p=profile();
  assert.match(p.focus,/past tense/i);
  assert.doesNotMatch(p.focus,/One-off noisy idiom focus/);
  // Fallback when recurring is empty: due brain10 beats last.focus.
  const bOnly=computeFocus([],[{key:'articles',tag:'articles'}],{focus:'Latest report focus'},null);
  assert.match(bOnly,new RegExp('articles|a/an/the','i'));
  // Fallback when no recurring and no due brain10: last.focus beats level default.
  const lOnly=computeFocus([],[],{focus:'Latest report focus'},{practice:'Mind final sounds.'});
  assert.equal(lOnly,'Latest report focus');
  // Fallback when none exist: sound practice / level default.
  const dOnly=computeFocus([],[],null,null);
  assert.equal(dOnly,practiceTargets[C.levels.indexOf(state.level)]);
 })()`);
}

// 3. Dismissed corrections exclude skill from recurring, errors, brain10().due, focus, and AI summary (+ avoidRepeating).
{
 const d1={...makeRow(0),id:makeId(921),time:now-2*day,turns:[{who:'input',text:'I go yesterday to work.'}],ai:{usable:true,focus:'Past forms',drill:'Tell a story.',strength:'Good.',transcript:'',
  corrections:[{tag:'Simple past',said:'I go yesterday',better:'I went yesterday',why:'Time.'}],levels:{accuracy:'A2'},phrases:[]}};
 const d2={...makeRow(1),id:makeId(922),time:now-4*day,turns:[{who:'input',text:'He eat early every Sunday.'}],ai:{usable:true,focus:'Past forms',drill:'Tell a story.',strength:'Good.',transcript:'',
  corrections:[{tag:'Past tense',said:'He eat early',better:'He ate early',why:'Time.'}],levels:{accuracy:'A2'},phrases:[]}};
 run('importData=validateBackup('+JSON.stringify(JSON.stringify({...old,log:[d1,d2]}))+');act("restore")');
 run(`(()=>{
  assert.equal(profile().recurring.length,1);
  openSession(state.log[0].id);act('dismissCorrection','0');
  assert.ok(item.ai.dismissedTags.includes('past tense'));
  assert.equal(profile().recurring.length,0);
  openSession(state.log[1].id);act('dismissCorrection','0');
  const p=profile();
  assert.equal(p.recurring.length,0);
  assert.equal(p.errors.length,0);
  assert.equal(brain10().due.length,0);
  assert.doesNotMatch(p.focus,/Practise past tense/i);
  assert.ok(p.dismissedTags.includes('past tense'));
  const cmLive=conciseMemory(p,false),cmReport=conciseMemory(p,true);
  assert.match(cmLive,/avoidRepeating:.*past tense/);
  assert.match(cmReport,/avoidRepeating:.*past tense/);
  assert.doesNotMatch(cmLive,/activeFocus:.*past tense/i);
  assert.equal(p.brief,cmLive);
 })()`);
}

// 4. Phrase matching across punctuation and inflected forms.
run(`(()=>{
 assert.equal(C.normalizePhrase('Running late!'),C.normalizePhrase('run late'));
 assert.equal(normalPhrase('called ahead!'),normalPhrase('call ahead'));
 assert.equal(normalPhrase('missed the bus.'),normalPhrase('miss the bus'));
 const t1=Date.now()-2*86400000,t2=Date.now()-86400000;
 const used=usageByPhrase([
  {id:'${makeId(931)}',time:t1,mode:'live',edited:false,usedHint:false,parent:'',turns:[{who:'input',text:'I am running late! I called ahead yesterday.'}],spoken:['run late','call ahead']},
  {id:'${makeId(932)}',time:t2,mode:'live',edited:false,usedHint:false,parent:'',turns:[{who:'input',text:'We missed the bus again.'}],spoken:['miss the bus']}
 ]);
 assert.equal(used.get(normalPhrase('run late')).contexts.size,1);
 assert.equal(used.get(normalPhrase('call ahead')).contexts.size,1);
 assert.equal(used.get(normalPhrase('miss the bus')).contexts.size,1);
})()`);

// 5. memorySnapshot persistence, paginated log accuracy, old-backup rebuild, privacy (no brain.notes / transcripts), and payload budget.
{
 const rawSecret='PRIVATE_TRANSCRIPT_SHOULD_NOT_LEAK';
 const noteSecret='SECRET_USER_NOTE_DO_NOT_LEAK';
 const snapRows=[
  {...makeRow(0),id:makeId(941),time:now-day,turns:[{who:'input',text:rawSecret+' I go there yesterday.'}],ai:{usable:true,focus:'Past simple',drill:'Describe yesterday.',strength:'Clear.',transcript:rawSecret,
   corrections:[{tag:'Simple past',said:'I go there',better:'I went there',why:'Past time.'}],levels:{accuracy:'A2'},phrases:['run late']}},
  {...makeRow(1),id:makeId(942),time:now-2*day,turns:[{who:'input',text:rawSecret+' She come late.'}],ai:{usable:true,focus:'Past simple',drill:'Describe a trip.',strength:'Clear.',transcript:rawSecret,
   corrections:[{tag:'Past tense',said:'She come late',better:'She came late',why:'Past time.'}],levels:{accuracy:'A2'},phrases:['call ahead']}},
  {...makeRow(2),id:makeId(943),time:now-3*day,turns:[{who:'input',text:rawSecret+' I saw cat outside.'}],ai:{usable:true,focus:'Articles',drill:'Describe home.',strength:'Clear.',transcript:rawSecret,
   corrections:[{tag:'a/an/the',said:'I saw cat',better:'I saw a cat',why:'Article.'}],levels:{accuracy:'A2'},phrases:[]}},
  {...makeRow(3),id:makeId(944),time:now-4*day,turns:[{who:'input',text:rawSecret+' She has car now.'}],ai:{usable:true,focus:'Articles',drill:'Describe city.',strength:'Clear.',transcript:rawSecret,
   corrections:[{tag:'Articles',said:'She has car',better:'She has a car',why:'Article.'}],levels:{accuracy:'A2'},phrases:[]}}
 ];
 // Old backup WITHOUT memorySnapshot
 const oldBackup=JSON.stringify({...old,journal:{aim:'Speak clearly at work',notes:[noteSecret],reviews:[],levels:[]},log:snapRows});
 run('importData=validateBackup('+JSON.stringify(oldBackup)+');act("restore")');
 const snapCheck=run(`(()=>{
  const s=state.journal.memorySnapshot;
  assert.ok(s&&s.v===1);
  assert.equal(s.logCount,4);
  assert.equal(s.daysCount,4);
  const serialized=JSON.stringify(s);
  assert.ok(!serialized.includes('${rawSecret}'));
  assert.ok(!serialized.includes('${noteSecret}'));
  const pFull=profile();
  const cmLive=conciseMemory(pFull,false),cmRep=conciseMemory(pFull,true);
  assert.ok(cmLive.length<=560,'live memory too long: '+cmLive.length);
  assert.ok(cmRep.length<=560,'report memory too long: '+cmRep.length);
  assert.ok(Math.ceil(cmLive.length/4)<=150,'live token estimate too high');
  assert.ok(Math.ceil(cmRep.length/4)<=150,'report token estimate too high');
  assert.ok(!cmLive.includes('${noteSecret}')&&!cmRep.includes('${noteSecret}'));
  assert.ok(!cmLive.includes('${rawSecret}')&&!cmRep.includes('${rawSecret}'));
  // Simulate paginated state.log with only the newest row loaded
  const savedLog=state.log;
  state.partialLog=true;state.log=savedLog.slice(0,1);
  const pPaged=profile();
  assert.equal(pPaged.days,4);
  assert.ok(pPaged.streak>=4);
  assert.ok(pPaged.recurring.some(([t,v])=>t==='past tense'&&v.count>=2));
  assert.ok(pPaged.due.some(w=>normalPhrase(w.phrase)==='call ahead'));
  state.log=savedLog;state.partialLog=false;
  return {liveLen:cmLive.length,repLen:cmRep.length,liveTokens:Math.ceil(cmLive.length/4),repTokens:Math.ceil(cmRep.length/4)};
 })()`);
 // Cold restart keeps rebuilt memorySnapshot
 run=restart();
 assert.equal(run('state.journal.memorySnapshot.v'),1);
 assert.equal(run('state.journal.memorySnapshot.logCount'),4);
 console.log('PASS: unified memory (normalization, focus stability, dismissal, inflected phrases, snapshot pagination/old-backup rebuild, payload live='+snapCheck.liveLen+'ch/~'+snapCheck.liveTokens+'tok report='+snapCheck.repLen+'ch/~'+snapCheck.repTokens+'tok)');
}
