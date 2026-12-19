'use strict';
// Gradle's Compose host consumes a constrained presentation tree. The local
// lesson engine owns routes, field validation, learning state and approvals.
// Actions use opaque handles, never HTML, plaintext commands or file paths.
if(window.Surface21)(function(){
 const handles=new WeakMap();
 let targets=new Map(),serial=0,pending=0,scrollToNode=null;
 function handle(el){
  if(!handles.has(el))handles.set(el,++serial);
  const id=handles.get(el);targets.set(id,el);return id;
 }
 const clean=s=>s.replace(/\s+/g,' ').trim();
 function label(el){
  const box=el.cloneNode(true);
  for(const node of box.querySelectorAll('svg, [aria-hidden=true], [hidden], .switch'))node.remove();
  for(const node of box.querySelectorAll('small,b,span,br,p,strong'))node.prepend(document.createTextNode(' '));
  return clean(box.textContent)||el.getAttribute('aria-label')||el.title||'';
 }
 function tree(el){
  if(el.nodeType===3){
   const value=clean(el.nodeValue);return value?{kind:'text',label:value}:null;
  }
  if(el.nodeType!==1||el.hidden||(el.getAttribute('aria-hidden')==='true'&&!['app','nav','reader'].includes(el.id)))return null;
  const tag=el.localName;
  if(['svg','script','style','option','i'].includes(tag))return null;
  if(el.style.display==='none'||getComputedStyle(el).display==='none')return null;
  const cls=el.classList,base={};
  if(el.id)base.anchor=el.id;
  if(el===scrollToNode)base.scroll=true;
  if(['button','summary','textarea','input','select'].includes(tag)){
   const node={...base,kind:tag,handle:handle(el),disabled:!!el.disabled};
   if(tag==='button'||tag==='summary'){
    node.label=label(el)||'Open';
    node.active=tag==='summary'?!!el.parentElement.open:el.getAttribute('aria-pressed')==='true'||cls.contains('active')||cls.contains('selected');
    if(el.getAttribute('role')==='switch'){node.kind='toggle';node.active=el.getAttribute('aria-checked')==='true'}
    node.tone=cls.contains('negative')||cls.contains('danger')?'danger':cls.contains('btn')&&!cls.contains('alt')?'action':cls.contains('link')?'link':cls.contains('line')?'line':'soft';
    if(cls.contains('navbtn'))node.icon=el.dataset.v;
   }else{
    node.value=el.value;node.label=el.getAttribute('aria-label')||el.placeholder||el.labels?.[0]?.firstChild?.nodeValue||el.id||'Answer';
    node.limit=el.maxLength>0?el.maxLength:100000;
    if(tag==='select')node.items=Array.from(el.options,o=>({label:o.text,value:o.value,disabled:o.disabled}));
    else if(el.type==='checkbox'){node.kind='check';node.active=el.checked}
   }
   return node;
  }
  if(tag==='br')return null;
  if(['b','h1','h2','h3','strong','p','small','span','label','div'].includes(tag)&&!el.querySelector('input,select,textarea,summary,button,div,p,h1,h2,article,section,details,label')){
   const value=tag==='p'&&el.classList.contains('transcript')?el.textContent:label(el);
   if(!value)return null;
   return {...base,kind:el.id==='time'?'timer':cls.contains('eyebrow')?'small':tag,label:value};
  }
  let nodes=Array.from(el.childNodes);
  if(tag==='details'&&!el.open)nodes=[el.querySelector('summary')].filter(Boolean);
  const kids=nodes.map(tree).filter(Boolean);
  if(!kids.length)return null;
  let kind='stack';
  const any=names=>names.split(' ').some(n=>cls.contains(n));
  if(tag==='header')kind='top';
  else if(any('hero coach liveStatus scene'))kind='hero';
  else if(any('card group list caption20 panel launchers'))kind='card';
  else if(any('sessionActions'))kind='footer';
  else if(any('shortcuts practiceChoices filters controls liveControls'))kind='row';
  else if(any('metrics graph'))kind='metrics';
  else if(any('panes'))kind='panes';
  else if(any('line section take20 date20 row'))kind='row';
  return {...base,kind,kids};
 }
 function push(){
  pending=0;targets=new Map();
  const root=document.body.classList.contains('reading')?$('reader'):$('app');
  const screen={route:root===$('reader')?'reader':root.dataset.page,body:tree(root),
   modal:tree($('layer')),tabs:root===$('reader')?null:tree($('nav')),
   night:document.documentElement.dataset.theme==='dark',device:!!state.prefs.deviceAccent,
   toast:$('toast').classList.contains('on')?$('toast').textContent:''};
  scrollToNode=null;
  window.Surface21.update(JSON.stringify(screen));
 }
 function schedule(){
  if(!pending)pending=setTimeout(push,60);
 }
 window.uiAction21=function(id,value,commit){
  const el=targets.get(id);
  if(!el||!el.isConnected||el.disabled||el.closest('[inert]'))return;
  if(value===null)el.click();
  else{
   el.value=value;
   if(el.localName!=='select')el.dispatchEvent(new Event('input',{bubbles:true}));
   if(commit)el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  schedule();
 };
 const scroll=Element.prototype.scrollIntoView;
 Element.prototype.scrollIntoView=function(options){scrollToNode=this;scroll.call(this,options);schedule()};
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,
  attributeFilter:['open','class','disabled','hidden','aria-checked','aria-pressed','data-page']});
 document.addEventListener('toggle',schedule,true);
 window.addEventListener('resize',schedule);
 push();
})();
