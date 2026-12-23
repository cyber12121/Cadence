'use strict';
// Use only the current learner's corrections and captions. No book content goes to providers.
const grammarRules=[
 [16,'past perfect (continuous|progressive)'],[15,'past perfect|pluperfect'],[6,'past (continuous|progressive)'],
 [10,'perfect (continuous|progressive).*(simple|contrast)'],[9,'present perfect (continuous|progressive)'],
 [12,'since and for|for (vs|and|or) since'],[11,'how long have'],
 [13,'present perfect.*past|past.*present perfect'],[7,'present perfect'],[5,'past simple|simple past|past tenses?|past form|irregular verbs?|past verb'],
 [3,'present (continuous|progressive).*simple|simple present.*continuous'],[4,'stative verb'],
 [1,'present (continuous|progressive)'],[2,'subject verb|verb agreement|third person|present simple|simple present|present tense'],
 [17,'have got'],[61,'(be|get|getting) used to'],[18,'used to|past habits?|former habits?|habitual past'],[20,'going to'],[24,'future (continuous|perfect|progressive)'],[21,'will and shall|future tense|simple future'],
 [27,'could have|modal perfect'],[26,'ability|can and could|modal verb|modals'],[29,'may or might|may and might|possibility'],
 [32,'prohibition|needn.t'],[31,'obligation|have to|must'],[33,'should|advice modal'],[35,'had better'],[37,'polite request'],[36,'would'],
 [40,'third conditional|conditional (3|three)|past unreal|if i had|past regret'],[39,'second conditional|conditional (2|two)|if i were|hypothetical'],
 [115,'unless|provided that'],[38,'conditionals?|if clauses?'],[41,'wish'],[46,'causative'],[42,'passive'],
 [47,'indirect speech|reported speech|backshift'],[52,'question tags?|tag questions?'],[50,'indirect question|embedded question'],
 [49,'question formation|questions?|interrogative'],[51,'auxiliary|do support|helping verb'],
 [59,'prefer|would rather'],[60,'preposition.*(gerund|ing form)'],[56,'gerund.*infinitive|infinitive.*gerund|verb pattern'],
 [53,'gerund|verb ing|ing form'],[54,'infinitive|verb complement'],[64,'purpose clause|so that'],
 [69,'countability|uncountable|countable|mass nouns?'],[74,'institutional article|school or the school'],[77,'proper names|geographical names'],[72,'indefinite articles?|a an'],[73,'definite articles?'],[72,'articles?|determiners?'],
 [79,'singular|plural|noun number'],[80,'compound noun'],[83,'possessive pronoun'],[81,'possessive|apostrophe'],
 [82,'reflexive pronoun'],[84,'there is|there are|dummy subject'],[85,'some and any'],[86,'double negative|negative pronoun'],
 [87,'quantifier|much|many|few|little'],[89,'either|neither'],[91,'each and every'],
 [95,'non defining|non restrictive'],[94,'whose|whom'],[92,'relative clause|relative pronoun'],[97,'participle clause'],
 [98,'ed and ing|participial adjective'],[99,'adjective order'],[110,'adverb placement|adverb position|frequency adverb'],
 [100,'adverb'],[102,'so and such'],[103,'too and enough|enough'],[108,'superlative'],[107,'as as|comparison of equality'],
 [105,'comparative|comparison'],[109,'word order|sentence order|sentence structure'],[111,'already|yet|still'],
 [113,'concession|although|despite|even though'],[114,'in case'],[117,'like and as'],[119,'during|while'],[120,'until|by the time'],
 [122,'on time|in time'],[121,'time preposition|preposition.*time|temporal preposition'],
 [126,'direction|movement preposition|preposition.*movement'],[123,'preposition.*(place|position|location)|place preposition|location preposition'],
 [129,'noun preposition'],[130,'adjective preposition'],[132,'verb preposition|dependent preposition'],[137,'phrasal verbs?']
].map(([id,pattern])=>[id,new RegExp('\\b(?:'+pattern+')\\b')]);
const topicText=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Extra search terms for units whose titles use examples or numbered series.
const unitTerms=[
 'ongoing actions now',
 'third person singular',
 'simple versus continuous present',
 'stative verbs',
 'irregular past verbs',
 'interrupted past actions',
 'present perfect',
 'life experiences with ever and never',
 'present perfect continuous',
 'result versus duration',
 'how long have you',
 'for versus since',
 'present perfect versus past simple',
 'finished time expressions',
 'past perfect',
 'past perfect continuous',
 'have got',
 'past habits with used to',
 'future arrangements',
 'going to plans',
 'spontaneous decisions',
 'future predictions',
 'will versus going to',
 'future perfect',
 'future time clauses',
 'modal verbs',
 'could have',
 'deductions with must and can’t',
 'may and might',
 'future possibilities',
 'obligation',
 'prohibition',
 'giving advice',
 'should after suggest',
 'had better',
 'would',
 'polite requests',
 'first conditional',
 'second conditional',
 'third conditional',
 'wish clauses',
 'passive voice',
 'perfect passive',
 'double object passive',
 'reporting passive',
 'causative have',
 'reported speech',
 'optional backshift',
 'question formation',
 'embedded questions',
 'negative sentences',
 'question tags',
 'gerunds',
 'infinitives',
 'object plus infinitive',
 'remember doing versus remember to do',
 'try doing versus try to do',
 'like doing versus like to do',
 'would rather',
 'gerund after preposition',
 'getting used to',
 'verb preposition gerund',
 'worth doing',
 'purpose clauses',
 'adjective plus infinitive',
 'afraid to versus afraid of',
 'perception verbs',
 'simultaneous ing clauses',
 'uncountable nouns',
 'nouns with two meanings',
 'countable nouns with some',
 'missing articles',
 'definite articles',
 'institutional articles',
 'generic plural nouns',
 'adjectives for groups',
 'geographical names',
 'hotel and newspaper names',
 'singular and plural',
 'compound nouns',
 'possessive apostrophes',
 'reflexive pronouns',
 'possessive pronouns',
 'missing subject',
 'some and any',
 'double negatives',
 'quantifiers',
 'most versus most of',
 'either and neither',
 'all versus whole',
 'each and every',
 'relative clauses',
 'omitted relative pronouns',
 'whose and whom',
 'non defining relative clauses',
 'some of whom',
 'reduced relative clauses',
 'participial adjectives',
 'adjective order',
 'adjectives versus adverbs',
 'hard versus hardly',
 'so and such',
 'too and enough',
 'degree adverbs',
 'comparatives',
 'comparative modifiers',
 'comparison of equality',
 'superlatives',
 'word order',
 'adverbs of frequency',
 'already and yet',
 'placement of even',
 'linking words',
 'in case',
 'unless',
 'as meaning because',
 'like versus as',
 'as if',
 'during and while',
 'by and until',
 'time prepositions',
 'on time versus in time',
 'place prepositions',
 'in a queue',
 'at school versus in school',
 'movement prepositions',
 'on holiday',
 'by train',
 'noun preposition',
 'adjective preposition',
 'interested in',
 'verb preposition',
 'apply for',
 'think about',
 'depend on',
 'belong to',
 'phrasal verbs',
 'check in',
 'run out of',
 'switch off',
 'carry on',
 'slow down',
 'grow up',
 'give up',
 'go back'
];
function grammarText(s){
 return topicText(s).replace(/\b(frequenc|possibilit|abilit|auxiliar)ies\b/g,'$1y').replace(/\b(verb|clause|adjective|adverb|preposition|noun|pronoun|modal|article|tense|negative|sentence|question|tag|form|name|gerund|infinitive|comparative|superlative|quantifier|conditional|possessive|participle|request|determiner|conjunction|pattern)s\b/g,'$1');
}
let murphyPromise=null,grammarIndex=[];
const murphyUnits=()=>typeof Murphy!=='undefined'&&Array.isArray(Murphy)?Murphy:[];
const murphyCount=()=>murphyUnits().length||unitTerms.length;
const murphyTitle=id=>{
 const u=murphyUnits()[id-1];
 if(u)return u.title;
 const t=unitTerms[id-1];
 return t?t[0].toUpperCase()+t.slice(1):'Unit '+id;
};
function buildGrammarIndex(){
 grammarIndex=murphyUnits().map((u,i)=>{
  const objectives=(u.parts?.[0]||'').split('</ul>')[0].replace(/<[^>]*>/g,' ');
  return {id:i+1,title:grammarText(u.title),term:grammarText(unitTerms[i]),words:new Set(grammarText(u.title+' '+objectives).split(' '))};
 });
 return grammarIndex;
}
buildGrammarIndex();
function loadMurphy(){
 if(murphyUnits().length){
  if(!grammarIndex.length)buildGrammarIndex();
  return Promise.resolve(murphyUnits());
 }
 if(murphyPromise)return murphyPromise;
 murphyPromise=new Promise((resolve,reject)=>{
  const existing=document.querySelector?.('script[src="murphy.js"]');
  if(existing&&existing.dataset?.failed!=='true'){
   existing.addEventListener('load',()=>{
    buildGrammarIndex();
    murphyUnits().length?resolve(murphyUnits()):reject(new Error('Grammar book unavailable.'));
   },{once:true});
   existing.addEventListener('error',()=>{
    existing.dataset.failed='true';murphyPromise=null;
    reject(new Error('Could not load the grammar book.'));
   },{once:true});
   return;
  }
  const el=document.createElement('script');
  el.src='murphy.js';
  el.async=true;
  el.onload=()=>{
   if(murphyUnits().length){buildGrammarIndex();resolve(murphyUnits())}
   else{el.remove?.();murphyPromise=null;reject(new Error('Grammar book unavailable.'))}
  };
  el.onerror=()=>{el.remove?.();murphyPromise=null;reject(new Error('Could not load the grammar book.'))};
  (document.head||document.documentElement||document.body).appendChild(el);
 });
 return murphyPromise;
}
function chapterScores(tag,better='',why='',said=''){
 const canonical=typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(tag):'';
 const topic=grammarText(tag),canonTopic=canonical&&canonical!==tag?grammarText(canonical):'';
 const reason=grammarText(why),words=topicText(better),before=topicText(said);
 const scores=new Map(),boost=(id,n)=>{if(id>=1&&id<=murphyCount())scores.set(id,Math.max(n,scores.get(id)||0))};
 for(const [text,weight] of [[topic,100],[canonTopic,96],[reason,81]]){
  if(!text)continue;
  for(const [id,rule] of grammarRules){
   const m=text.match(rule);
   if(m)boost(id,weight+Math.min(30,m[0].length));
  }
  if(/^(verb tense|tense|tense consistency)$/.test(text))boost(5,75);
  if(text==='pronoun')boost(82,75);
  if(/run on sentence|sentence fragment/.test(text))boost(109,85);
  if(/missing subject|dummy subject/.test(text))boost(84,115);
  if(/negative sentence|negation/.test(text))boost(51,110);
  if(/adverb of frequency/.test(text))boost(110,125);
  const keys=[...new Set(text.split(' ').filter(w=>w.length>3&&!/^(with|from|errors?|words?|choice|wrong|correct|usage|mistakes?|forms?|simple|sentences?|incorrect|missing|that|this|need|have|should|using|after|tenses?|verbs?|clauses?|patterns?|rules?|problems?|issues?|common|english|murphy|chapter|unit|grammar)$/.test(w)))];
  for(const u of grammarIndex){
   if(u.term===text||u.title===text&&text.length>3)boost(u.id,weight+70);
   else if(u.term.length>=5&&(' '+text+' ').includes(' '+u.term+' '))boost(u.id,weight+32+Math.min(u.term.length,35));
   const overlap=keys.filter(k=>u.words.has(k)).length;
   if(overlap>=2&&overlap>=keys.length*.6)boost(u.id,weight-35+overlap*4);
  }
 }
 const feature=(id,re)=>{if(re.test(words))boost(id,180)};
 if(/passive/.test(topic+' '+reason)){
  feature(43,/\b(be|been|being) \w+/);feature(44,/\b(given|offered|paid|shown|sent|told|asked)\b/);
  feature(45,/\b(said|supposed|believed|thought) (to|that)\b/);
 }
 if(/relative/.test(topic+' '+reason)){
  if(/,\s*(who|which|where)\b/i.test(better))boost(95,176);
  feature(94,/\b(whose|whom|where)\b/);
  if(/\b(all|some|many|both|none|one) of (whom|which)\b/.test(words))boost(96,195);
  if(/\b(who|which|that)\b/.test(before)&&!/\b(who|which|that)\b/.test(words))boost(93,182);
 }
 if(/phrasal/.test(topic+' '+reason)){
  feature(139,/\b(run|ran|find|found|work|put|sort|carry) out\b/);
  feature(141,/\b(carry|go|keep|put|call|went) (on|off)\b/);
 }
 if(/\bphrasal verbs?\b/.test(topic)){
  if(/\b(away|back)\b/.test(words))boost(145,171);
  if(/\b(come up with|make up|give up|bring up|turn up|put up with|tear up)\b/.test(words))boost(144,171);
  if(/\bup\b/.test(words))boost(143,165);
  if(/\bdown\b/.test(words))boost(142,165);
  if(/\b(on|off)\b/.test(words))boost(140,165);
  if(/\b(in|out)\b/.test(words))boost(138,165);
 }
 if(/preposition/.test(topic)){
  if(/\b(hear|think|dream|complain|remind) (of|about|from)\b/.test(words))boost(134,165);
  if(/\b(believe in|specialise in|succeed in|agree with|belong to|happen to)\b/.test(words))boost(136,165);
  if(/\b(talk about|ask for|apply for|look for|look after|discuss)\b/.test(words))boost(133,165);
  if(/\b(by the time|until)\b/.test(words))boost(120,165);
  if(/\b(in time|on time|at the end|in the end)\b/.test(words))boost(122,165);
  if(/\b(arrive|arrived|go to|went to|travel to|into)\b/.test(words))boost(126,165);
  if(/\b(depend on|prevent from|insist on|accuse of)\b/.test(words))boost(135,165);
  if(/\b(listen to|look at|wait for|apologise to)\b/.test(words))boost(/wait for/.test(words)?133:132,170);
  if(/\b(interested in|good at|afraid of)\b/.test(words))boost(131,165);
  if(/\b(on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|at \d+|in the (morning|afternoon|evening))\b/.test(words))boost(121,165);
 }
 if(/\b(tense|verb form|verb choice|verb usage|grammar|conjugation)\b/.test(topic)){
  if(/\b(yesterday|ago|last (week|night|year|month))\b/.test(words))boost(5,165);
  if(/\b(have|has) been \w+ing\b/.test(words))boost(9,165);
  if(/\b(was|were) \w+ing\b/.test(words))boost(6,165);
  if(/\b(am|is|are) \w+ing\b/.test(words))boost(1,165);
 }

 if(before&&words&&before!==words){
  if(!/\b(a|an|the)\b/.test(before)&&/\b(a|an|the)\b/.test(words)&&words.replace(/\b(a|an|the) /,'')===before)boost(/\bthe\b/.test(words)?73:72,190);
  if(/\b(have|has) (go|went|see|saw|eat|ate|do|did|take|took|write|wrote)\b/.test(before))boost(7,185);
  if(/\b(yesterday|ago|last week)\b/.test(words)&&/\b(went|did|saw|ate|was|were|took|\w+ed)\b/.test(words))boost(/\b(have|has)\b/.test(before)?14:5,185);
  if(/\b(they|we|you) (is|has|does)\b|\b(he|she|it) (are|have|do)\b/.test(before))boost(2,189);
  if(before+'s'===words&&/\b(he|she|it) \w+$/.test(before))boost(2,189);
  else if(before+'s'===words||words+'s'===before)boost(79,160);
  if(/\b(depend|depends|depended|insist|insists) on\b/.test(words))boost(135,185);
 }
 if(!scores.size&&typeof C!=='undefined'&&typeof C.skillKey==='function'){
  const keyUnits={past:5,agreement:2,articles:72,perfect:7,duration:12,hypothetical:39,passive:42,gerund:53};
  const key=C.skillKey(tag||'');
  if(key&&keyUnits[key])boost(keyUnits[key],85);
 }
 return [...scores].filter(([,score])=>score>=70).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(([id,score])=>({id,score}));
}
function topicUnit(label,example=''){return chapterScores(label,example)[0]?.id||0}
function dismissalKey(c,id){
 let hash=2166136261;
 for(const ch of topicText(c.said)+'>'+topicText(c.better))hash=Math.imul(hash^ch.charCodeAt(0),16777619);
 return id+'-'+(hash>>>0);
}
function chapterRecurrence(id,canonicalTag='',excludeId=''){
 if(typeof learningState!=='function')return 0;
 const now=Date.now(),dismissed=state.grammar?.dismissed||[];
 let count=0;
 for(const r of learningState().log||[]){
  if(!r?.ai?.usable||r.id===excludeId||r.edited||r.time>now||now-r.time>30*86400000)continue;
  if(typeof isFeedback==='function'&&isFeedback(r))continue;
  const active=(typeof activeCorrections==='function'?activeCorrections(r):r.ai.corrections)||[];
  const hit=active.some(x=>{
   if(C.optionalWording(x))return false;
   const c=x.said==null?{...x,said:x.quote}:x;
   if(canonicalTag&&C.skillTag(c.tag)===canonicalTag)return !dismissed.includes(dismissalKey(c,id));
   const m=chapterScores(c.tag,c.better,c.why,c.said)[0];
   return m&&m.id===id&&!dismissed.includes(dismissalKey(c,m.id));
  });
  if(hit)count++;
 }
 return count;
}
function chapterMastery(canonicalTag,unitId){
 const done=state.grammar?.done?.includes(unitId)||false;
 if(!canonicalTag||typeof learningState!=='function'||typeof C?.errors!=='function'){
  return {mastered:false,reopened:false,done,wins:0};
 }
 const ls=learningState();
 const errLog=typeof filteredLog==='function'?filteredLog(ls.log):ls.log;
 const err=C.errors({...ls,log:errLog}).find(e=>e.tag===canonicalTag);
 if(!err)return {mastered:false,reopened:false,done,wins:0};
 // In C.errors(), a new correction resets wins to 0 and clears mastered.
 return {mastered:!!err.mastered,reopened:!err.mastered&&(err.attempts>0||done),done,wins:err.wins||0};
}
function chapterForCorrection(correction,excludeId=''){
 if(C.optionalWording(correction))return;
 const c=correction.said==null?{...correction,said:correction.quote}:correction;
 const canonicalTag=C.skillTag(c.tag||'');
 const best=chapterScores(c.tag,c.better,c.why,c.said)[0];
 if(!best)return;
 const prevCount=chapterRecurrence(best.id,canonicalTag,excludeId);
 const mastery=chapterMastery(canonicalTag,best.id);
 const whyShort=c.why?String(c.why).trim().replace(/\s+/g,' ').slice(0,110):'';
 const quoteReason='“'+c.said+'” → “'+c.better+'”';
 const reason=whyShort&&!/^optional\b/i.test(whyShort)?quoteReason+' · '+whyShort:quoteReason;
 return {...best,correction,canonicalTag,prevCount,mastered:mastery.mastered,reopened:mastery.reopened,wins:mastery.wins,key:dismissalKey(c,best.id),reason};
}
// Dismissing a chapter must not reveal a weaker guess.
function sessionChapters(corrections,excludeId=''){
 const seen=new Set();
 const ranked=corrections.map(c=>chapterForCorrection(c,excludeId)).filter(Boolean).map(p=>{
  // Rank locally using score, recurrence, and mastery (avoiding mastered unless reopened).
  const recBoost=Math.min(12,p.prevCount*4);
  const masteryPenalty=p.mastered&&!p.reopened?20:(!p.prevCount&&!p.reopened&&state.grammar?.done?.includes(p.id)?8:0);
  return {...p,rankScore:p.score+recBoost-masteryPenalty};
 }).sort((a,b)=>b.rankScore-a.rankScore||b.score-a.score||b.prevCount-a.prevCount||a.id-b.id);
 const distinct=ranked.filter(pick=>{if(seen.has(pick.id))return false;seen.add(pick.id);return true});
 return distinct.slice(0,2).filter(pick=>!state.grammar.dismissed?.includes(pick.key));
}
function grammarPick(r){
 if(r.ai?.usable){
  const [first,second]=sessionChapters(r.ai.corrections,r.id||'');
  if(first)return {...first,second};
  // A topic can suggest a lesson without attributing an error to the learner.
  const topic=r.ai.grammar?.trim();
  if(topic&&!r.ai.corrections.some(c=>chapterForCorrection(c,r.id||''))){
   const [best]=chapterScores(topic);
   if(best&&best.score>=70){
    const key=dismissalKey({said:topic,better:''},best.id);
    if(!state.grammar.dismissed?.includes(key))return {id:best.id,key,reason:'Related to your review topic · '+topic};
   }
  }
  return {id:0};
 }
 const words=topicText(r.mode==='live'?learnerText(r):r.ai?.transcript||r.caption);
 const signals=[
  [5,/\b(yesterday|last (night|week|year|month)) (i|we|they|you|he|she) (go|buy|see|eat|make|take|come|do|have|meet)\b/],
  [2,/\b(he|she|it) (don t|do not|go|have|like|want|work|play|need|live)\b/],
  [69,/\b(an advice|advices|informations|luggages|furnitures)\b/],
  [7,/\b(have|has) (went|saw|ate|took|wrote|did|came)\b/],
  [53,/\benjoy(ed|s)? to (play|read|write|swim|cook|watch|go)\b/],
  [72,/\b(i am|he is|she is) (teacher|engineer|student|doctor|manager)\b/]
 ];
 for(const [id,re] of signals){
  const m=words.match(re);
  if(m)return {id,source:'Possible pattern in your words',reason:'“'+m[0]+'” · Check the wording against the examples.',prevCount:0};
 }
 return {id:0,source:'Extra practice · '+r.level};
}
// Keep the actual picks separate from 30-day recurrence and from the ranking inputs.
// Session IDs make repeated views idempotent and let deleted sessions drop out.
function rememberUnits(r,pick){
 if(!/^[a-f0-9]{32}$/.test(r.id)||!pick.id||r.flagged||!grammarIndex.length||!state.log.some(row=>row.id===r.id))return false;
 const bySession=state.grammar.recommendations??={};
 const ids=bySession[r.id]??=[];
 const before=ids.length;
 for(const p of [pick,pick.second])if(p?.id&&!ids.includes(p.id))ids.push(p.id);
 return ids.length!==before;
}
function unitHistory(backfill=false){
 const totals=new Map(),bySession=state.grammar.recommendations??={};
 for(const r of learningState().log){
  if(!r.id||!Number.isFinite(r.time))continue;
  // Older reports predate saved picks. Reconstruct only their two ranked suggestions.
  if(backfill&&grammarIndex.length&&!bySession[r.id]&&r.ai?.usable&&Array.isArray(r.ai.corrections)){
   const g=grammarPick({...r,ai:{...r.ai,corrections:activeCorrections(r)}});
   bySession[r.id]=[g.id,g.second?.id].filter(Boolean);
  }
  for(const id of bySession[r.id]||[]){
   const row=totals.get(id)||{id,count:0,last:0};
   row.count++;row.last=Math.max(row.last,r.time);totals.set(id,row);
  }
 }
 return totals;
}
function unitCountLabel(row){
 if(!row)return '';
 return 'Recommended '+row.count+(row.count===1?' time':' times')+' \u00b7 Last '+new Date(row.last).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
}
// Study ratings are separate from the book's completion checkboxes.
const murphyReviewIntervals=[1,3,7,14,30,60,90];
function murphyRevisionUnits(sessions,now){
 const totals=unitHistory(false);
 const owner=state.grammar;
 let changed=false;
 for(const r of sessions){
  const pick=grammarPick({...r,ai:{...r.ai,corrections:activeCorrections(r)}});
  for(const unitId of [pick.id,pick.second?.id].filter(Boolean)){
   const row=totals.get(unitId)||{id:unitId,count:0,last:0};
   if(!state.grammar.recommendations?.[r.id]?.includes(unitId))row.count++;
   row.last=Math.max(row.last,r.time);
   totals.set(unitId,row);
  }
  if(rememberUnits(r,pick))changed=true;
 }
 if(changed){
  Promise.resolve().then(()=>{if(owner===state.grammar)persist()});
 }
 const day=C.dayNo(now);
 return [...totals.values()].filter(row=>{
  if(row.last>now)return false;
  const review=state.grammar.reviews?.[row.id];
  return !review||row.last>review.at||C.dayNo(review.at)+murphyReviewIntervals[review.stage]<=day;
 }).sort((a,b)=>b.count-a.count||b.last-a.last||a.id-b.id).slice(0,3);
}

function rateMurphyReview(id,remembered,now=Date.now()){
 const old=state.grammar.reviews,review=old?.[id];
 const stage=remembered?Math.min((review?.stage??-1)+1,murphyReviewIntervals.length-1):0;
 state.grammar.reviews={...old,[id]:{at:now,stage}};
 if(persist())return true;
 state.grammar.reviews=old;
 return false;
}

function recommendedUnits(totals){
 const rows=[...totals.values()].sort((a,b)=>b.count-a.count||b.last-a.last||a.id-b.id);
 return rows.length?more22('recommendedUnits','Recommended chapters ('+rows.length+')',
  list(rows.map(row=>line(murphyTitle(row.id),unitCountLabel(row)+unitOutcome22(row.id),'book','unit',row.id)).join(''))):'';
}
function grammarCard(r){
 const g=grammarPick(r);
 if(!g.id)return list(line(r.ai?.grammar||'Browse grammar chapters','No confident chapter match · Open the book','book','book'));
 const changed=rememberUnits(r,g);
 const owner=state.grammar;
 const before=Object.keys(owner.recommendations||{}).length;
 const totals=unitHistory(!!grammarIndex.length);
 if(changed||Object.keys(owner.recommendations).length>before){
  // Finish rendering before saving. Never save a different profile after restore.
  Promise.resolve().then(()=>{if(owner===state.grammar)persist()});
 }
 const meta=p=>[
  unitCountLabel(totals.get(p.id)),
  p.prevCount?('Seen in '+p.prevCount+(p.prevCount===1?' earlier session':' earlier sessions')):'',
  p.reopened?'Reopened after new evidence':''
 ].filter(Boolean).join(' · ');
 const actions=p=>{
  const info=meta(p);
  return (info?'<small>'+esc(info)+'</small>':'')+
   '<p>'+esc(p.reason)+'</p>'+
   '<div class="tools">'+
   btn('unitLoop','Start short practice','soft','mic',p.id)+
   btn('unit','Open chapter · Full · Study unit '+p.id,'soft','book',p.id)+
   '</div>'+
   '<div class="tools">'+
   btn('unitExercises','Go to exercises','link','arrow',p.id)+
   (p.key?btn('rejectUnit','Not the right chapter','link','',p.key):'')+
   '</div>';
 };
 const title=p=>'Unit '+p.id+' · '+bandOfUnit.get(p.id);
 return box(eyebrow('Grammar practice · '+title(g))+'<b>'+esc(murphyTitle(g.id))+'</b>'+actions(g)+
  (g.second?'<details class="voiceMore"><summary>'+title(g.second)+' · '+esc(murphyTitle(g.second.id))+'</summary>'+actions(g.second)+'</details>':''),'grammarPick');
}
function weeklyGrammar(){
 const counts=new Map(),now=Date.now();
 for(const r of learningState().log){
  if(!r.ai?.usable||r.time>now||now-r.time>30*86400000)continue;
  // Count every recurring issue, including those outside a session's two recommendations.
  const matches=r.ai.corrections.map(c=>chapterForCorrection(c,r.id||'')).filter(p=>p&&!state.grammar.dismissed?.includes(p.key));
  for(const id of new Set(matches.map(p=>p.id)))counts.set(id,(counts.get(id)||0)+1);
 }
 const rows=[...counts].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return rows.length?section('Your grammar focus this week')+list(rows.map(([id,n])=>line(murphyTitle(id),n+' sessions · 30 days','book','unit',id)).join('')):'';
}
function bookState(value){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=murphyCount();
 const done=[...new Set(Array.isArray(value?.done)?value.done.filter(valid):[])];
 const recommendations={};
 for(const [id,ids] of Object.entries(value?.recommendations||{})){
  if(/^[a-f0-9]{32}$/.test(id)&&Array.isArray(ids))recommendations[id]=[...new Set(ids.filter(valid))];
 }
 const reviews={};
 for(const [id,review] of Object.entries(value?.reviews||{})){
  if(valid(Number(id))&&Number.isFinite(review?.at)&&review.at>0&&review.at<=Date.now()+86400000&&
    Number.isInteger(review.stage)&&review.stage>=0&&review.stage<murphyReviewIntervals.length){
   reviews[Number(id)]={at:review.at,stage:review.stage};
  }
 }
 return {recommendations,reviews,last:valid(value?.last)?value.last:0,done,dismissed:Array.isArray(value?.dismissed)?value.dismissed.filter(v=>typeof v==='string'&&/^\d{1,3}-\d{1,10}$/.test(v)):[]};
}
const bookRow=()=>line('Murphy grammar',state.grammar.done.length+' of '+murphyCount()+' units complete','book','book');
const bookLink=()=>list(bookRow());
const partLabels=['Theory','Exercises','Answers','Summary'];
// Suggested study order, not an official CEFR classification. Unit IDs always refer to the original book.
const studyBands={
 'A1–A2':[1,2,5,6,17,20,21,26,33,37,49,69,71,72,73,79,81,84,85,87,100,103,105,107,108,109,110,121,123,126],
 'B1':[3,4,7,8,9,11,12,13,14,15,18,19,22,23,29,31,32,35,36,38,42,47,50,51,52,53,54,59,64,80,82,83,86,89,91,92,98,99,102,111,119,120,122,124,125,128,130,132,137,138,140],
 'B2':[10,16,24,25,27,28,30,39,40,41,43,46,55,56,58,60,61,63,65,70,74,75,77,88,90,93,94,95,101,104,106,113,114,115,117,118,127,129,131,133,135,142,143],
 'C1':[34,44,57,62,66,67,78,112,134,136,139,141,145],
 'C2':[45,48,68,76,96,97,116,144]
};
const bandOfUnit=new Map(Object.entries(studyBands).flatMap(([band,ids])=>ids.map(id=>[id,band])));
let reading=null;
function showBook(n=0,part=0,review=false){
 if(!reading){
  clearSound();
  reading={scroll:window.scrollY||0,n:0,query:'',band:'',answers:{},fromList:false};
  document.body.classList.add('reading');
 }
 const b=reading,book=$('reader'),units=murphyUnits();
 if(review)b.revisionUnit=n;
 b.n=n;b.part=part;if(!n)b.fromList=true;
 if(!units.length){
  book.innerHTML=header(n?'Unit '+n:'Murphy grammar',pil('Offline'),n?'bookBack':'bookClose')+
   '<div class="card bookStatus" role="status" aria-live="polite"><div class="row"><span class="spin" aria-hidden="true"></span><span class="grow"><b>Loading grammar book…</b><small>Opening offline units. Nothing is sent online.</small></span></div></div>';
  window.scrollTo(0,0);
  loadMurphy().then(()=>{
   if(!reading||reading!==b)return;
   showBook(b.n,b.part||0);
  }).catch(()=>{
   if(!reading||reading!==b)return;
   book.innerHTML=header(b.n?'Unit '+b.n:'Murphy grammar',pil('Offline'),b.n?'bookBack':'bookClose')+
    '<div class="card bookStatus" role="alert"><b>Could not load grammar book</b><p>Please try again to open the offline grammar units.</p>'+
    '<div class="tools">'+btn('retryBook','Retry','btn','refresh',b.n||'')+btn(b.n?'bookBack':'bookClose','Close','btn alt')+'</div></div>';
  });
  return;
 }
 if(!grammarIndex.length)buildGrammarIndex();
 if(!b.totals){
  const before=Object.keys(state.grammar.recommendations||{}).length;
  b.totals=unitHistory(true);
  if(Object.keys(state.grammar.recommendations).length>before)persist();
 }
 if(!n){
  b.fromList=true;b.n=0;
  book.innerHTML=header('Murphy grammar',pil('Offline'),'bookClose')+
   '<article class="coach memoryHero">'+eyebrow('English Grammar in Use')+'<h2>'+state.grammar.done.length+' of '+units.length+' units complete</h2>'+
   (state.grammar.last?btn('unit','Continue unit '+state.grammar.last,'btn lime','arrow',state.grammar.last):'')+'</article>'+
   recommendedUnits(b.totals)+
   '<small id="bandHint">Suggested study bands (not an official CEFR classification). This book does not provide complete official C1–C2 coverage; C1 and C2 revisit selected units for precision.</small>'+
   '<div id="bookBands" role="group" aria-label="Suggested study bands" aria-describedby="bandHint" class="choices">'+
   ['',...Object.keys(studyBands)].map(level=>'<button class="choice" data-a="bookBand" data-v="'+level+'" aria-pressed="'+(b.band===level)+'">'+(level||'All')+'</button>').join('')+'</div>'+
   '<input type="search" aria-label="Find a unit" placeholder="Search by unit number or topic" id="unitSearch" value="'+esc(b.query)+'"><div id="unitList"></div>';
  filterBook();
 }else{
  const unit=units[n-1];
  if(!unit)return;
  b.n=n;b.part=part;
  const ids=studyBands[b.band],pos=ids?.indexOf(n)??-1;
  const prev=pos>=0?ids[pos-1]:n-1,next=pos>=0?ids[pos+1]:n<units.length?n+1:0;
  const old=state.grammar.last;
  if(old!==n){state.grammar.last=n;if(!persist())state.grammar.last=old}
  const lesson=part===0?loopData(n):null;
  const brief=lesson?.hasBank?'<div class="grammarBrief"><p>'+esc(lesson.rule)+'</p>'+
   (lesson.fix?.better?'<p class="quote">'+esc(lesson.fix.better)+'</p>':'')+
   btn('unitLoop','Try a short exercise','btn','tick',n)+'</div>':'';
  const tabs=partLabels.map((label,i)=>btn('unitPart',label,'choice '+(part===i?'selected':''),'',i)).join('');
  book.innerHTML=header('Unit '+n,btn('book','All units','link'),'bookBack')+
   eyebrow('Suggested study band · '+bandOfUnit.get(n))+'<h1 class="unitTitle">'+esc(unit.title)+'</h1>'+
   (b.totals.has(n)||unitOutcome22(n)?'<small>'+esc([unitCountLabel(b.totals.get(n)),unitOutcome22(n,true)].filter(Boolean).join(' / '))+'</small>':'')+
   btn('unitLive','Practise with Gemini Live','soft','mic',n)+'<div class="unitTabs">'+tabs+'</div>'+
   (part===1?'<small>Answers stay here until you close the book. Mark the unit complete to save your progress.</small>':'')+
   brief+(brief?'<details><summary>Full lesson and examples</summary>':'')+
   '<div class="unitBody">'+unit.parts[part]+'</div>'+(brief?'</details>':'')+
   (b.revisionUnit===n?'<div class="group murphyReview"><b>How well did you remember?</b><div class="tools">'+
    btn('murphyReviewRate','Review again','btn alt','','again')+btn('murphyReviewRate','Remembered','btn','tick','good')+'</div></div>':'')+
   (part<3?btn('unitPart','Next · '+partLabels[part+1],'btn','arrow',part+1):'')+
   btn('unitDone',state.grammar.done.includes(n)?'Completed · Undo':'Mark unit complete','btn alt','tick')+
   '<div class="row">'+(prev?btn('unit','← Unit '+prev,'link','',prev):'<span></span>')+(next?btn('unit','Unit '+next+' →','link','',next):'')+'</div>';
  if(part===1)prepareExercises(book);
 }
 window.scrollTo(0,0);
}
function filterBook(){
 const q=topicText(reading.query),match=topicUnit(q);
 const band=reading.band;
 const units=murphyUnits().map((x,i)=>({id:i+1,title:x.title})).filter(x=>!band||bandOfUnit.get(x.id)===band);
 const done=units.filter(x=>state.grammar.done.includes(x.id)).length;
 const rows=units.filter(x=>!q||x.id===match||x.id===Number(q.replace(/^unit /,''))||topicText(x.title).includes(q));
 $('unitList').innerHTML='<div role="status">'+section(band?band+' · '+done+' of '+units.length+' complete':'Units',pil(rows.length))+'</div>'+(rows.length?list(rows.map(x=>line(x.title,'Unit '+x.id+' · '+bandOfUnit.get(x.id),state.grammar.done.includes(x.id)?'tick':'book','unit',x.id)).join('')):box(band?'No match in '+band+'. Try All or change your search.':'Try a topic like “past simple” or enter a unit number.'));
}
function closeBook(back=false){
 if(!reading)return;
 if(back&&reading.loop){reading.loop=null;if(reading.n||reading.fromList)return showBook(reading.n,reading.part||0);return closeBook(false)}
 if(back&&reading.n&&reading.fromList)return showBook();
 const scroll=reading.scroll,dayDrill=reading.dayDrill;reading=null;
 document.body.classList.remove('reading');$('reader').innerHTML='';
 if(page!=='report')render(false);
 window.scrollTo(0,scroll);
 if(dayDrill)DayFlow.resumeDrill();
}

// Original concise micro-checks used when a unit has no bank in skills10.
const extraLoopBanks={
 'modal verbs':{
  rule:'Use a base verb directly after modal verbs like can, could, should, must, and might — no "to" and no "-s".',
  fix:['She can drives us to the station.','She can drive us to the station.','After a modal verb (can), use the base form (drive).'],
  speak:'Give two pieces of advice to a friend starting a new job using should and might.',
  q:[['You ___ rest after such a long flight.','should','should to'],['He ___ speak three languages well.','can','cans'],['We ___ leave early to catch the train.','must','must to']]
 },
 'prepositions of time':{
  rule:'Use at for exact times, on for days and dates, and in for months, years, seasons, and parts of the day.',
  fix:['The meeting starts in Monday at morning.','The meeting starts on Monday morning.','Use on before days of the week.'],
  speak:'Describe your weekly routine using at, on, and in at least once each.',
  q:[['Our class begins ___ nine o’clock.','at','on'],['She flies back ___ Friday.','on','in'],['We usually visit them ___ August.','in','at']]
 },
 'prepositions of place':{
  rule:'Use at for a specific point, on for a surface, and in for an enclosed space or larger area.',
  fix:['I left my notebook on the bag.','I left my notebook in the bag.','A bag is an enclosed space, so use in.'],
  speak:'Describe where three everyday objects are in the room you are in right now.',
  q:[['Wait for me ___ the bus stop.','at','in'],['Your keys are ___ the kitchen table.','on','at'],['She lives ___ a quiet village.','in','on']]
 },
 'word order':{
  rule:'Standard English statements follow Subject + Verb + Object, with place before time at the end.',
  fix:['I every day read the news at breakfast.','I read the news at breakfast every day.','Keep the verb and object together before the time expression.'],
  speak:'Say two sentences about something you did recently, putting the place before the time.',
  q:[['Which sentence sounds natural?','She speaks English fluently.','She speaks fluently English.'],['Choose the clearer order.','We met at the café at noon.','We met at noon at the café.'],['Pick the standard word order.','He always checks his notes.','He checks always his notes.']]
 },
 'reported speech':{
  rule:'When reporting past speech, shift the tense back when the context is finished, and use a statement word order.',
  fix:['He asked me where do I live.','He asked me where I lived.','Reported questions use statement order without do-support.'],
  speak:'Report something a friend or colleague told you recently using said that or told me.',
  q:[['She said she ___ tired.','was','is now yesterday'],['He asked me if I ___ ready.','was','am I'],['They told us they ___ later.','would arrive','will arriving']]
 },
 'phrasal verbs':{
  rule:'Treat a phrasal verb as one meaning unit. Some verbs take a pronoun between the verb and the particle.',
  fix:['Could you turn off it before you leave?','Could you turn it off before you leave?','Place object pronouns (it, them) between the verb and particle.'],
  speak:'Tell a short story using two everyday phrasal verbs like put off, look up, or run out of.',
  q:[['Please ___ the light before sleeping.','turn off','turn of'],['I need to ___ this word in a dictionary.','look up','look over up'],['We ___ milk this morning.','ran out of','ran off']]
 },
 'relative clauses':{
  rule:'Use who for people, which for things, and where for places. Keep the clause right after the noun it describes.',
  fix:['The book who I borrowed was short.','The book that I borrowed was short.','Use that or which for things, not who.'],
  speak:'Describe one person and one place that matter to you using who and where.',
  q:[['The colleague ___ helped me is on leave.','who','which'],['This is the café ___ we first met.','where','which'],['I lost the ticket ___ I bought online.','which','who']]
 },
 'comparatives':{
  rule:'Add -er to short adjectives and use more before longer adjectives. Always pair comparisons with than.',
  fix:['This route is more fast than the bus.','This route is faster than the bus.','Short adjectives take -er, not more.'],
  speak:'Compare two ways of commuting or two cities you know using two comparatives.',
  q:[['Today feels ___ than yesterday.','colder','more cold'],['Train tickets are ___ than flights here.','cheaper','more cheap'],['This guide is ___ than the old one.','more useful','usefuller']]
 },
 'superlatives':{
  rule:'Use the + -est for short adjectives and the most + adjective for longer adjectives when comparing three or more.',
  fix:['That was the most good meal of the trip.','That was the best meal of the trip.','Good has the irregular superlative the best.'],
  speak:'Talk about the best decision you made this year and the busiest day of your week.',
  q:[['August is usually ___ month here.','the warmest','warmest than'],['This is ___ book on the shelf.','the most interesting','the interestingest'],['That was ___ test so far.','the easiest','the most easy']]
 },
 'quantifiers':{
  rule:'Use many and few with countable plural nouns; use much and little with uncountable nouns.',
  fix:['There are too much people in the queue.','There are too many people in the queue.','People is countable plural, so use many.'],
  speak:'Describe what is in your kitchen or schedule using much, many, a few, or a little.',
  q:[['How ___ time do we have left?','much','many'],['She invited a ___ close friends.','few','little'],['There isn’t ___ traffic today.','much','many']]
 }
};
const loopStepLabels=['1. Understand','2. Check','3. Correct','4. Speak','5. Track'];
function loopSkillForUnit(unitId){
 if(typeof skills10!=='undefined'){
  const entry=Object.entries(skills10).find(([,v])=>v[1]===unitId);
  if(entry)return entry[0];
 }
 return '';
}
function loopData(unitId,seedCorrection=null){
 const title=murphyTitle(unitId);
 const rawTag=seedCorrection?.tag||title;
 const canonicalTag=typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(rawTag):topicText(rawTag);
 const sk=loopSkillForUnit(unitId)||(typeof C!=='undefined'&&typeof C.skillKey==='function'?C.skillKey(canonicalTag):'');
 const hasBank=typeof skills10!=='undefined'&&sk&&Object.prototype.hasOwnProperty.call(skills10,sk);
 const termTag=typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(unitTerms[unitId-1]||''):topicText(unitTerms[unitId-1]||'');
 const extra=extraLoopBanks[canonicalTag]||extraLoopBanks[termTag]||null;
 const titleWords=topicText(title);
 let rule,questions,fix,speakPrompt,label;
 if(hasBank){
  const [name,,scene,,bankRule,items]=skills10[sk];
  label=name;
  rule=bankRule;
  questions=items.slice(0,3).map(([prompt,right,wrong],i)=>({
   prompt,
   answer:right,
   options:i%2===0?[right,wrong]:[wrong,right]
  }));
  fix={said:items[3]?.[0].replace('___',items[3][2])||'',better:items[3]?.[0].replace('___',items[3][1])||'',why:bankRule};
  speakPrompt=scene+' Say one or two sentences aloud without reading the answer.';
 }else if(extra){
  label=title;
  rule=extra.rule;
  questions=extra.q.map(([prompt,right,wrong],i)=>({
   prompt,
   answer:right,
   options:i%2===0?[right,wrong]:[wrong,right]
  }));
  fix={said:extra.fix[0],better:extra.fix[1],why:extra.fix[2]};
  speakPrompt=extra.speak;
 }else{
  label=title;
  rule='Focus on the core pattern for “'+title+'”. Compare how it changes meaning in a real sentence, then try saying your own example aloud.';
  questions=[
   {prompt:'Look at a sentence using '+title+'. Notice which word carries the key grammar form.',options:['I can spot the pattern','I need to review Unit '+unitId],answer:'I can spot the pattern'},
   {prompt:'Check the subject, verb, and any helper word in your own example.',options:['Checked both form and meaning','Still unsure'],answer:'Checked both form and meaning'},
   {prompt:'Can you say the same idea with a slightly different time or subject?',options:['Yes, I can adapt it','Not yet — keep practising'],answer:'Yes, I can adapt it'}
  ];
  fix={said:'',better:'',why:'Review the full chapter examples when you want extra practice.'};
  speakPrompt='Make one original spoken sentence about your own day using “'+title+'”.';
 }
 if(seedCorrection){
  const s=seedCorrection.said??seedCorrection.quote??'';
  const b=seedCorrection.better??'';
  if(s&&b)fix={said:s,better:b,why:seedCorrection.why||fix.why};
 }
 return {unitId,title,label,canonicalTag,skillKey:sk,rule,questions,fix,speakPrompt,hasBank:!!(hasBank||extra)};
}
function showUnitLoop(unitId,seedCorrection=null,step=null){
 if(!reading){
  clearSound();
  reading={scroll:window.scrollY||0,n:unitId,query:'',band:'',answers:{},fromList:false};
  document.body.classList.add('reading');
 }
 const seed=seedCorrection??reading.loop?.seed??null;
 const stateLoop=reading.loop&&reading.loop.unitId===unitId&&(!seedCorrection||seedCorrection===reading.loop.seed)
  ?reading.loop
  :{unitId,seed,step:0,picks:{},fixInput:'',fixChecked:false,fixShown:false,spoken:false};
 if(typeof step==='number'&&step>=0&&step<=4)stateLoop.step=step;
 reading.loop=stateLoop;
 reading.n=unitId;
 const data=loopData(unitId,stateLoop.seed);
 const s=stateLoop.step;
 const tabs=loopStepLabels.map((lbl,i)=>
  '<button class="choice'+(s===i?' selected':'')+'" data-a="loopStep" data-v="'+i+'" aria-pressed="'+(s===i)+'"'+(s===i?' aria-current="step"':'')+'>'+esc(lbl)+'</button>'
 ).join('');
 let body='';
 if(s===0){
  body='<section class="card">'+eyebrow('Step 1 of 5 · Understand')+'<h2>'+esc(data.label)+'</h2><p>'+esc(data.rule)+'</p>'+
   '<small>Short original summary for Unit '+unitId+' · 100% local, no data sent online.</small></section>';
 }else if(s===1){
  const qs=data.questions.map((q,qi)=>{
   const picked=stateLoop.picks[qi];
   const ok=picked===q.answer;
   const btns=q.options.map(opt=>
    '<button class="choice'+(picked===opt?' selected':'')+'" data-a="loopPick" data-v="'+qi+'|'+esc(opt)+'" aria-pressed="'+(picked===opt)+'">'+esc(opt)+'</button>'
   ).join('');
   const msg=picked?(data.hasBank?(ok?'Matches the pattern.':'Try again — check the rule in Step 1.'):'Self-check saved.'):'';
   return '<div class="card"><p><b>'+(qi+1)+'.</b> '+esc(q.prompt)+'</p><div class="choices">'+btns+'</div>'+
    '<p class="unitFeedback" role="status">'+esc(msg)+'</p></div>';
  }).join('');
  body=eyebrow('Step 2 of 5 · 3 short questions')+qs;
 }else if(s===2){
  const hasFix=!!(data.fix.said&&data.fix.better);
  const options=hasFix?((unitId+data.fix.better.length)%2===0?[data.fix.better,data.fix.said]:[data.fix.said,data.fix.better]):[];
  const picked=stateLoop.fixPick;
  const match=hasFix&&picked===data.fix.better;
  const feedback=picked&&hasFix?(match?'Correct — well spotted.':'Not quite — try the other option or check the rule.'):(stateLoop.fixShown&&hasFix?'Model answer shown.':'');
  body='<section class="card">'+eyebrow('Step 3 of 5 · Choose the better sentence')+
   (hasFix?
    '<p>Which sentence is correct?</p>'+
    '<div class="choices">'+options.map((opt,oi)=>
     '<button class="choice'+(picked===opt?' selected':'')+'" data-a="loopFixPick" data-v="'+oi+'" aria-pressed="'+(picked===opt)+'">'+esc(opt)+'</button>'
    ).join('')+'</div>'+
    '<div class="tools">'+btn('loopShowFix','Show model','soft','book')+'</div>'+
    (stateLoop.fixShown||match?'<div class="quote">'+esc(data.fix.better)+'</div><small>'+esc(data.fix.why)+'</small>':'')+
    '<p class="unitFeedback" role="status">'+esc(feedback)+'</p>':
    '<p>Write or say one sentence using <b>'+esc(data.label)+'</b>, then check the verb form and word order.</p>'+
    '<small>'+esc(data.fix.why)+'</small>')+
   '</section>';
 }else if(s===3){
  body='<section class="card">'+eyebrow('Step 4 of 5 · Produce an original sentence')+
   '<p>'+esc(data.speakPrompt)+'</p>'+
   '<div class="tools">'+
   '<button class="choice'+(stateLoop.spoken?' selected':'')+'" data-a="loopSpoken" aria-pressed="'+stateLoop.spoken+'">'+(stateLoop.spoken?ic('tick',16)+'Said my own sentence aloud':'I said my own sentence aloud')+'</button>'+
   '</div>'+
   (typeof begin==='function'?btn('loopReview','Practise in speaking review','soft','mic',unitId):'')+
   '<small>Nothing starts recording or goes online automatically. Tap speaking review only when you want to record.</small></section>';
 }else{
  const mastery=chapterMastery(data.canonicalTag,unitId);
  const statusText=mastery.mastered?'Currently mastered — a fresh error will reopen it.':
   'Tracked locally until used independently across 3 separate days ('+mastery.wins+'/3 so far).';
  body='<section class="card">'+eyebrow('Step 5 of 5 · Track independent use')+
   '<h2>Keep using it in future conversations</h2>'+
   '<p>'+esc(statusText)+'</p>'+
   '<small>Short drills build awareness. Independent use in later conversations proves the habit has stuck.</small>'+
   '<div class="tools">'+
   btn('unit','Open full chapter','soft','book',unitId)+
   btn('loopClose','Done · Back','btn lime','tick')+
   '</div></section>';
 }
 const nav='<div class="row">'+
  (s>0?btn('loopStep','← '+loopStepLabels[s-1],'link','',s-1):'<span></span>')+
  (s<4?btn('loopStep','Next · '+loopStepLabels[s+1],'btn','arrow',s+1):'')+
  '</div>';
 $('reader').innerHTML=header('Short practice · Unit '+unitId,pil('Offline'),'bookBack')+
  eyebrow('5-step grammar-to-speaking loop · '+bandOfUnit.get(unitId))+
  '<h1 class="unitTitle">'+esc(data.title)+'</h1>'+
  '<div class="unitTabs" role="tablist" aria-label="Practice steps">'+tabs+'</div>'+
  body+nav;
 window.scrollTo(0,0);
}

const answerKey=s=>String(s).toLowerCase().replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();
const answerMatches=(value,answers)=>!!answerKey(value)&&answers.split('|').some(x=>answerKey(value)===answerKey(x));
function prepareExercises(book){
 const entries=reading.answers[reading.n]??={};
 book.querySelectorAll?.('.mu-exercise').forEach((ex,k)=>{
  const inputs=ex.querySelectorAll('[data-answer]:not([readonly]):not([disabled])');
  if(!inputs.length)return;
  inputs.forEach((el,i)=>{
   const id=k+'-'+i;
   el.dataset.field=id;
   el.setAttribute('aria-label','Exercise '+(k+1)+', answer '+(i+1));
   if(id in entries)el.value=entries[id];
  });
  ex.insertAdjacentHTML('beforeend','<div class="tools">'+btn('checkUnit','Check','soft','tick',k)+btn('showUnit','Show answers','soft','book',k)+btn('resetUnit','Reset','soft','refresh',k)+'</div><p class="unitFeedback" role="status"></p>');
 });
}
function checkExercise(action,k){
 const ex=$('reader').querySelectorAll('.mu-exercise')[k];
 const inputs=ex.querySelectorAll('[data-field]'),output=ex.querySelector('.unitFeedback');
 let correct=0,blank=0;
 const entries=reading.answers[reading.n];
 for(const el of inputs){
  const ok=answerMatches(el.value,el.dataset.answer);
  if(ok)correct++;
  if(!el.value.trim())blank++;
  el.removeAttribute('aria-invalid');
  if(action==='checkUnit')el.setAttribute('aria-invalid',String(!ok));
  else{
   const val=action==='showUnit'?el.dataset.answer.split('|')[0].trim():'';
   el.value=val;entries[el.dataset.field]=el.value;
  }
 }
 if(action==='checkUnit'&&inputs.length&&correct===inputs.length)feel('correct');
 output.textContent=action==='checkUnit'?correct+' of '+inputs.length+' match the key.'+(blank?' '+blank+' blank.':'')+(correct===inputs.length?' Well done!':' See Answers for explanations and alternatives.'):action==='showUnit'?'Example answers shown. Reset to try again.':'';
}
function bookAction(action,v){
 const n=reading?.n;
 switch(action){
  case 'rejectUnit':{
   if(!item?.ai?.usable||!v||!sessionChapters(item.ai.corrections,item.id||'').some(p=>p.key===v))break;
   const prev=state.grammar.dismissed;
   state.grammar.dismissed=[...(prev||[]),v];
   if(!persist())state.grammar.dismissed=prev;else render(false);
   break}
  case 'book':if(reading){reading.band='';reading.query=''}showBook();break;
  case 'retryBook':showBook(reading?.n??(+v||0),reading?.part||0);break;
  case 'bookBand':{
   if(!reading||reading.n||(v!==''&&!Object.hasOwn(studyBands,v)))break;
   reading.band=v;
   for(const button of $('bookBands').querySelectorAll?.('button')||[])button.setAttribute('aria-pressed',String(button.dataset.v===v));
   filterBook();break}
  case 'unit':case 'unitExercises':if(reading)reading.loop=null;showBook(+v,action==='unit'?0:1);break;
  case 'murphyReview':{
   const id=Number(v);
   if(Number.isInteger(id)&&id>=1&&id<=murphyCount())showBook(id,1,true);
   break;
  }
  case 'murphyReviewRate':
   if(n&&reading.revisionUnit===n&&['again','good'].includes(v)&&rateMurphyReview(n,v==='good')){
    closeBook(false);
    toast('Chapter review saved.');
   }
   break;
  case 'unitLive':{
   if(!reading||n!==+v||!murphyUnits()[n-1])break;
   const topic=unitTerms[n-1];
   if(!topic)break;
   closeBook(false);
   startMistakeLive28({unitId:n,tag:'Unit '+n+' - '+topic,why:'Practise '+topic+' in conversation.',
    practice:'Ask for an original sentence, then test the same grammar in a different situation.'});
   break;
  }
  case 'unitLoop':{
   const id=+v;
   const seed=item?.ai?.usable?sessionChapters(item.ai.corrections,item.id||'').find(p=>p.id===id)?.correction||null:null;
   showUnitLoop(id,seed,0);break;
  }
  case 'loopStep':if(reading?.loop)showUnitLoop(reading.loop.unitId,reading.loop.seed,+v);break;
  case 'loopPick':{
   if(!reading?.loop)break;
   const sep=String(v).indexOf('|');
   if(sep<1)break;
   const qi=+String(v).slice(0,sep),opt=String(v).slice(sep+1);
   reading.loop.picks[qi]=opt;
   const q=loopData(reading.loop.unitId,reading.loop.seed).questions[qi];
   if(q&&opt===q.answer&&typeof feel==='function')feel('correct');
   showUnitLoop(reading.loop.unitId,reading.loop.seed,reading.loop.step);break;
  }
  case 'loopFixPick':{
   if(!reading?.loop)break;
   const data=loopData(reading.loop.unitId,reading.loop.seed);
   if(!(data.fix.said&&data.fix.better))break;
   const options=(reading.loop.unitId+data.fix.better.length)%2===0?[data.fix.better,data.fix.said]:[data.fix.said,data.fix.better];
   const opt=options[+v];
   if(!opt)break;
   reading.loop.fixPick=opt;
   reading.loop.fixChecked=true;
   if(opt===data.fix.better&&typeof feel==='function')feel('correct');
   showUnitLoop(reading.loop.unitId,reading.loop.seed,2);break;
  }
  case 'loopCheckFix':{
   if(!reading?.loop)break;
   reading.loop.fixChecked=true;
   const data=loopData(reading.loop.unitId,reading.loop.seed);
   if(data.fix.better&&answerMatches(reading.loop.fixInput,data.fix.better)&&typeof feel==='function')feel('correct');
   showUnitLoop(reading.loop.unitId,reading.loop.seed,2);break;
  }
  case 'loopShowFix':if(reading?.loop){reading.loop.fixShown=true;showUnitLoop(reading.loop.unitId,reading.loop.seed,2)}break;
  case 'loopSpoken':if(reading?.loop){reading.loop.spoken=!reading.loop.spoken;showUnitLoop(reading.loop.unitId,reading.loop.seed,3)}break;
  case 'loopReview':{
   if(!reading?.loop||typeof begin!=='function')break;
   const data=loopData(reading.loop.unitId,reading.loop.seed);
   closeBook(false);
   begin('review',{seconds:120,override:{heading:data.label,prompt:data.speakPrompt,text:'',hint:[],repair:data.canonicalTag||data.label,unit:data.unitId}});
   break;
  }
  case 'loopClose':closeBook(false);break;
  case 'bookClose':closeBook();break;
  case 'bookBack':closeBook(true);break;
  case 'unitPart':showBook(n,+v);break;
  case 'unitDone':{
   const old=state.grammar.done;
   state.grammar.done=old.includes(n)?old.filter(x=>x!==n):old.concat(n);
   if(!persist()){state.grammar.done=old;return}
   const b=$('reader').querySelector?.('[data-a="unitDone"]');
   if(b)b.innerHTML=ic('tick',19)+(state.grammar.done.includes(n)?'Completed · Undo':'Mark unit complete');
   toast(state.grammar.done.includes(n)?'Unit '+n+' complete.':'Marked for further practice.');break;
  }
  case 'showUnit':case 'resetUnit':case 'checkUnit':checkExercise(action,+v);break;
  default:return false;
 }
 return true;
}
document.addEventListener('input',e=>{
 if(!reading)return;
 const el=e.target;
 if(el.id==='unitSearch'){reading.query=el.value;filterBook()}
 if(el.id==='loopFixInput'&&reading.loop){reading.loop.fixInput=el.value;reading.loop.fixChecked=false}
 if(el.dataset?.field){
  reading.answers[reading.n][el.dataset.field]=el.value;
  el.removeAttribute('aria-invalid');
  el.closest('.mu-exercise').querySelector('.unitFeedback').textContent='';
 }
});

// Build the three questions from the saved correction without sending learner text.
let grammarRound36=null;
function grammarQuestions36(e){
 const before=e.said.trim().split(/\s+/),after=e.better.trim().split(/\s+/);
 let start=0,end=0;
 while(start<Math.min(before.length,after.length)&&before[start]===after[start])start++;
 while(end<Math.min(before.length,after.length)-start&&before[before.length-1-end]===after[after.length-1-end])end++;
 const segment=words=>words.slice(start,words.length-end).join(' ');
 const from=segment(before),to=segment(after);
 const prompt=[...after.slice(0,start),'____',...after.slice(after.length-end)].join(' ');
 const edit=(a,b)=>!a?'Add “'+b+'”':!b?'Remove “'+a+'”':'Change “'+a+'” to “'+b+'”';
 const correct=edit(from,to),reverse=edit(to,from);
 const questions=[
  ['Which version fixes the mistake?',e.tag,e.better,e.said],
  ['Complete the corrected wording',prompt,to||'Leave the gap empty',from||'Leave the gap empty'],
  ['Which edit did the coach suggest?',e.said,correct,reverse]
 ];
 return questions.map(([title,cue,answer,other])=>({title,cue,answer,options:Math.random()<.5?[answer,other]:[other,answer]}));
}
function grammarQuiz36(action,key,e,report){
 if(action==='choice32')grammarRound36={key,session:e.sessionId,questions:grammarQuestions36(e),index:0,score:0,selected:null};
 const round=grammarRound36;
 if(!round||round.key!==key||round.session!==e.sessionId)return;
 if(action==='nextQuiz36'){
  if(round.selected===null||round.index>=2)return;
  round.index++;round.selected=null;
 }
 const q=round.questions[round.index];
 const heading='Question '+(round.index+1)+' of 3';
 const prompt='<h3>'+esc(q.title)+'</h3><p class="quote">'+esc(q.cue)+'</p>';
 if(action==='choice32'||action==='nextQuiz36'){
  return sheet(heading,prompt+q.options.map(v=>btn(v===q.answer?'right32':'wrong32',esc(v),'btn alt','',key)).join(''));
 }
 if(round.selected!==null)return;
 const right=action==='right32';
 round.selected=q.options.find(v=>(v===q.answer)===right);
 if(right)round.score++;
 if(!report||state.log.includes(report))Learning31.record({kind:'repairquiz',key:'choice',correct:right,hinted:false,time:Date.now()});
 const results=q.options.map(v=>{
  const correct=v===q.answer,selected=v===round.selected;
  return '<li class="choiceResult33'+(correct?' correct':'')+(selected?' selected':'')+'">'+esc(v)+
   '<small>'+[selected?'Your answer':'',correct?'Correct answer':''].filter(Boolean).join(' · ')+'</small></li>';
 }).join('');
 const order=report?practiceOrder34(report):[],pos=order.indexOf(key);
 const next=pos>=0?order[pos+1]:null;
 const finish=(next?btn('choice32','Next mistake','btn','arrow',next):btn('dismiss','Done','btn','tick'))+
  btn('liveFix33','Try with Gemini Live','link','mic',key);
 sheet(right?'Correct':'Review your answer',eyebrow(heading)+prompt+'<ul class="choiceResults33">'+results+'</ul>'+
  (e.why?'<p>'+esc(e.why)+'</p>':'')+(round.index===2?'<b>'+round.score+' of 3 correct</b><small>Multiple-choice checks recognition only. Speak it in a new situation for independent evidence.</small>':''),
  round.index<2?btn('nextQuiz36','Next question','btn','arrow',key):finish);
}
