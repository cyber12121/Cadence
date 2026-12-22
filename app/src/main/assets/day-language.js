'use strict';

const DayLanguage = (() => {
 const DAY = 86400000;
 const levels = ['A1','A2','B1','B2','C1','C2'];
 const kinds = ['Vocabulary','Connector','Phrase','Collocation','Phrasal verb','Grammar'];
 // Alternating weekly sets. Keep existing IDs stable when extending the catalog.
 const sets = [
  [
   ['nearby|close to here|There is a park nearby.','and|add another idea|I like tea and coffee.','How much|ask about a price|How much is this bag?','take a bus|travel by bus|I take a bus to school.','get up|leave your bed|I get up at seven.','there is|say that one thing exists|There is a chair by the door.'],
   ['busy|having a lot to do|Our shop is busy today.','but|add a different idea|It is cold but sunny.','Can I have|ask for something|Can I have a glass of water?','make tea|prepare tea|I make tea for my sister.','sit down|take a seat|Please sit down by the window.','I can|say what you are able to do|I can read the sign.']
  ],[
   ['available|free to use or meet|Is a table available at six?','because|give a reason|I walked because the bus was late.','What about|suggest an option|What about lunch in the park?','catch a train|arrive in time to travel by train|We need to catch a train at noon.','try on|put on clothes to check the fit|Can I try on the blue coat?','used to|describe a past habit|I used to cycle to school.'],
   ['crowded|full of people|The market was crowded on Sunday.','after that|name the next event|We ate lunch. After that we went home.','Could you help me|ask politely for help|Could you help me find my seat?','have a rest|stop and relax|We can have a rest by the lake.','come back|return|Please come back on Friday.','going to|describe a plan|We are going to visit my uncle.']
  ],[
   ['reliable|easy to trust|The early train is reliable.','even though|introduce an unexpected contrast|I joined the walk even though it was raining.','as far as I know|give information with some uncertainty|As far as I know the library opens at nine.','make progress|move closer to a goal|Short sessions help me make progress.','work out|find a solution|Can we work out a fair price?','If I were|imagine a different situation|If I were closer I could walk there.'],
   ['priority|something that needs attention first|Finding a quiet room is my priority.','for instance|introduce an example|Some tasks, for instance booking seats, take only a minute.','I would rather|say which option you prefer|I would rather meet before lunch.','reach an agreement|settle on a shared decision|We hope to reach an agreement today.','put off|delay a planned action|We had to put off the picnic.','have been|connect past experience or activity to now|I have been waiting since noon.']
  ],[
   ['feasible|possible with the resources available|A trial on one route seems feasible.','whereas|contrast two facts|Buses stop nearby whereas trains stop across town.','from my perspective|introduce your view|From my perspective the delay helped us prepare.','raise concerns|express worries for discussion|Residents may raise concerns about noise.','rule out|remove a possibility|We cannot rule out a delay.','might have|suggest a possible past explanation|A missed call might have caused the confusion.'],
   ['constraint|a limit on what is possible|Storage space is our biggest constraint.','nevertheless|introduce a contrasting point|Rent is high. Nevertheless the location suits us.','on balance|give a judgment after weighing points|On balance I favour a shorter trial.','meet a deadline|finish by an agreed time|We need another editor to meet a deadline.','weigh up|consider alternatives carefully|We should weigh up both proposals.','would have|describe an imagined past outcome|With more notice we would have booked a larger room.']
  ],[
   ['disparity|a meaningful difference between groups or results|The survey revealed a disparity in travel times.','insofar as|limit a claim to a stated extent|The pilot succeeded insofar as it reduced waiting times.','that depends on whether|identify a condition behind a judgment|That depends on whether smaller teams can participate.','strike a balance|reconcile competing needs|We must strike a balance between openness and privacy.','account for|explain a result or difference|Seasonal demand may account for the rise.','had we known|introduce a past condition using inversion|Had we known about the closure we would have changed routes.'],
   ['provisional|subject to further checking or change|Our estimate is provisional until the second survey.','conversely|introduce a relationship in the opposite direction|Long waits deter visitors. Conversely faster service attracts repeat visits.','a case in point|introduce a particular supporting example|The Saturday queue is a case in point.','challenge an assumption|question a belief taken for granted|The interviews challenge an assumption about remote work.','bear out|support a claim with evidence|Later surveys bear out that conclusion.','were it not for|imagine removing a present condition|Were it not for volunteers the evening service would close.']
  ],[
   ['contingent|dependent on another condition|Our endorsement is contingent on an independent review.','be that as it may|acknowledge a point before maintaining another|Be that as it may the sample excludes night workers.','by the same token|apply the same reasoning elsewhere|By the same token we should count unpaid preparation.','lend credence to|make a claim more believable|The archived schedules lend credence to her account.','tease apart|distinguish closely related influences|We need more observations to tease apart the two effects.','little did we know|emphasise what was unknown at the time|Little did we know that the trial would change the entire timetable.'],
   ['equivocal|allowing more than one interpretation|The response to the revised offer was equivocal.','albeit|introduce a qualification concisely|The pilot continued, albeit with fewer volunteers.','for the sake of argument|temporarily accept a premise for discussion|For the sake of argument assume every seat is filled.','draw a distinction|identify a meaningful difference|We should draw a distinction between delay and refusal.','hinge on|depend decisively on something|Both proposals hinge on access to the station.','only then did|emphasise a delayed realization or action|Only then did the difference in sampling become clear.']
  ]
 ];
 const catalog = new Map();
 sets.forEach((weeks,l) => weeks.forEach((items,w) => items.forEach((entry,k) => {
  const [term,meaning,example] = entry.split('|');
  const id = levels[l]+'-'+w+'-'+k;
  catalog.set(id,{id,kind:kinds[k],term,meaning,example});
 })));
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
  const week = ((mondayWeek%2)+2)%2;
  const count = Math.max(2, (cfg.minutes<=15?3:cfg.minutes<=30?4:6) - Number(cfg.difficulty==='hard'));
  const order = cfg.focus==='vocabulary'?[0,3,4,1,2,5]:cfg.focus==='exam'?[1,5,0,3,2,4]:[2,1,0,5,3,4];
  const rotate=weekday%order.length;
  const dailyOrder=order.slice(rotate).concat(order.slice(0,rotate));
  const prior=Math.max(0,atLevel-1);
  const companion=cfg.difficulty==='hard'?prior:stretch;
  const due = Object.keys(memory).filter(id=>memory[id].dueAt<=now).sort((a,b)=>memory[a].dueAt-memory[b].dueAt);
  const candidates=[];
  for(const alternative of [false,true]){
   for(const bank of [week,1-week]){
    dailyOrder.forEach((kind,index)=>{
     const mixed=(weekday+index)%3===(cfg.difficulty==='easy'?1:0)||cfg.difficulty==='easy'&&index%2===0;
     const level=(alternative?!mixed:mixed)?companion:atLevel;
     const variant=(weekday+kind)%3===0?1-bank:bank;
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
 function record(raw,id,event,now=Date.now(),context='') {
  const out=clean(raw), old=out[id];
  if(!catalog.has(id)||!stamp(now)||(!stages.slice(0,5).includes(event)&&event!=='again')||(old&&old.at>now))return out;
  let stage = event==='again'?'introduced':event;
  // Store a local comparison key, never a copy of a private prompt.
  const key=context?String(Array.from(norm(context)).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)):'';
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
 return {pack,clean,record,observe};
})();
