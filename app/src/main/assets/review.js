'use strict';
// A live review stays in memory until the learner saves it or requests a report.
let nvidiaReady=false,reviewProvider='',reviewError='',consent=null,unsavedReport=null;
const reportProviders={google:'Gemini',nvidia:'NVIDIA'};
const validProvider=p=>Object.prototype.hasOwnProperty.call(reportProviders,p);
const providerName=p=>reportProviders[p]||(p==='free'?'Legacy provider':'Unknown provider');
function reportOptions(){
 return '<div class="reportOptions" role="group" aria-label="Default provider for text reports">'+
  Object.entries(reportProviders).map(([id,label])=>'<button data-a="reportProvider" data-v="'+id+'" aria-pressed="'+(state.reportProvider===id)+'">'+label+'</button>').join('')+'</div>';
}
function changeReportProvider(provider){
 if(!validProvider(provider)||provider===state.reportProvider)return;
 const old=state.reportProvider;
 state.reportProvider=provider;
 if(!persist()){state.reportProvider=old;return}
 consent=null;shareReport=false;reviewError='';
 render(false);
}
function readyFallbacks(primaryProvider,primaryModel){
 const out=[],seen=new Set([primaryProvider+':'+primaryModel]);
 for(const fb of validFallbacks(state.reportFallbacks)){
  if(!hasKey(fb.provider))continue;
  const key=fb.provider+':'+fb.model;
  if(seen.has(key))continue;
  seen.add(key);
  out.push({provider:fb.provider,model:fb.model});
 }
 return out;
}
function fallbackControls(){
 const list=validFallbacks(state.reportFallbacks);
 const rows=list.map((fb,i)=>'<div class="fallbackRow">'+
  '<div class="grow"><b>'+(i+1)+'. '+esc(providerName(fb.provider))+'</b><small class="modelId">'+esc(fb.model)+'</small>'+
  (hasKey(fb.provider)?'':'<small class="problem">No '+esc(providerName(fb.provider))+' key · skipped</small>')+'</div>'+
  '<div class="fallbackActions">'+
  (i>0?'<button class="soft" data-a="moveFallbackUp" data-v="'+i+'" aria-label="Move fallback up">↑</button>':'')+
  (i<list.length-1?'<button class="soft" data-a="moveFallbackDown" data-v="'+i+'" aria-label="Move fallback down">↓</button>':'')+
  '<button class="soft" data-a="removeFallback" data-v="'+i+'" aria-label="Remove fallback">×</button>'+
  '</div></div>').join('');
 return '<div class="fallbackPanel">'+eyebrow('Fallback models (if primary fails)')+
  (list.length?'<div class="fallbackList">'+rows+'</div>':
   '<small>Optional. Add backup models (such as NVIDIA Kimi or Nemotron) to try automatically if the primary model fails.</small>')+
  (list.length<MAX_FALLBACKS?'<div class="tools">'+btn('addFallback','Add fallback model','soft','book')+'</div>':'')+
  '</div>';
}
function reportControls(inSettings=false){
 const p=state.reportProvider,id=selectedModel(p);
 const choose=btn('pickModel',id?'Change model':'Choose '+providerName(p)+' model',id?'link':'btn','book',p);
 const key=p==='google'?'googleKey':'nvidiaKey';
 const label=p==='google'?'Google':'NVIDIA';
 const setup=!hasKey(p)?btn(key,'Add '+label+' API key','btn','lock'):'';
 return reportOptions()+
  (id?'<small class="modelId">'+esc(id)+'</small>':'<p>Select a Gemini text model. Your Live voice model stays the same.</p>')+
  (inSettings?'':(reviewError?issue22(reviewError):'')+
   '<small>Text only. Review the exact text before sending.</small>')+
  (setup||(!inSettings&&id?btn('reviewWith','Review for '+providerName(p),'btn','arrow',p):''))+
  (setup&&!id?'':choose)+
  fallbackControls();
}
const hasKey=p=>p==='nvidia'?nvidiaReady:p==='google'?googleReady:false;
const isDraft=()=>page==='report'&&item?.mode==='live'&&!state.log.includes(item);
function modePicker(){
 const selected=modeKey(state.coaching);
 return '<div class="modePicker">'+eyebrow('Pronunciation coach')+
  '<div class="modes" role="group" aria-label="When to correct pronunciation">'+Object.entries(coaching).map(([key,m])=>
   '<button aria-pressed="'+(selected===key)+'" data-a="coachMode" data-v="'+key+'">'+m.tab+'</button>').join('')+
  '</div><small>'+coaching[selected].hint+'</small></div>';
}
function liveId(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
}
function cleanEsl23(raw){
 if(!raw||typeof raw!=='object'||!raw.title)return null;
 return {id:clean20(raw.id||'',80),kind:raw.kind==='grammar'?'grammar':'topic',title:clean20(raw.title,120),category:clean20(raw.category||'',80)};
}
function closeConversation(session){
 const turns=session.turns.filter(t=>t.text.trim()).map(t=>({who:t.who,text:t.text.trim()}));
 if(!turns.some(t=>t.who==='input'))return false;
 const time=session.finishedAt||Date.now();
 const {scene,level,goal,mode}=session.lesson;
 item={episode:session.lesson.episode,esl23:cleanEsl23(session.lesson.eslTopic),id:session.draftId||liveId(),time,planned:session.lesson.seconds||360,mode:'live',adaptive:!!session.lesson.adaptive,own:session.lesson.own,text:session.lesson.text||'',voiceModel:session.model||state.liveModel,level,goal,prompt:scene,coaching:mode,turns,note:session.note,
  seconds:Math.max(1,Math.round((time-(session.since||time))/1000)||1),voice:0,pauses:0,turn:0,slot:session.lesson.slot??-1,
  audio:false,keep:false,ai:null};
 if(session.lesson.prefs?.liveTape20&&session.draftId&&D.exists(session.draftId)){
  item.audio=true;item.keep=true;
 }
 if(!session.lesson.check){
  item.style=styleKey(session.lesson.prefs?.style);
  if(session.helpCount){item.helpCount=session.helpCount;item.usedHint=true}
 }
 if(session.lesson.role==='sound'||session.lesson.transfer28)item.usedHint=true;
 item.memoryUsed=!!(session.lesson.memory||session.lesson.resume);
 if(session.lesson.check){
  item.check=true;
  if(session.lesson.mock)item.mock={form:formIndex(session.lesson.form),repeat:!!session.lesson.repeat,completed:(session.part||0)+Number(hasPartAnswer(session))};
  item.audioCheck=audioEvidence(session.audioCheck);
  item.sample=checkStats(item);
 }
 if(session.lesson.role)item.role=session.lesson.role;
 if(session.revealed)item.usedHint=true;
 item.participation=checkStats(item);item.flow=speechSnapshot(session,item);item.speech=phraseStats(item);
 item.spoken=observedPhrases(item);indexCheck(item);
 checkpointItem(item);
 reviewError='';
 page='report';
 return true;
}
function saveConversation(confirmSave=false){
 const fresh=isDraft();
 if(fresh)state.log.unshift(item);
 if(persist()){
  if(fresh)forgetCheckpoint();
  const celebrated=fresh&&lessonCue(item);
  if(confirmSave&&!celebrated){feel('success');toast('Conversation saved on this phone.')}
  unsavedReport=null;return true;
 }
 if(fresh)state.log.shift();
 else unsavedReport=item;
 return false;
}
function leaveConversation(){
 if(!isDraft())return go('progress');
 sheet('Keep this conversation?', '<p>Save the captions, voice notes and any kept audio in Progress. Discarding deletes this draft and its recording.</p>',
  btn('saveCall','Save to Progress','btn','tick')+btn('discardCall','Discard draft','link negative'));
}
const learnerText=r=>r.turns.filter(t=>t.who==='input').map(t=>t.text).join('\n');
function reviewText(r){
 r=asReview20(r);
 const gOnly=r.esl23?.kind==='grammar';
 const lines=['Level: '+r.level,'Goal: '+r.goal,'Scene: '+r.prompt,
  'Task focus: '+(typed28(r)?'Written answer. Only coach grammar, word choice and organisation. No speaking scores or audio claims.':gOnly?'Evaluate ONLY grammar accuracy and natural usage of the target grammar rule: '+r.esl23.title+' ('+r.esl23.category+').':
   r.esl23?.kind==='topic'?'Evaluate this ESL topic Q&A conversation ('+r.esl23.title+' · '+r.esl23.category+') across vocabulary, grammar, coherence, interaction, argument and a level-up rewrite.':
   taskFocus22(r))];
 if(gOnly)lines.push('Grammar target: '+r.esl23.title+' ('+r.esl23.category+')');
 else if(r.esl23?.kind==='topic')lines.push('Topic category: '+r.esl23.category);
 if(r.mode==='vocab'&&r.text)lines.push('Target expressions (not learner speech): '+r.text);
 if(!r.check&&state.studio.enabled)lines.push('Teaching preference for explanations only (never score): '+JSON.stringify(state.studio.prompt));
 if(r.mock)lines.push('Speaking mock. Parts answered: '+r.mock.completed+' of 4. Assess only demonstrated skills. Do not assume missing parts were attempted.');
 if(r.own?.summary)lines.push('Task: summarise in the learner’s own words.');
 if(r.own&&r.text)lines.push('Reference material (not learner speech): '+r.text);
 for(const t of r.turns)lines.push((t.who==='input'?'Learner':'Partner')+': '+t.text.replace(/\s+/g,' '));
 if(!gOnly)for(const n of C.notes(r))lines.push('Gemini listening notes: '+[n.observation,n.practice].join(' ').trim());
 if(!r.check&&shareReport&&shareable(r.id))lines.push('Historical hints for planning only (never score or treat avoidRepeating as active mistakes):',conciseMemory(profile(r.id),true));
 return lines.join('\n');
}
function reviewConsent(provider){
 if(!transcriptReady20(item)||item.flagged||!['nvidia','google'].includes(provider)||!selectedModel(provider))return;
 if(!hasKey(provider)){send(provider==='nvidia'?'nvidiaKey':'googleKey');return}
 const gOnly=item.esl23?.kind==='grammar';
 const name=providerName(provider),primaryModel=selectedModel(provider);
 const fallbacks=readyFallbacks(provider,primaryModel).slice(0,Math.max(0,allowance8(false).left-1));
 consent={id:item.id,provider,model:primaryModel,fallbacks,grammar23:gOnly,text:reviewText(item)};
 const policy='Check your API billing and quota. Your provider may retain inputs and replies.';
 const fallbackInfo=fallbacks.length?'<div class="fallbackConsent"><small>Fallbacks if primary fails (in order):</small>'+
  fallbacks.map((fb,i)=>'<small class="modelId">'+(i+1)+'. '+esc(providerName(fb.provider)+' · '+fb.model)+'</small>').join('')+'</div>':'';
 const retryNote=item.ai?'Temporary second opinion only. Choose Keep original report or confirm Replace report.':fallbacks.length?'If the primary model fails, Cadence tries the listed fallback models in order. A successful report saves this conversation in Progress on your phone.':
  'A successful report saves this conversation in Progress on your phone. No automatic retries or provider changes.';
 const promptText=gOnly?(D.grammarInstruction?D.grammarInstruction():''):(D.reportInstruction?D.reportInstruction():'');
 sheet(gOnly?'Grammar review preview':'Review before sending',
  '<b class="modelId">'+esc(name+' · '+consent.model)+'</b>'+fallbackInfo+'<p>'+policy+' No audio is attached.'+(gOnly?' Grammar feedback only (vocabulary and other skills excluded).':'')+' Check any included notes or excerpts in the preview.</p>'+(asReview20(item).check?'<small>Tutor memory is off for this check.</small>':memoryOption(true))+
  '<details class="preview"><summary>See the exact text</summary><p class="transcript">'+esc(consent.text)+'</p></details>'+
  (promptText?'<details class="preview"><summary>See the coaching prompt</summary><p class="transcript">'+esc(promptText)+'</p></details>':'')+
  '<small>'+retryNote+'</small>',
  btn('confirmReview','Send to '+name,'btn','arrow',provider)+btn('dismiss','Keep private','btn alt'));
}
function requestReview(provider){
 if(!transcriptReady20(item)||item.flagged||!['nvidia','google'].includes(provider)||!selectedModel(provider)||!hasKey(provider)||busy)return;
 if(consent?.provider!==provider||consent.model!==selectedModel(provider)||consent.id!==item.id||consent.text!==reviewText(item))return;
 const text=consent.text,fallbacks=consent.fallbacks||[],grammar23=!!consent.grammar23;
 consent=null;
 shareReport=false;
 reviewProvider=provider;
 requested=item.id;
 reviewError='';
 showBusy('Asking '+providerName(provider));
 const payload={provider,text,model:selectedModel(provider)};
 if(grammar23)payload.grammar23=true;
 if(fallbacks.length)payload.fallbacks=fallbacks;
 send('liveReview',payload);
}
const MIN_REVIEW_WORDS=80;
const REVIEW_PROMPT_VERSION='review-30.0';
let pendingReview22=null;
function promptDetails(r){
 return r.ai?.promptVersion?'<small class="modelId">Prompt version · '+esc(r.ai.promptVersion)+'</small>':'';
}
function suppressShortEstimate(report,words){
 if(words>=MIN_REVIEW_WORDS)return;
 for(const k of Object.keys(report.levels))report.levels[k]=null;
 report.confidence='low';report.usage={};report.proof={};delete report.nextPractice;
 report.tooShortForLevel=true;
}
function cleanDismissedTags(tags){
 if(!Array.isArray(tags)||!tags.length)return [];
 const norm=t=>typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(String(t||'').replace(/[\u2013\u2014]/g,'-')):String(t||'').trim().toLowerCase().replace(/\s+/g,' ');
 return [...new Set(tags.slice(-40).filter(x=>typeof x==='string'&&x.trim()).map(x=>norm(x).slice(0,48)).filter(Boolean))];
}
// Keep only the disputed wording on this report. Re-imported feedback is
// re-parsed from the original message, so exclusions must be reapplied too.
function excludeCorrections(ai,disputed,dismissedTags){
 const tags=cleanDismissedTags([...(ai.dismissedTags||[]),...(Array.isArray(dismissedTags)?dismissedTags:[])]);
 if(tags.length)ai.dismissedTags=tags;
 if(!Array.isArray(disputed))return;
 const key=s=>phraseText(s)||normalPhrase(s);
 const keys=[...new Set(disputed.slice(-40).filter(x=>typeof x==='string'&&x.length<=700).map(key).filter(Boolean))];
 if(!keys.length)return;
 ai.dismissedCorrections=keys;
 ai.corrections=ai.corrections.filter(c=>!keys.includes(key(c.said)));
 if(!ai.corrections.length)ai.grammar='';
}
function restoreReviewMeta(x,r){
 if(!x.ai)return x;
 const version=r.ai?.promptVersion;
 if(typeof version==='string'&&/^[a-z0-9._-]{1,60}$/i.test(version))x.ai.promptVersion=version;
 excludeCorrections(x.ai,r.ai?.dismissedCorrections,r.ai?.dismissedTags);
 if(!isLive20(x)&&x.textReview20)suppressShortEstimate(x.ai,C.stats(x.ai,x.seconds).words);
 return x;
}
function applyAudioReviewMeta(copy){
 copy.ai.promptVersion=copy.ai.shadow?'shadow-30.0':'audio-30.0';
 excludeCorrections(copy.ai,item.ai?.dismissedCorrections,item.ai?.dismissedTags);
}
function dismissCorrection(index,reason='misheard'){
 if(page!=='report'||!Number.isInteger(index)||!state.log.includes(item)||!item.ai?.usable)return;
 const fix=item.ai.corrections[index];
 if(!fix)return;
 const ai={...item.ai};
 const tagNorm=t=>typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(String(t||'').replace(/[\u2013\u2014]/g,'-')):String(t||'').trim().toLowerCase().replace(/\s+/g,' ');
 const fixTag=fix.tag?tagNorm(fix.tag):'';
 excludeCorrections(ai,[...(ai.dismissedCorrections||[]),fix.said],ai.dismissedTags);
 if(fixTag&&!ai.corrections.some(c=>c&&!C.optionalWording(c)&&tagNorm(c.tag||c.better)===fixTag)){
  ai.dismissedTags=cleanDismissedTags([...(ai.dismissedTags||[]),fixTag]);
 }
 if(!change20(item,{ai}))return;
 render(false);
 toast(reason==='unhelpful'?'Suggestion dismissed from this report and tutor memory.':'Correction removed from this report and tutor memory.');
}
function normaliseReview(r,v){
 if(typeof v?.usable!=='boolean'||typeof v.focus!=='string'||!v.focus.trim())throw Error();
 const transcript=learnerText(r),audioTranscript=r.audioReview23&&typeof v.transcript==='string'?v.transcript.trim():'';
 const gOnly=r.esl23?.kind==='grammar'||v.grammarOnly===true;
 const report=C.normalise({...v,...(gOnly?{grammarOnly:true}:{}),transcript:audioTranscript||transcript});
 if(report.usable&&(!report.strength||!report.drill))throw Error();
 const sources=r.turns.filter(t=>t.who==='input').map(t=>t.text);
 if(audioTranscript)sources.push(audioTranscript);
 C.groundQuotes(report,sources);
 if(!r.audioReview23){report.levels.fluency=report.levels.clarity=null;}
 if(typed28(r)){report.levels={};report.pronunciation=[];}
 if(report.grammarUse){
  const supplied=' '+phraseText([r.text,r.prompt,...r.turns.filter(t=>t.who==='output').map(t=>t.text)].join(' '))+' ';
  report.grammarUse=report.grammarUse.filter(u=>!supplied.includes(' '+phraseText(u.quote)+' '));
 }
 const words=Math.max(C.stats({transcript},r.seconds).words,audioTranscript?C.stats({transcript:audioTranscript},r.seconds).words:0);
 suppressShortEstimate(report,words);
 if(r.check&&report.rubric===C.rubric)for(const k of ['accuracy','range','coherence','interaction'])if(!report.proof[k])report.levels[k]=null;
 if(report.confidence==='high')report.confidence='medium';
 if(!r.audioReview23)report.transcript=''; // Keep the original attributed turns as the only copy.
 return report;
}
function confirmReplaceReport22(){
 const p=pendingReview22;
 if(!p||p.id!==item?.id||!state.log.includes(item))return;
 sheet('Replace saved report?','<p>This replaces only the feedback on this saved session using <b>'+esc(providerName(p.provider)+' · '+p.model)+'</b>.</p>'+
  '<small>No duplicate session, progress record, assessment attempt or vocabulary grade will be created. Existing vocabulary grades carry over when phrases match.</small>',
  btn('replaceReport22','Replace report','btn danger')+btn('keepOriginalReview22','Keep original report','btn alt'));
}
function replaceReport22(){
 const p=pendingReview22;
 pendingReview22=null;
 if(!p||p.id!==item?.id||!state.log.includes(item)){hide();return}
 const result=p.result;
 excludeCorrections(result,item.ai?.dismissedCorrections,item.ai?.dismissedTags);
 const previousGrades=state.journal.reviews;
 if(item.ai?.usable&&!result.grammarOnly&&typeof remapReviews22==='function')state.journal.reviews=remapReviews22(item,result);
 const copy={...item,ai:result,provider:p.provider,reportModel:p.model,audioReview23:false};
 if(!isLive20(item)){result.transcript=speech20(item);result.confidence='low';copy.textReview20=true;}
 if(validId('nvidia',p.reported)&&p.model!==p.reported)copy.reportedModel=p.reported;
 else delete copy.reportedModel;
 if(result.usable){
  localWords22(copy);
  if(!isLive20(copy)&&!typed28(copy)){copy.spoken=observedPhrases(copy);copy.speech=phraseStats(copy);indexCheck(copy);}
 }
 if(!change20(item,copy)){state.journal.reviews=previousGrades;return}
 hide();render(false);
 toast('Report replaced without duplicating session or grades.');
}
function receiveReview(v){
 if(!busy||!requested||!reviewProvider||!transcriptReady20(item)||requested!==item.id)return;
 const usedProvider=validProvider(v._provider)?v._provider:reviewProvider;
 const usedModel=typeof v._model==='string'&&v._model?v._model:selectedModel(usedProvider);
 const result=normaliseReview({...asReview20(item),audioReview23:false},{...v,rubric:C.rubric});
 result.promptVersion=result.grammarOnly?'grammar-30.0':REVIEW_PROMPT_VERSION;
 excludeCorrections(result,item.ai?.dismissedCorrections,item.ai?.dismissedTags);
 if(item.ai?.usable||(!isDraft()&&item.ai&&item.ai.strength&&item.ai.drill)){
  busy=requested=reviewProvider=reviewError='';hide();
  pendingReview22=state.log.includes(item)?{id:item.id,provider:usedProvider,model:usedModel,reported:v._reported,result}:null;
  const rows=result.corrections.slice(0,3).map(c=>'<p>'+(C.optionalWording(c)?'Optional wording · ':'')+esc(c.said)+' → '+esc(c.better)+'</p>').join('');
  const actions=pendingReview22?btn('keepOriginalReview22','Keep original report','btn')+btn('replaceReportConfirm22','Replace report','btn alt'):btn('dismiss','Keep original report','btn');
  sheet('Second opinion','<small>'+esc(providerName(usedProvider)+' · '+usedModel)+'</small><h2>'+esc(result.focus)+'</h2><p>'+esc(result.strength)+'</p>'+rows+
    wordRows22({ai:result}).slice(0,3).map(w=>phraseRow22(w,w.index,true)).join('')+
    '<p>'+esc(result.drill)+'</p><small>Previous focus</small><p>'+esc(item.ai.focus)+'</p><small>'+(pendingReview22?'Your saved report and grades stay unchanged unless you confirm Replace report.':'This opinion closes without saving.')+'</small>',actions);
  return;
 }
 if(!isLive20(item)){
  result.transcript=speech20(item);result.confidence='low';
  const copy={...item,ai:result,textReview20:true,provider:usedProvider,reportModel:usedModel};
  if(result.usable){localWords22(copy);if(!typed28(copy)){copy.spoken=observedPhrases(copy);copy.speech=phraseStats(copy);indexCheck(copy)}}
  busy=requested=reviewProvider=reviewError='';
  hide();change20(item,copy);render();return;
 }
 item.ai=result;localWords22(item);
 item.provider=usedProvider;
 item.reportModel=usedModel;
 if(validId('nvidia',v._reported)&&usedModel!==v._reported)item.reportedModel=v._reported;
 busy=requested=reviewProvider=reviewError='';
 hide();
 const saved=saveConversation();
 render();
 if(!saved)toast('Could not save your report. Free up space and tap Save.');
}
function restoreConversation(x,r){
 if(!Array.isArray(r.turns)||!r.turns.length||r.turns.length>1600||!Object.keys(C.scenes).includes(r.goal))throw Error();
 let size=0;
 x.turns=r.turns.map(t=>{
  if(!['input','output'].includes(t.who)||typeof t.text!=='string'||!t.text.trim()||(size+=t.text.length)>90000)throw Error();
  return {who:t.who,text:t.text};
 });
 if(!learnerText(x))throw Error();
 if(!r.check&&typeof r.role==='string'&&Object.prototype.hasOwnProperty.call(roleLab,r.role))x.role=r.role;
 x.flow=cleanFlow(r.flow,x);x.participation=checkStats(x);
 if(!r.check&&r.style)x.style=styleKey(r.style);
 if(Number.isSafeInteger(r.helpCount)&&r.helpCount>0){x.helpCount=r.helpCount;x.usedHint=true}
 if(validId('live',r.voiceModel))x.voiceModel=r.voiceModel;
 x.goal=r.goal;x.coaching=modeKey(r.coaching);x.voice=x.pauses=0;x.adaptive=r.adaptive===true;x.slot=x.adaptive&&[2,3].includes(r.slot)?r.slot:-1;x.note=null;
 x.note=C.voiceNote(r.note);
 x.memoryUsed=r.memoryUsed===true;x.edited=r.edited===true;
 x.esl23=cleanEsl23(r.esl23);
 if(x.role==='sound')x.usedHint=true;
 x.audioReview23=r.audioReview23===true;
 if(r.check===true&&x.adaptive&&!x.memoryUsed&&x.coaching==='end'){
  if(r.mock){
   if(!Number.isInteger(r.mock.completed)||r.mock.completed<0||r.mock.completed>4)throw Error();
   x.mock={form:formIndex(r.mock.form),repeat:r.mock.repeat===true,completed:r.mock.completed};
  }
  x.check=true;x.audioCheck=audioEvidence(r.audioCheck);x.sample=checkStats(x);
 }
 if(r.ai){
  x.ai=normaliseReview(x,r.ai);
  x.provider=['google','free'].includes(r.provider)?r.provider:'nvidia';
  if(validId('nvidia',r.reportedModel))x.reportedModel=r.reportedModel;
  if(x.provider==='free')x.reportModel=typeof r.reportModel==='string'&&!r.reportModel.includes('..')&&!/^(sk-|nvapi-|AIza)/i.test(r.reportModel)&&/^[\w./:-]{1,160}$/.test(r.reportModel)?r.reportModel:'legacy';
  else if(validId(x.provider,r.reportModel))x.reportModel=r.reportModel;
 }
}
function editTurn(index){
 if(item?.mode!=='live'||item.ai||!item.turns[index])return;
 const t=item.turns[index];
 sheet('Correct a caption','<p>Fix a misheard word before requesting feedback. Check the rest of the conversation for private details too.</p>'+
  '<label for="captionEdit">'+(t.who==='input'?'You':'Gemini')+'</label>'+
  '<textarea id="captionEdit" rows="5" maxlength="'+Math.max(4000,t.text.length)+'">'+esc(t.text)+'</textarea>'+
  '<small>'+(isDraft()?'Your changes stay in this draft.':'Changes are saved to this session on your phone.')+'</small>',
  btn('applyEdit','Update caption','btn','tick',index)+btn('dismiss','Cancel','btn alt'));
}
function applyEdit(index){
 if(item?.mode!=='live'||item.ai||!item.turns[index])return;
 const t=item.turns[index],old=t.text,value=$('captionEdit').value.trim();
 if(!value)return toast('Enter the words you heard.');
 t.text=value;
 if(reviewText(item).length>98000||item.turns.reduce((n,x)=>n+x.text.length,0)>88000){
  t.text=old;return toast('This change is too long for one review.');
 }
 const edited=item.edited,spoken=item.spoken,speech=item.speech,rev=item.rev20||0;
 if(old!==value){item.rev20=rev+1;item.edited=true;item.spoken=[];item.speech=phraseStats(item);if(item.check)item.sample=checkStats(item)}
 if(!isDraft()&&!persist()){t.text=old;item.rev20=rev;item.edited=edited;item.spoken=spoken;item.speech=speech;if(item.check)item.sample=checkStats(item);return}
 hide();
 render(false);
 $('dialogue').open=true;
 if(isDraft())checkpointItem(item);
 toast('Caption updated.');
}
function transcriptPanel(r){
 return '<details id="dialogue" class="dialogue"><summary>Conversation transcript</summary><small>'+
  (r.ai?'Live captions can contain mistakes.':'Tap a caption to correct it before sending.')+'</small>'+
  r.turns.map((t,i)=>{
   const contents='<b>'+(t.who==='input'?'You':'Gemini')+'</b><span>'+esc(t.text)+'</span>';
   return r.ai?'<div class="speech '+t.who+'">'+contents+'</div>':
    '<button class="speech '+t.who+'" data-a="editTurn" data-v="'+i+'">'+contents+'<small>Edit</small></button>';
  }).join('')+'</details>';
}
function practicePlan(r){
 const tasks=reportSteps(r).map((s,i)=>
  '<button class="planStep" data-a="reportStep" data-v="'+i+'"><span class="step">'+(i+1)+'</span><span class="grow"><b>'+esc(s.title)+' · '+short(s.seconds)+'</b><span>'+esc(s.detail)+'</span></span>'+ic('right',17)+'</button>').join('');
 return group(fold('reportPlan','Your practice plan','15 minutes · 4 exercises',tasks,'clock'));
}
function voiceSource(r){
 return r.mode==='live'?'Gemini Live':isFeedback(r)?'Imported · Gemini chat':'Recording feedback';
}
function soundSummary(r){
 const notes=C.notes(r).slice(0,3);
 if(!notes.length&&r.mode!=='live')return '';
 const entry=(n,i)=>'<div class="voicePoint">'+(n.target?'<b>'+esc(n.target)+'</b>':'')+'<p>'+esc(n.observation)+'</p>'+
  (n.practice?'<p class="voiceLine">'+esc(n.practice)+'</p><div class="tools">'+btn('hearPractice','Listen','soft','sound',i)+btn('repeatSound','Practise','soft','mic',i)+'</div>':'')+'</div>';
 return '<article class="soundNote"><div class="row"><span class="source">'+ic('sound',19)+' '+voiceSource(r)+'</span>'+
  (r.mode==='live'?pil(coaching[r.coaching||'natural']?.tab||'Natural'):'')+'</div><h2>Pronunciation</h2>'+
  (notes.length?entry(notes[0],0)+(notes.length>1?'<details class="voiceMore"><summary>More voice tips · '+(notes.length-1)+'</summary>'+notes.slice(1).map((n,i)=>entry(n,i+1)).join('')+'</details>':''):
   '<p>No voice note came through. Next time, use Finish &amp; review and wait for Gemini’s recap.</p>')+'</article>';
}
function correctionPanel(r){
 const note=r.ai.tooShortForLevel&&!typed28(r)?'<small role="status">Too little speech for a level estimate.</small>':'';
 const rawFixes=r.ai.corrections||[];
 if(!rawFixes.length)return note;
 const tags=new Map(),inReport=new Map(),failedSkills=new Set();
 for(const past of learningState().log){
  if(past.repair&&past.grade==='again'){
   const fk=C.skillTag(past.repair);
   failedSkills.add(fk);
   if(typeof C.skillKey==='function'){const sk=C.skillKey(fk);if(sk)failedSkills.add(sk);}
  }
  if(past.time>=r.time||!past.ai?.usable)continue;
  for(const key of new Set(past.ai.corrections.filter(c=>!C.optionalWording(c)).map(c=>C.skillTag(c.tag))))tags.set(key,1+(tags.get(key)||0));
 }
 for(const c of rawFixes){
  if(C.optionalWording(c))continue;
  const key=C.skillTag(c.tag);
  inReport.set(key,1+(inReport.get(key)||0));
 }
 const indexed=rawFixes.map((c,origIndex)=>{
  const optional=C.optionalWording(c),key=optional?'':C.skillTag(c.tag);
  const prior=optional?0:tags.get(key)||0;
  const repeatHere=optional?0:Math.max(0,(inReport.get(key)||0)-1);
  return {c,origIndex,tag:c.tag,optional,count:prior,recurrence:optional?0:Math.min(1,(prior+repeatHere)/3)};
 });
 const ranked=typeof rankFeedbackItems==='function'?rankFeedbackItems(indexed,{level:r.level,goal:r.goal,recurrenceMap:tags,failedSkills}):indexed;
 const fixes=ranked.slice(0,3);
 const chapters=sessionChapters(rawFixes);
 const cards=fixes.map(entry=>{
  const {c,origIndex:i,optional,count:prev}=entry;
  const id=chapters.find(p=>p.correction===c)?.id;
  return '<div class="fix">'+eyebrow(optional?'Optional wording':esc(c.tag))+
   (prev?'<small>Also seen in '+prev+(prev===1?' earlier report':' earlier reports')+'</small>':'')+
   (optional?'<p>':'<p class="said">')+esc(c.said)+'</p><b>'+esc(c.better)+'</b>'+
   '<div class="tools">'+btn('repeatFix22','Say it again','soft','mic',i)+btn('correct','Hear it','link','sound',i)+
   (state.log.includes(r)?btn('dismissCorrection',"That's not what I said.",'link','',i):'')+'</div>'+
   '<details class="why22"><summary>Why and how to practise</summary><p>'+esc(c.why)+'</p>'+
   '<div class="tools">'+btn('repair','Use it in a new sentence','soft','mic',i)+
   (id?btn('unit','Unit '+id,'link','book',id):'')+
   (state.log.includes(r)?btn('dismissUnhelpful22','This suggestion is not helpful.','link','',i):'')+'</div></details></div>';
 });
 return note+section('Try saying it this way',pil(cards.length))+box(cards[0]+(cards.length>1?
  '<details class="voiceMore"><summary>More corrections · '+(cards.length-1)+'</summary>'+cards.slice(1).join('')+'</details>':''));
}
function studyPanel(r,prev){
 const a=r.ai;
 const rewrites=C.rewriteKeys.filter(k=>a[k]&&k!==rewriteTarget22(r.level).toLowerCase());
 const row=k=>'<div class="studyLine"><span class="grow"><b>'+k.toUpperCase()+' example</b><small>'+esc(a[k])+'</small></span>'+btn('read','Listen','link','sound',k)+'</div>';
 const rewritesPanel=rewrites.length?fold('rewrites','Other examples',rewrites.map(k=>k.toUpperCase()).join(' · '),
  rewrites.slice(0,3).map(row).join('')+more22('extraExamples','More examples',rewrites.slice(3).map(row).join(''))+
  '<small>Practice examples do not set your level.</small>','chat'):'';
 const data=isFeedback(r)?'':fold('estimates',r.mode==='live'?'Language profile':'Speaking profile','Skill estimates for this sample',
  skills(r,prev)+Object.entries(a.usage||{}).map(([key,point])=>dataLine(focusLabels[key],point.level)+'<p class="quote">'+esc(point.quote)+'</p>').join('')+(a.evidence?'<p>'+esc(a.evidence)+'</p>':''),'chart');
 return (a.phrases.length>1?btn('useWords','Use these phrases','link','book'):'')+(rewritesPanel||data?group(rewritesPanel+data):'');
}
function liveReport(r){
 const draft=isDraft(),a=r.ai,words=C.stats({transcript:learnerText(r)},r.seconds).words;
 const styleNote=r.style?'<small>'+esc(styleNames[styleKey(r.style)])+' partner'+(r.helpCount?' · Clarification requested · Practice only':'')+'</small>':'';
 const summary=styleNote+(r.mock?mockResult(r):checkResult(r))+soundSummary(r);
 let analysis='';
 const gOnly=r.esl23?.kind==='grammar';
 const audioEligible=!gOnly&&!r.check&&!r.mock&&canPlay(r);
 if(a){
  analysis=section(gOnly?'Grammar feedback':'Language feedback')+'<small class="modelId">'+providerName(r.provider)+' · '+esc(r.reportModel||'Model not recorded')+(r.audioReview23?' · Audio + Q&amp;A review':' · Based on captions')+'</small>'+(r.reportedModel?'<small class="modelId">Provider returned · '+esc(r.reportedModel)+'</small>':'')+
   coachingFeedback(r,state.log.find(t=>t.mode==='live'&&t.time<r.time&&t.ai?.usable))+
   (!a.usable&&!r.flagged&&(speech20(r)||audioEligible&&googleReady)?more22('reviewAgain','Re-evaluate session','<p>Compare a second opinion against your saved report. Your saved report and grades stay unchanged unless you confirm Replace report.</p>'+(audioEligible&&googleReady?btn('sendGoogleAudio','Check all 6 skills with audio + Q&amp;A','btn alt','sound'):'')+reportControls()):'');
 }else{
  analysis=box('<h2>'+(gOnly?'Get grammar feedback':'Get a coaching report')+'</h2><p>'+(gOnly?'Check only grammar accuracy and your use of '+esc(r.esl23.title)+'.':audioEligible&&googleReady?'Send your Q&amp;A transcript for language feedback, or send audio + Q&amp;A to check all 6 skills including Fluency and Clarity.':'Choose a provider for grammar, useful phrases and a drill. Cadence remembers your choice.')+'</p>'+(audioEligible&&googleReady?btn('sendGoogleAudio','Check all 6 skills with audio + Q&amp;A','btn','sound'):'')+reportControls(),'analysis');
 }
 return header('Live review',draft||unsavedReport===r?btn('saveCall','Save','link'):btn('done','Done','link'))+
  (unsavedReport===r?'<p role="alert">This report could not be saved. Free up space and tap Save.</p>':'')+
  eyebrow(esc(r.esl23?(r.esl23.kind==='grammar'?'Grammar · '+r.esl23.category:r.esl23.category):r.goal)+' · '+esc(r.level)+' · '+fmt(r.time))+
  '<h1 class="sessionTitle">'+(draft?'Your conversation':'Session recap')+'</h1>'+
  '<details class="sceneContext"><summary>'+ (r.own?.summary?'Summary practice':r.esl23?.kind==='grammar'?'Grammar topic':r.esl23?'ESL topic':r.adaptive?'Conversation topic':'Practice scene')+'</summary><p>'+esc(r.prompt)+'</p></details>'+sourceNotes(r)+
  '<div class="callFacts">'+ic('clock',17)+clock(r.seconds)+' call <span>·</span> '+words+' words from you</div>'+
  (r.slot>=0?box(eyebrow('Daily lesson')+'<p>'+esc(C.participation(r).why||'Activity complete')+'</p>'+(draft?'<small>Save this conversation to count your participation.</small>':nextStep(r))):'')+
  '<small class="modelId">Google Live · '+esc(r.voiceModel||'Model not recorded')+'</small>'+playback20(r)+(draft?'':btn('day20','Review this day','link','chart',C.dayNo(r.time)))+summary+checkWarning(r)+fluencyCard(r)+transcriptPanel(r)+transcriptDrill28(r)+turnEvidence28(r)+analysis+(a?.usable?'':grammarCard(r))+
  episodeReport10(r)+flagControl8(r)+(draft?btn('saveCall','Save to Progress','btn alt','tick')+'<small class="center">Temporary captions can be recovered for up to 24 hours.</small>'+btn('confirmDiscard','Discard draft','link negative'):
   takeMenu20(r)+resumeButton(r)+btn('repeatLive','Practise this scene again','btn alt','refresh')+btn('remove','Delete this session','link negative'));
}
