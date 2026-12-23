'use strict';
// Keep the learner's words separate from suggested language and partner speech.
const taskAdvice22={
 live:'Respond to the other speaker naturally, build on a point and ask a relevant question.',
 conversation:'Notice how the learner responds and keeps the exchange moving.',
 debate:'Look for a clear position, evidence, concessions and a response to an objection.',
 topic:'Prioritise a clear main idea, specific vocabulary and connections between examples.',
 retell:'Prioritise sequencing, tense and paraphrase. Only assess coverage with source material.',
 shadow:'Compare word choices with the reference when provided. Leave sound judgments to audio evidence.',
 vocab:'Check the target expressions in context, including collocations and register.',
 switch:'Check how tone and wording adapt to each audience.',
 upgrade:'Suggest a precise rewording without changing meaning.',
 review:'Look for the target pattern in a fresh example.',
 drill:'Assess transfer of the target skill in a new situation.'
};
function taskFocus22(r){
 if(r.check||r.mock||['check','monthly','placement'].includes(r.mode))return 'Apply the assessment rubric independently. Keep coaching separate from evidence.';
 if(r.own?.summary||r.video21&&r.mode!=='shadow')return taskAdvice22.retell;
 if(r.role==='debate'||r.episode?.type==='debate')return taskAdvice22.debate;
 if(r.episode)return 'Check narrative continuity, tense and sequencing.';
 return taskAdvice22[r.mode]||'Choose the most useful improvement for this task.';
}
// Final number is a stable journal summary ID. Retired IDs stay unused.
const patterns22=[
 ["very important", "crucial", "Essential to the outcome.", "Timing was crucial to the plan.", "B2", 0],
 ["very difficult", "challenging", "Difficult in a way that takes effort.", "The first week was challenging.", "B2", 1],
 ["very tired", "exhausted", "Extremely tired.", "I felt exhausted after the journey.", "B2", 2],
 ["very happy", "delighted", "Very pleased about something.", "I was delighted to hear the news.", "B2", 3],
 ["very interesting", "fascinating", "Interesting enough to hold your attention.", "I found the interview fascinating.", "B2", 4],
 ["very cold", "freezing", "Uncomfortably cold.", "It’s freezing in here.", "B1", 15],
 ["very hot outside", "boiling outside", "Extremely hot outdoors, informally.", "It’s boiling outside today.", "B1", 16],
 ["very hungry", "starving", "Very hungry, in casual conversation.", "I missed lunch and I’m starving.", "B1", 17],
 ["very wet", "soaked", "Wet all the way through.", "My socks were soaked after the walk.", "B1", 18],
 ["very dry land", "parched land", "Land dried out by heat or drought.", "The rain finally reached the parched land.", "C1", 19],
 ["very dirty", "filthy", "Extremely dirty.", "My shoes were filthy after the hike.", "B2", 20],
 ["very clean", "spotless", "Completely clean with no marks.", "She left the kitchen spotless.", "B2", 21],
 ["very small", "tiny", "Much smaller than usual.", "We found a tiny café by the station.", "A2", 22],
 ["very big", "enormous", "Much larger than usual.", "The garden is enormous.", "B1", 11],
 ["very funny", "hilarious", "Funny enough to make you laugh a lot.", "The story about his dog was hilarious.", "B2", 24],
 ["very beautiful view", "stunning view", "A view that makes a strong impression.", "We had a stunning view of the lake.", "B2", 25],
 ["very loud noise", "deafening noise", "A noise so loud it is hard to hear anything else.", "The engines made a deafening noise.", "C1", 26],
 ["very quiet voice", "soft voice", "A low, gentle speaking voice.", "He answered in a soft voice.", "B1", 27],
 ["very scared", "terrified", "Extremely frightened.", "I was terrified of getting lost.", "B1", 28],
 ["very angry", "furious", "Extremely angry.", "She was furious about the delay.", "B2", 29],
 ["very surprised", "astonished", "Surprised by something unexpected.", "I was astonished to see snow in May.", "B2", 30],
 ["very worried", "anxious", "Nervous about what might happen.", "I felt anxious about the interview.", "B2", 31],
 ["very confused", "bewildered", "So confused that you struggle to understand.", "I was bewildered by the instructions.", "C1", 32],
 ["very embarrassed", "mortified", "Deeply embarrassed.", "I was mortified when I forgot her name.", "C1", 33],
 ["very sad about the loss", "heartbroken over the loss", "Deeply upset after losing someone or something.", "He was heartbroken over the loss of his dog.", "B2", 34],
 ["very disappointed", "gutted", "Extremely disappointed, informal British English.", "I was gutted when we lost the final.", "C1", 35],
 ["very excited about", "thrilled about", "Delighted and excited about something.", "We’re thrilled about the new house.", "B2", 36],
 ["very nervous before", "on edge before", "Unable to relax before an event.", "I was on edge before my driving test.", "B2", 37],
 ["very sure that", "confident that", "Certain you are right about something.", "I’m confident that we can finish today.", "B1", 38],
 ["very busy day", "hectic day", "A day full of rushed activity.", "It’s been a hectic day at the clinic.", "B2", 39],
 ["very crowded", "packed", "Full of people, informally.", "The bus was packed this morning.", "B1", 40],
 ["very cheap for what you get", "great value", "Worth more than the price suggests.", "The lunch special is great value.", "B1", 41],
 ["very easy to use", "user-friendly", "Simple to operate or understand.", "The new booking system is user-friendly.", "B2", 42],
 ["very hard to find", "hard to come by", "Rare or difficult to obtain.", "Spare parts are hard to come by here.", "B2", 43],
 ["very hard to understand", "difficult to follow", "Unclear in sequence or explanation.", "The last part of the talk was difficult to follow.", "B1", 44],
 ["very hard work", "backbreaking work", "Work that takes great physical effort.", "Digging the trench was backbreaking work.", "C1", 45],
 ["very short visit", "brief visit", "A visit that lasts only a little while.", "We paid my aunt a brief visit.", "B1", 46],
 ["very fast change", "rapid change", "A change that happens quickly.", "The industry is going through rapid change.", "B2", 47],
 ["very slow progress", "sluggish progress", "Progress that feels slower than expected.", "We made sluggish progress in the traffic.", "C1", 48],
 ["very heavy rain", "torrential rain", "Rain falling in large amounts.", "We drove home in torrential rain.", "B2", 49],
 ["very thick fog", "dense fog", "Fog that makes it hard to see.", "Dense fog delayed our flight.", "B2", 50],
 ["very bright light", "blinding light", "Light so bright it is hard to see.", "A blinding light filled the room.", "B2", 51],
 ["very dangerous", "hazardous", "Likely to cause harm or injury.", "The ice made driving hazardous.", "B2", 52],
 ["very painful", "agonising", "Causing extreme pain.", "Walking on that ankle was agonising.", "C1", 53],
 ["very bad mistake", "serious mistake", "An error with significant consequences.", "Ignoring that warning was a serious mistake.", "B1", 54],
 ["very big difference", "huge difference", "A change or contrast that really matters.", "A good chair makes a huge difference.", "B1", 55],
 ["very big increase", "sharp increase", "A large rise over a short time.", "We saw a sharp increase in demand.", "B2", 56],
 ["very big success", "huge success", "Something that worked extremely well.", "The school fair was a huge success.", "B1", 57],
 ["very good at fixing things", "handy", "Skilled at practical tasks and repairs.", "My sister is handy with tools.", "B2", 58],
 ["very good memory", "excellent memory", "An ability to recall things accurately.", "She has an excellent memory for names.", "B1", 59],
 ["very clear explanation", "straightforward explanation", "An explanation that is easy to follow.", "Thanks for the straightforward explanation.", "B2", 60],
 ["very useful advice", "practical advice", "Advice you can put into action.", "My coach gave me practical advice about interviews.", "B1", 61],
 ["very careful about details", "meticulous", "Paying close attention to small details.", "She’s meticulous about checking figures.", "C1", 62],
 ["very kind of you", "thoughtful of you", "Kind because you considered what someone needed.", "It was thoughtful of you to bring lunch.", "B1", 63],
 ["very friendly and helpful", "welcoming", "Making visitors feel comfortable and accepted.", "The staff were welcoming from the start.", "B1", 64],
 ["very difficult choice", "tough choice", "A decision with no easy answer.", "Choosing between the two offers was a tough choice.", "B1", 65],
 ["very tired after work", "worn out after work", "Drained of energy after working.", "I was worn out after work.", "B1", 66],
 ["waited for a very long time", "waited for ages", "Waited a long time, informally.", "We waited for ages at the bus stop.", "B1", 67],
 ["decided at the last minute", "made a last-minute decision", "Chose just before time ran out.", "We made a last-minute decision to stay.", "B2", 68],
 ["said sorry for", "apologised for", "Expressed regret for something.", "I apologised for being late.", "B1", 69],
 ["got better little by little", "improved gradually", "Made steady progress over time.", "My balance improved gradually.", "B1", 70],
 ["stopped working suddenly", "broke down", "Stopped functioning, for a machine or vehicle.", "Our car broke down outside town.", "B1", 71]
];
const patternById22=new Map(patterns22.map(row=>[row[5],row]));
const spokenPatterns22=patterns22.map(row=>({row,match:new RegExp('\\b'+row[0]+'\\b','i')}))
 .sort((x,y)=>y.row[0].length-x.row[0].length);
function matchingWords22(r){
 const matches=[];
 for(const line of speechLines22(r)){
  if(!line)continue;
  const used=[];
  for(const {row,match} of spokenPatterns22){
   const hit=match.exec(line);
   if(!hit)continue;
   const start=hit.index,end=start+hit[0].length;
   if(used.some(([a,b])=>start<b&&end>a))continue;
   used.push([start,end]);
   if(!matches.some(x=>x.row===row))matches.push({row,source:hit[0]});
  }
 }
 return matches;
}
function speechLines22(r){
 if(isFeedback(r))return [];
 return isLive20(r)?(r.turns||[]).filter(t=>t.who==='input').map(t=>t.text):[r.ai?.transcript||r.caption||''];
}
function patternsIn22(r){
 if(r.patterns22&&compactRows.has(r))return r.patterns22;
 if(r.edited||r.usedHint||r.parent||isFeedback(r)||target21(r.phone21)||r.mode==='shadow')return [];
 return matchingWords22(r).map(x=>x.row[5]);
}
function repeated22(rows){
 const totals=new Map();
 for(const r of rows){
  if(r.flagged||r.time<=state.journal.since)continue;
  for(const i of patternsIn22(r))totals.set(i,(totals.get(i)||0)+1);
 }
 return [...totals].filter(([i,n])=>n>=2&&patternById22.has(i)).sort((a,b)=>b[1]-a[1]).slice(0,3);
}
function repetitionCard22(rows){
 const hits=repeated22(rows);
 return !hits.length?'':section('Phrases you often use')+box(hits.map(([i,count])=>{
  const [s,p,m,e,level]=patternById22.get(i);
  return '<details><summary>“'+esc(s)+'” · '+count+' sessions</summary><small>On-device suggestion · '+level+'</small><b>'+esc(p)+'</b><p>'+esc(m)+'</p><p>'+esc(e)+'</p></details>';
 }).join('')+'<small>Local suggestions for variety. Repetition alone is not a mistake.</small>');
}
function localWords22(r){
 if(!r.ai?.usable||r.ai.phrases.length>=8||r.ai.shadow||r.ai.grammarOnly||isFeedback(r))return;
 const existing=new Set(r.ai.phrases.map(phraseText));
 const sources=new Set(r.ai.phraseDetails.map(d=>phraseText(d?.source||'')));
 const distance=entry=>Math.abs(C.levels.indexOf(entry.row[4])-C.levels.indexOf(r.level||state.level)-1);
 for(const {row:[word,phrase,meaning,example,level],source} of matchingWords22(r).sort((x,y)=>distance(x)-distance(y))){
  if(existing.has(phraseText(phrase))||sources.has(phraseText(source)))continue;
  if(r.ai.phrases.filter(s=>s.trim().includes(' ')===phrase.trim().includes(' ')).length>=3)continue;
  existing.add(phraseText(phrase));sources.add(phraseText(source));
  r.ai.phrases.push(phrase);r.ai.examples.push(example);
  r.ai.phraseDetails.push({source,meaning,local:true,usage:level+' practice · Use only if the meaning fits.'});
  if(r.ai.phrases.length>=8)break;
 }
}
function question32(id,quote){
 if(!quote||!id)return '';
 const row=state.log.find(r=>r.id===id&&!r.flagged);
 if(!row)return '';
 if(row.mode!=='live')return row.prompt||'';
 try{
  const turns=read20(row).turns||[],needle=phraseText(quote);
  let question='',match='';
  for(const t of turns){
   if(t.who==='output'){question=t.text;continue}
   if(needle&&(' '+phraseText(t.text)+' ').includes(' '+needle+' ')){
    if(match&&match!==question)return '';
    match=question;
   }
  }
  return match.slice(0,480);
 }catch{return ''}
}
function recallMask32(phrase){
 const parts=phrase.match(/[\p{L}\p{N}]+/gu)||[];
 return parts.length?new RegExp('(?<![\\p{L}\\p{N}])'+parts.join('[^\\p{L}\\p{N}]*')+'(?![\\p{L}\\p{N}])','giu'):null;
}
function practiceCue32(w){
 const target=recallMask32(w.phrase);
 const mask=s=>target?(s||'').replace(target,'____'):(s||'');
 for(const text of [w.improved,w.example]){
  const cue=mask(text);
  if(text&&cue!==text&&cue.replace(/____/g,'').trim().length>=5)return cue;
 }
 const source=mask(w.source),meaning=mask(w.meaning),practice=mask(w.practice);
 if(source&&!source.includes('____'))return 'Replace “'+source+'” in a sentence of your own.';
 if(meaning&&!meaning.includes('____'))return 'Say a sentence meaning “'+meaning+'”.';
 if(practice&&!practice.includes('____'))return practice;
 return 'Recall the expression and use it in a sentence.';
}
function wordResult32(r){
 if(r.mode!=='vocab'||r.heading!=='Complete it aloud'||!r.context)return '';
 const i=profile().deck.findIndex(w=>w.key===r.context);
 if(i<0)return '';
 const w=profile().deck[i];
 return box(eyebrow('Compare your recording')+'<h2>'+esc(w.phrase)+'</h2><p>'+esc(w.improved||w.example||w.meaning)+'</p>'+
  btn('hearPhrase','Hear expression','soft','sound',i)+
  (r.voice>=3&&w.due<=C.dayNo(Date.now())?'<p>Did you recall it without a hint?</p>'+btn('good','Yes, independently','btn','tick',i)+btn('again','Review tomorrow','btn alt','refresh',i):''));
}
function wordDetail32(w){
 const guide=typeof syllables21==='function'?syllables21(w.phrase):'';
 return guide+(w.source?'<small>You said</small><p class="quote">'+esc(w.source)+'</p>':'')+
  (w.improved?'<small>Try saying</small><p>'+esc(w.improved)+'</p>':'')+
  (w.usageNote?'<b>'+(w.source?'Why this fits':'When to use it')+'</b><p>'+esc(w.usageNote)+'</p>':'')+
  (w.practice?'<small>Try it aloud</small><p>'+esc(w.practice)+'</p>':'');
}
function mistakeComparison32(original,corrected){
 const texts=[original||'',corrected||''];
 const words=texts.map(s=>Array.from(s.matchAll(/[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{N}\p{M}]+)*/gu)));
 const [a,b]=words,lookup=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 const same=(i,j)=>a[i][0]===b[j][0];
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
  lookup[i][j]=same(i,j)?1+lookup[i+1][j+1]:Math.max(lookup[i+1][j],lookup[i][j+1]);
 const shared=[new Set(),new Set()];
 for(let i=0,j=0;i<a.length&&j<b.length;){
  if(same(i,j)){shared[0].add(i++);shared[1].add(j++)}
  else if(lookup[i+1][j]>=lookup[i][j+1])i++;
  else j++;
 }
 return texts.map((text,side)=>{
  let end=0;
  const html=words[side].map((word,i)=>{
   const prefix=esc(text.slice(end,word.index));
   end=word.index+word[0].length;
   const value=esc(word[0]);
   return prefix+(shared[side].has(i)?value:'<mark>'+value+'</mark>');
  }).join('');
  return html+esc(text.slice(end));
 });
}
function mistakeDue32(e,now=Date.now()){
 const days=e.due-C.dayNo(now);
 return days<=0?'Due now':days===1?'Tomorrow':'In '+days+' days';
}
function mistakeRow32(e,i,now){
 const status=e.strictMastered?'Mastered':e.needsFreshContext?'New situation':mistakeDue32(e,now);
 return '<button class="line mistakeRow32" data-a="notebook" data-v="'+esc(i)+'"><span class="grow"><b>'+
  esc(e.tag)+'</b><small>'+esc(e.better)+'</small></span><span class="mistakeDue32">'+
  esc(status)+'</span>'+ic('right',16)+'</button>';
}
function mistakeCard32(i){
 const e=C.errors(learningState())[i];if(!e)return;
 const unit=chapterForCorrection(e,e.sessionId);
 const [original,corrected]=mistakeComparison32(e.said,e.better);
 const why=(e.why||'').trim();
 const shortWhy=why.match(/^(?:.+?(?:[.!?](?=\s|$)|$)\s*){1,2}/s)?.[0].trim()||why;
 const sample=(kind,label,html,action)=>'<div class="mistakeSample32 '+kind+'"><div class="row"><b>'+label+'</b>'+
  '<button class="link" aria-label="Listen to '+label.toLowerCase()+'" data-a="'+action+'" data-v="'+esc(i)+'">'+ic('sound',18)+'Listen</button></div><p>'+html+'</p></div>';
 const dots=Array.from({length:3},(_,n)=>'<span'+(n<e.wins?' class="complete"':'')+'></span>').join('');
 const freshTip=e.needsFreshContext?'<p class="mistakeFreshTip">Try this in a different situation to confirm you can use it independently across contexts.</p>':'';
 const alternatives=list(line('Gemini Live','Practise in conversation','mic','liveFix33',i)+line('Try a new situation','Apply the same rule in a new answer','refresh','fresh32',i));
 sheet(e.tag,'<div class="mistakeDetail32">'+sample('original','Your wording',original,'listenOriginal32')+
  sample('corrected','Corrected wording',corrected,'listenFix32')+
  (why?'<section class="mistakeSection32"><h3>Why it changes</h3><p>'+esc(shortWhy)+'</p>'+
   (shortWhy!==why?'<details><summary>Full explanation</summary><p>'+esc(why)+'</p></details>':'')+'</section>':'')+
  freshTip+
  (unit&&!state.grammar.dismissed?.includes(unit.key)?list(line(murphyTitle(unit.id),'Grammar · Unit '+unit.id,'book','unit',unit.id)):'')+
  '<div class="mistakeProgress32"><span class="mistakeDots32" aria-hidden="true">'+dots+'</span><small>'+e.wins+
  ' of 3 successful review days · '+(e.contexts||0)+' of 2 situations</small><small>'+esc(e.strictMastered?'Mastered':mistakeDue32(e))+'</small></div>'+
  '<details class="mistakeSection32"><summary>More ways to practise</summary>'+alternatives+'</details></div>',
  '<div class="mistakeFooter32">'+(e.needsFreshContext?btn('fresh32','Try a new situation','btn','refresh',i):btn('choice32','Practise this mistake','btn','tick',i))+'</div>');
}
function practiceOrder34(r){
 return topMistakes36(r).map(i=>'report:'+i);
}
function fixAction32(a,i){
 const report=typeof i==='string'&&i.startsWith('report:')&&page==='report'?item:null;
 const correction=report?.ai?.corrections?.[Number(i.slice?.(7))];
 const e=report?(correction&&!C.optionalWording(correction)?{...correction,sessionId:report.id}:null):
  typeof i==='string'&&i.startsWith('history:')?historicalFix36(i):C.errors(learningState())[Number(i)];
 if(!e)return;
 if(a==='fresh32')return begin('review',{error:e});
 if(a==='liveFix33')return startMistakeLive28(e);
 if(a==='listenFix32')return send('speak',{text:e.better});
 if(a==='listenOriginal32')return send('speak',{text:e.said});
 if(['choice32','right32','wrong32','nextQuiz36'].includes(a))return grammarQuiz36(a,i,e,report);
}
function phraseRow22(w,i,day=false){
 const m=w.meaning||'',source=w.source||'';
 const spk=typeof speakIcon==='function'?speakIcon([w.phrase,w.example].filter(Boolean).join('. '),'Listen to '+w.phrase):'';
 return '<details class="word22"><summary><span class="speakRow"><span class="grow">'+
  '<b>'+esc(w.phrase)+'</b>'+(source?'<small>Instead of “'+esc(source)+'”</small>':'')+'</span>'+spk+'</span></summary>'+
  (w.local?'<small>On-device suggestion</small>':'')+(m?'<p>'+esc(m)+'</p>':'')+(w.example?'<p class="quote">'+esc(w.example)+'</p>':'')+
  wordDetail32({...w,usageNote:w.usage})+
  (day?'':'<div class="tools">'+btn('hearWord','Listen','link','sound',i)+btn('saveReview31','Save word','link','book',i)+btn('wordQuiz33','Quiz me','link','tick','report:'+i)+btn('wordLive33','Gemini Live','link','mic','report:'+i)+'</div>')+'</details>';
}
// Recall grades use the original array index. Order the view only.
function wordRows22(r){
 const a=r.ai;
 return a.phrases.map((phrase,i)=>({...a.phraseDetails?.[i],phrase,index:i,example:a.examples?.[i],
  source:isFeedback(r)?'':a.phraseDetails?.[i]?.source})).sort((x,y)=>Number(!!x.local)-Number(!!y.local)||Number(!x.example)-Number(!y.example));
}
const FEEDBACK_WEIGHTS_30=Object.freeze({recurrence:0.30,impact:0.25,level:0.20,failedPractice:0.15,goal:0.10});
function clampUnit30(value){
 const n=Number(value);
 return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0;
}
function canonicalSkill30(raw){
 const text=String(raw||'').trim();
 if(!text)return {skillTag:'',skillId:''};
 const tag=typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(text):text.toLowerCase().replace(/\s+/g,' ');
 const id=typeof C!=='undefined'&&typeof C.skillKey==='function'?(C.skillKey(tag)||tag):tag;
 return {skillTag:tag,skillId:id};
}
const HIGH_IMPACT_SKILLS_30=new Set(['past tense','tense consistency','subject-verb agreement','word order','conditionals','modal verbs','reported speech','pronunciation','passive voice']);
const GOAL_SKILL_MAP_30={
 Work:['register','word order','tense consistency','present perfect','conditionals','modal verbs','passive voice'],
 Everyday:['past tense','present perfect','articles','prepositions of time','prepositions of place','phrasal verbs'],
 Travel:['past tense','modal verbs','prepositions of place','prepositions of time','articles'],
 Exam:['tense consistency','conditionals','relative clauses','passive voice','reported speech','comparatives','superlatives','word order'],
 Study:['tense consistency','passive voice','relative clauses','reported speech','articles','quantifiers']
};
function lookupCount30(map,skillTag,skillId){
 if(!map)return 0;
 if(map instanceof Map)return Number(map.get(skillId)||map.get(skillTag)||0)||0;
 if(typeof map==='object')return Number(map[skillId]||map[skillTag]||0)||0;
 return 0;
}
function hasFailedSkill30(failed,skillTag,skillId,label){
 if(!failed)return false;
 if(failed instanceof Set)return failed.has(skillId)||failed.has(skillTag)||(label?failed.has(label):false);
 if(failed instanceof Map)return Boolean(failed.get(skillId)||failed.get(skillTag)||(label&&failed.get(label)));
 if(Array.isArray(failed))return failed.some(x=>{const k=canonicalSkill30(x);return k.skillId===skillId||k.skillTag===skillTag;});
 if(typeof failed==='object')return Boolean(failed[skillId]||failed[skillTag]||(label&&failed[label]));
 return false;
}
function levelRelevance30(itemLevel,targetLevel){
 const levels=typeof C!=='undefined'&&Array.isArray(C.levels)?C.levels:['A1','A2','B1','B2','C1','C2'];
 const ti=levels.indexOf(targetLevel);
 const ii=levels.indexOf(itemLevel);
 if(ti<0||ii<0)return 0.7;
 const diff=ii-ti;
 if(diff===0||diff===1)return 1;
 if(diff===-1)return 0.75;
 return 0.5;
}
// Pure, deterministic ranking using exact Wave 1 weights (30/25/20/15/10).
function rankFeedbackItems(items,ctx={}){
 if(!Array.isArray(items)||!items.length)return [];
 const targetLevel=ctx?.level||(typeof state!=='undefined'?state.level:'B1');
 const goal=String(ctx?.goal||(typeof state!=='undefined'?state.goal:'')||'').trim();
 const goalSkills=new Set(Array.isArray(ctx?.goalSkills)?ctx.goalSkills.map(s=>canonicalSkill30(s).skillTag):(GOAL_SKILL_MAP_30[goal]||[]));
 const scored=items.map((item,origIndex)=>{
  const src=item?.c||item||{};
  const optional=Boolean(item?.optional??(typeof C!=='undefined'&&typeof C.optionalWording==='function'?C.optionalWording(src):false));
  const rawTag=item?.tag||src.tag||item?.skill||src.skill||item?.category||src.category||'';
  const {skillTag,skillId}=canonicalSkill30(rawTag);
  const label=String(item?.label||src.better||src.phrase||src.word||rawTag||skillId||'').toLowerCase().trim();
  const explicitRec=item?.recurrence;
  const count=Number(item?.count??item?.seenCount??lookupCount30(ctx?.recurrenceMap,skillTag,skillId))||0;
  const recurrence=clampUnit30(Number.isFinite(Number(explicitRec))?explicitRec:(optional?0:Math.min(1,count/3)));
  const explicitImp=item?.impact;
  const defaultImp=optional?0.3:(HIGH_IMPACT_SKILLS_30.has(skillTag)||HIGH_IMPACT_SKILLS_30.has(skillId)?0.85:(item?.coach==='pronunciation'?0.75:0.65));
  const impact=clampUnit30(Number.isFinite(Number(explicitImp))?explicitImp:defaultImp);
  const explicitLvl=item?.levelRelevance;
  const level=clampUnit30(Number.isFinite(Number(explicitLvl))?explicitLvl:levelRelevance30(item?.level||src.level,targetLevel));
  const explicitFail=item?.failedPractice;
  const hasFail=(Number(item?.lapses)>0)||Boolean(item?.unsuccessful)||hasFailedSkill30(ctx?.failedSkills,skillTag,skillId,label);
  const failedPractice=clampUnit30(Number.isFinite(Number(explicitFail))?explicitFail:(hasFail?1:0));
  const explicitGoal=item?.goalRelevance;
  const goalMatch=Boolean(skillTag&&goalSkills.has(skillTag))||Boolean(skillId&&goalSkills.has(skillId))||Boolean(goal&&String(item?.goal||src.goal||'').toLowerCase()===goal.toLowerCase());
  const goalScore=clampUnit30(Number.isFinite(Number(explicitGoal))?explicitGoal:(goalMatch?1:0.25));
  const rawScore=FEEDBACK_WEIGHTS_30.recurrence*recurrence+
   FEEDBACK_WEIGHTS_30.impact*impact+
   FEEDBACK_WEIGHTS_30.level*level+
   FEEDBACK_WEIGHTS_30.failedPractice*failedPractice+
   FEEDBACK_WEIGHTS_30.goal*goalScore;
  const rankScore=Math.round(rawScore*1e6)/1e6;
  return {...item,skillId:skillId||label,_origIndex:origIndex,rankScore,
   rankBreakdown:{recurrence,impact,level,failedPractice,goal:goalScore}};
 });
 return scored.sort((a,b)=>
  (b.rankScore-a.rankScore)||
  (Number(!!a.optional)-Number(!!b.optional))||
  (b.rankBreakdown.impact-a.rankBreakdown.impact)||
  (b.rankBreakdown.recurrence-a.rankBreakdown.recurrence)||
  (a.skillId<b.skillId?-1:a.skillId>b.skillId?1:0)||
  (a._origIndex-b._origIndex)
 ).map(({_origIndex,...rest})=>rest);
}
// Non-destructive view helper merging overlapping observations across the 4 logical coaches.
function dedupeCoachObservations(report){
 const ai=report?.ai||{};
 const normText=v=>{
  const s=String(v||'');
  if(typeof phraseText==='function')return phraseText(s);
  if(typeof normalPhrase==='function')return normalPhrase(s);
  return s.toLowerCase().replace(/[^a-z0-9']+/g,' ').trim();
 };
 const byCoach={pronunciation:[],conversation:[],language:[],tutor:[]};
 const noteList=typeof C!=='undefined'&&typeof C.notes==='function'?C.notes(report||{}):(Array.isArray(report?.note)?report.note:[]);
 for(const n of noteList.slice(0,3)){
  if(!n||!(n.target||n.observation))continue;
  byCoach.pronunciation.push({coach:'pronunciation',tag:'Pronunciation',quote:n.target||'',label:n.target||'Pronunciation',summary:n.observation||n.practice||'',raw:n});
 }
 for(const t of (Array.isArray(ai.targets)?ai.targets:[]).slice(0,3)){
  if(!t||!(t.word||t.observed))continue;
  byCoach.pronunciation.push({coach:'pronunciation',tag:'Pronunciation',quote:t.word||'',label:t.word||'Pronunciation',summary:t.observed||t.drill||'',raw:t});
 }
 if(ai.usage&&typeof ai.usage==='object'){
  for(const [k,u] of Object.entries(ai.usage)){
   if(!u||!(u.level||u.quote))continue;
   byCoach.conversation.push({coach:'conversation',tag:k,quote:u.quote||'',label:k,summary:u.level?k+' · '+u.level:k,raw:u});
  }
 }
 if(ai.nextPractice&&(ai.nextPractice.skill||ai.nextPractice.quote||ai.nextPractice.reason)){
  byCoach.conversation.push({coach:'conversation',tag:ai.nextPractice.skill||'',quote:ai.nextPractice.quote||'',label:ai.nextPractice.skill||'Next practice',summary:ai.nextPractice.reason||ai.nextPractice.quote||'',raw:ai.nextPractice});
 }
 if(ai.follow)byCoach.conversation.push({coach:'conversation',tag:'interaction',quote:'',label:'Follow-up',summary:ai.follow,raw:ai.follow});
 for(const c of (Array.isArray(ai.corrections)?ai.corrections:[])){
  if(!c||!(c.said||c.better))continue;
  byCoach.language.push({coach:'language',tag:c.tag||'',quote:c.said||c.better||'',label:c.better||c.said||c.tag,summary:c.why||((c.said||'')+' → '+(c.better||'')),raw:c});
 }
 for(const u of (Array.isArray(ai.grammarUse)?ai.grammarUse:[])){
  if(!u||!(u.key||u.quote))continue;
  byCoach.language.push({coach:'language',tag:u.key||'',quote:u.quote||'',label:u.key||'Grammar',summary:u.quote||'',raw:u});
 }
 for(const w of (Array.isArray(ai.wordUse)?ai.wordUse:[])){
  if(!w||!(w.phrase||w.quote))continue;
  byCoach.language.push({coach:'language',tag:'vocabulary',quote:w.phrase||w.quote||'',label:w.phrase||w.quote,summary:w.why||w.verdict||'',raw:w});
 }
 if(ai.focus)byCoach.tutor.push({coach:'tutor',tag:ai.grammar||'',quote:ai.original||'',label:'Focus',summary:ai.focus,raw:ai.focus});
 if(ai.strength)byCoach.tutor.push({coach:'tutor',tag:'',quote:'',label:'Strength',summary:ai.strength,raw:ai.strength});
 if(ai.drill)byCoach.tutor.push({coach:'tutor',tag:ai.grammar||'',quote:'',label:'Drill',summary:ai.drill,raw:ai.drill});
 const merged=[],byKey=new Map(),byQuote=new Map(),bySkill=new Map();
 let mergedCount=0;
 const all=[...byCoach.language,...byCoach.pronunciation,...byCoach.conversation,...byCoach.tutor];
 for(const entry of all){
  const {skillTag,skillId}=canonicalSkill30(entry.tag);
  const quoteKey=normText(entry.quote);
  const useSkill=skillId&&!['pronunciation','vocabulary'].includes(skillId);
  const existing=(quoteKey&&byQuote.get(quoteKey))||(useSkill&&bySkill.get(skillId))||null;
  if(existing){
   mergedCount++;
   if(!existing.coaches.includes(entry.coach))existing.coaches.push(entry.coach);
   existing.items.push(entry);
   if(!existing.quote&&entry.quote)existing.quote=entry.quote;
   if(!existing.skillId&&skillId){existing.skillId=skillId;existing.skillTag=skillTag;}
   if(quoteKey&&!byQuote.has(quoteKey))byQuote.set(quoteKey,existing);
   if(useSkill&&!bySkill.has(skillId))bySkill.set(skillId,existing);
   continue;
  }
  const key=quoteKey||(useSkill?'skill:'+skillId:entry.coach+':'+normText(entry.label+':'+entry.summary).slice(0,48));
  const record={key,skillId:skillId||'',skillTag:skillTag||'',quote:entry.quote,label:entry.label,summary:entry.summary,coaches:[entry.coach],items:[entry]};
  merged.push(record);
  byKey.set(key,record);
  if(quoteKey)byQuote.set(quoteKey,record);
  if(useSkill)bySkill.set(skillId,record);
 }
 return {observations:merged,mergedCount,byCoach};
}
function vocabulary22(r){
 const rows=wordRows22(r),words=rows.filter(w=>!w.phrase.trim().includes(' ')),phrases=rows.filter(w=>w.phrase.trim().includes(' '));
 const incomplete=[words,phrases].some(set=>set.filter(w=>!w.local&&w.example).length<3);
 const retry=!isFeedback(r)&&!isDraft()&&!r.flagged&&speech20(r)&&incomplete&&(rows.length<8||rows.some(w=>!w.example||w.local));
 if(!rows.length&&!retry)return '';
 const groupRows=(title,set)=>set.length?'<div class="speakRow"><h3>'+title+'</h3>'+(typeof speakIcon==='function'?speakIcon(title+'. '+set.slice(0,3).map(w=>w.phrase).join(', '),'Listen to '+title):'')+'</div>'+set.slice(0,3).map(w=>phraseRow22(w,w.index)).join(''):'';
 const extra=rows.length-Math.min(3,words.length)-Math.min(3,phrases.length);
 return '<div class="reviewWords">'+(rows.length?groupRows('Words',words)+groupRows('Phrases',phrases):'<p>The coach returned no vocabulary for this take.</p>')+
  (rows.length?'<div id="studyPhrases">'+btn('bank22',extra?'Vocabulary bank · '+extra+' more':'Vocabulary bank','link','book')+'</div>':'')+
  (retry?btn('findWords22','Ask for vocabulary','link','refresh'):'')+'</div>';
}
// Guided takes use the existing parent, text and heading fields. Never count them as independent recall.
function guidedFix22(r){
 return r?.mode==='review'&&r.heading==='Say it again'&&!!(r.parent&&r.text&&r.repair);
}
function repeatFix22(i){
 const c=item?.ai?.corrections?.[i];
 if(page!=='report'||!c?.better||!c.tag)return;
 begin('review',{seconds:30,override:{heading:'Say it again',prompt:'Say the sentence once, then tap Finish.',
  level:item.level,repair:C.skillTag(c.tag),parent:item.id,text:c.better,hint:[],question:''}});
}
function repeatResult22(r){
 if(!guidedFix22(r))return '';
 const transcript=speech20(r),target=phraseText(r.text);
 const heard=phraseText(transcript).split(' ');
 let status='Add a transcript to compare your wording.';
 if(r.incomplete)status='Only part of your speech was captured.';
 else if(transcript&&target){
  const words=r.text.match(/[a-z0-9'’]+/gi);
  const first=target.split(' ').findIndex((word,i)=>heard[i]!==word);
  if(first<0&&heard.length===words.length)status='The transcript matches the target.';
  else if(first<0)status='The wording differs. The transcript includes extra words at the end.';
  else status='The wording differs. Check this part first · “'+esc(words.slice(Math.max(0,first-1),first+2).join(' '))+'”.';
 }
 return box(eyebrow('Say it again')+'<p role="status">'+status+'</p><small>Target</small><b>'+esc(r.text)+'</b>'+
  (transcript?'<small>'+(r.edited?'Edited transcript':'Transcript')+'</small><p>'+esc(transcript)+'</p>':'')+
  '<small>Guided practice checks wording only. Captions can miss words.</small>'+
  '<div class="tools">'+btn('retry','Repeat','soft','mic')+btn('independent22','Try without hints','link','arrow')+'</div>');
}
function partialNote31(a){
 if(!a._partial)return '';
 const labels={usable:'assessment eligibility',strength:'strength',focus:'focus',drill:'exercise'};
 const missing=a._partial.split(', ').map(k=>labels[k]).filter(Boolean);
 return '<p role="status">Partial feedback · Missing '+esc(missing.join(', '))+'. '+
  (missing.includes('exercise')?'Cadence supplied a practice exercise. ':'')+
  (missing.includes('assessment eligibility')?'No level estimate was saved.':'')+'</p>';
}
function successfulUsage22(r){
 const a=r?.ai||{};
 const wins=[];
 const seen=new Set();
 for(const g of Array.isArray(a.grammarUse)?a.grammarUse:[]){
  if(!g?.quote)continue;
  const key='g:'+C.cleanPhrase(g.quote);
  if(seen.has(key))continue;
  seen.add(key);
  wins.push({label:g.key?C.skillTag(g.key):'Grammar',quote:g.quote});
  if(wins.length>=3)break;
 }
 for(const w of Array.isArray(a.wordUse)?a.wordUse:[]){
  if(wins.length>=3)break;
  if(w?.verdict!=='fits'||!w.quote)continue;
  const key='w:'+C.cleanPhrase(w.quote);
  if(seen.has(key))continue;
  seen.add(key);
  wins.push({label:w.phrase||'Vocabulary',quote:w.quote});
 }
 if(!wins.length)return '';
 return '<div class="usageWins11"><small>What worked well</small>'+
  wins.map(w=>'<p><b>'+esc(w.label)+'</b> · “'+esc(w.quote)+'”</p>').join('')+'</div>';
}
function quickReview22(r,summaryOnly=false){
 const a=r.ai;
 const focus=clean20(a.focus,1500),strength=clean20(a.strength,1500);
 if(summaryOnly){
  const spk=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
  const preview=(text,label)=>{
   if(!text)return '';
   const first=text.match(/^.{1,145}?[.!?](?=\s|$)/)?.[0];
   if(!first&&text.length>145)return more22(label+'22',label,'<div class="speakRow"><p class="grow">'+esc(text)+'</p>'+spk(text,'Listen to '+label)+'</div>');
   return '<div class="speakRow"><p class="grow">'+esc(first||text)+'</p>'+spk(text,'Listen to '+label)+'</div>'+(first&&text.length>first.length?more22(label+'22',label,'<div class="speakRow"><p class="grow">'+esc(text.slice(first.length).trim())+'</p>'+spk(text.slice(first.length).trim(),'Listen to more '+label)+'</div>'):'');
  };
  const heading=a.grammarOnly?'Grammar focus':'Your next step';
  return partialNote31(a)+'<article class="coach review22"><div class="speakRow">'+eyebrow(heading)+spk(heading+'. '+[focus,strength&&strength!==focus?strength:''].filter(Boolean).join(' '),'Listen to '+heading)+'</div>'+
   preview(focus,'Focus')+
   (strength&&strength!==focus?preview(strength,'Strengths'):'')+
   successfulUsage22(r)+'</article>';
 }
 const view=state.prefs.feedbackView||'Balanced';
 const extra=coachEvidence28(r)+progressSince22(r)+repeatedLanguage31(r)+grammarCard(r);
 return quickReview22(r,true)+
  (a.drill?btn('drill','Practise for 1 minute','btn lime','mic'):'')+
  correctionPanel(r,view)+
  (a.grammarOnly?'':vocabulary22(r))+
  (view==='Detailed'?extra:more22('extraEvidence32','More coaching notes',extra));
}
function rewriteTarget22(level){
 const levels=C.levels;
 return levels[Math.min(levels.length-1,Math.max(0,levels.indexOf(level||state.level))+1)];
}
function rewriteLevels31(level){
 const i=Math.max(0,C.levels.indexOf(level||state.level));
 return [...new Set([C.levels[i],rewriteTarget22(C.levels[i])])].map(k=>k.toLowerCase());
}
function improve22(r,details='',compact=false){
 const a=r.ai;
 const level=r.level||state.level;
 const target=rewriteTarget22(level);
 const heading=target!==level&&a[target.toLowerCase()]?'Compare your answer with '+target+' (next CEFR practice level)':a[level.toLowerCase()]?'Compare your answer with '+level:'Answer feedback';
 const choices=rewriteLevels31(level).reverse().filter(k=>a[k]).map(k=>{
  const name=k.toUpperCase();
  return [k,name+' example · '+(name===level?'Clean '+name:'Next level')];
 });
 const notes=!compact&&(a.focus?.length>155||a.strength?.length>170)?box('<p>'+esc(a.strength)+'</p><p>'+esc(a.focus)+'</p>'):'';
 const examples=choices.length?box((a.original?'<b>Your answer</b><p class="quote">'+esc(a.original)+'</p>':'')+choices.map(([k,label],index)=>
  (index?'<details><summary>Clean '+esc(level)+' example</summary>':'')+'<div class="studyLine rewrite31"><span class="grow"><b>'+label+'</b><p>'+esc(a[k])+'</p></span>'+btn('read','Listen','link','sound',k)+(isDraft()?'':btn('tryRewrite31','Practise','link','mic',k))+'</div>'+(index?'</details>':'')).join('')+
   (a.rewriteWhy?'<p><b>What changed</b> '+esc(a.rewriteWhy)+'</p>':'')+'<small>Practice examples only. These examples do not determine your CEFR level.</small>'):'';
 return notes+(compact?more22('examples32','Compare answers',examples):((choices.length||details)?section(heading):'')+examples)+
  more22('analysis22',a.grammarOnly?'Grammar evidence':'Detailed feedback',details);
}
function more22(id,title,body){
 return body?'<details class="card more22" id="'+id+'"><summary>'+esc(title)+'</summary>'+body+'</details>':'';
}
function drill22(r){
 const a=r.ai,phrase=wordRows22(r)[0]?.phrase,fix=a.corrections.find(c=>!C.optionalWording(c));
 const task=fix?.practice||a.drill||'Express the same idea in a different situation.';
 const prompt=task+(phrase&&!task.toLowerCase().includes(phrase.toLowerCase())?' If it fits, use “'+phrase+'”.':'');
 begin('review',{override:{level:r.level,seconds:60,prompt,text:fix?.better||'',repair:fix?.tag.toLowerCase()||'',heading:'One-minute practice',parent:r.id}});
}
// A missing vocabulary list never invalidates a usable assessment. Recovery has
// a separate consent preview, a single provider and no fallback or voice data.
let wordJob22=null;
function askWords22(){
 if(!item?.ai?.usable||item.ai.grammarOnly||item.flagged||isDraft()||isFeedback(item)||page!=='report')return;
 const provider=state.reportProvider,model=selectedModel(provider);
 if(!hasKey(provider))return send(provider==='google'?'googleKey':provider==='opencode'?'opencodeKey':provider==='nvidia'?'nvidiaKey':'key');
 if(!model)return openModels(provider);
 const text=JSON.stringify({level:item.level,learner:speech20(item).slice(0,12000)},null,1);
 wordJob22={id:item.id,provider,model,text};
 sheet('Find vocabulary', '<b class="modelId">'+esc(providerName(provider)+' · '+model)+'</b>'+
  '<p>Send the learner text below for vocabulary only. This uses one request and may cost money. Your scores and corrections stay unchanged.</p>'+
  '<details><summary>See the exact text</summary><p class="transcript">'+esc(text)+'</p></details>'+
  (D.vocabInstruction?'<details class="preview"><summary>See the coaching prompt</summary><p class="transcript">'+esc(D.vocabInstruction())+'</p></details>':''),
  btn('sendWords22','Send to '+providerName(provider),'btn')+btn('dismiss','Cancel','link'));
}
function sendWords22(){
 const q=wordJob22;
 if(!q||q.id!==item?.id||item.flagged||q.provider!==state.reportProvider||!hasKey(q.provider)||q.model!==selectedModel(q.provider))return;
 requested='words22';showBusy('Finding useful vocabulary');
 send('liveReview',{provider:q.provider,model:q.model,text:q.text,vocabulary22:true});
}
function receiveWords22(v){
 const q=wordJob22;
 if(!busy||requested!=='words22'||!q||q.id!==item?.id)return;
 wordJob22=null;requested=busy='';hide();
 const words=C.normaliseHints({words:v.words,phrases:v.phrases,vocabulary:v.vocabulary,examples:v.examples});
 C.groundQuotes(words,speechLines22(item));
 const a=item.ai,phrases=a.phrases.slice(),examples=[...(a.examples||[])],phraseDetails=phrases.map((_,i)=>a.phraseDetails?.[i]||{});
 let added=0;
 for(const [i,phrase] of words.phrases.entries()){
  if(!words.examples[i]||added>=6)continue;
  let at=phrases.findIndex(p=>normalPhrase(p)===normalPhrase(phrase));
  if(at===-1){
   const sameGroup=p=>p.trim().includes(' ')===phrase.trim().includes(' ');
   if(phrases.filter(sameGroup).length>=3||phrases.length>=8){
    at=phrases.findIndex((p,j)=>sameGroup(p)&&phraseDetails[j]?.local);
    if(at<0)continue;
   }else at=phrases.length;
  }
  else if(examples[at]&&!phraseDetails[at]?.local)continue;
  phrases[at]=phrase;examples[at]=words.examples[i];phraseDetails[at]=words.phraseDetails[i];added++;
 }
 if(!added)return toast('No new examples returned. Your report is unchanged.');
 if(change20(item,{ai:{...a,phrases,examples,phraseDetails}})){
  render(false);feel('success');toast('Vocabulary added to your review.');
 }
}



function progressSince22(r){
 if(typed28(r)||r.edited||r.flagged||r.incomplete||r.usedHint||r.parent||r.mode==='shadow'||isFeedback(r)||r.time<=state.journal.since)return '';
 const history=learningState().log.filter(p=>p.time<r.time&&!p.edited&&!p.incomplete&&!p.parent&&!p.usedHint&&!isFeedback(p)&&p.mode!=='shadow');
 const prior=history.filter(p=>p.mode===r.mode);
 const rows=[],pace=r.speech?.pace;
 const rates=prior.map(p=>p.speech?.pace).filter(n=>n>0).slice(0,3);
 if(pace&&rates.length===3)rows.push(dataLine('Estimated speaking pace',pace+' wpm')+'<small>Previous three in this mode · median '+rates.sort((a,b)=>a-b)[1]+' wpm. Faster need not mean clearer.</small>');
 const lines=speechLines22(r).map(t=>' '+phraseText(t)+' ');
 const has=t=>lines.some(line=>line.includes(' '+phraseText(t)+' '));
 const supplied=' '+phraseText([r.prompt,r.text,...(r.turns||[]).filter(t=>t.who==='output').map(t=>t.text)].join(' '))+' ';
 const current=new Set((r.ai?.corrections||[]).filter(c=>!C.optionalWording(c)).map(c=>C.skillTag(c.tag||c.better)));
 const seen=new Set();
 for(const earlier of history){
  if(!earlier.ai?.usable)continue;
  const match=earlier.ai.corrections.find(c=>{
   if(C.optionalWording(c))return false;
   const tag=C.skillTag(c.tag||c.better),target=phraseText(c.better);
   return !seen.has(tag)&&!current.has(tag)&&target.split(' ').length>=2&&has(c.better)&&!has(c.said)&&!supplied.includes(' '+target+' ');
  });
  if(match){
   rows.push('<p>Earlier correction · “'+esc(match.said)+'” → “'+esc(match.better)+'”</p><small>From '+fmt(earlier.time)+' · You used the revised wording in this transcript.</small>');
   break;
  }
  for(const c of earlier.ai.corrections)if(!C.optionalWording(c))seen.add(C.skillTag(c.tag||c.better));
 }
 const saved=new Set(state.journal.reviews.filter(g=>g.stage>0&&g.day<C.dayNo(r.time)).map(g=>g.key));
 const recalled=prior.flatMap(p=>(p.ai?.phrases||[]).filter((word,i)=>saved.has(p.id+':'+i)&&r.spoken?.some(x=>normalPhrase(x)===normalPhrase(word))&&has(word)))[0];
 if(recalled)rows.push('<p>Previously reviewed and used here · “'+esc(recalled)+'”</p>');
 return rows.length?section('Progress since last time')+box(rows.join('')):'';
}
// A failed retry is a temporary result. The saved session remains the source of truth.
function previousAudio22(){
 return item?.ai&&!item.ai.usable&&state.log.find(r=>r.id===item.id&&r.ai?.usable);
}
function retryNotice22(saved){
 return header('Audio review',btn('savedAudio22','Close','link'),'savedAudio22')+
  box('<h2 role="status">We couldn’t use this review</h2><p>Your earlier feedback and recall history are safe.</p>'+
   '<small>Saved focus</small><p>'+esc(saved.ai.focus)+'</p>'+btn('savedAudio22','Back to saved report','btn')+
   btn('retryAudio22','Try audio feedback again','link','refresh'));
}
function remapReviews22(r,ai){
 // Session grades are stored by index. Carry reviewed phrases forward even if the new model omits them.
 const prefix=r.id+':',reviews=state.journal.reviews;
 const grades=reviews.filter(g=>g.key.startsWith(prefix)&&/^[0-7]$/.test(g.key.slice(prefix.length)));
 if(!grades.length)return reviews;
 const kept=reviews.filter(g=>!grades.includes(g));
 const old=r.ai.phrases,protectedWords=new Set(grades.map(g=>old[+g.key.slice(prefix.length)]).filter(Boolean).map(normalPhrase));
 for(const g of grades){
  const i=+g.key.slice(prefix.length),word=old[i];
  if(!word)continue;
  let at=ai.phrases.findIndex(w=>normalPhrase(w)===normalPhrase(word));
  if(at<0){
   at=ai.phrases.length;
   if(at>=8){
    at=7;
    while(at>=0&&protectedWords.has(normalPhrase(ai.phrases[at])))at--;
   }
   if(at<0)continue;
   ai.phrases[at]=word;
   ai.examples[at]=r.ai.examples?.[i]||'';
   ai.phraseDetails[at]={...r.ai.phraseDetails?.[i],source:'',usage:'From your earlier review'};
  }
  kept.push({...g,key:prefix+at});
 }
 return kept;
}
function voiceOnly38(r){
 return !!(r?.ai?.usable&&state.log.includes(r)&&!r.flagged&&!r.check&&!r.mock&&!r.ai.shadow&&canPlay(r)&&
  (r.textReview20||r.mode==='live'&&!r.audioReview23));
}
function voicePanel38(r){
 const spk=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
 const notes=(r.voiceNotes38||[]).map((t,i)=>'<div class="speakRow"><p class="transcript grow">'+esc(t)+'</p>'+spk(t,'Listen to voice feedback '+(i+1))+'</div>').join('');
 return (notes?more22('delivery38','Voice feedback',notes):'')+
  (voiceOnly38(r)?btn('voiceOnly38',notes?'Review audio again':'Add audio-only feedback','btn alt','mic'):'');
}
function receiveAudio22(v){
 let ai=C.normalise({...v,rubric:C.rubric});
 busy=requested='';hide();
 const complete=ai.shadow?ai.chunk_drill:ai.strength&&ai.drill&&typeof v.focus==='string'&&v.focus.trim();
 if(item.ai?.usable&&(!ai.usable||!!ai.shadow!==!!item.ai.shadow||!complete)){
  item={...item,ai:{...ai,usable:false}};
  render();return;
 }
 const model=typeof v._model==='string'&&v._model?v._model:audioCoachModel();
 const live=isLive20(item);
 // Use the same evidence rules at capture time and after restoring a Live review.
 if(live&&ai.usable)ai=normaliseReview({...item,audioReview23:true},{...v,rubric:C.rubric});
 const copy={...item,ai,reportModel:model,provider:validProvider(v._provider)?v._provider:undefined,
  reportedModel:typeof v._reported==='string'&&v._reported!==model?v._reported.slice(0,180):undefined};
 if(ai.usable){
  applyAudioReviewMeta(copy);
  copy.textReview20=false;
  if(live)copy.audioReview23=true;
  if(!ai.shadow){
   C.groundQuotes(ai,live?[ai.transcript,...speechLines22(copy)]:[ai.transcript]);localWords22(copy);
   copy.note=C.voiceNote(v.pronunciation);
   copy.spoken=observedPhrases(copy);copy.speech=phraseStats(copy);indexCheck(copy);
  }
 }
 const previous=state.journal.reviews;
 if(item.ai?.usable&&!ai.shadow)state.journal.reviews=remapReviews22(item,ai);
 if(live&&ai.usable&&isDraft()){
  Object.assign(item,copy);
  if(!saveConversation())toast('Could not save your report. Free up space and tap Save.');
 }else if(!change20(item,copy))state.journal.reviews=previous;
 render();
}
function shadowReport22(r,can,facts,compare,source,actions,saving){
 const a=r.ai;
 const spk=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
 const targets=(a.targets||[]).length?section('Focus sounds and stress',spk((a.targets||[]).slice(0,3).map(t=>[t.word,t.observed,t.drill].filter(Boolean).join('. ')).join(' '),'Listen to focus sounds'))+a.targets.slice(0,3).map((t,i)=>
  box('<div class="row"><b>'+esc(t.word||'Target '+(i+1))+'</b>'+(t.target_sound_or_stress?pil(t.target_sound_or_stress):'')+spk([t.word,t.observed,t.drill].filter(Boolean).join('. '),'Listen to '+(t.word||'target '+(i+1)))+'</div>'+
   (t.observed?'<p><small>Heard · </small>'+esc(t.observed)+'</p>':'')+
   (t.drill?'<p><small>Drill · </small>'+esc(t.drill)+'</p>':'')+
   (t.word||t.drill?'<div class="tools">'+btn('speakShadowTarget','Listen','soft','sound',i)+'</div>':''))).join(''):
  (a.word_notes?.length?'':box('<p>No specific sound or stress drills were returned for this take.</p>'));
 return pronStage(r,'review',more22('geminiPron22','Saved feedback',
  '<article class="coach review22"><div class="speakRow">'+eyebrow('Pronunciation feedback · '+(a.confidence==='medium'?'Medium':'Low')+' confidence')+spk([a.chunk_drill||a.focus,a.strength].filter(Boolean).join('. '),'Listen to pronunciation feedback')+'</div>'+
  '<h2>'+esc(a.chunk_drill||a.focus)+'</h2>'+
  (a.strength?'<p>'+esc(a.strength)+'</p>':'')+
  '</article>'+
  Studio.evidence(r)+section('Target vs what Gemini heard')+box(
   '<small>Target sentence</small><div class="quote">'+esc(r.text||r.prompt)+'</div>'+
   '<small>What Gemini heard</small><p class="transcript">'+esc(a.heard_transcript||a.transcript)+'</p>'+
   (a.overall_score!=null?dataLine('Match score',a.overall_score+' / 100'):'')+
   '<div class="tools playback">'+(a.chunk_drill?btn('speakShadowChunk','Hear chunk drill','soft','sound'):'')+
   (r.text?btn('hearSound7','Hear target','soft','sound'):'')+'</div>')+
  targets+attemptGrade(r)+
  more22('facts22','Progress and model details',facts+compare+source)+
  (saving?btn('saveCall','Save','link'):'')));
}
let reportView32={id:'',key:'overview'};
function compareAttempts34(r){
 if(!r.parent||r.flagged)return '';
 const earlier=learningState().log.find(x=>x.id===r.parent&&!x.flagged&&x.time<r.time);
 if(!earlier)return '';
 let before=earlier.ai?.corrections?.find(c=>r.repair&&C.skillTag(c.tag)===C.skillTag(r.repair))?.said;
 if(!before)try{before=speech20(read20(earlier))}catch{before=''}
 const after=speech20(r);
 if(!before&&!canPlay(earlier)||!after&&!canPlay(r))return '';
 const canDiff=before&&after&&before.length*after.length<=1600000;
 const [beforeHtml,afterHtml]=canDiff?mistakeComparison32(before,after):[esc(clean20(before||'',350)),esc(clean20(after||'',350))];
 const verified=!!(r.ai?.usable&&!r.ai._partial);
 const status=verified?'Reviewed retry':r.grade?'Self-reviewed · Not yet verified':'Pending review';
 const sample=(row,label,html)=>'<div class="compareCol34"><div class="row"><b>'+label+'</b>'+
  (canPlay(row)?playBtn(row,'Hear '+label.toLowerCase()):'')+'</div><p>'+(html||'<small>No transcript available.</small>')+'</p></div>';
 return '<section class="card compareCard34" aria-label="Compare attempts"><div class="row"><b>Compare attempts</b><span class="compareStatus34">'+esc(status)+'</span></div>'+
  '<div class="compareCols34">'+sample(earlier,'Before',beforeHtml)+sample(r,'Now',afterHtml)+'</div>'+
  '<small>A single retry does not prove mastery. Use it again in a new situation on another day.</small>'+
  btn('history','View earlier attempt','link','right',earlier.id)+'</section>';
}
let upgradeJob37=null;
function exchanges37(r){
 if(r.mode==='live')return discussionRows35(r,true);
 return [{id:'1',prompt:r.prompt||'',answer:r.ai?.transcript||r.caption||''}];
}
function validUpgrades37(r,values=r.upgrades37){
 if(!Array.isArray(values))return [];
 const rows=new Map(exchanges37(r).map(row=>[row.id,row])),seen=new Set(),out=[];
 for(const v of values){
  const row=rows.get(v?.id);
  if(!row?.answer||seen.has(row.id)||v.source!==row.answer||v.question!==row.prompt||v.level!==r.level||
   !['corrected','upgrade','why'].every(k=>typeof v[k]==='string'&&v[k].trim()&&v[k].length<=180000))continue;
  seen.add(row.id);
  const {id,level,question,source,corrected,upgrade,why}=v;
  out.push({id,level,question,source,corrected,upgrade,why});
 }
 return out;
}
// Keep unfinished fragments in memory until the complete answer validates.
const fragments37=new WeakMap();
function plan37(r){
 if(!r||r.flagged||r.ai?.grammarOnly||r.ai?.shadow||r.esl23?.kind==='grammar'||r.mode==='shadow'||!C.levels.includes(r.level))return null;
 const done=new Set(validUpgrades37(r).map(v=>v.id)),level=r.level,target=rewriteTarget22(level);
 const batches=[];
 let answers=[],size=0;
 for(const {id,prompt:question,answer} of exchanges37(r)){
  if(!answer.trim()||done.has(id))continue;
  if(answer.length>16000){
   if(answers.length){batches.push(JSON.stringify({level,target,answers}));answers=[];size=0}
   let rest=answer;
   while(rest){
    let end=Math.min(16000,rest.length);
    if(end<rest.length){
     const space=rest.lastIndexOf(' ',end-1);
     if(space>8000)end=space+1;
     else if(/[\uD800-\uDBFF]/.test(rest[end-1]))end--;
    }
    const part=rest.slice(0,end);
    rest=rest.slice(end);
    if(part.trim())batches.push(JSON.stringify({level,target,answers:[{id,question,answer:part}]}));
   }
   continue;
  }
  if(answers.length&&(size+answer.length+question.length>16000)){
   batches.push(JSON.stringify({level,target,answers}));answers=[];size=0;
  }
  answers.push({id,question,answer});size+=answer.length+question.length;
 }
 if(answers.length)batches.push(JSON.stringify({level,target,answers}));
 if(batches.some(t=>t.length>100000))return {tooLong:true};
 return batches.length?{id:r.id,model:selectedModel('google'),batches}:null;
}
function preview37(q){
 if(q.tooLong)return '<p>A question exceeds the model input limit. You can still send the regular review.</p>';
 const warning=q.batches.length>2?'<p role="alert"><b>Long transcript</b> · Comparing all answers needs '+q.batches.length+' separate Google requests. Each may cost money. You can skip comparison.</p>':'';
 return warning+'<details class="preview"><summary>Comparison · '+q.batches.length+' extra Gemini text request(s)</summary><b class="modelId">'+esc(q.model)+'</b><p>Google receives these questions and answers for corrections and upgrades. No audio. Charges and provider retention may apply.</p>'+
 q.batches.map(t=>'<p class="transcript">'+esc(t)+'</p>').join('')+'</details>';
}
function askUpgrade37(){
 if(busy||!item?.ai?.usable||!state.log.includes(item))return;
 if(!hasKey('google'))return send('googleKey');
 if(!selectedModel('google'))return openModels('google');
 const q=plan37(item);
 if(!q)return;
 if(q.tooLong)return toast('Question exceeds the model input limit. No answers sent.');
 upgradeJob37=q;
 sheet('Compare answers',preview37(q),btn('sendUpgrade37',q.batches.length>2?'Send all '+q.batches.length+' requests':'Send to Google','btn')+btn('dismiss','Cancel','link'));
}
function current37(q){
 if(!q||q.tooLong||!state.log.includes(item)||!item.ai?.usable||!hasKey('google'))return false;
 const fresh=plan37(item),partial=fragments37.get(q);
 if(partial){
  if(!fresh?.batches||fresh.batches.slice(0,partial.sent.length).some((t,i)=>t!==partial.sent[i]))return false;
  fresh.batches.splice(0,partial.sent.length);
 }
 return JSON.stringify(q)===JSON.stringify(fresh);
}
function sendUpgrade37(){
 if(busy)return;
 const q=upgradeJob37;
 upgradeJob37=null;
 if(!current37(q))return;
 if(allowance8(false).left<q.batches.length)return toast('Not enough requests left for the full comparison. Your report is saved.');
 upgradeJob37=q;requested='upgrade37';
 showBusy('Comparing answers · '+q.batches.length+' remaining');
 send('liveReview',{provider:'google',model:q.model,text:q.batches[0],upgrade37:true});
}
function receiveUpgrade37(v){
 if(!busy||requested!=='upgrade37')return;
 const q=upgradeJob37;
 upgradeJob37=null;busy=requested='';hide();
 if(!current37(q))return;
 const {level,answers}=JSON.parse(q.batches[0]);
 const rows=Array.isArray(v?.upgrades)?v.upgrades:[];
 const original=answers.length===1&&exchanges37(item).find(a=>a.id===answers[0].id);
 let results;
 if(original&&original.answer.length>16000){
  const part=validUpgrades37(item,rows.map(x=>({...x,level,source:original.answer,question:original.prompt})));
  if(rows.length!==1||rows[0]?.id!==original.id||part.length!==1)return toast('Incomplete comparison. Try again from your report.');
  const partial=fragments37.get(q)||{sent:[],parts:[]};
  partial.parts.push(part[0]);
  if(q.batches.length>1&&JSON.parse(q.batches[1]).answers[0].id===original.id){
   partial.sent.push(q.batches.shift());
   fragments37.set(q,partial);upgradeJob37=q;return sendUpgrade37();
  }
  fragments37.delete(q);
  const join=k=>partial.parts.map(x=>x[k]).join(' ');
  results=validUpgrades37(item,[{...part[0],corrected:join('corrected'),upgrade:join('upgrade'),why:join('why')}]);
 }else results=validUpgrades37(item,rows.map(x=>{
  const a=answers.find(a=>a.id===x?.id);
  return {...x,level,source:a?.answer,question:a?.question};
 }));
 if(rows.length!==answers.length||results.length!==answers.length)return toast('Incomplete comparison. Try again from your report.');
 if(!change20(item,{upgrades37:validUpgrades37(item).concat(results)}))return toast('Could not save the comparison.');
 render(false);
 q.batches.shift();
 if(q.batches.length){upgradeJob37=q;sendUpgrade37()}
}
function compare37(r,rows){
 const level=r.level,target=rewriteTarget22(level);
 const changed=(before,after)=>before.length*after.length<=16000000?mistakeComparison32(before,after)[1]:esc(after);
 const line=(label,html)=>'<div class="answerLine35"><small>'+esc(label)+'</small><p>'+html+'</p></div>';
 return '<h2>Compare answers</h2><small>Highlights show edits from the line above. Check that the suggestions keep your meaning.</small>'+
 exchanges37(r).map(row=>{
  const v=rows.find(x=>x.id===row.id);
  return '<article class="exchange35 compare37"><h3>Turn '+row.id+'</h3>'+
   (row.prompt?line(r.mode==='live'?'Coach':'Prompt',esc(row.prompt)):'')+
   line('Original',esc(row.answer||'No answer captured.'))+
   (v?line('Corrected · '+level,changed(row.answer,v.corrected))+
    line((level===target?'Refined':'Next level')+' · '+target,changed(v.corrected,v.upgrade))+
    line('Why this works',esc(v.why)):'')+'</article>';
 }).join('');
}
function detailedCoach35(r){
 const a=r.ai,level=r.level||state.level,next=rewriteTarget22(level);
 const spk=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
 const line35=(label,text)=>text?'<div class="answerLine35"><div class="speakRow"><small>'+esc(label)+'</small>'+spk(text,'Listen to '+label)+'</div><p>'+esc(text)+'</p></div>':'';
 const notes=[['What went well',a.strength],['What to improve',a.focus],['Coach’s observations',a.evidence],['Next exercise',a.drill]];
 const seen=new Set();
 const coachTexts=[];
 const coach=notes.map(([label,text])=>{
  if(typeof text!=='string'||!text.trim()||seen.has(text))return '';
  seen.add(text);coachTexts.push(label+'. '+text);return line35(label,text);
 }).join('');
 const rows=discussionRows35(r),reviews=new Map((a.answerReviews||[]).map(v=>[v.id,v]));
 const compare=(current,upgrade,why)=>line35('Corrected · '+level,current)+
  (next===level?'':line35('Next level · '+next,upgrade))+line35('Coach’s feedback',why);
 const transcript=r.mode==='live'?(r.turns||[]).map(t=>line35(t.who==='input'?'You':'Partner',t.text)).join(''):
  line35('Your transcript',a.transcript||r.caption);
 const audio=r.audioReview23&&a.transcript?more22('audioText35','Audio transcript',line35('From the recording',a.transcript)):'';
 const skipped=deviceEsl31(r)?remaining31(r)?.questions||[]:[];
 const unanswered=skipped.length?'<div class="speakRow"><h3>Unanswered questions</h3>'+spk(skipped.join('. '),'Listen to unanswered questions')+'</div>'+skipped.map((q,i)=>line35('Question '+(i+1),q)).join(''):'';
 const coachHeading='<div class="speakRow"><h2>Coach feedback</h2>'+spk(coachTexts.join(' '),'Listen to all coach feedback')+'</div>';
 const upgrades=validUpgrades37(r);
 if(upgrades.length)return '<section class="coachNotes35">'+coachHeading+coach+'</section>'+compare37(r,upgrades)+unanswered+audio;
 const exchanges=rows.map(row=>{
  const review=reviews.get(row.id);
  const missing=row.answer&&(!review?.corrected||(next!==level&&!review?.upgrade));
  const heading=row.prompt?'Question '+row.id:'Answer '+row.id;
  return '<article class="exchange35"><div class="speakRow"><h3>'+esc(heading)+'</h3>'+spk([row.prompt,row.answer,review?.coach].filter(Boolean).join('. '),'Listen to '+heading)+'</div>'+
   line35('Partner',row.prompt)+line35('Your answer',row.answer||'No answer captured.')+
   (review?compare(review.corrected,review.upgrade,review.coach):'')+
   (missing?'<small>Not all versions were returned for this answer.</small>':'')+'</article>';
 }).join('');
 const example=compare(a[level.toLowerCase()],a[next.toLowerCase()],a.rewriteWhy);
 return '<section class="coachNotes35">'+coachHeading+coach+'</section>'+
  (rows.length?'<h2>Discussion transcript</h2>'+exchanges+unanswered:'<h2>Transcript</h2>'+transcript)+audio+
  (example&&(!rows.length||!reviews.size)?'<section class="exchange35"><div class="speakRow"><h3>Session example</h3>'+spk([a[next.toLowerCase()]||a[level.toLowerCase()],a.rewriteWhy].filter(Boolean).join('. '),'Listen to session example')+'</div>'+line35('Original excerpt',a.original)+example+'</section>':'');
}
function primaryRecommendation32(r){
 const a=r?.ai||{};
 const gram=!!a.grammarOnly;
 const rawFixes=Array.isArray(a.corrections)?a.corrections:[];
 const validFixes=rawFixes.map((c,i)=>({c,i})).filter(({c})=>c&&!C.optionalWording(c)&&c.said&&c.better&&c.said!==c.better);
 const order=practiceOrder34(r);
 const focusText=clean20(a.focus||'',1500);
 const focusLow=focusText.toLowerCase();
 const phrases=Array.isArray(a.phrases)?a.phrases.filter(p=>typeof p==='string'&&p.trim()):[];
 const vocabFocus=!gram&&phrases.length>0&&/\b(vocab|vocabulary|word choice|expression|expressions|phrase|phrases|collocation|collocations|idiom|idioms|lexical|synonym)\b/i.test(focusLow);
 const grammarFocus=/\b(past|present|future|tense|article|articles|preposition|prepositions|agreement|plural|modal|conditional|passive|word order|gerund|infinitive|clause|verb|noun|pronoun|subject|grammar|accuracy|perfect|continuous|simple|comparative|superlative)\b/i.test(focusLow);
 const hasTranscript=!!(typeof speech20==='function'?speech20(r):(a.transcript||r.caption||''));
 const stopWords=new Set(['your','with','this','that','from','have','more','when','what','about','focus','work','practise','practice','using','used','make','making','keep','clear','better','form','forms','sentence','sentences','speaking','answer','answers']);
 const wordsOf=s=>new Set(String(s||'').toLowerCase().match(/[a-z]{4,}/g)||[]);
 const focusWords=wordsOf(focusLow);
 const matchesFocus=({c})=>{
  if(!focusLow)return false;
  const tag=String(c.tag||'').toLowerCase().trim();
  const canon=typeof C.skillTag==='function'?C.skillTag(c.tag||'').toLowerCase().trim():tag;
  const terms=[tag,canon].filter(t=>t.length>=3);
  if(terms.some(t=>focusLow.includes(t)))return true;
  for(const w of wordsOf(canon+' '+tag)){
   if(!stopWords.has(w)&&focusWords.has(w))return true;
  }
  return false;
 };
 const matching=validFixes.find(matchesFocus);
 if(matching){
  const {c,i}=matching;
  return {kind:'correction',action:'choice32',value:'report:'+i,label:'Practise '+(c.tag||'this mistake'),
   heading:c.tag||'Next step',reason:c.why||('“'+c.said+'” → “'+c.better+'”'),correction:c,index:i,icon:'tick'};
 }
 if(order.length&&!(vocabFocus&&!grammarFocus)){
  const idx=Number(order[0].slice(7));
  const c=rawFixes[idx];
  if(c&&!C.optionalWording(c)){
   return {kind:'correction',action:'choice32',value:order[0],label:'Practise '+(c.tag||'my mistakes'),
    heading:c.tag||'Recurring mistake',reason:c.why||('“'+c.said+'” → “'+c.better+'”'),correction:c,index:idx,icon:'tick'};
  }
 }
 if(validFixes.length&&!vocabFocus&&!grammarFocus){
  const {c,i}=validFixes[0];
  return {kind:'correction',action:'choice32',value:'report:'+i,label:'Practise '+(c.tag||'this mistake'),
   heading:c.tag||'Next step',reason:c.why||('“'+c.said+'” → “'+c.better+'”'),correction:c,index:i,icon:'tick'};
 }
 if(!gram&&phrases.length&&(vocabFocus&&!grammarFocus||(!grammarFocus&&!validFixes.length&&hasTranscript&&!focusLow))){
  return {kind:'vocab',action:'wordQuiz33',value:'report:0',label:'Practise vocabulary',
   heading:'Useful vocabulary',reason:focusText||'Try recalling the expressions from this session.',icon:'book'};
 }
 return {kind:'retry',action:'drill',value:'',label:'Try a new answer',
  heading:focusText&&!grammarFocus?'Your next step':(grammarFocus?'Practice focus':'Your next step'),
  reason:focusText||clean20(a.drill||'',200)||'Record a short new answer to practise again.',icon:'mic'};
}
function reportSections32(r,previous,details){
 const a=r.ai,gram=a.grammarOnly;
 if(reportView32.id!==r.id)reportView32={id:r.id,key:'overview'};
 const names={overview:'Summary',mistakes:'Fixes',words:'Words',practice:'Practice'};
 if(gram)delete names.words;
 const active=Object.hasOwnProperty.call(names,reportView32.key)?reportView32.key:'overview';
 const panel=(key,html)=>'<section id="review32-'+key+'" aria-label="'+names[key]+'"'+(key===active?'':' hidden')+'>'+html+'</section>';
 const order=practiceOrder34(r),count=order.length;
 const rankedReport={...r,ai:{...a,corrections:order.map(key=>a.corrections[Number(key.slice(7))])}};
 const grammar=grammarPick(rankedReport);
 const rec=primaryRecommendation32(r);
 const start=btn(rec.action,esc(rec.label),'btn lime',rec.icon,rec.value);
 const unit=grammar.id?list(line(murphyTitle(grammar.id),'Recommended grammar · Unit '+grammar.id,'book','unit',grammar.id)):'';
 const view=state.prefs.feedbackView||'Balanced';
 const expand=html=>view==='Detailed'?html.replace(/<details class="card more22" id="(analysis22|grammar32)">/g,'<details class="card more22" id="$1" open>'):html;
 const spk32=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
 const takeawayDiff=(()=>{
  if(rec.kind!=='correction'||!rec.correction?.said||!rec.correction?.better)return '';
  const [origHtml,fixHtml]=mistakeComparison32(rec.correction.said,rec.correction.better);
  const whyText=clean20(rec.correction.why||'',320);
  const shortWhy=whyText.match(/^.{1,160}?[.!?](?=\s|$)/)?.[0]||whyText;
  return '<div class="feedbackHeroDiff">'+
   '<div class="diffRow"><small>You said</small><p class="said">'+origHtml+'</p></div>'+
   '<div class="diffRow fixed"><div class="speakRow"><small>Try</small>'+spk32(rec.correction.better+(shortWhy?'. '+shortWhy:''),'Listen to suggested fix')+'</div><p><b>'+fixHtml+'</b></p></div>'+
   (shortWhy?'<p class="diffWhy">'+esc(shortWhy)+'</p>':'')+'</div>';
 })();
 const summary=view==='Quick'&&count?correctionPanel(r,'Quick'):quickReview22(r,true);
 const canCompare=view!=='Quick'&&!gram&&a.usable&&state.log.includes(r);
 const offer=canCompare&&plan37(r)?btn('askUpgrade37',r.upgrades37?.length?'Compare remaining answers':'Compare answers with Gemini','btn alt'):'';
 const saved37=canCompare&&view==='Balanced'&&validUpgrades37(r).length?more22('compare37','Compare answers',compare37(r,validUpgrades37(r))):'';
 const retryCompare=compareAttempts34(r);
 const overview=voicePanel38(r)+
  (view==='Detailed'&&!gram?partialNote31(a)+detailedCoach35(r):summary+takeawayDiff)+
  start+retryCompare+offer+saved37+
  expand(improve22(r,details+goalReport34(r),true));
 const task=clean20(a.drill||a.focus||'',4000);
 const question=task.match(/(?:^|['“"‘]|[.:!]\s+)([^'“"‘.!?]{5,150}\?)/)?.[1];
 const prompt=question||task.match(/^.{1,160}?[.!?](?=\s|$)/)?.[0]||(task.length<=160?task:'Record a new answer');
 const plan='<article class="challenge32"><div class="speakRow">'+eyebrow('Speaking challenge')+spk32(prompt,'Listen to speaking challenge')+'</div><h2>'+esc(prompt)+'</h2>'+
  (task!==prompt?more22('tips32','Full instructions','<p>'+esc(task)+'</p>'):'')+
  btn('drill','Record a new answer','btn','mic')+'</article>'+
  (active==='practice'&&typeof SpeakingPractice40!=='undefined'&&SpeakingPractice40.reportExercise(r,rec)?btn('transfer40','Speak in a new situation','btn alt','mic','report'):'')+
  more22('plan32','More practice',start+practicePlan(r))+remainingPanel31(r);
 return '<nav class="reportNav32" aria-label="Review sections">'+Object.keys(names).map(k=>{
  const n=k==='mistakes'?count:k==='words'?a.phrases.length:0;
  return '<button data-a="reportView32" data-v="'+k+'" aria-label="'+names[k]+(n?' ('+n+')':'')+'" aria-pressed="'+(k===active)+'">'+names[k]+'</button>';
 }).join('')+'</nav>'+
  panel('overview',overview+topicActions(r)+nextStep(r))+panel('mistakes',correctionPanel(r,view==='Detailed'?view:'Balanced')+expand(more22('grammar32','Grammar practice',unit+grammarCard(rankedReport)+repeatedLanguage31(r))))+
  (gram?'':panel('words',vocabulary22(r)||box('No expressions were available for this sample.')))+
  panel('practice',plan);
}
function report22(r,previous){
 const a=r.ai,live=isLive20(r),can=canPlay(r),gram=!!a?.grammarOnly;
 const stats=live?null:C.stats(a,r.seconds);
 const device=deviceEsl31(r);
 const source=promptDetails(r)+(device?'<small>Device practice · Typed or dictated answers</small>':live?'<small class="modelId">Google Live · '+esc(r.voiceModel||'Model not recorded')+'</small>':'')+
  '<small class="modelId">'+esc(validProvider(r.provider)||r.provider==='free'?providerName(r.provider):(live||r.textReview20?'Provider not recorded':'Legacy provider'))+' · '+esc(r.reportModel||'Model not recorded')+
  (r.audioReview23?' · Audio + Q&amp;A review':(device?' · Text review':live||r.textReview20?' · Based on captions':' · Audio review'))+'</small>'+
  (r.reportedModel?'<small class="modelId">Provider returned · '+esc(r.reportedModel)+'</small>':'')+sourceNotes(r);
 const check=live?(r.mock?mockResult(r):checkResult(r)):r.mode==='monthly'?monthlyResult(r):attemptGrade(r);
 const sounds=(C.notes(r).length?soundSummary(r):'')+(r.sound20?box('<b>Voice practice</b><p>'+esc(r.sound20)+'</p>'):'')+compareSound(r);
 const context=live?'<p>'+esc(r.prompt)+'</p>'+transcriptPanel(r):
  '<p>'+esc(r.prompt)+'</p><small>'+esc(r.captionBy||'Transcript')+(r.incomplete?' · Partial':'')+'</small>'+
  transcriptContent22(r,a.transcript||r.caption||'')+videoLink21(r)+listenReview(r);
 const facts=live?'<small>'+(device?'Device practice · ':clock(r.seconds)+' call · ')+C.stats({transcript:learnerText(r)},r.seconds).words+' words from you</small>':
  metrics([[clock(r.seconds),'Recorded'],[clock(r.voice),'Speech ≈'],[r.pauses,'Long pauses']])+
  metrics([[stats.words,'Words'],[stats.pace,'Words/min'],[stats.fillers,'Um / uh']])+
  '<small>Noise can affect speech and pause estimates.</small>';
 const before=r.parent&&state.log.find(q=>q.id===r.parent);
 const prior=before||state.log.find(q=>q.id!==r.id&&q.time<r.time&&q.mode===r.mode);
 const compare=prior&&!device&&!deviceEsl31(prior)?section(before?'Compare attempts':'Previous session in this mode')+
  box(dataLine(live?'Call time':'Recorded time',clock(prior.seconds)+' → '+clock(r.seconds))+
   (!live?dataLine('Estimated speech',clock(prior.voice)+' → '+clock(r.voice))+dataLine('Long pauses',prior.pauses+' → '+r.pauses):'')+
   (prior.ai?.focus?'<small>Earlier focus</small><p>'+esc(prior.ai.focus)+'</p>':'')+
   (canPlay(prior)?playBtn(prior,'Play earlier take'):'')):'';
 const saving=live&&(isDraft()||unsavedReport===r);
 const actions=btn('day20','Review this day','link','chart',C.dayNo(r.time))+takeMenu20(r)+
  (live?repeatConversation31(r):canRepeatTopic(r)?'':btn('retry','Try again','btn alt','refresh'))+
  flagControl8(r)+btn('remove','Delete this session','link negative');
 if(r.mode==='shadow'&&a?.shadow)return shadowReport22(r,can,facts,compare,source,actions,saving);
 const allowAudio=can&&googleReady&&!r.check&&!r.mock&&(['topic','shadow'].includes(r.mode)||(live&&!gram&&r.esl23?.kind!=='grammar'));
 const reEval=!saving&&!r.flagged&&(speech20(r)||allowAudio);
 return header(device?'ESL review':live?(gram?'Grammar review':'Live review'):'Session report',saving?btn('saveCall','Save','link'):btn('done','Done','link'))+
  (saving?'<p role="alert">This report could not be saved. Free up space and tap Save.</p>':'')+
  eyebrow(esc(title20(r))+' · '+fmt(r.time))+
  (can&&!r.keep?'<div class="row"><small>Leaving deletes this audio.</small>'+btn('retain','Keep audio','soft')+'</div>':'')+
  checkWarning(r)+((r.check||r.mock||['placement','check','monthly'].includes(r.mode))?check:'')+
  wordResult32(r)+Studio.selfCheck(r)+repeatResult22(r)+reportSections32(r,previous,
   coachEvidence28(r)+progressSince22(r)+turnEvidence28(r)+studyPanel(r,previous)+
   (!live&&!['placement','check','monthly'].includes(r.mode)?check:'')+episodeReport10(r))+
  more22('session32','Session details and actions',
  (gram||device?'':more22('pronounce22','Pronunciation',sounds))+
  more22('recording22',live?'Conversation transcript':'Transcript and playback',(can?playback20(r):'')+context+transcriptDrill28(r))+
  (reEval?more22('reviewAgain','Re-evaluate session',
   (allowAudio?'<p>Re-check your recording audio'+(live?' with your Q&amp;A (all 6 skills)':' (all skills)')+' or compare a text-only second opinion.</p>'+btn('sendGoogleAudio',live?'Check all 6 skills with audio + Q&amp;A':'Re-check audio with Gemini','btn alt','sound'):'<p>Compare a second opinion against your saved report. Choose Keep original report or confirm Replace report.</p>')+
   (speech20(r)?reportControls():'')):'')+
  more22('facts22','Progress and model details',facts+(gram||device?'':fluencyCard(r))+compare+source)+
  (saving?'':more22('options22','More actions',actions)));
}

const vocabularyStages22={
 discovered:['Discovered','Available to practise.'],
 recognition:['Recognised','You recognised the word, spelling or meaning in a review.'],
 recall:['Recalled','You reported recalling the expression, or used it in a Live recall prompt without an answer hint.'],
 guided:['Used with support','You used the expression in prompted speaking with support.'],
 spontaneous:['Used spontaneously','The expression appeared in an unaided speaking transcript.'],
 retained:['Retained','The expression appeared in different unaided speaking tasks at least 21 days apart.']
};
function vocabularyEvidence22(w,use,recognized){
 const ranges=[...(use?.unaidedRanges||[])];
 const earliest=ranges.reduce((best,entry)=>!best||entry[1].first<best[1].first?entry:best,null);
 const retained=earliest&&ranges.some(([context,{first,last}])=>context!==earliest[0]&&
  Math.max(last-earliest[1].first,earliest[1].last-first)>=21);
 const last=use?.unaidedLast??null;
 if(retained)return {stage:'retained',last};
 if(last!==null)return {stage:'spontaneous',last};
 if(use?.guided)return {stage:'guided',last};
 if(w.stage>0&&!w.personal)return {stage:'recall',last};
 return {stage:recognized||w.personal&&w.stage>0?'recognition':'discovered',last};
}
function strongerVocabulary22(a,b){
 const stages=Object.keys(vocabularyStages22);
 if(!a||!b)return a||b;
 return stages.indexOf(a.stage)>=stages.indexOf(b.stage)?a:b;
}
function vocabularyCard22(p,i){
 const w=p.personalWords22[i];
 if(!w)return null;
 const saved=p.deck.find(x=>normalPhrase(x.phrase)===normalPhrase(w.phrase));
 return {...w,evidence22:strongerVocabulary22(w.evidence22,saved?.evidence22)};
}
function wordEvidence22(w){
 const base=w?.evidence22||{stage:'discovered',last:null};
 if(!w||base.last!==null||typeof skillStats22!=='function')return base;
 const stats=skillStats22({practiceType:'word',better:w.phrase});
 const stage=stats?.independent?'recall':stats?.hinted?'guided':'discovered';
 return strongerVocabulary22(base,{stage,last:null});
}
function vocabularyBadge22(evidence){
 const [label,description]=vocabularyStages22[evidence.stage];
 return '<p><b>'+label+'</b> · '+description+'</p>';
}
function vocabularySummary22(p=profile(),sinceDay=0){
 const words=new Map();
 for(const w of [...p.deck,...(p.personalWords22||[])]){
  const key=normalPhrase(w.phrase)||w.phrase.toLowerCase();
  words.set(key,strongerVocabulary22(words.get(key),w.evidence22));
 }
 const totals={total:words.size,spontaneous:0,retained:0,used:0};
 for(const e of words.values()){
  if(e?.stage==='spontaneous'||e?.stage==='retained')totals[e.stage]++;
  if(e?.last!=null&&e.last>=sinceDay)totals.used++;
 }
 return totals;
}
const collocationPatterns15=[
 {simple:'very good',upgrades:['highly effective','well-suited','a strong choice'],pattern:'prove highly effective when + -ing',example:'A short trial proved highly effective when introducing the new timetable.'},
 {simple:'very bad',upgrades:['counterproductive','a major setback','unsustainable'],pattern:'turn out to be counterproductive',example:'Rushing the handover turned out to be counterproductive.'},
 {simple:'big problem',upgrades:['a pressing issue','a major constraint','a serious bottleneck'],pattern:'pose a serious constraint on + noun',example:'Limited storage poses a serious constraint on weekend deliveries.'},
 {simple:'a lot of',upgrades:['a substantial amount of','a wide range of','considerable'],pattern:'require considerable + noun',example:'Coordinating three teams requires considerable preparation.'},
 {simple:'really important',upgrades:['crucial','a top priority','decisive'],pattern:'play a decisive role in + -ing',example:'Clear expectations play a decisive role in avoiding delays.'},
 {simple:'make a decision',upgrades:['reach a consensus','weigh up the options','settle on a plan'],pattern:'weigh up the trade-offs before + -ing',example:'We need to weigh up the trade-offs before committing to a date.'},
 {simple:'think about',upgrades:['take into account','reconsider','evaluate'],pattern:'take + noun + into account',example:'The committee should take commuting times into account.'},
 {simple:'get better',upgrades:['make steady progress','gain confidence','sharpen'],pattern:'make measurable progress in + noun',example:'Daily speaking helped her make measurable progress in fluency.'}
];
function passiveVocabulary15(p=profile()){
 const items=[];
 const seen=new Set();
 for(const w of [...(p.deck||[]),...(p.personalWords22||[])]){
  const key=normalPhrase(w.phrase);
  if(!key||seen.has(key))continue;
  seen.add(key);
  const ev=w.evidence22||wordEvidence22(w);
  const understood=ev.stage==='recognition'||ev.stage==='recall'||(w.stage||0)>=1;
  const rarelySpoken=ev.last===null&&ev.stage!=='spontaneous'&&ev.stage!=='retained';
  if(understood&&rarelySpoken){
   items.push({phrase:w.phrase,meaning:w.meaning||'',stage:ev.stage,recallStage:w.stage||0,lapses:w.lapses||0,contexts:w.contexts||0,topic:w.topic||''});
  }
 }
 return items.sort((a,b)=>b.recallStage-a.recallStage||b.lapses-a.lapses||a.phrase.localeCompare(b.phrase));
}
function simpleVocabDependence15(rows=[]){
 const counts=new Map();
 for(const r of rows){
  if(!r||r.flagged)continue;
  const text=(' '+phraseText(r.mode==='live'?(r.turns||[]).filter(t=>t.who==='input').map(t=>t.text).join(' '):(r.caption||r.ai?.transcript||''))+' ');
  if(text.trim().length<12)continue;
  for(const entry of collocationPatterns15){
   if(text.includes(' '+entry.simple+' ')){
    const cur=counts.get(entry.simple)||{entry,sessions:0};
    cur.sessions++;
    counts.set(entry.simple,cur);
   }
  }
 }
 return [...counts.values()].filter(x=>x.sessions>=2).sort((a,b)=>b.sessions-a.sessions).map(x=>({
  simple:x.entry.simple,sessions:x.sessions,upgrades:x.entry.upgrades,pattern:x.entry.pattern,example:x.entry.example
 }));
}
function adaptiveInterval15(stage=0,lapses=0,independentDays=0){
 const base=[1,1,3,7,14,30,60,90][Math.max(0,Math.min(7,stage))]||1;
 if(lapses>=2)return Math.max(1,Math.round(base*0.6));
 if(independentDays>=2&&stage>=2)return Math.min(90,Math.round(base*1.25));
 return base;
}
function delayedRecallTask15(w,usedContexts=[]){
 if(!w||!w.phrase)return null;
 const domains=[
  ['work','Explain a schedule change to a colleague without reading from notes.'],
  ['travel','Handle an unexpected route change while speaking to a travel companion.'],
  ['community','Propose a practical improvement at a local neighbourhood meeting.'],
  ['study','Explain a difficult trade-off to a study partner in your own words.'],
  ['everyday','Give a friend a clear recommendation between two competing plans.']
 ];
 const used=new Set((usedContexts||[]).map(x=>String(x||'').toLowerCase()));
 const chosen=domains.find(([d])=>!used.has(d))||domains[0];
 const cue=w.meaning?'Express this idea in your own sentence: '+w.meaning:'Use the target expression naturally in this new situation.';
 return {domain:chosen[0],prompt:chosen[1]+' '+cue,hint:'',modelAnswer:null,showAnswer:false,unfamiliar:true,targetKey:normalPhrase(w.phrase)};
}
function personalizedGrammarDrill15(p=profile(),limit=3){
 const dismissed=new Set([...(p.dismissedTags||[]),...(p.mastered||[])].map(t=>C.skillTag(t)));
 const drills=[];
 const seen=new Set();
 for(const e of (p.errors||[])){
  const tag=C.skillTag(e.tag||e.better);
  if(!tag||dismissed.has(tag)||seen.has(tag)||e.strictMastered)continue;
  seen.add(tag);
  drills.push({
   tag,
   due:e.due,
   count:e.count||1,
   prompt:'Speak for 45 seconds in a new situation where you must apply '+tag+' accurately without hints.',
   hint:'',
   modelAnswer:null,
   unfamiliar:true
  });
  if(drills.length>=limit)break;
 }
 return drills;
}
function canAwardMastery15(evidence){
 if(!evidence||typeof evidence!=='object')return false;
 if(evidence.recognitionOnly||evidence.assistedOnly||evidence.stage==='recognition'||evidence.stage==='recall'||evidence.stage==='guided')return false;
 return (evidence.independentDays||0)>=2&&(evidence.distinctContexts||0)>=2;
}
function liveWordRecall22(w){
 const cue=practiceCue32(w);
 return startMistakeLive28({practiceType:'word',recall:true,tag:'Recall in context',better:w.phrase,why:w.meaning||'',practice:cue});
}
const bankViews22={words:'Words',phrases:'Phrases',due:'Due'};
let bankView22='words',bankCount22=15,bankQuery22='',bankCollection22='';
function bankRows22(){
 const day=C.dayNo(Date.now()),query=normalPhrase(bankQuery22),p=profile(),personal=bankView22==='personal';
 const rows=(personal?p.personalWords22:p.deck).map((w,i)=>({w,i})).filter(({w})=>{
  if(personal){
   if(bankCollection22&&bankCollection22!=='group:'+(w.collection||''))return false;
  }else{
   const type=/\s/.test(w.phrase)?'phrases':'words';
   if(bankView22==='due'?w.due>day:bankView22!==type)return false;
  }
  return !query||normalPhrase([w.phrase,w.source,w.example,w.meaning,w.collection].join(' ')).includes(query);
 });
 const count='<small class="bankCount22" role="status">'+rows.length+(rows.length===1?' result':' results')+'</small>';
 return count+(rows.length?rows.slice(0,bankCount22).map(({w,i})=>{
  const evidence=wordEvidence22(personal?vocabularyCard22(p,i):w);
  const usage=vocabularyStages22[evidence.stage][0];
  const due=w.due<=day?'Due now':w.due===day+1?'Tomorrow':'In '+(w.due-day)+' days';
  return '<button class="bankRow22" data-a="'+(personal?'card31':'recall')+'" data-v="'+i+'"><span><b class="bankPair22">'+(w.source&&normalPhrase(w.source)!==normalPhrase(w.phrase)?
   '<span>'+esc(w.source)+'</span><span aria-hidden="true"> → </span>':'')+'<span>'+esc(w.phrase)+'</span></b><small>'+
   esc([w.collection,usage,due].filter(Boolean).join(' · '))+'</small></span><span class="bankStage22" aria-label="Review stage '+w.stage+' of 7">'+w.stage+'/7</span>'+ic('right',16)+'</button>';
 }).join(''):personal&&!p.personalWords22.length?'<p>Add an expression and give it a collection name to group it with other entries.</p>':'<p>No matches. Try another search or filter.</p>')+
 (rows.length>bankCount22?btn('bankMore22','Show more','link'):'');
}
function bank22(){
 const personal=bankView22==='personal';
 const tabs=Object.entries(bankViews22).map(([key,name])=>
  '<button class="soft" data-a="bankTab22" data-v="'+key+'" aria-pressed="'+(key===bankView22)+'">'+name+'</button>').join('');
 const groups=personal?[...new Set(profile().personalWords22.map(w=>w.collection||''))].sort():[];
 const controls=personal?
  (groups.length?'<div class="tools"><label for="bankCollection22">Collection</label><select id="bankCollection22"><option value="">All collections</option>'+
   groups.map(g=>'<option value="'+esc('group:'+g)+'"'+(bankCollection22==='group:'+g?' selected':'')+'>'+esc(g||'Unfiled')+'</option>').join('')+'</select></div>':''):
  '<div class="bankTabs22" role="group" aria-label="Vocabulary filters">'+tabs+'</div>';
 sheet(personal?'Personal collections':'Vocabulary bank','<div class="tools">'+
  (personal?btn('bank22','Vocabulary bank','soft','book')+(profile().personalWords22.length<120?btn('word31','Add a word','soft','','new:personal'):''):btn('bank22','Personal collections','soft','book','personal'))+
  '</div><div class="bankControls22"><label for="filterWords22">Find a word or phrase</label><input type="search" id="filterWords22" value="'+esc(bankQuery22)+'" maxlength="80" autocomplete="off">'+
  controls+'</div><div id="bankRows22">'+bankRows22()+'</div>');
}
function refreshBank22(){
 bankCount22=15;
 $('bankRows22').innerHTML=bankRows22();
}
document.addEventListener('input',e=>{
 if(e.target.id==='filterWords22'&&$('bankRows22')){bankQuery22=e.target.value;refreshBank22()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='bankCollection22'&&$('bankRows22')){bankCollection22=e.target.value;refreshBank22()}
});
function wordQuestion36(w,candidates){
 const cue=practiceCue32(w);
 const alternatives=[...new Set(candidates)]
  .filter(x=>x&&x.toLowerCase()!==w.phrase.toLowerCase()).slice(0,3);
 const mask=recallMask32(w.phrase);
 const clue=[w.meaning,w.source].find(text=>text&&(!mask||!text.match(mask)));
 let question=cue.includes('____')?cue:clue||'';
 let title='Which expression was in your review?';
 if(!alternatives.length&&w.source&&normalPhrase(w.source)!==normalPhrase(w.phrase)){
  alternatives.push(w.source);
  if(!question)question='Choose the suggested wording for “'+w.source+'”.';
 }
 if(!question||!alternatives.length){
  title='Which spelling matches the saved expression?';
  question='';
  const letters=Array.from(w.phrase);
  const index=letters.findIndex(letter=>/\p{L}/u.test(letter));
  const typo=index<0?w.phrase+w.phrase:letters.map((letter,i)=>i===index?letter+letter:letter).join('');
  alternatives.splice(0,alternatives.length,typo);
 }
 alternatives.splice(Math.floor(Math.random()*(alternatives.length+1)),0,w.phrase);
 return {title,cue:question,options:alternatives,answer:w.phrase};
}
function recordRecognition22(phrase){
 const term=phraseText(phrase);
 if(term&&term.length<=80&&!state.journal.learning31?.events?.some(e=>e.kind==='wordchoice22'&&e.key===term&&e.correct)){
  Learning31.record({kind:'wordchoice22',key:term,correct:true,hinted:false,time:Date.now()});
 }
}
let wordQuiz33=null;
function practiceWord33(action,key,selected){
 const [source,index]=String(key).split(':');
 const report=source==='report',a=report?item?.ai:null;
 const entry=source==='dict'?state.journal.learning31?.words?.[index]:null;
 const w=entry?{...entry,phrase:entry.term}:report?{...a?.phraseDetails?.[index],phrase:a?.phrases?.[index],example:a?.examples?.[index]}:profile().deck[index];
 if(!w?.phrase)return;
 if(action==='wordLive33')return liveWordRecall22(w);
 const live=btn('wordLive33','Try with Gemini Live','btn','mic',key);
 if(action==='wordAnswer33'){
  const quiz=wordQuiz33;
  if(!quiz||quiz.key!==key||quiz.answer!==w.phrase||quiz.answered||!Number.isInteger(selected)||!quiz.options[selected])return;
  quiz.answered=true;
  const matched=quiz.options[selected]===w.phrase;
  if(matched)recordRecognition22(w.phrase);
  const results=quiz.options.map((option,i)=>{
   const correct=option===w.phrase,chosen=i===selected;
   const label=[correct?'Correct answer':'',chosen?'Your answer':''].filter(Boolean).join(' · ');
   return '<li class="choiceResult33'+(correct?' correct':'')+(chosen?' selected':'')+'">'+
    esc(option)+(label?'<small>'+label+'</small>':'')+'</li>';
  }).join('');
  return sheet(matched?'That’s right':'Compare with the saved example',
   (quiz.question?'<p class="quote">'+esc(quiz.question)+'</p>':'')+'<ul class="choiceResults33">'+results+'</ul>'+
   (w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+(w.improved||w.example?'<p>'+esc(w.improved||w.example)+'</p>':''),
   live+btn('wordQuiz33','Try again','link','refresh',key));
 }
 const candidates=[...(a?.phrases||[]),...(state.journal.learning31?.words||[]).map(x=>x.term),...profile().deck.map(x=>x.phrase)];
 const {title,cue:question,options:alternatives}=wordQuestion36(w,candidates);
 wordQuiz33={key,question,options:alternatives,answer:w.phrase,answered:false};
 sheet(title,(question?'<p class="quote">'+esc(question)+'</p>':'')+
  alternatives.map((option,i)=>btn('wordAnswer33',esc(option),'btn alt','',key+':'+i)).join(''));
}
function action22(a,v){
 if(a==='dismiss'||a==='back'||a==='cancel'){wordJob22=null;pendingReview22=null;upgradeJob37=null;}
 switch(a){
  case 'voiceOnly38':if(voiceOnly38(item))askGoogleAudio(true);break;
  case 'askUpgrade37':askUpgrade37();break;
  case 'sendUpgrade37':sendUpgrade37();break;
  case 'reportView32':{
   if(!item||!['overview','mistakes','words','practice'].includes(v))break;
   reportView32={id:item.id,key:v};
   const nav=document.querySelector('.reportNav32');
   if(nav){
    for(const b of nav.querySelectorAll('button')){
     const selected=b.dataset.v===v;
     b.setAttribute('aria-pressed',String(selected));
     $('review32-'+b.dataset.v).hidden=!selected;
     if(selected)b.focus({preventScroll:true});
    }
    nav.scrollIntoView({block:'nearest'});
   }
   break;
  }
  case 'allFix32':{
   const rows=C.errors(learningState()),start=+v||0;
   sheet('Mistake notebook',list(rows.slice(start,start+12).map((e,i)=>mistakeRow32(e,start+i)).join('')),
    (start?btn('allFix32','Previous','soft','',start-12):'')+(start+12<rows.length?btn('allFix32','Next','soft','',start+12):''));
   break;
  }
  case 'fresh32':case 'liveFix33':case 'listenFix32':case 'listenOriginal32':case 'choice32':case 'right32':case 'wrong32':case 'nextQuiz36':fixAction32(a,v);break;
  case 'wordQuiz33':case 'wordLive33':practiceWord33(a,v);break;
  case 'wordAnswer33':{
   const separator=v.lastIndexOf(':');
   practiceWord33(a,v.slice(0,separator),Number(v.slice(separator+1)));
   break;
  }
  case 'lessonLive33':
   if(page==='setup'&&lesson){
    const task={practiceType:'drill',tag:[C.modes[lesson.mode]?.[0],lesson.heading].filter(Boolean).join(' \u00b7 '),better:lesson.text,why:lesson.prompt};
    if(lesson.mode==='review'&&lesson.repair){
     task.tag=lesson.repair;delete task.practiceType;
     task.practice='Ask for an independent example before offering help.';
    }else if(lesson.unit&&unitTerms[lesson.unit-1]){
     task.unitId=lesson.unit;task.tag=unitTerms[lesson.unit-1];
    }else if(lesson.mode==='vocab'&&lesson.text&&lesson.slot>=0&&profile().due.some(w=>w.phrase===lesson.text)){
     task.practiceType='word';task.recall=true;task.tag='Recall in context';
    }
    startMistakeLive28(task);
   }
   break;
  case 'dismissUnhelpful22':dismissCorrection(+v,'unhelpful');break;
  case 'keepOriginalReview22':pendingReview22=null;hide();toast('Original report kept.');break;
  case 'replaceReportConfirm22':confirmReplaceReport22();break;
  case 'replaceReport22':replaceReport22();break;
  case 'bank22':
   bankView22=v==='personal'||Object.hasOwnProperty.call(bankViews22,v)?v:profile().deck.some(w=>w.due<=C.dayNo(Date.now()))?'due':profile().deck.some(w=>!/\s/.test(w.phrase))?'words':'phrases';
   bankQuery22='';bankCollection22='';bankCount22=15;bank22();break;
  case 'bankTab22':
   if(!Object.hasOwnProperty.call(bankViews22,v)||!$('bankRows22'))break;
   bankView22=v;
   for(const b of document.querySelectorAll('.bankTabs22 button'))b.setAttribute('aria-pressed',String(b.dataset.v===v));
   refreshBank22();break;
  case 'bankMore22':bankCount22+=15;$('bankRows22').innerHTML=bankRows22();break;
  case 'findWords22':askWords22();break;
  case 'sendWords22':sendWords22();break;
  case 'speakShadowChunk':if(item?.ai?.chunk_drill)send('speak',{text:item.ai.chunk_drill});break;
  case 'speakShadowTarget':if(item?.ai?.targets?.[+v]){const t=item.ai.targets[+v];send('speak',{text:t.word||t.drill})}break;
  case 'tryRewrite31':
   if(C.rewriteKeys.includes(v)&&item?.ai?.[v]&&!isDraft()){
    const text=item.ai[v];
    begin('review',{override:{level:item.level,seconds:60,heading:'Practise a '+v.toUpperCase()+' example',text,parent:item.id,prompt:'Read the example, then express the idea in your own words.'}});
   }
   break;
  default:return false;
 }
 return true;
}
