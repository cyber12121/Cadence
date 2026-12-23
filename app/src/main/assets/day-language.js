'use strict';

const DayLanguage = (() => {
 const DAY = 86400000;
 const levels = ['A1','A2','B1','B2','C1','C2'];
 const kinds = ['Vocabulary','Connector','Phrase','Collocation','Phrasal verb','Grammar'];
 // Alternating weekly sets (4 weeks x 6 levels x 6 kinds = 144 stable objectives).
 // Keep existing weeks 0-1 IDs (72 legacy targets) stable when extending the catalog.
 const sets = [
  [
   ['nearby|close to here|There is a park nearby.','and|add another idea|I like tea and coffee.','How much|ask about a price|How much is this bag?','take a bus|travel by bus|I take a bus to school.','get up|leave your bed|I get up at seven.','there is|say that one thing exists|There is a chair by the door.'],
   ['busy|having a lot to do|Our shop is busy today.','but|add a different idea|It is cold but sunny.','Can I have|ask for something|Can I have a glass of water?','make tea|prepare tea|I make tea for my sister.','sit down|take a seat|Please sit down by the window.','I can|say what you are able to do|I can read the sign.'],
   ['quiet|making little noise|Our street is quiet at night.','or|give another choice|Do you want tea or water?','Where is|ask for a place|Where is the bus stop?','have breakfast|eat your morning meal|I have breakfast at eight.','turn on|start a light or machine|Please turn on the lamp.','this is|point to one nearby thing|This is my desk.'],
   ['early|before the usual time|I arrived early for class.','so|show a simple result|It rained, so we stayed inside.','Excuse me|get polite attention|Excuse me, is this seat free?','go shopping|buy things at a store|We go shopping on Saturday.','wake up|stop sleeping|I wake up at six thirty.','I have|say what belongs to you|I have two notebooks.']
  ],[
   ['available|free to use or meet|Is a table available at six?','because|give a reason|I walked because the bus was late.','What about|suggest an option|What about lunch in the park?','catch a train|arrive in time to travel by train|We need to catch a train at noon.','try on|put on clothes to check the fit|Can I try on the blue coat?','used to|describe a past habit|I used to cycle to school.'],
   ['crowded|full of people|The market was crowded on Sunday.','after that|name the next event|We ate lunch. After that we went home.','Could you help me|ask politely for help|Could you help me find my seat?','have a rest|stop and relax|We can have a rest by the lake.','come back|return|Please come back on Friday.','going to|describe a plan|We are going to visit my uncle.'],
   ['convenient|easy and useful to reach|The new station is very convenient.','while|show two actions at once|I listened to music while I cooked.','Would you like|offer something politely|Would you like a cup of coffee?','book a ticket|reserve a seat ahead of time|We should book a ticket tonight.','pick up|collect someone or something|I will pick up the keys later.','have to|express a necessary rule|I have to finish this form today.'],
   ['local|from the area nearby|We bought fruit at the local market.','however|show a gentle contrast|The room is small. However, it is bright.','I am looking for|say what you need to find|I am looking for the pharmacy.','save money|keep money instead of spending|Cooking at home helps me save money.','look after|take care of someone or something|Can you look after my plants?','might|talk about a small possibility|It might rain this afternoon.']
  ],[
   ['reliable|easy to trust|The early train is reliable.','even though|introduce an unexpected contrast|I joined the walk even though it was raining.','as far as I know|give information with some uncertainty|As far as I know the library opens at nine.','make progress|move closer to a goal|Short sessions help me make progress.','work out|find a solution|Can we work out a fair price?','If I were|imagine a different situation|If I were closer I could walk there.'],
   ['priority|something that needs attention first|Finding a quiet room is my priority.','for instance|introduce an example|Some tasks, for instance booking seats, take only a minute.','I would rather|say which option you prefer|I would rather meet before lunch.','reach an agreement|settle on a shared decision|We hope to reach an agreement today.','put off|delay a planned action|We had to put off the picnic.','have been|connect past experience or activity to now|I have been waiting since noon.'],
   ['flexible|able to change easily|Our team keeps a flexible schedule.','as a result|show a clear consequence|Traffic slowed down, and as a result we arrived late.','to be honest|introduce a candid view|To be honest, I prefer the shorter route.','take responsibility|accept ownership of a task|She offered to take responsibility for the budget.','figure out|understand or solve something|We need to figure out why the call dropped.','should have|reflect on a missed past action|I should have checked the timetable earlier.'],
   ['practical|useful in real life|That is a practical way to organize notes.','in addition|add another supporting point|The flat is bright; in addition, it is close to transit.','it makes sense|say an idea is logical|It makes sense to test the plan first.','set a goal|choose a clear target|It helps to set a goal for each week.','follow up|check progress after an earlier step|I will follow up with the supplier tomorrow.','even if|describe a result that holds either way|We will start on time even if one guest is late.']
  ],[
   ['feasible|possible with the resources available|A trial on one route seems feasible.','whereas|contrast two facts|Buses stop nearby whereas trains stop across town.','from my perspective|introduce your view|From my perspective the delay helped us prepare.','raise concerns|express worries for discussion|Residents may raise concerns about noise.','rule out|remove a possibility|We cannot rule out a delay.','might have|suggest a possible past explanation|A missed call might have caused the confusion.'],
   ['constraint|a limit on what is possible|Storage space is our biggest constraint.','nevertheless|introduce a contrasting point|Rent is high. Nevertheless the location suits us.','on balance|give a judgment after weighing points|On balance I favour a shorter trial.','meet a deadline|finish by an agreed time|We need another editor to meet a deadline.','weigh up|consider alternatives carefully|We should weigh up both proposals.','would have|describe an imagined past outcome|With more notice we would have booked a larger room.'],
   ['trade-off|a compromise between competing benefits|There is a clear trade-off between speed and thoroughness.','provided that|state a necessary condition|We can launch early provided that testing finishes.','the main drawback|highlight the primary disadvantage|The main drawback is the higher maintenance cost.','address an issue|deal directly with a problem|We need to address an issue before scaling up.','phase in|introduce a change gradually|They plan to phase in the new policy over six months.','not only did|emphasise two linked points with inversion|Not only did the trial cut costs, it also raised quality.'],
   ['viable|capable of working successfully|A hybrid model looks more viable long term.','consequently|introduce a formal result|Demand doubled; consequently, wait times grew.','broadly speaking|generalise with appropriate caution|Broadly speaking, smaller groups reach decisions faster.','narrow down|reduce options to the strongest few|Let us narrow down the shortlist to three candidates.','push back|resist or question a proposal|Several managers pushed back on the tight timeline.','were we to|frame a formal hypothetical condition|Were we to delay the rollout, we could fix the onboarding gap.']
  ],[
   ['disparity|a meaningful difference between groups or results|The survey revealed a disparity in travel times.','insofar as|limit a claim to a stated extent|The pilot succeeded insofar as it reduced waiting times.','that depends on whether|identify a condition behind a judgment|That depends on whether smaller teams can participate.','strike a balance|reconcile competing needs|We must strike a balance between openness and privacy.','account for|explain a result or difference|Seasonal demand may account for the rise.','had we known|introduce a past condition using inversion|Had we known about the closure we would have changed routes.'],
   ['provisional|subject to further checking or change|Our estimate is provisional until the second survey.','conversely|introduce a relationship in the opposite direction|Long waits deter visitors. Conversely faster service attracts repeat visits.','a case in point|introduce a particular supporting example|The Saturday queue is a case in point.','challenge an assumption|question a belief taken for granted|The interviews challenge an assumption about remote work.','bear out|support a claim with evidence|Later surveys bear out that conclusion.','were it not for|imagine removing a present condition|Were it not for volunteers the evening service would close.'],
   ['nuanced|showing careful attention to subtle differences|The report offers a nuanced assessment of the merger.','notwithstanding|despite a stated obstacle|Notwithstanding early scepticism, adoption climbed steadily.','to put it another way|reframe an idea more clearly|To put it another way, speed without accuracy wastes effort.','mitigate a risk|reduce the severity of a possible harm|Early rehearsals help mitigate a risk of confusion.','iron out|resolve remaining minor difficulties|We still need to iron out two contract clauses.','seldom have|emphasise rarity with negative inversion|Seldom have we seen such consistent improvement.'],
   ['precedent|an earlier example that guides later choices|That exception could set an awkward precedent.','by contrast|highlight a sharp difference|Private clinics expanded; by contrast, rural hours shrank.','all things considered|weigh every factor before concluding|All things considered, a phased rollout is safer.','reconcile differences|bring conflicting positions into alignment|The mediator helped both sides reconcile differences.','fall short of|fail to reach an expected standard|The revised draft still falls short of our criteria.','no sooner had|show one event immediately followed another|No sooner had we agreed than the budget changed.']
  ],[
   ['contingent|dependent on another condition|Our endorsement is contingent on an independent review.','be that as it may|acknowledge a point before maintaining another|Be that as it may the sample excludes night workers.','by the same token|apply the same reasoning elsewhere|By the same token we should count unpaid preparation.','lend credence to|make a claim more believable|The archived schedules lend credence to her account.','tease apart|distinguish closely related influences|We need more observations to tease apart the two effects.','little did we know|emphasise what was unknown at the time|Little did we know that the trial would change the entire timetable.'],
   ['equivocal|allowing more than one interpretation|The response to the revised offer was equivocal.','albeit|introduce a qualification concisely|The pilot continued, albeit with fewer volunteers.','for the sake of argument|temporarily accept a premise for discussion|For the sake of argument assume every seat is filled.','draw a distinction|identify a meaningful difference|We should draw a distinction between delay and refusal.','hinge on|depend decisively on something|Both proposals hinge on access to the station.','only then did|emphasise a delayed realization or action|Only then did the difference in sampling become clear.'],
   ['tenuous|weak or poorly supported|The causal link between the two trends remains tenuous.','in much the same way|draw a close structural parallel|In much the same way, vague incentives distort reporting.','it stands to reason|mark a logical inference|It stands to reason that retention drops without review.','temper expectations|make hopes more realistic|Leaders tried to temper expectations ahead of the audit.','gloss over|treat a serious difficulty too lightly|The summary glosses over the staffing bottleneck.','scarcely had|emphasise how quickly a second event occurred|Scarcely had the briefing ended when objections surfaced.'],
   ['salient|most noticeable or decisive|The most salient finding is the persistence of old habits.','that said|introduce a measured qualification|The model performs well; that said, edge cases persist.','to a large extent|qualify the scope of a claim|Success depends to a large extent on daily follow-through.','bolster a case|strengthen an argument with evidence|Longitudinal data would bolster a case for reform.','zero in on|focus sharply on the core point|Let us zero in on the friction that causes dropouts.','so compelling was|invert for rhetorical emphasis|So compelling was the evidence that the committee reversed course.']
  ]
 ];
 const catalog = new Map();
 sets.forEach((weeks,l) => weeks.forEach((items,w) => items.forEach((entry,k) => {
  const [term,meaning,example] = entry.split('|');
  const id = levels[l]+'-'+w+'-'+k;
  catalog.set(id,{id,level:levels[l],week:w,kind:kinds[k],term,meaning,example});
 })));
 // Append only. Each row links a word, expression and pattern to one spoken example.
 const themes = `B1|reliable|easy to trust|count on|trust someone to help|can always|describe a dependable ability|I can always count on my reliable neighbour to feed the cat.
B1|delay|a wait longer than planned|on the way|during a journey|might be|say something is possible|There might be a delay on the way home.
B1|spare|extra or available|give me a hand|help me|could you|ask politely|Could you give me a hand with the spare chairs?
B1|crowded|full of people|get around|travel from place to place|used to be|describe a past situation that changed|It used to be easy to get around before the streets got crowded.
B1|affordable|within your budget|look for|try to find|have been trying|describe an effort that is still continuing|We have been trying to save money while we look for a more affordable flat.
B1|urgent|needing attention now|right away|immediately|need to|express necessity|We need to deal with this urgent request right away.
B1|gradually|little by little|get used to|become comfortable with|am getting|describe a change in progress|I am getting stronger as I gradually get used to the exercises.
B1|quietly|with little noise|wake up|stop sleeping|so that|explain a purpose|I closed the door quietly so that the baby would not wake up.
B1|available|free to use|book ahead|reserve early|unless we|give a condition that prevents a result|No rooms will be available unless we book ahead.
B1|local|from the area|show you around|guide you through a place|when you arrive|use the present for a future time clause|When you arrive, a local guide will show you around.
B1|confident|sure of your ability|speak up|express your opinion openly|enough to|describe having the amount needed|I finally felt confident enough to speak up.
B1|unexpected|surprising or unplanned|on my own|without help|had to|describe a past necessity|I had to handle an unexpected problem on my own.
B1|familiar|known from experience|take a look|examine briefly|looks like|describe a resemblance|Take a look at this familiar face. It looks like our old teacher.
B1|flexible|able to change|work from home|do your job at home|am allowed to|describe permission|My hours are flexible and I am allowed to work from home.
B1|exhausted|extremely tired|call it a day|stop working for now|as soon as|link two events in quick succession|As soon as I finish this page, I will call it a day because I am exhausted.
B1|worthwhile|worth the time or effort|give it a try|try something once|even if|allow for a possible difficulty|Even if it takes time, it is worthwhile to give it a try.
B1|nearby|close to here|meet up|come together socially|shall we|make a suggestion|Shall we meet up at the nearby café?
B1|reasonable|fair and sensible|split the bill|share the cost|would it be|ask for an opinion politely|Would it be reasonable to split the bill equally?
B2|reluctant|unwilling or hesitant|take the lead|accept responsibility for directing others|would rather|state a preference with a base verb|I am reluctant to take the lead because I would rather support the team.
B2|feasible|possible in practice|go ahead|proceed with a plan|provided that|set a firm condition|We can go ahead provided that the timetable is feasible.
B2|setback|a problem that slows progress|get back on track|resume progress|despite the|introduce a contrast before a noun|Despite the setback, we managed to get back on track.
B2|priority|something that matters most|set aside|reserve for a purpose|ought to|give advice|If sleep is a priority, we ought to set aside time to unwind.
B2|overlooked|failed to notice|double-check|check again|may have|suggest a possible past event|We may have overlooked a fee, so let us double-check the invoice.
B2|compromise|an agreement involving concessions|meet halfway|each accept part of a demand|if we were to|imagine a possible course of action|If we were to meet halfway, a compromise might be possible.
B2|accurate|correct and precise|keep track of|monitor over time|the more often|link frequency to a changing result|The more often we keep track of costs, the more accurate our estimates become.
B2|hesitant|unsure about acting|bring it up|mention a sensitive topic|wish I had|express regret about a past choice|I was hesitant to bring it up, but I wish I had spoken sooner.
B2|beneficial|helpful or useful|in the long run|over a long period|is likely to|predict a probable outcome|The change is likely to be beneficial in the long run.
B2|disappointing|worse than expected|fall short of|fail to reach a standard|turned out to be|describe a result discovered later|Sales turned out to be disappointing and may fall short of our target.
B2|practical|useful in real situations|put into practice|apply an idea|what we need|emphasise a need with a what clause|What we need is a practical idea we can put into practice.
B2|temporary|lasting a short time|make do with|manage with limited resources|until we find|use the present for a future endpoint|We will make do with a temporary desk until we find a larger one.
B2|uncertain|not yet known|rule out|exclude as a possibility|cannot be|form a negative passive with a modal|The cause is uncertain, so a leak cannot be ruled out. We need to rule out other faults too.
B2|modest|small in scale|build on|develop from an earlier success|now that|explain a changed situation|Now that we have a modest profit, we can build on it.
B2|consistent|steady over time|stick to|continue following a plan|as long as|state a continuing condition|Our results should be consistent as long as we stick to the routine.
B2|alternative|another possible choice|weigh up|compare carefully|before deciding|use an ing form after a time preposition|We should weigh up the alternative before deciding.
B2|misleading|giving the wrong impression|at first glance|on a quick look|appears to be|describe an impression cautiously|At first glance the chart appears to be clear, but the scale is misleading.
C1|tentative|open to revision|pencil in|schedule provisionally|should circumstances change|use inversion for a formal condition|We can pencil in a tentative date and revise it should circumstances change.
C1|constraint|a limit on what is possible|work around|find a way past a difficulty|were it not for|imagine removing a present obstacle|Were it not for the budget constraint, we could work around the delay.
C1|plausible|seemingly credible|hold up|remain convincing under scrutiny|however plausible|concede a quality before challenging it|However plausible the claim sounds, it may not hold up in court.
C1|ambiguous|open to several interpretations|clear up|resolve confusion|could have been|describe a past possibility in the passive|The ambiguous wording could have been changed to clear up the confusion.
C1|incentive|a reason to act|follow through|complete a commitment|had we known|invert a past unreal condition|Had we known about the incentive, we would have been more willing to follow through.
C1|discrepancy|a difference between records|account for|explain the reason for|has yet to|describe something still outstanding|The supplier has yet to account for the discrepancy.
C1|viable|capable of succeeding|in light of|considering new evidence|remains to be seen|leave an outcome open|In light of the new costs, it remains to be seen whether the proposal is viable.
C1|arbitrary|without a clear reason|draw the line|set a boundary|where to|introduce an indirect question with an infinitive|Choosing where to draw the line can seem arbitrary.
C1|unintended|not deliberately planned|give rise to|cause something to happen|risks creating|follow risk with an ing form|The policy risks creating delays that could give rise to unintended costs.
C1|marginal|very small in effect|offset the cost|balance out an expense|unlikely to|express low probability|A marginal improvement is unlikely to offset the cost.
C1|credible|believable and trustworthy|back up|support with evidence|would have to|express a hypothetical requirement|To sound credible, we would have to back up our claims with data.
C1|premature|too early to be justified|jump to conclusions|decide before seeing enough evidence|it would be|give a cautious judgement|It would be premature to jump to conclusions after one trial.
C1|underlying|hidden but fundamental|get to the root of|find the real cause|only when|place a limiting condition first and invert the main clause|Only when we listen can we get to the root of the underlying tension.
C1|contentious|likely to cause disagreement|set the tone|influence the mood from the start|much as|acknowledge a point before disagreeing|Much as I welcome debate, a contentious opening could set the tone for the whole meeting.
C1|inevitable|certain to happen|brace for|prepare for something difficult|whether or not|cover both possible outcomes|Whether or not a delay is inevitable, we should brace for disruption.
C1|negligible|too small to matter|make a difference|have a noticeable effect|so small that|connect degree with a consequence|The saving was negligible, so small that it did not make a difference.
C1|provisional|awaiting final confirmation|subject to change|likely to be revised|pending approval|use pending before a noun for an unresolved condition|Pending approval, the provisional schedule remains subject to change.`.split('\n').map((line,index)=>{
  const [level,word,definition,phrase,meaning,pattern,usage,example]=line.split('|');
  return [[0,word,definition],[2,phrase,meaning],[5,pattern,usage]].map(([k,term,meaning])=>{
   const week=index+4,id=level+'-'+week+'-'+k;
   const item={id,level,week,kind:kinds[k],term,meaning,example};
   catalog.set(id,item);
   return item;
  });
 });
 const stages = ['introduced','understood','recalled','assisted','independent','new context','retained'];
 const intervals = [1,3,7,14,30,60,60];
 const norm = value => typeof value==='string' ? value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim() : '';
 const contains = (sentence,term) => Boolean(term) && (' '+sentence+' ').includes(' '+term+' ');
 const stamp = value => Number.isSafeInteger(value) && value>0 && value<=8640000000000000;
 function clean(raw) {
  const out = {};
  for(const id of catalog.keys()){
   const item = raw?.[id];
   if(!item || !stages.includes(item.stage) || !stamp(item.at) || !stamp(item.dueAt))continue;
   out[id] = {stage:item.stage,at:item.at,dueAt:item.dueAt,context:typeof item.context==='string'?item.context.slice(0,100):''};
  }
  return out;
 }
 function pack(p={},cfg={},now=Date.now(),ids) {
  const journal = typeof state==='undefined' ? p.journal : state.journal;
  const memory = clean(journal?.language);
  const decorate = item => ({...item,stage:memory[item.id]?.stage||'new',due:!!memory[item.id] && memory[item.id].dueAt<=now});
  if(Array.isArray(ids))return [...new Set(ids)].filter(id=>catalog.has(id)).slice(0,6).map(id=>decorate(catalog.get(id)));
  const atLevel = Math.max(0,levels.indexOf(cfg.level||p.level||'B1'));
  const target = levels.indexOf(cfg.target);
  const stretch = target>atLevel ? Math.min(atLevel+1,target) : atLevel;
  const today = new Date(now);
  const localDay = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/DAY;
  const mondayWeek = Math.floor((localDay+3)/7);
  const weekday = ((localDay+3)%7+7)%7;
  const week = ((mondayWeek%4)+4)%4;
  const count = Math.max(2, (cfg.minutes<=15?3:cfg.minutes<=30?4:6) - Number(cfg.difficulty==='hard'));
  const order = cfg.focus==='vocabulary'?[0,3,4,1,2,5]:cfg.focus==='exam'?[1,5,0,3,2,4]:[2,1,0,5,3,4];
  const rotate=weekday%order.length;
  const dailyOrder=order.slice(rotate).concat(order.slice(0,rotate));
  const prior=Math.max(0,atLevel-1);
  const companion=cfg.difficulty==='hard'?prior:stretch;
  const due = Object.keys(memory).filter(id=>memory[id].dueAt<=now).sort((a,b)=>memory[a].dueAt-memory[b].dueAt);
  const candidates=[];
  for(const alternative of [false,true]){
   for(let offset=0;offset<4;offset++){
    const bank=(week+offset)%4;
    dailyOrder.forEach((kind,index)=>{
     const mixed=(weekday+index)%3===(cfg.difficulty==='easy'?1:0)||cfg.difficulty==='easy'&&index%2===0;
     const level=(alternative?!mixed:mixed)?companion:atLevel;
     const variant=(weekday+kind)%3===0?(bank+1)%4:bank;
     candidates.push(levels[level]+'-'+variant+'-'+kind);
    });
   }
  }
  // New material takes priority over a repetition that is still scheduled.
  const fresh=candidates.filter(id=>!memory[id]);
  const waiting=[...new Set(candidates.filter(id=>memory[id]))].sort((a,b)=>memory[a].at-memory[b].at);
  const selected=[...new Set([...due,...fresh,...waiting])].slice(0,count);
  return selected.map(id=>decorate(catalog.get(id)));
 }
 // One stable daily round. Prefer unseen terms, including across duplicate catalogue IDs.
 function focused(cfg,raw,ids,fixes,now=Date.now(),rawLedger){
  const memory=clean(raw),ledger=cleanLedger(rawLedger,memory);
  const level=Math.max(0,levels.indexOf(cfg.level));
  const slot=x=>x.kind==='Vocabulary'?0:x.kind==='Connector'||(['Phrase','Collocation','Phrasal verb'].includes(x.kind)&&/\s/.test(x.term))?1:-1;
  const distance=x=>Math.abs(levels.indexOf(x.level)-level);
  const known=new Map(),entries=[...catalog.values()].filter(x=>slot(x)>=0);
  for(const x of entries){
   const seen=ledger.objectives[x.id]||memory[x.id];
   if(seen&&distance(x)<=1)known.set(norm(x.term),x.id);
  }
  const date=new Date(now),day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY);
  const rank=x=>memory[x.id]?.dueAt||ledger.objectives[x.id]?.dueAt||0;
  const pool=entries.filter(x=>distance(x)<=1&&(!known.has(norm(x.term))||known.get(norm(x.term))===x.id));
  const start=(day*3%pool.length+pool.length)%pool.length;
  const candidates=pool.slice(start).concat(pool.slice(0,start)).sort((a,b)=>
   Number(!!rank(a))-Number(!!rank(b))||rank(a)-rank(b)||distance(a)-distance(b));
  const queues=[[],[]],used=new Set();
  for(const id of ids){
   const x=catalog.get(id);
   if(x&&slot(x)>=0&&queues[slot(x)].length<3&&!used.has(norm(x.term))){
    queues[slot(x)].push(x);used.add(norm(x.term));
   }
  }
  for(const x of candidates){
   const q=queues[slot(x)];
   if(q.length<3&&!used.has(norm(x.term))){q.push(x);used.add(norm(x.term))}
  }
  const pack=queues[0].flatMap((word,i)=>[word,queues[1][i]]).filter(Boolean).map(x=>({...x,
   stage:memory[x.id]?.stage||ledger.objectives[x.id]?.stage||'new',due:!!rank(x)&&rank(x)<=now}));
  return {theme:'Words and expressions',pack,fixes:[],recall:false};
 }
 function record(raw,id,event,now=Date.now(),context='',replay=false) {
  const out=replay?raw:clean(raw), old=out[id];
  if(!catalog.has(id)||!stamp(now)||(!stages.slice(0,5).includes(event)&&event!=='again')||(old&&old.at>now))return out;
  let stage = event==='again'?'introduced':event;
  // Store a local comparison key, never a copy of a private prompt.
  const key=replay?context:contextKey(context);
  if(old && event!=='again'){
   const prior=stages.indexOf(old.stage), next=stages.indexOf(stage);
   if(event==='independent' && prior>=4 && now>=old.dueAt){
    if(!key||!old.context||key===old.context){
     // A repeat in the same setting cannot demonstrate transfer.
     out[id]={...old,at:now,context:key||old.context,dueAt:now+3*DAY};
     return out;
    }
    stage=prior>=5?'retained':'new context';
   }else if(event==='recalled'&&prior>next&&now>=old.dueAt){
    out[id]={...old,at:now,dueAt:now+3*DAY};
    return out;
   }else if(next<prior || (next===prior && now<old.dueAt))return out;
  }
  const independent=event==='independent';
  out[id]={stage,at:now,dueAt:now+intervals[stages.indexOf(stage)]*DAY,context:independent?(key||old?.context||''):''};
  return out;
 }
 function observe(raw,row,items) {
  let out=clean(raw);
  if(!row||row.flagged||row.edited||row.incomplete||!stamp(row.time)||!Array.isArray(items))return out;
  const live=row.mode==='live'||row.live===true||Array.isArray(row.turns)&&row.turns.length>0;
  const lines=live?(Array.isArray(row.turns)?row.turns:[]).filter(t=>t?.who==='input').map(t=>t.text):[row.caption||row.ai?.transcript];
  const spoken=lines.map(norm).filter(Boolean);
  const coachTurns=live&&Array.isArray(row.turns)?row.turns.filter(t=>t?.who!=='input').map(t=>norm(t?.text)):[];
  const reviews=Array.isArray(row.ai?.wordUse)?row.ai.wordUse:[];
  const context=row.esl23?.title||row.topic||row.prompt||'';
  for(const item of items){
   const entry=catalog.get(item?.id);
   if(!entry)continue;
   const term=norm(entry.term);
   const line=spoken.find(s=>contains(s,term)&&s.split(' ').length>=term.split(' ').length+2);
   if(!line)continue;
   const matches=reviews.filter(r=>{
    const quote=norm(r?.quote);
    return norm(r?.phrase)===term && quote!==term && contains(quote,term) && spoken.some(s=>contains(s,quote));
   });
   const checked=matches.find(r=>r.verdict==='revise')||matches.find(r=>r.verdict==='fits');
   if(checked?.verdict==='revise')out=record(out,entry.id,'again',row.time);
   else {
    const guided=row.usedHint||row.parent||row.memoryUsed||row.retryOf||row.dayStep?.key==='retry'||
     ['shadow','retry','dictation','vocab'].includes(row.mode)||contains(norm(row.prompt),term)||
     contains(norm(row.text),term)||coachTurns.some(s=>contains(s,term))||contains(line,norm(entry.example));
    const independent=checked?.verdict==='fits' && row.ai?.usable!==false && row.ai?.confidence!=='low' && !guided;
    out=record(out,entry.id,independent?'independent':'assisted',row.time,context);
   }
  }
  return out;
 }

 const contextKey=context=>context?String(Array.from(norm(context)).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)):'';
 // Phase 12.5: Permanent Learning Ledger (persists across daily resets & backups)
 const countInt=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isInteger(v)&&v>=0?Math.min(max,v):0;
 const dateStr=v=>{
  if(typeof v!=='string')return '';
  const m=v.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  return m?m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0'):'';
 };
 // Keep full lesson objects in memory and restore omitted defaults in cleanLedger.
 function compactLesson(){
  const row={...this};
  if(!row.assistedUses)delete row.assistedUses;
  if(!row.independentUses)delete row.independentUses;
  if(!row.stepsSkipped.length)delete row.stepsSkipped;
  if(!row.mistakeTags.length)delete row.mistakeTags;
  if(row.totalSteps===4)delete row.totalSteps;
  if(row.minutes===30)delete row.minutes;
  if(!row.completed)delete row.completed;
  if(!row.updatedAt)delete row.updatedAt;
  if(row.singleFocus&&row.theme==='Words and expressions')delete row.theme;
  return row;
 }
 function lessonRecord(row){
  return Object.defineProperty(row,'toJSON',{value:compactLesson});
 }
 function cleanLedger(raw,legacyLanguage){
  const objectives={}, lessons=[], mistakes={};
  const srcObj=raw?.objectives&&typeof raw.objectives==='object'?raw.objectives:{};
  for(const id of catalog.keys()){
   const o=srcObj[id];
   if(!o||!stages.includes(o.stage)||!stamp(o.firstAt)||!stamp(o.lastAt)||!stamp(o.dueAt))continue;
   const hist=Array.isArray(o.history)?o.history.filter(h=>h&&stamp(h.at)&&typeof h.event==='string'&&stages.includes(h.stage))
    .map(h=>({at:h.at,event:h.event.slice(0,20),stage:h.stage})):[];
   objectives[id]={
    id,firstAt:o.firstAt,lastAt:Math.max(o.firstAt,o.lastAt),dueAt:o.dueAt,stage:o.stage,
    exposures:Math.max(1,countInt(o.exposures)),
    assistedCount:countInt(o.assistedCount),
    independentCount:countInt(o.independentCount),
    recallSuccess:countInt(o.recallSuccess),
    lapses:countInt(o.lapses),
    forgotten:Boolean(o.forgotten),
    history:hist
   };
  }
  // Seed missing ledger entries from legacy state.journal.language for seamless backup compatibility.
  const leg=clean(legacyLanguage);
  for(const [id,item] of Object.entries(leg)){
   if(objectives[id])continue;
   const ind=stages.indexOf(item.stage)>=4?1:0;
   const asst=item.stage==='assisted'?1:0;
   const rec=item.stage==='recalled'?1:0;
   objectives[id]={
    id,firstAt:item.at,lastAt:item.at,dueAt:item.dueAt,stage:item.stage,
    exposures:1,assistedCount:asst,independentCount:ind,recallSuccess:rec,lapses:0,forgotten:false,
    history:[{at:item.at,event:item.stage,stage:item.stage}]
   };
  }
  const seenDates=new Set();
  if(Array.isArray(raw?.lessons)){
   for(const l of raw.lessons){
    const d=dateStr(l?.date);
    if(!d||seenDates.has(d))continue;
    seenDates.add(d);
    const objIds=Array.isArray(l.objectiveIds)?[...new Set(l.objectiveIds.filter(id=>catalog.has(id)))].slice(0,8):[];
    const done=Array.isArray(l.stepsDone)?[...new Set(l.stepsDone.filter(s=>typeof s==='string'&&s.length<24))].slice(0,8):[];
    const skipped=Array.isArray(l.stepsSkipped)?[...new Set(l.stepsSkipped.filter(s=>typeof s==='string'&&s.length<24))].slice(0,8):[];
    const mTags=Array.isArray(l.mistakeTags)?[...new Set(l.mistakeTags.map(t=>typeof t==='string'?t.trim().slice(0,48):'').filter(Boolean))].slice(0,8):[];
    lessons.push(lessonRecord({
     date:d,
     theme:typeof l.theme==='string'?l.theme.trim().slice(0,80):l.singleFocus?'Words and expressions':'',
     level:levels.includes(l.level)?l.level:'B1',
     minutes:countInt(l.minutes,180)||30,
     singleFocus:Boolean(l.singleFocus),
     objectiveIds:objIds,
     stepsDone:done,
     stepsSkipped:skipped,
     totalSteps:Math.max(1,countInt(l.totalSteps,10)||4),
     completed:Boolean(l.completed),
     assistedUses:countInt(l.assistedUses,200),
     independentUses:countInt(l.independentUses,200),
     mistakeTags:mTags,
     updatedAt:stamp(l.updatedAt)?l.updatedAt:0
    }));
   }
  }
  lessons.sort((a,b)=>b.date.localeCompare(a.date));
  const boundedLessons=lessons;
  const srcMistakes=raw?.mistakes&&typeof raw.mistakes==='object'?raw.mistakes:{};
  for(const [k,m] of Object.entries(srcMistakes)){
   const tag=typeof m?.tag==='string'?m.tag.trim().slice(0,48):String(k||'').trim().slice(0,48);
   const key=norm(tag);
   if(!key||!stamp(m?.firstAt)||!stamp(m?.lastAt))continue;
   mistakes[key]={
    tag,firstAt:m.firstAt,lastAt:Math.max(m.firstAt,m.lastAt),
    count:Math.max(1,countInt(m.count)),
    sessions:Math.max(1,countInt(m.sessions)),
    resolvedAt:stamp(m.resolvedAt)?m.resolvedAt:0
   };
   if(Object.keys(mistakes).length>=120)break;
  }
  return {version:1,objectives,lessons:boundedLessons,mistakes};
 }

 function recordLedger(rawLedger,id,event,now=Date.now(),context='',langAfter=null,replay=false){
  const ledger=replay?rawLedger:cleanLedger(rawLedger);
  if(!catalog.has(id)||!stamp(now))return ledger;
  const prev=ledger.objectives[id];
  const stage=langAfter?.[id]?.stage||(event==='again'?'introduced':stages.includes(event)?event:prev?.stage||'introduced');
  const dueAt=langAfter?.[id]?.dueAt||(now+intervals[Math.max(0,stages.indexOf(stage))]*DAY);
  const isLapse=event==='again';
  const isAssisted=event==='assisted';
  const isIndependent=event==='independent';
  const isRecall=event==='recalled';
  const entry=prev?(replay?prev:{...prev,history:[...prev.history]}):{
   id,firstAt:now,lastAt:now,dueAt,stage,
   exposures:0,assistedCount:0,independentCount:0,recallSuccess:0,lapses:0,forgotten:false,history:[]
  };
  entry.firstAt=Math.min(entry.firstAt,now);
  entry.lastAt=Math.max(entry.lastAt,now);
  entry.dueAt=dueAt;
  entry.stage=stage;
  entry.exposures=Math.min(Number.MAX_SAFE_INTEGER,entry.exposures+1);
  if(isAssisted)entry.assistedCount=Math.min(Number.MAX_SAFE_INTEGER,entry.assistedCount+1);
  if(isIndependent)entry.independentCount=Math.min(Number.MAX_SAFE_INTEGER,entry.independentCount+1);
  if(isRecall)entry.recallSuccess=Math.min(Number.MAX_SAFE_INTEGER,entry.recallSuccess+1);
  if(isLapse){entry.lapses=Math.min(Number.MAX_SAFE_INTEGER,entry.lapses+1);entry.forgotten=true;}
  else if(isRecall||isIndependent||event==='understood'){entry.forgotten=false;}
  entry.history.push({at:now,event:String(event).slice(0,20),stage});

  ledger.objectives[id]=entry;
  return ledger;
 }

 function recordMistakeLedger(rawLedger,tag,now=Date.now(),newSession=true,replay=false){
  const ledger=replay?rawLedger:cleanLedger(rawLedger);
  const cleanTag=typeof tag==='string'?tag.trim().slice(0,48):'';
  const key=norm(cleanTag);
  if(!key||!stamp(now))return ledger;
  if(!Object.hasOwn(ledger.mistakes,key)&&Object.keys(ledger.mistakes).length>=120)return ledger;
  const prev=Object.hasOwn(ledger.mistakes,key)?ledger.mistakes[key]:null;
  ledger.mistakes[key]=prev?{
   tag:prev.tag,firstAt:prev.firstAt,lastAt:Math.max(prev.lastAt,now),
   count:Math.min(Number.MAX_SAFE_INTEGER,prev.count+1),
   sessions:Math.min(Number.MAX_SAFE_INTEGER,prev.sessions+(newSession?1:0)),
   resolvedAt:0
  }:{tag:cleanTag,firstAt:now,lastAt:now,count:1,sessions:1,resolvedAt:0};
  return ledger;
 }

 function observeLedger(rawLedger,row,items,langAfter=null){
  let ledger=cleanLedger(rawLedger);
  if(!row||row.flagged||row.edited||row.incomplete||!stamp(row.time))return ledger;
  const listItems=Array.isArray(items)?items:[];
  const live=row.mode==='live'||row.live===true||Array.isArray(row.turns)&&row.turns.length>0;
  const lines=live?(Array.isArray(row.turns)?row.turns:[]).filter(t=>t?.who==='input').map(t=>t.text):[row.caption||row.ai?.transcript];
  const spoken=lines.map(norm).filter(Boolean);
  const coachTurns=live&&Array.isArray(row.turns)?row.turns.filter(t=>t?.who!=='input').map(t=>norm(t?.text)):[];
  const reviews=Array.isArray(row.ai?.wordUse)?row.ai.wordUse:[];
  const context=row.esl23?.title||row.topic||row.prompt||'';
  for(const item of listItems){
   const entry=catalog.get(item?.id);
   if(!entry)continue;
   const term=norm(entry.term);
   const line=spoken.find(s=>contains(s,term)&&s.split(' ').length>=term.split(' ').length+2);
   if(!line)continue;
   const matches=reviews.filter(r=>{
    const quote=norm(r?.quote);
    return norm(r?.phrase)===term && quote!==term && contains(quote,term) && spoken.some(s=>contains(s,quote));
   });
   const checked=matches.find(r=>r.verdict==='revise')||matches.find(r=>r.verdict==='fits');
   if(checked?.verdict==='revise'){
    ledger=recordLedger(ledger,entry.id,'again',row.time,context,langAfter);
   }else{
    const guided=row.usedHint||row.parent||row.memoryUsed||row.retryOf||row.dayStep?.key==='retry'||
     ['shadow','retry','dictation','vocab'].includes(row.mode)||contains(norm(row.prompt),term)||
     contains(norm(row.text),term)||coachTurns.some(s=>contains(s,term))||contains(line,norm(entry.example));
    const independent=checked?.verdict==='fits' && row.ai?.usable!==false && row.ai?.confidence!=='low' && !guided;
    ledger=recordLedger(ledger,entry.id,independent?'independent':'assisted',row.time,context,langAfter);
   }
  }
  const seenTags=new Set();
  const fixes=Array.isArray(row.ai?.corrections)?row.ai.corrections:Array.isArray(row.ai?.fixes)?row.ai.fixes:[];
  for(const f of fixes){
   if(!f||f.optional===true||f.kind==='usage'||['style','optional'].includes(f.kind))continue;
   const tag=typeof f.tag==='string'?f.tag.trim():'';
   const key=norm(tag);
   if(!key||seenTags.has(key))continue;
   seenTags.add(key);
   ledger=recordMistakeLedger(ledger,tag,row.time,true);
  }
  return ledger;
 }

 function recordLessonLedger(rawLedger,snap,now=Date.now()){
  const ledger=cleanLedger(rawLedger);
  const d=dateStr(snap?.date);
  if(!d)return ledger;
  const idx=ledger.lessons.findIndex(l=>l.date===d);
  const prev=idx>=0?ledger.lessons[idx]:null;
  const objIds=[...new Set([...(prev?.objectiveIds||[]),...(Array.isArray(snap.objectiveIds)?snap.objectiveIds:[])].filter(id=>catalog.has(id)))].slice(0,8);
  const done=Array.isArray(snap.stepsDone)?[...new Set(snap.stepsDone.filter(s=>typeof s==='string'))].slice(0,8):(prev?.stepsDone||[]);
  const skipped=Array.isArray(snap.stepsSkipped)?[...new Set(snap.stepsSkipped.filter(s=>typeof s==='string'))].slice(0,8):(prev?.stepsSkipped||[]);
  const totalSteps=Math.max(1,countInt(snap.totalSteps,10)||prev?.totalSteps||4);
  const mTags=[...new Set([...(prev?.mistakeTags||[]),...(Array.isArray(snap.mistakeTags)?snap.mistakeTags:[])].map(t=>typeof t==='string'?t.trim().slice(0,48):'').filter(Boolean))].slice(0,8);
  const entry={
   date:d,
   theme:typeof snap.theme==='string'&&snap.theme.trim()?snap.theme.trim().slice(0,80):(prev?.theme||''),
   level:levels.includes(snap.level)?snap.level:(prev?.level||'B1'),
   minutes:countInt(snap.minutes,180)||prev?.minutes||30,
   singleFocus:snap.singleFocus!==undefined?Boolean(snap.singleFocus):Boolean(prev?.singleFocus),
   objectiveIds:objIds,
   stepsDone:done,
   stepsSkipped:skipped,
   totalSteps,
   completed:done.length+skipped.length>=totalSteps&&done.length>0,
   assistedUses:Math.max(prev?.assistedUses||0,countInt(snap.assistedUses,200)),
   independentUses:Math.max(prev?.independentUses||0,countInt(snap.independentUses,200)),
   mistakeTags:mTags,
   updatedAt:stamp(now)?now:(prev?.updatedAt||0)
  };
  lessonRecord(entry);
  if(idx>=0)ledger.lessons[idx]=entry;
  else ledger.lessons.unshift(entry);
  ledger.lessons.sort((a,b)=>b.date.localeCompare(a.date));

  return ledger;
 }

 // Preserve pre-migration totals as an immutable baseline. New evidence is
 // replaceable by recording ID and contains no transcript or prompt text.
 function cleanEvidence(raw){
  if(raw?.version!==1||!Array.isArray(raw.events))return null;
  const base=cleanLedger(raw.base),events=[],seen=new Set();
  base.lessons=[];
  for(const e of raw.events){
   if(!stamp(e?.at)||!dateStr(e.date)||!Array.isArray(e.uses)||e.at>Date.now()+DAY)continue;
   const id=e.id===''?'':typeof e.id==='string'&&/^[a-f0-9]{32}$/.test(e.id)?e.id:null;
   if(id===null||id&&seen.has(id))continue;
   if(id)seen.add(id);
   const unique=new Map();
   for(const u of e.uses){
    if(Array.isArray(u)&&catalog.has(u[0])&&['again','understood','recalled','independent','assisted'].includes(u[1]))unique.set(u[0],u[1]);
   }
   const tags=Array.isArray(e.tags)?[...new Set(e.tags.filter(t=>typeof t==='string'&&norm(t)).map(t=>t.slice(0,48)))].slice(0,10):[];
   const step=['review','learn','live','surprise','grammar','listen','retry'].includes(e.step)?e.step:'';
   events.push({id,at:e.at,date:dateStr(e.date),step,uses:[...unique],tags,context:typeof e.context==='string'&&/^\d{1,10}$/.test(e.context)?e.context:''});
  }
  return {version:1,base,language:clean(raw.language),events};
 }
 function sessionEvidence(row,date,step,targets=[]){
  // If a term occurs in multiple sets, credit the assigned objective first.
  const terms=new Map();
  for(const x of [...targets.map(id=>catalog.get(id)),...catalog.values()]){
   if(x&&!terms.has(norm(x.term)))terms.set(norm(x.term),x);
  }
  const result=observeLedger(null,row,[...terms.values()]);
  const uses=Object.values(result.objectives).map(o=>[o.id,o.history[0].event]);
  return {id:row.id,at:row.time,date,step,uses,tags:Object.values(result.mistakes).map(m=>m.tag),
   context:contextKey(row.esl23?.title||row.topic||row.prompt)};
 }
 function reconcileSources(j,log){
  if(!j.evidence18)return j;
  const sessions=new Map(log.map(r=>[r.id,r]));
  const stale=new Set();
  for(const e of j.evidence18.events){
   if(!e.id)continue;
   const row=sessions.get(e.id);
   if(!row||row.time!==e.at||row.flagged||row.edited||row.incomplete||e.at<(j.since||0))stale.add(e.id);
  }
  if(stale.size)updateEvidence(j,stale,null);
  return j;
 }
 function dailyEvidence(j,date){
  const d=dateStr(date);
  const uses=(j.evidence18?.events||[]).filter(e=>e.date===d).flatMap(e=>e.uses);
  return {practised:new Set(uses.map(u=>u[0])),independent:new Set(uses.filter(u=>u[1]==='independent').map(u=>u[0]))};
 }
 function updateEvidence(j,remove,event){
  if(event)event={...event,date:dateStr(event.date)};
  const old=j.evidence18;
  // Keep the original local calendar day when re-reviewing after travel.
  const prior=event?.id&&old?.events.find(e=>e.id===event.id);
  if(prior)event={...event,date:prior.date};
  const events=(old?.events||[]).filter(e=>!remove.has(e.id));
  const removed=(old?.events||[]).filter(e=>remove.has(e.id));
  if(!removed.length&&!event)return;
  if(event&&removed.length===1&&JSON.stringify(removed[0])===JSON.stringify(event))return;
  const baseline=old||{version:1,base:{...cleanLedger(j.ledger,j.language),lessons:[]},language:clean(j.language)};
  if(event)events.push(event);
  const dates=new Set(removed.map(e=>e.date));
  if(event)dates.add(event.date);
  const replay=removed.length>0||(events.length>1&&events[events.length-2].at>event?.at);
  if(replay)events.sort((a,b)=>a.at-b.at);
  const ledger=cleanLedger(replay?baseline.base:j.ledger,replay?baseline.language:j.language);
  if(replay)ledger.lessons=cleanLedger(j.ledger).lessons;
  const language=clean(replay?baseline.language:j.language);
  for(const e of replay?events:[event]){
   for(const [id,kind] of e.uses){
    record(language,id,kind,e.at,e.context,true);
    recordLedger(ledger,id,kind,e.at,'',language,true);
   }
   for(const tag of e.tags)recordMistakeLedger(ledger,tag,e.at,true,true);
  }
  for(const date of dates){
   const lesson=ledger.lessons.find(l=>l.date===date);
   if(!lesson)continue;
   const daily=events.filter(e=>e.date===date);
   const uses=daily.flatMap(e=>e.uses);
   lesson.assistedUses=uses.filter(u=>u[1]==='assisted').length;
   lesson.independentUses=uses.filter(u=>u[1]==='independent').length;
   lesson.mistakeTags=[...new Set(daily.flatMap(e=>e.tags))].slice(0,8);
   for(const e of removed)if(e.date===date&&e.step&&!daily.some(x=>x.step===e.step)){
    lesson.stepsDone=lesson.stepsDone.filter(k=>k!==e.step);
   }
   if(event?.date===date&&event.step&&!lesson.stepsDone.includes(event.step)&&!lesson.stepsSkipped.includes(event.step))
    lesson.stepsDone.push(event.step);
   lesson.completed=lesson.stepsDone.length>0&&lesson.stepsDone.length+lesson.stepsSkipped.length>=lesson.totalSteps;
  }
  Object.assign(j,{language,ledger,evidence18:{...baseline,events}});
 }

 function summarizeLedger(rawLedger,now=Date.now()){
  const ledger=cleanLedger(rawLedger);
  const objs=Object.values(ledger.objectives);
  let masteredCount=0,retainedCount=0,assistedTotal=0,independentTotal=0,recallSuccessTotal=0;
  const forgottenIds=[],dueIds=[];
  for(const o of objs){
   assistedTotal+=o.assistedCount;
   independentTotal+=o.independentCount;
   recallSuccessTotal+=o.recallSuccess;
   const overdueDays=o.dueAt<now?Math.floor((now-o.dueAt)/DAY):0;
   const decayed=overdueDays>=45&&stages.indexOf(o.stage)>=4;
   if(o.forgotten||decayed)forgottenIds.push(o.id);
   if(o.dueAt<=now)dueIds.push(o.id);
   if(o.stage==='retained'&&!o.forgotten&&!decayed){retainedCount++;masteredCount++;}
  }
  const recurringMistakes=Object.values(ledger.mistakes).filter(m=>m.sessions>=2&&!m.resolvedAt)
   .sort((a,b)=>b.count-a.count||b.lastAt-a.lastAt).slice(0,10);
  return {
   catalogTotal:catalog.size,
   studiedCount:objs.length,
   masteredCount,retainedCount,
   forgottenIds,dueIds,
   assistedTotal,independentTotal,recallSuccessTotal,
   lessonsLogged:ledger.lessons.length,
   lessonsCompleted:ledger.lessons.filter(l=>l.completed).length,
   recurringMistakes
  };
 }

 return {
  pack,focused,clean,record,observe,cleanEvidence,updateEvidence,sessionEvidence,dailyEvidence,reconcileSources,lessonDate:dateStr,
  cleanLedger,recordLedger,recordMistakeLedger,observeLedger,recordLessonLedger,summarizeLedger,
  catalogSize:()=>catalog.size,
  listObjectives:()=>[...catalog.values()].map(x=>({...x})),
  getObjective:id=>catalog.has(id)?{...catalog.get(id)}:null
 };
})();
