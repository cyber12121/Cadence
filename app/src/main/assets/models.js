'use strict';
const NV_MODEL='nvidia/nemotron-3-ultra-550b-a55b';
const roles={
 free:{field:'freeModel',label:'OpenRouter · Free text',base:'openrouter/free'},
 captions:{field:'captionModel',label:'Live captions for practice',base:LIVE_MODEL},
 transcription:{field:'transcriptionModel',label:'Saved recording transcription',base:''},
 live:{field:'liveModel',label:'Google · Live voice',base:LIVE_MODEL},
 google:{field:'googleText',label:'Gemini · Text reports',base:''},
 nvidia:{field:'nvidiaModel',label:'NVIDIA · Text reports',base:NV_MODEL}
};
const catalog={google:[],nvidia:[],free:[]};
const capability=role=>role==='captions'?'live':['google','transcription'].includes(role)?'text':role;
const audioRole=role=>role==='captions'||role==='transcription';
// Older profiles shared these two choices. Copy each once so future changes are independent.
function transcriptionSettings(source){
 const live=source.captionModel??source.liveModel;
 const saved=source.transcriptionModel??source.googleText;
 return {captionModel:validId('captions',live)?live:LIVE_MODEL,
         transcriptionModel:validId('transcription',saved)?saved:''};
}
const providerFor=role=>['free','nvidia'].includes(role)?role:'google';
const validId=(role,id)=>role==='free'?freeId10(id):typeof id==='string'&&!id.includes('..')&&!/^(sk-|nvapi-|AIza)/i.test(id)&&
 (role==='nvidia'?/^[a-zA-Z0-9][\w./:-]{1,159}$/:/^[a-zA-Z0-9][\w.-]{1,159}$/).test(id);
const selectedModel=role=>role==='free'?state.studio.freeModel:state[roles[role].field]||roles[role].base;
const audioCoachModel=()=>selectedModel('transcription')||selectedModel('google');
const MAX_FALLBACKS=8;
function validFallbacks(list){
 if(!Array.isArray(list))return [];
 const out=[],seen=new Set();
 for(const item of list){
  if(!item||typeof item!=='object')continue;
  const provider=item.provider;
  if(!['google','nvidia','free'].includes(provider))continue;
  const model=provider==='free'?'openrouter/free':typeof item.model==='string'?item.model.trim().replace(/^models\//,''):'';
  if(provider!=='free'&&!validId(provider,model))continue;
  const key=provider+':'+model;
  if(seen.has(key))continue;
  seen.add(key);
  out.push({provider,model});
  if(out.length>=MAX_FALLBACKS)break;
 }
 return out;
}
let picker=null;
function modelPanel(role){
 const m=roles[role],id=selectedModel(role);
 return '<div class="modelPanel">'+eyebrow(m.label)+'<b class="modelId">'+esc(id||'Optional · No model selected')+'</b>'+
 '<div class="tools">'+btn('pickModel','Choose model','soft','book',role)+
 (id&&(role==='nvidia'?nvidiaReady:googleReady)?btn('testModel','Test connection','soft','bolt',role):'')+'</div></div>';
}
function openModels(role,test=false){
 if(!Object.prototype.hasOwnProperty.call(roles,role))return;
 picker={role,fallback:false,test,id:selectedModel(role),prompt:'Say hello and give me one English practice question.',query:'',result:'',error:''};
 drawPicker();
 if(!test&&state.studio.auto&&hasKey(providerFor(role)))pickerAction('importModels');
}
function openFallbackModels(provider='nvidia'){
 const role=['google','nvidia','free'].includes(provider)?provider:'nvidia';
 const id=role==='free'?'openrouter/free':selectedModel(role)||roles[role].base||'';
 picker={role,fallback:true,test:false,id,prompt:'Say hello and give me one English practice question.',query:'',result:'',error:''};
 drawPicker();
}
function drawPicker(){
 const p=picker,fb=!!p.fallback,isFree=fb&&p.role==='free',m=isFree?{label:'OpenRouter Free',base:'openrouter/free'}:roles[p.role],nv=p.role==='nvidia',hasApiKey=p.role==='free'?ready:nv?nvidiaReady:googleReady;
 const audio=audioRole(p.role);
 const imported=!isFree&&catalog[providerFor(p.role)].length>0;
 const providerTabs=fb?'<div class="reportOptions" role="group" aria-label="Fallback provider">'+
  ['google','nvidia','free'].map(id=>'<button data-a="fallbackProvider" data-v="'+id+'" aria-pressed="'+(p.role===id)+'">'+providerName(id)+'</button>').join('')+'</div>':'';
 const feedback=p.error?issue22(p.error):p.result?
  '<div class="probeAnswer" role="status">'+eyebrow((audio?'Sample transcript':'Reply')+' · '+p.ms+' ms')+'<b class="modelId">'+esc(p.tested)+'</b>'+(p.reported?'<small>Provider returned · '+esc(p.reported)+'</small>':'')+'<p class="transcript">'+esc(p.result)+'</p></div>':'';
 sheet(fb?'Add fallback model':m.label,
  providerTabs+
  (fb?'':'<small>Active · '+esc(selectedModel(p.role)||'None')+'</small>')+
  (isFree?'<b class="modelId">openrouter/free</b><small>OpenRouter selects a free model automatically when this fallback runs.</small>'+
   (hasApiKey?'':'<div class="tools">'+btn('pickerKey','Add OpenRouter key','soft','lock')+'</div>'):
  '<div class="tools">'+(hasApiKey?btn('importModels','Import models','soft','refresh'):btn('pickerKey','Add API key','soft','lock'))+
  btn('defaultId',m.base?'Use default':'Clear selection','soft')+'</div>'+
  (imported?'<label>Search models<input id="modelSearch" autocomplete="off" placeholder="Search imported models" value="'+esc(p.query)+'"></label>'+
  '<div id="modelMatches"></div>':'')+
  '<label>Model ID<input id="candidate" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="167" value="'+esc(p.id)+'" placeholder="Choose or type a model ID"></label>'+
  '<small>'+(p.role==='captions'?'For Surprise Me and other recorded exercises. Choose a Live model with input captions.':p.role==='transcription'?'Choose a Gemini model that accepts audio files (for Surprise Me, Shadowing and transcription). A Text label alone does not guarantee audio support.':p.role==='live'?'Voice calls require Live audio, captions and tools. The test uses a text prompt with the microphone off.':p.role==='free'?'Use openrouter/free or a model ID ending in :free. Requests require zero prompt and completion token prices.':nv?'Type any NVIDIA model ID (such as moonshotai/kimi-k2-instruct or nvidia/nemotron-3-ultra-550b-a55b) or import from NVIDIA.':'Choose a text generation model. Voice calls keep their own model.')+'</small>'+
  (hasApiKey?'<details class="testPanel"'+(p.test||feedback?' open':'')+'><summary>Test connection</summary>'+(audio?
  '<small>Send the built-in “Good morning” sample to Google. Your microphone stays off. This may use paid quota.</small>'+btn('probeModel','Test with sample','btn alt','bolt'):
  '<label>Test prompt<textarea id="probeText" rows="2" maxlength="600">'+esc(p.prompt)+'</textarea></label>'+
  '<small>Only this prompt and a short reply instruction are sent. Tests may use quota or incur charges.</small>'+
  btn('probeModel','Send test','btn alt','bolt'))+'</details>':''))+feedback,
  btn('applyModel',fb?'Add fallback model':audio?(p.role==='transcription'&&!p.id?'Clear transcription model':'Save transcription model'):p.role==='live'?'Save voice model':p.role==='google'&&!p.id?'Clear Google text model':'Save report model','btn','tick'));
 if(imported)matches();
 if(p.test&&!feedback)$('layer').querySelector?.('.testPanel')?.scrollIntoView({block:'nearest'});
 if(feedback)$('layer').querySelector?.('.sheet')?.scrollTo(0,99999);
}
function matches(){
 const p=picker,all=catalog[providerFor(p.role)],q=p.query.trim().toLowerCase();
 const found=all.filter(x=>(x.id+' '+x.name).toLowerCase().includes(q));
 const score=x=>p.role==='nvidia'?0:x[capability(p.role)]?0:x.known?2:1;
 found.sort((a,b)=>score(a)-score(b)||a.id.localeCompare(b.id));
 p.matches=found;
 $('modelMatches').innerHTML=all.length?'<small>'+found.length+' of '+all.length+' models · Access and price vary</small><div class="catalog">'+
 found.map((x,i)=>'<button data-a="chooseId" data-v="'+i+'"><b>'+esc(x.id)+'</b><small>'+esc([x.name,x.live?'Live':'',x.text?'Text':'',x.known&&!x.live&&!x.text?'Other capability':''].filter(Boolean).join(' · '))+'</small></button>').join('')+'</div>':'<small>Import from your provider or enter an ID below.</small>';
}
function readPicker(){
 const p=picker;
 if($('candidate'))p.id=$('candidate').value.trim().replace(/^models\//,'');
 p.prompt=$('probeText')?.value?.trim()??p.prompt;
 p.query=$('modelSearch')?.value??'';
 p.test=!!$('layer').querySelector?.('.testPanel')?.open;
 p.result=p.error='';
}
function pickerAction(a,v){
 if(!picker)return;
 const p=picker;
 readPicker();
 if(a==='pickerKey'){hide();send(p.role==='nvidia'?'nvidiaKey':p.role==='free'?'key':'googleKey');return}
 if(a==='fallbackProvider'&&p.fallback&&['google','nvidia','free'].includes(v)){
  p.role=v;p.id=v==='free'?'openrouter/free':selectedModel(v)||roles[v].base||'';
  p.query='';p.result='';p.error='';drawPicker();return;
 }
 if(a==='chooseId'){
  const row=p.matches[+v];if(!row)return;
  p.id=row.id;
  if(!p.fallback&&!audioRole(p.role)&&row.known&&!row[capability(p.role)]&&(row.live||row.text)){
   p.role=row.live?'live':'google';toast('Switched to '+roles[p.role].label);
  }
  drawPicker();return;
 }
 if(p.fallback&&p.role==='free'&&a==='applyModel'){
  const list=validFallbacks(state.reportFallbacks);
  if(list.some(x=>x.provider==='free'&&x.model==='openrouter/free')){p.error='OpenRouter Free is already in your fallback list.';drawPicker();return}
  if(list.length>=MAX_FALLBACKS){p.error='You can add up to '+MAX_FALLBACKS+' fallback models.';drawPicker();return}
  const old=state.reportFallbacks;
  state.reportFallbacks=[...list,{provider:'free',model:'openrouter/free'}];
  if(!persist()){state.reportFallbacks=old;return}
  picker=null;hide();render(false);toast('Fallback model added.');return;
 }
 if(a==='defaultId'){p.id=roles[p.role].base;drawPicker();return}
 const endpoint=p.role==='free'?'freeModels':p.role==='nvidia'?'testNvidia':'googleModels';
 if(a==='importModels'){
  p.wait='list';showBusy('Importing models');send(endpoint,{catalog:true});return;
 }
 const row=catalog[providerFor(p.role)].find(x=>x.id===p.id);
 if(!(a==='applyModel'&&!p.fallback&&['google','transcription'].includes(p.role)&&!p.id)&&!validId(p.role,p.id))p.error='Enter a valid model ID, without an API key or URL.';
 else if(row?.known&&!row[capability(p.role)])p.error='This option can’t handle this task. Pick a different model from the list.';
 else if(a==='probeModel'&&!audioRole(p.role)&&!p.prompt)p.error='Type a test prompt first.';
 if(p.error){drawPicker();return}
 if(a==='applyModel'){
  if(p.fallback){
   const list=validFallbacks(state.reportFallbacks);
   if(list.some(x=>x.provider===p.role&&x.model===p.id)){p.error='This fallback model is already in your list.';drawPicker();return}
   if(list.length>=MAX_FALLBACKS){p.error='You can add up to '+MAX_FALLBACKS+' fallback models.';drawPicker();return}
   const old=state.reportFallbacks;
   state.reportFallbacks=[...list,{provider:p.role,model:p.id}];
   if(!persist()){state.reportFallbacks=old;return}
   picker=null;hide();render(false);toast('Fallback model added.');return;
  }
  if(p.role==='free'){
   if(!saveStudio10({freeModel:p.id}))return;
   picker=null;hide();render(false);toast('Free model saved.');return;
  }
  const field=roles[p.role].field,old=state[field];
  state[field]=p.id;
  if(!persist()){state[field]=old;return}
  picker=null;hide();render(false);
  if(page==='setup'&&p.role==='captions')return chooseCloud20();
  if(page==='report'&&p.role==='transcription'&&p.id){
   const liveAudio=item&&item.mode==='live'&&!item.check&&!item.mock&&item.esl23?.kind!=='grammar';
   if(!audioRequest20&&canPlay(item)&&(['topic','shadow'].includes(item.mode)||liveAudio)&&!target21(item.phone21))return askGoogleAudio();
   return askAudio20();
  }
  if(page==='report'&&['google','nvidia'].includes(p.role)&&p.id&&item&&!item.ai?.usable&&transcriptReady20(item)&&state.reportProvider===p.role){
   return reviewConsent(p.role);
  }
  toast('Model selection saved.');return;
 }
 p.test=true;p.wait='reply';p.start=Date.now();p.tested=p.id;
 if(p.role==='captions'){
  const sample=D.captionSample?.();
  if(!sample)return pickerDone('error','The sample recording is unavailable.');
  startLive(true,p.id,'',sample);
 }else if(p.role==='transcription'){
  showBusy('Testing recording transcription');send('googleModels',{model:p.id,captionSample:true});
 }else if(p.role==='live')startLive(true,p.id,p.prompt);
 else {showBusy('Testing '+p.id);send(endpoint,{model:p.id,prompt:p.prompt})}
}
function pickerDone(kind,v){
 const p=picker;
 if(!p?.wait)return;
 busy='';p.wait='';
 if(p.preset&&kind!=='modelList'){picker=null;sheet('Import failed',issue22(v||'Try again later.'),btn('recommended22','Back','btn'));return}
 if(kind==='modelList'){
  const rows=v.rows.filter(x=>validId(p.role,x.id));
  catalog[providerFor(p.role)]=rows;p.query='';
  if(providerFor(p.role)==='google')googleImported=true;
  if(p.preset){picker=null;recommended22();return}
  if(!rows.length)p.error='No model IDs returned. Enter an ID manually.';
 }else if(kind==='modelAnswer'&&v.model===p.tested&&v.answer){
  p.reported=v.reported||'';p.result=v.answer;p.ms=Math.max(0,Date.now()-p.start);
 }else p.error=typeof v==='string'?v:'No visible reply. Check model access and try again.';
 drawPicker();
}
document.addEventListener('input',e=>{
 if(!picker)return;
 if(e.target.id==='modelSearch'){picker.query=e.target.value;matches()}
 if(e.target.id==='candidate'||e.target.id==='probeText')$('layer').querySelector?.('.probeAnswer')?.remove();
});

// Local preset only. Existing tests, calls and report consent remain separate.
const googlePreset22={liveModel:LIVE_MODEL,captionModel:LIVE_MODEL,transcriptionModel:'gemini-3.1-flash-lite',googleText:'gemini-3.1-flash-lite',reportProvider:'google'};
let googleImported=false,testedLive='';
function googleChoices(){
 const patch={};
 const rows=['live','captions','transcription','google'].map(k=>{
  const field=roles[k].field,id=googlePreset22[field];
  const available=!(googleImported||catalog.google.length)||catalog.google.some(m=>m.id===id&&(!m.known||m[capability(k)]));
  if(available)patch[field]=id;
  return dataLine(roles[k].label,(selectedModel(k)||'Unset')+' → '+(available?id:id+' unavailable · unchanged'));
 });
 if(patch.googleText)patch.reportProvider='google';
 return {patch,rows};
}
function recommended22(){
 sheet('Recommended settings',
  (googleReady?btn('importPreset','Import models','soft','refresh'):btn('googleKey','Add Google API key','soft','lock'))+
  '<p>Review before applying. Available text defaults select Gemini for reports. Import first to check availability.</p>'+
  googleChoices().rows.join('')+
  '<small>Saving sends nothing. Availability and charges depend on your Google account. You can change each choice in Settings.</small>',
  btn('applyRecommended22',googleReady?'Use these settings':'Use settings and add key','btn','tick')+btn('dismiss','Cancel','link'));
}
function applyRecommended22(){
 const prior={};
 for(const k of Object.keys(googlePreset22))prior[k]=state[k];
 Object.assign(state,googleChoices().patch);
 if(!persist()){Object.assign(state,prior);return}
 hide();render(false);
 if(!googleReady)send('googleKey');
 else toast('Google settings saved.');
}
function connectionAdvice22(detail){
 if(/quota|429|limit reached/i.test(detail))return 'The usage limit was reached. Wait and try later, or check your provider limits.';
 if(/declined|no access|403|401|model ID|API access|key and model/i.test(detail))return 'The service refused the request. Check your key and test the selected model in Settings.';
 if(/disconnect|timed out|network|could not reach|connection lost/i.test(detail))return 'Connection lost. Check your internet and try again.';
 if(/could not read the live|unreadable|compatibility|readable report|incomplete coaching/i.test(detail))return 'The reply could not be read. Try again, then test the model in Settings if this continues.';
 return '';
}
function issue22(detail){
 const advice=connectionAdvice22(detail);
 return '<p class="problem" role="alert">'+esc(advice||detail)+'</p>'+
  (advice?'<details class="issue22"><summary>Details</summary><small>'+esc(detail)+'</small></details>':'');
}
