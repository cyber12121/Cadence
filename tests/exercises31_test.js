'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const source=['phonemes21.js','exercises31.js','studio.js'].map(s=>fs.readFileSync(path.join(assets,s),'utf8')).join('\n');
const saved={events:[],draft:null},input={value:''},calls=[];
let output,lesson,failing=false,delta=0,liveCall=null,hidden=0;
const identity=s=>s;
const context={
 state:{journal:{learning31:saved},level:'B1'},Learning31:{
  difficulty:()=>delta,
  record:(e,d)=>{
   if(failing)return false;
   if(e)saved.events.push(e);
   saved.draft=JSON.parse(JSON.stringify(d));return true;
  }
 },
 toast(){},esc:v=>String(v).replaceAll('<','&lt;'),ic:()=>'',section:identity,eyebrow:identity,list:identity,box:identity,
 btn:(action,s,cls,icon,v)=>'['+action+' '+(v??'')+']'+s,line:(s,h,ic,a,v)=>s+' '+h+' '+(v??''),
 sheet:(title,body,buttons='')=>{output=title+body+buttons;assert.doesNotMatch(output,/undefined|NaN|<script/);input.value=''},
 $:()=>input,canPlay:()=>true,clearSound(){},hide(){hidden++},startVoice28:(focus,target)=>{liveCall={focus,target}},send:(a,v)=>calls.push({a,v}),
 begin:(mode,{override,seconds})=>{lesson={mode,...override,seconds}}
};
const load=()=>vm.runInNewContext(source+'\nStudio',{...context});
let studio=load();
const act=(a,v='')=>assert.ok(studio.action('studio'+a,String(v)),a);
const current=()=>saved.events.at(-1);
act('Open');assert.match(output,/Adaptive drill/);assert.match(output,/listen-4/);
assert.match(output,/Pronunciation coach/);
act('Live','1');assert.deepEqual(liveCall,{focus:1,target:undefined});assert.ok(hidden>0);
delta=1;act('Open');assert.match(output,/listen-6/);
act('Due','odd-7');assert.equal(saved.draft.pair,7);
for(let j=0;j<5;j++){
 act('Play');
 const audio=calls.at(-1).v.text;
 studio=load();act('Resume');act('Play');assert.equal(calls.at(-1).v.text,audio);
 const key=saved.draft.key;
 if(!j){failing=true;act('Pick',key);assert.equal(saved.events.length,0);failing=false}
 act('Pick',key);act('Pick',key);
 assert.equal(saved.events.length,j+1);
 if(j<4){studio=load();act('Resume');assert.match(output,/That’s right/);act('Next')}
}
assert.equal(current().score,5);assert.equal(saved.draft,null);act('Open');assert.match(output,/Last game · 5 of 5/);
act('Game','match');act('Play');act('Pick',1-saved.draft.key);assert.equal(current().correct,false);
const lastDraft=saved.draft;
act('Game','intro');act('Play');act('Pick','0');assert.equal(lastDraft,saved.draft);
for(const invalid of [{...lastDraft,pair:999},{...lastDraft,key:'bad'},{...lastDraft,score:99},{kind:'__proto__',i:0,played:true,hinted:true},{kind:'gap',i:-1}]){
 saved.draft=invalid;assert.equal(studio.resume(),'');
}
act('Lesson','listen-0');assert.doesNotMatch(output,/bus/);act('Model');assert.match(output,/Where is the bag/);
act('Answer',1);assert.equal(current().correct,true);assert.equal(saved.draft.i,1);
act('Lesson','dictation-0');act('Model');input.value='MY red   bag is on the bus';act('Slow');
assert.equal(calls.at(-1).v.rate,.65);act('Check');assert.equal(current().correct,true);assert.equal(current().hinted,true);
act('Resume');act('Model');input.value='<script>alert(1)</script>';act('Check');
assert.match(output,/&lt;script/);assert.equal(current().correct,false);assert.doesNotMatch(JSON.stringify(saved),/script/);
act('Lesson','gap-2');act('Reveal');assert.match(output,/borrow/);assert.match(output,/use your pen/);act('Mark','gap-2-yes');assert.equal(current().hinted,true);act('Mark','gap-2-yes');assert.equal(saved.draft.i,3);
act('Lesson','change');act('Record');assert.match(studio.selfCheck(lesson),/Was the train late/);
assert.match(studio.selfCheck(lesson),/Was the train running late/);
for(const kind of ['rapid','link','stress','picture','story','life','debate','sound']){
 act('Lesson',kind);assert.match(studio.resume(),/Continue practice/);
 if(kind==='link'){act('Phrase','0');assert.equal(calls.at(-1).v.text,'Pick it up')}
 if(['sound','link','stress'].includes(kind)){
  assert.match(output,/Practise with Gemini Live/);
  act('Live',kind+'-0');
  assert.equal(liveCall.focus,kind==='sound'?2:3);
  assert.ok(liveCall.target.length>0);
 }
 act('Record');if(kind==='rapid')assert.equal(lesson.seconds,10);
 if(['sound','link','stress'].includes(kind))assert.match(studio.selfCheck(lesson),/Practise with Gemini Live/);
 if(['picture','sound'].includes(kind))assert.match(studio.visual(lesson),/role="img"/);
 studio.completed({...lesson,voice:0});assert.equal(saved.draft.i,0);
 studio.completed({...lesson,voice:5});assert.equal(saved.draft.i,1);
 assert.equal(current().correct,null);assert.equal(current().kind,kind);
}
act('Game','match');act('Play');act('Pick',saved.draft.key);
assert.match(output,/Compare with Gemini Live/);
act('GameLive');assert.equal(liveCall.focus,2);assert.match(liveCall.target,/ and /);
context.item={id:'test',mode:'shadow',seconds:90,text:'need',ai:{usable:true,shadow:true,word_notes:[
 {index:'1',word:'need',heard:'Distinct',status:'clear',start_ms:'33100',end_ms:'33600'}]}};
studio=load();act('Clip',0);assert.equal(calls.at(-1).v.from21,33100);assert.equal(calls.at(-1).v.to21,33600);
act('Word',0);assert.match(output,/Practise word with Gemini Live/);
act('WordLive',0);assert.deepEqual(liveCall,{focus:1,target:'need'});
assert.ok(calls.every(c=>['play','speak'].includes(c.a)));
console.log('Studio practice, resume, learning events and long replay checks passed');
