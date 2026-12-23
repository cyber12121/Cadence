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
 assert.equal(Murphy.length,145);
 let total=0;
 for(const [i,u] of Murphy.entries()){
  assert.ok(u.title&&u.count&&u.parts.length===4);
  total+=u.count;
  const body=u.parts.join('');
  assert.doesNotMatch(body,/<script|<style|onclick=|javascript:|<iframe| src=| href=/i);
  for(const id of ['theory','exercises','answers','summary'])assert.ok(body.includes('id="'+id+'"'));
  for(const [,n] of body.matchAll(/data-v="(\d+)"/g))assert.ok(+n>=1&&+n<=145);
 }
 assert.equal(total,4248);
 const labels='ongoing actions now|third person singular|simple versus continuous present|stative verbs|irregular past verbs|interrupted past actions|present perfect|life experiences with ever and never|present perfect continuous|result versus duration|how long have you|for versus since|present perfect versus past simple|finished time expressions|past perfect|past perfect continuous|have got|past habits with used to|future arrangements|going to plans|spontaneous decisions|future predictions|will versus going to|future perfect|future time clauses|modal verbs|could have|deductions with must and can’t|may and might|future possibilities|obligation|prohibition|giving advice|should after suggest|had better|would|polite requests|first conditional|second conditional|third conditional|wish clauses|passive voice|perfect passive|double object passive|reporting passive|causative have|reported speech|optional backshift|question formation|embedded questions|negative sentences|question tags|gerunds|infinitives|object plus infinitive|remember doing versus remember to do|try doing versus try to do|like doing versus like to do|would rather|gerund after preposition|getting used to|verb preposition gerund|worth doing|purpose clauses|adjective plus infinitive|afraid to versus afraid of|perception verbs|simultaneous ing clauses|uncountable nouns|nouns with two meanings|countable nouns with some|missing articles|definite articles|institutional articles|generic plural nouns|adjectives for groups|geographical names|hotel and newspaper names|singular and plural|compound nouns|possessive apostrophes|reflexive pronouns|possessive pronouns|missing subject|some and any|double negatives|quantifiers|most versus most of|either and neither|all versus whole|each and every|relative clauses|omitted relative pronouns|whose and whom|non defining relative clauses|some of whom|reduced relative clauses|participial adjectives|adjective order|adjectives versus adverbs|hard versus hardly|so and such|too and enough|degree adverbs|comparatives|comparative modifiers|comparison of equality|superlatives|word order|adverbs of frequency|already and yet|placement of even|linking words|in case|unless|as meaning because|like versus as|as if|during and while|by and until|time prepositions|on time versus in time|place prepositions|in a queue|at school versus in school|movement prepositions|on holiday|by train|noun preposition|adjective preposition|interested in|verb preposition|apply for|think about|depend on|belong to|phrasal verbs|check in|run out of|switch off|carry on|slow down|grow up|give up|go back'.split('|');
 assert.equal(labels.length,145);
 labels.forEach((label,i)=>assert.equal(topicUnit('Correction: '+label.replaceAll(' ','-')),i+1,label));
 for(const l of ['Verb tense','Tense','Pronouns','Negative sentences','Tense consistency','Linking words','Run-on sentences','Missing subject','Modal verbs','Adverbs of frequency'])assert.ok(topicUnit(l),l);
 assert.equal(topicUnit('Word choice'),0);
 assert.equal(topicUnit('Passive voice','I was offered a job'),44);
 assert.equal(topicUnit('Relative clauses','some of whom'),96);
 assert.equal(topicUnit('Phrasal verbs','carry on'),141);
 assert.equal(bookState({last:4}).dismissed.length,0);

 for(const [label,id] of Object.entries({'past tense':5,'present perfect continuous':9,'subject-verb agreement':2,'articles':72,'second conditional':39,'Passive voice':42,'reported speech':47,'word order':109,'prepositions of time':121,'phrasal verbs':137})){
  const r={ai:{usable:true,corrections:[{tag:label,said:'a',better:'b'}]}};
  assert.equal(grammarPick(r).id,id,label);
 }
 assert.equal(topicUnit('preposition','depend on you'),135);
 assert.equal(grammarPick({mode:'rapid',level:'A1'}).source,'Extra practice · A1');
 assert.equal(grammarPick({mode:'live',turns:[{who:'output',text:'Yesterday I go'}],level:'B1'}).source,'Extra practice · B1');
 const draft={id:'a'.repeat(32),mode:'live',turns:[{who:'input',text:'Yesterday I go to work.'}],time:Date.now(),level:'A2',coaching:'natural',goal:'Work',prompt:'An interview',seconds:10,slot:-1,voice:0,pauses:0};
 item=draft;page='report';render();
 assert.match($('app').innerHTML,/Study unit 5/);
 const sent=calls.length;
 act('unitExercises',5);
 assert.equal(reading.part,1);
 const output={},attrs={};
 const field={value:'',dataset:{answer:"I have done|I've done"},setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]};
 const ex={querySelectorAll:()=>[field],querySelector:()=>output,insertAdjacentHTML:(where,buttons)=>assert.ok(buttons.includes('Check'))};
 $('reader').querySelectorAll=()=>[ex];
 prepareExercises($('reader'));
 field.value='I done';act('checkUnit',0);assert.equal(attrs['aria-invalid'],'true');
 field.value=' I’ve done! ';act('checkUnit',0);assert.equal(attrs['aria-invalid'],'false');
 act('resetUnit',0);assert.equal(field.value,'');act('showUnit',0);assert.equal(field.value,'I have done');
 act('unitPart',2);assert.match($('reader').innerHTML,/id="answers"/);
 act('unitDone');goBack();assert.equal(reading,null);assert.equal(item,draft);assert.ok(isDraft());
 assert.equal(validateBackup(saved).grammar.done[0],5);
 assert.ok(calls.slice(sent).every(([a])=>a==='silence'));
 act('book');reading.query='past perfect';filterBook();assert.match($('unitList').innerHTML,/Unit 15/);
 act('unit',15);goBack();assert.equal(reading.n,0);goBack();assert.ok(isDraft());
 const correction={tag:'Past tense',said:'I go',better:'I went'};
 const legacy={...draft,ai:{usable:true,corrections:[correction]}};
 assert.match(grammarCard(legacy),/Open chapter/);
 const rejected=grammarPick(legacy).key;
 state.grammar=bookState({dismissed:[rejected]});
 assert.equal(grammarPick(legacy).id,0);
 assert.match(grammarCard(legacy),/No confident chapter match/);
 state.grammar=bookState();
 state.log=[legacy];assert.equal(weeklyGrammar(),'');
 state.log.push({...legacy,id:'b'.repeat(32)});assert.match(weeklyGrammar(),/2 sessions/);
 // Plural, hyphenated and AI-style labels + legacy report compatibility.
 for(const label of ['Modal verbs','Relative clauses','Comparatives','Superlatives','Adverbs of frequency','Question tags','Articles and determiners','Countable and uncountable nouns','Prepositions of time','Prepositions of place','Phrasal verbs','Reported speech']){
  assert.ok(topicUnit(label)>0,label);
 }
 const legacyNoDismissed={...draft,ai:{usable:true,corrections:[{tag:'Modal verbs',said:'I can went',better:'I could go',why:'Use base verb after modal'}],phrases:[]}};
 delete legacyNoDismissed.ai.grammarUse;
 assert.match(grammarCard(legacyNoDismissed),/Grammar practice/);
 // A session can recommend at most two distinct units, even across daily report parts.
 const article={tag:'Articles',said:'I am student',better:'I am a student'};
 const agreement={tag:'Subject-verb agreement',said:'He work',better:'He works'};
 const fixes=[correction,article,agreement,{...article}];
 const multi={...legacy,mode:'topic',ai:{usable:true,transcript:[article,agreement,article,agreement].map(x=>x.said).join('. '),corrections:fixes}};
 const chapters=sessionChapters(fixes);
 assert.deepEqual(chapters.map(p=>p.id),[72,2]);
 assert.equal(sessionChapters([article,{...article}]).length,1);
 assert.equal(sessionChapters([{tag:'Word choice',said:'nice',better:'good'}]).length,0);
 const idsIn=html=>Array.from(html.matchAll(/data-a="unit" data-v="(\d+)"/g),m=>+m[1]);
 assert.deepEqual(idsIn(grammarCard(multi)),[72,2]);
 state.log=[multi,{...multi,id:'b'.repeat(32)}];
 assert.deepEqual(idsIn(weeklyGrammar()).sort((a,b)=>a-b),[2,5,72]);
 // The correction panel ranks mistakes independently of the chapter summary.
 assert.deepEqual(idsIn(correctionPanel(multi)).sort((a,b)=>a-b),[2,72]);
 const part=(session,cs)=>({phrases:[],plan:[],corrections:cs.map(({said,...c})=>({...c,quote:said,session}))});
 state.log.push({...multi,id:'a'},{...multi,id:'b',ai:{...multi.ai,transcript:correction.said+'. '+correction.said}});
 const daily={ids:[['a'],['b']],parts:[part(1,fixes.slice(0,2)),part(1,fixes.slice(2)),part(2,[correction])]};
 assert.deepEqual(idsIn(showDayReport20(daily)),[72,2,5]);
 state.grammar=bookState({dismissed:[chapters[1].key],done:[5]});
 assert.deepEqual(idsIn(grammarCard(multi)),[72]);
 assert.deepEqual(idsIn(correctionPanel(multi)),[72]);
 assert.deepEqual(idsIn(showDayReport20(daily)),[72,5]);
 // Every unit keeps its original ID in exactly one study group.
 assert.deepEqual(Object.keys(studyBands),['A1–A2','B1','B2','C1','C2']);
 assert.deepEqual(Object.values(studyBands).flat().sort((a,b)=>a-b),Murphy.map((_,i)=>i+1));
 act('book');
 for(const [band,ids] of Object.entries(studyBands)){
  act('bookBand',band);
  assert.deepEqual(idsIn($('unitList').innerHTML),ids);
  act('unit',ids[0]);assert.deepEqual(idsIn($('reader').innerHTML.split('data-a="unitDone"').pop()),[ids[1]]);
  goBack();assert.equal(reading.band,band);
 }
 act('bookBand','A1–A2');assert.match($('unitList').innerHTML,/1 of 30 complete/);
 reading.query='unit 15';filterBook();assert.match($('unitList').innerHTML,/No match/);
 act('bookBand','B1');assert.deepEqual(idsIn($('unitList').innerHTML),[15]);
 act('unit',15);goBack();assert.equal(reading.query,'unit 15');
 act('bookClose');act('book');assert.equal(idsIn($('unitList').innerHTML).length,145);
 assert.deepEqual(state.grammar.done,[5]);act('bookClose');
 state.grammar=bookState();
 const old={...legacy,time:Date.now()-45*86400000};
 const recent={...legacy,id:'c'.repeat(32),ai:{...legacy.ai,corrections:[correction,correction]}};
 state.log=[recent,old];
 const beforePick=grammarPick(recent).id;
 assert.match(grammarCard(recent),/Recommended 2 times/);
 grammarCard(recent);
 assert.equal(unitHistory().get(5).count,2);
 assert.equal(unitHistory().get(5).last,recent.time);
 assert.equal(grammarPick(recent).id,beforePick);
 state.grammar=bookState(JSON.parse(JSON.stringify(state.grammar)));
 assert.equal(unitHistory().get(5).count,2);
 state.log=[recent];assert.equal(unitHistory().get(5).count,1);
 const reviewAt=Date.now();
 go('home');
 assert.match(todayRevision(reviewAt),/Murphy chapters.*data-a="murphyReview" data-v="5"/);
 act('murphyReview','5');
 assert.equal(reading.part,1);
 assert.match($('reader').innerHTML,/How well did you remember/);
 act('murphyReviewRate','good');
 assert.equal(reading,null);
 assert.deepEqual(murphyRevisionUnits([],reviewAt),[]);
 state.grammar=bookState(JSON.parse(JSON.stringify(state.grammar)));
 assert.equal(state.grammar.reviews[5].stage,0);
 assert.equal(murphyRevisionUnits([],reviewAt+86400000).at(0).id,5);
 assert.equal(rateMurphyReview(5,true,reviewAt+86400000),true);
 assert.deepEqual(murphyRevisionUnits([],reviewAt+2*86400000),[]);
 assert.equal(murphyRevisionUnits([],reviewAt+4*86400000).at(0).id,5);
 assert.equal(rateMurphyReview(5,false,reviewAt+4*86400000),true);
 assert.equal(murphyRevisionUnits([],reviewAt+5*86400000).at(0).id,5);
 act('book');assert.match($('reader').innerHTML,/Recommended chapters/);
 act('unit',5);assert.match($('reader').innerHTML,/Practise with Gemini Live/);
 const mark=calls.length;
 act('unitLive','5');
 assert.equal(reading,null);assert.equal(page,'live');
 assert.equal(liveTask.noHistory,true);assert.equal(liveTask.role,'mistake');
 assert.equal(liveTask.mistake28.tag,'Unit 5 - irregular past verbs');
 assert.equal(liveTask.mistake28.said,'');assert.equal(liveTask.mistake28.better,'');
 assert.ok(!calls.slice(mark).some(([name])=>name==='liveStart'));
 console.log('PASS: saved chapter counts, history deletion and private unit Live preview');
 console.log('PASS: two chapters per session, daily grouping, dismissals and study filters');
 console.log('PASS: 145 offline units, 4248 answer fields, grading, search, recommendations, backup, draft and back navigation');
}.toString()+')()',ctx);
