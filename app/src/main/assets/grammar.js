'use strict';
// Use only the current learner's corrections and captions. No book content goes to providers.
const grammarRules=[
 [16,'past perfect (continuous|progressive)'],[15,'past perfect|pluperfect'],[6,'past (continuous|progressive)'],
 [10,'perfect (continuous|progressive).*(simple|contrast)'],[9,'present perfect (continuous|progressive)'],
 [12,'since and for|for (vs|and|or) since'],[11,'how long have'],
 [13,'present perfect.*past|past.*present perfect'],[7,'present perfect'],[5,'past simple|simple past|past tenses?|past form|irregular verbs?|past verb'],
 [3,'present (continuous|progressive).*simple|simple present.*continuous'],[4,'stative verb'],
 [1,'present (continuous|progressive)'],[2,'subject verb|verb agreement|third person|present simple|simple present|present tense'],
 [17,'have got'],[61,'(be|get|getting) used to'],[18,'used to'],[20,'going to'],[24,'future (continuous|perfect|progressive)'],[21,'will and shall|future tense|simple future'],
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
const grammarIndex=Murphy.map((u,i)=>{
 const objectives=u.parts[0].split('</ul>')[0].replace(/<[^>]*>/g,' ');
 return {id:i+1,title:grammarText(u.title),term:grammarText(unitTerms[i]),words:new Set(grammarText(u.title+' '+objectives).split(' '))};
});
function chapterScores(tag,better='',why='',said=''){
 const topic=grammarText(tag),reason=grammarText(why),words=topicText(better),before=topicText(said);
 const scores=new Map(),boost=(id,n)=>{if(id)scores.set(id,Math.max(n,scores.get(id)||0))};
 for(const [text,weight] of [[topic,100],[reason,81]]){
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
  if(/preposition/.test(text))boost(123,70);
  const keys=[...new Set(text.split(' ').filter(w=>w.length>3&&!/^(with|from|error|word|choice|wrong|correct|usage|mistake|form|simple|sentence|incorrect|missing|that|this|need|have|should|using|after|tense)$/.test(w)))];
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
 return [...scores].filter(([,score])=>score>=70).sort((a,b)=>b[1]-a[1]).map(([id,score])=>({id,score}));
}
function topicUnit(label,example=''){return chapterScores(label,example)[0]?.id||0}
function dismissalKey(c,id){
 let hash=2166136261;
 for(const ch of topicText(c.said)+'>'+topicText(c.better))hash=Math.imul(hash^ch.charCodeAt(0),16777619);
 return id+'-'+(hash>>>0);
}
function chapterForCorrection(correction){
 if(C.optionalWording(correction))return;
 const c=correction.said==null?{...correction,said:correction.quote}:correction;
 const best=chapterScores(c.tag,c.better,c.why,c.said)[0];
 if(best)return {...best,correction,key:dismissalKey(c,best.id),reason:'“'+c.said+'” → “'+c.better+'”'};
}
// Dismissing a chapter must not reveal a weaker guess.
function sessionChapters(corrections){
 const ranked=corrections.map(chapterForCorrection).filter(Boolean).sort((a,b)=>b.score-a.score);
 const distinct=ranked.filter((pick,i)=>ranked.findIndex(x=>x.id===pick.id)===i);
 return distinct.slice(0,2).filter(pick=>!state.grammar.dismissed?.includes(pick.key));
}
function grammarPick(r){
 if(r.ai?.usable){
  const [first,second]=sessionChapters(r.ai.corrections);
  return first?{...first,second}:{id:0};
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
  if(m)return {id,source:'Possible pattern in your words',reason:'“'+m[0]+'” · Check the wording against the examples.'};
 }
 return {id:0,source:'Extra practice · '+r.level};
}
function grammarCard(r){
 const g=grammarPick(r);
 if(!g.id)return list(line('No matching chapter. Browse the book','','book','book'));
 const actions=p=>'<p>'+esc(p.reason)+'</p>'+
  btn('unit','Open chapter · Study unit '+p.id,'soft','book',p.id)+btn('unitExercises','Go to exercises','link','arrow',p.id)+
  (p.key?btn('rejectUnit','Not the right chapter','link','',p.key):'');
 const title=p=>'Unit '+p.id+' · '+bandOfUnit.get(p.id);
 return box(eyebrow('Grammar practice · '+title(g))+'<b>'+esc(Murphy[g.id-1].title)+'</b>'+actions(g)+
  (g.second?'<details class="voiceMore"><summary>'+title(g.second)+' · '+esc(Murphy[g.second.id-1].title)+'</summary>'+actions(g.second)+'</details>':''),'grammarPick');
}
function weeklyGrammar(){
 const counts=new Map(),now=Date.now();
 for(const r of learningState().log){
  if(!r.ai?.usable||r.time>now||now-r.time>30*86400000)continue;
  // Count every recurring issue, including those outside a session's two recommendations.
  const matches=r.ai.corrections.map(chapterForCorrection).filter(p=>p&&!state.grammar.dismissed?.includes(p.key));
  for(const id of new Set(matches.map(p=>p.id)))counts.set(id,(counts.get(id)||0)+1);
 }
 const rows=[...counts].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return rows.length?section('Your grammar focus this week')+list(rows.map(([id,n])=>line(Murphy[id-1].title,n+' sessions · 30 days','book','unit',id)).join('')):'';
}
function bookState(value){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=Murphy.length;
 const done=[...new Set(Array.isArray(value?.done)?value.done.filter(valid):[])];
 return {last:valid(value?.last)?value.last:0,done,dismissed:Array.isArray(value?.dismissed)?value.dismissed.filter(v=>typeof v==='string'&&/^\d{1,3}-\d{1,10}$/.test(v)):[]};
}
const bookRow=()=>line('Murphy grammar',state.grammar.done.length+' of '+Murphy.length+' units complete','book','book');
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
function showBook(n=0,part=0){
 if(!reading){
  clearSound();
  reading={scroll:window.scrollY||0,n:0,query:'',band:'',answers:{},fromList:false};
  document.body.classList.add('reading');
 }
 const b=reading,book=$('reader');
 if(!n){
  b.fromList=true;b.n=0;
  book.innerHTML=header('Murphy grammar',pil('Offline'),'bookClose')+
   '<article class="coach memoryHero">'+eyebrow('English Grammar in Use')+'<h2>'+state.grammar.done.length+' of 145 units complete</h2>'+
   (state.grammar.last?btn('unit','Continue unit '+state.grammar.last,'btn lime','arrow',state.grammar.last):'')+'</article>'+
   '<small id="bandHint">Suggested study groups. C1 and C2 revisit familiar grammar for precision.</small>'+
   '<div id="bookBands" role="group" aria-label="Study level" aria-describedby="bandHint" class="choices">'+
   ['',...Object.keys(studyBands)].map(level=>'<button class="choice" data-a="bookBand" data-v="'+level+'" aria-pressed="'+(b.band===level)+'">'+(level||'All')+'</button>').join('')+'</div>'+
   '<input type="search" aria-label="Find a unit" placeholder="Search by unit number or topic" id="unitSearch" value="'+esc(b.query)+'"><div id="unitList"></div>';
  filterBook();
 }else{
  const unit=Murphy[n-1];
  if(!unit)return;
  b.n=n;b.part=part;
  const ids=studyBands[b.band],pos=ids?.indexOf(n)??-1;
  const prev=pos>=0?ids[pos-1]:n-1,next=pos>=0?ids[pos+1]:n<Murphy.length?n+1:0;
  const old=state.grammar.last;
  if(old!==n){state.grammar.last=n;if(!persist())state.grammar.last=old}
  const tabs=partLabels.map((label,i)=>btn('unitPart',label,'choice '+(part===i?'selected':''),'',i)).join('');
  book.innerHTML=header('Unit '+n,btn('book','All units','link'),'bookBack')+
   eyebrow('Study group · '+bandOfUnit.get(n))+'<h1 class="unitTitle">'+esc(unit.title)+'</h1><div class="unitTabs">'+tabs+'</div>'+
   (part===1?'<small>Answers stay here until you close the book. Mark the unit complete to save your progress.</small>':'')+
   '<div class="unitBody">'+unit.parts[part]+'</div>'+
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
 const units=Murphy.map((x,i)=>({id:i+1,title:x.title})).filter(x=>!band||bandOfUnit.get(x.id)===band);
 const done=units.filter(x=>state.grammar.done.includes(x.id)).length;
 const rows=units.filter(x=>!q||x.id===match||x.id===Number(q.replace(/^unit /,''))||topicText(x.title).includes(q));
 $('unitList').innerHTML='<div role="status">'+section(band?band+' · '+done+' of '+units.length+' complete':'Units',pil(rows.length))+'</div>'+(rows.length?list(rows.map(x=>line(x.title,'Unit '+x.id+' · '+bandOfUnit.get(x.id),state.grammar.done.includes(x.id)?'tick':'book','unit',x.id)).join('')):box(band?'No match in '+band+'. Try All or change your search.':'Try a topic like “past simple” or enter a unit number.'));
}
function closeBook(back=false){
 if(!reading)return;
 if(back&&reading.n&&reading.fromList)return showBook();
 const scroll=reading.scroll;reading=null;
 document.body.classList.remove('reading');$('reader').innerHTML='';
 if(page!=='report')render(false);
 window.scrollTo(0,scroll);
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
   if(!item?.ai?.usable||!v||!sessionChapters(item.ai.corrections).some(p=>p.key===v))break;
   const prev=state.grammar.dismissed;
   state.grammar.dismissed=[...(prev||[]),v];
   if(!persist())state.grammar.dismissed=prev;else render(false);
   break}
  case 'book':if(reading){reading.band='';reading.query=''}showBook();break;
  case 'bookBand':{
   if(!reading||reading.n||(v!==''&&!Object.hasOwn(studyBands,v)))break;
   reading.band=v;
   for(const button of $('bookBands').querySelectorAll?.('button')||[])button.setAttribute('aria-pressed',String(button.dataset.v===v));
   filterBook();break}
  case 'unit':case 'unitExercises':showBook(+v,action==='unit'?0:1);break;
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
 if(el.dataset?.field){
  reading.answers[reading.n][el.dataset.field]=el.value;
  el.removeAttribute('aria-invalid');
  el.closest('.mu-exercise').querySelector('.unitFeedback').textContent='';
 }
});
