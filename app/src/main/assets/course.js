'use strict';
const Course=(()=>{
const levels=['A1','A2','B1','B2','C1','C2'];
const aims=['Answer simple questions about yourself.','Manage everyday exchanges and link short sentences.','Tell a connected story and explain why things happened.','Defend a choice and respond to a challenge.','Adapt precise, well-structured speech to different listeners.','Express shades of meaning and rephrase under pressure.'];
const skills={fluency:'Fluency',accuracy:'Grammar',range:'Vocabulary',coherence:'Organisation',clarity:'Clarity',interaction:'Interaction'};
const advice={fluency:'Speak in short thought groups. Pause at the end of each idea.',accuracy:'Keep the same time frame unless the event changes.',range:'Replace a repeated word with a more precise phrase.',coherence:'Make a point, give an example, then explain why it matters.',clarity:'Stress the most important word in each thought.',interaction:'Acknowledge what you heard before adding your view.'};
const themes=['Daily life','Work','Travel','Stories','Learning','Technology','Society','Choices','People','Ideas','Culture','Change'];
const bank=[
['What do you do in the morning?','What objects are on your desk?','Where do you want to go on holiday?','What did you eat yesterday?','What do you study?','What do you use your phone for?','Describe a street near your home.','Do you prefer mornings or evenings?','Describe a friend.','What makes you happy?','What music do you like?','What is different about today?'],
['How do you make your favourite meal?','Describe the first hour of your workday.','Ask for a train ticket and check the time and price.','Tell me about a day you arrived late.','How do you practise a new skill?','Teach a friend to make a video call.','What could you improve in your neighbourhood?','Would you rather live in a city or a village?','Introduce a visitor to two friends.','What makes a good weekend?','Describe a celebration you enjoy.','How has your daily routine changed?'],
['Which small habit has made your life easier?','Tell a new colleague how your team solves problems.','A train was cancelled. How did you reach your destination?','Describe a time a plan went wrong and what you learned.','Which subject would you add to school and why?','Could you spend a week without your phone?','How would you make your area friendlier to visitors?','Would you choose more free time or a higher salary?','Who taught you a lesson you still use?','Is it better to plan or to improvise?','Recommend a film without spoiling its ending.','Tell the story of a time you changed your mind.'],
['How could your city reduce the time people spend commuting?','Should teams choose when to work from home?','Does tourism help local communities more than it hurts them?','Tell a story twice, first as a success and then as a warning.','Should exams be replaced with projects?','Should schools restrict smartphones?','Should public transport be free? Defend a way to pay for it.','Is a predictable job worth giving up a passion?','How would you resolve a disagreement between friends?','Is a bad decision always a mistake?','Would you fund a museum or a sports centre?','What should stay the same as a city grows?'],
['How can cities ease loneliness without intruding on privacy?','Explain a project delay to your team, then to a worried client.','Propose a fair way to limit visitors to a fragile destination.','Revisit a setback from the perspectives of two people involved.','How should universities assess work in the age of AI?','How can a company automate tasks without weakening trust?','Should anonymous public speech have limits?','When should loyalty give way to honesty?','Defuse a conflict between two equally qualified colleagues.','Can ambition and contentment coexist?','Who decides which traditions survive?','How should a town respond to an industry in decline?'],
['Make a case for the value of boredom, then expose its limits.','Mediate between a team that heard a promise and a manager who meant a forecast.','Distinguish hospitality from obligation in a tourist economy.','Tell a story in which the listener slowly realises the narrator is mistaken.','Argue that measurable outcomes can obscure deep learning. Then qualify your position.','Is a persuasive simulation of empathy meaningfully different from empathy?','Reconcile freedom of expression with a duty of care in a difficult case.','Distinguish a principled compromise from a convenient excuse.','Respond tactfully to praise that subtly undermines a colleague.','When does an explanation become an excuse?','Can translation preserve humour while changing its meaning?','Explain why two opposing forecasts might both be reasonable.']];
const prompts=[
['Name three things.','Say where or when.','Say which one you like.'],
['Start with a time or place.','Connect two points using “because”.','Say what happened next.'],
['Set the scene and explain the challenge.','Give one concrete example.','What would you do differently now?'],
['State your view in one sentence.','Give a reason and a counterexample.','Respond to someone who disagrees.'],
['Make the central tension clear.','Explain an exception or a trade-off.','Reframe your point for a sceptical listener.'],
['Clarify a possible ambiguity.','Develop the strongest counterargument.','Qualify your claim without losing its force.']];
const modes={
 live:['Live speaking','Speak with Gemini','sound',600],
 topic:['Surprise me','A random topic at your level','shuffle',600],
 conversation:['Conversation','ESL topics & grammar Q&A','chat',120],
 drill:['Speaking drill','Practise your current focus','mic',60],
 rapid:['Previous speaking exercise','Saved session','mic',60],
 shadow:['Shadowing','Copy stress and rhythm','sound',60],
 upgrade:['Sentence upgrade','Make a simple idea precise','up',60],
 vocab:['Active vocabulary','Use new phrases naturally','book',120],
 debate:['Debate','Make a case and defend it','scale',180],
 retell:['Listen & retell','Remember a story in your words','ear',120],
 switch:['Switch audiences','Adjust your tone and detail','users',120],
 review:['Repair a mistake','Practise a correction in context','refresh',60],
 monthly:['Monthly assessment','Repeat the same two-minute speaking task','chart',120],
 check:['Level check','A new challenge without hints','flag',180],
 placement:['Find my level','A short speaking assessment','target',180]};
const stories=[
'My bus was late. I called my friend. We met at the park and had tea.',
'The shop was closed when I arrived. A neighbour lent me some milk, so I could finish making the cake.',
'It started raining just before our picnic. We moved to the library café, where we met an author who was signing books. An unexpected delay became the best part of our day.',
'Our club voted to cut the price of entry. More people came, but we needed extra staff and ended up losing money. Next month we will offer discounts only on quiet evenings.',
'The council had expected residents to oppose the new park because of its cost. In fact, the main concern was access for older neighbours. Moving the entrance closer to the bus stop changed the discussion entirely.',
'When the director described the deadline as ambitious, some interpreted that as a challenge and others as a warning. Both readings were defensible. The trouble began when the minutes recorded a unanimous commitment that nobody recalled making.'];
const terms=[
['I like','near my home','every day','I can','with my friend'],['first of all','a few','because of','next time','on the way'],['it turned out','as a result','for instance','at first','in the end'],['on balance','to some extent','a drawback','even so','in practice'],['a case in point','by contrast','the underlying issue','arguably','in hindsight'],['a fine distinction','for all its merits','at the expense of','to put it mildly','a qualified success']];
const scenes={
'Everyday':['A friend asks what to do this weekend. Suggest a plan and ask what they prefer.','Your neighbour needs a favour at an inconvenient time. Find a solution.','You ordered a meal and received something else. Talk to the server.'],
'Interviews':['An interviewer says, “Tell me about something you learned recently.”','Why would you be a good fit for a team that works under pressure?','Describe a mistake and how you put it right.'],
'Work':['Your colleague asks for an update. Explain what is ready and what comes next.','A deadline has moved forward. Ask your manager to agree on priorities.','Your colleague thinks the meeting should be cancelled. Discuss the options.'],
'Study':['A classmate asks for help understanding how you study.','Explain a concept from a subject you enjoy to a new student.','A teammate missed a deadline on a group assignment. What would you say?']};
const followups=['Could you give me an example?','What if that plan didn’t work?','Can you explain that a different way?','I’m not sure I agree. Why do you think that?','What might someone on the other side say?','Which part of your answer would you qualify, and why?'];

const pretty=n=>levels[Math.max(0,Math.min(5,n))];
const dateKey=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const dayNo=t=>{let d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const suggest=state=>{
 let reports=state.log.filter(r=>r.ai&&r.ai.usable);
 let estimates=reports.filter(r=>r.mode!=='geminiChat').slice(0,6);
 let worst=Object.keys(skills).map(s=>{let v=estimates.map(r=>levels.indexOf(r.ai.levels?.[s])).filter(n=>n>=0);return [s,v.length?v.reduce((a,b)=>a+b)/v.length:99]}).sort((a,b)=>a[1]-b[1]);
 let weak=worst[0][1]===99?'coherence':worst[0][0];
 let last=reports[0];
 return {weak,tip:last&&last.ai.focus ||advice[weak],drill:last&&last.ai.drill||'',mode:({fluency:'topic',accuracy:'upgrade',clarity:'shadow',coherence:'retell',interaction:'conversation',range:'vocab'})[weak]};
};
const tagKey=s=>String(s??'').trim().toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[\u2013\u2014]/g,'-').replace(/\s+/g,' ');
const skillTagMap={
 'past tense':'past',
 'subject-verb agreement':'agreement',
 'articles':'articles',
 'present perfect':'perfect',
 'for and since':'duration',
 'conditionals':'hypothetical',
 'passive voice':'passive',
 'verb patterns':'gerund'
};
function skillTag(value){
 const key=tagKey(value);
 if(!key)return '';
 if(/^(?:simple past(?: tense| verbs?)?|past simple(?: tense| verbs?)?|past tense|irregular past(?: verbs?)?|past verb(?: form)?s)$/.test(key))return 'past tense';
 if(/^(?:subject[- ]verb agreement|verb agreement|(?:third|3rd)[- ]person(?: singular| -?s)?)$/.test(key))return 'subject-verb agreement';
 if(/^(?:articles?(?: use| usage)?|a\s*\/\s*an(?:\s*\/\s*the)?|(?:missing |definite |indefinite |definite\s*\/\s*indefinite |definite and indefinite )articles?)$/.test(key))return 'articles';
 if(/^(?:present perfect(?: (?:tense|simple|(?:vs\.?|versus) (?:simple )?past(?: simple)?))?|have\s*\/\s*has\s*\+\s*past participle|ever\s*(?:\/|and)\s*never)$/.test(key))return 'present perfect';
 if(/^(?:(?:for|since)\s*(?:\/|vs\.?|versus|or|and)\s*(?:since|for)|duration(?: with (?:for\s*(?:\/|and)\s*since))?)$/.test(key))return 'for and since';
 if(/^(?:(?:(?:first|1st|second|2nd|third|3rd|unreal|hypothetical)[- ])?conditionals?|hypothetical|if[- ]clauses?)$/.test(key))return 'conditionals';
 if(/^(?:passive(?: voice| sentences)?|passives)$/.test(key))return 'passive voice';
 if(/^(?:gerunds?|to[- ]infinitives?|infinitives?|gerunds?\s*(?:and|&|vs\.?|versus|\/)\s*(?:to[- ]?)?infinitives?|verb patterns?)$/.test(key))return 'verb patterns';
 if(/^(?:time prepositions?|prepositions? of time)$/.test(key))return 'prepositions of time';
 if(/^(?:place prepositions?|prepositions? of place)$/.test(key))return 'prepositions of place';
 if(/^(?:word order)$/.test(key))return 'word order';
 if(/^(?:reported speech|indirect speech)$/.test(key))return 'reported speech';
 if(/^(?:modal verbs?|modals)$/.test(key))return 'modal verbs';
 if(/^(?:phrasal verbs?)$/.test(key))return 'phrasal verbs';
 if(/^(?:relative clauses?)$/.test(key))return 'relative clauses';
 if(/^(?:comparatives?)$/.test(key))return 'comparatives';
 if(/^(?:superlatives?)$/.test(key))return 'superlatives';
 if(/^(?:quantifiers?)$/.test(key))return 'quantifiers';
 if(/^(?:verb )?tense consistency$/.test(key))return 'tense consistency';
 return key;
}
const GRAMMAR_CHAPTERS=[
 'Tenses & Verbs',
 'Articles & Determiners',
 'Nouns & Plurals',
 'Pronouns',
 'Adjectives & Adverbs',
 'Prepositions',
 'Modals & Conditionals',
 'Sentences & Clauses',
 'General Grammar'
];
const GRAMMAR_CHAPTER_LOOKUP=Object.fromEntries(GRAMMAR_CHAPTERS.map(c=>[c.toLowerCase(),c]));
function normalizeGrammarChapter(value){
 const k=tagKey(value).replace(/\band\b/g,'&');
 return GRAMMAR_CHAPTER_LOOKUP[k]||'';
}
function grammarChapterFromText(text){
 const t=tagKey(text);
 if(!t)return '';
 if(/\b(?:articles?|a\s*\/\s*an|definite|indefinite|determiners?|quantifiers?|much\s*\/\s*many|few\s*\/\s*little|some\s*\/\s*any|this\s*\/\s*that)\b/.test(t))return 'Articles & Determiners';
 if(/\b(?:prepositions?|for and since|for\s*\/\s*since|in\s*\/\s*on\s*\/\s*at)\b/.test(t))return 'Prepositions';
 if(/\b(?:modals?|modal verbs?|conditionals?|if[- ]clauses?|hypothetical|would\s*\/\s*could|should|must|might)\b/.test(t))return 'Modals & Conditionals';
 if(/\b(?:pronouns?|reflexive|possessive pronoun|subject pronoun|object pronoun|who\s*\/\s*which|him\s*\/\s*her)\b/.test(t))return 'Pronouns';
 if(/\b(?:adjectives?|adverbs?|comparatives?|superlatives?|-ed\s*\/\s*-ing)\b/.test(t))return 'Adjectives & Adverbs';
 if(/\b(?:nouns?|plurals?|singular\s*\/\s*plural|countable|uncountable|possessive\s*'s)\b/.test(t))return 'Nouns & Plurals';
 if(/\b(?:word order|relative clauses?|reported speech|indirect speech|clauses?|conjunctions?|connectors?|question form|question order|sentence structure|inversion)\b/.test(t))return 'Sentences & Clauses';
 if(/\b(?:past tense|present perfect|tense consistency|tenses?|subject[- ]verb agreement|verb agreement|agreement|passive voice|verb patterns?|gerunds?|infinitives?|phrasal verbs?|participles?|irregular verb|auxiliary|verb form|verbs?)\b/.test(t))return 'Tenses & Verbs';
 return '';
}
function grammarChapter(fix){
 const explicit=normalizeGrammarChapter(fix?.chapter);
 if(explicit)return explicit;
 const tag=skillTag(fix?.tag||'');
 const byTag=grammarChapterFromText(tag);
 if(byTag)return byTag;
 const byWhy=grammarChapterFromText(fix?.why||'');
 if(byWhy)return byWhy;
 const sWords=cleanPhrase(fix?.said||'').split(' ').filter(Boolean);
 const bWords=cleanPhrase(fix?.better||'').split(' ').filter(Boolean);
 if(sWords.length&&bWords.length){
  const sSet=new Set(sWords),bSet=new Set(bWords);
  const diff=[...sWords.filter(w=>!bSet.has(w)),...bWords.filter(w=>!sSet.has(w))];
  if(diff.length){
   const articles=new Set(['a','an','the']);
   const preps=new Set(['in','on','at','to','for','since','of','with','by','from','into','onto','about','over','under','between','among','during','through','at']);
   const modals=new Set(['can','could','will','would','shall','should','may','might','must']);
   const pronouns=new Set(['i','me','my','mine','myself','he','him','his','himself','she','her','hers','herself','they','them','their','theirs','themselves','we','us','our','ours','ourselves','who','whom','whose','which']);
   if(diff.every(w=>articles.has(w)))return 'Articles & Determiners';
   if(diff.every(w=>preps.has(w)))return 'Prepositions';
   if(diff.every(w=>modals.has(w)))return 'Modals & Conditionals';
   if(diff.some(w=>pronouns.has(w))&&diff.length<=3)return 'Pronouns';
   if(diff.some(w=>/(?:ly|er|est)$/.test(w)||w==='more'||w==='most'))return 'Adjectives & Adverbs';
   const sOnly=sWords.filter(w=>!bSet.has(w)),bOnly=bWords.filter(w=>!sSet.has(w));
   if(sOnly.length===1&&bOnly.length===1&&(sOnly[0]+'s'===bOnly[0]||bOnly[0]+'s'===sOnly[0]||sOnly[0]+'es'===bOnly[0]||bOnly[0]+'es'===sOnly[0]))return 'Nouns & Plurals';
  }
 }
 return 'General Grammar';
}
const VOCAB_CHAPTERS=[
 'Action Verbs',
 'Descriptive Adjectives',
 'Key Nouns',
 'Adverbs & Modifiers',
 'Connectors & Transitions',
 'General Vocabulary'
];
const PHRASE_CHAPTERS=[
 'Phrasal Verbs',
 'Collocations',
 'Connectors & Signposts',
 'Opinions & Stance',
 'Everyday Idioms',
 'Everyday Expressions'
];
function normalizeVocabChapter(raw){
 const k=tagKey(raw);
 if(!k)return '';
 if(k.includes('verb'))return 'Action Verbs';
 if(k.includes('adj'))return 'Descriptive Adjectives';
 if(k.includes('noun'))return 'Key Nouns';
 if(k.includes('adverb')||k.includes('modifier'))return 'Adverbs & Modifiers';
 if(k.includes('connector')||k.includes('transition')||k.includes('conjunction')||k.includes('linking'))return 'Connectors & Transitions';
 if(k.includes('general'))return 'General Vocabulary';
 return '';
}
function normalizePhraseChapter(raw){
 const k=tagKey(raw);
 if(!k)return '';
 if(k.includes('phrasal'))return 'Phrasal Verbs';
 if(k.includes('collocat'))return 'Collocations';
 if(k.includes('connector')||k.includes('signpost')||k.includes('transition')||k.includes('linking'))return 'Connectors & Signposts';
 if(k.includes('opinion')||k.includes('stance')||k.includes('hedg'))return 'Opinions & Stance';
 if(k.includes('idiom')||k.includes('figurative'))return 'Everyday Idioms';
 if(k.includes('everyday')||k.includes('general')||k.includes('expression'))return 'Everyday Expressions';
 return '';
}
const VOCAB_CONNECTORS=new Set(['however','therefore','moreover','furthermore','nevertheless','nonetheless','although','though','whereas','meanwhile','consequently','besides','instead','otherwise','hence','thus','accordingly','additionally','alternatively','similarly','likewise','overall','ultimately','conversely','admittedly','specifically','namely','notably','indeed','unless','until','while','since','because','despite']);
const VOCAB_ADVERBS=new Set(['already','almost','always','barely','certainly','clearly','constantly','currently','deeply','definitely','directly','easily','effectively','efficiently','entirely','eventually','evidently','fairly','finally','firmly','frequently','fully','generally','genuinely','gradually','hardly','heavily','highly','honestly','immediately','initially','instantly','largely','literally','mainly','merely','mostly','naturally','nearly','never','obviously','occasionally','often','originally','partially','partly','politely','possibly','presumably','previously','probably','properly','purely','quickly','quietly','quite','rapidly','rarely','rather','really','recently','roughly','safely','scarcely','seldom','seriously','sharply','simply','slightly','slowly','smoothly','somewhat','soon','steadily','strictly','strongly','subtly','suddenly','surely','thoroughly','totally','truly','typically','usually','utterly','vividly','warmly','widely']);
const VOCAB_NON_ADVERB_LY=new Set(['ally','apply','belly','bully','chilly','comply','costly','curly','daily','deadly','early','elderly','fly','friendly','holy','homely','imply','likely','lively','lonely','lovely','monthly','multiply','oily','orderly','rely','reply','scholarly','silly','supply','timely','ugly','unlikely','weekly','worldly','yearly']);
function vocabChapter(item){
 const row=typeof item==='string'?{phrase:item}:(item||{});
 const ai=normalizeVocabChapter(row.category||row.chapter);
 if(ai)return ai;
 const w=cleanPhrase(row.phrase||row.word);
 const meaning=String(row.meaning||'').trim();
 const hint=`${meaning} ${row.usage||''}`.toLowerCase();
 if(VOCAB_CONNECTORS.has(w)||/\b(connector|transition|conjunction|linking word|contrast ideas|connect ideas)\b/.test(hint))return 'Connectors & Transitions';
 if(/\b(adverb|modifier)\b/.test(hint)||VOCAB_ADVERBS.has(w)||(/^[a-z]{4,}ly$/.test(w)&&!VOCAB_NON_ADVERB_LY.has(w)))return 'Adverbs & Modifiers';
 if(/\badjective\b/.test(hint))return 'Descriptive Adjectives';
 if(/\bverb\b/.test(hint)||/^to\s+[a-z]{2,}\b/i.test(meaning))return 'Action Verbs';
 if(/\bnoun\b/.test(hint))return 'Key Nouns';
 if(/^(?:very|extremely|having|showing|feeling|full of|able to|easy to|hard to|relating to|characterized by)\s+/i.test(meaning)||/(?:able|ible|ous|ious|eous|ful|less|ive|ative|itive|ical|ish|worthy|proof)$/.test(w))return 'Descriptive Adjectives';
 if(/(?:tion|sion|ment|ness|ity|ship|hood|ism|ist|acy|dom)$/.test(w)||/^(?:a|an|the)\s+[a-z]{2,}\b/i.test(meaning))return 'Key Nouns';
 if(/(?:ize|ise|ify|ate)$/.test(w))return 'Action Verbs';
 return 'General Vocabulary';
}
const PHRASE_PARTICLES=new Set(['up','down','out','in','on','off','away','back','over','through','around','about','along','apart','aside','across','into','onto','forward','ahead','behind','together','after','for','with','by','to','of','from']);
const PHRASE_VERBS=new Set(['back','blow','break','bring','brush','build','burn','call','carry','catch','check','clean','clear','close','come','count','cut','deal','depend','draw','drop','end','fall','figure','fill','find','focus','follow','get','give','go','grow','hand','hang','head','hold','keep','kick','lay','lead','leave','let','line','live','look','make','move','open','pass','pay','pick','plan','play','point','pull','push','put','reach','rely','rule','run','scale','send','set','settle','show','shut','sign','sit','slow','sort','speak','speed','stand','start','stay','step','stick','sum','switch','take','talk','tear','think','throw','tie','track','try','turn','use','wait','wake','walk','watch','wear','wind','work','wrap','write','zero','zoom']);
function phraseChapter(item){
 const row=typeof item==='string'?{phrase:item}:(item||{});
 const ai=normalizePhraseChapter(row.category||row.chapter);
 if(ai)return ai;
 const p=cleanPhrase(row.phrase||row.word);
 const hint=`${row.meaning||''} ${row.usage||''}`.toLowerCase();
 if(/\bphrasal verb\b/.test(hint))return 'Phrasal Verbs';
 if(/\bcollocation\b/.test(hint))return 'Collocations';
 if(/\b(idiom|idiomatic|figurative)\b/.test(hint))return 'Everyday Idioms';
 if(/\b(connector|signpost|transition|linking phrase)\b/.test(hint))return 'Connectors & Signposts';
 if(/\b(opinion|stance|hedge|hedging|soften|disagree|agree politely)\b/.test(hint))return 'Opinions & Stance';
 if(/^(?:on the other hand|in addition|as a result|for instance|for example|in contrast|by contrast|in fact|as a matter of fact|that said|having said that|even so|all in all|in short|in brief|in summary|to sum up|first of all|above all|after all|at the same time|in the meantime|as well as|in spite of|despite the fact|due to|because of|owing to|so that|in order to|provided that|as long as|even though|on top of that|what(?:'s| is) more|not only|in particular|in general|on the whole|by the way|speaking of|moving on|to begin with|to start with|in other words|that is to say|put simply|at first glance|on balance|all things considered)\b/.test(p))return 'Connectors & Signposts';
 if(/^(?:i think|i believe|i feel|i suppose|i guess|i reckon|in my opinion|in my view|from my perspective|from my point of view|to be honest|honestly speaking|frankly speaking|strictly speaking|generally speaking|as far as i|if you ask me|the way i see it|it seems to me|i would say|i'd say|i tend to|i'm inclined|i'm convinced|i doubt|i'm not sure|fair enough|that makes sense|i see your point|i see what you mean|to some extent|up to a point|you have a point|i couldn't agree|i beg to differ|not necessarily|it depends)\b/.test(p))return 'Opinions & Stance';
 const words=p.split(' ').filter(Boolean);
 if(words.length>=2&&words.length<=3&&PHRASE_VERBS.has(words[0])&&PHRASE_PARTICLES.has(words[1]))return 'Phrasal Verbs';
 if(/(?:piece of cake|break the ice|hit the nail|same page|same boat|cost an arm|blue moon|bite the bullet|under the weather|call it a day|cut corners|out of hand|miss the boat|pull (?:someone's|my|your) leg|speak of the devil|square one|ball is in|beat around|best of both|midnight oil|cross that bridge|silver lining|elephant in the room|ball rolling|extra mile|hang in there|in a nutshell|rocket science|jump the gun|keep an eye|two birds|cat out of|long story short|off the top of|cloud nine|out of the blue|between the lines|ring a bell|rule of thumb|eye to eye|on the fence|spill the beans|grain of salt|last straw|outside the box|in the towel|touch base|up in the air|word of mouth|end of the day|blink of an eye|blessing in disguise|dime a dozen|fuel to the|wrong tree|by and large|from scratch|hang of it|give it a shot|have a blast|hot water|chin up|make ends meet|play it by ear|second nature|sleep on it|for granted|worth a shot|in the long run)/.test(p))return 'Everyday Idioms';
 if(/^(?:make|take|do|have|give|pay|catch|keep|save|spend|waste|meet|reach|set|raise|draw|play|bear|heavy|strong|high|deeply|highly|strongly|widely|closely|strictly|bitterly|utterly|fast|quick|brief|broad|wide|key|major|common|mutual|sharp|steady|clear|real|big|long|short|full|part|daily)\s+/.test(p)&&words.length<=4)return 'Collocations';
 return 'Everyday Expressions';
}
function skillKey(value){
 return skillTagMap[skillTag(value)]||'';
}
const keepTokens=new Set(['was','has','his','this','thus','plus','bus','gas','yes','its','bed','red','fed','led','wed','ring','sing','bring','king','wing','thing','swing','sting','string','spring','during','being','morning','evening','nothing','something','everything','anything','building','meeting','feeling','meaning','wedding','ceiling','series','news','always','perhaps','sometimes','across','unless','business','address','process','success','less','miss','pass','class','glass','boss','loss','cross','need','use','used','here','were','more','some','none','once','note','made']);
function cleanPhrase(value){
 return String(value??'')
  .toLowerCase()
  .replace(/[\u2018\u2019]/g,"'")
  .replace(/[^a-z0-9']+/g,' ')
  .replace(/(^|\s)'+|'+(\s|$)/g,' ')
  .replace(/\s+/g,' ')
  .trim();
}
function stemToken(t){
 if(t.length<=3||keepTokens.has(t)||t.includes("'"))return t;
 if(t.endsWith('ies')&&t.length>4)return t.slice(0,-3)+'y';
 if(t==='buses')return 'bus';
 if(/(?:ch|sh|x|z|ss)es$/.test(t)&&t.length>4)return t.slice(0,-2);
 if(t.endsWith('s')&&!/(?:ss|us|is)$/.test(t)){
  const s=t.slice(0,-1);
  return s.length>=4&&/[bcdfghjklmnpqrstvwxyz]e$/.test(s)&&!keepTokens.has(s)?s.slice(0,-1):s;
 }
 if(t.endsWith('ing')&&t.length>=6){
  const s=t.slice(0,-3);
  return /([bcdfghjklmnpqrstvwxyz])\1$/.test(s)&&!/[lsfz]{2}$/.test(s)?s.slice(0,-1):s;
 }
 if(t.endsWith('ied')&&t.length>4)return t.slice(0,-3)+'y';
 if(t.endsWith('eed')&&t.length>4)return t.slice(0,-1);
 if(t.endsWith('ed')&&t.length>=5){
  const s=t.slice(0,-2);
  return /([bcdfghjklmnpqrstvwxyz])\1$/.test(s)&&!/[lsfz]{2}$/.test(s)?s.slice(0,-1):s;
 }
 if(/[bcdfghjklmnpqrstvwxyz]e$/.test(t))return t.slice(0,-1);
 return t;
}
function normalizePhrase(value){
 const cleaned=cleanPhrase(value);
 return cleaned?cleaned.split(' ').map(stemToken).join(' '):'';
}
// Distinguish grammatical errors, unnatural expressions, acceptable alternatives, and stylistic improvements.
function classifyCorrection(c){
 if(!c||typeof c!=='object')return 'grammar';
 const kind=String(c.kind||'').trim().toLowerCase();
 const tag=String(c.tag||'').trim();
 const why=String(c.why||'').trim();
 if(kind==='optional'||/^(?:optional(?: wording| alternative)?|acceptable alternative|alternative)$/i.test(tag)||
  /^(?:both (?:are|versions are) correct\b|your (?:original|sentence|wording) (?:is|was) (?:also )?(?:correct|acceptable|natural)\b)/i.test(why))return 'alternative';
 if(kind==='style'||/^(?:style|stylistic(?: preference| improvement)?|naturalness|more natural(?: phrasing)?|word choice \(optional\)|optional improvement)$/i.test(tag)||
  /^(?:optional\b|stylistic\b|for style\b|more formal\b|more concise\b)/i.test(why))return 'style';
 if(kind==='usage'||kind==='unnatural'||/^(?:unnatural(?: expression| phrasing)?|collocation|idiom|phrasing|expression|word choice|register)$/i.test(tag))return 'unnatural';
 return 'grammar';
}
// Keep explicit style preferences and acceptable alternatives visible without adding them to mistake history.
function optionalWording(c){
 const cat=classifyCorrection(c);
 return cat==='style'||cat==='alternative';
}
const SIMPLE_WHY={
 'past tense':'Using the past tense makes it clear when the event happened.',
 'subject-verb agreement':'Matching the verb to the subject keeps your sentence clear and natural.',
 'articles':'Choosing a, an, or the shows whether the listener knows which thing you mean.',
 'present perfect':'Present perfect links past actions to the present result.',
 'for and since':'Use for with a length of time and since with a starting point.',
 'conditionals':'Matching the if-clause and result clause keeps hypothetical meaning clear.',
 'passive voice':'Passive voice keeps the focus on the action or result rather than who did it.',
 'verb patterns':'Using the right verb form (-ing or to + verb) avoids awkward phrasing.',
 'prepositions of time':'The right time preposition (in, on, at) makes schedules easy to follow.',
 'prepositions of place':'The right place preposition makes locations immediately clear.',
 'word order':'Natural English word order helps listeners follow your point without effort.',
 'tense consistency':'Keeping the same time frame prevents confusion about when events occurred.'
};
function simpleCorrectionWhy(c){
 const existing=clean(c?.why,400);
 if(existing)return existing;
 const cat=classifyCorrection(c);
 const tag=skillTag(c?.tag||'');
 if(SIMPLE_WHY[tag])return SIMPLE_WHY[tag];
 if(cat==='unnatural')return 'This phrasing sounds more natural to everyday English listeners.';
 if(cat==='alternative')return 'Your wording works; this is another natural way to say it.';
 if(cat==='style')return 'A small style adjustment to make your point sound sharper.';
 return 'Fixing this makes your meaning clearer to the listener.';
}
function recurringMistakes(log,excludeId=''){
 const counts=new Map();
 if(!Array.isArray(log))return counts;
 for(const r of log){
  if(!r||r.id===excludeId||r.flagged||!r.ai?.usable||!Array.isArray(r.ai.corrections))continue;
  const seenInSession=new Set();
  for(const c of r.ai.corrections){
   if(!c||optionalWording(c))continue;
   const tag=skillTag(c.tag||c.better);
   if(!tag||tag==='expression'||seenInSession.has(tag))continue;
   seenInSession.add(tag);
   counts.set(tag,(counts.get(tag)||0)+1);
  }
 }
 return counts;
}
function transcriptUncertain(r,text=''){
 if(!r||typeof r!=='object')return false;
 if(r.incomplete)return true;
 const sample=String(text||r.ai?.transcript||r.caption||'').trim();
 if(!sample)return false;
 if(/\[(?:inaudible|unclear|unintelligible|crosstalk|noise|\?+)\]|\?\?\?/i.test(sample))return true;
 const words=sample.match(/[a-z]+(?:['’-][a-z]+)*/gi)||[];
 const unclear=(sample.match(/\b(?:inaudible|unclear)\b/gi)||[]).length;
 return words.length>=4&&unclear>=2;
}
function classifySkillStage(info){
 if(!info||typeof info!=='object')return 'first_observation';
 const count=Number(info.count)||0;
 const dates=Number(info.dates)||0;
 const contexts=Number(info.contexts)||0;
 const wins=Number(info.wins)||0;
 const guided=Number(info.guided)||0;
 const repaired=Number(info.repaired)||0;
 const fails=Number(info.fails)||0;
 const brainStage=Number(info.brainStage)||0;
 const brainUses=Number(info.brainUses)||0;
 const spanDays=Number(info.spanDays)||0;
 const lastGoodAt=Number(info.lastGoodAt)||0;
 const lastFailAt=Number(info.lastFailAt)||0;
 const lastCorrAt=Number(info.lastCorrAt)||0;
 if(info.reopened||info.failedAfterMastery||(fails>0&&(info.wasMastered||(lastFailAt>0&&lastGoodAt>0&&lastFailAt>lastGoodAt)||(count>1&&lastCorrAt>lastGoodAt&&lastGoodAt>0))))return 'relapse';
 if((dates>=2&&contexts>=2&&(wins>=3||(brainStage>=5&&brainUses>=2)))||info.strictMastered===true)return 'mastered';
 if((dates>=2&&(spanDays>=14||brainStage>=3||wins>=3))||(wins>=2&&contexts>=2&&spanDays>=7))return 'retained';
 if(wins>=1||dates>=1||brainUses>=1)return 'independent';
 if(repaired>=1)return 'repaired';
 if(guided>=1)return 'guided';
 if(count>=2)return 'recurring';
 return 'first_observation';
}
function errors(state){
 // A new correction reopens a skill. Count independent recalls only on
 // separate practice dates since the latest correction or unsuccessful try.
 const result=[],seen=new Set(),attempts=new Map();
 for(const r of state.log){
  if(r.ai?.usable&&Array.isArray(r.ai.corrections))for(const x of r.ai.corrections){
   if(optionalWording(x))continue;
   const tag=skillTag(x.tag||x.better);
   if(seen.has(tag))continue;
   seen.add(tag);
   const p=attempts.get(tag),wins=Math.min(3,p?.days.size||0);
   const dates=p?.days.size||0,contexts=p?.contexts.size||0;
   const spanDays=dates>=2?Math.max(0,p.maxDay-p.minDay):0;
   const wait=[1,3,7,14,30][Math.min(dates,4)];
   const lastGoodAt=p?.lastGoodAt||0,lastFailAt=p?.lastFailAt||0;
   const strictMastered=wins>=3&&contexts>=2&&(!lastFailAt||lastGoodAt>lastFailAt);
   const needsFreshContext=!strictMastered&&wins>=2&&contexts<2;
   const stage=classifySkillStage({count:1,dates,contexts,wins,guided:p?.guided||0,repaired:p?.repaired||0,fails:p?.fails||0,spanDays,lastGoodAt,lastFailAt,lastCorrAt:r.time||0,strictMastered});
   result.push({...x,sessionId:r.id,tag,attempts:p?.count||0,wins,dates,contexts,guidedCount:p?.guided||0,repairedCount:p?.repaired||0,failCount:p?.fails||0,lastSeen:Math.max(r.time||0,p?.lastAt||0),lastGoodAt,lastFailAt,spanDays,strictMastered,needsFreshContext,stage,mastered:strictMastered,
     due:dayNo(p?.ratedAt||r.time)+wait,drill:r.ai.drill});
  }
  if(r.repair){
   const key=skillTag(r.repair);
   if(seen.has(key))continue;
   const p=attempts.get(key)||{count:0,days:new Set(),contexts:new Set(),guided:0,repaired:0,fails:0,minDay:Infinity,maxDay:-Infinity,lastAt:0,lastGoodAt:0,lastFailAt:0};
   p.count++;
   if(r.time>p.lastAt)p.lastAt=r.time;
   if(r.usedHint||r.parent)p.guided++;
   if(r.voice>=5&&r.grade&&!r.edited&&!r.incomplete){
    if(r.grade==='good'){p.repaired++;if(r.time>p.lastGoodAt)p.lastGoodAt=r.time;}
    else if(r.grade==='again'){p.fails++;if(r.time>p.lastFailAt)p.lastFailAt=r.time;}
   }
   if(r.voice>=5&&r.grade&&!p.closed&&!r.usedHint&&!r.parent&&!r.edited&&!r.incomplete){
    if(!p.ratedAt)p.ratedAt=r.time;
    if(r.grade==='again')p.closed=true;
    else if(r.grade==='good'){
     const d=dayNo(r.time);
     p.days.add(d);
     if(d<p.minDay)p.minDay=d;
     if(d>p.maxDay)p.maxDay=d;
     const ctx=cleanPhrase(r.prompt||'');
     if(ctx)p.contexts.add(ctx);
    }
   }
   attempts.set(key,p);
  }
 }
 return result.sort((a,b)=>a.due-b.due);
}
// Participation is separate from proficiency. Use the original assignment duration.
function participation(r){
 const planned=Math.max(60,Math.min(1800,r.planned||360));
 const live=r.mode==='live',solo=r.mode==='conversation';
 if(live){
  const sample=r.participation||{};
  const turns=Math.max(3,Math.ceil(planned/150)),words=Math.ceil(planned/6);
  const voice=Math.ceil(planned/10),time=Math.ceil(planned/2);
  const goals=[[(r.seconds||0),time,'call seconds'],[sample.exchanges||0,turns,'replies'],
   [sample.words||0,words,'words']];
  if(r.flow?.seconds!=null)goals.push([r.flow.seconds,voice,'estimated speaking seconds']);
  else goals[2][1]=Math.ceil(planned/4);
  if(!r.adaptive||r.edited||r.check)return {done:false,why:'Try an unedited conversation.'};
  const gap=goals.find(([n,min])=>n<min);
  return {done:!gap,why:gap?gap[0]+' / '+gap[1]+' '+gap[2]:''};
 }
 const min=solo?Math.ceil(planned*.3):Math.max(20,Math.min(60,Math.ceil(planned*.15)));
 if(r.voice<min||!Number.isFinite(r.voice))return {done:false,why:Math.floor(r.voice||0)+' / '+min+' speaking seconds'};
 if(r.listening&&(!r.listened||r.listening.answers?.length!==2||!r.listening.answers.every(v=>typeof v==='boolean')))
  return {done:false,why:'Listen and answer both questions.',review:!!r.listened};
 if((r.repair&&r.mode==='review'||r.soundKey&&r.mode==='shadow'||r.focusKey&&r.mode==='drill')&&
    !r.grade&&!r.usedHint&&!r.parent)return {done:false,why:'Rate your attempt.',review:true};
 return {done:true,why:''};
}
// One ordering for the daily plan, Progress and the speaking challenge.
// Filter first so sorting never changes the notebook's source indices.
function dueCorrections(rows,today){
 return rows.filter(e=>!e.strictMastered&&!e.mastered&&e.due<=today)
  .sort((a,b)=>(b.failCount||0)-(a.failCount||0)||a.due-b.due);
}
function schedule(state,now=Date.now(),phrase='',evidence=errors(state)){
 const focus=suggest(state),due=dueCorrections(evidence,dayNo(now))[0];
 const task=focus.drill||['shadow','topic'].includes(focus.mode)?'drill':focus.mode;
 const plan=[
  {mode:'shadow',seconds:120,title:'Sound warm-up'},
  {mode:due?'review':'upgrade',seconds:180,title:due?due.tag:'Build a sentence',error:due},
  {mode:phrase?'vocab':task,seconds:240,title:phrase?'Recall a phrase':skills[focus.weak],override:phrase?
    {text:phrase,prompt:'Use this expression in three situations. Explain how the meaning changes.'}:
    focus.drill?{prompt:focus.drill,heading:'From your latest report',text:''}:{}},
  {mode:'conversation',seconds:360,title:state.goal+' practice'}
 ];
 return plan.map((step,i)=>{
  const submitted=state.log.find(x=>x.slot===i&&x.level===state.level&&dateKey(x.time)===dateKey(now)&&participation(x).done);
  return submitted?{...step,mode:submitted.mode,done:true,id:submitted.id,title:submitted.heading||step.title}:{...step,done:false};
 });
}
function topic(n,log,exclude,theme){
 let choices=bank[n].map((x,i)=>[x,i]).filter(a=>!theme||themes[a[1]]===theme);
 let seen=log.filter(x=>x.mode!=='geminiChat').slice(0,8).map(x=>x.prompt);
 let fresh=choices.filter(a=>a[0]!==exclude&&!seen.includes(a[0]));
 if(!fresh.length)fresh=choices.filter(a=>a[0]!==exclude);
 if(!fresh.length)fresh=choices;
 return fresh[Math.floor(Math.random()*fresh.length)];
}
function lesson(state,mode,opts={}){
 const n=levels.indexOf(state.level),k=Math.min(n+1,5),f=suggest(state),err=opts.error||errors(state)[0];
 const m=modes[mode],row=topic(mode==='check'?k:n,mode==='check'?state.log.filter(x=>x.mode==='check'):state.log,opts.exclude,opts.theme);
 const count=state.log.filter(x=>x.mode===mode).length;
 let prompt=row[0],heading=themes[row[1]],text='',hint=prompts[n].slice(),repair='',question='';
 const s=stories[n],rotation=stories[n===5?4:n+1],wordset=terms[n],list=scenes[state.goal]||scenes.Everyday;
 if(mode==='monthly'){
   prompt='Describe a day when your plans changed. What happened, and what did you do next?';
   question='How would you handle the same situation tomorrow? Give a reason and ask me a question.';
   heading='Monthly speaking task';hint=[];
 }else if(mode==='placement'){
   prompt='Introduce yourself briefly. Tell the story of a time your plans changed. What would you do differently now?';heading='Starting point';hint=[];
   question='Imagine I say, “I prefer to plan every detail.” How would you reply? Ask me a question too.';
 }else if(mode==='check'){
   prompt=row[0];heading=pretty(k)+' challenge';hint=[];
   question=k<2?'I didn’t catch that. Could you say it another way and ask me a question?':k<4?'I see it differently. Give a reason or example that might change my mind, then ask about my view.':'I think that oversimplifies things. Address my concern, qualify your point and invite my response.';
 }else if(mode==='conversation'){
   heading=state.goal;prompt=list[count%list.length];
 }else if(mode==='drill'){
   prompt=f.drill||row[0];heading='Personal practice';
 }else if(mode==='shadow'||mode==='retell'){
   text=count%3===0?s:count%3===1?rotation:stories[Math.max(0,n-1)];
   if(mode==='shadow'){
    const line=story=>story.split('. ').slice(0,2).join('. ').replace(/([^.!?])$/,'$1.');
    text=[text,s,rotation].map(line).find(value=>value!==opts.excludeLine)||line(s);
   }
   prompt=mode==='shadow'?'Listen once, then echo the line. Match the pauses and stress.':'Listen to the story. Retell it without reading, then add a different ending.';
   heading=mode==='shadow'?'Rhythm & stress':'Listening';
 }else if(mode==='upgrade'){
   heading='Rephrase';text=['It was good.','The trip was hard.','I changed my mind.','The idea costs too much.','We have a problem.','I disagree.'][count%6];
   prompt='Make this sentence more specific. Add a reason, then say it a different way.';
 }else if(mode==='vocab'){
   text=wordset.slice(count%5).concat(wordset.slice(0,count%5)).join('  •  ');prompt+=' Use at least two of these expressions.';heading='Use new phrases';
 }else if(mode==='debate'){
   prompt=['It is better to wake up early.','Cities are better than villages.','School should start later.','A four-day working week is best.','AI should make hiring decisions.','Neutrality is impossible.'][n]+' Take a side and respond to an objection.';if(count>0)prompt=row[0]+' Give your view, then challenge it.';heading='Defend a position';
 }else if(mode==='switch'){
   prompt=['Your train is late.','A plan has fallen through.','An idea could save everyone time.'][count%3]+' Explain it first to a close friend, then to a manager.';heading='Informal to formal';
 }else if(mode==='review'){
   if(err){text=err.better;repair=tagKey(err.tag);prompt='Practise '+repair+' in two new sentences. Say one more without looking at the example.';}
   else prompt=f.drill||'Describe something that happened yesterday, then explain what you plan to do tomorrow.';
   heading='Try a new situation';
 }
 return {mode,prompt,heading,text,hint,question,repair,seconds:opts.seconds||m[3],slot:Number.isInteger(opts.slot)?opts.slot:-1,level:state.level,prep:mode==='topic'?30:0,usedHint:false,turn:0,context:'',parent:'',...opts.override};
}
function stats(ai,seconds){
 const text=typeof ai?.transcript==='string'?ai.transcript:'';
 let words=(text.match(/[a-z]+(?:['’-][a-z]+)*/gi)||[]).length;
 let fillers=(text.match(/\b(um+|uh+|erm+|er+)\b/ig)||[]).length;
 return {words,fillers,pace:Number.isFinite(seconds)&&seconds>0?Math.round(words*60/seconds):0};
}
const clean=(s,n=700)=>typeof s==='string'?s.trim().slice(0,n):'';
// Imported notes contain coaching suggestions, never transcript or scoring evidence.
function normaliseHints(v){
 const r={usable:true,confidence:'low',levels:{},transcript:'',strength:clean(v.strength,600),
  focus:clean(v.focus,300),drill:clean(v.drill,600),corrections:[],phrases:[]};
 collectPractice(r,v);
 return r;
}
function normalise(v){
 if(!v||typeof v!=='object')throw Error('Missing feedback');
 const shadow=v.shadow===true||typeof v.heard_transcript==='string'||Array.isArray(v.targets)||typeof v.chunk_drill==='string';
 const grammarOnly=!shadow&&v.grammarOnly===true;
 let r={levels:{},corrections:[],phrases:[],usable:v.usable===true,confidence:['medium','high'].includes(v.confidence)?v.confidence:'low'};
 if(shadow&&r.confidence==='high')r.confidence='medium';
 if(grammarOnly){r.grammarOnly=true;if(typeof v.target_used==='boolean')r.target_used=v.target_used;}
 for(let k of ['transcript','strength','focus','follow','drill','evidence'])r[k]=clean(v[k],k==='transcript'?70000:1500);
 if(shadow){
  r.shadow=true;
  if(Array.isArray(v.word_notes))r.word_notes=v.word_notes.slice(0,48).map(n=>({
   index:clean(n?.index,3),word:clean(n?.word,90),heard:clean(n?.heard,160),
   status:['clear','retry'].includes(n?.status)?n.status:'uncertain',
   expectedIPA:clean(n?.expectedIPA,12),heardIPA:clean(n?.heardIPA,12),cue:clean(n?.cue,180),start_ms:clean(n?.start_ms,8),end_ms:clean(n?.end_ms,8)
  }));
  if(!r.transcript&&typeof v.heard_transcript==='string')r.transcript=clean(v.heard_transcript,70000);
  r.heard_transcript=r.transcript;
  r.chunk_drill=clean(v.chunk_drill||v.drill,400);
  r.drill=r.drill||r.chunk_drill;
  r.overall_score=Number.isFinite(v.overall_score)?Math.max(0,Math.min(100,Math.round(v.overall_score))):null;
  r.targets=(Array.isArray(v.targets)?v.targets:[]).slice(0,2).map(t=>({
   word:clean(t?.word,120),
   observed:clean(t?.observed,220),
   target_sound_or_stress:clean(t?.target_sound_or_stress,220),
   drill:clean(t?.drill,240)
  })).filter(t=>t.word||t.observed||t.target_sound_or_stress||t.drill);
  r.focus=r.focus||r.chunk_drill;
 }
 if(!shadow&&typeof v._partial==='string'){
  const missing=v._partial.split(/,\s*/).filter(k=>['usable','strength','focus','drill'].includes(k));
  if(missing.length){
   r._partial=missing.join(', ');
   if(missing.includes('usable')){r.confidence='low';v={...v,levels:{}}}
  }
 }
 if(r._partial&&r.usable){
  if(!r.focus)r.focus='Review the available feedback, then try the same idea again.';
  if(!r.drill)r.drill='Repeat your answer in your own words and add one specific example.';
 }
 if(!r.transcript||r.transcript.length<3)r.usable=false;
 if(!r.usable){
  r.focus=r.focus||(shadow?'Record again, closer to the microphone, saying the full sentence.':'Try again in a quiet room. Give an example in a few full sentences.');
  return r;
 }
 for(let k in skills)r.levels[k]=!shadow&&(!grammarOnly||k==='accuracy')&&v.levels&&levels.includes(v.levels[k])?v.levels[k]:null;
 if(Array.isArray(v.taskGoals))r.taskGoals=v.taskGoals.slice(0,3).map(x=>({id:clean(x?.id,4),quote:clean(x?.quote,240)})).filter(x=>/^[123]$/.test(x.id)&&x.quote);
 collectPractice(r,v);
 if(grammarOnly){
  r.phrases=[];r.examples=[];r.phraseDetails=[];r.conversation='';r.original='';
  for(const k of rewriteKeys)r[k]='';
 }
 if([rubric,'4.0'].includes(v.rubric))r.rubric=v.rubric;
 r.proof={};
 for(const k of ['accuracy','range','coherence','interaction']){
  const quote=clean(v.proof?.[k],200);
  if(quote&&quote.trim().split(/\s+/).length>=3&&r.levels[k])r.proof[k]=quote;
 }
 r.grammarUse=[];
 for(const u of Array.isArray(v.grammarUse)?v.grammarUse.slice(0,5):[]){
  const quote=clean(u?.quote,200);
  if(['past','agreement','articles','perfect','duration','hypothetical','passive','gerund'].includes(u?.key)&&quote&&quote.trim().split(/\s+/).length>=4)
   r.grammarUse.push({key:u.key,quote});
 }
 r.wordUse=[];
 if(!grammarOnly)for(const u of Array.isArray(v.wordUse)?v.wordUse.slice(0,6):[]){
  const phrase=clean(u?.phrase,90),quote=clean(u?.quote,220),why=clean(u?.why,200);
  if(!phrase||!quote||!why||!['fits','revise'].includes(u?.verdict)||r.wordUse.some(x=>tagKey(x.phrase)===tagKey(phrase)))continue;
  r.wordUse.push({phrase,quote,why,verdict:u.verdict});
 }
 const hint=v.nextPractice;
 if(!grammarOnly&&['accuracy','range','coherence','interaction'].includes(hint?.skill)&&r.levels[hint.skill]&&clean(hint.quote,160)&&clean(hint.reason,180))
  r.nextPractice={skill:hint.skill,quote:clean(hint.quote,160),reason:clean(hint.reason,180)};
 r.usage={};
 if(!grammarOnly)for(const k of ['argument','register']){
  const u=v.usage?.[k],quote=clean(u?.quote,220);
  if(quote&&levels.includes(u.level))r.usage[k]={level:u.level,quote};
 }
 if(!r.focus)r.focus='Try a fresh example and explain one reason.';
 return r;
}
const rewriteKeys=['a1','a2','b1','b2','c1','c2'];
function collectPractice(r,v){
 r.grammar=clean(v.grammar,100);
 r.conversation=clean(v.conversation,180);
 r.original=clean(v.original,600);
 if(v.rewriteWhy)r.rewriteWhy=clean(v.rewriteWhy,800);
 for(const k of rewriteKeys)r[k]=clean(v[k]||v[k.toUpperCase()]||v.rewrites?.[k]||v.rewrites?.[k.toUpperCase()],1100);
 const seen=new Set();
 for(const x of Array.isArray(v.corrections)?v.corrections:[]){
  const said=clean(x?.said),better=clean(x?.better);
  const key=JSON.stringify([tagKey(said),tagKey(better)]);
  if(!said||!better||tagKey(said)===tagKey(better)||cleanPhrase(said)===cleanPhrase(better)||seen.has(key))continue;
  seen.add(key);
  const correction={said,better,why:clean(x.why),tag:clean(x.tag,60)||'Expression'};
  const chapter=normalizeGrammarChapter(x.chapter);
  if(chapter)correction.chapter=chapter;
  if(['grammar','usage','unnatural','style','optional','alternative'].includes(x.kind))correction.kind=x.kind==='unnatural'?'usage':x.kind==='alternative'?'optional':x.kind;
  if(x.practice)correction.practice=clean(x.practice,220);
  if(x.impact==='high')correction.impact='high';
  if(typeof x.repeats==='string'&&x.repeats.trim())correction.repeats=x.repeats.split('|').slice(0,4).map(s=>clean(s,160)).filter(Boolean).join('|');
  r.corrections.push(correction);
  if(r.corrections.length===10)break;
 }
 r.examples=[];r.phraseDetails=[];
 const primary=Array.isArray(v.phrases)?v.phrases:Array.isArray(v.vocabulary)?v.vocabulary:v.words;
 const entries=[v.words,v.vocabulary,v.phrases].filter(Array.isArray).flatMap(xs=>
  xs.slice(0,16).map((entry,i)=>({entry,index:xs===primary?i:-1})));
 for(const {entry,index:i} of entries){
  const phrase=clean(typeof entry==='string'?entry:entry?.phrase||entry?.word,220);
  if(!phrase||r.phrases.some(x=>tagKey(x)===tagKey(phrase)))continue;
  const meta=typeof entry==='string'?v.phraseDetails?.[i]:entry;
  const example=clean(entry?.example||v.examples?.[i],300);
  if(!/[a-z]/i.test(phrase)||/^(none|n\/a|null|undefined|phrase|new expression)$/i.test(phrase))continue;
  const source=clean(meta?.source,160);
  const rawCat=clean(meta?.category||meta?.chapter,48);
  const category=/\s/.test(phrase)?normalizePhraseChapter(rawCat):normalizeVocabChapter(rawCat);
  r.phrases.push(phrase);
  r.examples.push(example);
  r.phraseDetails.push({local:typeof entry==='string'&&meta?.local===true,source:tagKey(source)===tagKey(phrase)?'':source,meaning:clean(meta?.meaning,160),usage:clean(meta?.usage||meta?.why,240),improved:clean(meta?.improved,360),practice:clean(meta?.practice,220),...(category?{category}:{})});
 }
 // Keep the first three of each type before filling any remaining slots.
 const word=i=>!/\s/.test(r.phrases[i]);
 const indices=r.phrases.map((_,i)=>i);
 const required=new Set([true,false].flatMap(type=>indices.filter(i=>word(i)===type).slice(0,3)));
 for(const i of indices)if(required.size<8)required.add(i);
 const kept=indices.filter(i=>required.has(i));
 for(const field of ['phrases','examples','phraseDetails'])r[field]=kept.map(i=>r[field][i]);
}
// Text reports can only quote learner turns. Preserve legacy B2/C1 examples without an original.
function groundQuotes(r,turns){
 const tidy=t=>tagKey(t).replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
 const quotes=turns.map(tidy);
 const genuine=s=>{
  const phrase=tidy(s);
  if(!phrase)return false;
  // A substring inside another word (e.g. "he" in "the") is not a quote.
  const part=(x,y)=>/[a-z0-9]$/.test(x)&&/^[a-z0-9]/.test(y);
  return quotes.some(q=>{
   for(let i=q.indexOf(phrase);i!==-1;i=q.indexOf(phrase,i+1)){
    if(!part(q.charAt(i-1),phrase)&&!part(phrase,q.charAt(i+phrase.length)))return true;
   }
   return false;
  });
 };
 if(r.taskGoals)r.taskGoals=r.taskGoals.filter(x=>genuine(x.quote));
 for(const d of r.phraseDetails||[])if(d.source&&!genuine(d.source))d.source='';
 for(const [k,q] of Object.entries(r.proof||{}))if(!genuine(q))delete r.proof[k];
 if(r.grammarUse)r.grammarUse=r.grammarUse.filter(u=>genuine(u.quote));
 if(r.wordUse)r.wordUse=r.wordUse.filter(u=>genuine(u.quote)&&genuine(u.phrase)&&
  (' '+tidy(u.quote).replace(/[^a-z0-9']+/g,' ')+' ').includes(' '+tidy(u.phrase).replace(/[^a-z0-9']+/g,' ').trim()+' '));
 if(r.nextPractice&&!genuine(r.nextPractice.quote))delete r.nextPractice;
 r.corrections=r.corrections.filter(c=>{
  if(c.repeats)c.repeats=c.repeats.split('|').filter(genuine).join('|');
  // Sentence-ending punctuation is often supplied by the review rather than the caption.
  const said=c.said.replace(/[.!?]+$/,'');
  if(genuine(c.said))return true;
  if(said===c.said||!genuine(said))return false;
  c.said=said;
  return true;
 });
 for(const k of Object.keys(r.usage||{}))if(!genuine(r.usage[k].quote))delete r.usage[k];
 if(r.original&&!genuine(r.original)){
  r.original='';
  for(const k of rewriteKeys)r[k]='';
 }
 return r;
}
function voiceNote(raw){
 if(!raw)return null;
 const list=Array.isArray(raw)?raw:[raw,...(Array.isArray(raw.more)?raw.more:[])];
 const notes=[],seen=new Set();
 for(const n of list){
  const target=clean(n?.target,90),observation=clean(n?.observation,700),practice=clean(n?.practice,400);
  const key=tagKey(target||practice||observation);
  if(!observation||seen.has(key)||notes.length&&!target)continue;
  notes.push({target,observation,practice});seen.add(key);
  if(notes.length===3)break;
 }
 return notes.length?{...notes[0],...(notes.length>1?{more:notes.slice(1)}:{})}:null;
}
function notes(r){
 return r?.note?[r.note,...(r.note.more||[])]:[];
}
function estimate(r){
 if(!r.ai||!r.ai.usable||r.ai.confidence==='low'||r.voice<30||r.usedHint||r.parent)return '';
 let nums=Object.values(r.ai.levels).map(l=>levels.indexOf(l)).filter(n=>n>=0).sort((a,b)=>a-b);
 return nums.length>=5?levels[nums[Math.floor((nums.length-1)/2)]]:'';
}
const required=3,rubric='8.0';
function comparable(a,b){
 const eligible=r=>r?.ai?.usable&&!r.flagged&&!r.edited&&!r.incomplete&&!r.usedHint&&!r.memoryUsed&&
  !r.ai.tooShortForLevel&&!r.ai.uncertainTranscript&&r.ai.confidence!=='low'&&!r.textReview20;
 return !!(eligible(a)&&eligible(b)&&a.mode===b.mode&&a.level===b.level&&a.ai.rubric===b.ai.rubric&&
  (!a.ai.promptVersion||!b.ai.promptVersion||a.ai.promptVersion===b.ai.promptVersion)&&
  (a.role||'')===(b.role||'')&&
  (a.provider||a.ai.provider)===(b.provider||b.ai.provider)&&
  (a.reportedModel||a.reportModel)===(b.reportedModel||b.reportModel)&&a.coaching===b.coaching&&a.mock?.kind===b.mock?.kind&&
  !!a.mock===!!b.mock&&!!a.check===!!b.check&&!!a.audioReview23===!!b.audioReview23&&
  !!a.ai.grammarOnly===!!b.ai.grammarOnly&&!!a.parent===!!b.parent);
}
function assess(r){
 const index=levels.indexOf(r.level),target=levels[Math.min(5,index+1)];
 const live=r.mode==='live',issues=[],ratings={};
 if(r.mock)issues.push('Mock exams are separate from level checks.');
 if(index<0||!(live?r.check&&r.coaching==='end':r.mode==='check')||r.edited||r.parent||r.usedHint||r.memoryUsed)
  issues.push('Try a fresh check without assistance or edits.');
 if(!Number.isFinite(r.time)||!tagKey(r.prompt||''))issues.push('A dated task is required.');
 if(live){
  const min=[35,45,60,80,100,120][index];
  if(!(r.seconds>=90&&r.sample?.exchanges>=3&&r.sample?.words>=min))
   issues.push('Aim for 90 seconds of conversation, 3 replies and '+min+' words of your own.');
  if(!r.audioCheck?.why)issues.push('Finish with the voice recap for audio evidence.');
 }else if(!(r.voice>=45&&r.responded&&Number.isFinite(r.responseAt)&&r.responseAt>=8&&r.seconds-r.responseAt>=8)){
  issues.push('Use Follow-up and speak for at least 45 seconds overall. Allow 8 seconds or more for each part.');
 }
 if(!r.ai?.usable||!['medium','high'].includes(r.ai.confidence))issues.push('A report with enough evidence is needed.');
 for(const k of Object.keys(skills)){
  const source=live&&['clarity','fluency'].includes(k)?r.audioCheck:r.ai?.levels;
  const needsQuote=r.ai?.rubric===rubric&&!['clarity','fluency'].includes(k);
  ratings[k]=levels.includes(source?.[k])&&(!needsQuote||r.ai?.proof?.[k])?source[k]:null;
 }
 const missing=Object.keys(skills).filter(k=>!ratings[k]);
 if(missing.length)issues.push('Missing evidence · '+missing.map(k=>skills[k]).join(', '));
 if(r.ai?.rubric===rubric&&['C1','C2'].includes(target)&&new Set(Object.values(r.ai.proof||{}).map(tagKey)).size<3)
  issues.push('Advanced checks need at least three distinct supporting examples.');
 const complete=!issues.length;
 const weak=Object.keys(skills).filter(k=>ratings[k]&&levels.indexOf(ratings[k])<levels.indexOf(target));
 if(complete&&weak.length)issues.push('Still to demonstrate at '+target+' · '+weak.map(k=>skills[k]).join(', '));
 return {target,ratings,complete,issues,passed:!issues.length};
}
// Keep recent independent evidence. A complete below-target performance
// replaces older evidence. Interrupted or assisted sessions never do.
function repeatedAnswer(r,log){
 if(r.edited||r.parent||r.usedHint||!Array.isArray(r.wordPrint)||r.wordPrint.length<25)return false;
 const words=new Set(r.wordPrint);
 return log.some(old=>{
  if(old.id===r.id||old.time>=r.time||old.level!==r.level||old.mock||old.edited||old.usedHint||
     !Array.isArray(old.wordPrint)||old.wordPrint.length<25||!assess(old).complete)return false;
  const hits=old.wordPrint.filter(n=>words.has(n)).length;
  return hits>=.85*Math.max(words.size,old.wordPrint.length);
 });
}
function assessmentWindow(state){
 const seen=new Set(),days=new Set(),rows=[];
 for(const r of state.log.filter(r=>r.level===state.level&&(r.mode==='check'||r.mode==='live'&&r.check)).sort((a,b)=>b.time-a.time)){
  const result=assess(r);
  if(!result.complete||repeatedAnswer(r,state.log))continue;
  const key=tagKey(r.prompt).replace(/[^a-z0-9]+/g,' ').trim()||tagKey(r.prompt),day=dateKey(r.time);
  if(seen.has(key)||days.has(day))continue;
  seen.add(key);days.add(day);rows.push({r,...result});
  if(rows.length===required)break;
 }
 return rows;
}
function passes(state){
 return state.level==='C2'?[]:assessmentWindow(state).filter(x=>x.passed).map(x=>x.r);
}
return {levels,aims,skills,advice,themes,bank,modes,scenes,followups,pretty,dateKey,dayNo,suggest,errors,dueCorrections,participation,schedule,lesson,stats,normalise,normaliseHints,groundQuotes,voiceNote,notes,rewriteKeys,skillTag,skillKey,GRAMMAR_CHAPTERS,grammarChapter,VOCAB_CHAPTERS,PHRASE_CHAPTERS,vocabChapter,phraseChapter,cleanPhrase,normalizePhrase,classifyCorrection,optionalWording,simpleCorrectionWhy,recurringMistakes,transcriptUncertain,classifySkillStage,estimate,passes,repeatedAnswer,assessmentWindow,comparable,assess,required,rubric};
})();
if(typeof module!=='undefined')module.exports=Course;
