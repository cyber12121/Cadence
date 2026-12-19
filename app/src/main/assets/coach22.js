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
 if(!r.ai?.usable||r.ai.phrases.length>=3||r.ai.shadow||r.ai.grammarOnly||isFeedback(r))return;
 const existing=new Set(r.ai.phrases.map(phraseText));
 const sources=new Set(r.ai.phraseDetails.map(d=>phraseText(d?.source||'')));
 const distance=entry=>Math.abs(C.levels.indexOf(entry.row[4])-C.levels.indexOf(r.level||state.level)-1);
 for(const {row:[word,phrase,meaning,example,level],source} of matchingWords22(r).sort((x,y)=>distance(x)-distance(y))){
  if(existing.has(phraseText(phrase))||sources.has(phraseText(source)))continue;
  existing.add(phraseText(phrase));sources.add(phraseText(source));
  r.ai.phrases.push(phrase);r.ai.examples.push(example);
  r.ai.phraseDetails.push({source,meaning,local:true,usage:level+' practice · Use only if the meaning fits.'});
  if(r.ai.phrases.length>=3)break;
 }
}
function phraseRow22(w,i,day=false){
 const m=w.meaning||'',source=w.source||'';
 return '<details class="word22"><summary><span>'+
  (source?'<small>'+esc(source)+' →</small>':'')+'<b>'+esc(w.phrase)+'</b></span></summary>'+
  (w.local?'<small>On-device suggestion</small>':'')+(m?'<p>'+esc(m)+'</p>':'')+(w.example?'<p class="quote">'+esc(w.example)+'</p>':'')+
  (w.usage?'<small>'+esc(w.usage)+'</small>':'')+
  (day?'':'<div class="tools">'+btn('hearWord','Listen','link','sound',i)+btn('tryWord22','Use in a sentence','link','mic',i)+(!isDraft()?btn('talkWord28','Try in conversation','link','chat',i):'')+'</div>')+'</details>';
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
 const rows=wordRows22(r);
 const retry=!isFeedback(r)&&!isDraft()&&!r.flagged&&speech20(r)&&
   rows.filter(w=>!w.local&&w.example).length<3&&(rows.length<8||rows.some(w=>!w.example||w.local));
 if(!rows.length&&!retry)return '';
 const top=rows.slice(0,3);
 return section('Vocabulary')+box((top.length?'<small>Optional expressions for this situation</small>':'')+
  (top.length?phraseRow22(top[0],top[0].index)+(top.length>1?'<details class="voiceMore"><summary>More vocabulary · '+(top.length-1)+'</summary>'+top.slice(1).map(w=>phraseRow22(w,w.index)).join('')+'</details>':''):'<p>The coach returned no vocabulary for this take.</p>')+
  (rows.length?'<div id="studyPhrases">'+btn('bank22',rows.length>3?'Vocabulary bank · '+(rows.length-3)+' more':'Vocabulary bank','link','book')+'</div>':'')+
  (retry?btn('findWords22','Ask for vocabulary','link','refresh'):''));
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
function quickReview22(r){
 const a=r.ai;
 const focus=clean20(a.focus,600),strength=clean20(a.strength,600);
 const brief=(s,n)=>s.length<=n?esc(s):esc(s.slice(0,n).replace(/\s+\S*$/,''))+'…';
 return '<article class="coach review22">'+eyebrow(a.grammarOnly?'Grammar focus':'Your next step')+'<h2>'+brief(focus,155)+'</h2>'+
  (strength?'<p>'+brief(strength,170)+'</p>':'')+
  (a.drill?btn('drill','Practise for 1 minute','btn lime','mic'):'')+'</article>'+
  coachEvidence28(r)+progressSince22(r)+correctionPanel(r)+grammarCard(r)+(a.grammarOnly?'':vocabulary22(r));
}
function rewriteTarget22(level){
 const levels=C.levels;
 return levels[Math.min(levels.length-1,Math.max(0,levels.indexOf(level||state.level))+1)];
}
function improve22(r){
 const a=r.ai;
 const target=rewriteTarget22(r.level),key=target.toLowerCase();
 const choices=a[key]?[[key,target+' example']]:[];
 return (a.focus?.length>155||a.strength?.length>170?box('<p>'+esc(a.strength)+'</p><p>'+esc(a.focus)+'</p>'):'')+
  (choices.length?box((a.original?'<p class="quote">'+esc(a.original)+'</p>':'')+choices.map(([k,label])=>
  '<div class="studyLine"><span class="grow"><b>'+label+'</b><p>'+esc(a[k])+'</p></span>'+btn('read','Listen','link','sound',k)+'</div>').join('')):'');
}
function more22(id,title,body){
 return body?'<details class="card more22" id="'+id+'"><summary>'+esc(title)+'</summary>'+body+'</details>':'';
}
function drill22(r){
 const a=r.ai,phrase=wordRows22(r)[0]?.phrase,fix=a.corrections.find(c=>!C.optionalWording(c));
 const task=a.drill||'Express the same idea in a different situation.';
 const prompt=task+(phrase&&!task.toLowerCase().includes(phrase.toLowerCase())?' If it fits, use “'+phrase+'”.':'');
 begin('review',{override:{level:r.level,seconds:60,prompt,text:fix?.better||'',repair:fix?.tag.toLowerCase()||'',heading:'One-minute practice',parent:r.id}});
}
// A missing vocabulary list never invalidates a usable assessment. Recovery has
// a separate consent preview, a single provider and no fallback or voice data.
let wordJob22=null;
function askWords22(){
 if(!item?.ai?.usable||item.ai.grammarOnly||item.flagged||isDraft()||isFeedback(item)||page!=='report')return;
 const provider=state.reportProvider,model=selectedModel(provider);
 if(!hasKey(provider))return send(provider==='google'?'googleKey':provider==='nvidia'?'nvidiaKey':'key');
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
 const words=C.normaliseHints({phrases:v.phrases,vocabulary:v.vocabulary,examples:v.examples});
 C.groundQuotes(words,speechLines22(item));
 const a=item.ai,phrases=a.phrases.slice(),examples=[...(a.examples||[])],phraseDetails=phrases.map((_,i)=>a.phraseDetails?.[i]||{});
 let added=0;
 for(const [i,phrase] of words.phrases.entries()){
  if(!words.examples[i]||added>=3)continue;
  let at=phrases.findIndex(p=>normalPhrase(p)===normalPhrase(phrase));
  if(at===-1){if(phrases.length>=8)continue;at=phrases.length}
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
 const targets=(a.targets||[]).length?section('Focus sounds and stress')+a.targets.slice(0,3).map((t,i)=>
  box('<div class="row"><b>'+esc(t.word||'Target '+(i+1))+'</b>'+(t.target_sound_or_stress?pil(t.target_sound_or_stress):'')+'</div>'+
   (t.observed?'<p><small>Heard · </small>'+esc(t.observed)+'</p>':'')+
   (t.drill?'<p><small>Drill · </small>'+esc(t.drill)+'</p>':'')+
   (t.word||t.drill?'<div class="tools">'+btn('speakShadowTarget','Listen','soft','sound',i)+'</div>':''))).join(''):
  box('<p>No clear word, sound or stress issues stood out in this take.</p>');
 return header('Pronunciation report',saving?btn('saveCall','Save','link'):btn('done','Done','link'))+
  eyebrow(esc(title20(r))+' · '+fmt(r.time))+
  (can&&!r.keep?'<div class="row"><small>Leaving deletes this audio.</small>'+btn('retain','Keep audio','soft')+'</div>':'')+
  '<article class="coach review22">'+eyebrow('Pronunciation feedback · '+(a.confidence==='medium'?'Medium':'Low')+' confidence')+
  '<h2>'+esc(a.chunk_drill||a.focus)+'</h2>'+
  (a.strength?'<p>'+esc(a.strength)+'</p>':'')+
  btn('retry','Try again','btn lime','refresh')+'</article>'+
  section('Target vs what Gemini heard')+box(
   '<small>Target sentence</small><div class="quote">'+esc(r.text||r.prompt)+'</div>'+
   '<small>What Gemini heard</small><p class="transcript">'+esc(a.heard_transcript||a.transcript)+'</p>'+
   (a.overall_score!=null?dataLine('Match score',a.overall_score+' / 100'):'')+
   '<div class="tools playback">'+(a.chunk_drill?btn('speakShadowChunk','Hear chunk drill','soft','sound'):'')+
   (r.text?btn('hearSound7','Hear target','soft','sound'):'')+'</div>')+
  targets+attemptGrade(r)+
  (can||r.video21||r.soundKey?more22('recording22','Playback and compare',(can?playback20(r):'')+videoLink21(r)+compareSound(r)):'')+
  (!saving&&can&&!r.flagged&&googleReady?more22('reviewAgain','Re-evaluate audio','<p>Re-check your recording with Gemini to test another audio model.</p>'+btn('sendGoogleAudio','Re-check audio with Gemini','btn alt','sound')):'')+
  more22('facts22','Progress and model details',facts+compare+source)+
  (saving?'':more22('options22','More actions',actions));
}
function report22(r,previous){
 const a=r.ai,live=isLive20(r),can=canPlay(r),gram=!!a?.grammarOnly;
 const stats=live?null:C.stats(a,r.seconds);
 const source=promptDetails(r)+(live?'<small class="modelId">Google Live · '+esc(r.voiceModel||'Model not recorded')+'</small>':'')+
  '<small class="modelId">'+esc(validProvider(r.provider)||r.provider==='free'?providerName(r.provider):(live||r.textReview20?'Provider not recorded':'Legacy provider'))+' · '+esc(r.reportModel||'Model not recorded')+
  (r.audioReview23?' · Audio + Q&amp;A review':(live||r.textReview20?' · Based on captions':' · Audio review'))+'</small>'+
  (r.reportedModel?'<small class="modelId">Provider returned · '+esc(r.reportedModel)+'</small>':'')+sourceNotes(r);
 const check=live?(r.mock?mockResult(r):checkResult(r)):r.mode==='monthly'?monthlyResult(r):attemptGrade(r);
 const sounds=(C.notes(r).length?soundSummary(r):'')+(r.sound20?box('<b>Voice practice</b><p>'+esc(r.sound20)+'</p>'):'')+compareSound(r);
 const context=live?'<p>'+esc(r.prompt)+'</p>'+transcriptPanel(r):
  '<p>'+esc(r.prompt)+'</p><small>'+esc(r.captionBy||'Transcript')+(r.incomplete?' · Partial':'')+'</small>'+
  transcriptContent22(r,a.transcript||r.caption||'')+videoLink21(r)+listenReview(r);
 const facts=live?'<small>'+clock(r.seconds)+' call · '+C.stats({transcript:learnerText(r)},r.seconds).words+' words from you</small>':
  metrics([[clock(r.seconds),'Recorded'],[clock(r.voice),'Speech ≈'],[r.pauses,'Long pauses']])+
  metrics([[stats.words,'Words'],[stats.pace,'Words/min'],[stats.fillers,'Um / uh']])+
  '<small>Noise can affect speech and pause estimates.</small>';
 const before=r.parent&&state.log.find(q=>q.id===r.parent);
 const prior=before||state.log.find(q=>q.id!==r.id&&q.time<r.time&&q.mode===r.mode);
 const compare=prior?section(before?'Compare attempts':'Previous session in this mode')+
  box(dataLine(live?'Call time':'Recorded time',clock(prior.seconds)+' → '+clock(r.seconds))+
   (!live?dataLine('Estimated speech',clock(prior.voice)+' → '+clock(r.voice))+dataLine('Long pauses',prior.pauses+' → '+r.pauses):'')+
   (prior.ai?.focus?'<small>Earlier focus</small><p>'+esc(prior.ai.focus)+'</p>':'')+
   (canPlay(prior)?playBtn(prior,'Play earlier take'):'')):'';
 const saving=live&&(isDraft()||unsavedReport===r);
 const actions=btn('day20','Review this day','link','chart',C.dayNo(r.time))+takeMenu20(r)+
  (live?resumeButton(r)+btn('repeatLive','Practise this scene again','btn alt','refresh'):btn('retry','Try again','btn alt','refresh'))+
  flagControl8(r)+btn('remove','Delete this session','link negative');
 if(r.mode==='shadow'&&a?.shadow)return shadowReport22(r,can,facts,compare,source,actions,saving);
 const allowAudio=can&&googleReady&&!r.check&&!r.mock&&(['topic','shadow'].includes(r.mode)||(live&&!gram&&r.esl23?.kind!=='grammar'));
 const reEval=!saving&&!r.flagged&&(speech20(r)||allowAudio);
 return header(live?(gram?'Grammar review':'Live review'):'Session report',saving?btn('saveCall','Save','link'):btn('done','Done','link'))+
  (saving?'<p role="alert">This report could not be saved. Free up space and tap Save.</p>':'')+
  eyebrow(esc(title20(r))+' · '+fmt(r.time))+
  (can&&!r.keep?'<div class="row"><small>Leaving deletes this audio.</small>'+btn('retain','Keep audio','soft')+'</div>':'')+
  checkWarning(r)+((r.check||r.mock||['placement','check','monthly'].includes(r.mode))?check:'')+
  repeatResult22(r)+quickReview22(r)+turnEvidence28(r)+
  (gram?'':more22('pronounce22','Pronunciation',sounds))+
  more22('recording22',live?'Conversation transcript':'Transcript and playback',(can?playback20(r):'')+context+transcriptDrill28(r))+
  more22('analysis22',gram?'Detailed grammar feedback':'Detailed feedback',coachingFeedback(r,previous,true)+
   (!live&&!['placement','check','monthly'].includes(r.mode)?check:'')+episodeReport10(r)+nextStep(r))+
  (reEval?more22('reviewAgain','Re-evaluate session',
   (allowAudio?'<p>Re-check your recording audio'+(live?' with your Q&amp;A (all 6 skills)':' (all skills)')+' or compare a text-only second opinion.</p>'+btn('sendGoogleAudio',live?'Check all 6 skills with audio + Q&amp;A':'Re-check audio with Gemini','btn alt','sound'):'<p>Compare a second opinion against your saved report. Choose Keep original report or confirm Replace report.</p>')+
   (speech20(r)?reportControls():'')):'')+
  more22('facts22','Progress and model details',facts+(gram?'':fluencyCard(r))+compare+source)+
  (saving?'':more22('options22','More actions',actions));
}

let bankView22='all',bankCount22=15,bankQuery22='';
function bankRows22(){
 const deck=profile().deck,day=C.dayNo(Date.now()),query=normalPhrase(bankQuery22);
 const rows=deck.map((w,i)=>({w,i})).filter(({w})=>
  (!query||normalPhrase(w.phrase+' '+w.example+' '+(w.meaning||'')).includes(query))&&
  (bankView22==='all'||(bankView22==='due'?w.due<=day:bankView22==='active'?['Active','Retained','Mastered'].includes(w.usage):!['Active','Retained','Mastered'].includes(w.usage))));
 return (rows.length?list(rows.slice(0,bankCount22).map(({w,i})=>
  line(w.phrase,(w.usage==='Recognised'?(w.lapses?'Learning':'New'):w.usage)+' · '+(w.due<=day?'Due now':'In '+(w.due-day)+' days'),'book','recall',i,pil(w.stage+'/7'))).join('')):'<p>No matching expressions.</p>')+
  (rows.length>bankCount22?btn('bankMore22','Show more','link'):'');
}
function bank22(){
 const filters=[['all','All'],['due','Due'],['learning','Learning'],['active','Active']];
 sheet('Vocabulary bank','<label>Find a word or phrase<input id="filterWords22" value="'+esc(bankQuery22)+'" maxlength="80" autocomplete="off"></label>'+
  '<div class="practiceChoices">'+filters.map(([k,title])=>'<button data-a="bankFilter22" data-v="'+k+'" aria-pressed="'+(bankView22===k)+'">'+title+'</button>').join('')+'</div>'+
  '<div id="bankRows22">'+bankRows22()+'</div>');
}
document.addEventListener('input',e=>{
 if(e.target.id==='filterWords22'&&$('bankRows22')){
  bankQuery22=e.target.value;bankCount22=15;$('bankRows22').innerHTML=bankRows22();
 }
});
function action22(a,v){
 if(a==='dismiss'||a==='back'||a==='cancel'){wordJob22=null;pendingReview22=null;}
 switch(a){
  case 'dismissUnhelpful22':dismissCorrection(+v,'unhelpful');break;
  case 'keepOriginalReview22':pendingReview22=null;hide();toast('Original report kept.');break;
  case 'replaceReportConfirm22':confirmReplaceReport22();break;
  case 'replaceReport22':replaceReport22();break;
  case 'bank22':bankView22='all';bankQuery22='';bankCount22=15;bank22();break;
  case 'bankFilter22':bankView22=v;bankCount22=15;bank22();break;
  case 'bankMore22':bankCount22+=15;$('bankRows22').innerHTML=bankRows22();break;
  case 'findWords22':askWords22();break;
  case 'sendWords22':sendWords22();break;
  case 'speakShadowChunk':if(item?.ai?.chunk_drill)send('speak',{text:item.ai.chunk_drill});break;
  case 'speakShadowTarget':if(item?.ai?.targets?.[+v]){const t=item.ai.targets[+v];send('speak',{text:t.word||t.drill})}break;
  case 'practiceBank22':case 'tryWord22':{
   const bank=a==='practiceBank22',phrase=bank?profile().deck[+v]?.phrase:item?.ai?.phrases[+v];
   if(phrase)begin('vocab',{override:{seconds:60,level:bank?state.level:item.level,text:phrase,heading:'Use it in context',prompt:'Use this expression in a new situation. Give a reason, then a second example.'}});
   break}
  default:return false;
 }
 return true;
}
