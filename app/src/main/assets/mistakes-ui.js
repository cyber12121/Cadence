// Mistake notebook & revision quiz UI (extracted from app.js)
function startDayQuiz36(key){
 startRevisionQuiz36(dayReviewItems36(selectedMistakeRows36()),key);
}
function startRevisionQuiz36(items,key){
 const seenG=new Set(),seenW=new Set();
 const uniqueGrammar=items.grammar.filter(fix=>{
  const k=JSON.stringify([fix.said||'',fix.better||'']).toLowerCase();
  if(seenG.has(k))return false;seenG.add(k);return true;
 });
 const uniqueWords=items.words.filter(w=>{
  const k=normalPhrase(w.phrase||'');
  if(!k||seenW.has(k))return false;seenW.add(k);return true;
 });
 const terms=uniqueWords.map(w=>w.phrase);
 const wordQuestion=w=>({...wordQuestion36(w,terms),category:/\s/.test(w.phrase.trim())?'Phrases':'Vocabulary',explanation:w.improved||w.example||w.meaning});
 const selected=key&&items.words.find(w=>w.key===key);
 const grammar=key?[]:uniqueGrammar.map(fix=>({...grammarQuestions36(fix)[0],category:'Grammar',explanation:fix.why}));
 const vocab=(selected?[selected]:key?[]:uniqueWords).map(wordQuestion);
 const groups=[grammar,vocab.filter(q=>q.category==='Vocabulary'),vocab.filter(q=>q.category==='Phrases')];
 const questions=groups.flat();
 if(!questions.length)return;
 dayRound36={questions,index:0,answered:false,score:0};
 showDayQuestion36();
}
function showDayQuestion36(choice){
 const round=dayRound36,q=round?.questions[round.index];
 if(!q)return;
 const step=round.index+1,total=round.questions.length,pct=Math.round((step/total)*100);
 const heading=q.category+' \u00b7 '+step+' of '+total;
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
 const results=q.options.map((option,i)=>{
  const correct=option===q.answer,chosen=i===choice;
  const label=[chosen?'Your answer':'',correct?'Correct answer':''].filter(Boolean).join(' · ');
  return '<li class="choiceResult33'+(correct?' correct':'')+(chosen?' selected':'')+'">'+esc(option)+(label?'<small>'+label+'</small>':'')+'</li>';
 }).join('');
 const nextNav=last&&total===1?nextMistakeNav36():null;
 sheet(right?'Correct':'Review your answer',prompt+'<ul class="choiceResults33">'+results+'</ul>'+
  (q.explanation?'<div class="revCueCard"><p>'+esc(q.explanation)+'</p></div>':'')+
  (last?'<div class="revScoreCard"><b>Round complete</b><span class="pill">'+round.score+' of '+total+' correct</span></div>':''),
  last?(nextNav?btn('mistakeNext36',nextNav.kind==='word'?'Next word':'Next mistake','btn','arrow')+btn('dismiss','Done','btn alt','tick'):btn('dismiss','Done','btn','tick')):btn('nextDayQuestion36','Next question','btn','arrow'));
}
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
 const grammarItems=recent.flatMap(r=>grammarMistakes36(r).map(({fix,index})=>({r,fix,index}))).filter(({fix})=>{
  if(!isAll)return true;
  const tag=C.skillTag(fix.tag||fix.better);
  return !masteredTags.has(tag)&&!dismissedTags.has(tag);
 });
 const words=dayWords36(recent);
 const vocabItems=words.filter(w=>!/\s/.test(w.phrase.trim()));
 const phraseItems=words.filter(w=>/\s/.test(w.phrase.trim()));
 const pronItems=recent.flatMap(r=>(!deviceEsl31(r)&&(r.mode==='live'||r.audioReview23||r.includeVoice||r.audio)?C.notes(r):[]).map(note=>({r,note})));
 const counts={grammar:grammarItems.length,vocabulary:vocabItems.length,phrases:phraseItems.length,pronunciation:pronItems.length};
 const tabs=progressMistakeTabs.map(([key,label])=>'<button data-a="progressMistake36" data-v="'+key+
  '" aria-label="'+label+' ('+counts[key]+')" aria-pressed="'+(progressMistakeTab===key)+'">'+label+(counts[key]?' · '+counts[key]:'')+'</button>').join('');
 const labels={grammar:'grammar corrections',vocabulary:'vocabulary suggestions',phrases:'phrase suggestions',pronunciation:'pronunciation notes'};
 const hasPractice=words.length||grammarItems.length;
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
     '<summary class="nbDayHead"><span class="nbDayTitle"><span>'+esc(g.label)+'</span><span class="nbDayCount">'+g.items.length+'</span></span></summary>'+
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
 const emptyCopy=isAll?'No '+labels[progressMistakeTab]+' saved yet.':'No '+labels[progressMistakeTab]+' for this day.';
 return '<div class="nbMistakes">'+
  '<div class="mistakeActions"><select id="mistakeDay36" aria-label="Review date scope">'+dates+'</select></div>'+
  (hasPractice?'<div class="mistakeCtaRow">'+btn('practiceDay36','Practice now','btn alt nbQuizCta','book')+btn('allLive36','Live drill','btn nbLiveCta','mic')+'</div>':'')+
  '<div class="yesterdayMistakeTabs" role="group" aria-label="Mistake categories">'+tabs+'</div>'+
  (items.length?'<div id="mistakeCards" class="list mistakeList nbList">'+listHtml+'</div><p id="mistakeNoMatch" role="status" hidden>No matches in this category.</p>':'<div class="emptyState nbEmpty"><b>'+emptyCopy+'</b>'+(isAll?'<small>Complete a speaking review to build your mistake notebook.</small>'+btn('go','Start practice','btn alt','mic','practice'):'')+'</div>')+
  '</div>';
}
