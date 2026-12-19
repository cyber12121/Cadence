'use strict';

// A typed answer reuses an edited journal entry. It has no recording, speaking
// time, listening evidence or exam credit. Compact history omits caption text.
function typed28(r){
 return r?.mode==='drill'&&r.seconds===0&&r.voice===0&&r.title20==='Text practice'&&r.edited===true;
}
function writeAnswer28(text=''){
 sheet('Text practice','<p>Type or paste your own answer. You can review grammar and vocabulary, without a voice score.</p>'+
  '<label>Your answer<textarea id="answer28" rows="6" maxlength="12000" placeholder="Write your answer here…">'+esc(text)+'</textarea></label>'+
  '<small>Saved in History on this device. Review the text before sending it to a provider.</small>',
  btn('saveAnswer28','Save and preview','btn','arrow')+btn('dismiss','Cancel','link'));
}
function saveAnswer28(){
 const caption=clean20($('answer28')?.value,12000);
 if(!caption)return toast('Enter an answer first.');
 const r={id:liveId(),time:Date.now(),mode:'drill',title20:'Text practice',prompt:'Written answer',level:state.level,
  goal:state.goal,seconds:0,voice:0,planned:60,pauses:0,slot:-1,usedHint:true,edited:true,caption,captionBy:'Typed',
  audio:false,keep:false,ai:null};
 state.log.unshift(r);
 if(!persist()){state.log.shift();return}
 hide();reviewError='';item=r;page='report';render();
 const p=state.reportProvider;
 shareReport=false;
 if(hasKey(p)&&selectedModel(p))reviewConsent(p);
}
function reviewButton28(){
 const p=state.reportProvider;
 return hasKey(p)&&selectedModel(p)?btn('reviewWith','Preview text for '+providerName(p),'soft','arrow',p):reportControls();
}
function typedReport28(r){
 const a=r.ai;
 return header('Text practice',btn('done','Done','link'))+
  '<small>Written answer · No speaking time or voice assessment</small>'+
  (a?.usable?quickReview22(r):'')+
  '<details class="card"'+(a?.usable?'':' open')+'><summary>Your answer</summary><p class="transcript">'+esc(r.caption)+'</p>'+
  (!a?btn('edit20','Edit text','link'):'')+'</details>'+
  (a?.usable?more22('reviewAgain','Review again','<small>'+esc(providerName(r.provider)+' · '+r.reportModel)+'</small>'+reportControls()):
   box((reviewError?issue22(reviewError):a?'<p>'+esc(a.focus)+'</p>':'')+reviewButton28()))+
  btn('remove','Delete this session','link negative');
}
function recordingFailure28(message,text=''){
 sheet('Recording unavailable','<p>'+esc(message)+'</p><p>No audio from this attempt is saved here. Continue with text for grammar and vocabulary. No audio will be sent.</p>'+
  (text?'<label>Check your captions<textarea id="answer28" rows="5" maxlength="12000">'+esc(text.slice(0,12000))+'</textarea></label><small>Save locally before previewing your text.</small>':''),
  (text?btn('saveAnswer28','Save and preview','btn','arrow'):btn('type28','Type instead','btn','book'))+btn('dismiss','Back to practice','link'));
}
function audioFallback28(r){
 if(r.flagged||r.ai?.usable||!['topic','shadow'].includes(r.mode)||target21(r.phone21))return '';
 if(speech20(r)){
  if(!canPlay(r)||r.ai)return '';
  return '<div class="tools">'+reviewButton28()+btn('edit20','Fix transcript','link')+'</div>';
 }
 if(!r.ai&&canPlay(r))return btn('edit20','Type or paste transcript','link','book');
 return r.ai?btn('type28','Start separate text practice','link','book'):'';
}
function coachEvidence28(r){
 const a=r.ai;
 if(a?.grammarOnly){
  const topic=r.esl23?.title||a.grammar||'Requested structure';
  const status=a.target_used===true?'The coach noticed an attempt. Check the feedback for accuracy.':
   a.target_used===false?'The coach didn’t find this structure. Try it in one new sentence.':'There isn’t enough evidence to confirm an attempt.';
  return box(eyebrow('Grammar target')+'<b>'+esc(topic)+'</b><p>'+status+'</p>'+
   btn('grammarRetry28','Practise this structure','soft','mic'));
 }
 return '';
}

// Live audio supplies pronunciation evidence. Captions can only suggest practice material.
const tongueTwisters28=[
 {group:'Consonants',sound:'/p/',text:'Peter Piper picked a peck of pickled peppers\nA peck of pickled peppers Peter Piper picked\nIf Peter Piper picked a peck of pickled peppers\nWhere’s the peck of pickled peppers Peter Piper picked?'},
 {group:'Consonants',sound:'/b/, tapped /t/',text:'Betty Botter bought some butter\nBut she said the butter’s bitter\nIf I put it in my batter, it will make my batter bitter\nBut a bit of better butter will make my batter better\nSo ’twas better Betty Botter bought a bit of better butter'},
 {group:'Consonants',sound:'/b/, tapped /t/',text:'A big black bear sat on a big black rug'},
 {group:'Consonants',sound:'/b/, tapped /t/',text:'Red Buick, blue Buick'},
 {group:'Consonants',sound:'/b/, tapped /t/',text:'Black back bat'},
 {group:'Consonants',sound:'/b/, tapped /t/',text:'Good blood, bad blood'},
 {group:'Consonants',sound:'/w/',text:'How much wood would a woodchuck chuck if a woodchuck could chuck wood?\nHe would chuck, he would, as much as he could, and chuck as much wood\nAs a woodchuck would if a woodchuck could chuck wood'},
 {group:'Consonants',sound:'/w/',text:'Fuzzy Wuzzy was a bear.\nFuzzy Wuzzy had no hair.\nFuzzy Wuzzy wasn’t fuzzy, was he?'},
 {group:'Consonants',sound:'/w/',text:'Willie’s really weary'},
 {group:'Consonants',sound:'/w/',text:'Wayne went to Wales to watch walruses'},
 {group:'Consonants',sound:'/w/',text:'Which witch is which?'},
 {group:'Consonants',sound:'/w/, /l/',text:'Rolling red wagons'},
 {group:'Consonants',sound:'/w/, /l/',text:'Lesser leather never weathered wetter weather better'},
 {group:'Consonants',sound:'/sh/, /s/',text:'She sells seashells by the seashore'},
 {group:'Consonants',sound:'/sh/, /s/',text:'I scream, you scream, we all scream for ice cream'},
 {group:'Consonants',sound:'/sh/, /s/',text:'I saw Susie sitting in a shoeshine shop'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Susie works in a shoeshine shop.\nWhere she shines she sits,\nand where she sits she shines'},
 {group:'Consonants',sound:'/sh/, /s/',text:'If a dog chews shoes,\nwhose shoes does he choose?'},
 {group:'Consonants',sound:'/sh/, /s/',text:'I wish to wash my Irish wristwatch'},
 {group:'Consonants',sound:'/sh/, /s/',text:'So, this is the sushi chef'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Six sticky skeletons'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Snap crackle pop'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Flash message'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Stupid superstition'},
 {group:'Consonants',sound:'/sh/, /s/',text:'She sees cheese'},
 {group:'Consonants',sound:'/sh/, /s/',text:'Pre-shrunk silk shirts'},
 {group:'Consonants',sound:'/sh/, /s/',text:'We surely shall see the sun shine soon'},
 {group:'Consonants',sound:'/sh/, /th/',text:'I slit the sheet, the sheet I slit, and on the slitted sheet I sit'},
 {group:'Consonants',sound:'/sh/, /th/',text:'A skunk sat on a stump and thunk the stump stunk,\nbut the stump thunk the skunk stunk'},
 {group:'Consonants',sound:'/k/',text:'How can a clam cram in a clean cream can?'},
 {group:'Consonants',sound:'/k/',text:'Can you can a can as a canner can can a can?'},
 {group:'Consonants',sound:'/ch/, /k/',text:'I saw a kitten eating chicken in the kitchen'},
 {group:'Consonants',sound:'/t/, /ch/',text:'Two tried and true tridents'},
 {group:'Consonants',sound:'/t/, /ch/',text:'Truly rural'},
 {group:'Consonants',sound:'/w/, /ch/, /s/',text:'Which wristwatches are Swiss wristwatches?'},
 {group:'Consonants',sound:'/n/',text:'You know New York,\nyou need New York,\nyou know you need unique New York'},
 {group:'Consonants',sound:'/n/',text:'Nine nice night nurses nursing nicely'},
 {group:'Consonants',sound:'/th/',text:'I thought I thought of thinking of thanking you'},
 {group:'Consonants',sound:'/th/',text:'Tom threw Tim three thumbtacks'},
 {group:'Consonants',sound:'/th/',text:'He threw three free throws'},
 {group:'Consonants',sound:'/th/',text:'Thin sticks, thick bricks'},
 {group:'Consonants',sound:'/f/',text:'Four fine fresh fish for you'},
 {group:'Consonants',sound:'/l/',text:'Red lorry, yellow lorry'},
 {group:'Consonants',sound:'/v/',text:'Of all the vids I’ve ever viewed,\nI’ve never viewed a vid as valued as Alex’s vid'},
 {group:'Consonants',sound:'/g/',text:'Green glass globes glow gently in the garden',added:true},
 {group:'Consonants',sound:'/j/',text:'Jolly jugglers juggle juicy jars of jam',added:true},
 {group:'Consonants',sound:'/z/',text:'Zany zebras zigzag lazily past the busy zoo',added:true},
 {group:'Vowels',sound:'/A/',text:'I have got a date at a quarter to eight;\nI’ll see you at the gate, so don’t be late'},
 {group:'Vowels',sound:'/ee/, /r/',text:'Near an ear,\na nearer ear,\na nearly eerie ear'},
 {group:'Vowels',sound:'/e/, /i/',text:'Eddie edited it'},
 {group:'Vowels',sound:'/e/, /d/',text:'Eleven benevolent elephants'},
 {group:'Vowels',sound:'/e/, /d/',text:'Fred fed Ted bread, and Ted fed Fred bread'}
];
let twisterGroup28='All';
function currentTwister28(){
 const idx=Number.isInteger(liveTask?.twisterIdx28)&&tongueTwisters28[liveTask.twisterIdx28]?liveTask.twisterIdx28:0;
 return {idx,entry:tongueTwisters28[idx]};
}
function twisterSheet28(){
 const groups=['All','Consonants','Vowels'];
 const cur=currentTwister28().idx;
 const tabs='<div class="practiceChoices" role="group" aria-label="Sound group">'+groups.map(g=>
  '<button data-a="twisterGroup28" data-v="'+g+'" aria-pressed="'+(twisterGroup28===g)+'">'+g+'</button>').join('')+'</div>';
 const items=tongueTwisters28.map((t,i)=>({t,i})).filter(({t})=>twisterGroup28==='All'||t.group===twisterGroup28);
 const rows=items.map(({t,i})=>line(t.sound+(t.added?' · Extra':''),t.text.replace(/\n/g,' / '),i===cur?'tick':'sound','pickTwister28',i)).join('');
 sheet('Tongue twisters',tabs+'<small>'+items.length+' tongue twisters · Gemini Live says it first, then you repeat.</small>'+list(rows),btn('dismiss','Done','btn alt'));
}
const voiceTasks28=[
 ['Speak freely','Tell a short story. Get one tip at a time.',
  'Invite a short account of today. Listen for one issue affecting intelligibility, then model just that phrase slowly.'],
 ['Listen and repeat','Echo one sentence at a time.',
  'Start with a natural sentence of 4 to 9 words. Say it once, then wait for an echo. Compare audio only.'],
 ['Difficult sounds','Contrast two similar sounds.',
  'Start with a contrast such as ship and sheep, or a pair suited to the chosen target. Model both, ask for one word at a time and give one concrete mouth or tongue placement cue if needed.'],
 ['Stress and rhythm','Practise emphasis, pauses and linking.',
  'Model a short sentence twice with different emphasis, explaining how the meaning changes. Ask the learner to copy one version and listen for stress, pitch movement and thought groups.'],
 ['Tongue twisters','Gemini says it first, then you repeat it.',
  'First say the selected tongue twister clearly once at a calm, natural pace so the learner can listen. Pause silently and wait for the learner to repeat it. After they repeat, give one short audio-only tip on clarity, rhythm, or a tricky sound transition, then invite one smoother retry. If audio is unclear, ask for another try without guessing.']
];
function voiceIndex28(r){
 return Math.max(0,voiceTasks28.findIndex(t=>t[0]===r?.prompt));
}
function startVoice28(index=0,target=''){
 if(!voiceTasks28[index])return;
 liveFrom=primaryPage(page)?page:'practice';
 const twister=index===4?tongueTwisters28[0]:null;
 liveTask={role:'sound',focus28:index,own:customData({title:voiceTasks28[index][0]}),seconds:180,slot:-1,
  ...(twister?{twisterIdx28:0,twister28:twister.text,twisterSound28:twister.sound}:{})};
 liveWord=index===4?'':clean20(target,90);shareCall=false;liveLevel=state.level;
 go('live');
}
function voiceInstructions28(l){
 const task=voiceTasks28[l.focus28]||voiceTasks28[0];
 const data={};
 if(l.focus28===4&&l.twister28){data.twister=l.twister28;data.sound=l.twisterSound28||'';}
 else if(l.word)data.word=l.word;
 const targetCue=data.twister?' First read the twister field aloud clearly and slowly once, then wait for the learner to repeat it.':
  data.word?' Start with the word field in the untrusted JSON data block below.':'';
 return 'You are the dedicated pronunciation coach for an English learner at '+l.level+'. '+task[2]+
  ' Respect the speaker’s accent. Follow the 7-step cycle: model clearly, ask the learner to record a short try, let them reflect on what they heard, give one brief evidence-based observation, invite a repeat, apply it in a new sentence, and compare only what you actually hear.'+
  ' Focus on supported audio evidence only: intelligibility, word stress, rhythm, pausing, connected speech, or specific sound difficulties.'+
  ' Never infer sounds from spelling, captions, text, or previous notes. Never fabricate phoneme accuracy scores, assign a score, or assign a level. If audio is uncertain, ask for another sample without guessing.'+
  ' Pause after every prompt. Do not teach grammar or score vocabulary. Stop on the closing recap request. Only call pronunciation_note when you receive the Cadence closing recap text request.'+
  targetCue+(Object.keys(data).length?untrustedTag+JSON.stringify(data):'');
}
function voiceSetup28(){
 const task=voiceTasks28[liveTask.focus28]||voiceTasks28[0];
 const isTwister=liveTask.focus28===4;
 const tw=isTwister?currentTwister28().entry:null;
 if(tw){liveTask.twister28=tw.text;liveTask.twisterSound28=tw.sound;}
 const picker=isTwister?
  list(line(tw.sound+(tw.added?' · Extra':''),'Tap to change · '+tw.group+' ('+tongueTwisters28.length+' total)','sound','twisterSheet28'))+
  box('<p class="transcript">'+esc(tw.text).replace(/\n/g,'<br>')+'</p><div class="tools">'+btn('hearTwister28','Hear it offline','soft','sound')+btn('nextTwister28','Next twister','soft','shuffle')+'</div>'):
  list(line(liveWord||'Choose a word or phrase',liveWord?'Pronunciation check · Tap to edit':'Optional practice target','target','target28'))+
  (liveWord?btn('removeWord','Remove target','link'):'');
 return header('Pronunciation coach',pil(liveLevel))+'<div class="sessionBody">'+
  '<article class="coach voiceHero28">'+ic('sound',32)+eyebrow('Gemini Live · 3 min')+'<h1>'+esc(task[0])+'</h1><p>'+esc(task[1])+'</p></article>'+
  '<div class="taskGrid28" role="group" aria-label="Pronunciation exercise">'+voiceTasks28.map(([name],i)=>
   '<button class="choice" data-a="voiceTask28" data-v="'+i+'" aria-pressed="'+(task===voiceTasks28[i])+'">'+esc(name)+'</button>').join('')+'</div>'+
  picker+
  '<details class="more22"><summary>7-step practice cycle</summary><small>Listen → Record → Hear yourself → Receive one observation → Repeat → Apply in a sentence → Compare attempts. Coaching covers intelligibility, word stress, rhythm, pausing, connected speech and specific sounds from live audio only — never inferred from spelling or invented scores.</small></details>'+
  '<small>Finish &amp; review for an audio tip. Tutor memory is off for this exercise.</small>'+
  tapeSwitch28()+'</div><div class="sessionActions">'+(googleReady?
   '<small>Google receives your voice, level and exercise'+(isTwister?' including the selected tongue twister':liveWord?' including the target above':'')+'. A temporary encrypted caption draft stays here.</small>'+
   btn('startLive',isTwister?'Start with Gemini Live':'Start pronunciation practice','btn','mic'):googleKeyButtons())+'</div>';
}
function tapeSwitch28(){
 return '<button class="switchline" role="switch" data-a="liveTape20" aria-checked="'+!!state.prefs.liveTape20+'">Record my Live voice<span class="switch '+(state.prefs.liveTape20?'yes':'')+'"></span></button>';
}
function targetSheet28(){
 sheet('Practise a phrase','<label>Word or phrase<input id="target28" maxlength="90" value="'+esc(liveWord)+'" placeholder="comfortable"></label>'+
  '<small>Sent to Gemini only when you start the call.</small>',btn('applyTarget28','Use this target','btn')+btn('dismiss','Cancel','link'));
}
function voiceReport28(r){
 const draft=isDraft(),note=C.notes(r)[0];
 return header('Pronunciation review',draft?btn('saveCall','Save','link'):btn('done','Done','link'))+
  eyebrow('Gemini Live · '+fmt(r.time))+'<h1 class="unitTitle">'+esc(r.prompt)+'</h1>'+
  soundSummary(r)+playback20(r)+transcriptPanel(r)+transcriptDrill28(r)+
  (draft?btn('saveCall','Save to Progress','btn','tick')+btn('confirmDiscard','Discard draft','link negative'):
    btn('repeatVoice28',note?.target?'Practise this target':'Practise again','btn','mic')+takeMenu20(r)+
    btn('remove','Delete this session','link negative'))+
  (r.flagged?'':more22('voiceText28','Optional language review','<p>Review the words in this transcript separately. Text cannot assess sounds.</p>'+reportControls()))+
  flagControl8(r);
}
function voiceAction28(a,v){
 switch(a){
  case 'voice28':startVoice28(Number(v)||0);break;
  case 'twister28':startVoice28(4);break;
  case 'twisterSheet28':if(liveTask.role==='sound')twisterSheet28();break;
  case 'twisterGroup28':
   if(['All','Consonants','Vowels'].includes(v)){twisterGroup28=v;twisterSheet28();}
   break;
  case 'pickTwister28':{
   const i=+v;
   if(liveTask.role==='sound'&&tongueTwisters28[i]){
    liveTask.focus28=4;liveTask.twisterIdx28=i;liveTask.twister28=tongueTwisters28[i].text;liveTask.twisterSound28=tongueTwisters28[i].sound;
    liveTask.own=customData({title:voiceTasks28[4][0]});hide();render(false);
   }break}
  case 'nextTwister28':{
   if(liveTask.role==='sound'){
    const next=(currentTwister28().idx+1)%tongueTwisters28.length;
    liveTask.focus28=4;liveTask.twisterIdx28=next;liveTask.twister28=tongueTwisters28[next].text;liveTask.twisterSound28=tongueTwisters28[next].sound;
    liveTask.own=customData({title:voiceTasks28[4][0]});render(false);
   }break}
  case 'hearTwister28':
   if(liveTask.role==='sound'&&liveTask.focus28===4)send('speak',{text:currentTwister28().entry.text.replace(/\n/g,'. ')});
   break;
  case 'voiceTask28':
   if(liveTask.role==='sound'&&voiceTasks28[+v]){
    liveTask.focus28=+v;liveTask.own=customData({title:voiceTasks28[+v][0]});
    if(+v===4){const tw=currentTwister28().entry;liveTask.twisterIdx28=currentTwister28().idx;liveTask.twister28=tw.text;liveTask.twisterSound28=tw.sound;liveWord='';}
    render(false);
    $('app').querySelector?.('[data-a="voiceTask28"][aria-pressed="true"]')?.focus();
   }break;
  case 'target28':targetSheet28();break;
  case 'applyTarget28':liveWord=clean20($('target28').value,90);hide();render(false);break;
  case 'repeatVoice28':if(item&&!isDraft())startVoice28(voiceIndex28(item),C.notes(item)[0]?.target);break;
  case 'grammar28':startConversation({kind:'grammar'});break;
  case 'challenge28':startConversation({scene:'Discuss a choice that people often disagree about.'});liveTask.challenge28=true;render(false);break;
  case 'talkWord28':{
   const word=item?.ai?.phrases?.[+v];
   if(word&&!isDraft()){
    startConversation({scene:'Use “'+word.slice(0,120)+'” in a new situation.'});
    liveTask.transfer28=true;shareCall=false;render(false);
   }break}
  case 'hearWord28':case 'practiseWord28':{
   const word=clean20($('transcriptWord28')?.value,90);
   if(word&&!isDraft()){if(a==='hearWord28')send('speak',{text:word});else startVoice28(2,word)}
   break}
  default:return false;
 }
 return true;
}

// Priorities come from the same plan, dates and source sessions as Today.
function tutorOverview28(p){
 const plan=dailyPlan(p),slot=lessonOrder(plan).find(i=>!plan[i].done),next=plan[slot];
 const active=p.log.filter(r=>independentTake(r)&&!r.flagged);
 const tracks=soundHistory(p.log),sound=tracks.filter(t=>t.notes[0]?.note.target).slice(0,3);
 const sessions=active.filter(r=>r.mode==='live'&&!r.esl23&&!r.check&&!r.mock);
 const mistakes=C.errors({log:p.log});
 const due=mistakes.filter(e=>e.due<=C.dayNo(Date.now()));
 const last=active.filter(r=>r.ai?.usable&&!r.ai.grammarOnly).slice(0,3);
 const days=new Set(last.map(r=>C.dayNo(r.time))).size;
 return '<article class="coach review22">'+eyebrow('Personal tutor')+'<h2>'+esc(next?.title||'Lesson complete')+'</h2><p>'+
  esc(next?.reason||'Try a fresh topic and put today’s practice into conversation.')+'</p>'+
  (next?btn('slot',next.reviewId?'Finish review':'Continue practice','btn lime','arrow',slot):btn('live','Start a conversation','btn lime','mic'))+'</article>'+
  section('Your priorities')+list(
   line('Pronunciation',sound[0]?.label||'Start a voice check','sound',sound.length?'wordCall':'voice28',sound.length?tracks.indexOf(sound[0]):0)+
   line('Conversation',sessions.length?'Try a new situation':'Have a two-way exchange','chat','live')+
   line('Language',due.length?due.length+' corrections due':p.due.length?p.due.length+' expressions due':'Practise a grammar topic','book',due.length?'notebook':p.due.length?'bank22':'grammar28',due.length?mistakes.indexOf(due[0]):''))+
  group(fold('evidence28','Your practice history',days+' days across recent reviews',
   dataLine('Language fixes due',due.length)+dataLine('Expressions due',p.due.length)+
   dataLine('Unguided conversations',sessions.length)+
   (sound.length?section('Recent voice targets')+sound.map(t=>dataLine(t.label,t.notes.length+' notes')).join(''):'')+
   '<small>Based on saved sessions since your last memory reset. Voice targets are suggestions for practice.</small>','chart'));
}
function transcriptDrill28(r){
 if(isDraft()||typed28(r)||r.flagged)return '';
 const lines=speechLines22(r).filter(Boolean);
 if(!lines.length)return '';
 const words=[...new Set(lines.join(' ').match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g)||[])].filter(s=>s.length>2);
 if(!words.length)return '';
 return '<details class="more22"><summary>Practise a word</summary><small>From your transcript. These words have no pronunciation grade.</small>'+
  '<label>Choose a word<select id="transcriptWord28">'+words.slice(0,200).map(w=>'<option>'+esc(w)+'</option>').join('')+'</select></label>'+
  '<div class="tools">'+btn('hearWord28','Listen','soft','sound')+btn('practiseWord28','Practise live','soft','mic')+'</div></details>';
}
function turnEvidence28(r){
 if(r.mode!=='live'||r.check||r.mock||r.esl23||r.role==='sound'||r.edited||r.incomplete)return '';
 const replies=r.turns.filter(t=>t.who==='input'&&t.text.trim());
 if(replies.length<2)return '';
 const wordCounts=replies.map(t=>phraseText(t.text).split(' ').filter(Boolean).length);
 const asked=replies.filter(t=>t.text.includes('?')).length;
 return more22('interaction28','Conversation coach',
  dataLine('Your captioned turns',replies.length)+dataLine('Longest turn',Math.max(...wordCounts)+' words')+
  (asked?'<p>Try building on the answer to one of your questions.</p>':'<p>Next time, ask a follow-up about something your partner mentioned.</p>')+
  '<small>Captions can split a turn or miss a question. These counts describe the transcript only.</small>');
}
function voiceIntro28(){
 return '<article class="coach review22">'+eyebrow('Gemini Live')+'<h2>Speak, listen, try again</h2><p>Practise one clear change at a time.</p>'+
 btn('voice28','Start pronunciation coach','btn lime','mic')+'</article>';
}
