'use strict';
// Parallel short practice forms. Each key is the first option in the source.
// The test view shuffles alternatives and selects only the chosen level.
const benchmark10=[
 [
 ['I ___ a teacher.','am','is','are','Use am with I.'],
 ['Is that your coat? Yes, it is ___.','mine','my','me','Mine replaces my coat.'],
 ['We meet ___ Monday.','on','in','at','Use on with a day of the week.'],
 ['Which question asks for a place?','Where do you work?','When do you work?','Who do you work with?','Where asks about a place.'],
 ['Two ___ are waiting.','children','child','childs','The plural of child is children.'],
 ['There ___ three cups on the table.','are','is','am','Three cups is plural.'],
 ['It is half past seven. What time is it?','7.30','6.30','7.15','Half past means thirty minutes after the hour.'],
 ['Please ___ the window.','open','opens','opening','A direct request uses the base verb.']
 ],[
 ['I bought a bike last month. I ___ it to work yesterday.','rode','ride','ridden','Yesterday refers to a completed past action.'],
 ['This bag is ___ than mine.','heavier','heaviest','more heavy than','Use the comparative before than.'],
 ['How ___ bread do we need?','much','many','few','Bread is uncountable here.'],
 ['The train leaves at ten to six. Which time is correct?','5.50','6.10','6.50','Ten minutes before six is 5.50.'],
 ['We are going ___ our aunt on Friday.','to visit','visit','visited','Going to followed by a verb describes a plan.'],
 ['You ___ park here. The sign says No Parking.','must not','do not have to','might','Must not expresses a prohibition.'],
 ['Could you tell ___ the way to the museum?','me','my','mine','Tell needs an object pronoun here.'],
 ['I stayed inside ___ it was raining.','because','so','but','Because introduces the reason.']
 ],[
 ['I have known Lara ___ we were at school.','since','for','during','The clause describes when it began.'],
 ['When the lights went out, we ___ dinner.','were having','have had','are having','The past continuous describes the interrupted activity.'],
 ['The concert was called off. What happened?','It was cancelled.','It began early.','It sold out.','Call off means cancel.'],
 ['I wish I ___ closer to the office.','lived','will live','am living','Use a past form for an unreal present wish.'],
 ['Can you tell me where the station ___?','is','does','be','An indirect question follows statement order.'],
 ['He suggested ___ the early train.','taking','to take','take','Suggest is followed by an ing form here.'],
 ['The woman ___ helped us was a nurse.','who','whose','which','Who introduces a relative clause about a person.'],
 ['Despite ___ tired, I finished the report.','being','I was','to be','Despite takes a noun or an ing form.']
 ],[
 ['If she had told me, I ___ a seat for her.','would have booked','will book','had booked','A hypothetical past consequence uses would have and a participle.'],
 ['The figures are broadly consistent. What is implied?','Minor differences may remain.','Every figure is identical.','No comparison is possible.','Broadly allows some variation.'],
 ['I would rather you ___ this confidential for now.','kept','keep to','will keep','With a new subject, would rather takes a past form here.'],
 ['The new rules come ___ effect tomorrow.','into','on','by','Come into effect means become operative.'],
 ['The deadline was brought forward by two days. What changed?','Less time is available.','More time is available.','The deadline was removed.','Bring forward means move to an earlier date.'],
 ['They denied ___ access to the records.','having requested','to have requested','request','Deny can take a perfect ing form.'],
 ['The room needs ___ before we use it.','cleaning','cleaned it','to cleaning','Needs cleaning has a passive meaning.'],
 ['He speaks as though he ___ the place, but he is only visiting.','owned','will own','would own it','The imagined situation takes a past form.']
 ],[
 ['Rarely ___ such a convincing rebuttal.','have I heard','I have heard','I did heard','A fronted negative adverbial triggers inversion.'],
 ['The findings are suggestive at best. How strong is the claim?','The evidence is tentative.','The causal link is established.','No finding is relevant.','At best limits the strength of the conclusion.'],
 ['The proposal was approved, ___ a few reservations.','albeit with','despite of','even though with','Albeit with introduces a qualification.'],
 ['Which response challenges the evidence tactfully?','Could we check how representative the sample is?','That proves nothing.','The team ignored basic statistics.','A specific question addresses the limitation without attributing blame.'],
 ['Had we known the full cost, we ___ the offer.','might have declined','might decline yesterday','had declined','Inverted had introduces a counterfactual past condition.'],
 ['The chair stopped short of endorsing the plan. What happened?','The chair withheld full support.','The chair rejected every detail.','The chair gave formal approval.','Stop short of indicates a limit on what someone did.'],
 ['The report takes issue ___ the previous estimate.','with','to','of','Take issue with means dispute.'],
 ['The result is consistent with the theory. Which inference is justified?','The theory remains possible.','The theory is the only explanation.','The result disproves the theory.','Consistency alone cannot rule out alternatives.']
 ],[
 ['The reform was, if anything, overdue. What is the effect of the aside?','It cautiously strengthens the claim.','It concedes that reform came too soon.','It withdraws the claim.','If anything introduces a guarded judgment, often reversing an expectation.'],
 ['She was economical with the truth. What is implied?','She omitted or distorted relevant details.','She explained everything concisely.','She spoke without hesitation.','The phrase is a tactful accusation of dishonesty.'],
 ['The exception is more apparent than real. Which paraphrase fits?','Closer inspection weakens the impression of an exception.','The exception is both obvious and substantial.','The exception is becoming more common.','Apparent contrasts an initial impression with the underlying facts.'],
 ['No sooner ___ the ink dried than the parties reopened talks.','had','did','has been','The paired construction uses past perfect inversion with than.'],
 ['That conclusion is defensible, insofar as the data permit a conclusion at all. What is the reservation?','The evidence may not justify any firm inference.','The conclusion contradicts the data.','The speaker accepts the conclusion unconditionally.','The final clause questions the very scope for inference.'],
 ['Which phrase most precisely describes praise that also subtly undermines someone?','A backhanded compliment','A ringing endorsement','A measured rebuttal','A backhanded compliment contains an implied criticism.'],
 ['Far be it from me to question your judgment, but… What commonly follows?','A politely framed challenge','An unconditional endorsement','An unrelated announcement','The disclaimer softens an impending disagreement.'],
 ['The argument turns on a distinction without a difference. What is being criticised?','A verbal distinction has no practical consequence.','Two genuinely separate issues are conflated.','The argument lacks any terminology.','The speaker challenges whether the distinction matters in substance.']
 ]
];
function benchmarkPack10(tests=[]){
 return {title:'Language benchmark',tests,format:'cadence-pack-1',items:benchmark10.flatMap((bank,i)=>bank.map(([prompt,...parts])=>({
  level:C.levels[i],type:'quiz',prompt,options:parts.slice(0,3),key:0,why:parts[3]
 })))};
}
function benchCard10(level){
 const p=benchmarkPack10(state.studio.exams);
 const rows=p.tests.filter(t=>t.time>state.journal.since&&p.items[t.rows[0].i].level===level);
 const seen=new Set(rows.flatMap(t=>t.rows.map(r=>r.i)));
 for(const n of state.journal.brain.seen)if(p.items[n].level===level)seen.add(n);
 return fold('bench10',level+' · Language benchmark',(8-seen.size)+' unseen questions',
 '<p>Four questions per form. New items come first. Results are marked offline and stay separate from speaking checks.</p>'+
 btn('benchmark10',seen.size===8?'Repeat for practice':'Start a new form','btn alt','flag',level)+
 rows.slice(0,6).map(t=>line(fmt(t.time),packResult10(p,t).hits+' / 4 · '+(t.repeat?'Repeat':'First attempt'),'book','benchReview10',p.tests.indexOf(t))).join(''),'flag');
}
function examHistory10(rows){
 const source=benchmarkPack10(),seen=new Set();
 return (Array.isArray(rows)?rows:[]).slice(0,500).filter(t=>Number.isFinite(t?.time)&&t.time>0&&t.time<=Date.now()+86400000&&Array.isArray(t.rows)&&t.rows.length===4&&
  new Set(t.rows.map(r=>r?.i)).size===4&&t.rows.every(r=>Number.isInteger(r?.i)&&Number.isInteger(r.a)&&source.items[r.i]?.options[r.a]&&Math.floor(r.i/8)===Math.floor(t.rows[0].i/8)))
  .sort((a,b)=>a.time-b.time).map(t=>{
   const repeat=t.rows.some(r=>seen.has(r.i));
   t.rows.forEach(r=>seen.add(r.i));
   return {time:t.time,repeat:repeat||t.repeat===true,rows:t.rows.map(({i,a})=>({i,a}))};
  }).reverse();
}
