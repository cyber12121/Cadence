'use strict';
// Form B uses new texts. Keys are fixed and versioned with each saved result.
const dialogue60=[
 [
 ['Is your coat in the car? | No, it’s on the chair next to my bag.','Where is the coat?','In the car','Inside a bag','On a chair',2,'The chair is next to the bag.'],
 ['Do you want tea or coffee? | Just water, please. I’m going for a run.','What drink does the runner want?','Water','Coffee','Tea',0,'The runner asks for water.'],
 ['Are we on bus five? | No, this is bus nine. Number five goes to the zoo.','Which bus are they on?','Five','Nine','Two',1,'This is bus nine identifies the current bus.'],
 ['Is Ben at home? | He’s at the shop with his mum. He’ll be home at six.','Who is at the shop with Ben?','His dad','His friend','His mum',2,'Listen for with his mum.']
 ],
 [
 ['Shall I book a table for three? | My brother can’t come, so it’s just us.','How many people are going?','Three','Two','Four',1,'Just us means the two speakers.'],
 ['The train is cheaper if we buy tickets today. | I know, but let’s take the coach. It stops outside the hotel.','Why choose the coach?','It is cheaper','It is faster','It stops near the hotel',2,'The location of the stop matters most.'],
 ['Are you wearing your new boots tomorrow? | I sent them back. They looked nice but they were too small.','Why were the boots returned?','Size','Colour','Price',0,'Too small describes the fit.'],
 ['Did you leave the keys at work? | I thought so, but they were in the door when I got back.','Where were the keys?','At work','In the door','In the car',1,'The speaker corrects an earlier belief.']
 ],
 [
 ['I thought the workshop was on Friday. | It was, but the speaker’s flight was cancelled. We’ll run it online on Monday instead.','What changed besides the date?','The speaker','The fee','The format',2,'They will meet online.'],
 ['Your first race! Did you beat your target time? | Not quite, though I finished without stopping. Six months ago that seemed impossible.','What is the runner proud of?','Running continuously','Winning a prize','Beating a target',0,'The runner is pleased about finishing without a break.'],
 ['Have you applied for the summer course? | I filled out the form, but my teacher still needs to send a reference. They won’t consider me until then.','What is missing?','A form','A recommendation','A payment',1,'A reference here means a recommendation.'],
 ['Was the new restaurant worth the wait? | The food was ordinary, but the staff made us feel so welcome that I’d happily go back.','What would bring the visitor back?','Short queues','Unusual dishes','Friendly service',2,'The positive point comes after but.']
 ],
 [
 ['The building looks impressive in the photographs. | It does, though try finding your way from reception to the lecture hall without a map.','What concern is implied?','Poor signs or layout','Unattractive design','Limited capacity',0,'The reference to a map suggests a navigation problem.'],
 ['Did the new timetable solve the problem? | We no longer miss the last train. Mind you, we spend almost as long waiting for it as we used to spend walking home.','What is the verdict?','A complete failure','A mixed result','An unqualified success',1,'They catch the train but gain little time.'],
 ['I heard the editor cut your article in half. | Yes, and much as it hurt to lose the opening, the argument is easier to follow now.','What does the writer concede?','The deadline was unrealistic','The opening was inaccurate','The cuts improved clarity',2,'The writer accepts the benefit of editing.'],
 ['Should we advertise the course again? | Before we do, could we ask last year’s students why so few of them finished?','What does the second speaker want to investigate?','Dropout reasons','Advertising costs','Entry requirements',0,'Few finished points to retention.']
 ],
 [
 ['The organisers say the debate gave everyone a voice. | A microphone, certainly. Whether anyone with the power to act was listening is another matter.','What distinction is made?','Public and private funding','Participation and influence','Expertise and popularity',1,'The second speaker questions whether contributions matter.'],
 ['Would you call the redesign a failure? | Only if you think the original brief was sensible. On its own terms the team delivered everything asked of it.','Where does the criticism fall?','The initial requirements','The technical execution','The delivery date',0,'The team met a questionable brief.'],
 ['The collection seems rather uneven. | True, but a more ruthless selection would have concealed just how much the poet was prepared to risk.','What does the second speaker value?','Consistent technique','Strict editing','Evidence of experimentation',2,'Weaker work reveals creative risk.'],
 ['The town has doubled its recycling capacity. | A commendable achievement, assuming the materials actually end up where the council says they do.','What is the reservation?','The equipment is too costly','Final processing is uncertain','The target is too modest',1,'The speaker questions what happens downstream.']
 ],
 [
 ['You seem unconvinced by the inquiry’s findings. | I’m persuaded by every answer it gives. It’s the remarkable economy of its questions that troubles me.','What is being criticised?','The narrow remit','Unreliable witnesses','Excessive cost',0,'Economy here implies a restricted range of questions.'],
 ['Surely the minister’s silence amounts to an admission. | That reading would be more compelling had she ever been inclined to comment on pending cases.','Why resist the inference?','A denial was issued','Her silence is customary','The matter is settled',1,'Previous behaviour makes silence less informative.'],
 ['Is the adaptation faithful to the novel? | To its incidents, almost embarrassingly so. To the spirit of mischief that made them worth recounting, scarcely at all.','What has been lost?','The sequence of events','The central character','The playful tone',2,'The distinction is between events and their telling.'],
 ['The proposal has acquired a formidable list of supporters. | Indeed. One wonders how many would remain were the wording to acquire a little precision.','What may explain the agreement?','Ambiguity permits different readings','The costs have fallen','A compromise was tested',0,'Specific commitments could expose disagreement.']
 ]
];
// END AUDIO

const reading60=[
 ['The fruit shop is open from nine to five. Today we have apples and pears. Bananas come on Friday. Please pay by card. We have no cash today.',
 ['What time does the shop open?','Five','Nine','Four',1,'The opening time comes first.'],
 ['What can you buy today?','Pears','Bananas','Milk',0,'Apples and pears are available.'],
 ['When will bananas arrive?','Monday','Sunday','Friday',2,'Friday is the delivery day.'],
 ['How should you pay?','In cash','By card','By phone',1,'The notice asks for a card.']],
 ['Maya, thanks for feeding my cat while I visit my sister. His food is in the cupboard below the sink. Give him half a tin each evening. He likes the garden, but please keep him inside after dark. I will be home before lunch on Saturday, so your last visit is Friday evening. Tom',
 ['Who is going away?','Maya','Tom','The cat',1,'Tom signs the message and is visiting his sister.'],
 ['Where is the food?','Under the sink','In the garden','On the table',0,'Below means under.'],
 ['When must the cat stay indoors?','At lunchtime','All weekend','After dark',2,'Tom asks for this at night.'],
 ['When should Maya last visit?','Saturday morning','Friday evening','Saturday evening',1,'Tom returns before lunch on Saturday.']],
 ['I joined the community kitchen to learn how to cook. For the first month I barely touched a pan. I collected vegetables that local shops could no longer sell and worked out what we could make with them. Only when the regular cook was ill did I finally lead the team. It turned out that planning meals around whatever arrived had taught me more than following a recipe ever had.',
 ['What was the original aim?','Learning to cook','Meeting farmers','Finding paid work',0,'The opening sentence states the aim.'],
 ['What did the writer do first?','Taught a class','Collected ingredients','Bought equipment',1,'The first month involved collecting vegetables.'],
 ['Why did the writer take charge?','The team grew','The kitchen moved','Someone was ill',2,'The regular cook was unwell.'],
 ['What surprised the writer?','The high cost','The value of improvising','The lack of recipes',1,'Planning around available food developed practical skills.']],
 ['The gallery stopped printing labels and offered a phone guide instead. Visitors who used it spent longer with each work, a result the director described as proof of deeper engagement. Yet interviews revealed that some of the extra time was spent finding the right page. Visitors without suitable phones had also been left out of the survey. The gallery now lends devices and has restored short labels beside its most popular pieces.',
 ['What was removed first?','Printed descriptions','Seats','The entrance fee',0,'The gallery stopped printing labels.'],
 ['What did the director take as evidence?','More donations','Time spent per work','Positive interviews',1,'Longer visits were interpreted as engagement.'],
 ['Why might the survey be biased?','The artist ran it','It covered only one day','Some visitors were missing',2,'Those without suitable phones were excluded.'],
 ['How did the gallery respond?','Closed the guide','Combined two approaches','Made phones compulsory',1,'It kept the guide and brought some labels back.']],
 ['A publisher has begun paying translators a small royalty in addition to their usual fee. The move is welcome, though the announcement rather overstates its novelty. Smaller presses have offered similar terms for years, often without attracting notice. More consequential is the promise to print translators’ names on covers. A royalty benefits those whose books sell well. Visibility could change who gets commissioned in the first place.',
 ['What changed in payment?','Fees disappeared','Fees now include a sales share','Sales are guaranteed',1,'There is an additional royalty.'],
 ['Why mention smaller presses?','To question originality','To criticise fees','To compare prices',0,'Others introduced similar arrangements earlier.'],
 ['Which change matters more to the author?','Lower prices','Publicity for publishers','Prominent credit',2,'The cover credit is described as more consequential.'],
 ['What wider effect is suggested?','Fewer translations','Different hiring decisions','Shorter books',1,'Visibility may affect future commissions.']],
 ['There is a peculiar modesty to the architect’s assertion that the building merely responds to the landscape. The hill to which its roof so gracefully defers was, after all, largely constructed from the spoil of its own foundations. This need hardly count against the design. What it undermines is the consoling fiction that an intervention, provided it is sufficiently elegant, can absolve its author of having intervened.',
 ['How is modesty used here?','As qualified irony','As simple admiration','As an accusation of incompetence',0,'The architect downplays the extent of the intervention.'],
 ['What complicates the claim?','The roof was replaced','The hill was partly manufactured','The foundations failed',1,'Excavated material helped create the hill.'],
 ['What does the writer explicitly allow?','That the hill is untouched','That the cost is justified','That the design may still be good',2,'The intervention need not count against the design.'],
 ['What belief is challenged?','All architecture causes harm','Elegance erases responsibility','Nature dictates every cost',1,'The conclusion rejects aesthetic absolution.']]
];
// Prompts follow the same skill order as the corresponding Murphy transfer exercises.
const gaps60=[
 [['I ___ at home.','am','Use am after I.'],['She has ___ umbrella.','an','Umbrella starts with a vowel sound.'],['Tom ___ here every day. (WORK)','works','Tom takes the third-person ending.'],['Two ___ are playing. (CHILD)','children','Children is the irregular plural.']],
 [['We ___ to the lake yesterday. (GO)','went','Use the irregular past of go.'],['My room is ___ than yours. (BIG)','bigger','Double the final consonant.'],['How ___ water do we need?','much','Water is uncountable.'],['He is good ___ chess.','at','The phrase is good at.']],
 [['I have had this phone ___ three years.','for','For introduces a duration.'],['Rewrite with IF. Leave now or you will miss it. If you ___ now, you will miss it.','do not leave|don’t leave','Use a negative present condition.'],['I suggested ___ a picnic. (HAVE)','having','Use the -ing form after suggest.'],['I was too tired to work. Rewrite using SO. I was ___ I could not work.','so tired that|so tired','Use so before the adjective and that to introduce the result. That is optional.']],
 [['I forgot to call. Complete with WISH. I wish I ___ to call.','had remembered|had not forgotten|hadn’t forgotten','A past regret takes the past perfect.'],['The match was postponed. Replace postponed with PUT. The match was ___ .','put off','Put off means postpone.'],['Although it rained, we walked. Despite ___, we walked. Use a two-word noun phrase ending in RAIN.','the rain','Despite can introduce a noun phrase.'],['The plan is financially ___. (VIABILITY)','viable','An adjective is needed after is.']],
 [['I had never felt so relieved. Never ___ so relieved.','had I felt','Invert the auxiliary and subject.'],['They rejected it ___ the grounds of cost.','on','The expression is on the grounds of.'],['There is a striking ___ between them. (RESEMBLE)','resemblance','An article and adjective introduce a noun.'],['If she had called, I would have gone. Had ___ , I would have gone.','she called','Move had before the subject and omit if.']],
 [['The figures fall well ___ of our target.','short','Fall short of is the fixed expression.'],['The evidence was so weak that the case collapsed. So ___ that the case collapsed.','weak was the evidence','Fronting so weak triggers inversion.'],['Use DISPEL in the correct form. The new evidence succeeded in ___ doubts.','dispelling','After in, use the -ing form and double the final l.'],['Rewrite using UNLESS. If no objection is raised, we proceed. We proceed unless ___ . Use OBJECTION.','an objection is raised|someone raises an objection|there is an objection','The exception is a positive condition after unless.']]
];
const essays60=[
 ['A lost bag','Write to a friend about a lost bag. Describe its colour, where you left it and how to reach you.'],
 ['A local class','Email a sports club. Say which class you want, ask about times and explain when you are free.'],
 ['A place worth seeing','Recommend a place for a school trip. Give two reasons, mention a drawback and suggest how to manage it.'],
 ['A magazine review','Review an event for a local magazine. Describe one memorable moment, explain what could improve and recommend an audience.'],
 ['A committee report','Evaluate a trial of flexible working hours. Compare the impact on staff and customers, note one limitation and recommend a policy.'],
 ['A critical essay','Discuss whether public funding should favour ambitious experiments over reliable services. Weigh two competing principles, address a counterexample and propose a decision rule.']
];
const oral60=[
 ['Shopping','What food do you buy?','Describe a small shop and a big shop.','Agree on two things to buy for lunch.','Do you like shopping alone? Why?'],
 ['Travel','How do you get to school or work?','Compare travelling by bus and walking.','Choose a way to get to a picnic and agree on a time.','How can a trip be more fun?'],
 ['Keeping in touch','How do you stay in touch with friends?','Compare a video call and meeting in person.','Organise a reunion on a budget. Agree on a place and time.','How has technology changed friendships?'],
 ['Learning outside school','What have you taught yourself?','Compare a museum visit and a practical workshop.','Choose between a local project, an internship and a course. Agree on one.','Should employers value experience as much as qualifications?'],
 ['Public spaces','Where do people gather in your area?','Compare commercial and public spaces as meeting places.','Negotiate the use of a vacant site between residents, businesses and visitors.','How far should public design shape behaviour?'],
 ['The value of expertise','When have you questioned expert advice?','Contrast a technical explanation with a persuasive anecdote.','Agree on how to communicate uncertainty during a public debate.','When might admitting uncertainty undermine rather than strengthen trust?']
];
