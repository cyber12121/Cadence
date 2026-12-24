// Mistake notebook & revision quiz UI (extracted from app.js)
const MISTAKE_BATCH_SIZE=5;
let mistakeViewMode36='active';
function cleanMistakeMem36(raw){
 const out={};
 if(!raw||typeof raw!=='object')return out;
 const entries=Object.entries(raw).slice(0,1000);
 for(const [k,v] of entries){
  if(typeof k!=='string'||!k||k.length>240||!v||typeof v!=='object')continue;
  const ok=Number.isInteger(v.ok)?Math.max(0,Math.min(10,v.ok)):0;
  const mastered=!!v.mastered;
  const updated=Number.isFinite(v.updated)?v.updated:0;
  out[k]={ok,mastered,updated};
 }
 return out;
}
function mistakeMem36(){
 if(!state.mistakeMem36||typeof state.mistakeMem36!=='object')state.mistakeMem36={};
 return state.mistakeMem36;
}
function mistakeItemId36(kind,entry){
 if(kind==='grammar')return 'g:'+JSON.stringify([entry?.said||'',entry?.better||'']).toLowerCase().slice(0,220);
 return 'w:'+normalPhrase(entry?.phrase||'').slice(0,120);
}
function isMistakeMastered36(id){
 return !!(id&&mistakeMem36()[id]?.mastered);
}
function setMistakeMastered36(id,mastered=true){
 if(!id)return false;
 mistakeMem36()[id]={ok:mastered?2:0,mastered:!!mastered,updated:Date.now()};
 persist();
 return true;
}
function recordMistakeQuiz36(id,correct){
 if(!id)return {ok:0,justMastered:false,mastered:false};
 const mem=mistakeMem36(),prev=mem[id]||{ok:0,mastered:false,updated:0};
 const nextOk=correct?Math.min(10,(prev.ok||0)+1):0;
 const justMastered=!prev.mastered&&nextOk>=2;
 const mastered=correct?(prev.mastered||nextOk>=2):false;
 mem[id]={ok:nextOk,mastered,updated:Date.now()};
 persist();
 return {ok:nextOk,justMastered,mastered};
}
function startDayQuiz36(key){
 const items=dayReviewItems36(selectedMistakeRows36());
 startRevisionQuiz36(items,key,{includeMastered:!!key||mistakeViewMode36==='mastered'});
}
function mistakeChapters36(tab,rows,includeMastered){
 const fallbackLabel=tab==='grammar'?'General Grammar':tab==='vocabulary'?'General Vocabulary':'Everyday Expressions';
 const byChapter=[],byChapterMap=new Map();
 const add=(label,time)=>{
  const ch=label||fallbackLabel;
  if(!byChapterMap.has(ch)){const g={label:ch,latest:Number.isFinite(time)?time:0,count:0};byChapterMap.set(ch,g);byChapter.push(g);}
  const g=byChapterMap.get(ch);
  if(Number.isFinite(time)&&time>g.latest)g.latest=time;
  g.count++;
 };
 if(tab==='grammar'){
  for(const r of rows){
   for(const {fix} of grammarMistakes36(r)){
    const m=isMistakeMastered36(mistakeItemId36('grammar',fix));
    if(includeMastered?m:!m)add(C.grammarChapter(fix),r.time);
   }
  }
 }else{
  for(const w of dayWords36(rows)){
   const isPhrase=/\s/.test(w.phrase.trim());
   if((tab==='phrases'&&!isPhrase)||(tab==='vocabulary'&&isPhrase))continue;
   const m=isMistakeMastered36(mistakeItemId36('word',w));
   if(includeMastered?m:!m)add(tab==='phrases'?C.phraseChapter(w):C.vocabChapter(w),w.time);
  }
 }
 byChapter.sort((a,b)=>{
  if(a.label===fallbackLabel&&b.label!==fallbackLabel)return 1;
  if(b.label===fallbackLabel&&a.label!==fallbackLabel)return -1;
  return (b.count-a.count)||(b.latest-a.latest)||a.label.localeCompare(b.label);
 });
 return byChapter.map(g=>g.label);
}
function nextChapter36(round){
 if(!round?.chapterTab||!round.chapterName)return '';
 const live=new Set(mistakeChapters36(round.chapterTab,selectedMistakeRows36(),!!round.includeMastered));
 const order=Array.isArray(round.chapterOrder)&&round.chapterOrder.length?round.chapterOrder:[...live];
 const idx=order.indexOf(round.chapterName);
 const after=idx>=0?order.slice(idx+1):[];
 const before=idx>0?order.slice(0,idx):[];
 for(const ch of [...after,...before])if(ch!==round.chapterName&&live.has(ch))return ch;
 for(const ch of live)if(ch!==round.chapterName)return ch;
 return '';
}
function startChapterQuiz36(tab,chapter){
 const rows=selectedMistakeRows36();
 const includeMastered=mistakeViewMode36==='mastered';
 const fallbackLabel=tab==='grammar'?'General Grammar':tab==='vocabulary'?'General Vocabulary':'Everyday Expressions';
 const chapterOrder=mistakeChapters36(tab,rows,includeMastered);
 if(tab==='grammar'){
  const grammar=rows.flatMap(r=>grammarMistakes36(r).map(({fix})=>({...fix,time:r.time}))).filter(fix=>{
   const ch=C.grammarChapter(fix)||fallbackLabel;
   return ch===chapter&&(includeMastered?isMistakeMastered36(mistakeItemId36('grammar',fix)):!isMistakeMastered36(mistakeItemId36('grammar',fix)));
  });
  return startRevisionQuiz36({grammar,words:[]},'',{scopeLabel:chapter,includeMastered,chapterTab:tab,chapterName:chapter,chapterOrder});
 }
 const words=dayWords36(rows).filter(w=>{
  const isPhrase=/\s/.test(w.phrase.trim());
  if(tab==='phrases'&&!isPhrase)return false;
  if(tab==='vocabulary'&&isPhrase)return false;
  const ch=(tab==='phrases'?C.phraseChapter(w):C.vocabChapter(w))||fallbackLabel;
  return ch===chapter&&(includeMastered?isMistakeMastered36(mistakeItemId36('word',w)):!isMistakeMastered36(mistakeItemId36('word',w)));
 });
 return startRevisionQuiz36({grammar:[],words},'',{scopeLabel:chapter,includeMastered,chapterTab:tab,chapterName:chapter,chapterOrder});
}
function startRevisionQuiz36(items,key,opts={}){
 const includeMastered=!!opts.includeMastered||!!key;
 const gCounts=new Map(),wCounts=new Map();
 const uniqueGrammar=[];
 for(const fix of (items.grammar||[])){
  const memId=mistakeItemId36('grammar',fix);
  gCounts.set(memId,(gCounts.get(memId)||0)+1);
  if(gCounts.get(memId)===1&&(!(!includeMastered&&isMistakeMastered36(memId)))){
   uniqueGrammar.push({...fix,memId});
  }
 }
 const uniqueWords=[];
 for(const w of (items.words||[])){
  const memId=mistakeItemId36('word',w);
  if(!memId||memId==='w:')continue;
  wCounts.set(memId,(wCounts.get(memId)||0)+1);
  if(wCounts.get(memId)===1&&(!(!includeMastered&&isMistakeMastered36(memId)))){
   uniqueWords.push({...w,memId});
  }
 }
 const mem=mistakeMem36();
 const terms=uniqueWords.map(w=>w.phrase);
 const wordQuestion=w=>({...wordQuestion36(w,terms),category:/\s/.test(w.phrase.trim())?'Phrases':'Vocabulary',explanation:w.improved||w.example||w.meaning,memId:w.memId,repeatCount:wCounts.get(w.memId)||1,okCount:mem[w.memId]?.ok||0,time:w.time||0});
 const selected=key&&uniqueWords.find(w=>w.key===key);
 const grammar=key?[]:uniqueGrammar.map(fix=>({...grammarQuestions36(fix)[0],category:'Grammar',explanation:fix.why,memId:fix.memId,repeatCount:gCounts.get(fix.memId)||1,okCount:mem[fix.memId]?.ok||0,time:fix.time||0}));
 const vocab=(selected?[selected]:key?[]:uniqueWords).map(wordQuestion);
 const allQuestions=[...grammar,...vocab];
 if(!allQuestions.length){toast('All items here are mastered.');return;}
 if(!key){
  allQuestions.sort((a,b)=>(b.repeatCount-a.repeatCount)||(a.okCount-b.okCount)||(b.time-a.time));
 }
 const batch=key?allQuestions:allQuestions.slice(0,MISTAKE_BATCH_SIZE);
 const moreQuestions=key?[]:allQuestions.slice(MISTAKE_BATCH_SIZE);
 dayRound36={questions:batch,moreQuestions,scopeLabel:opts.scopeLabel||'',includeMastered,chapterTab:opts.chapterTab||'',chapterName:opts.chapterName||'',chapterOrder:opts.chapterOrder||[],index:0,answered:false,score:0};
 showDayQuestion36();
}
function startNextMistakeBatch36(){
 if(!dayRound36?.moreQuestions?.length)return;
 const next=dayRound36.moreQuestions.slice(0,MISTAKE_BATCH_SIZE);
 const rest=dayRound36.moreQuestions.slice(MISTAKE_BATCH_SIZE);
 dayRound36={questions:next,moreQuestions:rest,scopeLabel:dayRound36.scopeLabel||'',includeMastered:!!dayRound36.includeMastered,chapterTab:dayRound36.chapterTab||'',chapterName:dayRound36.chapterName||'',chapterOrder:dayRound36.chapterOrder||[],index:0,answered:false,score:0};
 showDayQuestion36();
}
function showDayQuestion36(choice){
 const round=dayRound36,q=round?.questions[round.index];
 if(!q)return;
 const step=round.index+1,total=round.questions.length,pct=Math.round((step/total)*100);
 const heading=(round.scopeLabel?round.scopeLabel+' \u00b7 ':q.category+' \u00b7 ')+step+' of '+total;
 const prog='<div class="revProgWrap"><span class="pill">'+esc(q.category)+'</span><div class="revProgBar"><i style="width:'+pct+'%"></i></div><small>'+step+'/'+total+'</small></div>';
 const cueHtml=q.cue?'<div class="revCueCard"><div class="row"><p>'+esc(q.cue)+'</p><button type="button" class="speakIconBtn" data-a="say" data-v="'+esc(q.cue)+'" aria-label="Listen" title="Listen">'+ic('sound',18)+'</button></div></div>':'';
 const prompt=prog+'<h3>'+esc(q.title)+'</h3>'+cueHtml;
 const keys=['A','B','C','D'];
 if(choice===undefined)return sheet(heading,prompt+'<div class="revOptList">'+q.options.map((option,i)=>'<button type="button" class="revOpt" data-a="answerDay36" data-v="'+i+'"><span class="revOptKey">'+(keys[i]||i+1)+'</span><span>'+esc(option)+'</span></button>').join('')+'</div>');
 if(round.answered||!Number.isInteger(choice)||!q.options[choice])return;
 round.answered=true;
 const right=q.options[choice]===q.answer,last=round.index===round.questions.length-1;
 if(right)round.score++;
 if(q.category==='Grammar')Learning31.record({kind:'repairquiz',key:'choice',correct:right,hinted:false,time:Date.now()});
 else if(right)recordRecognition22(q.answer);
 const grad=q.memId?recordMistakeQuiz36(q.memId,right):{ok:0,justMastered:false,mastered:false};
 const gradNote=grad.justMastered?'<div class="revMasterBadge isMastered">Mastered \u00b7 moved out of active queue</div>':
  right&&!grad.mastered?'<div class="revMasterBadge">1 of 2 correct \u00b7 1 more to auto-master</div>':'';
 const results=q.options.map((option,i)=>{
  const correct=option===q.answer,chosen=i===choice;
  const label=[chosen?'Your answer':'',correct?'Correct answer':''].filter(Boolean).join(' · ');
  return '<li class="choiceResult33'+(correct?' correct':'')+(chosen?' selected':'')+'">'+esc(option)+(label?'<small>'+label+'</small>':'')+'</li>';
 }).join('');
 const nextCh=last&&round.chapterTab?nextChapter36(round):'';
 const nextChBtn=nextCh?btn('chapterQuiz36','Next chapter: '+esc(nextCh),remBtnCls(round),'arrow',round.chapterTab+'||'+nextCh):'';
 const nextNav=last&&!nextCh&&total===1?nextMistakeNav36():null;
 const rem=round.moreQuestions?.length||0;
 const foot=last?(rem>0?btn('moreDayQuiz36','Practice '+Math.min(MISTAKE_BATCH_SIZE,rem)+' more ('+rem+' left)','btn','arrow')+nextChBtn+btn('dismiss','Done','btn alt','tick'):
  nextCh?nextChBtn+btn('dismiss','Done','btn alt','tick'):
  nextNav?btn('mistakeNext36',nextNav.kind==='word'?'Next word':'Next mistake','btn','arrow')+btn('dismiss','Done','btn alt','tick'):
  btn('dismiss','Done','btn','tick')):btn('nextDayQuestion36','Next question','btn','arrow');
 sheet(right?'Correct':'Review your answer',prompt+gradNote+'<ul class="choiceResults33">'+results+'</ul>'+
  (q.explanation?'<div class="revCueCard"><p>'+esc(q.explanation)+'</p></div>':'')+
  (last?'<div class="revScoreCard"><b>Round complete</b><span class="pill">'+round.score+' of '+total+' correct</span></div>':''),
  foot);
}
function remBtnCls(round){return round?.moreQuestions?.length?'btn alt':'btn';}
let mistakeSearchOpen=false,mistakeQuery='';
const expandedMistakeDays=new Set();
const MISTAKE_DAY_LIMIT=6;
function filterMistakeCards(){
 const list=$('mistakeCards');
 if(!list)return;
 const query=mistakeQuery.trim().toLowerCase();
 list.classList.toggle('is-searching',!!query);
 let visible=0;
 for(const card of list.querySelectorAll('.nbEntry')){
  card.hidden=!!query&&![...card.querySelectorAll('.nbBetter,.nbSaid,.nbNote')].some(line=>
   line.textContent.slice(line.querySelector('.dayVisuallyHidden')?.textContent.length||0).toLowerCase().includes(query));
  if(!card.hidden)visible++;
 }
 for(const grp of list.querySelectorAll('.nbDayGroup')){
  if(query){
   const hasVisible=!!grp.querySelector('.nbEntry:not([hidden])');
   grp.hidden=!hasVisible;
   if(hasVisible)grp.open=true;
  }else{
   grp.hidden=false;
   grp.open=grp.dataset.defaultOpen==='1';
  }
 }
 $('mistakeNoMatch').hidden=visible>0||!query;
}
function comparisonCard36(action,key,original,corrected,kind='grammar'){
 const [before,after]=mistakeComparison32(original,corrected);
 return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(key)+'">'+
  '<span class="nbEntryBody">'+
   '<span class="nbLine isBetter">'+ic('tick')+'<span class="nbBetter"><span class="dayVisuallyHidden">Correction: </span>'+after+'</span></span>'+
   '<span class="nbLine isSaid">'+ic('close')+'<span class="nbSaid"><span class="dayVisuallyHidden">Original: </span>'+before+'</span></span>'+
  '</span>'+ic('right')+'</button>';
}
function grammarNotebookRow36(r,fix,index){
 return comparisonCard36('historicalMistake36','history:'+index+':'+r.id,fix.said,fix.better,'grammar');
}
function notebookItemRow36(title,meta,iconName,action,val,time,kind,from){
 if(from&&from!==title){
  if(kind==='phrase'||kind==='vocab'){
   return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(val)+'">'+
    '<span class="nbEntryBody"><span class="nbLine isUpgrade">'+ic(iconName)+'<span class="nbBetter"><span class="nbFrom">'+esc(from)+'</span><span class="nbArrow" aria-hidden="true"> \u2192 </span><span class="nbTo">'+esc(title)+'</span></span></span>'+
    (meta?'<span class="nbLine isNote"><span class="nbNote">'+esc(meta)+'</span></span>':'')+
    '</span>'+ic('right')+'</button>';
  }
  return comparisonCard36(action,val,from,title,kind);
 }
 return '<button class="nbEntry is-'+kind+'" data-a="'+action+'" data-v="'+esc(val)+'">'+
  '<span class="nbEntryBody"><span class="nbLine isBetter">'+ic(iconName)+'<span class="nbBetter">'+esc(title)+'</span></span>'+
  (meta?'<span class="nbLine isNote"><span class="nbNote">'+esc(meta)+'</span></span>':'')+
  '</span>'+ic('right')+'</button>';
}
function yesterdayMistakes36(now){
 const today=C.dayNo(now),isAll=mistakeDay36===null||mistakeDay36==='all',day=isAll?'all':mistakeDay36;
 const recent=selectedMistakeRows36(now);
 const days=new Set([today,today-1,...(typeof day==='number'?[day]:[]),...learningState().log.filter(r=>Number.isFinite(r.time)&&r.time<=now).map(r=>C.dayNo(r.time))]);
 const dates='<option value="all"'+(isAll?' selected':'')+'>All dates (actionable)</option>'+
  [...days].sort((a,b)=>b-a).map(d=>'<option value="'+d+'"'+(d===day?' selected':'')+'>'+
  esc(d===today?'Today':d===today-1?'Yesterday':date20(d))+'</option>').join('');
 const p=isAll?profile('',now):null;
 const masteredTags=p?new Set((p.errors||[]).filter(e=>e.strictMastered).map(e=>e.tag)):null;
 const dismissedTags=p?new Set(p.dismissedTags||[]):null;
 const showMastered=mistakeViewMode36==='mastered';
 const allGrammar=recent.flatMap(r=>grammarMistakes36(r).map(({fix,index})=>({r,fix,index,memId:mistakeItemId36('grammar',fix)}))).filter(({fix})=>{
  if(!isAll)return true;
  const tag=C.skillTag(fix.tag||fix.better);
  return !masteredTags.has(tag)&&!dismissedTags.has(tag);
 });
 const allWords=dayWords36(recent).map(w=>({...w,memId:mistakeItemId36('word',w)}));
 const masteredCount=allGrammar.filter(x=>isMistakeMastered36(x.memId)).length+allWords.filter(w=>isMistakeMastered36(w.memId)).length;
 const grammarItems=allGrammar.filter(x=>showMastered?isMistakeMastered36(x.memId):!isMistakeMastered36(x.memId));
 const words=allWords.filter(w=>showMastered?isMistakeMastered36(w.memId):!isMistakeMastered36(w.memId));
 const vocabItems=words.filter(w=>!/\s/.test(w.phrase.trim()));
 const phraseItems=words.filter(w=>/\s/.test(w.phrase.trim()));
 const pronItems=recent.flatMap(r=>(!deviceEsl31(r)&&(r.mode==='live'||r.audioReview23||r.includeVoice||r.audio)?C.notes(r):[]).map(note=>({r,note})));
 const counts={grammar:grammarItems.length,vocabulary:vocabItems.length,phrases:phraseItems.length,pronunciation:pronItems.length};
 const tabs=progressMistakeTabs.map(([key,label])=>'<button data-a="progressMistake36" data-v="'+key+
  '" aria-label="'+label+' ('+counts[key]+')" aria-pressed="'+(progressMistakeTab===key)+'"><span class="nbTabLabel">'+label+'</span><span class="nbTabCount">'+counts[key]+'</span></button>').join('');
 const labels={grammar:'grammar corrections',vocabulary:'vocabulary suggestions',phrases:'phrase suggestions',pronunciation:'pronunciation notes'};
 const activeTotal=grammarItems.length+words.length;
 const hasPractice=activeTotal>0;
 const batchCount=Math.min(MISTAKE_BATCH_SIZE,activeTotal);
 let items;
 if(progressMistakeTab==='grammar')items=grammarItems.map(({r,fix,index})=>({html:grammarNotebookRow36(r,fix,index),time:r.time,chapter:C.grammarChapter(fix)}));
 else if(progressMistakeTab==='pronunciation')items=pronItems.map(({r,note})=>({
  html:notebookItemRow36(note.target||'Pronunciation note',note.observation||note.practice,'sound','history',r.id,r.time,'pron'),time:r.time}));
 else items=(progressMistakeTab==='phrases'?phraseItems:vocabItems).map(w=>({
  html:notebookItemRow36(w.phrase,w.source?(w.meaning||w.example||''):(w.meaning||w.example||'Recall in context'),'book','dayWordDetail36',w.key,w.time,progressMistakeTab==='phrases'?'phrase':'vocab',w.source||''),
  time:w.time,
  chapter:progressMistakeTab==='phrases'?C.phraseChapter(w):C.vocabChapter(w)
 }));
 const renderDayRows=(listItems,groupKey)=>{
  const expanded=expandedMistakeDays.has(groupKey)||listItems.length<=MISTAKE_DAY_LIMIT;
  const body=listItems.map((it,idx)=>idx>=MISTAKE_DAY_LIMIT?it.html.replace('class="nbEntry ','class="nbEntry is-capped '):it.html).join('');
  const extra=listItems.length-MISTAKE_DAY_LIMIT;
  return {expanded,html:body+(extra>0&&!expanded?'<button class="nbShowMore" data-a="expandMistakeDay" data-v="'+esc(groupKey)+'">Show '+extra+' more</button>':'')};
 };
 let listHtml='';
 if(items.length){
  if(progressMistakeTab==='grammar'||progressMistakeTab==='vocabulary'||progressMistakeTab==='phrases'){
   const fallbackLabel=progressMistakeTab==='grammar'?'General Grammar':progressMistakeTab==='vocabulary'?'General Vocabulary':'Everyday Expressions';
   const byChapter=[];
   const byChapterMap=new Map();
   for(const it of items){
    const label=it.chapter||fallbackLabel;
    if(!byChapterMap.has(label)){
     const g={label,latest:Number.isFinite(it.time)?it.time:0,items:[]};
     byChapterMap.set(label,g);byChapter.push(g);
    }
    const g=byChapterMap.get(label);
    if(Number.isFinite(it.time)&&it.time>g.latest)g.latest=it.time;
    g.items.push(it);
   }
   byChapter.sort((a,b)=>{
    if(a.label===fallbackLabel&&b.label!==fallbackLabel)return 1;
    if(b.label===fallbackLabel&&a.label!==fallbackLabel)return -1;
    return (b.items.length-a.items.length)||(b.latest-a.latest)||a.label.localeCompare(b.label);
   });
   listHtml=byChapter.map(g=>{
    const groupKey=progressMistakeTab+':ch:'+g.label;
    const {expanded,html}=renderDayRows(g.items,groupKey);
    const isOpen=expandedMistakeDays.has(groupKey);
    return '<details class="nbDayGroup" data-default-open="'+(isOpen?'1':'0')+'"'+(isOpen?' open':'')+'>'+
     '<summary class="nbDayHead"><span class="nbDayTitle"><span>'+esc(g.label)+'</span><span class="nbDayCount">'+g.items.length+'</span></span>'+
     '<button type="button" class="nbChapterQuiz" data-a="chapterQuiz36" data-v="'+esc(progressMistakeTab+'||'+g.label)+'" aria-label="Quiz '+esc(g.label)+'" title="Quiz '+esc(g.label)+'">'+ic('quiz',18)+'</button></summary>'+
     '<div class="nbDayList'+(expanded?' is-expanded':'')+'" data-mistake-group="'+esc(groupKey)+'">'+html+'</div></details>';
   }).join('');
  }else if(isAll){
   const byDay=[];
   const byDayMap=new Map();
   for(const it of items){
    const t=Number.isFinite(it.time)?it.time:now;
    const dNo=C.dayNo(t);
    if(!byDayMap.has(dNo)){
     const g={dNo,label:historyDayLabel(t,now),items:[]};
     byDayMap.set(dNo,g);byDay.push(g);
    }
    byDayMap.get(dNo).items.push(it);
   }
   byDay.sort((a,b)=>b.dNo-a.dNo);
   listHtml=byDay.map((g,idx)=>{
    const groupKey=progressMistakeTab+':'+g.dNo;
    const {expanded,html}=renderDayRows(g.items,groupKey);
    const isOpen=idx===0;
    return '<details class="nbDayGroup" data-default-open="'+(isOpen?'1':'0')+'"'+(isOpen?' open':'')+'>'+
     '<summary class="nbDayHead"><span class="nbDayTitle"><span>'+esc(g.label)+'</span><span class="nbDayCount">'+g.items.length+'</span></span></summary>'+
     '<div class="nbDayList'+(expanded?' is-expanded':'')+'" data-mistake-group="'+esc(groupKey)+'">'+html+'</div></details>';
   }).join('');
  }else{
   const groupKey=progressMistakeTab+':day:'+day;
   const {expanded,html}=renderDayRows(items,groupKey);
   listHtml='<div class="nbDayList is-single'+(expanded?' is-expanded':'')+'" data-mistake-group="'+esc(groupKey)+'">'+html+'</div>';
  }
 }
 const emptyCopy=showMastered?'No mastered '+labels[progressMistakeTab]+' yet.':isAll?'No active '+labels[progressMistakeTab]+' right now.':'No '+labels[progressMistakeTab]+' for this day.';
 const viewToggle='<div class="mistakeViewToggle" role="group" aria-label="Mistake status">'+
  '<button type="button" data-a="mistakeViewMode36" data-v="active" aria-pressed="'+(!showMastered)+'">Active</button>'+
  '<button type="button" data-a="mistakeViewMode36" data-v="mastered" aria-pressed="'+showMastered+'">Mastered'+(masteredCount?' · '+masteredCount:'')+'</button></div>';
 return '<div class="nbMistakes">'+
  '<div class="mistakeActions"><select id="mistakeDay36" aria-label="Review date scope">'+dates+'</select>'+viewToggle+'</div>'+
  (hasPractice?'<div class="mistakeCtaRow">'+btn('practiceDay36','Quiz '+batchCount,'btn alt nbQuizCta','quiz')+btn('allLive36','Live drill','btn nbLiveCta','mic')+'</div>':'')+
  '<div class="yesterdayMistakeTabs" role="group" aria-label="Mistake categories">'+tabs+'</div>'+
  (items.length?'<div id="mistakeCards" class="list mistakeList nbList">'+listHtml+'</div><p id="mistakeNoMatch" role="status" hidden>No matches in this category.</p>':'<div class="emptyState nbEmpty"><b>'+emptyCopy+'</b>'+(showMastered?'<small>Mark items "Got it" or answer them right twice in Quiz to graduate them here.</small>':isAll?'<small>Complete a speaking review to build your mistake notebook.</small>'+btn('go','Start practice','btn alt','mic','practice'):'')+'</div>')+
  '</div>';
}
