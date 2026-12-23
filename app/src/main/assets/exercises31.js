'use strict';
// Prompts, examples and illustrations stay on device. The recorder uses its usual consent flow.
function Exercises31(names,banks,emphasis){
 const catalog={
  listen:['Listening levels','Hear a short scene and answer a question','ear'],
  dictation:['Dictation','Write what you hear, then compare','book'],
  picture:['Picture description','Describe a scene and predict what happens next','target'],
  rapid:['Rapid response','Reply in ten seconds','bolt'],
  story:['Continue the story','Carry a detail from one episode into the next','book'],
  life:['Real-life situations','Practise a request and handle a complication','chat'],
  debate:['Debate both sides','Defend a position and answer an objection','scale'],
  link:['Connected speech','Link words, then shadow phrase by phrase','sound'],
  sound:['Mouth and tongue guide','See the shape, listen and try a sound','mic'],
  stress:[names.stress,'Find the strong syllable, then shadow','mic'],
  gap:[names.gap,'Complete a thought aloud','chat'],
  change:[names.change,'Say it a different way','refresh']
 };
 for(const [k,[name]] of Object.entries(catalog))names[k]=name;
 // Level is a prompt label only. The same audio supports listening for meaning and dictation.
 const clips=[
  ['A1','My red bag is on the bus.','Where is the bag?',1,'At home','On the bus','At school'],
  ['A1','We have milk but no bread.','What do we need?',2,'Milk','Rice','Bread'],
  ['A2','The shop closes at six on Fridays.','When does the shop close on Friday?',0,'At six','At five','At seven'],
  ['A2','I usually walk, but today I took the train.','How did the speaker travel today?',2,'On foot','By car','By train'],
  ['B1','Please call before you come over. The doorbell is broken.','Why should you call?',1,'To get directions','To announce your arrival','To arrange a repair'],
  ['B1','I left the lights on so you could find the house.','What was the speaker trying to do?',0,'Help a visitor','Read a book','Check a lamp'],
  ['B2','The hall is free on Tuesday, provided we finish by noon.','What is the condition?',2,'Start after lunch','Pay in advance','Leave by midday'],
  ['B2','Despite the rain, the match went ahead after a brief delay.','What happened to the match?',1,'It was cancelled','It started late','It ended early'],
  ['C1','Had the survey included commuters, the figures might have told a different story.','What concern is implied?',0,'The sample was incomplete','The survey was too long','Travel costs rose'],
  ['C1','Far from settling the dispute, the apology gave both sides fresh grounds for complaint.','What did the apology achieve?',2,'A truce','An explanation','Further disagreement'],
  ['C2','The board welcomed the plan in principle, which is often its most gracious way of shelving an idea.','What does the speaker suspect?',1,'Funds are available','Action is unlikely','The board is divided'],
  ['C2','For all its painstaking detail, the account is curiously silent on who stood to benefit.','What does the speaker question?',0,'A significant omission','The amount of detail','The cost of publication']
 ];
 const shapes=[
  ['θ','thin','Rest the tip lightly between your teeth. Let air flow out without a buzz.','M22 47Q50 40 83 45Q101 48 115 44L113 52Q84 58 55 70L22 76Z',8,25],
  ['l','light','Touch the ridge just behind your top teeth. Let air pass around the sides.','M22 50Q57 59 76 30Q87 21 91 30Q90 51 56 70L22 76Z',12,27],
  ['ɹ','right','Lift the front of your tongue near the ridge without touching it. Round your lips a little.','M22 51Q47 36 75 43Q89 33 88 45Q82 62 52 70L22 76Z',13,17],
  ['iː','sheep','Raise the front of your tongue. Keep your lips spread and your jaw nearly closed.','M22 49Q60 20 80 39Q94 50 98 54Q66 58 54 70L22 76Z',6,33],
  ['uː','pool','Raise the back of your tongue. Bring your lips forward into a small circle.','M22 38Q42 21 64 38Q82 54 98 54Q60 65 54 70L22 76Z',12,12],
  ['æ','bad','Lower your jaw and keep your tongue low and forward. Leave the lips unrounded.','M22 58Q60 49 97 57Q80 67 54 70L22 76Z',20,27]
 ];
 const guides=[
  'Think. | Think it through.',
  'Look left. | Leave the light on.',
  'Turn right. | Run round the park.',
  'Green leaves. | Three sheep sleep.',
  'Blue shoes. | Move to the pool.',
  'Black bag. | Pack a snack.'
 ];
 Object.assign(banks,{
  listen:clips,dictation:clips,sound:guides,
  link:[
   ['Pick it up | and put it away.','Carry the final consonant into the next vowel. Try “pick‿it‿up”.'],
   ['Turn off the light | on your way out.','Join “turn‿off” and keep the vowel in “the” light.'],
   ['I asked for a cup | of hot tea.','Link “cup‿of” and keep “of” short.'],
   ['Can I have | an apple, please?','Try “can‿I” and “an‿apple” with no break inside each pair.']
  ],
  picture:[
   ['Describe the boats and the sky. Where might the smaller boat be going?','Use near, behind and beyond.'],
   ['What is happening at the bus stop? What might the traveller do next?','Mention the weather and two colours.']
  ],
  rapid:[
   ['Tea or coffee?','Choose one and give a reason.'],['You are late. What do you say?','Apologise and explain.'],
   ['Can we meet at six?','Suggest a different time.'],['What was the best part of today?','Name one specific moment.'],
   ['Someone offers you a lift.','Decline politely.'],['Your train has been cancelled.','Ask for an alternative.']
  ],
  story:[
   ['A blue envelope lands on your doorstep. It has your name but no stamp. Who sent it?','Name a character and describe one clue.'],
   ['The blue envelope contains a map. Bring back the character and clue from the opening. Where does the map lead?','Use “as soon as” to connect two events.'],
   ['At the place on the map, you find another blue envelope. Why was the first one sent?','Use your earlier clue to explain the ending.']
  ],
  life:[
   ['Your soup arrives cold. Ask for help. The waiter says the kitchen is closed.','Make a polite request and propose a solution.'],
   ['A parcel was delivered to the wrong flat. The courier asks for proof.','Explain the mix-up and offer a way to verify it.'],
   ['Your manager needs a report today, but one team has yet to send its figures.','Negotiate an interim update and a deadline.']
  ],
  debate:[
   ['Should the city centre be car-free?','Give a reason, acknowledge a delivery driver’s concern and respond.'],
   ['Should all meetings be optional?','Argue for flexibility, then defend one exception.'],
   ['Should libraries lend tools as well as books?','Weigh community benefit against cost and give a verdict.']
  ]
 });
 const variants={
  gap:[['at'],['since'],['borrow','use'],['were','was'],['out'],['meeting'],['have'],['had']],
  change:[['Was the train running late?'],['Yesterday I walked to work.'],['Could you please send me the file?','Could you send the file to me?'],
   ['The report was written by the members of our team.'],['We went out although it was raining.'],['The bag is so heavy that I cannot lift it.'],
   ['I haven’t seen her since last May.'],['If I had left on time, I wouldn’t have missed the bus.']]
 };
 const isClip=k=>k==='listen'||k==='dictation';
 const isShadow=k=>['stress','sound','link'].includes(k);
 const isForm=k=>k==='gap'||k==='change';
 const levels=['A1','A2','B1','B2','C1','C2'];
 const events=()=>state.journal.learning31?.events||[];
 const draft=()=>state.journal.learning31?.draft;
 function menu(){
  function group31(label,keys){
   return section(label)+list(keys.map(k=>line(...catalog[k],'studioLesson',k)).join(''));
  }
  return group31('Pronunciation',['sound','link','stress'])+
   group31('Sentence drills',['gap','change'])+group31('Speaking prompts',['picture','rapid','story','life','debate']);
 }
 function adaptive(){
  const kinds=['gap','change'];
  const scored=events().filter(e=>kinds.includes(e.kind)&&typeof e.correct==='boolean');
  const last=scored.slice(-1)[0];
  const k=last&&(!last.correct||last.hinted)?last.kind:kinds[(kinds.indexOf(last?.kind)+1)%kinds.length];
  const delta=Learning31.difficulty(k);
  const level=Math.min(5,Math.max(0,levels.indexOf(state.level)+delta));
  const offset=isClip(k)?level*2:Math.round(level*(banks[k].length-2)/5);
  const recent=scored.filter(e=>e.kind===k).slice(-1)[0];
  const i=offset+(recent?.key===String(offset)?1:0);
  return list(line('Adaptive drill',names[k]+' · '+(delta<0?'More support':delta>0?'Stretch practice':'At your pace'),'bolt','studioLesson',k+'-'+i));
 }
 function art(k,i){
  const svg=(w,h,label,content)=>'<svg class="ex31Art" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+content+'</svg>';
  if(k==='picture'){
   const boat=(x,y,n)=>'<g transform="translate('+x+' '+y+') scale('+n+')"><path fill="var(--dark)" d="M0 0h72L56 15H12zM36 0h3v-59h-3z"/><path fill="var(--on-dark)" d="M2-6h30v-48z"/><path fill="var(--accent-dot)" d="M42-43v37h26z"/></g>';
   return i===0?svg(320,168,'Two sailing boats, a large one in front and a smaller one near an island under the setting sun.',
    '<rect width="320" height="168" fill="#ffd5a5"/><circle cx="238" cy="54" r="34" fill="#f7825d"/><path fill="#448a7b" d="M112 106q40-39 77-36t69 12q25-43 62-36v60Z"/><path fill="#62bdb8" d="M0 94h320v74H0Z"/><path stroke="#fff2d4" stroke-width="4" d="M221 104h41m-33 13h27m-51 29h42M19 132h38m93 8h25"/>'+boat(159,95,.64)+boat(43,120,1.32)):
    svg(320,168,'A traveller with an orange umbrella waits in the rain by a bus stop. A green bus approaches.',
    '<rect width="320" height="168" fill="#a4c6d0"/><path stroke="#d6f3f2" stroke-width="74" stroke-dasharray="2 17" d="M0 56L320 112"/><path fill="#41555d" d="M0 133h320v35H0Z"/><rect x="169" y="52" width="144" height="79" rx="15" fill="#14725d"/><path fill="#e8ffff" d="M176 70h32v31h-32zm44 0h37v31h-37zm46 0h37v31h-37z"/><path fill="#fff1ae" d="M176 113h18v9h-18z"/><g fill="#19354a"><circle cx="201" cy="131" r="14"/><circle cx="282" cy="131" r="14"/><circle cx="56" cy="86" r="10"/><path d="M44 100h24v21H44zm3 20h6v21h-6zm12 0h6v21h-6zM114 29h4v112h-4zM74 56h3v52h-3z"/></g><circle cx="116" cy="32" r="14" fill="#fff"/><path fill="#e36b25" d="M19 74q38-57 77 0z"/>');
  }
  if(k!=='sound')return '';
  const [ipa,word,cue,tongue,ry,rx]=shapes[i];
  return svg(230,94,'Side view of the tongue in orange and front view of the lips. '+cue,
   '<path fill="#ccede4" d="M0 0h230v94H0z"/><path fill="#174c47" d="M22 78V45Q50 10 98 26L110 36H98V54h11Q95 69 56 70L34 82Z"/><path fill="#fff" d="M86 24l14 4-1 12H88zM91 52h10v8H89z"/>'+
   '<path fill="#fa9967" d="'+tongue+'"/><path d="M136 10V84" stroke="#40867b"/><ellipse fill="#a64239" cx="182" cy="46" rx="'+(rx+8)+'" ry="'+(ry+8)+'"/><ellipse fill="#382822" cx="182" cy="46" rx="'+rx+'" ry="'+ry+'"/>');
 }
 const valid=(k,i)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(catalog,k)&&Number.isInteger(i)&&i>=0&&i<banks[k].length;
 function read(d){
  if(!d||Array.isArray(d)||!valid(d.kind,d.i)||typeof d.played!=='boolean'||typeof d.hinted!=='boolean')return null;
  return {kind:d.kind,i:d.i,played:d.played,hinted:d.hinted};
 }
 function resumeTitle(d){
  return read(d)?names[d.kind]+' · '+(d.i+1)+' of '+banks[d.kind].length:'';
 }
 function row(k,i){
  if(k==='sound')return [guides[i],shapes[i][2]];
  if(k==='stress')return [banks[k][i][0],'Lean on the underlined syllable. Keep the other syllables light.'];
  return banks[k][i];
 }
 function prompt(k,i){
  const [s,h]=row(k,i);
  if(k==='stress')return 'Repeat the sentence. Emphasize the underlined syllable.';
  if(isShadow(k))return 'Repeat the line. '+h;
  if(isForm(k))return (k==='gap'?'Fill the blank aloud. ':'Say it another way. ')+s+' '+h;
  return s+' '+h;
 }
 const textFor=(k,i)=>row(k,i)[0].replace(' | ',' ');
 function identify(r){
  if(!r||!['drill','shadow'].includes(r.mode))return null;
  for(const k of Object.keys(catalog)){
   if(isClip(k)||isShadow(k)!==(r.mode==='shadow'))continue;
   const i=banks[k].findIndex((_,n)=>r.prompt===prompt(k,n)&&(!isShadow(k)||r.text===textFor(k,n)));
   if(i!==-1)return {kind:k,i};
  }
  return null;
 }
 function visual(r){
  const found=identify(r);
  return found?art(found.kind,found.i):'';
 }
 function examples(k,i){
  const [s,,answer]=banks[k][i];
  const other=variants[k][i].map(a=>k==='gap'?s.replace('___',a):a);
  return [...new Set([answer,...other])];
 }
 function model(k,i){
  return isClip(k)?clips[i][1]:isForm(k)?banks[k][i][2]:textFor(k,i);
 }
 const tools=body=>'<div class="tools ex31Tools">'+body+'</div>';
 const all=()=>btn('studioOpen','All activities','link');
 function compare(k,i){
  return '<div class="studioAnswer"><small>One possible answer</small>'+examples(k,i).map((a,j)=>(j===1?'<small>Another way to say it</small>':'')+'<b>'+esc(a)+'</b>').join('')+
   '<p>Other answers can work too. Did you keep the meaning and use the requested form?</p></div>';
 }
 function mark(k,i){
  const id=k+'-'+i+'-';
  return tools(btn('studioMark','Yes, I did','soft','tick',id+'yes')+btn('studioMark','Needs practice','soft','refresh',id+'no'));
 }
 function selfCheck(r){
  const d=identify(r);
  if(!d)return '';
  const {kind:k,i}=d,active=read(draft());
  const next=i+1<banks[k].length?btn('studioLesson',k==='story'?'Next episode':'Next prompt','link','arrow',k+'-'+(i+1)):all();
  if(!isForm(k))return box(eyebrow(names[k])+next);
  return box(eyebrow('Compare your take')+compare(k,i)+btn('studioExample','Hear example','soft','sound',k+'-'+i)+
   (active?.kind===k&&active.i===i?mark(k,i):'')+next);
 }
 function following(k,i){
  return i+1<banks[k].length?{kind:k,i:i+1,played:false,hinted:false}:null;
 }
 function log(d,correct){
  const {kind,i,hinted}=d;
  return Learning31.record({kind,key:String(i),correct,hinted,time:Date.now()},following(kind,i));
 }
 function completed(r){
  const d=read(draft()),found=identify(r);
  if(d&&found?.kind===d.kind&&found.i===d.i&&!isForm(d.kind)&&r.voice>0&&!r.flagged)log(d,null);
 }
 function showClip(d){
  const {kind:k,i,played,hinted}=d,[level,,q]=clips[i];
  const listen=k==='listen';
  const picker=tools(levels.map((label,n)=>btn('studioLesson',label,'soft'+(label===level?' ex31Selected':''),'',k+'-'+2*n)).join(''));
  const input=listen?'<p>'+esc(q)+'</p>'+clips[i].slice(4).map((a,j)=>btn('studioAnswer',esc(a),'btn alt','',j)).join(''):
   '<label for="ex31Input">Write what you hear</label><textarea id="ex31Input" rows="3" spellcheck="false" autocorrect="off" maxlength="360"></textarea>'+
   '<small>Capital letters and punctuation don’t count. Your typed answer is discarded when you leave.</small>'+btn('studioCheck','Check wording','btn','tick');
  sheet(names[k],picker+eyebrow(level+' · Clip '+(i%2+1)+' of 2')+
   '<p>'+(listen?'Listen for meaning.':'Listen for each word.')+'</p>'+playback(played?(hinted?'Slow replay used':'Replay'):'Play clip')+
   (played?input:''),footer(d));
 }
 function playback(label){
  return tools(btn('studioModel',label,'soft','sound')+btn('studioSlow','Play slowly','soft','clock'));
 }
 function footer(d){
  const back=isClip(d.kind)||isShadow(d.kind)?btn('dismiss','Done','link'):all();
  return (following(d.kind,d.i)?btn('studioSkip','Next prompt','link','arrow'):btn('studioFinish','End activity','link'))+back;
 }
 function show(d){
  const {kind:k,i,hinted}=d;
  if(isClip(k))return showClip(d);
  const [s,h]=row(k,i),shadow=isShadow(k),form=isForm(k);
  const parts=s.split(' | ');
  const chunks=parts.length>1?'<small>Echo each phrase, then the whole line.</small>'+tools(parts.map((phrase,j)=>btn('studioPhrase',esc(phrase),'soft','sound',j)).join('')):'';
  const extra=k==='sound'?eyebrow('/'+shapes[i][0]+'/ · '+shapes[i][1])+art(k,i)+btn('choosePhone21','Compare “'+shapes[i][1]+'”','link','ear',[16,15,14,1,5,3][i]):art(k,i);
  const example=hinted&&form?compare(k,i)+mark(k,i):'';
  sheet(names[k],eyebrow((k==='story'?'Episode ':'Practice ')+(i+1)+' of '+banks[k].length)+extra+
   '<div class="studioPrompt">'+(k==='stress'?emphasis(s):esc(textFor(k,i)))+'</div><p>'+esc(h)+'</p>'+
   (k==='rapid'?'<small>You have 10 seconds once recording starts.</small>':'')+chunks+example+
   (shadow||hinted?playback('Hear example'):form?btn('studioReveal','Show example','soft','book'):''),
   btn('studioRecord',shadow?'Shadow this line (ZIPA)':form?'Record my sentence':k==='rapid'?'Try a 10-second reply':'Record my response','btn','mic')+
   (!form&&!shadow?btn('studioDone','I practised aloud','link','tick'):'')+footer(d));
 }
 function update(d){
  if(d&&valid(d.kind,d.i)&&Learning31.record(null,d))show(d);
 }
 function start(k,i){
  clearSound();
  update({kind:k,i,played:false,hinted:false});
 }
 function result(d,correct,body){
  if(!log(d,correct))return;
  const {kind:k,i}=d;
  clearSound();
  sheet(names[k],'<div class="studioAnswer" role="status"><b>'+
   (correct===null?'Practice logged':correct?'Matched':'Keep practising')+'</b>'+body+'</div>',
   (isClip(k)?btn('studioShadowClip','Shadow this line (ZIPA)','btn','mic',k+'-'+i):'')+
   (following(k,i)?btn('studioLesson',k==='story'?'Next episode':'Next prompt',isClip(k)?'btn alt':'btn','arrow',k+'-'+(i+1)):'')+
   btn('studioLesson','Try again','soft','refresh',k+'-'+i)+(isClip(k)||isShadow(k)?btn('dismiss','Done','link'):all()));
 }
 function speak(text,slow){
  clearSound();send('speak',{text,...(slow?{rate:.65}:{})});
 }
 const normalize=s=>s.toLowerCase().replace(/[.,?!]/g,'').replace(/\s+/g,' ').trim();
 function action(a,v){
  if(a==='studioShadowClip'){
   const match=/^(listen|dictation)-(\d+)$/.exec(String(v||''));
   if(match&&valid(match[1],Number(match[2]))){
    const ck=match[1],ci=Number(match[2]);
    clearSound();
    begin('shadow',{seconds:30,override:{
     heading:names[ck],prompt:'Repeat the line you just heard.',text:clips[ci][1],hint:[],question:'',prep:0,slot:-1
    }});
   }
   return true;
  }
  if(['studioLesson','studioDue','studioExample'].includes(a)){
   const match=/^([a-z]+)(?:-(\d+))?$/.exec(v);
   if(!match)return true;
   const [,k,n]=match,i=n==null&&isClip(k)?Math.max(0,levels.indexOf(state.level))*2:Number(n||0);
   if(!valid(k,i))return true;
   if(a==='studioExample')speak(model(k,i));
   else start(k,i);
   return true;
  }
  const d=read(draft());
  if(!d)return false;
  const {kind:k,i}=d;
  switch(a){
   case 'studioModel':case 'studioSlow':{
    const slow=a==='studioSlow';
    if(isClip(k)&&(!d.played||slow&&!d.hinted)){
     const typed=d.played&&k==='dictation'?$('ex31Input')?.value:'';
     update({...d,played:true,hinted:d.hinted||slow});
     if(typed&&$('ex31Input'))$('ex31Input').value=typed;
    }
    speak(model(k,i),slow);
    break;
   }
   case 'studioPhrase':{
    const phrase=row(k,i)[0].split(' | ')[+v];
    if(phrase)speak(phrase,true);
    break;
   }
   case 'studioReveal':if(isForm(k))update({...d,hinted:true});break;
   case 'studioMark':{
    const id=k+'-'+i+'-';
    if(isForm(k)&&(v===id+'yes'||v===id+'no')){
     const matched=v===id+'yes';
     result(d,matched,'<p>Self-check · '+(d.hinted?'Example shown':'After recording')+'</p>');
    }else toast('This prompt is no longer active.');
    break;
   }
   case 'studioDone':if(!isForm(k)&&!isClip(k))result(d,null,'<p>Self-reported practice</p>');break;
   case 'studioAnswer':
    if(k==='listen'&&d.played&&/^[012]$/.test(v)){
     const [,line,,key]=clips[i],picked=+v;
     const rows=clips[i].slice(4).map((opt,j)=>'<li class="choiceResult33'+(j===key?' correct':'')+(j===picked?' selected':'')+'">'+esc(opt)+
      (j===picked?'<small>'+(j===key?'Your answer · Correct':'Your answer')+'</small>':j===key?'<small>Correct answer</small>':'')+'</li>').join('');
     result(d,picked===key,'<p>'+esc(line)+'</p><ul class="choiceResults33">'+rows+'</ul>');
    }
    break;
   case 'studioCheck':
    if(k==='dictation'&&d.played){
     const typed=$('ex31Input')?.value?.trim();
     if(!typed){toast('Write what you heard first.');break}
     result(d,normalize(typed)===normalize(model(k,i)),'<small>You wrote</small><p>'+esc(typed)+'</p><small>Recording</small><p>'+esc(model(k,i))+'</p>');
    }
    break;
   case 'studioSkip':clearSound();update(following(k,i));break;
   case 'studioFinish':if(Learning31.record(null,null))Studio.action('studioOpen');break;
   case 'studioRecord':
    if(!isClip(k)){
     const shadow=isShadow(k);
     begin(shadow?'shadow':'drill',{seconds:k==='rapid'?10:shadow||isForm(k)?30:90,override:{
      heading:names[k],prompt:prompt(k,i),text:shadow?textFor(k,i):'',hint:[],question:'',prep:0,slot:-1
     }});
    }
    break;
   default:return false;
  }
  return true;
 }
 return {action,menu,adaptive,visual,selfCheck,completed,resumeTitle,resume:d=>{const safe=read(d);if(safe)show(safe)}};
}
