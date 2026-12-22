'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assets=path.join(__dirname,'../app/src/main/assets');
const elements={},listeners=[];
const dom=()=>({innerHTML:'',style:{},dataset:{},children:[],classList:{add(){},remove(){}}});
const ctx={document:{getElementById:id=>elements[id]??=dom(),body:dom(),addEventListener:(type,fn)=>{if(type==='input')listeners.push(fn)}},
 console,assert,listeners,scrollTo(){},setTimeout(){},clearTimeout(){},clearInterval(){},setInterval(){},crypto:require('node:crypto').webcrypto};
ctx.window=ctx;vm.createContext(ctx);
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const list=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
if(!list.includes('murphy.js')){const gi=list.indexOf('grammar.js');list.splice(gi>=0?gi:0,0,'murphy.js');}
for(const f of [path.join(__dirname,'device.js'),...list.map(x=>path.join(assets,x))]){
 vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
}
vm.runInContext('('+function(){

 state.setup=true;state.level='B1';state.log=[];
 const tag={tag:'Articles'},word={practiceType:'word',better:'on time'},unit={unitId:72,tag:'Articles'};
 assert.equal(skillDifficulty22(tag),0);
 assert.equal(saveSkillOutcomes22({...tag,said:'secret draft',why:'private'},[{correct:false},{correct:true},{correct:true,hinted:false}]),true);
 assert.equal(skillStats22(tag).independent,1);
 assert.equal(skillStats22(tag).hinted,1);
 assert.equal(skillDifficulty22(tag),-1);
 assert.equal(skillStats22(unit).attempts,0);
 assert.ok(!JSON.stringify(state.journal.skillOutcomes22).includes('secret draft'));
 assert.equal(saveSkillOutcomes22(tag,[]),false);
 assert.equal(skillStats22(word).attempts,0);
 saveSkillOutcomes22(word,[{correct:true,hinted:false},{correct:true,hinted:false}]);
 state.journal.skillOutcomes22.at(-1).time-=86400000;
 saveSkillOutcomes22(word,[{correct:true,hinted:false}]);
 assert.equal(skillDifficulty22(word),1);
 const plan=[{mode:'review',seconds:180,error:tag},{mode:'vocab',seconds:240}];
 adaptMinutes22(plan,{log:[],due:[{phrase:'on time'}]});
 assert.deepEqual(plan.map(r=>r.seconds),[240,180]);
 saveSkillOutcomes22(unit,[{correct:true,hinted:false}]);
 assert.match(unitOutcome22(72),/1 of 1 independent/);
 const restored=validateBackup(saved);
 assert.equal(restored.journal.skillOutcomes22.length,4);
 assert.equal(cleanSkillOutcomes22([{key:'unit:1',time:Date.now(),independent:-1,failed:0,hinted:0}]).length,0);
 const beforeWord=skillStats22(word),beforeTag=skillStats22(tag);
 assert.ok(saveSkillOutcomes22(tag,[{target36:word,correct:true,hinted:false},{target36:tag,correct:false},{target36:tag,correct:true,hinted:true}]));
 assert.equal(skillStats22(word).independent,beforeWord.independent+1);
 assert.equal(skillStats22(tag).failed,beforeTag.failed+1);
 assert.equal(skillStats22(tag).sessions,beforeTag.sessions+1);
 const old=state.journal.skillOutcomes22;
 const save=D.save;D.save=()=>false;
 assert.equal(saveSkillOutcomes22(tag,[{correct:false}]),false);
 assert.equal(state.journal.skillOutcomes22,old);D.save=save;
 assert.match(skillPanel22(),/Saved Live practice/);
 assert.match(weeklyPractice22(profile()),/Correct with support/);
 assert.ok(!JSON.stringify(weeklyData(profile())).includes('on time'));
 act('freshMemory');assert.equal(skillStats22(word).attempts,0);
 D.takePracticeRequest=()=>true;page='home';openWidgetPractice22();assert.equal(page,'practice');
 page='record';openWidgetPractice22();assert.equal(page,'record');
 console.log('PASS: isolated Live outcomes, guided vs independent, minutes, weekly privacy, backup, reset, widget');
}.toString()+')()',ctx);
