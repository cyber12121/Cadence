'use strict';
// Stable Set C identifiers. Keep the source text in sync with the fixed audio.
const listening70=[
 [
 ['The blue bag is mine. Your bag is green.','Which bag is yours?','Blue','Green','Red',1,'The speaker says your bag is green.'],
 ['Are we going by bus? | No, Dad has the car. He can take us.','How will they travel?','By car','By bus','By bike',0,'Dad will drive them.'],
 ['The baby is asleep. Please close the door quietly.','What should you close?','The window','The box','The door',2,'The speaker asks for the door to be closed.'],
 ['Is lunch at twelve? | Today it is at one.','When is lunch today?','At twelve','At one','At two',1,'One is the new time.']
 ],
 [
 ['I wanted to buy a cake but the shop was closed, so I made one at home.','Where did the cake come from?','A bakery','A friend','The speaker’s kitchen',2,'The speaker made it at home.'],
 ['Could I borrow your tennis shoes? | Yes, but bring them back by Friday. I have a game on Saturday.','When must the shoes be returned?','By Friday','On Saturday','On Sunday',0,'Friday is the deadline.'],
 ['The first train to Brighton is full. There are seats on the next one, but only in the last carriage.','Where are seats available?','At the front','At the back','In the middle',1,'The last carriage is at the back.'],
 ['Did you enjoy the film? | I liked the music but the ending made me sad.','What did the second speaker enjoy?','The ending','The acting','The music',2,'The music is the only positive detail mentioned.']
 ],
 [
 ['The museum is free this weekend. You still need to book a time online, even if you are a member.','What must everyone do?','Reserve a time','Pay online','Become a member',0,'Free entry still requires booking.'],
 ['I thought you had given up running. | Only for a month. My knee is fine now, but I am taking it slowly.','What has the runner decided?','To stop permanently','To enter a race','To return gradually',2,'Taking it slowly signals a gradual return.'],
 ['I had hoped to share a flat near work. In the end I chose a place further out because I could afford a room of my own there.','What mattered most?','The shortest journey','Privacy within budget','Living with colleagues',1,'A private room was affordable outside the centre.'],
 ['Shall we cancel if it rains? | We could use the school hall. I can check whether it is free.','What will the second speaker do next?','Check an alternative venue','Cancel the event','Book a bus',0,'The hall is a possible indoor alternative.']
 ],
 [
 ['My colleagues keep saying how convenient the new system is. I suppose it is, provided someone has already entered all the data by hand.','What reservation does the speaker express?','It costs too much','Staff lack training','It hides the initial workload',2,'Convenience depends on manual preparation.'],
 ['Was the audience smaller than you expected? | Yes, but nearly everyone stayed to ask questions. I would take that over a full room of people checking their phones.','What matters to the second speaker?','Attendance figures','Active engagement','Finishing on time',1,'Questions matter more to the speaker than crowd size.'],
 ['I had a perfectly good job offer on the table. What tipped the balance was the chance to spend a year working alongside someone whose research I had followed since university.','What influenced the decision most?','A chance to work with an admired researcher','A higher salary','A shorter course',0,'The speaker explicitly identifies the deciding factor.'],
 ['Could we announce the launch today? | If you want to spend tomorrow explaining a delay. I would wait until the final checks are in.','What is being recommended?','An immediate announcement','A new design','Postponing the announcement',2,'The ironic first reply warns against announcing too soon.']
 ],
 [
 ['The new collection is billed as a radical departure. Anyone familiar with her early essays will recognise the questions, though few could have anticipated the generosity with which she now entertains rival answers.','What has changed most?','The subjects she addresses','Her openness to opposing views','Her choice of genre',1,'The questions recur, but her treatment of alternatives has shifted.'],
 ['The trial reported fewer complaints. | True, although during the trial the complaints form moved behind a login screen. I would hesitate to declare victory.','What is the objection?','Reporting became less accessible','The trial ran too long','The sample was too large',0,'The apparent improvement could reflect an extra barrier to reporting.'],
 ['I used to think the hardest part of editing was deciding what to cut. These days it is resisting the urge to polish every contributor until the whole issue sounds remarkably like me.','What does the editor now try to preserve?','The length of submissions','A uniform house style','Individual voices',2,'Excessive polishing would erase differences between authors.'],
 ['So the committee finally backed your proposal? | They agreed to fund a study of whether it was worth considering. I have learnt to celebrate in very small doses.','How does the second speaker regard this outcome?','As final approval','As limited progress','As outright rejection',1,'The decision concerns a preliminary study only.']
 ],
 [
 ['The exhibition promises to give forgotten workers a voice. Oddly, their testimony survives almost exclusively in captions beneath portraits of the men who employed them. One leaves unusually well informed about the employers.','What criticism is implied?','The display perpetuates the imbalance it claims to address','The captions are too technical','The portraits lack historical context',0,'The employers still dominate an exhibition ostensibly about workers.'],
 ['The forecast was remarkably accurate. | Once we had settled on which of the twelve forecasts to call the forecast, certainly.','What does the reply question?','The precision of the measurements','The number of observers','The retrospective selection of a prediction',2,'Choosing the successful prediction afterwards weakens the claim.'],
 ['To call the translation transparent is meant as praise. Yet if the original repeatedly makes the reader stumble, I wonder quite what has been allowed to disappear in the interests of a smooth passage.','What concern underlies the comment?','The original was too accessible','Deliberate difficulty may have been lost','The translation is unnecessarily obscure',1,'Smoothness may erase an intentional feature of the original.'],
 ['Would publishing the minutes make the process more accountable? | It might. Of course, the more faithfully the minutes record every disagreement, the stronger the temptation to settle matters in the corridor beforehand.','What unintended effect is suggested?','Decisions may shift to informal settings','Meetings may attract larger audiences','Recorded disagreements may become legally binding',0,'A demand for disclosure could move debate outside official meetings.']
 ]
];
// END AUDIO
const reading70=[
 ['Welcome to the art club. We meet on Tuesday in room six. Bring a pencil. We have paper and paint. New students can come for free this week.',
 ['When does the club meet?','Tuesday','Friday','Sunday',0,'The club meets on Tuesday.'],
 ['Where do you go?','Room three','Room six','Room ten',1,'The notice gives room six.'],
 ['What do you need to bring?','Paper','Paint','A pencil',2,'The club supplies paper and paint.'],
 ['Who can come for free this week?','Teachers','New students','Parents',1,'The final sentence names new students.']],
 ['On Saturday the library will open at eleven instead of nine. The staff are moving the desks to make more space for children. You can leave books in the box by the door at any time. Please take magazines to the desk when we are open.',
 ['What is changing on Saturday?','The ticket price','The library address','The opening time',2,'The library will open two hours later.'],
 ['Who will have more space?','Children','The staff','Visitors with bikes',0,'The desks are moving for children.'],
 ['What can you return before eleven?','Magazines','Books','Keys',1,'The book box is always available.'],
 ['Where should magazines go?','To the desk','In the box','By the door',0,'The last sentence gives a different rule for magazines.']],
 ['Maya started a repair café to reduce waste. At first, visitors dropped off broken objects and left. The volunteers soon realised that nobody was learning how to fix anything. They moved the chairs beside the workbenches and asked visitors to stay. Repairs now take longer, but some former visitors have joined the team.',
 ['What was the original aim?','To sell furniture','To reduce waste','To train professionals',1,'The first sentence explains the aim.'],
 ['What was wrong at first?','Visitors did not gain skills','Tools were too expensive','Nobody brought objects',0,'Visitors left before the repairs.'],
 ['Why move the chairs?','To open a shop','To store tools','To encourage participation',2,'Visitors now sit beside the work.'],
 ['What suggests the change worked?','Repairs are faster','Some visitors now volunteer','All repairs are free',1,'Joining the team suggests learning and involvement.']],
 ['A pilot scheme offered free bus travel on Fridays. Passenger numbers rose by a third, prompting calls to extend it. Yet a survey found most new passengers had previously walked or cycled. Traffic barely changed. The council now proposes a trial on routes where parking is scarce and alternative transport limited.',
 ['What prompted calls for expansion?','Lower fares on trains','Fewer cars','Higher bus use',2,'Calls followed the rise in passengers.'],
 ['What did the survey reveal?','Most new users were already travelling without cars','Most drivers now cycled','New routes were too long',0,'Most had walked or cycled.'],
 ['What barely changed?','Bus fares','Road traffic','The number of passengers',1,'Traffic remained similar.'],
 ['How is the new trial different?','It will charge more','It excludes cyclists','It targets specific routes',2,'The new proposal selects routes by local conditions.']],
 ['The theatre has been praised for keeping ticket prices low. Less often mentioned is its decision to move evening performances to six, a change that suits visitors catching the last train but leaves many local shift workers outside the doors. Affordability is conveniently expressed in pounds. Access resists so tidy a calculation.',
 ['Which achievement is widely recognised?','Low prices','Longer performances','Local recruitment',0,'The opening identifies the source of praise.'],
 ['Who benefits from the scheduling change?','All local workers','Visitors returning by train','The actors alone',1,'The earlier time helps those catching the last train.'],
 ['What does “outside the doors” imply?','A protest','A larger audience','Practical exclusion',2,'The schedule prevents some workers from attending.'],
 ['What is the writer questioning?','Using cost alone to measure access','The value of regional theatre','Whether people travel by rail',0,'The final contrast broadens the meaning of access.']],
 ['The archive calls its omissions accidental. No instruction to discard private letters has come to light. Yet cataloguers were rewarded for the number of official files processed, while a box of correspondence might occupy a week without troubling the ledger. A silence can be meticulously produced without anyone ever having to ask for it.',
 ['What is conceded at the outset?','All evidence has survived','No explicit order has surfaced','The omissions were harmless',1,'The author acknowledges the lack of a directive.'],
 ['What does the ledger represent?','A measure that undervalues some work','A list of missing letters','A private collection',0,'Time spent on correspondence earns no visible credit.'],
 ['What does “silence” refer to?','An agreement among staff','The quiet of the archive','A gap in the historical record',2,'The disappearance of certain voices creates that gap.'],
 ['Which conclusion is best supported?','An official conspiracy is proven','Incentives can systematically distort preservation','Letters are inherently unreliable',1,'Selective preservation can occur without an order.']]
];
const usage70=[
 [['We ___ ready.','is','are','am',1,'Use are after we.'],['He has ___ old bike.','an','a','two',0,'Old begins with a vowel sound.'],['My sister ___ tea every morning.','drink','drinking','drinks',2,'Use the third-person singular.'],['There are three ___ here.','box','boxes','boxs',1,'Add es after x.']],
 [['They ___ the train last night.','took','take','taking',0,'Took is the past of take.'],['This road is ___ than ours.','wide','widest','wider',2,'Use the comparative before than.'],['How ___ chairs are there?','much','many','any',1,'Chairs are countable.'],['She is interested ___ music.','in','at','on',0,'Use interested in.']],
 [['We have known him ___ March.','during','for','since',2,'March is a starting point.'],['If you call, I ___ answer.','will','would have','had',0,'Will expresses the likely result.'],['He suggested ___ early.','leave','leaving','to leave',1,'Suggest takes an ing form.'],['I stayed home ___ I felt ill.','so','despite','because',2,'Because introduces the reason.']],
 [['I wish I ___ the map before we left.','had checked','check','will check',0,'Past regret takes the past perfect.'],['The match was put ___ until May.','over','away','off',2,'Put off means postpone.'],['Despite ___ late, we stopped.','be','being','we were',1,'Use an ing form after despite.'],['Her answer was remarkably ___.','precision','precisely','precise',2,'An adjective describes the answer.']],
 [['Rarely ___ such courage.','we see','do we see','we have saw',1,'Fronted rarely triggers inversion.'],['They appealed ___ the grounds of bias.','on','by','at',0,'Use on the grounds of.'],['His account bears little ___ to mine.','resemble','resembling','resemblance',2,'The expression takes a noun.'],['Had we known, we ___ earlier.','leave','would have left','will leave',1,'An unreal past result takes would have and a past participle.']],
 [['The plan falls well ___ of expectations.','short','small','low',0,'Fall short of is the fixed phrase.'],['So convincing ___ that nobody objected.','her case was','was her case','did her case',1,'Fronting the adjective requires inversion.'],['The audit did little to ___ doubts.','dismantle','dissolve away','dispel',2,'Dispel doubts is the conventional collocation.'],['Unless the board ___ otherwise, the terms stand.','decides','would decide','will have decided',0,'Use the present simple in this condition.']]
];
const essays70=[
 ['A new class','Tell a friend the day, time and place of your new class. Invite them to come.'],
 ['A library visit','Write to a classmate about a book you borrowed. Describe it and suggest a time to meet.'],
 ['A local project','Write a post inviting volunteers to help at a repair café. Explain what they will do and why it matters.'],
 ['Travel choices','Write a report for your town council comparing two ways to reduce car use. Recommend one and justify it.'],
 ['Access to the arts','Write an article exploring two barriers to cultural participation. Challenge an assumption and propose a realistic solution.'],
 ['Whose history?','Write a critical essay assessing how institutional incentives shape public memory. Address a counterargument and qualify your conclusion.']
];
const oral70=[
 ['A picnic','What food do you like?','Compare a park and a garden.','Choose food for our picnic together.','Why eat outside?'],
 ['A new hobby','What do you enjoy after school or work?','Compare drawing and dancing.','Agree on a class we can both attend.','How do hobbies help people?'],
 ['Learning by doing','What did you learn recently?','Compare learning online and in person.','Plan a free practical workshop together.','Should schools teach repairs?'],
 ['Public space','Where do you meet friends?','Contrast a quiet library with a busy café.','Decide how to reuse an empty building.','Who should pay for shared spaces?'],
 ['Arts funding','Which performance has stayed with you?','Compare funding artists directly with subsidising tickets.','Agree on fair criteria for a limited grant.','Can cultural impact be measured?'],
 ['Collective memory','Which story shaped your sense of place?','Contrast a personal memoir with a state archive as testimony.','Negotiate how to exhibit two conflicting accounts.','When does selection become distortion?']
];
