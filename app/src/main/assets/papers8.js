'use strict';
// Set D. The first field in each listening item is the exact recording script.
const listening80=[
 [
 ['I have a red hat and a black coat. Where is my coat?','What colour is the coat?','Red','White','Black',2,'Black describes the coat.'],
 ['Can I have some tea? | Sorry, we only have water. | Water is fine.','What will the person drink?','Water','Tea','Milk',0,'The customer accepts water.'],
 ['Ben is at the bank. His sister is at the park with the dog.','Who is with the dog?','Ben','His sister','His mother',1,'His sister is at the park with the dog.'],
 ['Do you live on this street? | Yes. Number fourteen, next to the shop.','Which house is it?','Four','Forty','Fourteen',2,'The answer is fourteen.']
 ],
 [
 ['The swimming class on Monday is full. There are still places on Thursday morning and the price is the same.','When can a new student join?','Monday morning','Thursday morning','Thursday evening',1,'There are places on Thursday morning.'],
 ['Did you get a new phone? | No, just a new screen. It works well now.','What did the speaker replace?','The screen','The phone','The battery',0,'The speaker kept the phone and changed its screen.'],
 ['This is a message for Tom. Please leave the tickets with Mia. She is meeting me outside the station.','What should Tom do?','Meet the speaker','Buy tickets','Give Mia the tickets',2,'Tom is asked to leave the tickets with Mia.'],
 ['Do we need bread for breakfast? | There is enough bread. We finished the eggs yesterday. | I will get some now.','What will they buy?','Bread','Eggs','Fruit',1,'They have bread and need more eggs.']
 ],
 [
 ['There is no charge for hiring a boat today. We do ask you to leave twenty pounds at the desk, which you get back when you return the boat.','What is the twenty pounds for?','A refundable deposit','An hourly fee','A ticket for the day',0,'The money is returned after the trip.'],
 ['Have you decided on the job yet? | I like the people and the pay is fine. I just cannot see myself spending three hours a day on the train.','What worries the second speaker?','The salary','The journey','The team',1,'Three hours of daily travel is the concern.'],
 ['The bakery usually delivers to the front desk. While the entrance is being painted, please collect your orders from the kitchen at the back.','Where should customers go for now?','The front desk','The bakery','The back kitchen',2,'The painting has changed the collection point.'],
 ['How did you learn to fix bikes? | My uncle showed me the basics. When he moved away, I joined a club where we work on each other’s bikes.','How does the speaker practise now?','With club members','With an uncle','With online lessons',0,'The club is the current source of practice.']
 ],
 [
 ['The theatre promises an uninterrupted view from every seat. From ours we could see the conductor beautifully. The stage itself, however, required a certain amount of imagination.','What disappointed the speaker?','The music','The view of the stage','The lack of seats',1,'The amused wording implies that the stage was difficult to see.'],
 ['Why did you reject the cheaper quote? | Once you add delivery and installation, there is very little in it. The other supplier can start a fortnight earlier.','What was decisive?','Installation quality','The initial price','An earlier start',2,'The full prices were similar, leaving timing as the advantage.'],
 ['It took me weeks to get used to working from home. In the end, what helped was a walk round the block at five. It gave the day the sort of ending the journey home used to provide.','Why go for a walk?','To separate work and leisure','To meet colleagues','To improve fitness',0,'The walk replaced the boundary provided by commuting.'],
 ['Does the survey settle the matter? | Only if you think people who use the service every day can speak for those who have stopped using it.','What does the reply question?','The wording of the questions','Who was included','How long the survey took',1,'Former users are missing from the sample.']
 ],
 [
 ['The author has an enviable ear for how people talk. If only her characters would occasionally stop explaining the plot to one another, we might hear rather more of it.','What limits the dialogue?','Excessive use of dialect','Too many characters','The need to convey information',2,'Explaining the plot prevents natural interaction.'],
 ['So the grant guarantees the project another year? | It covers the equipment in full. Apparently the machines are expected to operate themselves.','What is left unfunded?','Staff time','Equipment','Office furniture',0,'The ironic comment points to the missing operators.'],
 ['We are told that demand has doubled since the archive went online. The old figures counted researchers. The new ones count visits, including the five occasions on which I tried to download a single map.','Why is the comparison misleading?','The archive has fewer maps','The unit of measurement changed','The old figures included downloads',1,'Researchers and visits are different units.'],
 ['Was it uncomfortable to defend a policy you opposed? | Oddly enough, finding the strongest case for it made me see precisely where my own argument needed work.','What did the speaker gain?','Greater popularity','A change of political position','A clearer sense of weaknesses in their reasoning',2,'The exercise exposed gaps in the original argument.']
 ],
 [
 ['The report is admirably candid about every difficulty the programme encountered, right down to the colour of the stationery. Its original purpose, against which one might conceivably judge its success, remains rather harder to locate.','What criticism is implied?','The detail obscures the basis for judgement','The paper is too short','The programme cost too much',0,'Operational detail displaces the criterion that would allow evaluation.'],
 ['Surely the editor deserves credit for restoring those passages? | Certainly. Though to call the result definitive rather assumes that the author spent the last decade of her life crossing things out by mistake.','What assumption is challenged?','The passages were authentic','The earliest text best represents the author’s intentions','The author revised her work',1,'The author may have intended the later deletions.'],
 ['The city boasts that every resident now lives within a short walk of a garden. The surveyors, rather more agile than most of us, appear to have taken a straight line across the railway.','What has the survey overlooked?','The size of the gardens','The cost of rail travel','The routes people can actually use',2,'Straight-line distance ignores barriers to walking.'],
 ['The panel has agreed to consult the public before deciding how to implement the closure. | A generous invitation to choose the wrapping, then.','What does the metaphor suggest?','The central decision is already settled','The panel has abandoned the proposal','The consultation has been delayed',0,'The public can influence presentation or implementation alone.']
 ]
];
// END AUDIO
const reading80=[
 ['Hi Eva, your lunch is in the fridge. There is an apple in your bag. I am at the market with Ana. We will be home at two. Love, Mum.',
 ['Who wrote the message?','Eva','Mum','Ana',1,'Mum signed the message.'],
 ['Where is lunch?','In the fridge','At school','In the bag',0,'Mum put lunch in the fridge.'],
 ['What is in the bag?','A book','A drink','An apple',2,'The message mentions an apple.'],
 ['When will Mum come home?','At one','At two','At three',1,'Mum says they will be home at two.']],
 ['The community kitchen needs helpers every Wednesday. You can cook in the morning or serve lunch from twelve until two. We provide aprons. Please wear closed shoes. Call before your first visit so we can arrange a short tour.',
 ['When are helpers needed?','Wednesday','Friday','Sunday',0,'Helpers are needed every Wednesday.'],
 ['What happens at noon?','A meeting ends','Cooking starts','Lunch service starts',2,'Serving runs from twelve until two.'],
 ['What should volunteers bring?','An apron','Closed shoes','Their lunch',1,'The kitchen provides aprons and asks for closed shoes.'],
 ['Why should new helpers call?','To arrange a tour','To order food','To pay a fee',0,'The tour is arranged before the first visit.']],
 ['When the village shop closed, Jo started collecting orders for neighbours who had no car. Soon her weekly shopping trip took most of Saturday. A local farmer offered to bring the orders in his van on his way back from town. Jo still takes the orders, but she now has time to visit people who live alone.',
 ['What started the project?','A new bus route','A shop closing','A farm opening',1,'The village lost its shop.'],
 ['What problem developed?','Orders took too much of Jo’s time','The van broke down','The neighbours moved away',0,'Shopping occupied most of Saturday.'],
 ['How does the farmer help?','He takes orders','He visits people','He brings goods from town',2,'He makes deliveries on his return journey.'],
 ['What does Jo still organise?','Vehicle repairs','Orders','Farm visits',1,'Jo continues to take orders.']],
 ['At the start of the trial, staff could choose which meetings to attend. Attendance fell and decisions came faster. A month later, several teams discovered they had been solving the same problem independently. The company has kept meetings optional but now circulates a short record of each decision, including who is responsible for acting on it.',
 ['What was the initial benefit?','More staff attended','Costs disappeared','Decisions were quicker',2,'The first two sentences describe faster decisions.'],
 ['What later became apparent?','Work was being duplicated','Meetings had increased','Staff had left',0,'Teams were working separately on the same problem.'],
 ['Which part of the trial remains?','Anonymous voting','Optional attendance','Daily meetings',1,'Staff can still choose whether to attend.'],
 ['What does the record clarify?','Who attended','How long the trial lasted','Who should follow up',2,'The record names the person responsible for acting.']],
 ['A museum has replaced its chronological display with rooms organised around questions. The change is invigorating until one tries to establish whether an engraving inspired a painting or merely resembled it. Dates are available, the curator assures us, on an app. A visitor without a phone is apparently free to enjoy the timelessness of art.',
 ['What initially appeals to the writer?','The thematic approach','The price of admission','The number of engravings',0,'The questioning arrangement is described as invigorating.'],
 ['What is hard to establish?','Who owns the works','The sequence of influence','The value of the painting',1,'Dating helps distinguish influence from resemblance.'],
 ['How can visitors find dates?','By buying a catalogue','By asking the artist','Through an app',2,'The curator directs visitors to an app.'],
 ['What is the tone of the final sentence?','Reverent','Ironic','Indifferent',1,'The apparent freedom masks a loss of access.']],
 ['The committee prides itself on publishing every submission it receives. Its summaries, however, classify as objections only those contributions that propose an alternative in fully costed form. A citizen may therefore be eloquently, extensively and quite publicly opposed to a scheme without adding so much as a unit to the recorded opposition.',
 ['What is acknowledged about the process?','Its costs are low','It guarantees consensus','Submissions are publicly available',2,'The first sentence acknowledges publication.'],
 ['What determines whether an objection is counted?','A costed alternative','A minimum length','A public vote',0,'Only contributions with fully costed alternatives qualify.'],
 ['What does “a unit” refer to?','A unit of expenditure','A counted objection','An administrative district',1,'The word reduces a contribution to an entry in the tally.'],
 ['Which distinction drives the criticism?','Expertise versus enthusiasm','Cost versus speed','Visibility versus official recognition',2,'Publicly visible dissent can disappear from official totals.']]
];
const gaps80=[
 [['You ___ my friend. (BE)','are','Use are with you.'],['I need ___ pencil. Use A or AN.','a','Pencil starts with a consonant sound.'],['Leo ___ to school by bus. (GO)','goes','Add es to go with Leo.'],['Three ___ are on the shelf. (BOOK)','books','Add s for this plural.']],
 [['I ___ my keys last night. (LOSE)','lost','Lost is the past of lose.'],['This bag is ___ than that one. (HEAVY)','heavier','Change y to i before er.'],['How ___ milk did you buy?','much','Milk is uncountable here.'],['She is afraid ___ spiders. Supply the preposition.','of','Afraid is followed by of.']],
 [['We have lived here ___ 2018. Use SINCE or FOR.','since','2018 is a starting point.'],['If it rains, we ___ home. Use STAY with WILL.','will stay','Use will with the base form.'],['I suggested ___ a taxi. (TAKE)','taking','Use the ing form after suggested.'],['Complete with BECAUSE or SO. We missed the train ___ we left late.','because','The second clause gives the reason.']],
 [['I regret selling it. I wish I ___ it. (NOT SELL)','had not sold|hadn’t sold','Use the past perfect for past regrets.'],['They postponed the trip. They ___ the trip. Use PUT and one particle.','put off','Put off means postpone.'],['Although he was tired, he stayed. Despite ___ tired, he stayed. (BE)','being','Despite can introduce an ing clause.'],['The results were scientifically ___. (SIGNIFICANCE)','significant','A descriptive adjective is needed.']],
 [['I have seldom seen such skill. Seldom ___ such skill.','have I seen','Invert have and I after initial seldom.'],['They appealed ___ the grounds of unfair treatment.','on','The expression is on the grounds of.'],['Her ___ to the role was unexpected. (APPOINT)','appointment','A noun follows her here.'],['If I had realised, I would have called. Had ___, I would have called.','I realised|I realized','Start an inverted conditional with Had.']],
 [['The findings fell well ___ of our hopes.','short','Fall short of means fail to reach.'],['The task was so complex that it took weeks. So ___ that it took weeks.','complex was the task','Fronting so complex requires inversion.'],['The statement did little to ___ the rumours. Use DISPEL in its correct form.','dispel','Use the base form to complete the infinitive.'],['Rewrite using UNLESS. We will act only if you agree. We will not act ___ . Use three words.','unless you agree','Unless means except if.']]
];
const essays80=[
 ['A note at home','Tell someone where you are, who is with you and when you will return.'],
 ['Your first day','Write to a friend about helping at a community kitchen. Explain what you did and invite them to join.'],
 ['A community service','Suggest a local service in a post for neighbours. Explain who it helps and how people can volunteer.'],
 ['Better meetings','Write to a manager evaluating optional meetings. Discuss one risk and suggest a way to reduce it.'],
 ['Digital access','Write a review of a museum that has moved visitor information online. Weigh convenience against accessibility and recommend changes.'],
 ['Public consultation','Write an essay exploring how the design of a consultation may shape its conclusions. Address the strongest case for a strict definition of evidence.']
];
const oral80=[
 ['At the market','What food do you like?','Compare apples and oranges.','Choose fruit for two people.','When do you go shopping?'],
 ['A day out','Where do you go on weekends?','Compare a picnic with a café lunch.','Plan a day out within a small budget.','What makes a day memorable?'],
 ['Helping neighbours','When did someone help you?','Compare helping in person with offering advice online.','Organise support for a neighbour without a car.','Should schools require volunteering?'],
 ['Team decisions','How do you share ideas?','Compare a meeting with a written proposal.','Agree how to involve a colleague in another time zone.','When is consensus a disadvantage?'],
 ['Arts and technology','Which exhibition would you recommend?','Compare a guided tour with an interactive app.','Plan an accessible exhibition within a limited budget.','Who shapes how visitors interpret art?'],
 ['Consultation and consent','When have you challenged a decision?','Compare expert testimony with personal accounts as evidence.','Design a consultation that represents people with limited time.','Can a process be transparent yet fundamentally unfair?']
];
