'use strict';
const assert=require('node:assert/strict');
const C=require('../app/src/main/assets/course.js');
const sample={mode:'topic',level:'B2',ai:{usable:true,confidence:'medium',rubric:'8.0'}};
assert.ok(C.comparable(sample,{...sample}));
for(const change of [{level:'C1'},{mode:'live'},{provider:'google'},{reportModel:'other'},{flagged:true},{usedHint:true},{ai:{...sample.ai,confidence:'low'}},{ai:{...sample.ai,rubric:'7'}}])
 assert.ok(!C.comparable(sample,{...sample,...change}));
const ai={corrections:[{said:'I has',repeats:'They has|he has'},{said:'coach only'}]};
C.groundQuotes(ai,['I has a question','They has one too']);
assert.equal(ai.corrections.length,1);
assert.equal(ai.corrections[0].repeats,'They has');
assert.ok(C.optionalWording({kind:'grammar',why:'Both are correct.'}));
assert.ok(C.optionalWording({kind:'style',tag:'Precision'}));

const vm=require('node:vm'),fs=require('node:fs');
const root=require('node:path').resolve(__dirname,'..');
const read=file=>fs.readFileSync(require('node:path').join(root,file),'utf8');
const plan=vm.runInNewContext(read('app/src/main/assets/day-plan.js','utf8')+'\nDayPlan',{C});
const now=Date.now(), first={id:'first',mode:'topic',voice:30,prompt:'Plan',goal:'Work',time:now-3000};
const other={...first,id:'other',goal:'Study',time:now-2000};
const retry={...first,id:'retry',parent:'first',time:now-1000};
const pick=extra=>plan.build({log:[first,other,...extra]},{goal:'Work'},null,now).retryId;
assert.equal(pick([]),'first');
assert.equal(pick([{...retry,usedHint:true}]),'first');
assert.equal(pick([{...retry,incomplete:true}]),'first');
assert.equal(pick([retry]),'other');

const gradle=read('app/build.gradle','utf8');
const version=gradle.match(/versionName '([^']+)'/)[1];
assert.ok(gradle.includes("applicationId 'app.cadence.coach.live'"));
assert.ok(read('app/src/main/assets/app.js','utf8').includes('Cadence Live \u00b7 Android \u00b7 '+version));
