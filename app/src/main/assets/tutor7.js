'use strict';
// A saved exposure is just a level, skill and set. It contains no answers.
const formIndex=n=>[1,2,3].includes(n)?n:0;
const formTitle=n=>'ABCD'[formIndex(n)];
const paperKinds={...paperTitles,speaking:'Speaking'};
function cleanSeen(keys){
 return Array.isArray(keys)?[...new Set(keys.filter(k=>typeof k==='string'&&/^[ABC][12]-(listening|reading|usage|writing|speaking)-[0123]$/.test(k)))]:[];
}
function seenBefore(kind,level,form){
 if(state.journal.seen.includes([level,kind,form].join('-')))return true;
 const matches=r=>r.level===level&&r.time>state.journal.since;
 return kind==='speaking'?state.log.some(r=>matches(r)&&r.mock&&formIndex(r.mock.form)===form):
  state.papers.some(r=>matches(r)&&paperType(r)===kind&&formIndex(r.form)===form);
}
function seePaper(kind,level,form){
 if(seenBefore(kind,level,form))return true;
 state.journal.seen.push([level,kind,form].join('-'));
 if(!persist())state.journal.seen.pop();
 return false;
}
function nextSet(kind,level){
 const fresh=[0,1,2,3].find(i=>!seenBefore(kind,level,i));
 if(fresh!==undefined)return fresh;
 const last=[0,0,0,0];
 const rows=kind==='speaking'?state.log.filter(r=>r.mock):state.papers.filter(r=>paperType(r)===kind);
 for(const r of rows)if(r.level===level&&r.time>state.journal.since){
  const i=formIndex(r.mock?.form??r.form);last[i]=Math.max(last[i],r.time);
 }
 return last.indexOf(Math.min(...last));
}
function monthRows(level,now=Date.now()){
 const recent=r=>r.level===level&&r.time>state.journal.since&&r.time<=now&&monthCode(r.time)===monthCode(now);
 const papers=state.papers.filter(recent);
 return Object.keys(paperKinds).map(kind=>{
  const talk=kind==='speaking';
  const row=talk?state.log.find(r=>recent(r)&&r.mock?.completed===4):papers.find(r=>paperType(r)===kind);
  const form=row?formIndex(row.mock?.form??row.form):nextSet(kind,level);
  const repeat=row?(row.mock||row).repeat:seenBefore(kind,level,form);
  const score=row?talk?'4 parts':kind==='writing'?wordTotal(row.text)+' words':paperMark(row)+' / 4':repeat?'Repeat':'Unseen here';
  return {kind,form,row,label:'Set '+formTitle(form)+' · '+score+(row&&repeat?' · Repeat':'')};
 });
}
function monthlyPapers(level){
 const rows=monthRows(level),done=rows.filter(r=>r.row).length;
 const content=rows.map(({kind,form,row,label})=>line(paperKinds[kind],label,row?'tick':'clock',
  row?kind==='speaking'?'history':'paperResult':'monthStart',row?kind==='speaking'?row.id:state.papers.indexOf(row):kind)).join('');
 return group(fold('monthPapers','Monthly assessment',level+' · '+done+' of 5 complete',
  '<small>Tap a skill to start the next unused set or review this month’s result. The timer setting below applies. Speaking needs Gemini Live and all four parts.</small>'+
  list(content)+'<small>Unseen means no attempt recorded in tutor memory. When all sets have been opened, the oldest is offered for practice. Completion shows participation.</small>','flag'));
}

// Stable slot numbers preserve completed tasks across changes to the lesson length.
function extendedPlan(steps,p,priority){
 const minutes=state.prefs.minutes;
 if(minutes<45)return steps;
 const durations=minutes===45?[5,5,5,15,5,5,5]:[6,7,7,20,7,6,7];
 const phrase=p.due.find(w=>w.aging)||priority.review||p.deck.find(w=>w.lapses&&w.stage<5)||p.deck.find(w=>w.stage<5);
 const advanced=C.levels.indexOf(state.level)>=4;
 const last=p.log.find(r=>r.slot===6&&r.level===state.level&&C.participation(r).done&&C.dateKey(r.time)===C.dateKey(Date.now()));
 const vocab={slot:6,mode:'vocab',title:phrase?'Use a saved expression':'Build active vocabulary',
  reason:phrase?'Use a phrase in a different situation from the one you learnt it in.':'Use a natural collocation, phrasal verb, or conversational expression in two real situations.'};
 if(phrase)vocab.override={heading:'From memory to speech',text:phrase.phrase,
  prompt:phrase.aging?contextCue(phrase):advanced?'Use this expression tactfully in a meeting. Make the same point to a friend, then paraphrase without the expression.':
  'Use this phrase about your own life. Now imagine a friend needs advice. Use it again in your reply.',hint:[]};
 if(last)Object.assign(vocab,{done:true,id:last.id,mode:last.mode,title:last.heading||vocab.title});
 const plan=[...steps,vocab].map((s,i)=>({...s,seconds:durations[i]*60}));
 // Keep the last practice tied to today's work, even without a network connection.
 if(!plan[5].done&&!plan[5].override?.focusKey){
  const tag=priority.due?.tag;
  const recap=recentCoach();
  plan[5]={slot:5,mode:'drill',seconds:durations[5]*60,title:'Reflect and retry',
   reason:'Apply feedback immediately, then change the situation.',
   override:{heading:'One more attempt',text:'',hint:[],prompt:
   (recap?.drill||p.last?.drill||(tag?'Use '+tag+' in a different context.':'Recall a difficult moment from today’s practice.'))+
   ' Say it once, listen back and try again with one improvement.'}};
 }
 return plan;
}
function correctionTask(error){
 const unit=topicUnit(error.tag,error.better);
 const recent=learningState().log.find(r=>r.repair&&C.skillTag(r.repair)===error.tag&&r.grade);
 const change=recent?.grade==='again';
 const prompt=change?'Contrast two situations. Explain how the wording changes naturally. Give a third example without looking.':error.practice||
  'Use '+error.tag+' in two fresh, natural sentences. Then explain the same idea to a friend in everyday English.';
 return {heading:change?'Try a different approach':'Independent recall',prompt,text:'',hint:[],repair:error.tag,
  ...(unit?{unit}:{})};
}
function correctionGuide(l){
 if(l.mode!=='review'||!l.repair)return '';
 const e=C.errors(learningState()).find(x=>x.tag===C.skillTag(l.repair));
 if(!e)return '';
 return box(eyebrow('Mistake notebook')+dataLine('Independent successes',e.wins+' / 3')+
  (showText?'<div class="quote">'+esc(e.better)+'</div><p>'+esc(e.why||'')+'</p><small>This is guided practice. Try a fresh take later.</small>':
   btn('peekRepair','Show correction and explanation','link','book')));
}
function skillSamples(p,now=Date.now()){
 return skillEvidence(p.log.filter(r=>r.level===state.level&&r.time<=now&&C.dayNo(now)-C.dayNo(r.time)<=90&&
  independentTake(r)&&!r.focusKey&&!r.mock?.repeat&&(r.audioCheck||['medium','high'].includes(r.ai?.confidence))));
}
function learnerCard(p){
 const samples=skillSamples(p),path=p.route||curriculum(p);
 const trend=new Map(path.trends.map(t=>[t.key,t]));
 const measured=Object.values(samples).filter(s=>s.n);
 const skills=Object.entries(samples).map(([k,e])=>{
  const t=trend.get(k),confidence=e.n>=4?'Stronger':e.n>=2?'Developing':'Limited';
  const detail=e.n?confidence+' evidence · '+e.n+(e.n===1?' day':' days')+(t&&t.before!==t.after?' · '+t.before+' → '+t.after:''):'No recent evidence';
  return '<div class="skillRow"><span><b>'+esc(focusLabels[k])+'</b><small>'+esc(detail)+'</small></span>'+pil(e.value||'—')+'</div>';
 }).join('');
 const exams=['listening','reading','usage','writing'].map(kind=>{
  const r=path.papers.get(kind);
  return dataLine(paperTitles[kind],r?'Set '+formTitle(r.form)+' · '+(kind==='writing'?wordTotal(r.text)+' words':paperMark(r)+' / 4')+(r.repeat?' · Repeat':''):'No results');
 }).join('');
 const focus=path.next?.label||p.due[0]?.phrase||p.focus;
 const errors=C.errors({log:p.log}).filter(e=>!e.mastered);
 return fold('learnerMap','My skill profile',state.level+' · '+measured.length+' of '+Object.keys(samples).length+' speaking skills sampled',
  eyebrow('Next focus')+'<h2>'+esc(focus)+'</h2><p>'+esc(path.next?.why||'Use this in a new situation during your next lesson.')+'</p>'+
  dataLine('Corrections to practise',errors.length)+dataLine('Due for use in context',p.due.filter(w=>w.aging).length)+dataLine('Phrases to relearn',p.deck.filter(w=>w.usage==='Relearning').length)+
  (path.next?btn('courseFocus7','Practise this focus','btn alt','mic'):btn('go','Open today’s lesson','btn alt','arrow','home'))+
  section('Speaking · '+state.level)+skills+'<small>Middle estimate from up to five independent rated days in the last 90 days. Evidence labels reflect sample size. An arrow compares two groups of three days. Estimates can vary by model.</small>'+
  section('Latest papers · '+state.level)+exams+paperComparison8(state.level)+'<small>These short papers show performance on specific tasks. A mark alone cannot establish a CEFR level.</small>'+
  btn('exams','Open monthly assessment','link','flag'),'chart');
}

// Prompts are local. Advanced scenarios never affect the independent assessment rubric.
const advancedRoles={
 nuance:['Precision and nuance','Qualify an overconfident claim without losing its force.',
 'Give an absolute claim about workplace automation. Ask for a more defensible version, challenge a qualifier, then test whether they can preserve its meaning in half the words.'],
 synthesis:['Evidence and synthesis','Reconcile two sources and present a balanced conclusion.',
 'Give two brief conflicting fictional research summaries on urban transport. Say they are hypothetical. Ask for a synthesis, then question an inference about causation. Request a concise recommendation with one limitation.'],
 irony:['Irony and implication','Interpret a speaker’s unstated meaning and respond tactfully.',
 'Use a realistic understated remark about a missed deadline. Ask what the speaker may mean. Explore another plausible reading. Invite a tactful reply and then a reply for a closer colleague.'],
 diplomacyPlus:['Diplomacy under pressure','Resolve an objection without conceding the central point.',
 'Play an impatient sponsor asking for a result the learner cannot guarantee. Challenge vague promises. Invite a careful acknowledgement of risks and an alternative commitment.'],
 editorial:['Academic defence','Respond to objections to a research proposal.',
 'Ask for a hypothetical research proposal. Act as a sceptical reviewer. Probe sample bias, an alternative explanation and the limits of generalisation, one turn at a time.'],
 concise:['Executive briefing','Turn a detailed argument into a short, actionable recommendation.',
 'Ask the learner to describe a difficult trade-off at work. Interrupt only after the first full explanation with a new time constraint. Request a headline, a risk and one practical recommendation. Question one ambiguous word.']
};
Object.assign(roleLab,advancedRoles);
const soundLessons=[
 ['Short and long vowels','ship, sheep','The ship carried six sheep.','Notice the relaxed vowel in ship and the higher, longer vowel in sheep.'],
 ['W and V','west, vest','I wore a warm vest in the west.','Round your lips for W. Let your lower lip touch your top teeth gently for V.'],
 ['Final consonants','walk, walked','We walked home and stopped for tea.','Listen for the final T sound in walked and stopped. Avoid adding a vowel afterwards.'],
 ['Word stress','a record, to record','Please record a short message for the record.','Emphasise the second syllable in the verb and the first in the noun.'],
 ['Linking words','pick it up','Could you pick it up on your way out?','Link the last consonant of each word to the next vowel. Keep one smooth rhythm.'],
 ['Contrastive stress','I asked for tea, not coffee.','I asked for tea, not coffee.','Change the stressed word. Emphasise I to contrast speakers, then tea to contrast drinks.'],
 ['Thought groups','Although it was late, we stayed.','Although it was late, we stayed to finish the discussion.','Pause at the end of the opening clause. Keep the rest together.'],
 ['TH and T','thin, tin','Three thin tins stood on the shelf.','Let air pass over the tip of your tongue between your teeth for TH. Make a short stop behind the teeth for T.'],
 ['R and L','right, light','Turn right at the last light.','For L touch the ridge behind the upper teeth. For R keep the tongue tip away from that ridge.'],
 ['Voiced and quiet TH','then, thin','Then we walked through the thick fog.','Feel your throat vibrate on then. Keep the air moving without vibration on thin.'],
 ['Sentence rhythm','Can you send it today?','Can you send it today or should I wait until Friday?','Tap the important words send, today, wait and Friday. Keep the smaller words light.'],
 ['Polite intonation','Would that work for you?','We could try Thursday. Would that work for you?','Compare a tentative suggestion with a firm decision. Notice how the pitch changes the impression.']
];
function practiceStudio(){
 const sounds=soundLessons.map(([label,pair],i)=>line(label,pair,'sound','soundLesson7',i)).join('');
 const advanced=Object.entries(advancedRoles).map(([id,[title,detail]])=>line(title,detail,'chat','roleLab',id)).join('');
 return fold('sounds7','Pronunciation studio','Twelve listening and recording drills',list(sounds),'sound')+
  fold('advanced7','Advanced English · C1–C2','Nuance, synthesis, irony and more','<small>Gemini Live · Choose your level before starting.</small>'+list(advanced),'target');
}
function startSoundLesson(i){
 const [heading,pair,text,prompt]=soundLessons[i];
 begin('shadow',{seconds:120,override:{heading,prompt:prompt+' Listen, repeat, then make a sentence of your own.',text:pair===text?text:pair+'. '+text,soundKey:heading,hint:[]}});
}
function compareSound(r){
 if(r.mode!=='shadow')return '';
 const lesson=soundLessons.find(s=>s[0]===r.soundKey);
 if(!lesson)return '';
 const old=learningState().log.find(t=>t.soundKey===r.soundKey&&t.time<r.time&&canPlay(t));
 return box(eyebrow('Pronunciation studio')+'<p>'+esc(lesson[3])+'</p>'+
  btn('hearSound7','Listen again','link','sound')+(old?playBtn(old,'Compare earlier take'):'')+
  '<small>Keep audio for future comparisons. Gemini Live can listen to a fresh attempt when you start a call.</small>'+
  btn('coachSound7','Try with Gemini Live','link','mic'));
}
function resumeButton(r){
 if(!r||r.flagged||r.mode!=='live'||r.check||r.role||r.time<=state.journal.since)return '';
 return btn('resume7','Continue this conversation','btn alt','chat',r.id);
}
function resumePreview(id){
 const row=learningState().log.find(x=>x.id===id);
 if(!resumeButton(row))return;
 try{
  const r=compactRows.has(row)?JSON.parse(D.session(id)):row;
  if(r.id!==id||!r.turns?.length)throw Error();
  const excerpt=r.turns.slice(-4).map(t=>(t.who==='input'?'You':'Partner')+': '+t.text.slice(-300)).join('\n');
  sheet('Continue your conversation','<p>'+esc(r.prompt)+'</p><label for="resumeNotes">Edit the context for Gemini</label>'+
   '<textarea id="resumeNotes" rows="7" maxlength="1400">'+esc(excerpt)+'</textarea>'+
   '<small>Starting the next call sends this topic and the edited excerpt to Google, even with tutor memory off. The new session keeps these notes if saved.</small>',
   btn('resumeSetup7','Review call settings','btn','arrow',id)+btn('dismiss','Cancel','link'));
 }catch(e){toast('Could not read the saved conversation.')}
}
function tutorAction(a,v){
 if(a==='monthStart'&&page==='exams'&&!exam&&Object.prototype.hasOwnProperty.call(paperKinds,v)){
  paperForm=nextSet(v,examLevel);
  if(v==='speaking')examAction('mockTalk');else startPaper(v==='listening'?undefined:v);
 }else if(a==='courseFocus7'){
  const t=curriculum(profile()).next;if(t)startCourseFocus(t.key);
 }else if(a==='peekRepair'&&page==='setup'){
  showText=true;lesson.usedHint=true;render(false);
 }else if(a==='soundLesson7'&&soundLessons[+v]){
  startSoundLesson(+v);
 }else if(a==='hearSound7'&&item?.mode==='shadow'){
  send('speak',{text:item.text});
 }else if(a==='coachSound7'&&item?.mode==='shadow'){
  const drill=soundLessons.find(s=>s[0]===item.soundKey);
  if(drill){
   const focus=/stress|rhythm|link|intonation|thought/i.test(drill[0])?3:/th|r and l|sound|vowel/i.test(drill[0])?2:1;
   clearSound();startVoice28(focus,drill[2]);liveLevel=item.level||state.level;render(false);
  }
 }else if(a==='resume7')resumePreview(v);
 else if(a==='resumeSetup7'&&$('resumeNotes')){
  const row=learningState().log.find(r=>r.id===v);
  if(!resumeButton(row))return true;
  const text=$('resumeNotes').value.trim().slice(0,1400);
  if(!text){toast('Add context or cancel to start a new topic.');return true}
  startConversation({scene:row.prompt,level:row.level});
  liveTask.text=text;liveTask.resume=true;shareCall=false;render();
 }else return false;
 return true;
}

// A local, bounded sample of hashed five-word sequences. Never sent to a model.
// Backups are reindexed from the approved learner text instead of trusting imported matches.
function indexCheck(r){
 delete r.wordPrint;
 if(!(r.mode==='check'||r.mode==='live'&&r.check&&!r.mock)||r.parent||r.usedHint||r.edited)return;
 const words=phraseText(r.mode==='live'?learnerText(r):r.ai?.transcript||'').split(' ');
 if(words.length<35||new Set(words).size<15)return;
 const values=new Set();
 for(let i=4;i<words.length;i++){
  const phrase=words.slice(i-4,i+1).join(' ');
  let n=2166136261;
  for(let k=0;k<phrase.length;k++)n=Math.imul(n^phrase.charCodeAt(k),16777619);
  values.add(n>>>0);
 }
 if(values.size>=25)r.wordPrint=[...values].sort((x,y)=>x-y).slice(0,96);
}
function checkWarning(r){
 if(!r.wordPrint||!C.repeatedAnswer(r,learningState().log))return '';
 return box('<b>Similar wording in a previous check</b><p>Try another situation in fresh words. This attempt stays in your history and is excluded from level suggestions. Similarity cannot establish memorisation.</p>');
}

function contextCue(w){
 const topics=['making a plan','explaining a delay','recommending a place','asking for a change','sharing good news','offering help','telling a short story'];
 const topic=topics[(C.dayNo(Date.now())+w.stage+w.contexts)%topics.length];
 return 'Use it while '+topic+'. '+(w.lapses?'Then explain the meaning in simpler words.':w.stage>=3?'Now adapt it for a different listener.':'Give a second example of your own.');
}
function baseline7(p,now){
 const rated=skillSamples(p,now),skills={};
 for(const [k,x] of Object.entries(rated))if(x.n)skills[k]={estimate:x.value,days:x.n};
 const recent=r=>r.level===state.level&&r.time>state.journal.since&&r.time<=now&&C.dayNo(now)-C.dayNo(r.time)<90;
 const sessions=p.log.filter(r=>recent(r)&&!isFeedback(r)),papers=state.papers.filter(recent);
 const misses=sessions.filter(r=>r.repair&&r.grade==='again');
 return {daysPractised:new Set([...sessions,...papers].map(r=>C.dayNo(r.time))).size,skills,
  repeatPapers:papers.filter(r=>r.repeat).length,correctionRetries:misses.length,
  independentCorrections:sessions.filter(r=>r.repair&&r.grade==='good'&&r.voice>=5&&independentTake(r)).length,
  phrasesDueWithoutRecentUse:p.due.filter(w=>w.aging).length};
}
