'use strict';
// Store only round identifiers and answer indices. Rebuild the audio from the local bank.
const Studio=(()=>{
 const stress=[
  ['I need a new umbrella.', 'um|brel|la',1],
  ['The hotel is near the station.', 'ho|tel',1],
  ['Please remember to call.', 're|mem|ber',1],
  ['Can you open the window?', 'win|dow',0],
  ['We have a meeting tomorrow.', 'to|mor|row',1],
  ['This is a difficult question.', 'dif|fi|cult',0],
  ['I enjoy learning English.', 'en|joy',1],
  ['It was a wonderful evening.', 'won|der|ful',0],
  ['She made an important point.', 'im|por|tant',1],
  ['The train arrives at eleven.', 'e|lev|en',1]
 ];
 const gaps=[
  ['We arrived ___ the airport at noon.','Use a preposition.','We arrived at the airport at noon.'],
  ['I’ve lived here ___ 2020.','Give the starting point.','I’ve lived here since 2020.'],
  ['Could I ___ your pen for a minute?','Ask to use it and give it back.','Could I borrow your pen for a minute?'],
  ['If I ___ you, I’d wait.','Give advice with a conditional.','If I were you, I’d wait.'],
  ['We ran ___ of milk this morning.','There was none left.','We ran out of milk this morning.'],
  ['She looks forward to ___ you.','Use a form of “meet”.','She looks forward to meeting you.'],
  ['By Friday, I’ll ___ finished the book.','Use the future perfect.','By Friday, I’ll have finished the book.'],
  ['I wish I ___ brought my coat.','Express regret about the past.','I wish I had brought my coat.']
 ];
 const changes=[
  ['The train was late.','Make it a question.','Was the train late?'],
  ['I walk to work every day.','Say what happened yesterday.','I walked to work yesterday.'],
  ['Send me the file.','Make a polite request with “could”.','Could you send me the file?'],
  ['Our team wrote the report.','Start with “The report”.','The report was written by our team.'],
  ['It was raining. We went out.','Join the ideas with “although”.','Although it was raining, we went out.'],
  ['The bag is too heavy for me to lift.','Use “so … that”.','The bag is so heavy that I can’t lift it.'],
  ['I last saw her in May.','Start with “I haven’t”.','I haven’t seen her since May.'],
  ['I missed the bus because I left late.','Imagine the opposite with “If I had”.','If I had left earlier, I would have caught the bus.']
 ];
 const names={gap:'Speak in the blank',change:'Change the sentence',stress:'Word stress'};
 const banks={gap:gaps,change:changes,stress};
 const bird=()=>'<svg class="songbird" aria-hidden="true" viewBox="0 0 96 88" fill="none">'+
  '<path d="M34 71l-4 9m22-9 2 9M23 80h12m13 0h13" stroke="currentColor" stroke-linecap="round" stroke-width="4"/>'+
  '<path fill="var(--teal)" d="M4 49q14 2 20-17C31 2 72 0 79 31c10 56-66 59-75 18"/>'+
  '<path fill="var(--accent-dot)" d="M38 68C35 45 56 34 78 39q1 21-20 29-10 4-20 0"/>'+
  '<path class="wing" fill="var(--lime)" d="M46 37Q37 24 12 52q26 14 34-15"/>'+
  '<g class="blink"><circle cx="62" cy="28" r="9" fill="var(--on-dark)"/><circle cx="64" cy="28" r="5" fill="var(--dark)"/><circle cx="66" cy="26" r="1.6" fill="var(--on-dark)"/></g>'+
  '<path class="beak" fill="var(--accent-dot)" d="M77 29l16 6-15 6Z"/></svg>';
 const strip=(first=false)=>'<button class="studioStrip" data-a="'+(first?'studioIntro':'studioOpen')+'">'+bird()+
  '<span><b>'+(first?'Meet Pip, your practice guide':'Speaking studio')+'</b><small>'+(first?'Try a listening game before you record.':'Listening, dictation and speaking drills')+'</small></span>'+ic('right')+'</button>';
 const drills=Exercises31(names,banks,emphasis);
 const draft=()=>state.journal.learning31?.draft;
 const gameTitles={match:'Sound match',odd:'Odd sound out'};
 function resume(){
  const d=draft();
  if(!d)return '';
  const title=readRound(d)?gameTitles[d.kind]+' · Round '+(d.n+1)+' of 5':drills.resumeTitle(d);
  return title?list(line('Continue practice',title,'play','studioResume')):'';
 }
 function gameLine(kind,info,icon){
  const events=(state.journal.learning31?.events||[]).filter(e=>e.kind===kind);
  const last=events.filter(e=>e.score!=null).pop();
  const stat=last?'Last game · '+last.score+' of 5':events.length?events.filter(e=>e.correct).length+' of '+events.length+' matched':info;
  return line(gameTitles[kind],stat,icon,'studioGame',kind);
 }
 function hub(){
  sheet('Speaking studio',resume()+drills.adaptive()+section('Live coaching')+list(
   line('Pronunciation coach','Listen, repeat & tongue twisters with Gemini Live','sound','studioLive','1'))+
   section('Sound games')+list(
   gameLine('match','Listen and choose the word','ear')+gameLine('odd','Find the different word in a trio','shuffle'))+
   drills.menu()+btn('studioIntro','Meet Pip','link','arrow'));
 }
 const token=s=>String(s).toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,'');
 function emphasis(s){
  const entry=stress.find(([sentence])=>sentence===s);
  if(!entry)return esc(s);
  const [,parts,strong]=entry,word=parts.replaceAll('|','');
  return esc(s).replace(word,'<span class="syllables" aria-label="'+word+'">'+parts.split('|').map((part,i)=>i===strong?'<strong>'+part+'</strong>':part).join('·')+'</span>');
 }
 let round;
 function intro(){
  sheet('Meet Pip','<div class="studioLead">'+bird()+'<p>Start by listening. I’ll say one of two words. Pick the one you hear, then try saying it yourself.</p></div>'+
   '<small>No microphone needed for the game. Recording starts only when you choose Record.</small>',
   btn('studioGame','Try a practice round','btn','sound','intro')+btn('chooseLevel','Choose my level','btn alt')+btn('dismiss','Skip for now','link'));
 }
 function readRound(d){
  if(!d||!['match','odd'].includes(d.kind))return null;
  const {kind,n,score,pair,side,key,answer,played}=d,odd=kind==='odd';
  const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  if(!valid(n,4)||!valid(pair,pairs21.length-1)||[4,6].includes(pair)||!valid(side,1)||
    !(odd?valid(key,2):key===side)||typeof played!=='boolean'||
    (answer!=null&&(!played||!valid(answer,odd?2:1)))||!Number.isInteger(score)||!valid(score-(answer===key?1:0),n))return null;
  return {kind,n,score,pair,side,key,answer,played};
 }
 function sequenceFor({pair,key,kind,side}){
  return kind==='odd'?[0,1,2].map(i=>pairs21[pair][i===key?side:1-side]):[pairs21[pair][side]];
 }
 function saveRound(next,event=null){
  const finished=next.n===4&&next.answer!=null;
  if(next.kind!=='intro'&&!Learning31.record(event,finished?null:next))return false;
  round=next;
  gameView();
  return true;
 }
 function game(kind,n=0,score=0,target){
  if(!['match','odd','intro'].includes(kind))return;
  // Avoid ambiguous TTS for "live" and accents that merge "coat" and "caught".
  const pool=pairs21.map((_,i)=>i).filter(i=>i!==4&&i!==6&&(!n||i!==round.pair));
  const pair=pool.includes(target)?target:pool[Math.floor(Math.random()*pool.length)];
  const side=Math.random()<.5?0:1,key=kind==='odd'?Math.floor(Math.random()*3):side;
  saveRound({kind,n,score,pair,side,key,played:false});
 }
 function gameView(){
  const {kind,n,score,pair,side,key,answer,played}=round,sequence=sequenceFor(round);
  const intro=kind==='intro',odd=kind==='odd',done=answer!=null,correct=answer===key,last=intro||n===4;
  const pairWords=pairs21[pair],options=odd?['First','Second','Third']:pairWords.slice(0,2);
  sheet(intro?'Your first round':odd?'Odd sound out':'Sound match',
   '<div class="studioLead '+(played&&!done?'listening':'')+'">'+bird()+'<div>'+eyebrow(intro?'Listen · Choose · Repeat':'Round '+(n+1)+' of 5')+
   '<p>'+(odd?'Which of the three sounds is different?':'Which word did you hear?')+'</p></div></div>'+
   btn('studioPlay',played?'Listen again':'Play sound','btn alt','sound')+
   (played&&!done?'<div class="studioOptions">'+options.map((s,i)=>btn('studioPick',esc(s),'soft','',i)).join('')+'</div>':'')+
   (done?'<div class="studioAnswer" role="status"><b>'+(correct?'That’s right.':'Listen for the contrast.')+' '+esc(options[key])+'</b><p>'+esc(sequence.join(' · '))+'</p><small>'+esc(pairWords[4])+'</small></div>'+
     '<div class="tools">'+[0,1].map(i=>btn('studioHear',esc(pairWords[i]),'soft','sound',i)).join('')+'</div>'+
     (!intro?'<p>'+score+' of '+(n+1)+' matched</p>':''):''),
   (done?btn('studioNext',intro?'Choose my level':last?'Play again':'Next round','btn','arrow')+
    btn('studioSay','Practise “'+esc(pairWords[side])+'”','btn alt','mic')+
    btn('studioGameLive','Compare with Gemini Live','link','sound'):'')+btn('studioOpen','All activities','link'));
 }
 // A note belongs to one specific occurrence. Never derive sound judgments from captions.
 function words(r){
  if(r?.mode!=='shadow'||!r.ai?.usable||!r.ai.shadow||r.textReview20||r.flagged||!r.text||!r.ai.word_notes?.length)return [];
  const notes=r.ai.word_notes;
  let end=0;
  return r.text.trim().split(/\s+/).slice(0,48).map((word,i)=>{
   const candidates=notes.filter(n=>n.index===String(i+1));
   const n=candidates[0];
   if(candidates.length!==1||!token(word)||token(n.word)!==token(word)||!n.heard||
      !['clear','retry'].includes(n.status)||/\b(unclear|uncertain|inaudible|cannot tell|not audible)\b/i.test(n.heard))
    return {word,status:'uncertain'};
   const from=Number(n.start_ms),to=Number(n.end_ms);
   const timing=/^\d+$/.test(n.start_ms)&&/^\d+$/.test(n.end_ms)&&from>=end&&to-from>=60&&to-from<=1600&&to<=Math.min(180,r.seconds)*1000;
   if(timing)end=to;
   const ipa=value=>typeof value==='string'&&/^[a-zɑ-ʯθðŋɡæøœçɪʊɛəɜʌɔːˈ̃]{1,5}$/u.test(value);
   const contrast=timing&&n.status==='retry'&&ipa(n.expectedIPA)&&ipa(n.heardIPA)&&n.expectedIPA!==n.heardIPA&&n.cue?
    {sound:{expected:n.expectedIPA,heard:n.heardIPA,cue:n.cue}}:{};
   return {word,status:n.status,heard:n.heard,...contrast,...(timing?{from,to}:{})};
  });
 }
 const labels={clear:'Clear',retry:'Try again',uncertain:'Unassessed'};
 function evidence(r){
  const rows=words(r);
  if(!rows.length)return '';
  return section('Word by word')+box('<small>Gemini audio estimates · Tap a word for the listening note.'+
   (r.text.trim().split(/\s+/).length>48?' Showing the first 48 words.':'')+'</small>'+
   '<div class="wordNotes">'+rows.map(({word,status},i)=>btn('studioWord','<b>'+esc(word)+'</b><small>'+labels[status]+'</small>','wordNote '+status,'',i)).join('')+'</div>');
 }
 function detail(i){
  const note=words(item)[i];
  if(!note)return;
  const timed=note.to!=null;
  const pair=note.sound&&typeof pairs21!=='undefined'?pairs21.findIndex(p=>
   (p[2]===note.sound.expected&&p[3]===note.sound.heard)||(p[3]===note.sound.expected&&p[2]===note.sound.heard)):-1;
  const target=pair<0?-1:2*pair+Number(pairs21[pair][3]===note.sound.expected);
  sheet(note.word,eyebrow(labels[note.status])+'<p>'+esc(note.heard||'There wasn’t enough audio evidence for this word. Try the whole line again.')+'</p>'+
   (note.sound?'<p><b>Estimated sound</b> /'+esc(note.sound.heard)+'/ → /'+esc(note.sound.expected)+'/</p><p>'+esc(note.sound.cue)+'</p>':'')+
   (timed?'<small>Estimated location · '+(note.from/1000).toFixed(2)+'–'+(note.to/1000).toFixed(2)+' s</small>':'')+
   '<div class="tools">'+btn('studioReference','Hear word','soft','sound',i)+
   (canPlay(item)?btn('studioClip',timed?'Replay snippet':'Play full take','soft','play',i):'')+'</div>',
   (target>=0?btn('choosePhone21','Check /'+esc(note.sound.expected)+'/ against /'+esc(note.sound.heard)+'/ offline','btn alt','sound',target):'')+
   btn('studioRetry','Retry in context','btn','mic')+
   btn('studioIsolate','Practise just this word','btn alt','mic',i)+
   btn('studioWordLive','Practise word with Gemini Live','link','sound',i)+btn('dismiss','Back to words','link'));
 }
 function say(text){clearSound();send('speak',{text})}
 function action(a,v){
  if(!a.startsWith('studio'))return false;
  if(a==='studioResume'){
   const d=draft(),saved=readRound(d);
   if(saved){round=saved;gameView()}else drills.resume(d);
   return true;
  }
  if(a==='studioDue'&&/^(match|odd)-\d+$/.test(v)){
   const [kind,index]=v.split('-');game(kind,0,0,+index);return true;
  }
  switch(a){
   case 'studioOpen':clearSound();hub();break;
   case 'studioIntro':intro();break;
   case 'studioGame':game(v);break;
   case 'studioPlay':
    if(round&&(round.played||saveRound({...round,played:true})))say(sequenceFor(round).join('. ')+'.');
    break;
   case 'studioPick':
    if(round?.played&&round.answer==null&&/^[012]$/.test(v)&&(round.kind==='odd'||+v<2)){
     const correct=+v===round.key,score=round.score+(correct?1:0);
     saveRound({...round,score,answer:+v},{kind:round.kind,key:String(round.pair),correct,hinted:false,time:Date.now(),...(round.n===4?{score}:{})});
    }
    break;
   case 'studioHear':say(pairs21[round.pair][+v]);break;
   case 'studioSay':startPhone21(round.pair*2+round.side);break;
   case 'studioGameLive':
    if(round){const pairWords=pairs21[round.pair];hide();clearSound();startVoice28(2,pairWords[0]+' and '+pairWords[1]);}
    break;
   case 'studioWordLive':{
    const n=words(item)[+v];if(n){hide();clearSound();startVoice28(1,token(n.word));}
    break;
   }
   case 'studioLive':
    if(/^[0-4]$/.test(String(v||''))){hide();clearSound();startVoice28(Number(v));return true;}
    return drills.action(a,v);
   case 'studioNext':
    if(round?.answer==null)break;
    clearSound();
    if(round.kind==='intro'){hold=null;levelPicker()}
    else if(round.n===4)game(round.kind);
    else game(round.kind,round.n+1,round.score);
    break;
   case 'studioWord':detail(+v);break;
   case 'studioReference':{
    const n=words(item)[+v];if(n)say(n.word);break;
   }
   case 'studioClip':{
    const n=words(item)[+v];if(!n||!canPlay(item))break;
    clearSound();
    send('play',{id:item.id,...(n.to<=180000?{from21:n.from,to21:n.to}:{position:Math.max(0,(n.from||0)-120)})});break;
   }
   case 'studioIsolate':{
    const n=words(item)[+v];if(!n)break;
    const word=token(n.word);
    begin('shadow',{seconds:15,override:{heading:'Word practice',parent:item.id,
     prompt:'Repeat the word three times. Leave a short pause between tries.',
     text:[word,word,word].join('. ')+'.',hint:[],question:'',prep:0,slot:-1}});
    break;
   }
   case 'studioRetry':if(words(item).length)retry();break;
   default:return drills.action(a,v);
  }
  return true;
 }
 return {action,strip,emphasis,bird,evidence,words,selfCheck:drills.selfCheck,resume,visual:drills.visual,completed:drills.completed};
})();
