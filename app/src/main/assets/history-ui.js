// History list, multi-select & search/paging UI (extracted from app.js)
const selectedHistoryIds=new Set();
let pendingHistoryDelete=[],historySelecting=false,historyPress=null,heldHistoryRow=null;
function updateHistorySelection(){
 const root=$('sessionHistory');
 if(!root)return;
 const toggle=root.querySelector('[data-a="histSelect"]');
 if(!toggle)return;
 root.classList.toggle('isSelecting',historySelecting);
 toggle.textContent=historySelecting?'Done':'Select';
 toggle.setAttribute('aria-pressed',String(historySelecting));
 const count=selectedHistoryIds.size;
 root.querySelector('.histSelectionStatus').textContent=historySelecting?count+' selected':'';
 const remove=root.querySelector('[data-a="histDelete"]');
 remove.hidden=!count;
 remove.setAttribute('aria-label',count===1?'Delete selected session':'Delete '+count+' selected sessions');
 for(const row of root.querySelectorAll('[data-history-id]')){
  if(historySelecting)row.setAttribute('aria-pressed',String(selectedHistoryIds.has(row.dataset.historyId)));
  else row.removeAttribute('aria-pressed');
 }
}
function toggleHistoryRow(id){
 historySelecting=true;
 if(selectedHistoryIds.has(id))selectedHistoryIds.delete(id);
 else selectedHistoryIds.add(id);
 updateHistorySelection();
}
function stopHistoryPress(){
 if(historyPress)clearTimeout(historyPress.timer);
 historyPress=null;
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 stopHistoryPress();
 heldHistoryRow=null;
 const row=e.target.closest?.('[data-history-id]');
 if(!row)return;
 historyPress={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  if(!row.isConnected||$('layer').innerHTML)return;
  heldHistoryRow=row;
  toggleHistoryRow(row.dataset.historyId);
  feel('tap');
 },500)};
});
document.addEventListener('pointermove',e=>{
 if(historyPress?.id===e.pointerId&&Math.hypot(e.clientX-historyPress.x,e.clientY-historyPress.y)>10)stopHistoryPress();
});
for(const event of ['pointerup','pointercancel']){
 document.addEventListener(event,e=>{if(historyPress?.id===e.pointerId)stopHistoryPress()});
}
document.addEventListener('contextmenu',e=>{
 if(e.target.closest?.('[data-history-id]'))e.preventDefault();
});
function historyDayLabel(t,now){
 const diff=C.dayNo(now)-C.dayNo(t);
 if(diff===0)return 'Today';
 if(diff===1)return 'Yesterday';
 const sameYear=new Date(t).getFullYear()===new Date(now).getFullYear();
 return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(sameYear?{}:{year:'numeric'})});
}
function historyListItem(r){
 const liveSpecial=r.mode==='live'&&(r.role==='sound'||r.esl23);
 let title,meta='',trail='';
 if(typed28(r)){
  title='Text practice';
  meta=r.ai?.usable?'Reviewed':'Saved';
 }else if(isFeedback(r)){
  title=r.prompt||'Imported feedback';
  meta=r.ai?'Gemini feedback':'Gemini note';
 }else if(liveSpecial){
  title=r.prompt;
  meta=r.role==='sound'?'Pronunciation coach':r.esl23.kind==='grammar'?'Grammar coach':'ESL discussion';
  trail=r.seconds?clock(r.seconds):'';
 }else if(r.voiceModel==='device-esl31'){
  title=r.prompt;
  meta=r.ai?'Device practice · Reviewed':'Device practice';
 }else if(r.mode==='live'){
  title=r.own?.title||r.goal||'Live speaking';
  meta=r.mock?'Speaking mock':r.adaptive?'Conversation':'Live';
  trail=clock(r.seconds);
 }else{
  title=(r.mode==='shadow'&&r.text)||r.prompt||C.modes[r.mode][0];
  meta=r.prompt?C.modes[r.mode][0]:'';
  trail=clock(r.seconds);
 }
 return `<button class="histRow" data-history-id="${esc(r.id)}" data-a="history" data-v="${esc(r.id)}"><span class="grow"><b>${esc(title)}</b>${meta?'<small>'+esc(meta)+'</small>':''}</span>${trail?'<span class="histMeta">'+esc(trail)+'</span>':''}<span class="histRowArrow">${ic('right',16)}</span><span class="histRowCheck">${ic('tick',16)}</span></button>`;
}
function historyKind(r){
 if(target21(r.phone21))return 'pairs';
 if(r.mode==='shadow')return 'shadow';
 return 'speaking';
}
function historyGroups(rows,now,collapseDrills=false){
 const groups=[];
 for(const r of rows){
  const label=historyDayLabel(r.time,now);
  if(!groups.length||groups[groups.length-1].label!==label)groups.push({label,rows:[]});
  groups[groups.length-1].rows.push(r);
 }
 return groups.map((g,index)=>{
  const day=(body)=>`<details class="histGroup" id="historyDay-${C.dateKey(g.rows[0].time)}" ${index===0?'open':''}><summary class="histDay">${esc(g.label)} &middot; ${g.rows.length} ${g.rows.length===1?'session':'sessions'}</summary><div class="histList">${body}</div></details>`;
  if(!collapseDrills)return day(g.rows.map(historyListItem).join(''));
  const speaking=[],shadows=[],pairs=[];
  for(const r of g.rows){
   const k=historyKind(r);
   if(k==='pairs')pairs.push(r);
   else if(k==='shadow')shadows.push(r);
   else speaking.push(r);
  }
  const foldRows=(list,name)=>!list.length?'':list.length===1?historyListItem(list[0]):
   `<details class="histFold"><summary class="histRow"><span class="grow"><b>${name}</b><small>${list.length} takes</small></span>${ic('right',16)}</summary><div class="histFoldBody">${list.map(historyListItem).join('')}</div></details>`;
  return day(speaking.map(historyListItem).join('')+foldRows(shadows,'Shadowing')+foldRows(pairs,'Sound pairs'));
 }).join('');
}
function historyPage(){
  const historyModes=new Set(['live','topic','conversation','debate','retell','switch','shadow','placement','check','monthly','drill','review','upgrade','vocab','geminiChat','text']);
  const q=historySearch.trim().toLowerCase();
  const matchesHistorySearch=r=>{
   if(!q)return true;
   const hay=[r.own?.title,r.esl23?.title,r.prompt,r.heading,r.mode==='shadow'?r.text:'',r.goal,C.modes[r.mode]?.[0]].filter(Boolean).join(' ').toLowerCase();
   return hay.includes(q);
  };
  const allLog=state.log.filter(r=>!r.noHistory&&r.mode!=='shadow'&&r.role!=='sound'&&!target21(r.phone21)&&!r.soundKey&&(historyModes.has(r.mode)||r.audioReview23||isFeedback(r)||typed28(r)));
  const typedOrFilter=historyFilter==='all'?allLog:allLog.filter(r=>historyKind(r)===historyFilter);
  const mainLog=q?typedOrFilter.filter(matchesHistorySearch):typedOrFilter;
  let end=Math.min(mainLog.length,historySize);
  while(end<Math.max(50,historySize)&&end<mainLog.length&&C.dateKey(mainLog[end].time)===C.dateKey(mainLog[end-1].time))end++;
  const visible=mainLog.slice(0,end);
  return {q,visible,more:(mainLog.length>end?btn('moreHistory','Show more ('+(mainLog.length-end)+' left)','histMore'):'')};
}
