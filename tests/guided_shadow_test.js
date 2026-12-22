const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window={};
require('../app/src/main/assets/shadow-data.js');
const service=window.ShadowData;
const root=__dirname+'/../app/src/main/assets/';
(async()=>{
 const rows=service.lessons(fs.readFileSync(root+'shadowing/lessons.json','utf8'));
 assert.equal(rows.length,3);
 for(const r of rows)assert.ok(fs.statSync(root+r.audio_asset).size>0);
 assert.throws(()=>service.lessons('[]'));
 await assert.rejects(service.assess({reference_text:rows[0].text}),/Record/);
 const sample=await service.assess({audio:'stub',reference_text:rows[1].text});
 assert.equal(sample.words.map(w=>w.word).join(' '),rows[1].text);
 assert.ok(sample.warnings[0].includes('not assessed'));
 assert.equal(sample.words.find(w=>w.word==="the").phonemes[0].expected,'ð');
 require('../app/src/main/assets/shadow-review.js');
 const review=window.ShadowReview;
 assert.deepEqual([54,65,85].map(n=>review.grade(n)[0]),['Needs work','Almost','Clear']);
 for(const row of rows){
  const data=await service.assess({audio:'example',reference_text:row.text});
  assert.ok(data.words.every(w=>w.phonemes.length&&w.phonemes.every(p=>p.expected!=='?')));
  assert.ok(review.tips(data.words).length<=2);
 }
 const now=new Date(2026,11,22,12);
 const entry={time:+now,lesson:'tea',seconds:4};
 const clean=service.history([null,{...entry,seconds:-5},{...entry,lesson:'other'},{...entry,score:78,audio:'stub'}]);
 assert.deepEqual(clean,[entry]);
 assert.equal(service.history(Array(310).fill(entry)).length,300);
 const days=service.week([...clean,{...entry,time:+new Date(2026,11,16,1)},{...entry,time:+new Date(2026,11,15,23)}],now);
 assert.deepEqual(days.map(d=>d.count),[1,0,0,0,0,0,1]);
 assert.equal(days[6].seconds,4);
 console.log('Guided lessons, mock IPA, tip cap and attempt history passed');
})().catch(e=>{console.error(e);process.exitCode=1});
