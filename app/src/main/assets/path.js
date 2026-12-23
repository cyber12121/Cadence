'use strict';
// Evidence on a live check comes from a listening recap and an independent caption report.
const checkTool={...noteTool,parameters:{...noteTool.parameters,properties:{...noteTool.parameters.properties,
 fluency:{type:'STRING',description:'CEFR A1 through C2 for spontaneous flow heard in THIS call, or empty if uncertain.'},
 clarity:{type:'STRING',description:'CEFR A1 through C2 for intelligibility and prosody from learner audio, or empty if uncertain.'},
 audioReason:{type:'STRING',description:'Brief evidence for both ratings, citing a moment actually heard. Omit when uncertain.'}
}}};
const checkClosing=' Cadence rubric 4.0. For this check only, include the optional fluency, clarity and audioReason fields in the tool if there was enough spontaneous learner audio. Assess independently from actual rhythm, phrasing and intelligibility. A1 isolated phrases, A2 short linked turns, B1 sustained familiar speech, B2 spontaneous exchanges, C1 flexible connected delivery, C2 effortless precise reformulation. Never judge accent similarity. Leave uncertain ratings empty. Do not speak levels aloud.';
function audioEvidence(raw){
 if(!C.levels.includes(raw?.fluency)||!C.levels.includes(raw?.clarity))return null;
 const why=cleanField(raw.audioReason||raw.why,320);
 return why?{fluency:raw.fluency,clarity:raw.clarity,why}:null;
}
function checkStats(row){
 let count=0,prior='';
 for(const t of row.turns||[]){
  if(t.who==='input'&&t.who!==prior)count++;
  prior=t.who;
 }
 return {exchanges:count,words:C.stats({transcript:learnerText(row)},row.seconds).words};
}
function checkIssues(r){
 const issues=C.assess(r).issues;
 if(C.repeatedAnswer(r,learningState().log))issues.unshift('Try new wording in an unfamiliar situation.');
 return issues;
}
function checkResult(r){
 if(!r.check)return '';
 const problems=checkIssues(r);
 return box(eyebrow('Independent conversation · '+r.level)+'<h2>'+(problems.length?'What to work on':'Target demonstrated')+'</h2>'+
  (r.audioCheck?dataLine('Fluency · audio',r.audioCheck.fluency)+dataLine('Clarity · audio',r.audioCheck.clarity)+'<p>'+esc(r.audioCheck.why)+'</p>':'')+
  problems.map(note=>'<p>'+esc(note)+'</p>').join('')+'<small>Practice estimates. Your last three complete checks must meet the target on different tasks and days.</small>');
}
function nextChallenge(){
 const log=learningState().log,bank=C.bank[Math.min(5,C.levels.indexOf(state.level)+1)];
 const seen=new Set(log.filter(r=>r.check||r.mode==='check').slice(0,bank.length-1).map(r=>r.prompt));
 const pool=bank.filter(x=>!seen.has(x));
 return pool[Math.floor(Math.random()*pool.length)];
}
function startCheck(){
 if(!state.setup){hold={check:true};levelPicker();return}
 startConversation({scene:nextChallenge(),check:true,seconds:240});
}
function checklist(){
 return box(eyebrow('Independent conversation')+'<p>Keep the conversation going for at least 90 seconds and give three or more replies. Aim for '+[35,45,60,80,100,120][C.levels.indexOf(liveLevel)]+' words. Respond to an unexpected change.</p><small>Coaching waits until the end. Use Finish &amp; review for audio estimates, then request a text report. Editing captions makes this a practice attempt.</small>');
}
const focusLabels={...Course.skills,argument:'Argumentation',register:'Tone and formality'};
function skillEvidence(log){
 const byKey={};
 for(const k of Object.keys(focusLabels)){
  const dates=new Set(),samples=[];
  for(const r of log){
   if(isFeedback(r)||r.parent||r.usedHint||r.edited)continue;
   const audio=r.mode==='live'&&(k==='clarity'||k==='fluency');
   const value=audio?r.audioCheck?.[k]:r.ai?.usable&&r.ai.confidence!=='low'?(r.ai.usage?.[k]?.level||r.ai.levels?.[k]):null;
   if(!C.levels.includes(value)||dates.has(C.dateKey(r.time)))continue;
   dates.add(C.dateKey(r.time));
   samples.push({value,time:r.time,source:audio?'Live audio':r.mode==='live'?'Captions':'Recording'});
   if(samples.length===5)break;
  }
  const sorted=samples.map(s=>C.levels.indexOf(s.value)).sort((a,b)=>a-b);
  const last=samples[0];
  byKey[k]={...last,n:samples.length,value:C.levels[sorted[Math.floor((sorted.length-1)/2)]]};
 }
 return byKey;
}
function priorities(p){
 const evidence=skillSamples(p),goal=C.levels.indexOf(state.level);
 const rated=Object.keys(evidence).filter(k=>evidence[k].value);
 const now=C.dayNo(Date.now());
 const score=k=>C.levels.indexOf(evidence[k].value)-goal+(evidence[k].n<2 ? 0.5 : 0)+(now-C.dayNo(evidence[k].time)>45?1:0);
 // Only let a recent grounded recommendation break a tie between weak skills.
 const report=p.log.find(r=>r.level===state.level&&!isFeedback(r)&&!r.edited&&!r.parent&&!r.usedHint&&r.ai?.usable&&['medium','high'].includes(r.ai.confidence)&&now-C.dayNo(r.time)<=14);
 const hint=report?.ai.nextPractice;
 rated.sort((x,y)=>score(x)-score(y)||(Number(y===hint?.skill)-Number(x===hint?.skill)));
 const mastered=new Set(p.mastered||[]);
 const sourceErrors=p.errors||C.errors({log:typeof filteredLog==='function'?filteredLog(p.log):p.log});
 const errors=sourceErrors.filter(e=>!mastered.has(e.tag)&&(!e.mastered||e.due<=now));
 const count=key=>p.recurring.find(([k])=>k===key)?.[1].count||0;
 const weight=e=>Math.min(count(e.tag),4)*2+Math.min(Math.max(now-e.due,0),7)-e.wins;
 const due=errors.filter(e=>e.due<=now).sort((x,y)=>weight(y)-weight(x))[0];
 return {evidence,due,hint:!due&&hint&&rated[0]===hint.skill?hint:null,main:due?'accuracy':rated[0]||'interaction',review:p.due[0],errors};
}
function conciseMemory(p,report){
 const clean=(s,n)=>typeof cleanSummaryText==='function'?cleanSummaryText(s,n):(typeof s==='string'?s.replace(/\s+/g,' ').trim().slice(0,n):'');
 const level=page==='live'?liveLevel:state.level;
 const goal=clean(state.journal.aim,110);
 const best=priorities(p);
 const mastered=Array.isArray(p.mastered)?p.mastered:[];
 const dismissed=Array.isArray(p.dismissedTags)?p.dismissedTags:[];
 const avoid=[...new Set([...mastered,...dismissed])].slice(0,4).map(t=>clean(t,26)).filter(Boolean);
 const focusItems=[];
 const addFocus=s=>{
  const text=clean(s,90);
  if(!text||focusItems.length>=2)return;
  const low=text.toLowerCase();
  if(focusItems.some(x=>x.toLowerCase()===low||x.toLowerCase().includes(low)))return;
  focusItems.push(text);
 };
 addFocus(p.focus);
 const activeTag=best.due?.tag||p.recurring?.find(([k])=>!mastered.includes(k)&&best.errors.some(e=>e.tag===k))?.[0]||p.dueBrain?.[0]?.tag||'';
 if(activeTag)addFocus(activeTag);
 if(focusItems.length<2&&best.hint?.skill)addFocus(focusLabels[best.hint.skill]||best.hint.skill);
 const duePhrase=!report&&best.review?.phrase?clean(best.review.phrase,60):'';
 const voice=!report&&p.sound?.observation?clean(p.sound.observation,95):'';
 const lines=[
  'level: '+level,
  goal&&'goal: '+goal,
  focusItems.length&&'activeFocus: '+focusItems.join('; '),
  duePhrase&&'duePhrase: '+duePhrase,
  avoid.length&&'avoidRepeating: '+avoid.join(', '),
  voice&&'Prior voice: '+voice
 ].filter(Boolean);
 let out=lines.join('\n');
 if(out.length>560){
  out=lines.filter(l=>!l.startsWith('avoidRepeating:')).join('\n');
  if(out.length>560)out=out.slice(0,557)+'...';
 }
 return out;
}

// In every pair the first option is the key. Rotate the displayed order.
const listeningBank=[
 [
 ["The cat is in the kitchen. Its food is on the floor by the door.", "Where is the cat?", "In the kitchen", "Outside", "Where is its food?", "On the floor", "On the table"],
 ["My name is Leena. I live near a school, but I work at a hotel. I start at nine.", "Where does Leena work?", "At a hotel", "At a school", "When does she start?", "At nine", "At eight"],
 ['The blue bus goes to the park. I take the green bus to school at eight.','Which bus goes to school?','Green','Blue','When do I leave?','At eight','At ten'],
 ['It is Sunday. The bookshop is closed. Let us go to the café and read there.','What day is it?','Sunday','Saturday','Where will we read?','At the café','At the bookshop']
 ],
 [
 ["Aman usually plays tennis on Friday, but this week his friend is busy. They will go swimming on Saturday morning instead.", "What is different this week?", "They will swim", "They will play tennis", "When will they meet?", "Saturday morning", "Friday afternoon"],
 ["I left my phone on the bus yesterday. A passenger gave it to the driver. I collected it at the station this morning.", "Who found the phone?", "A passenger", "The driver", "When did I get it back?", "This morning", "Yesterday"],
 ['Sam asked me to bring some fruit. There were no apples at the market so I bought pears. We ate them after lunch.','What did I buy?','Pears','Apples','When did we eat them?','After lunch','Before lunch'],
 ['I wanted to walk home but it started raining. My brother picked me up outside the bank. We stopped for milk on the way.','Why did I change my plan?','It rained','I was tired','Who drove?','My brother','A friend']
 ],
 [
 ["The restaurant was full. We could have waited half an hour for a table, but the concert started at seven, so we picked up sandwiches and ate them on the way.", "Why did they change plans?", "They had little time", "The food was expensive", "What did they do?", "Ate on the way", "Waited for a table"],
 ["When we moved, I wanted a flat near my office. Then my team began working from home. I chose a quieter place with an extra room, even though the journey is longer.", "What changed at work?", "The team went remote", "The office moved", "What mattered more in the end?", "Room to work", "A short journey"],
 ['I had booked the morning train, but the workshop moved to the afternoon. I kept the ticket because a friend who lives nearby had offered to show me around.','What time changed?','The workshop time','The departure time','Why keep the ticket?','A friend offered a tour','It was non-refundable'],
 ['We nearly cancelled the picnic because of the forecast. A neighbour let us use the hall instead. In the end it stayed sunny all afternoon.','What made them reconsider?','The weather forecast','A small room','What actually happened?','The weather stayed fine','There was a storm']
 ],
 [
 ["Our local theatre offered cheap seats for students. Most went to regular visitors, so the next offer will go through colleges to reach people who have never been to a show.", "Who used the first offer?", "Existing visitors", "Mostly new visitors", "What is changing?", "How tickets reach people", "The location of the theatre"],
 ["The flat had been advertised as furnished. When we arrived, the only furniture was a desk. The landlord offered a rent reduction, but we needed beds that evening.", "What had the tenants expected?", "Furniture to live with", "An empty flat", "Why was the offer inadequate?", "They needed an immediate solution", "The desk was broken"],
 ['The library extended its hours to attract office workers. Attendance rose, but most of the new visitors were students preparing for exams. The council will wait until September before extending the trial.','Who benefited most so far?','Students','Office workers','What is still uncertain?','Demand after exams','Whether attendance rose'],
 ['The new cycle lane was meant to reduce traffic. Fewer people now drive into town, although several shops say customers struggle to collect bulky items. The council is considering a loading bay.','What changed?','Car trips fell','Shop numbers fell','What could the bay solve?','Collection difficulties','Cyclists getting lost']
 ],
 [
 ["The team agreed to shorten meetings, and the minutes show that it succeeded. What the figures leave out is that decisions now take several days of messages to resolve.", "What improved on paper?", "Meeting length", "Decision time", "What is the implied cost?", "More coordination elsewhere", "Less access to email"],
 ["The festival sold out despite a rail strike. Organisers praised the new programme, but most tickets had been purchased before either the strike or the programme was announced.", "Which conclusion is questionable?", "The programme drove sales", "Tickets sold out", "Why?", "The timing of purchases", "The size of the audience"],
 ['The chair welcomed the proposal as a starting point. The minutes, however, described it as approved. Rather than challenge the chair publicly, Maya circulated a revised draft with a list of outstanding questions.','What did the minutes overstate?','The degree of agreement','The cost of the proposal','What was Maya trying to do?','Reopen discussion tactfully','Withdraw her support entirely'],
 ['A fall in complaints seemed to vindicate the new service. Yet the survey reached only customers who had completed registration. Those unable to create an account had no way to report the very fault being investigated.','Which group was missed?','People blocked at registration','People who complained twice','What is the implication?','The result may be biased','The change definitely failed']
 ],
 [
 ["The review described the restaurant as an ideal place to discuss confidential matters. Given the acoustics, it added, even the people at your own table would struggle to follow you.", "What is the real criticism?", "Excessive noise", "Intrusive service", "How does the opening work?", "It sets up an ironic reversal", "It makes a literal recommendation"],
 ["Both negotiators claimed the clause was clear. One meant that its wording left no room for doubt. The other meant that it left precisely enough room for both sides to sign.", "What did the second negotiator value?", "Useful ambiguity", "A fixed interpretation", "What do their statements share?", "A positive description", "The same reading of the clause"],
 ['When asked if the merger was inevitable, the director replied that she could imagine less convenient outcomes. Investors took this as an endorsement. Staff, more familiar with her fondness for understatement, noticed that she had said nothing about desirability.','What did the director concede?','Other outcomes might be less convenient','The merger was unavoidable','Why did staff hesitate?','Her wording left her preference open','She had rejected the proposal'],
 ['The editor hailed the memoir as admirably consistent, adding that even its surprises had the courtesy to announce themselves several chapters in advance. The publisher quoted only the opening compliment.','What does the complete remark imply?','The plot is predictable','The narrative is incoherent','How did the quotation change the effect?','It removed the irony','It made the criticism stronger']
 ]
];
function listeningLesson(level,slot=-1,seconds=240){
 const n=C.levels.indexOf(level),pool=listeningBank[n];
 const history=learningState().log.filter(r=>r.listening&&r.level===level&&!r.parent);
 const recent=new Set(history.slice(0,Math.max(0,pool.length-1)).map(r=>r.listening.index));
 let index=history.length?(history[0].listening.index+1)%pool.length:0;
 for(let step=0;step<pool.length;step++){
  const cand=(index+step)%pool.length;
  if(!recent.has(cand)){index=cand;break;}
 }
 const [text]=pool[index];
 return {mode:'retell',title:'Listen for meaning',seconds,slot,override:{text,heading:'Active listening',
  prompt:'Listen first. Retell the main point and explain one detail. Then answer two questions.',listening:{index},hint:[]}};
}
function listenReview(r){
 if(!r.listening)return '';
 const q=listeningBank[C.levels.indexOf(r.level)][r.listening.index];
 if(!q)return '';
 const choices=r.listening.answers||[];
 const body=[1,4].map((k,i)=>{
  const answered=typeof choices[i]==='boolean';
  const order=(parseInt(r.id[i],16)%2)?[true,false]:[false,true];
  return '<p>'+esc(q[k])+'</p>'+(answered?'<b>'+(choices[i]?'Correct · ':'Answer · ')+esc(q[k+1])+'</b>':
   '<div class="choices">'+order.map(right=>btn('listenAnswer',esc(q[k+(right?1:2)]),'choice','',i+'-'+Number(right))).join('')+'</div>');
 }).join('');
 return box(eyebrow('Listening check')+body+
  btn('shadowRetell','Shadow this story','soft','sound')+
  '<small>Echo the passage aloud for an offline ZIPA pronunciation check.</small>'+
  (choices.every(x=>typeof x==='boolean')&&choices.length===2?
  dataLine('Answer key',choices.filter(Boolean).length+' / 2')+'<details><summary>Read the passage</summary><p>'+esc(q[0])+'</p></details>':'')+
  (r.focusKey==='listening'?reviewStatus(r)+(r.usedHint||r.parent||!r.listened||r.voice<10?'<small>For scheduled review, listen and speak for ten seconds on a fresh attempt without revealing the text.</small>':''):
   r.usedHint||r.parent||!r.listened||r.voice<5?'<small>For an independent result, listen and speak for five seconds on a first attempt without revealing the text.</small>':''));
}
function listenAnswer(v){
 if(!item?.listening||!/^[01]-[01]$/.test(v))return;
 const answers=[...(item.listening.answers||[null,null])];
 const i=Number(v[0]);
 if(answers[i]!=null)return;
 answers[i]=v[2]==='1';
 setGrade('listening',{index:item.listening.index,answers},answers[i]);
}
const challenges=[
 ['Think in English','drill','Describe what is around you as it happens.','Notice an object nearby. Describe it and what you could use it for without translating.'],
 ['Storytelling','drill','Build a story with a turning point.','Tell the story of a decision that went wrong. Describe the turning point and how someone else saw it.'],
 ['Active listening','retell','Listen, retell and check two details.',''],
 ['Devil’s advocate','conversation','Respond to a sceptical partner.','I support flexible work hours. Play a sceptical colleague, test my reasons and allow me to change your mind.'],
 ['Explain it simply','drill','Make a complex idea easy to follow.','Explain how a map app chooses a route to a child. Then explain what could go wrong to a driver.'],
 ['Negotiation','conversation','Find a compromise together.','We both need the same meeting room at noon. You have a deadline. Discuss alternatives and agree on a fair solution.'],
 ['Paraphrasing','upgrade','Keep the meaning and change the wording.','Retell the point to a friend, then to a client. Keep the degree of certainty intact.'],
 ['Professional English','conversation','Manage a difficult work exchange.','You are a client concerned about a delay. Ask me for an explanation, question my proposed deadline and negotiate a next step.'],
 ['Social English','conversation','Read the room and respond tactfully.','You are a friend who has invited me on an expensive trip. I need to decline without hurting your feelings. React naturally to my reasons.'],
 ['Shadowing','shadow','Listen and echo the rhythm.','']
];
const lowPrompts=['Say what you see around you. Name three things.','Tell me what you did this morning in order.','','I want tea. You prefer something else. Help us choose.','Explain how to make a sandwich.','We both want the same seat. Help us decide.','Say the same thing using different words.','You are my new colleague. Ask me about my first day.','You invite me to lunch. Help us choose a time.',''];
function openChallenges(){
 sheet('More ways to practise',list(challenges.map(([name,mode,about],i)=>line(name,mode==='conversation'?about.replace(/\.$/,'')+' · Live or solo':about,C.modes[mode][2],'challenge',i)).join('')),btn('dismiss','Done','btn alt'));
}
function challenge(i){
 const def=challenges[i];if(!def)return;
 if(!state.setup){hold={challenge:i};levelPicker();return}
 const [heading,mode,,task]=def,n=C.levels.indexOf(state.level);
 hide();
 if(i===2){const step=listeningLesson(state.level);return begin(step.mode,step)}
 if(i===9)return begin('shadow');
 const prompt=n<2?lowPrompts[i]:task;
 if(mode==='conversation')return startConversation({scene:prompt,seconds:240});
 const text=i===6?['It may rain.','I might arrive late.','We could finish early if the delivery arrives.','The results look promising, though the sample was small.','The plan is viable provided that our suppliers can absorb the delay.','Their apparent agreement may reflect fatigue as much as conviction.'][n]:'';
 const complexity=['',' Add a reason.',' Add one concrete example.',' Consider a different point of view.',' Shift your tone for a more sceptical listener.',' Resolve a possible misunderstanding without losing the nuance.'][n];
 begin(mode,{override:{heading,text,prompt:prompt+complexity,seconds:n<2?90:180}});
}

// Match known phrases locally before a transcript is compacted. Keep no new transcript copies.
function phraseText(s){
 const str=typeof s==='string'?s:'';
 return str.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();
}
function observedPhrases(r){
 if(isFeedback(r)||r.parent||r.usedHint||r.edited)return [];
 const text=r.mode==='live'?learnerText(r):r.ai?.transcript||'';
 if(!text)return [];
 const speech=' '+phraseText(text)+' ';
 const partnerWords=' '+phraseText(r.mode==='live'?r.turns.filter(t=>t.who==='output').map(t=>t.text).join(' '):'')+' ';
 const words=new Set(),log=learningState().log;
 const given=' '+phraseText(r.text||'')+' ';
 function match(phrase){
  const normalized=phraseText(phrase),token=' '+normalized+' ';
  if(!normalized||!speech.includes(token)||partnerWords.includes(token))return;
  // A visible target can count as guided application, never as independent use.
  if(r.mode!=='vocab'&&given.includes(token))return;
  words.add(normalized);
 }
 for(const prior of log){
  if(prior.time>=r.time||!prior.ai?.usable)continue;
  for(const phrase of prior.ai.phrases){
   match(phrase);
   if(words.size>=32)return [...words];
  }
 }
 for(const w of state.journal.learning31?.words||[]){
  if(w.added&&w.added<r.time)match(w.term);
  if(words.size>=32)return [...words];
 }
 if(state.journal.days20?.length){
  const older=new Set(log.filter(p=>p.time<r.time).map(p=>p.id));
  for(const d of currentDays20()){
   if(!d.ids.every(([id])=>older.has(id)))continue;
   for(const part of d.parts)for(const w of part.phrases){
    match(w.phrase);
    if(words.size>=32)return [...words];
   }
  }
 }
 return [...words];
}
function usageByPhrase(log){
 const usage=new Map(),promptNorm=new Map(),rawPrompt=new Map();
 const normP=s=>{if(!promptNorm.has(s))promptNorm.set(s,normalPhrase(s));return promptNorm.get(s);};
 const rawP=s=>{if(!rawPrompt.has(s))rawPrompt.set(s,' '+phraseText(s)+' ');return rawPrompt.get(s);};
 for(const r of log){
  if(r.edited||r.usedHint||r.parent||isFeedback(r)||!r.spoken?.length)continue;
  const pKey=r.prompt||'';
  for(const phrase of r.spoken){
   const key=normalPhrase(phrase);
   if(!usage.has(key))usage.set(key,{days:new Set(),contexts:new Set(),seen:0});
   const count=usage.get(key);
   const rawKey=phraseText(phrase);
   const verdict=r.ai?.wordUse?.find(x=>normalPhrase(x.phrase)===key||phraseText(x.phrase)===rawKey)?.verdict;
   if(verdict&&!count.verdict){count.verdict=verdict;count.verdictDay=C.dayNo(r.time)}
   if(verdict==='revise')continue;
   count.seen++;
   const prompted=rawP(pKey).includes(' '+rawKey+' ');
   const speaking=!r.incomplete&&(r.mode==='live'?r.seconds>0:r.voice>0);
   if(speaking&&(prompted||r.mode==='vocab'))count.guided=true;
   if(!['live','topic','debate','conversation','switch','check','placement','monthly'].includes(r.mode)||r.memoryUsed||prompted)continue;
   const d=C.dayNo(r.time);
   count.first=Math.min(count.first??d,d);count.last=Math.max(count.last??d,d);
   count.days.add(C.dateKey(r.time));count.contexts.add(normP(pKey));
   if(speaking){
    count.unaidedRanges??=new Map();
    const context=normP(pKey);
    if(context){
     const range=count.unaidedRanges.get(context)||{first:d,last:d};
     range.first=Math.min(range.first,d);range.last=Math.max(range.last,d);
     count.unaidedRanges.set(context,range);
    }
    count.unaidedLast=Math.max(count.unaidedLast??d,d);
   }
  }
 }
 const rawGet=usage.get.bind(usage);
 usage.get=k=>rawGet(k)||rawGet(normalPhrase(k));
 return usage;
}
function wordStage(w,use){
 if(use?.verdict==='revise'&&(use.verdictDay??0)>w.day||w.lapses&&w.stage===0)return 'Relearning';
 if(use?.days.size>=3&&use.contexts.size>=3&&use.last-use.first>=30&&w.stage>=5)return 'Mastered';
 if(use?.days.size>=2&&use.contexts.size>=2&&use.last-use.first>=21)return 'Retained';
 return use?.days.size>=2&&use.contexts.size>=2?'Active':use?.seen?'Applied':w.stage>0?'Recalled':'Recognised';
}
function vocabStage(w){
 if(!w)return 'Discovered';
 const u=typeof w.usage==='string'?w.usage:'';
 if(u==='Mastered')return 'Mastered';
 if(u==='Active'||u==='Retained')return 'Active';
 if(u==='Applied')return 'Practised';
 if(u==='Recalled'||u==='Relearning')return 'Learning';
 if(u==='Recognised')return 'Discovered';
 if(w.contexts>=3&&w.stage>=5)return 'Mastered';
 if(w.contexts>=2)return 'Active';
 if(w.seen>0)return 'Practised';
 if(w.stage>0||w.lapses>0)return 'Learning';
 return 'Discovered';
}
function pickFreshPrompt(options,seed,recent){
 if(!options.length)return '';
 const start=Math.abs(seed)%options.length;
 if(!recent||!recent.size)return options[start];
 for(let i=0;i<options.length;i++){
  const cand=options[(start+i)%options.length];
  if(!recent.has(phraseText(cand)))return cand;
 }
 return options[start];
}
function focusTask(tag,seed,recent=null){
 const variants=/past/.test(tag)?
  ['Tell a friend what went wrong on a journey and how you fixed it.','Describe a meal that surprised you. What happened afterwards?','Explain how you learnt a skill and what was difficult at first.']:
  /article/.test(tag)?
  ['Describe something you found. Explain why the owner might need it.','Introduce a new neighbour and describe where they live.','Recommend a café and explain where to find it.']:
  ['Explain a decision you recently made and the other options.','Describe a change you want in your neighbourhood and why.','Tell a friend about an unexpected challenge and ask for advice.'];
 return pickFreshPrompt(variants,seed,recent);
}
function personalPlan(plan,p){
 const priority=priorities(p);
 const due=priority.due;
 if(due&&!plan[1].done)plan[1]={mode:'review',title:due.tag,detail:due.better,seconds:180,error:due};
 if(state.prefs.minutes===15&&!plan[2].done&&!p.due.length&&priority.main&&priority.evidence[priority.main]?.value){
  const skill=priority.main;
  if(skill==='coherence'||skill==='clarity'&&p.sound==null)plan[2]=listeningLesson(state.level,2);
  else if(skill==='range')plan[2]={mode:'vocab',seconds:240,title:'Vary your wording'};
 }
 const level=C.levels.indexOf(state.level);
 const today=C.dayNo(Date.now());
 const recent=new Set();
 for(const r of p.log.slice(0,10)){
  if(isFeedback(r))continue;
  const key=phraseText(r.prompt||'');
  if(key)recent.add(key);
 }
 // Use only a skill identifier here. Never put a private quote or AI prose into a call.
 if(!plan[3].done&&priority.hint){
  const tasks={
   accuracy:['Compare yesterday’s routine with today’s. Ask your partner what changed.','Explain a change of plan. Say what happened and what you will do next.'],
   range:['Explain an everyday object without naming it. Help your partner guess.','Describe two places to visit. Use different words to explain their appeal.'],
   coherence:['Describe a problem, its cause and a solution. Ask for another idea.','Tell a short story in order. Explain why the ending surprised you.'],
   interaction:['Plan an outing together. Ask two follow-up questions before deciding.','Find a time to meet. Clarify one detail and confirm the agreement.']
  };
  plan[3].scene=pickFreshPrompt(tasks[priority.main],today,recent);
  plan[3].title=focusLabels[priority.main];
 }
 if(!plan[3].done&&['argument','register'].includes(priority.main)){
  const advanced=priority.main==='argument'?[
   'I want to replace a local park with parking. Make your case, hear my objection and offer a compromise.',
   'I think every class should have a final exam. Test my assumptions, then suggest a different way to assess progress.',
   'Our team can afford either training or new equipment. Defend your choice and respond to a counterargument.'
  ]:[
   'Tell a teammate why a project is late. Then give the same update to an impatient client without shifting blame.',
   'Tell a friend that their plan is too costly. Then explain the same concern tactfully to the person funding it.',
   'Decline a last-minute invitation from a close friend. Then decline a similar invitation from a senior colleague.'
  ];
  plan[3].scene=pickFreshPrompt(advanced,today,recent);
  plan[3].title=focusLabels[priority.main];
 }
 if(!plan[3].done&&!plan[3].scene){
  const base=C.bank[level];
  const pool=state.goal==='Everyday'||level>=4?base:C.scenes[state.goal];
  plan[3].scene=pickFreshPrompt(pool,today,recent);
 }
 if(state.prefs.minutes===15)return adaptPlan(plan,p,priority);
 const theme=due||priority.errors[0],focus=theme?.tag||focusLabels[priority.main];
 const extra=[
  listeningLesson(state.level,4,240),
  {mode:theme?'review':'drill',title:'Try without hints',seconds:180,override:{heading:'Fresh situation',text:'',hint:[],repair:theme?.tag||'',
   prompt:level<2?pickFreshPrompt(C.bank[level],today,recent):focusTask(focus,today,recent)}}
 ];
 for(let i=0;i<2;i++){
  const row=p.log.find(r=>r.slot===4+i&&r.level===state.level&&C.participation(r).done&&C.dateKey(r.time)===C.dateKey(Date.now()));
  if(row)extra[i]={...extra[i],done:true,id:row.id,mode:row.mode,title:row.heading||extra[i].title};
 }
 const deep=[...plan,...extra].map((s,i)=>({...s,slot:i,seconds:[240,300,240,600,240,180][i]}));
 if(!deep[2].done){
  const unit=(theme&&topicUnit(theme.tag,theme.better))||grammarPick({level:state.level,time:Date.now()}).id||[2,5,7,38,92,113][C.levels.indexOf(state.level)]||5;
  const word=priority.review?.phrase||p.last?.phrases?.[0];
  deep[2]={slot:2,mode:'drill',title:'Murphy · Unit '+unit,seconds:240,override:{unit,heading:'Grammar in conversation',
   prompt:'Try the exercises. Close the book and use the pattern in two sentences of your own.'+(word?' Include “'+word+'” in one.':''),text:'',hint:[]}};
 }
 return extendedPlan(adaptPlan(deep,p,priority),p,priority);
}
function checkHistory(rows){
 if(!rows.length)return '';
 const varying=Object.keys(C.skills).filter(k=>{
  const values=rows.map(x=>C.levels.indexOf(x.ratings[k]));
  return Math.max(...values)-Math.min(...values)>=2;
 });
 const note=varying.length?'<p>Results vary by two or more levels in '+esc(varying.map(k=>C.skills[k]).join(', '))+'. Try a fresh task to confirm.</p>':'';
 return note+'<details><summary>Evidence for this level</summary>'+rows.map(({r,passed,issues,ratings})=>{
  const models=[r.voiceModel,r.reportModel].filter(Boolean).join(' · ')||'Model unavailable';
  return dataLine(fmt(r.time),passed?'Target met':'Below target')+'<p>'+esc(r.prompt)+'</p><small>'+
   esc(Object.keys(C.skills).map(k=>C.skills[k]+' '+ratings[k]).join(' · '))+'</small><p>'+
   esc(issues.join(' '))+'</p><small>'+esc(models+' · '+r.ai.confidence+' confidence · '+(r.ai.rubric?'Rubric '+r.ai.rubric:'Earlier report'))+'</small>';
 }).join('')+'</details>';
}
function levelPath(p){
 const {evidence,main,due,review,hint}=priorities(p);
 const target=state.level==='C2'?'C2':next();
 const focus=due?.tag||focusLabels[main];
 const skills=Object.entries(evidence).map(([k,e])=>'<div class="skillRow"><span><b>'+esc(focusLabels[k])+'</b><small>'+
  (e.n?e.source+' · '+fmt(e.time)+' · '+(e.n===1?'Tentative':e.n+' days'):'No independent estimate')+'</small></span>'+pil(e.value||'—')+'</div>').join('');
 const attempts=p.log.filter(r=>r.listened&&r.voice>=5&&r.listening?.answers?.length===2&&r.listening.answers.every(v=>typeof v==='boolean')&&!r.parent&&!r.usedHint&&r.level===state.level).slice(0,5);
 const right=attempts.reduce((n,r)=>n+r.listening.answers.filter(Boolean).length,0);
 const checks=p.log.filter(r=>r.check&&!r.mock&&r.level===state.level);
 const last=checks[0],now=Date.now();
 const weekly=checks.find(r=>C.dayNo(now)-C.dayNo(r.time)<7);
 const latest=last?checkIssues(last):[];
 const rows=C.assessmentWindow(learningState()),count=rows.filter(x=>x.passed).length;
 const monthly=monthlySamples().find(r=>monthCode(r.time)===monthCode(now));
 const lesson=practiceTargets[C.levels.indexOf(target)];
 return fold('skillProfile','Speaking and listening',state.level+' · Focus on '+focus,
  '<p>'+esc(lesson)+'</p>'+dataLine('Main focus',focus)+dataLine('Review',review?.phrase||p.sound?.target||'New situation')+
  (hint?'<p>Coach suggestion · '+esc(hint.reason)+'</p><small>From your words “'+esc(hint.quote)+'”</small>':'')+
  skills+dataLine('Listening · '+state.level,attempts.length?right+' / '+(attempts.length*2)+' details':'Try a passage')+
  '<small>Speaking estimates use the middle of up to five recent rated days per skill. The date and source refer to the latest sample. Argumentation and tone need a relevant task and a quoted example. Listening shows independent answers from up to five attempts.</small>'+
  btn('challenge','Check my listening','link','ear',2)+section('This week')+
  dataLine('Conversation check',weekly?fmt(weekly.time):'Ready to try')+
  (state.level==='C2'?'<p>Keep refining precision and register.</p>':dataLine('Checks towards '+target,count+' / '+C.required))+checkHistory(rows)+
  (latest.length?'<p>'+esc(latest[0])+'</p>':last?'<p>Target demonstrated on '+fmt(last.time)+'.</p>':'<p>Try an unfamiliar situation with Gemini Live. The audio recap and text report cover different skills.</p>')+
  btn('checkLive',weekly?'Try another situation':'Start live check','btn alt','mic')+
  section('This month')+dataLine('Recorded benchmark',monthly?fmt(monthly.time):'Ready to try')+
  btn('mode','Monthly assessment','link','chart','monthly')+
  '<small>Combine an independent conversation, a listening check and your monthly recording to review progress. AI estimates guide practice and cannot certify a level.</small>','chart');
}
function usagePanel(){
 const month=monthCode(Date.now()),calls=state.usage?.month===month?state.usage:{};
 const rows=[['live','Google Live'],['preview','Live previews'],['google','Gemini reports'],['opencode','OpenCode reports'],['probe','Connection tests']];
 return fold('requestStats','AI usage','This month · on this phone',rows.map(([k,title])=>dataLine(title,calls[k]||0)).join('')+
 '<small>Counts attempts started here, including report fallbacks. One request can use several provider calls. Check provider dashboards for actual quotas and charges. Restoring a backup clears these counters.</small>'+controls8(),'chart');
}
function trackUse(k){
 if(!['live','preview','google','opencode','nvidia','probe'].includes(k))return;
 const month=monthCode(Date.now());
 const previous=state.usage;
 state.usage={...(previous?.month===month?previous:{}),month};
 state.usage[k]=(state.usage[k]||0)+1;
 const day=C.dayNo(Date.now());
 if(state.usage.day!==day)Object.assign(state.usage,{day,voiceToday:0,textToday:0});
 if(k==='live')state.usage.voiceToday=(state.usage.voiceToday||0)+1;
 if(['google','opencode','nvidia'].includes(k))state.usage.textToday=(state.usage.textToday||0)+1;
 if(!persist())state.usage=previous;
}

function lessonLength(){
 return '<div class="choices">'+[15,30,45,60].map(n=>btn('minutes',n+' min','choice '+(state.prefs.minutes===n?'selected':''),'',n)).join('')+'</div><small>'+(state.prefs.minutes>=45?'Seven steps including vocabulary transfer and a final retry.':state.prefs.minutes===30?'Six steps including listening and a fresh challenge.':'Four steps from warm-up to conversation.')+'</small>';
}
