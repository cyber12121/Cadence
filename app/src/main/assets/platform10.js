'use strict';
// Versioned content only. Never interpret pack fields as HTML, scripts, settings,
// AI system instructions, network addresses or provider credentials.
function field10(x,n){
 if(typeof x!=='string'||!x.trim()||x.length>n||/[\u0000-\u0008\u000b-\u001f\u202a-\u202e\u2066-\u2069]/.test(x))throw Error();
 return x.trim();
}
function parsePack10(raw){
 if(raw?.format!=='cadence-pack-1'||!Array.isArray(raw.items)||!raw.items.length||raw.items.length>100)throw Error();
 const title=field10(raw.title,60),seen=new Set();
 const items=raw.items.map(q=>{
  if(!C.levels.includes(q?.level)||!['quiz','scene','phrase','listen','grammar'].includes(q.type))throw Error();
  const row={type:q.type,level:q.level,prompt:field10(q.prompt,180)};
  if(seen.has(row.prompt.toLowerCase()))throw Error();
  seen.add(row.prompt.toLowerCase());
  if(q.type==='phrase'||q.type==='listen')row.text=field10(q.text,q.type==='phrase'?100:800);
  if(q.type==='quiz'||q.type==='grammar'){
   if(!Array.isArray(q.options)||q.options.length<2||q.options.length>4||!Number.isInteger(q.key)||q.key<0||q.key>=q.options.length)throw Error();
   row.options=q.options.map(o=>field10(o,140));
   if(new Set(row.options.map(o=>o.toLowerCase())).size!==row.options.length)throw Error();
   row.key=q.key;row.why=field10(q.why,350);
   if(q.type==='grammar'){
    if(!Number.isInteger(q.unit)||!Murphy[q.unit-1])throw Error();
    row.unit=q.unit;
   }
  }
  return row;
 });
 return {format:'cadence-pack-1',title,items};
}
const sample10={format:'cadence-pack-1',title:'A change of plan',items:[
 {type:'phrase',level:'B1',prompt:'Explain why a project is late. Give two ways to catch up.',text:'fall behind schedule'},
 {type:'scene',level:'B2',prompt:'Your customer needs the delivery on Friday. Negotiate a partial shipment and a later date for the rest.'},
 {type:'listen',level:'B1',prompt:'Listen, then explain the change and suggest a solution.',text:'The train was supposed to leave at eight. Now it will leave at ten. The last bus from the station departs at ten thirty, before we arrive.'},
 {type:'grammar',level:'B1',prompt:'We ___ the supplier yesterday.',options:['have called','called','call'],key:1,why:'Yesterday gives a finished past time.',unit:5},
 {type:'quiz',level:'B2',prompt:'Which reply acknowledges the impact before proposing a solution?',options:['Our van failed.','I know this disrupts your plans. Could we split the delivery?','Please reschedule.'],key:1,why:'It recognises the problem for the customer and asks about an alternative.'},
 {type:'quiz',level:'C1',prompt:'Which line avoids a firm promise while giving a useful forecast?',options:['It should arrive by noon, subject to customs clearance.','It will arrive at noon.','There are no guarantees.'],key:0,why:'Should signals an expectation and the final phrase states the condition.'},
 {type:'quiz',level:'C2',prompt:'A colleague says “That timeline is certainly ambitious” and hesitates. Which reply checks the implication without presuming intent?',options:['So you oppose it.','Thanks for supporting me.','Are there particular assumptions you would like us to revisit?'],key:2,why:'The question invites clarification without treating hesitation as proof.'}
]};
function studio10(v={},restore=false){
 if(v==null)v={};
 const packs=[];
 for(const raw of Array.isArray(v.packs)?v.packs:[]){
  if(packs.length>=12)throw Error();
  const p=parsePack10(raw);
  if(packs.some(q=>q.title===p.title))throw Error();
  const tests=[];
  for(const t of Array.isArray(raw.tests)?raw.tests.slice(0,80):[]){
   if(!Number.isFinite(t?.time)||t.time<=0||t.time>Date.now()+86400000||!Array.isArray(t.rows)||!t.rows.length||t.rows.length>100)continue;
   if(!t.rows.every(r=>Number.isInteger(r?.i)&&Number.isInteger(r.a)&&p.items[r.i]?.options?.[r.a])||new Set(t.rows.map(r=>r.i)).size!==t.rows.length)continue;
   tests.push({time:t.time,rows:t.rows.map(({i,a})=>({i,a}))});
  }
  packs.push({...p,tests});
 }
 const prompt=typeof v.prompt==='string'?v.prompt.trim().slice(0,360):'';
 return {packs,exams:examHistory10(v.exams),prompt,enabled:!restore&&!!prompt&&v.enabled===true,auto:!restore&&v.auto===true,
  target:[60,75,80,90,100].includes(v.target)?v.target:80,
  batch:[4,8,12,20].includes(v.batch)?v.batch:8,
  liveDay:cap8(v.liveDay),textDay:cap8(v.textDay),
  freeModel:freeId10(v.freeModel)?v.freeModel:'openrouter/free'};
}
const freeId10=s=>s==='openrouter/free'||typeof s==='string'&&s.length<=160&&/^[\w.-]+\/[\w.-]+:free$/.test(s)&&!s.includes('..')&&!/^(sk-|nvapi-|AIza)/i.test(s);
function saveStudio10(patch){
 const old=state.studio;
 state.studio={...old,...patch};
 if(!persist()){state.studio=old;return false}
 return true;
}
function options10(){
 const v=state.studio;
 return fold('prefs10','Tutor preferences',v.enabled?'Custom teaching preferences on':'Teaching style and practice targets',
 '<label>Instructions for ordinary Live calls and text reviews<textarea maxlength="360" id="teaching10" rows="3" placeholder="Use examples from travel. Ask me to rephrase vague answers.">'+esc(v.prompt)+'</textarea></label>'+
 '<small>When enabled, this text is shared with approved providers even when tutor memory is off. Leave out private information. Exam prompts and marking rules stay fixed.</small>'+
 selectField('enabled10','Share these instructions',{no:'Off',yes:'On'},v.enabled?'yes':'no')+
 selectField('batch10','Pack questions per practice test',{4:'4',8:'8',12:'12',20:'20'},v.batch)+
 selectField('target10','Practice target for packs',{60:'60%',75:'75%',80:'80%',90:'90%',100:'100%'},v.target)+
 btn('preferences10','Save preferences','btn alt','tick'),'settings');
}
function livePreferences10(){
 const s=state.studio;
 return (s.enabled?fold('shared10','Teaching preferences','Included with this call','<p>'+esc(s.prompt)+'</p>','book'):'')+
 (state.journal.brain.notes.length?relevant10(profile(),liveTask.own?.title||C.scenes[state.goal][liveScene]):'');
}
function retention10(a){
 return section('Local restore points')+
 selectField('keep10','Days with a saved copy',{0:'Off',3:'Last 3 active days',7:'Last 7 active days'},a.keep||0)+
 '<small>Uses the same passphrase as your automatic file. Reducing retention, stopping automatic backup, clearing data or restoring deletes older local copies. Keep an external backup too.</small>'+
 btn('retain10','Update retention','link')+
 String(a.dates||'').split(',').filter(s=>/^\d{8}$/.test(s)).map(d=>line(d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6),'Unlock and review','lock','restore10',d)).join('');
}
function diagnostics10(){
 let d={};try{d=JSON.parse(D.diagnostics?.()||'{}')}catch(e){}
 const v=state.studio;
 return fold('health10','Connection and device checks','Microphone, storage and model access',
 (d.sdk?dataLine('Android API',d.sdk)+dataLine('Microphone',!d.audio?'Unavailable':d.mic?'Permission granted':'Permission needed')+dataLine('Speech engine',d.tts?'Ready':'Initialising or unavailable')+
 dataLine('Space available',d.space+' MB'):'')+
 ['live','google','nvidia','free'].map(k=>line(k==='live'?'Gemini Live':providerName(k),selectedModel(k)||'Choose model','bolt','testModel',k)).join('')+
 '<small>Send a test to check latency or use Import models to refresh your catalogue. Access and quotas depend on the provider.</small>'+
 selectField('auto10','Refresh when choosing a model',{no:'Manual',yes:'Automatic with saved key'},v.auto?'yes':'no')+
 btn('catalog10','Save discovery choice','link')+
 btn('free10','Prefer OpenRouter Free','btn alt')+
 '<small>Sets OpenRouter Free for text, clears fallbacks and switches off paid recording requests. Google Live has its own quota.</small>','bolt');
}
const thinking10=[
 ['Describe what you see','Pick something close by. Describe its shape, use and one detail without naming it.','drill'],
 ['Find another way','Explain the idea to a child, then to a specialist. Avoid the words in the original.','upgrade','The deadline is flexible.'],
 ['Tell a story','Connect three things into a story with a change of plan.','drill','A wet ticket · an open door · a familiar voice'],
 ['Define a word','Describe the idea without using the word itself. Give an example and a counterexample.','drill','Trust'],
 ['Think aloud','Compare two routes home. Explain your decision as you make it. Change one assumption and decide again.','drill'],
 ['Listen and respond','Listen once. Reply with a solution, a reason and a question.','retell','Our venue is unavailable this weekend. We can meet online tomorrow or wait until next month. The speaker is only free tomorrow.']
];
const stories10=[
 ['A new job',['Interview with a small design firm. Ask about the role and negotiate one priority.','The firm makes an offer. Negotiate a start date and explain a trade-off.','It is your first day. Explain the agreement to your new team.','A deadline moves forward. Lead a client meeting and defend a compromise.']],
 ['A community project',['Meet a neighbour. Decide what to grow in a shared garden.','The budget is cut. Negotiate with the council.','Two volunteers disagree. Mediate and agree on responsibilities.','Present the outcome at a public meeting. Handle a sceptical question diplomatically.']],
 ['A difficult journey',['A ferry is cancelled. Agree on an alternative with your travel companion.','The hotel cannot honour your booking. Make a polite request.','Explain the new arrangements to another traveller who missed your message.','Ask a manager for a fair resolution, acknowledging the limits of their responsibility.']]
];
const validEpisode10=e=>Number.isInteger(e?.story)&&Number.isInteger(e?.step)&&!!stories10[e.story]?.[1][e.step];
const cleanEpisode10=e=>({story:e.story,step:e.step,choice:typeof e.choice==='string'?e.choice.trim().slice(0,80):''});
function journey10(story){
 const log=learningState().log;
 const last=log.find(r=>r.episode?.story===story&&r.episode.choice&&validEpisode10(r.episode));
 return {step:last?(last.episode.step+1)%stories10[story][1].length:0,last};
}
function storyActivities(){
 return fold('series10','Story practice','Continue a fictional conversation across sessions',
  '<small>Save your decision after each episode. Only the scene and your chosen summary carry forward to the next conversation.</small>'+
  stories10.map(([title,scenes],i)=>line(title,'Episode '+(journey10(i).step+1)+' of '+scenes.length,'chat','story10',i)).join(''),'chat')+
 fold('think10','Think in English','Six spontaneous speaking exercises',thinking10.map(([title],i)=>line(title,'Speak without preparation','mic','think10',i)).join(''),'mic');
}
function packActivities(){
 return fold('packs10','Learning packs',state.studio.packs.length+' installed · add topics and tests',
 btn('file10','Open a JSON pack','btn alt','book')+btn('example10','Try a sample pack','link')+
 '<small>Choose a downloaded file or a document from your drive. Use packs from sources you trust. Practice marks stay separate from level checks.</small>'+
 state.studio.packs.map((p,i)=>line(p.title,p.items.length+' activities','book','pack10',i)).join(''),'book');
}
function openStory10(story){
 const [name,scenes]=stories10[story],{step,last}=journey10(story);
 const scene=scenes[step]+(C.levels.indexOf(state.level)>=4?' Explore a subtle objection.':'');
 const context=step?' Previous decision: '+last.episode.choice:'';
 sheet(name,eyebrow('Episode '+(step+1))+'<p>'+esc(scene)+'</p>'+(context?'<div class="quote">'+esc(context)+'</div>':'')+
 '<small>Continue to preview this fictional scene. Gemini receives the scene and decision only if you start a call. You can record solo offline.</small>',btn('episode10','Preview scene','btn','arrow',story));
}
function episodeSetup10(){
 return '<p>'+esc(liveTask.text||'Your first episode')+'</p><small>After your session, save one decision to continue the story.</small>'+
 '<div class="tools">'+btn('solo','Record solo offline','soft','mic')+btn('live','Switch scenario','soft','arrow')+'</div>'+callOptionsFold24();
}
function episodeReport10(r){
 if(!validEpisode10(r.episode)||r.flagged||r.time<=state.journal.since)return '';
 if(r.mode==='live'?(r.participation?.words||0)<5:r.voice<5)return '<small>Give a longer answer to continue this story.</small>';
 return box(eyebrow(stories10[r.episode.story][0])+(r.episode.choice?'<p>'+esc(r.episode.choice)+'</p>':'<p>What did you agree on?</p>')+
 btn('decision10',r.episode.choice?'Edit decision':'Save a decision','btn alt','book'));
}

let packDraft10=null,quiz10=null;
function previewPack10(raw){
 packDraft10=null;
 try{
  if(raw.length>256000)throw Error();
  const p=parsePack10(JSON.parse(raw));
  if(state.studio.packs.some(x=>x.title.toLowerCase()===p.title.toLowerCase()))return toast('This pack is already installed.');
  if(state.studio.packs.length>=12)return toast('Remove a pack before adding another.');
  packDraft10=p;
  sheet('Review pack','<h2>'+esc(p.title)+'</h2>'+dataLine('Activities',p.items.length)+
   '<small>Stored with your progress. Your tutor settings stay unchanged. Check the content before using a pack with AI.</small>'+
   '<details><summary>Preview contents</summary>'+p.items.map(q=>'<p><b>'+esc(q.level+' · '+q.type)+'</b> '+esc(q.prompt)+'</p><small>'+esc(q.text||q.options?.join(' · ')||'')+'</small>').join('')+'</details>',
   btn('install10','Install pack','btn','tick')+btn('dismiss','Cancel','link'));
 }catch(e){toast('Invalid pack. Choose a cadence-pack-1 JSON file up to 256 KB.')}
}
function packResult10(p,t){
 const hits=t.rows.filter(r=>p.items[r.i].key===r.a).length;
 return {hits,score:Math.round(100*hits/t.rows.length)};
}
function packMenu10(i){
 const p=state.studio.packs[i];if(!p)return;
 const tasks=p.items.map((q,k)=>q.options?'':line(q.level+' · '+q.type,q.prompt,q.type==='scene'?'chat':'mic','task10',i+'-'+k)).join('');
 const n=p.items.filter(q=>q.options).length;
 sheet(esc(p.title),(n?dataLine('Keyed questions',n)+dataLine('Target',state.studio.target+'%')+
 '<small>New questions come first, followed by earlier mistakes. A repeat is marked as practice.</small>'+
 btn('quiz10','Start practice test','btn','flag',i):'')+tasks+
 (p.tests.length?section('Recent attempts')+p.tests.slice(0,5).map((t,j)=>line(fmt(t.time),packResult10(p,t).score+'% · Review answers','book','past10',i+'-'+j)).join(''):'')+
 btn('removePack10','Remove pack','link negative','',i));
}
function quizPack10(i){
 return i===-1?benchmarkPack10(state.studio.exams):state.studio.packs[i];
}
function startQuiz10(i,level){
 const p=quizPack10(i),seen=new Map();
 for(const t of p.tests)if(t.time>state.journal.since)for(const r of t.rows)if(!seen.has(r.i))seen.set(r.i,p.items[r.i].key===r.a?2:1);
 if(i===-1)for(const n of state.journal.brain.seen)if(!seen.has(n))seen.set(n,1);
 const ids=p.items.map((q,i)=>({i,w:seen.get(i)||0,delta:Math.abs(C.levels.indexOf(q.level)-C.levels.indexOf(state.level)),rand:Math.random()}))
  .filter(x=>p.items[x.i].options&&(!level||p.items[x.i].level===level)).sort((a,b)=>a.w-b.w||a.delta-b.delta||a.rand-b.rand).slice(0,level?4:state.studio.batch);
 if(!ids.length)return;
 quiz10={i,ids,rows:[]};drawQuiz10();
}
function drawQuiz10(){
 const {i,ids,rows}=quiz10,p=quizPack10(i);
 const id=ids[rows.length],q=p.items[id.i];
 if(i===-1&&!state.journal.brain.seen.includes(id.i)){
  const seen=state.journal.brain.seen;
  seen.push(id.i);
  if(!persist()){seen.pop();quiz10=null;hide();return}
 }
 const order=q.options.map((_,k)=>k);
 for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]}
 sheet('Practice test',eyebrow(q.level+' · '+(rows.length+1)+' / '+ids.length+' · '+(id.w?'Repeat':'New'))+'<h2>'+esc(q.prompt)+'</h2>'+
 order.map(k=>btn('answer10',esc(q.options[k]),'btn alt option10','',rows.length+'-'+k)).join('')+
 '<small>Closing leaves this test without saving your answers.</small>');
}
function reviewQuiz10(i,j){
 const p=quizPack10(i),t=p.tests[j],{hits,score}=packResult10(p,t);
 sheet('Test review',eyebrow(esc(p.title))+'<h2>'+hits+' / '+t.rows.length+' correct</h2>'+
 (i===-1?dataLine(p.items[t.rows[0].i].level,t.repeat?'Repeated practice':'First attempt'):dataLine('Current target '+state.studio.target+'%',score>=state.studio.target?'Reached':'Keep practising'))+
 t.rows.map(r=>{
  const q=p.items[r.i];
  return '<div class="target10">'+pil(q.key===r.a?'Correct':'Review')+'<p>'+esc(q.prompt)+'</p>'+
   dataLine('Your answer',q.options[r.a])+(q.key===r.a?'':dataLine('Answer key',q.options[q.key]))+
   '<p>'+esc(q.why)+'</p>'+(q.unit?btn('unitExercises','Murphy · Unit '+q.unit,'link','book',q.unit):'')+'</div>';
 }).join(''),i===-1?btn('dismiss','Done','btn alt'):btn('pack10','Back to pack','btn alt','book',i));
}
function platformAction10(a,v){
 const s=state.studio;
 if(a==='benchmark10')startQuiz10(-1,v);
 else if(a==='benchReview10')reviewQuiz10(-1,+v);
 else if(a==='preferences10'){
  const prompt=$('teaching10').value.trim().slice(0,360);
  if(/(?:AIza|nvapi-|sk-or-|sk-proj-)/.test(prompt))return toast('Remove API keys from your instructions.');
  if(saveStudio10({prompt,enabled:!!prompt&&$('enabled10').value==='yes',target:+$('target10').value,batch:+$('batch10').value})){
   render(false);toast('Tutor preferences saved.');
  }
 }else if(a==='catalog10'){
  if(saveStudio10({auto:$('auto10').value==='yes'})){render(false);toast('Discovery preference saved.')}
 }else if(a==='free10'){
  sheet('Use OpenRouter Free?','<p>This sets the free text router, removes report fallbacks and turns off paid recording requests. Google Live keeps its own model and quota.</p>',btn('setFree10','Apply','btn','tick')+btn('dismiss','Cancel','link'));
 }else if(a==='setFree10'){
  const old=state;
  state={...state,studio:{...s,freeModel:'openrouter/free'},reportProvider:'free',reportFallbacks:[],allowCredits:false};
  if(!persist()){state=old;return true}
  hide();render(false);
 }else if(a==='retain10')send('retention',{days:+$('keep10').value});
 else if(a==='restore10'){
  transferring=true;
  sheet('Opening restore point','<p>Enter the passphrase for the saved copy.</p>');send('localRestore',{id:v});
 }else if(a==='think10'){
  const [heading,task,mode,text='']=thinking10[+v];
  const level=C.levels.indexOf(state.level);
  begin(mode,{seconds:level<2?90:60,override:{heading,text,hint:[],prep:0,prompt:task+(level<2?' Use short sentences.':level>3?' Change register halfway through without losing your point.':' Give one specific detail.')}});
 }else if(a==='story10')openStory10(+v);
 else if(a==='episode10'){
  const story=+v,{step,last}=journey10(story),scene=stories10[story][1][step]+(C.levels.indexOf(state.level)>=4?' Explore a subtle objection.':'');
  startConversation({episode:{story,step,choice:''},scene,seconds:180});
  liveTask.text=step?'Previous decision: '+last.episode.choice:'';
  shareCall=false;render();
 }else if(a==='decision10'&&item?.episode){
  sheet('Story decision','<label>Fictional decision or unresolved problem<textarea id="choice10" maxlength="80" rows="3">'+esc(item.episode.choice)+'</textarea></label><small>Saves this session to Progress. You can review the decision before using it again.</small>',btn('saveDecision10','Save and continue later','btn','tick'));
 }else if(a==='saveDecision10'&&item?.episode){
  const old=item.episode.choice;
  item.episode.choice=$('choice10').value.trim().slice(0,80);
  if(!(isDraft()?saveConversation():persist())){item.episode.choice=old;return true}
  hide();render(false);
 }else if(a==='file10'){
  transferring=true;sheet('Choose a pack','<p>Select a cadence-pack-1 JSON document.</p>');send('packFile');
 }else if(a==='example10')previewPack10(JSON.stringify(sample10));
 else if(a==='install10'&&packDraft10){
  if(saveStudio10({packs:s.packs.concat({...packDraft10,tests:[]})})){
   packDraft10=null;hide();render(false);packMenu10(s.packs.length);
  }
 }else if(a==='pack10')packMenu10(+v);
 else if(a==='task10'){
  const [i,j]=v.split('-').map(Number),q=s.packs[i].items[j];
  if(q.type==='scene')startConversation({scene:q.prompt,seconds:180});
  else begin(q.type==='listen'?'retell':'vocab',{seconds:120,override:{heading:s.packs[i].title,text:q.text,prompt:q.prompt,hint:[]}});
 }else if(a==='quiz10')startQuiz10(+v);
 else if(a==='past10')reviewQuiz10(...v.split('-').map(Number));
 else if(a==='answer10'&&quiz10){
  const [n,answer]=v.split('-').map(Number),{i,rows,ids}=quiz10;
  if(n!==rows.length||!quizPack10(i).items[ids[n].i].options[answer])return true;
  rows.push({i:ids[n].i,a:answer});
  if(rows.length===ids.length){
   const tests=[{time:Date.now(),rows,repeat:ids.some(x=>x.w)},...quizPack10(i).tests].slice(0,i===-1?500:80);
   const patch=i===-1?{exams:tests}:{packs:s.packs.map((p,j)=>j===i?{...p,tests}:p)};
   if(!saveStudio10(patch)){rows.pop();return true}
   quiz10=null;render(false);reviewQuiz10(i,0);
  }else drawQuiz10();
 }else if(a==='removePack10'){
  sheet('Remove pack?','<p>Removes this pack and its test attempts. Saved speaking sessions remain in History.</p>',btn('dropPack10','Remove','btn danger','',v)+btn('dismiss','Keep','link'));
 }else if(a==='dropPack10'){
  if(saveStudio10({packs:s.packs.filter((_,i)=>i!==+v)})){hide();render(false)}
 }else return false;
 return true;
}
