'use strict';
// A live review stays in memory until the learner saves it or requests a report.
let nvidiaReady=false,opencodeReady=false,reviewProvider='',reviewError='',consent=null,unsavedReport=null;
const reportProviders={google:'Gemini',nvidia:'NVIDIA'};
const activeReportProviders={google:'Gemini',nvidia:'NVIDIA'};
const validProvider=p=>Object.prototype.hasOwnProperty.call(reportProviders,p);
const providerName=p=>reportProviders[p]||(p==='manual'?'Pasted reply':p==='opencode'||p==='free'?'Legacy provider':'Unknown provider');
function reportOptions(){
 if(!validProvider(state.reportProvider))state.reportProvider='google';
 return '<div class="reportOptions" role="group" aria-label="Default provider for text reports">'+
  Object.entries(activeReportProviders).map(([id,label])=>'<button data-a="reportProvider" data-v="'+id+'" aria-pressed="'+(state.reportProvider===id)+'">'+label+'</button>').join('')+'</div>';
}
function changeReportProvider(provider){
 if(!validProvider(provider)||provider===state.reportProvider)return;
 const old=state.reportProvider;
 state.reportProvider=provider;
 if(!persist()){state.reportProvider=old;return}
 consent=null;shareReport=false;reviewError='';
 render(false);
}
function readyFallbacks(){return [];}
function fallbackControls(){return '';}
function reportControls(inSettings=false){
 const p=validProvider(state.reportProvider)?state.reportProvider:'google',id=selectedModel(p);
 const choose=btn('pickModel',id?'Change model':'Choose '+providerName(p)+' model',id?'soft':'btn','book',p);
 const key=p==='google'?'googleKey':'nvidiaKey';
 const label=p==='google'?'Google':'NVIDIA';
 const setup=!hasKey(p)?btn(key,'Add '+label+' API key','btn','lock'):'';
 const canCopy=!inSettings&&typeof item!=='undefined'&&item&&transcriptReady20(item)&&!item.flagged;
 const hasCompare=canCopy&&typeof plan37==='function'&&!!plan37(item)&&!plan37(item).tooLong;
 if(inSettings){
  return reportOptions()+
   (id?'<small class="modelId">'+esc(id)+'</small>':'<p>Select a '+label+' text model. Your Live voice model stays the same.</p>')+
   setup+(setup&&!id?'':choose);
 }
 const moreItems=(setup&&!id?'':choose)+
  (canCopy?'<div class="tools manualReviewTools">'+
   btn('copyReviewBundle','Copy review prompt + session','soft','book',p)+
   btn('pasteReviewReply','Paste review JSON','soft','tick')+
   '</div>'+
   (hasCompare?'<div class="tools manualReviewTools">'+
    btn('copyCompareBundle','Copy comparison prompt','soft','book',p)+
    btn('pasteCompareReply','Paste comparison JSON','soft','tick')+
    '</div>':''):'');
 const moreFold=moreItems?'<details class="reviewMore"><summary>More options</summary><div class="reviewMoreBody">'+(id?'<small class="modelId">'+esc(providerName(p)+' · '+id)+'</small>':'')+moreItems+'</div></details>':'';
 return reportOptions()+
  (id?'':'<p>Select a '+label+' text model to review this session.</p>')+
  (reviewError?issue22(reviewError):'')+
  (setup||btn('reviewWith','Send to '+providerName(p),'btn','arrow',p))+
  moreFold;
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
 if(session.lesson.dayStep){
  item.dayStep=session.lesson.dayStep;
  item.dayTheme=session.lesson.dayTheme;
  item.dayChecks=Array.from(session.dailyChecks?.values?.()||[]).flatMap(check=>{
   const target=session.lesson.dailyTargets?.find(t=>t.id===check.targetId);
   return target?[{phrase:target.term,quote:check.quote,why:check.reason,verdict:check.verdict==='appropriate'?'fits':'revise'}]:[];
  });
 }
 if(session.lesson.role)item.role=session.lesson.role;
 if(session.revealed)item.usedHint=true;
 item.participation=checkStats(item);item.flow=speechSnapshot(session,item);item.speech=phraseStats(item);
 item.spoken=observedPhrases(item);indexCheck(item);
 checkpointItem(item);
 if(!session.lesson.noHistory)saveConversation(false);
 reviewError='';
 page='report';
 return true;
}
function saveConversation(confirmSave=false){
 const fresh=isDraft();
 const added=fresh&&!state.log.some(r=>r.id===item.id);
 if(added)state.log.unshift(item);
 if(DayFlow.save(item)){
  if(fresh)forgetCheckpoint();
  const celebrated=fresh&&lessonCue(item);
  if(confirmSave&&!celebrated){feel('success');toast('Conversation saved on this phone.')}
  unsavedReport=null;return true;
 }
 if(added)state.log.shift();
 else if(!fresh)unsavedReport=item;
 return false;
}
function leaveConversation(){
 if(!isDraft())return go('progress');
 sheet('Keep this conversation?', '<p>Save the captions, voice notes and any kept audio in Progress. Discarding deletes this draft and its recording.</p>',
  btn('saveCall','Save to Progress','btn','tick')+btn('discardCall','Discard draft','link negative'));
}
const learnerText=r=>r.turns.filter(t=>t.who==='input').map(t=>t.text).join('\n');
const goals34={
 interview:['Describe your role','Give a concrete achievement','Respond to a new constraint'],
 salary:['Show your impact','Propose an alternative','Agree on a next step'],
 group:['Acknowledge both views','Offer a compromise','Summarise the decision'],
 presentation:['Explain the idea','Answer an objection','Give a takeaway'],
 opening:['Find common ground','Respond to a change of plan'],
 diplomacy:['Acknowledge the impact','Explain the delay','Offer a remedy'],
 debate:['State a position','Concede a point','Refine the claim'],
 register:['Explain to a friend','Address the director','Respond tactfully to an objection'],
 listen:['Retell the gist','Answer the detail question']
};
function goalReport34(r){
 const goals=goals34[r.role];
 if(!Array.isArray(goals))return '';
 const rows=r.ai?.taskGoals||[];
 return box(eyebrow('Conversation goals')+goals.map((goal,i)=>{
  const hit=rows.find(x=>x.id===String(i+1));
  return '<p><b>'+esc(goal)+'</b><br>'+(hit?'Met · “'+esc(hit.quote)+'”':'No verified example')+'</p>';
 }).join(''));
}
// Keep the saved turn order, including unanswered prompts and caption fragments.
function discussionRows35(r,all=false){
 if((!all&&r.esl23?.kind!=='topic')||!Array.isArray(r.turns))return [];
 const rows=[];
 for(const turn of r.turns){
  const text=turn.text.trim();
  if(!text)continue;
  const input=turn.who==='input';
  let row=rows[rows.length-1];
  if(!row||(!input&&(row.answer||row.prompt.endsWith('?')))){
   row={id:String(rows.length+1),prompt:'',answer:'',inputs:[]};
   rows.push(row);
  }
  const field=input?'answer':'prompt';
  row[field]+=(row[field]?'\n':'')+text;
  if(input)row.inputs.push(turn);
 }
 return rows;
}
function discussionIds35(r){
 return new Map(discussionRows35(r).flatMap(row=>row.inputs.map(t=>[t,row.id])));
}
function validatedAnswers35(r,values){
 if(!Array.isArray(values))return [];
 const rows=discussionRows35(r),seen=new Set(),accepted=[];
 const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
 let budget=100000;
 for(const v of values.slice(0,rows.length)){
  const id=String(v?.id||''),row=rows[Number(id)-1];
  if(!row?.answer||row.id!==id||seen.has(id))continue;
  const quote=clean20(v.quote,500),answer=norm(row.answer);
  if(!quote||!(answer+' ').startsWith(norm(quote)+' ')||norm(quote).split(' ').length<Math.min(6,answer.split(' ').length))continue;
  const corrected=clean20(v.corrected,4000),upgrade=r.level==='C2'?'':clean20(v.upgrade,4000),coach=clean20(v.coach,800);
  if(!corrected&&!upgrade&&!coach)continue;
  budget-=quote.length+corrected.length+upgrade.length+coach.length;
  if(budget<0)break;
  accepted.push({id,quote,corrected,upgrade,coach});seen.add(id);
 }
 return accepted;
}
function reviewText(r){
 r=asReview20(r);
 const gOnly=r.esl23?.kind==='grammar';
 const lines=['Level: '+r.level,'Goal: '+r.goal,'Scene: '+r.prompt,
  'Task focus: '+(typed28(r)?'Written answer. Only coach grammar, word choice and organisation. No speaking scores or audio claims.':gOnly?'Evaluate ONLY grammar accuracy and natural usage of the target grammar rule: '+r.esl23.title+' ('+r.esl23.category+').':
   r.esl23?.kind==='topic'?'ESL discussion: relevance, development and interaction.':
   taskFocus22(r))];
 if(Array.isArray(goals34[r.role]))lines.push('Role goals: '+goals34[r.role].map((goal,i)=>(i+1)+'. '+goal).join(' | '));
 if(deviceEsl31(r))lines.push('Typed or edited answers. Language advice only. No scores or audio claims.');
 if(gOnly)lines.push('Grammar target: '+r.esl23.title+' ('+r.esl23.category+')');
 else if(r.esl23?.kind==='topic')lines.push('Topic category: '+r.esl23.category);
 if(r.mode==='vocab'&&r.text)lines.push('Target expressions (not learner speech): '+r.text);
 if(!r.check&&state.studio.enabled)lines.push('Teaching preference for explanations only (never score): '+JSON.stringify(state.studio.prompt));
 if(r.mock)lines.push('Speaking mock. Parts answered: '+r.mock.completed+' of 4. Assess only demonstrated skills. Do not assume missing parts were attempted.');
 if(r.own?.summary)lines.push('Task: summarise in the learner’s own words.');
 if(r.own&&r.text)lines.push('Reference material (not learner speech): '+r.text);
 // A final unanswered question has no learner evidence to evaluate.
 let last=r.turns.length-1;
 while(last>=0&&r.turns[last].who!=='input')last--;
 const answerIds=discussionIds35(r);
 for(const t of (r.esl23&&last>=0?r.turns.slice(0,last+1):r.turns)){
  if(answerIds.has(t))lines.push('Answer ID: '+answerIds.get(t));
  lines.push((t.who==='input'?'Learner':'Partner')+': '+t.text.replace(/\s+/g,' '));
 }
 if(!gOnly)for(const n of C.notes(r))lines.push('Gemini listening notes: '+[n.observation,n.practice].join(' ').trim());
 if(!r.check&&shareReport&&shareable(r.id))lines.push('Historical hints for planning only (never score or treat avoidRepeating as active mistakes):',conciseMemory(profile(r.id),true));
 return lines.join('\n');
}
const EXTERNAL_REVIEW_SCHEMA=`{
  "usable": true,
  "confidence": "medium",
  "strength": "2-3 sentences quoting a specific strength",
  "focus": "2-3 sentences on the main recurring issue or next step",
  "drill": "targeted 60s speaking drill",
  "grammar": "most recurring Murphy grammar topic name",
  "original": "one complete learner idea",
  "b1": "clean rewrite at B1 (include level + one level above)",
  "b2": "upgraded rewrite at B2",
  "rewriteWhy": "why the rewrite sounds better",
  "conversation": "fresh two-way role-play prompt",
  "evidence": "thorough evidence analysis quoting what the learner actually said",
  "corrections": [
    {
      "said": "exact learner quote",
      "better": "minimal fix",
      "why": "explain the rule and contrast",
      "tag": "Murphy topic tag",
      "chapter": "Tenses & Verbs | Articles & Determiners | Nouns & Plurals | Pronouns | Adjectives & Adverbs | Prepositions | Modals & Conditionals | Sentences & Clauses | General Grammar",
      "kind": "grammar",
      "impact": "high",
      "repeats": "quote 2 | quote 3",
      "practice": "fresh spoken question"
    }
  ],
  "phrases": [
    {
      "phrase": "useful word or phrase",
      "source": "exact learner wording or empty string",
      "meaning": "short meaning",
      "usage": "why it fits better, including tone",
      "improved": "same idea using the expression",
      "example": "fresh sentence",
      "practice": "short spoken question",
      "category": "Action Verbs | Descriptive Adjectives | Key Nouns | Adverbs & Modifiers | Connectors & Transitions | General Vocabulary | Phrasal Verbs | Collocations | Connectors & Signposts | Opinions & Stance | Everyday Idioms | Everyday Expressions"
    }
  ],
  "levels": { "accuracy": "B1", "range": "B1", "coherence": "B1", "interaction": "B1" },
  "proof": { "accuracy": "3-25 word quote", "range": "3-25 word quote", "coherence": "3-25 word quote", "interaction": "3-25 word quote" },
  "nextPractice": { "skill": "accuracy | range | coherence | interaction", "quote": "exact quote", "reason": "short reason" },
  "taskGoals": [],
  "grammarUse": [],
  "wordUse": []
}`;
function externalReviewBlock(r,provider='google'){
 const gOnly=r?.esl23?.kind==='grammar';
 const promptText=gOnly?(D.grammarInstruction?D.grammarInstruction():''):deviceEsl31(r)?(D.deviceInstruction31?.()||''):(provider==='nvidia'&&D.plainReviewInstruction?D.plainReviewInstruction():D.reportInstruction?.()||'');
 const rule='Return ONLY valid JSON inside one ```json code block matching the EXACT schema below (flat string levels, separate proof, top-level confidence, required keys: usable, strength, focus, drill, grammar, corrections, phrases). Do not add extra text before or after the JSON.';
 return rule+'\n\n[REQUIRED JSON SCHEMA]\n'+EXTERNAL_REVIEW_SCHEMA+'\n\n[COACHING PROMPT]\n'+(promptText||'Evaluate the speaking session below using the exact JSON schema above.')+'\n\n[SESSION]\n'+reviewText(r);
}
const EXTERNAL_COMPARE_SCHEMA=`{
  "answerReviews": [
    {
      "id": "1",
      "quote": "exact opening words from the learner answer (at least first 6 words)",
      "corrected": "natural corrected version at the practice level",
      "upgrade": "upgraded version one CEFR level higher (empty string for C2)",
      "coach": "concise bullet-style note explaining the key fixes"
    }
  ]
}`;
function externalCompareBlock(r){
 const plan=typeof plan37==='function'?plan37(r):null;
 if(!plan||plan.tooLong)return '';
 return 'Compare these learner answers against natural English and return ONLY valid JSON inside one ```json code block matching the EXACT schema below. Keep each id aligned to the input answers and quote the exact opening words of each learner answer. Do not add extra text before or after the JSON.\n\n[REQUIRED JSON SCHEMA]\n'+EXTERNAL_COMPARE_SCHEMA+'\n\n[COMPARISON DATA]\n'+JSON.stringify(plan,null,2);
}
function openPasteReviewSheet(){
 sheet('Paste AI JSON reply',
  '<p>Paste the JSON reply from your external or local chatbot. Cadence normalises it identically to an in-app AI review.</p>'+
  '<label for="pastedReview39">AI JSON reply</label><textarea id="pastedReview39" rows="8" placeholder="Paste ```json { ... } ``` here…"></textarea>',
  btn('applyPastedReview','Save review','btn','tick')+btn('dismiss','Cancel','link'));
}
function parseExternalAiReply(raw,r){
 const text=String(raw||'').trim();
 if(!text||!r)return null;
 const fenced=text.match(/```(?:json)?\s*([\s\S]*?)```/i);
 const candidate=(fenced?fenced[1]:text).trim();
 const start=candidate.indexOf('{'),end=candidate.lastIndexOf('}');
 if(start<0||end<=start)return null;
 try{
  const parsed=JSON.parse(candidate.slice(start,end+1));
  if(!parsed||typeof parsed!=='object')return null;
  // Flatten nested {level, proof} shapes from external chatbots before normalising.
  if(parsed.levels&&typeof parsed.levels==='object'){
   if(!parsed.confidence&&typeof parsed.levels.confidence==='string')parsed.confidence=parsed.levels.confidence;
   parsed.proof=parsed.proof&&typeof parsed.proof==='object'?{...parsed.proof}:{};
   for(const k of ['accuracy','range','coherence','interaction']){
    const val=parsed.levels[k];
    if(val&&typeof val==='object'){
     if(typeof val.proof==='string'&&!parsed.proof[k])parsed.proof[k]=val.proof;
     parsed.levels[k]=typeof val.level==='string'?val.level:null;
    }
   }
  }
  return normaliseReview(r,parsed);
 }catch(e){return null;}
}
function parseExternalCompareReply(raw,r){
 const text=String(raw||'').trim();
 if(!text||!r)return null;
 const fenced=text.match(/```(?:json)?\s*([\s\S]*?)```/i);
 const candidate=(fenced?fenced[1]:text).trim();
 const start=candidate.indexOf('{'),end=candidate.lastIndexOf('}');
 if(start<0||end<=start)return null;
 try{
  const parsed=JSON.parse(candidate.slice(start,end+1));
  if(!parsed||typeof parsed!=='object')return null;
  const list=Array.isArray(parsed.answerReviews)?parsed.answerReviews:Array.isArray(parsed.comparisons)?parsed.comparisons:null;
  if(!list)return null;
  const mapped=list.map(c=>({
   id:String(c?.id||''),
   quote:typeof c?.quote==='string'&&c.quote.trim()?c.quote:String(c?.original||'').slice(0,500),
   corrected:typeof c?.corrected==='string'?c.corrected:String(c?.natural||''),
   upgrade:typeof c?.upgrade==='string'?c.upgrade:String(c?.b2||c?.b2Upgrade||c?.c1||c?.c2||''),
   coach:typeof c?.coach==='string'?c.coach:Array.isArray(c?.corrections)?c.corrections.filter(x=>typeof x==='string').join(' · '):''
  }));
  const accepted=validatedAnswers35(r,mapped);
  if(accepted.length)return accepted;
  // Non-ESL sessions (Live, Debate, Role-play, Switch) use exchanges37(r) in plan37(r).
  const exRows=typeof exchanges37==='function'?exchanges37(r):[];
  if(!exRows.length)return null;
  const byId=new Map(exRows.map(x=>[String(x.id),x]));
  const seen=new Set(),out=[];
  for(const m of mapped){
   const row=byId.get(m.id);
   if(!row||seen.has(m.id))continue;
   const corrected=clean20(m.corrected,4000),upgrade=r.level==='C2'?'':clean20(m.upgrade,4000),coach=clean20(m.coach,800);
   if(!corrected&&!upgrade&&!coach)continue;
   const quote=clean20(m.quote||row.answer,500);
   out.push({id:m.id,quote,corrected,upgrade,coach});seen.add(m.id);
  }
  return out.length?out:null;
 }catch(e){return null;}
}
function savePastedCompareRows(r,compareRows){
 const exRows=typeof exchanges37==='function'?exchanges37(r):[];
 const exMap=new Map(exRows.map(x=>[String(x.id),x]));
 const built=compareRows.map(row=>{
  const src=exMap.get(String(row.id));
  if(!src)return null;
  const corrected=clean20(row.corrected||row.upgrade||src.answer,180000);
  const upgrade=clean20(row.upgrade||corrected,180000);
  const why=clean20(row.coach||'Natural wording adjustment.',180000);
  return {id:src.id,level:r.level,question:src.prompt,source:src.answer,corrected,upgrade,why};
 }).filter(Boolean);
 const validNew=typeof validUpgrades37==='function'?validUpgrades37(r,built):[];
 const prevUp=typeof validUpgrades37==='function'?validUpgrades37(r):[];
 const mergedUp=new Map(prevUp.map(x=>[String(x.id),x]));
 for(const u of validNew)mergedUp.set(String(u.id),u);
 const upgrades37=[...mergedUp.values()].sort((a,b)=>Number(a.id)-Number(b.id));
 const prevAns=Array.isArray(r.ai?.answerReviews)?r.ai.answerReviews:[];
 const mergedAns=new Map(prevAns.map(x=>[String(x.id),x]));
 for(const row of compareRows)mergedAns.set(String(row.id),row);
 const ai={...r.ai,answerReviews:[...mergedAns.values()].sort((a,b)=>Number(a.id)-Number(b.id))};
 const idx=state.log.findIndex(x=>x.id===r.id);
 r.ai=ai;
 if(upgrades37.length)r.upgrades37=upgrades37;
 if(idx>=0)state.log[idx]=r;else state.log.unshift(r);
 return persist();
}
function applyPastedReview(){
 const raw=$('pastedReview39')?.value?.trim()||'';
 if(!raw)return toast('Paste the JSON reply first.');
 if(!item)return toast('No active session to attach this review to.');
 const compareRows=parseExternalCompareReply(raw,item);
 if(compareRows){
  if(!item.ai?.usable)return toast('Paste the main review JSON first, then paste the comparison JSON.');
  if(savePastedCompareRows(item,compareRows)){hide();render(false);toast('Saved '+compareRows.length+' answer comparison(s).');}
  else toast('Could not save comparisons. Free up space and retry.');
  return;
 }
 const parsed=parseExternalAiReply(raw,item);
 if(!parsed)return toast('Could not parse JSON reply. Paste valid JSON matching the copied prompt.');
 if(item.ai?.usable){
  pendingReview22=state.log.includes(item)?{id:item.id,provider:'manual',model:'Pasted reply',reportedModel:'',result:parsed}:null;
  const actions=pendingReview22
   ?btn('keepOriginalReview22','Keep original report','btn')+btn('replaceReport22','Replace report','btn alt')
   :btn('dismiss','Done','btn');
  sheet('Second opinion ready',
   '<small class="modelId">Pasted reply</small><small>Current focus</small><p>'+esc(item.ai.focus||'')+'</p><small>New focus</small><p>'+esc(parsed.focus||'')+'</p><small>New drill</small><p>'+esc(parsed.drill||'')+'</p>',
   actions);
  return;
 }
 const idx=state.log.findIndex(r=>r.id===item.id);
 item.ai=parsed;item.provider='manual';item.reportModel='Pasted reply';
 if(idx>=0)state.log[idx]=item;else state.log.unshift(item);
 if(persist()){hide();render(false);toast('Review saved on this phone.');}
 else toast('Could not save review. Free up space and retry.');
}
function openPasteCompareSheet(){
 sheet('Paste comparison JSON',
  '<p>Paste the JSON reply from the comparison prompt. Cadence merges each answer comparison directly into this review.</p>'+
  '<label for="pastedCompare39">Comparison JSON reply</label><textarea id="pastedCompare39" rows="8" placeholder="Paste ```json { &quot;answerReviews&quot;: [...] } ``` here…"></textarea>',
  btn('applyPastedCompare','Save comparisons','btn','tick')+btn('dismiss','Cancel','link'));
}
function applyPastedCompare(){
 const raw=$('pastedCompare39')?.value?.trim()||'';
 if(!raw)return toast('Paste the comparison JSON first.');
 if(!item)return toast('No active session to attach comparisons to.');
 if(!item.ai?.usable)return toast('Paste or run the main review first, then paste the comparison JSON.');
 const compareRows=parseExternalCompareReply(raw,item);
 if(!compareRows)return toast('Could not parse comparison JSON. Paste valid answerReviews or comparisons JSON matching the copied prompt.');
 if(savePastedCompareRows(item,compareRows)){hide();render(false);toast('Saved '+compareRows.length+' answer comparison(s).');}
 else toast('Could not save comparisons. Free up space and retry.');
}
function reviewConsent(provider,preserveShare=false){
 if(!transcriptReady20(item)||item.flagged||!['nvidia','google'].includes(provider)||!selectedModel(provider))return;
 if(!hasKey(provider)){send(provider==='nvidia'?'nvidiaKey':'googleKey');return}
 if(!preserveShare&&typeof item.seconds==='number'&&item.seconds>180&&!asReview20(item)?.check&&shareable(item.id))shareReport=true;
 const gOnly=item.esl23?.kind==='grammar';
 const name=providerName(provider),primaryModel=selectedModel(provider);
 consent={id:item.id,provider,model:primaryModel,fallbacks:[],grammar23:gOnly,text:reviewText(item)};
 if(!item.ai&&provider==='google'&&state.prefs.feedbackView==='Detailed')consent.compare=plan37(item);
 const hasCompare=consent.compare&&!consent.compare.tooLong;
 const policy=gOnly?'No audio attached. Grammar feedback only. Billing and provider retention apply.':'No audio attached. Billing and provider retention apply.';
 sheet(gOnly?'Grammar review preview':'Review before sending',
  '<b class="modelId">'+esc(name+' · '+consent.model)+'</b><small>'+policy+'</small>'+(asReview20(item).check?'<small>Tutor memory is off for this check.</small>':memoryOption(true))+
  '<details class="preview"><summary>See the exact text</summary><p class="transcript">'+esc(consent.text)+'</p></details>'+
  '<div class="tools manualReviewTools">'+
   btn('copyReviewBundle','Copy review prompt + session','soft','book',provider)+
   btn('pasteReviewReply','Paste review JSON','soft','tick')+
  '</div>'+
  (hasCompare?'<div class="tools manualReviewTools">'+
   btn('copyCompareBundle','Copy comparison prompt','soft','book',provider)+
   btn('pasteCompareReply','Paste comparison JSON','soft','tick')+
  '</div>':'')+
  (consent.compare?.tooLong?preview37(consent.compare):consent.compare?preview37(consent.compare)+'<label class="compareOpt37"><input type="checkbox" id="include37"> Also compare answers with Google</label>':''),
  btn('confirmReview','Send to '+name,'btn','arrow',provider)+btn('dismiss','Keep private','btn alt'));
}
function autoReviewWithGemini(){
 if(!item||!transcriptReady20(item)||item.flagged||item.ai?.usable||busy)return false;
 if(!hasKey('google')||!selectedModel('google')||allowance8(false).left<=0)return false;
 shareReport=typeof item.seconds==='number'&&item.seconds>180&&!asReview20(item)?.check&&shareable(item.id);
 const gOnly=item.esl23?.kind==='grammar';
 const text=reviewText(item);
 upgradeJob37=null;
 consent=null;
 shareReport=false;
 reviewProvider='google';
 requested=item.id;
 reviewError='';
 showBusy('Asking Gemini');
 const payload={provider:'google',text,model:selectedModel('google')};
 if(gOnly)payload.grammar23=true;
 else if(deviceEsl31(item))payload.deviceEsl31=true;
 send('liveReview',payload);
 return true;
}
function requestReview(provider){
 if(!transcriptReady20(item)||item.flagged||!['nvidia','google'].includes(provider)||!selectedModel(provider)||!hasKey(provider)||busy)return;
 if(consent?.provider!==provider||consent.model!==selectedModel(provider)||consent.id!==item.id||consent.text!==reviewText(item))return;
 const text=consent.text,grammar23=!!consent.grammar23;
 upgradeJob37=consent.compare&&document.getElementById('include37')?.checked?consent.compare:null;
 consent=null;
 shareReport=false;
 reviewProvider=provider;
 requested=item.id;
 reviewError='';
 showBusy('Asking '+providerName(provider));
 const payload={provider,text,model:selectedModel(provider)};
 if(grammar23)payload.grammar23=true;
 else if(deviceEsl31(item))payload.deviceEsl31=true;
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
 copy.ai.promptVersion=copy.ai.shadow?'shadow-30.1':'audio-30.0';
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
 if(typeof v?.usable!=='boolean')throw Error();
 const missing=['strength','focus','drill'].filter(k=>typeof v[k]!=='string'||!v[k].trim());
 const partial=[...new Set([...(typeof v._partial==='string'?v._partial.split(/,\s*/):[]),...missing])].join(', ');
 const transcript=learnerText(r),audioTranscript=r.audioReview23&&typeof v.transcript==='string'?v.transcript.trim():'';
 const gOnly=r.esl23?.kind==='grammar'||v.grammarOnly===true;
 const report=C.normalise({...v,_partial:partial,...(gOnly?{grammarOnly:true}:{}),transcript:audioTranscript||transcript});
 const sources=r.turns.filter(t=>t.who==='input').map(t=>t.text);
 if(audioTranscript)sources.push(audioTranscript);
 C.groundQuotes(report,sources);
 const answers=validatedAnswers35(r,v.answerReviews);
 if(answers.length)report.answerReviews=answers;
 if(v.usable&&missing.length===3&&!report.corrections.length&&!report.phrases.length&&!report.grammar&&!report.original)throw Error('Empty coaching response');
 if(!r.audioReview23){report.levels.fluency=report.levels.clarity=null;}
 if(typed28(r)||deviceEsl31(r)){report.levels={};report.confidence='low';report.proof={};report.usage={};report.pronunciation=[];delete report.nextPractice}
 if(report.grammarUse){
  const supplied=' '+phraseText([r.text,r.prompt,...r.turns.filter(t=>t.who==='output').map(t=>t.text)].join(' '))+' ';
  report.grammarUse=report.grammarUse.filter(u=>!supplied.includes(' '+phraseText(u.quote)+' '));
 }
 const words=Math.max(C.stats({transcript},r.seconds).words,audioTranscript?C.stats({transcript:audioTranscript},r.seconds).words:0);
 suppressShortEstimate(report,words);
 if(C.transcriptUncertain(r,audioTranscript||transcript)){
  for(const k of Object.keys(report.levels))report.levels[k]=null;
  report.confidence='low';report.usage={};report.proof={};delete report.nextPractice;
  report.uncertainTranscript=true;
 }
 if(r.check&&report.rubric===C.rubric)for(const k of ['accuracy','range','coherence','interaction'])if(!report.proof[k])report.levels[k]=null;
 if(report.confidence==='high')report.confidence='medium';
 if(!r.audioReview23)report.transcript=''; // Keep the original attributed turns as the only copy.
 let genuineCount=0;
 report.corrections=report.corrections.filter(c=>C.optionalWording(c)||++genuineCount<=3);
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
 let result;
 try{
  result=normaliseReview({...asReview20(item),audioReview23:false},{...v,rubric:C.rubric});
 }catch(e){
  busy=requested=reviewProvider=reviewError='';hide();
  reviewError='The provider returned a malformed report. Your transcript is still available.';
  render(false);return;
 }
 result.promptVersion=result.grammarOnly?'grammar-30.0':REVIEW_PROMPT_VERSION;
 excludeCorrections(result,item.ai?.dismissedCorrections,item.ai?.dismissedTags);
 if(item.ai?.usable||(!isDraft()&&item.ai&&item.ai.strength&&item.ai.drill)){
  busy=requested=reviewProvider=reviewError='';hide();
  pendingReview22=state.log.includes(item)?{id:item.id,provider:usedProvider,model:usedModel,reported:v._reported,result}:null;
  const rows=topMistakes36({...item,caption:speech20(item),ai:result}).map(i=>{
   const c=result.corrections[i];
   return '<p>'+esc(c.said)+' → '+esc(c.better)+'</p>';
  }).join('');
  const actions=pendingReview22?btn('keepOriginalReview22','Keep original report','btn')+btn('replaceReportConfirm22','Replace report','btn alt'):btn('dismiss','Keep original report','btn');
  sheet('Second opinion','<small>'+esc(providerName(usedProvider)+' · '+usedModel)+'</small><h2>'+esc(result.focus)+'</h2><p>'+esc(result.strength)+'</p>'+rows+
    partialNote31(result)+wordRows22({ai:result}).slice(0,6).map(w=>phraseRow22(w,w.index,true)).join('')+
    '<p>'+esc(result.drill)+'</p><small>Previous focus</small><p>'+esc(item.ai.focus)+'</p><small>'+(pendingReview22?'Your saved report and grades stay unchanged unless you confirm Replace report.':'This opinion closes without saving.')+'</small>',actions);
  return;
 }
 if(!isLive20(item)){
  result.transcript=speech20(item);result.confidence='low';
  const copy={...item,ai:result,textReview20:true,provider:usedProvider,reportModel:usedModel};
  if(result.usable){localWords22(copy);if(!typed28(copy)){copy.spoken=observedPhrases(copy);copy.speech=phraseStats(copy);indexCheck(copy)}}
  busy=requested=reviewProvider=reviewError='';
  hide();const saved=change20(item,copy);render();if(saved&&upgradeJob37)sendUpgrade37();return;
 }
 item.ai=result;localWords22(item);
 item.provider=usedProvider;
 item.reportModel=usedModel;
 if(validId('nvidia',v._reported)&&usedModel!==v._reported)item.reportedModel=v._reported;
 busy=requested=reviewProvider=reviewError='';
 hide();
 const saved=saveConversation();
 render();
 if(saved&&upgradeJob37)sendUpgrade37();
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
 if(x.esl23&&r.voiceModel==='device-esl31'){
  x.voiceModel=r.voiceModel;x.note=null;
  const size=eslTopicById(x.esl23.id)?.questions.length||0;
  if(Array.isArray(r.remaining31))x.remaining31=[...new Set(r.remaining31.filter(i=>Number.isInteger(i)&&i>=0&&i<size))];
 }
 x.audioReview23=!deviceEsl31(x)&&r.audioReview23===true;
 if(r.check===true&&x.adaptive&&!x.memoryUsed&&x.coaching==='end'){
  if(r.mock){
   if(!Number.isInteger(r.mock.completed)||r.mock.completed<0||r.mock.completed>4)throw Error();
   x.mock={form:formIndex(r.mock.form),repeat:r.mock.repeat===true,completed:r.mock.completed};
  }
  x.check=true;x.audioCheck=audioEvidence(r.audioCheck);x.sample=checkStats(x);
 }
 if(r.ai){
  x.ai=normaliseReview(x,r.ai);
  x.provider=['google','opencode','free','manual'].includes(r.provider)?r.provider:'nvidia';
  if(validId('nvidia',r.reportedModel))x.reportedModel=r.reportedModel;
  if(x.provider==='manual')x.reportModel=r.reportModel==='Pasted reply'?'Pasted reply':'Pasted reply';
  else if(x.provider==='free')x.reportModel=typeof r.reportModel==='string'&&!r.reportModel.includes('..')&&!/^(sk-|nvapi-|AIza)/i.test(r.reportModel)&&/^[\w./:-]{1,160}$/.test(r.reportModel)?r.reportModel:'legacy';
  else if(validId(x.provider,r.reportModel))x.reportModel=r.reportModel;
 }
}
function editTurn(index){
 if(item?.mode!=='live'||item.ai||!item.turns[index])return;
 const t=item.turns[index];
 sheet('Correct a caption','<p>Fix a misheard word before requesting feedback. Check the rest of the conversation for private details too.</p>'+
  '<label for="captionEdit">'+(t.who==='input'?'You':deviceEsl31(item)?'Question':'Gemini')+'</label>'+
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
  (r.ai?deviceEsl31(r)?'Answers may include edits.':'Live captions can contain mistakes.':'Tap a caption to correct it before sending.')+'</small>'+
  r.turns.map((t,i)=>{
   const role=t.who==='input'?'input':'output';
   const contents='<b>'+(role==='input'?'You':deviceEsl31(r)?'Question':'Gemini')+'</b><span>'+esc(t.text)+'</span>';
   return r.ai?'<div class="speech '+role+'">'+contents+'</div>':
    '<button class="speech '+role+'" data-a="editTurn" data-v="'+i+'">'+contents+'<small>Edit</small></button>';
  }).join('')+'</details>';
}
function practicePlan(r){
 const tasks=reportSteps(r).map((s,i)=>
  '<button class="planStep" data-a="reportStep" data-v="'+i+'"><span class="step">'+(i+1)+'</span><span class="grow"><b>'+esc(s.title)+' · '+short(s.seconds)+'</b><span>'+esc(s.detail)+'</span></span>'+ic('right',17)+'</button>').join('');
 return group(fold('reportPlan','Your practice plan','15 minutes · 4 exercises',tasks,'clock'));
}
function voiceSource(r){
 return deviceEsl31(r)?'Device practice':r.mode==='live'?'Gemini Live':isFeedback(r)?'Imported · Gemini chat':'Recording feedback';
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
function repeatedLanguage31(r){
 if(r.mode!=='topic'&&!r.esl23)return '';
 const text=(r.mode==='live'?learnerText(r):r.ai.transcript||r.caption||'').toLowerCase();
 const rows=['yeah','right now','you know','so i think','what will happen','very very','more and more','basically','actually'].map(p=>[p,(text.match(new RegExp('\\b'+p+'\\b','g'))||[]).length]).filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]).slice(0,4);
 return rows.length?more22('repeatedLanguage31','Repeated expressions',rows.map(([p,n])=>dataLine(p,n+' times')).join('')+'<small>Repetition can be natural. Try retelling one point without the most frequent expression.</small>'):'';
}
function patternEvidence31(r,fixes){
 const units=[];
 let partner=true;
 const norm=s=>' '+String(s).toLowerCase().replace(/[^a-z0-9']+/g,' ').trim()+' ';
 if(r.mode==='live'){
  for(const t of r.turns||[]){
   if(t.who==='output'){partner=true;continue}
   if(partner)units.push(t.text);else units[units.length-1]+=' '+t.text;
   partner=false;
  }
 }else units.push(...(r.ai?.transcript||r.caption||'').split(/[.!?]+\s+|\n+/));
 const lines=units.map(norm),found=new Map();
 for(const c of fixes){
  if(C.optionalWording(c))continue;
  const hits=new Map();
  for(const q of [c.said,...(c.repeats||'').split('|')]){
   const clean=norm(q);
   if(clean.trim().split(' ').length<2)continue;
   lines.forEach((line,index)=>{
    if(!hits.has(index)&&line.includes(clean))hits.set(index,q.trim());
   });
  }
  found.set(c,[...hits]);
 }
 return found;
}
function rankedMistakes36(r){
 const fixes=r.ai?.corrections||[];
 const evidence=patternEvidence31(r,fixes),groups=new Map();
 const priorCounts=typeof state!=='undefined'&&Array.isArray(state.log)?C.recurringMistakes(state.log,r.id):new Map();
 fixes.forEach((c,index)=>{
  if(C.optionalWording(c)||!c.said||!c.better||c.said===c.better)return;
  const tag=C.skillTag(c.tag);
  const key=tag&&tag!=='expression'?tag:'example:'+c.said.toLowerCase().trim();
  const hits=evidence.get(c)||[];
  const priorSessions=tag&&tag!=='expression'?(priorCounts.get(tag)||0):0;
  const impact=c.impact==='high'?1:0;
  const cat=C.classifyCorrection(c);
  if(!groups.has(key))groups.set(key,{index,representativeHits:hits.length,examples:new Map(),priorSessions,impact,cat});
  const group=groups.get(key);
  if(impact>group.impact)group.impact=impact;
  if(cat==='grammar')group.cat='grammar';
  if(hits.length>group.representativeHits){
   group.index=index;
   group.representativeHits=hits.length;
  }
  for(const [unit,quote] of hits)if(!group.examples.has(unit))group.examples.set(unit,quote);
 });
 const score=g=>(g.impact*3)+(Math.min(4,g.priorSessions)*2)+g.examples.size+(g.cat==='grammar'?0.5:0);
 return [...groups.values()].filter(group=>group.examples.size>=2)
  .sort((a,b)=>score(b)-score(a)||b.examples.size-a.examples.size||a.index-b.index).slice(0,3);
}
function crossSessionMistakes11(r){
 const fixes=r.ai?.corrections||[];
 const priorCounts=typeof state!=='undefined'&&Array.isArray(state.log)?C.recurringMistakes(state.log,r.id):new Map();
 if(!priorCounts.size)return [];
 const inSession=new Set(rankedMistakes36(r).map(g=>C.skillTag(fixes[g.index]?.tag)));
 const out=[],seen=new Set();
 fixes.forEach((c,index)=>{
  if(C.optionalWording(c)||!c.said||!c.better||c.said===c.better)return;
  const tag=C.skillTag(c.tag);
  if(!tag||tag==='expression'||inSession.has(tag)||seen.has(tag))return;
  const priorSessions=priorCounts.get(tag)||0;
  if(priorSessions<1)return;
  seen.add(tag);
  out.push({index,tag,priorSessions,impact:c.impact==='high'?1:0,cat:C.classifyCorrection(c)});
 });
 return out.sort((a,b)=>(b.impact*3+b.priorSessions)-(a.impact*3+a.priorSessions)||a.index-b.index).slice(0,3);
}
function topMistakes36(r){
 return rankedMistakes36(r).map(group=>group.index);
}
function shortReason32(reason,view){
 const first=view==='Detailed'?null:reason.match(/^.{1,175}?[.!?](?=\s|$)/)?.[0];
 if(first&&first.length<reason.length)return '<p>'+esc(first)+'</p><details><summary>More explanation</summary><p>'+esc(reason.slice(first.length).trim())+'</p></details>';
 return '<p>'+esc(reason)+'</p>';
}
function correctionPanel(r,view='Balanced'){
 const spk=typeof speakIcon==='function'?(t,l)=>speakIcon(t,l):()=>'';
 const note=r.ai.uncertainTranscript&&!typed28(r)?'<small role="status">Transcript had unclear parts. Level estimates are paused; check what you said before practising a correction.</small>':
  r.ai.tooShortForLevel&&!typed28(r)?'<small role="status">Too little speech for a level estimate.</small>':
  r.ai.confidence==='low'&&!typed28(r)?'<small role="status">Check the transcript before practising a correction. The review has limited evidence.</small>':'';
 const rawFixes=r.ai.corrections||[];
 const optionalFixes=rawFixes.filter(c=>c&&C.optionalWording(c)&&c.better);
 const optionalBlock=optionalFixes.length&&view!=='Quick'?
  more22('optionalWording32','Natural alternatives ('+optionalFixes.length+')',
   '<small class="optionalAltNote">Acceptable alternatives and style suggestions only — not errors. Excluded from your mistake count and mastery tracking.</small>'+
   optionalFixes.map((c,idx)=>{
    const optLabel=C.classifyCorrection(c)==='alternative'?'Acceptable alternative':'Style suggestion';
    return '<div class="optionalAltRow">'+(c.said?'<small>You said</small><p class="altSaid">'+esc(c.said)+'</p>':'')+
     '<div class="speakRow"><small>'+optLabel+'</small>'+spk(c.better,'Listen to alternative '+(idx+1))+'</div><p><b>'+esc(c.better)+'</b></p><small>'+esc(C.simpleCorrectionWhy(c))+'</small></div>';
   }).join('')):'';
 const fixes=rankedMistakes36(r),unit=r.mode==='live'?'answer':'sentence';
 const crossFixes=view==='Quick'?[]:crossSessionMistakes11(r).slice(0,Math.max(0,3-fixes.length));
 const crossBlock=crossFixes.length?more22('crossSession11','Recurring across sessions ('+crossFixes.length+')',
  crossFixes.map(({index,priorSessions,impact,cat})=>{
   const c=rawFixes[index];
   const kindLabel=cat==='unnatural'?'Unnatural phrasing':'Grammar error';
   const meta=[c.tag||'Correction',kindLabel,'Also in '+priorSessions+' earlier session'+(priorSessions===1?'':'s'),impact?'High impact':''].filter(Boolean).join(' · ');
   return '<div class="optionalAltRow"><div class="speakRow"><small>'+esc(meta)+'</small>'+spk(c.better,'Listen to recurring correction')+'</div><p class="altSaid">'+esc(c.said)+'</p><p><b>'+esc(c.better)+'</b></p><small>'+esc(C.simpleCorrectionWhy(c))+'</small></div>';
  }).join('')):'';
 if(!fixes.length)return note+(view==='Quick'?'':box('<p>No recurring mistakes were identified in this session.</p>'))+crossBlock+optionalBlock;
 if(view==='Quick')return note+fixes.map(({index,examples,priorSessions,impact,cat})=>{
  const c=rawFixes[index];
  const kindLabel=cat==='unnatural'?'Unnatural phrasing':'Grammar';
  const meta=[c.tag||kindLabel,examples.size+' '+unit+(examples.size===1?'':'s'),priorSessions?priorSessions+' earlier session'+(priorSessions===1?'':'s'):'',impact?'High impact':''].filter(Boolean).join(' · ');
  return '<div class="quickFix"><div class="speakRow"><small>'+esc(meta)+'</small>'+spk(c.better,'Listen to correction')+'</div><p>'+esc(c.better)+'</p></div>';
 }).join('');
 const chapters=sessionChapters(rawFixes,r.id||'');
 const cards=fixes.map(({index:i,examples,priorSessions,impact,cat})=>{
  const c=rawFixes[i],id=chapters.find(p=>p.correction===c)?.id;
  const [original,corrected]=typeof mistakeComparison32==='function'&&c.said&&c.better?mistakeComparison32(c.said,c.better):[esc(c.said),esc(c.better)];
  const kindLabel=cat==='unnatural'?'Unnatural phrasing':'Grammar error';
  const meta=[c.tag||'Correction',kindLabel,examples.size+' '+unit+(examples.size===1?'':'s'),priorSessions?'Also in '+priorSessions+' earlier session'+(priorSessions===1?'':'s'):'',impact?'High impact':''].filter(Boolean).join(' · ');
  return '<div class="fix"><details class="reviewFix"'+(view==='Detailed'?' open':'')+'><summary><span class="speakRow"><span class="fixPreview grow">'+
   '<small>'+esc(meta)+'</small><b>'+corrected+'</b></span>'+spk(c.better,'Listen to '+(c.tag||'correction'))+'</span></summary>'+
   '<div class="fixBody"><small>You said</small><p class="said">'+original+'</p>'+
   '<p>'+esc(C.simpleCorrectionWhy(c))+'</p>'+
   '<div class="tools">'+btn('choice32','Practise this mistake','btn alt','tick','report:'+i)+btn('correct','Hear it','link','sound',i)+
   btn('liveFix33','Gemini Live','soft','mic','report:'+i)+(id?btn('unit','Study Unit '+id,'soft','book',id):'')+'</div>'+
   (state.log.includes(r)?'<div class="tools">'+btn('dismissCorrection','Dismiss','link','',i)+'</div>':'')+
   '</div></details></div>';
 });
 const allBetter=fixes.map(({index:i})=>rawFixes[i].better).filter(Boolean).join('. ');
 return note+section('Recurring mistakes','<span class="rowHead">'+pil(cards.length)+spk(allBetter,'Listen to all recurring mistakes')+'</span>')+box(cards.join(''))+crossBlock+optionalBlock;
}
function studyPanel(r,prev){
 const a=r.ai;
 const data=isFeedback(r)||deviceEsl31(r)?'':fold('estimates',r.mode==='live'?'Language profile':'Speaking profile','Skill estimates for this sample',
  skills(r,prev)+Object.entries(a.usage||{}).map(([key,point])=>dataLine(focusLabels[key],point.level)+'<p class="quote">'+esc(point.quote)+'</p>').join('')+(a.evidence?'<p>'+esc(a.evidence)+'</p>':''),'chart');
 return data?group(data):'';
}
function liveReport(r){
 const draft=isDraft(),a=r.ai,words=C.stats({transcript:learnerText(r)},r.seconds).words;
 const styleNote=r.style&&r.helpCount?'<small>'+esc(styleNames[styleKey(r.style)])+' partner · Practice only</small>':'';
 const summary=styleNote+(r.mock?mockResult(r):r.check?checkResult(r):'');
 let analysis='';
 const gOnly=r.esl23?.kind==='grammar';
 const audioEligible=!gOnly&&!r.check&&!r.mock&&canPlay(r);
 if(a){
  analysis=section(gOnly?'Grammar feedback':'Language feedback')+
   coachingFeedback(r,state.log.find(t=>t.mode==='live'&&t.time<r.time&&t.ai?.usable))+
   (!a.usable&&!r.flagged&&(speech20(r)||audioEligible&&googleReady)?more22('reviewAgain','Re-evaluate session',(audioEligible&&googleReady?btn('sendGoogleAudio','Check all 6 skills with audio + Q&amp;A','btn alt','sound'):'')+reportControls()):'');
 }else{
  analysis=box('<h2>'+(gOnly?'Grammar feedback':'Get feedback')+'</h2><p>'+(gOnly?'Check grammar accuracy for '+esc(r.esl23.title)+'.':audioEligible&&googleReady?'Review the transcript or include audio for all 6 skills.':'Choose a provider and send your transcript.')+'</p>'+(audioEligible&&googleReady?btn('sendGoogleAudio','Check with audio + Q&amp;A','btn','sound'):'')+reportControls(),'analysis');
 }
 const footer=draft?
  '<div class="reportFooter">'+btn('confirmDiscard','Discard draft','link negative')+'</div>':
  '<div class="reportFooter">'+takeMenu20(r)+repeatConversation31(r)+btn('remove','Delete this session','link negative')+'</div>';
 return header(deviceEsl31(r)?'ESL review':'Live review',draft||unsavedReport===r?btn('saveCall','Save','link'):btn('done','Done','link'))+
  (unsavedReport===r?'<p role="alert">This report could not be saved. Free up space and tap Save.</p>':'')+
  '<div class="liveReportHero">'+
  '<h1 class="sessionTitle">'+(draft?'Your conversation':'Session recap')+'</h1>'+
  '<div class="callFacts">'+(deviceEsl31(r)?checkStats(r).exchanges+' answers':ic('clock',16)+clock(r.seconds))+' <span>·</span> '+words+' words <span>·</span> '+fmt(r.time)+'</div>'+
  '</div>'+
  '<details class="sceneContext"><summary>'+(r.own?.summary?'Summary practice':r.esl23?.kind==='grammar'?'Grammar topic':r.esl23?'ESL topic':r.adaptive?'Conversation topic':'Practice scene')+'</summary><p>'+esc(r.prompt)+'</p></details>'+
  (r.slot>=0?box(eyebrow('Daily lesson')+'<p>'+esc(C.participation(r).why||'Activity complete')+'</p>'+(draft?'<small>Save this conversation to count your participation.</small>':nextStep(r))):'')+
  playback20(r)+summary+checkWarning(r)+transcriptPanel(r)+analysis+footer;
}
function deviceEsl31(r){return !!r?.esl23&&r.voiceModel==='device-esl31'}
function repeatConversation31(r){
 return deviceEsl31(r)?btn('eslRepeat31','Practise these questions again','btn alt','refresh',r.esl23.id):
  resumeButton(r)+btn('repeatLive','Practise this scene again','btn alt','refresh');
}
