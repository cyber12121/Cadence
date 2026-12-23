'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const C=require(path.join(assets,'course.js'));
const base={goal:'Work',level:'B1',setup:true,log:[]};
for(const level of C.levels){
 const s={...base,level};
 const plan=C.schedule(s);
 assert.equal(plan.reduce((sum,x)=>sum+x.seconds,0),900);
 for(const m of Object.keys(C.modes)){
  let t=C.lesson(s,m);assert.ok(t.prompt&&t.seconds>0);
  if(m==='topic'){assert.equal(t.seconds,600);assert.equal(t.prep,30);assert.notEqual(t.prompt,C.lesson(s,'topic',{exclude:t.prompt}).prompt)}
  if(m==='shadow')assert.notEqual(t.text,C.lesson(s,m,{excludeLine:t.text}).text);
  if(m==='check')assert.equal(t.hint.length,0);
 }
}
let a=C.normalise({confidence:'medium',usable:true,levels:Object.fromEntries(Object.keys(C.skills).map(k=>[k,'B2'])),transcript:'Um hello there uh hello',corrections:[{said:'Hello',better:'Hi',tag:'Greeting'}]});
let day=new Date(2026,0,10,12).getTime();
let test={ai:a,level:'B1',mode:'check',prompt:'A',time:day,voice:80,responded:true,responseAt:35,seconds:110};
let test2={...test,prompt:'B',time:day-86400000};
let passes=x=>C.passes({...base,log:[test,{...test2,...x}]}).length;
assert.equal(passes({}),2);
for(const fail of [{time:day},{voice:10},{prompt:'A'},{responded:false},{responseAt:2},{responseAt:109},{usedHint:true},{parent:'retry'},{ai:{...a,confidence:'low'}},{ai:{...a,levels:{...a.levels,range:'B1'}}},{ai:{...a,levels:{...a.levels,interaction:null}}}]){
 assert.equal(passes(fail),1);
}
assert.equal(C.passes({...base,level:'C2',log:[test]}).length,0);
const third={...test,prompt:'C',time:day-2*86400000};
const history=[third,test2,test];
assert.equal(C.required,3);
assert.equal(C.passes({...base,log:history}).length,3);
assert.equal(C.passes({...base,log:[third,test2,{...test,prompt:' b! '}]}).length,2);
const newer={...test,time:day+86400000,prompt:'D',ai:{...a,levels:{...a.levels,accuracy:'A2'}}};
assert.equal(C.passes({...base,log:[...history,newer]}).length,2);
assert.equal(C.passes({...base,log:[...history,{...newer,usedHint:true}]}).length,3);
for(const level of C.levels){
 const target=C.levels[Math.min(5,C.levels.indexOf(level)+1)];
 const ratings=Object.fromEntries(Object.keys(C.skills).map(k=>[k,target]));
 assert.ok(C.assess({...test,level,ai:{...a,levels:ratings}}).passed);
 for(const k of Object.keys(C.skills))assert.ok(!C.assess({...test,level,ai:{...a,levels:{...ratings,[k]:null}}}).complete);
}
assert.equal(C.stats(a,60).words,5);assert.equal(C.stats(a,60).fillers,2);
assert.equal(C.estimate(test),'B2');assert.equal(C.estimate({...test,voice:8}),'');
assert.equal(C.errors({log:[test,test2]})[0].due,C.dayNo(day)+1);
assert.equal(C.suggest({log:[{ai:{...a,levels:{...a.levels,range:'A2'}}}]}).mode,'vocab');
assert.equal(C.normalise({usable:true,levels:'bad'}).usable,false);
console.log('PASS: all level/mode combinations, daily plan, timing, conservative advancement, vocabulary targeting, recall and input validation');
const elements={};
const dom=()=>({innerHTML:'',style:{},dataset:{},textContent:'',children:[],classList:{add(){},remove(){}}});
const sandbox={document:{getElementById:k=>elements[k]??=dom(),body:dom(),addEventListener(){}},scrollTo(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},console,assert};
sandbox.window=sandbox;
const ctx=vm.createContext(sandbox);
for(let name of [path.join(__dirname,'device.js'),path.join(assets,'course.js'),path.join(assets,'live.js'),path.join(assets,'review.js'),path.join(assets,'memory.js'),path.join(assets,'training.js'),path.join(assets,'models.js'),path.join(assets,'murphy.js'),path.join(assets,'grammar.js'),path.join(assets,'feedback.js'),path.join(assets,'partner.js'),path.join(assets,'path.js'),path.join(assets,'papers.js'),path.join(assets,'exams.js'),path.join(assets,'curriculum.js'),path.join(assets,'coach6.js'),path.join(assets,'papers7.js'),path.join(assets,'papers8.js'),path.join(assets,'tutor7.js'),path.join(assets,'release8.js'),path.join(assets,'brain10.js'),path.join(assets,'bench10.js'),path.join(assets,'platform10.js'),path.join(assets,'material.js'),path.join(assets,'dictation20.js'),path.join(assets,'journal20.js'),path.join(assets,'phonemes21.js'),path.join(assets,'practice21.js'),path.join(assets,'coach22.js'),path.join(assets,'coaches28.js'),path.join(assets,'learning31.js'),path.join(assets,'exercises31.js'),path.join(assets,'studio.js'),path.join(assets,'progress31.js'),path.join(assets,'companion31.js'),...['day-language','day-plan','day-view','day-actions','day-flow','live-ui','mistakes-ui','history-ui','actions-ext','app'].map(n=>path.join(assets,n+'.js'))]){
 vm.runInContext(fs.readFileSync(name,'utf8'),ctx,{filename:name});
}
vm.runInContext("\nassert.ok($('app').innerHTML.includes('Find your level'));\nact('surprise');assert.ok($('layer').innerHTML.includes('Your starting point'));\nact('level','B1');assert.equal(page,'setup');assert.equal(lesson.seconds,600);\nassert.equal(lesson.prep,0);act('duration','3');act('prep');act('surprise');assert.equal(lesson.seconds,180);assert.equal(lesson.prep,30);act('duration','10');act('reroll');act('prep');act('start');assert.equal(calls.at(-1)[0],'record');assert.equal(calls.at(-1)[1].seconds,600);\nnativeEvent('started',{seconds:0});meter();assert.equal($('time').textContent,'09:49');act('hint');assert.ok(lesson.usedHint);\nact('pause');assert.equal(calls.at(-1)[0],'pause');act('finish');nativeEvent('stopped',{id:'a'.repeat(32),seconds:120,voice:97,pauses:4});\nassert.equal(page,'report');assert.equal(state.allowCredits,undefined);assert.equal(googleReady,false);\nassert.equal(state.log.length,1);assert.ok(!calls.find(x=>x[0]==='analyse'));\nnativeEvent('googleKey',true);state.googleText='gemini-audio';act('sendGoogleAudio');assert.ok($('layer').innerHTML.includes('One audio request'));act('analyseGoogle');assert.equal(calls.at(-1)[0],'analyse');assert.equal(calls.at(-1)[1].provider,'google');\nnativeEvent('result',{usable:true,transcript:'I was learning.',strength:'<script>unsafe</script>',corrections:[{said:'I was learning',better:'I learnt',tag:'Past'}],levels:{range:'A1'},focus:'Try that again.'});\nassert.ok(!$('app').innerHTML.includes('<script>'));assert.ok($('app').innerHTML.includes('Try that again.'));\nassert.ok($('app').innerHTML.includes('nextTopic'));act('retryNow');assert.equal(calls.at(-1)[0],'record');assert.equal(lesson.parent,'a'.repeat(32));assert.ok(lesson.prompt);\nnativeEvent('started',{seconds:0});nativeEvent('stopped',{id:'b'.repeat(32),seconds:80,voice:65,pauses:2});\nassert.ok($('app').innerHTML.includes('Compare attempts'));assert.ok(practiceCategoryView('grammar').includes('Practise latest correction'));let lastPrompt=item.prompt;act('nextTopic');assert.equal(page,'setup');assert.notEqual(lesson.prompt,lastPrompt);assert.equal(lesson.prep,0);act('go','home');assert.ok(state.log.every(x=>!x.audio));\nfor(let dest of ['progress','settings','practice','home']){act('go',dest);assert.ok($('app').innerHTML.length>100)}\nact('export');let backupText=calls.at(-1)[1].data;assert.ok(!backupText.includes('sk-or-'));\nassert.equal(validateBackup(backupText).log.length,2);\nassert.throws(()=>validateBackup('{}'));assert.throws(()=>validateBackup(backupText.replaceAll('a'.repeat(32),'../bad')));\nnativeEvent('imported',backupText);act('restore');assert.equal(state.log.length,2);\nact('history','b'.repeat(32));act('remove');act('removeNow');assert.equal(state.log.length,1);\nact('mode','check');nativeEvent('started',{seconds:0});meter();act('followCheck');assert.equal(lesson.responded,true);\nnativeEvent('stopped',{id:'c'.repeat(32),seconds:4,voice:2,pauses:0});\nact('mode','topic');nativeEvent('started',{seconds:0});meter();nativeEvent('stopped',{id:'d'.repeat(32),seconds:4,voice:2,pauses:0});\nact('sendGoogleAudio');act('analyseGoogle');act('cancel');assert.equal(busy,'');nativeEvent('result',{usable:true});assert.equal(item.ai,null);\nact('done');act('go','settings');act('erase');assert.equal(state.log.length,0);\n",ctx);
console.log('PASS: navigation, recording simulation, 10-minute topic, retry, feedback, progress, export, restore, offline privacy and deletion');
