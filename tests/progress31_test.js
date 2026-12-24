'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
if(!scripts.includes('progress31.js'))scripts.splice(scripts.indexOf('app.js'),0,'progress31.js');
const elements={};
const node=()=>({innerHTML:'',style:{},dataset:{},textContent:'',children:[],classList:{add(){},remove(){}}});
const ctx=vm.createContext({
 document:{getElementById:k=>elements[k]??=node(),body:node(),documentElement:{},addEventListener(){}},
 scrollTo(){},location:{hash:''},innerWidth:380,console,crypto:require('node:crypto').webcrypto,
 setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}
});
ctx.window=ctx;
const load=file=>vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
load(path.join(__dirname,'device.js'));
scripts.forEach(file=>load(path.join(assets,file)));
const run=code=>vm.runInContext(code,ctx);
run(`
 const progressNow=Date.now();
 const daysAgo=n=>progressNow-86400000*n;
 const progressRow=(n,age,patch={})=>({
  id:n.toString(16).padStart(32,'0'),time:daysAgo(age),mode:'topic',voice:65,seconds:80,level:'B1',
  ...patch
 });
 const progressRatings=level=>({usable:true,levels:Object.fromEntries(Object.keys(C.skills).map(key=>[key,level]))});
 const a=progressRow(200,1,{ai:progressRatings('A2'),textReview20:true});
 const b=progressRow(201,2,{ai:progressRatings('B2')});
 const c=progressRow(202,45,{ai:progressRatings('B1')});
 const d=progressRow(203,70);
 const flagged=progressRow(204,0,{flagged:true,ai:progressRatings('C2')});
 const sound=progressRow(207,3,{mode:'shadow',phone21:0,match21:{score:72}});
 const olderSound=progressRow(208,4,{mode:'shadow',phone21:0,match21:{score:44}});
 state.log=[a,b,c,d,flagged,sound,olderSound];
 state.grammar.done=[5];
 const summaries={errors:[{tag:'past simple',better:'I went.',mastered:false}],deck:[{usage:'Retained'}]};
 const progressEvent=(kind,key,age,correct,hinted=false)=>({kind,key,time:daysAgo(age),correct,hinted});
 state.journal.since=daysAgo(25);
 state.journal.learning31={events:[
  progressEvent('match','0',2,true),progressEvent('match','0',3,true),progressEvent('match','1',2,true,true),
  progressEvent('picture','1',1,null),progressEvent('match','2',26,true),
  progressEvent('toString','ignored',0,true)
 ]};
 const allProgress=()=>Progress31.view(state.log,summaries);
 const weekProgress=()=>Progress31.view(state.log.filter(r=>r.time>=daysAgo(6)),summaries);
 const progressSection=(markup,title)=>markup.slice(markup.indexOf('<summary><b>'+title+'</b>')).split('</details>')[0];
`);
const all=run('allProgress()'),week=run('weekProgress()');
assert.match(all,/Latest complete sample/);
assert.match(all,/Earlier complete sample/);
assert.doesNotMatch(run("Progress31.view([b,{...c,mode:'live'}],summaries)"),/Earlier complete sample/);
assert.doesNotMatch(run("Progress31.view([b,{...c,usedHint:true}],summaries)"),/Earlier complete sample/);
assert.match(run("Progress31.view([b,{...c,ai:progressRatings('B2')}],summaries)"),/Next practice/);
assert.doesNotMatch(week,/Earlier partial sample/);
assert.match(all,/<th scope="row">1\. Fluency<\/th><td>B2<\/td><td>B1<\/td>/);
const partial=run('Progress31.view([a,flagged],summaries)');
assert.match(partial,/Latest partial sample/);
assert.match(partial,/<th scope="row">1\. Fluency<\/th><td>—<\/td>/);
assert.match(partial,/<th scope="row">2\. Grammar<\/th><td>A2<\/td>/);
assert.doesNotMatch(partial,/<g class="recent"><polygon/);
assert.equal(run("progressSection(allProgress(),'Your badges')===progressSection(weekProgress(),'Your badges')"),true);
assert.match(all,/Steady rhythm<\/b><small>Earned/);
assert.match(all,/Weekly report/);
assert.match(all,/Monthly report/);
assert.match(all,/Activity heatmap/);
assert.match(all,/Personal records/);
assert.match(all,/Practice challenges/);
assert.match(all,/Get 5 exercises right without hints<\/span><b>1 \/ 5/);
assert.match(all,/Minimal-pair listening<\/span><b>2 prompts<\/b><\/div><small>2 of 2 correct without hints/);
assert.match(all,/Picture description<\/span><b>1 prompt/);
assert.doesNotMatch(all,/toString.*ignored/);
assert.match(all,/Grammar mastery tree/);
assert.match(all,/Unit 5 · Needs practice/);
assert.match(all,/1 saved phrase · 1 retained or mastered/);
assert.match(all,/Retained or mastered<\/span><b>1 \/ 1/);
assert.match(all,/72 \/ 100/);
assert.match(all,/44 \/ 100/);
assert.equal(run('Progress31.action("delete", "")'),false);
run('state.log=state.log.filter(r=>r.id!==d.id&&r.id!==c.id)');
assert.match(run('allProgress()'),/Steady rhythm<\/b><small>Locked/);
run('state.journal.since=progressNow;state.journal.learning31={events:[]}');
assert.match(run('allProgress()'),/First voice<\/b><small>Earned/);
assert.match(run('allProgress()'),/Finish an exercise to see it here/);
// Regression: unvalidated durations
run(`
 state.journal.since=daysAgo(25);
 state.journal.learning31={events:[]};
 const badLive=v=>progressRow(300+badLive.n++,0,{mode:'live',seconds:v,voice:v});
 badLive.n=0;
 const badTopic=v=>progressRow(400+badTopic.n++,1,{mode:'topic',voice:v,seconds:v});
 badTopic.n=0;
 state.log=[...state.log,
  badLive(-10),badLive(NaN),badLive(Infinity),badLive('999'),
  badTopic(-5),badTopic(NaN),badTopic(Infinity),badTopic('bad')];
`);
for(const title of ['Weekly report','Monthly report']){
 const sec=run(`progressSection(allProgress(),'${title}')`);
 for(const label of ['Live call minutes','Estimated recorded speech \\(min\\)']){
  const m=sec.match(new RegExp(label+'<\\/th><td>([^<]+)<\\/td><td>([^<]+)<\\/td>'));
  assert.ok(m,title+' '+label+' missing');
  for(const v of [m[1],m[2]]){assert.match(v,/^\d+$/);assert.ok(Number.isFinite(Number(v))&&Number(v)>=0);}
 }
 assert.doesNotMatch(sec,/NaN|Infinity/);
}
let records=run("progressSection(allProgress(),'Personal records')");
assert.doesNotMatch(records,/NaN|Infinity/);
assert.match(records,/Longest recorded speech<\/span><b>01:05/);
assert.match(records,/Longest Live call<\/span><b>—/);
run(`state.log=[badLiveInOnly(),badTopicInOnly()];
 function badLiveInOnly(){return progressRow(500,0,{mode:'live',seconds:'999',voice:'999'});}
 function badTopicInOnly(){return progressRow(501,1,{mode:'topic',voice:'bad',seconds:'bad'});}`);
records=run("progressSection(allProgress(),'Personal records')");
assert.match(records,/Longest recorded speech<\/span><b>—/);
assert.match(records,/Longest Live call<\/span><b>—/);
// Regression: repairquiz window filtering
run(`
 state.log=[a];
 state.journal.since=daysAgo(10);
 const rq=(time,correct)=>({kind:'repairquiz',key:'x',time,correct});
 state.journal.learning31={events:[
  rq(daysAgo(20),true),rq(daysAgo(20),true),rq(daysAgo(20),true),rq(daysAgo(20),true),rq(daysAgo(20),true),
  rq(Date.now()+86400000,true),rq(Date.now()+86400000,true),rq(Date.now()+86400000,true),rq(Date.now()+86400000,true),rq(Date.now()+86400000,true),
  rq(daysAgo(2),true),rq(daysAgo(1),false)
 ]};
`);
let nowMarkup=run('allProgress()');
assert.match(nowMarkup,/Correction practice<\/b><small>1\/2<\/small><\/summary>.*?<b>1 of 2 recent choices correct/s);
assert.match(nowMarkup,/Correction practice<\/b><small>Locked · Choose five correct answers/);
run(`state.journal.learning31={events:Array.from({length:5},()=>({kind:'repairquiz',key:'x',time:daysAgo(20),correct:true}))}`);
nowMarkup=run('allProgress()');
assert.doesNotMatch(nowMarkup,/<b>\d+ of \d+ recent choices correct/);
assert.match(nowMarkup,/Correction practice<\/b><small>Locked · Choose five correct answers/);
console.log('PASS: progress reports, evidence boundaries, radar gaps, retention, goals and history-independent date filters');

run(`state.log=Array.from({length:1200},(_,i)=>progressRow(500+i,1,{prompt:i===502?'Find this train':'Work'}));
historySize=5;historyFilter='all';historySearch='';`);
assert.equal(run('historyPage().visible.length'),50);
assert.match(run('historyPage().more'),/1150 left/);
assert.equal(run("historySearch='train';historyPage().visible[0].prompt"),'Find this train');
assert.equal(run("historyGroups(historyPage().visible,Date.now()).includes('Find this train')"),true);

const elapsed=performance.now();
run(`let pageCalls=0;
 D.loadPage=(size,offset)=>{pageCalls++;return JSON.stringify(state.log.slice(offset,offset+size))};
 const loadedHistory=loadProfile(JSON.stringify({indexed:true}));`);
assert.equal(run('loadedHistory.log.length'),1200);
assert.equal(run('pageCalls'),13);
const loaded=performance.now();
const pageLength=run("historySearch='';historyGroups(historyPage().visible,Date.now()).length");
console.log('Synthetic 1200 rows, 13 bridge reads (ms)',(loaded-elapsed).toFixed(1),'first 50 rendered (ms)',(performance.now()-loaded).toFixed(1),'HTML chars',pageLength);

run(`
 state.journal.since=daysAgo(25);
 state.journal.learning31={events:[]};
 state.log=[
  progressRow(301,1,{mode:'live',seconds:180,voice:100}),
  progressRow(302,1,{mode:'topic',voice:120}),
  progressRow(311,1,{mode:'live',seconds:-10}),
  progressRow(312,1,{mode:'live',seconds:NaN}),
  progressRow(313,1,{mode:'live',seconds:Infinity}),
  progressRow(314,1,{mode:'live',seconds:'999'}),
  progressRow(321,1,{mode:'topic',voice:-5}),
  progressRow(322,1,{mode:'topic',voice:NaN}),
  progressRow(323,1,{mode:'topic',voice:Infinity}),
  progressRow(324,1,{mode:'topic',voice:'bad'})
 ];
`);
const badDurations=run('allProgress()');
function durationRows(html){
 return [...html.matchAll(/(?:Live call minutes|Estimated recorded speech \(min\))<\/th><td>([^<]*)<\/td>/g)].map(m=>m[1]);
}
assert.deepEqual(durationRows(badDurations),['3','2','3','2']);
assert.match(badDurations,/Longest recorded speech<\/span><b>02:00<\/b>/);
assert.match(badDurations,/Longest Live call<\/span><b>03:00<\/b>/);
run(`state.log=[
 progressRow(311,1,{mode:'live',seconds:-10}),
 progressRow(312,1,{mode:'live',seconds:NaN}),
 progressRow(313,1,{mode:'live',seconds:Infinity}),
 progressRow(314,1,{mode:'live',seconds:'999'}),
 progressRow(321,1,{mode:'topic',voice:-5}),
 progressRow(322,1,{mode:'topic',voice:NaN}),
 progressRow(323,1,{mode:'topic',voice:Infinity}),
 progressRow(324,1,{mode:'topic',voice:'bad'})
]`);
const onlyBad=run('allProgress()');
assert.deepEqual(durationRows(onlyBad),['0','0','0','0']);
assert.match(onlyBad,/Longest recorded speech<\/span><b>—<\/b>/);
assert.match(onlyBad,/Longest Live call<\/span><b>—<\/b>/);

run(`
 state.journal.since=daysAgo(10);
 const quizEvent=(key,age,correct)=>({kind:'repairquiz',key,time:daysAgo(age),correct});
 state.journal.learning31={events:[
  quizEvent('old',20,true),quizEvent('old2',21,true),quizEvent('old3',22,true),quizEvent('old4',23,true),quizEvent('old5',24,true),
  quizEvent('future',-1,true),quizEvent('future2',-2,true),quizEvent('future3',-3,true),quizEvent('future4',-4,true),quizEvent('future5',-5,true)
 ]};
`);
const staleOnly=run('allProgress()');
assert.doesNotMatch(staleOnly,/recent choices correct/);
assert.match(staleOnly,/Correction practice<\/b><small>Locked/);
run(`state.journal.learning31={events:[
 quizEvent('old',20,true),quizEvent('old2',21,true),quizEvent('old3',22,true),quizEvent('old4',23,true),quizEvent('old5',24,true),
 quizEvent('future',-1,true),quizEvent('future2',-2,true),quizEvent('future3',-3,true),quizEvent('future4',-4,true),quizEvent('future5',-5,true),
 quizEvent('valid',1,true),quizEvent('valid2',2,true),quizEvent('valid3',3,false)
]}`);
const mixed=run('allProgress()');
assert.match(mixed,/2 of 3 recent choices correct/);
assert.match(mixed,/Correction practice<\/b><small>Locked/);
run(`state.journal.learning31.events.push(
 quizEvent('valid4',4,true),quizEvent('valid5',5,true),quizEvent('valid6',6,true)
)`);
const earned=run('allProgress()');
assert.match(earned,/5 of 6 recent choices correct/);
assert.match(earned,/Correction practice<\/b><small>Earned/);
console.log('PASS: safe durations, personal records and repairquiz journal windowing');
