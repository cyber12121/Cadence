'use strict';

// Keep only navigation state in memory. Never cache DOM nodes, transcripts or form
// values when switching tabs. Rebuild the destination from the current journal.
const destinations=[['home','Today','home'],['practice','Practice','book'],['progress','Progress','chart'],['settings','Settings','settings']];
const visitedTabs=new Map();
const primaryPage=p=>destinations.some(([key])=>key===p);
let practiceCat='',progressTab='overview',settingsGroup='',findQuery='',returnFocus=null,systemAccent=null;
function rememberTab(app){
 const name=app.dataset.page;
 if(!primaryPage(name))return;
 visitedTabs.set(name,{y:window.scrollY||0,open:Array.from(app.querySelectorAll?.('details[id][open]')||[],d=>d.id),cat:practiceCat,seg:progressTab,group:settingsGroup});
}
function resetNavigation(){
 visitedTabs.clear();
 $('app').dataset.page='';
 practiceCat='';progressTab='overview';settingsGroup='';findQuery='';
}
function navigateTab(name){
 if(!primaryPage(name))return;
 if(name===page){
  if(page==='practice'&&practiceCat){practiceCat='';render(true);return}
  if(page==='settings'&&settingsGroup){settingsGroup='';render(true);return}
  window.scrollTo(0,0);return;
 }
 go(name,'',true);
}
function showTabPosition(name){
 const view=visitedTabs.get(name);
 if(!view)return;
 if(name==='practice')practiceCat=view.cat||'';
 if(name==='progress')progressTab=view.seg||'overview';
 if(name==='settings')settingsGroup=view.group||'';
 render(false);
 for(const id of view.open){
  const panel=$(id);
  if(panel?.tagName==='DETAILS')panel.open=true;
 }
 window.scrollTo(0,view.y);
}
function practiceLaunchers(){
 return '<div class="launchers">'+
  '<button data-a="live" class="startLive"><span>'+ic('sound',26)+ic('arrow',19)+'</span><b>Live speaking</b><small>Talk with Gemini</small></button>'+
  '<button data-a="surprise" class="startTopic"><span>'+ic('shuffle',25)+ic('arrow',19)+'</span><b>Surprise me</b><small>Random or custom topic</small></button></div>';
}
const practiceCategories=[
 ['speak','Speaking','Conversation, role-play and solo drills','chat'],
 ['pron','Pronunciation','Coach, custom text and tongue twisters','mic'],
 ['grammar','Grammar','Grammar lessons and mistake repair','book'],
 ['vocab','Vocabulary','Saved words, recall and upgrades','chat'],
 ['exams','Assessments & custom practice','Speaking checks, exams and packs','target']
];
function categoryItems(cat){
 if(cat==='speak')return [
  {title:'ESL discussion',sub:'Structured conversation questions',icon:C.modes.conversation[2],a:'mode',v:'conversation'},
  {title:'Challenge conversation',sub:'Defend your point of view',icon:'chat',a:'challenge28',v:''},
  {title:C.modes.debate[0],sub:C.modes.debate[1],icon:C.modes.debate[2],a:'mode',v:'debate'},
  {title:C.modes.switch[0],sub:C.modes.switch[1],icon:C.modes.switch[2],a:'mode',v:'switch'},
  {title:'More ways to practise',sub:'Negotiation, listening, stories and more',icon:'target',a:'challenges',v:''},
  ...stories10.map(([t,scenes],i)=>({title:t,sub:'Story · Episode '+(journey10(i).step+1)+' of '+scenes.length,icon:'chat',a:'story10',v:String(i)})),
  ...Object.entries(roleLab).filter(([id])=>!['listen','sound'].includes(id)).map(([id,[t,d]])=>({title:t,sub:d,icon:'chat',a:'roleLab',v:id})),
  ...thinking10.map(([t],i)=>({title:t,sub:'Think in English · Unprepared',icon:'mic',a:'think10',v:String(i)}))
 ];
 if(cat==='pron'||cat==='listen')return [
  {title:'Today\u2019s 10 words',sub:'Daily drill from earlier mistakes and repeated weak sounds',icon:'target',a:'pronDaily10Start21',v:''},
  {title:'Pronunciation coach',sub:'Today\u2019s plan, daily 10 words and offline ZIPA scoring',icon:'mic',a:'coach21',v:''},
  {title:'Practice bank (All sounds)',sub:'Words and sentences grouped across all English phonemes',icon:'book',a:'pronBankHub21',v:''},
  {title:'Retry weak words',sub:'Drill words that scored below 70%',icon:'target',a:'pronWeakDrill21',v:''},
  {title:'Just speak (30s)',sub:'Talk freely for 30 seconds and review your clarity',icon:'chat',a:'pronJustSpeak21',v:''},
  {title:'Sound pairs',sub:'Compare 18 word pairs offline',icon:'sound',a:'lab21',v:''},
  {title:'Mouth and tongue guide',sub:'See the shape, listen and try a sound',icon:'mic',a:'studioLesson',v:'sound'},
  {title:'Word stress',sub:'Find the strong syllable, then shadow',icon:'sound',a:'studioLesson',v:'stress'},
  {title:'Connected speech',sub:'Link words, then shadow phrase by phrase',icon:'chat',a:'studioLesson',v:'link'},
  {title:'Tongue twisters',sub:'Practise tricky sounds offline',icon:'sound',a:'twisterHub21',v:''},
  {title:'Sound match',sub:'Choose what you hear, then practise with ZIPA',icon:'ear',a:'studioGame',v:'match'},
  {title:'Odd sound out',sub:'Find the different word, then practise with ZIPA',icon:'shuffle',a:'studioGame',v:'odd'},
  ...soundLessons.map(([label,pair],i)=>({title:label,sub:pair,icon:'sound',a:'soundLesson7',v:String(i)}))
 ];
 if(cat==='grammar')return [
  {title:'Grammar bank',sub:'Review grammar corrections across sessions',icon:'book',a:'grammarBank36',v:''},
  {title:'Grammar coach',sub:'Guided questions with Gemini Live',icon:'book',a:'grammar28',v:''},
  {title:'Murphy grammar',sub:state.grammar.done.length+' of '+murphyCount()+' units complete',icon:'book',a:'book',v:''},
  {title:C.modes.review[0],sub:C.modes.review[1],icon:C.modes.review[2],a:'mode',v:'review'}
 ];
 if(cat==='vocab')return [
  {title:'Vocabulary bank',sub:'Recall words from your reports',icon:'book',a:'bank22',v:''},
  {title:C.modes.vocab[0],sub:C.modes.vocab[1],icon:C.modes.vocab[2],a:'mode',v:'vocab'},
  {title:C.modes.upgrade[0],sub:C.modes.upgrade[1],icon:C.modes.upgrade[2],a:'mode',v:'upgrade'}
 ];
 if(cat==='exams')return [
  {title:'Practice exams',sub:'Speaking, listening and written papers',icon:'flag',a:'exams',v:''},
  {title:C.modes.check[0],sub:C.modes.check[1],icon:C.modes.check[2],a:'mode',v:'check'},
  {title:C.modes.monthly[0],sub:C.modes.monthly[1],icon:C.modes.monthly[2],a:'mode',v:'monthly'},
  {title:C.modes.placement[0],sub:C.modes.placement[1],icon:C.modes.placement[2],a:'mode',v:'placement'},
  {title:'Speaking journal',sub:'Review a day or check audio',icon:'clock',a:'journal20',v:''},
  {title:'Open a JSON pack',sub:'Add topics and practice tests',icon:'book',a:'file10',v:''},
  {title:'Try a sample pack',sub:'Install a short example pack',icon:'book',a:'example10',v:''},
  ...state.studio.packs.map((p,i)=>({title:p.title,sub:p.items.length+' activities',icon:'book',a:'pack10',v:String(i)}))
 ];
 return [];
}
function recentActivities(){
 const picked=[],seen=new Set();
 const add=(title,sub,a,v='')=>{
  const key=a+':'+v;if(seen.has(key))return;seen.add(key);picked.push({title,sub,a,v});
 };
 for(const r of state.log){
  if(target21(r.phone21))add('Sound pairs','Minimal pairs','lab21');
  else if(r.role==='sound')add('Pronunciation','Offline practice','coach21');
  else if(r.esl23?.kind==='grammar')add('Grammar coach','Guided questions','grammar28');
  else if(r.esl23)add('ESL discussion','Guided questions','mode','conversation');
  else if(typed28(r))add('Text practice','Written response','type28');
  else if(r.mode==='live')add('Live speaking','Talk with Gemini','live');
  else if(C.modes[r.mode])add(C.modes[r.mode][0],'Recent activity','mode',r.mode);
  if(picked.length>=3)break;
 }
 if(!picked.length)return '<small>Recent activities will appear after practice.</small>';
 return '<div class="recentRow">'+picked.map(x=>'<button class="recentCard" data-a="'+x.a+'" data-v="'+esc(x.v)+'"><b>'+esc(x.title)+'</b><small>'+esc(x.sub)+'</small></button>').join('')+'</div>';
}
function searchCatalog(){
 const items=[
  {title:'Speaking studio',sub:'Sounds, word stress, connected speech, pictures, rapid responses, storytelling, debate and sentence games',icon:'sound',a:'studioOpen',v:''},
  {title:'Offline collections',sub:'Download-free practice packs',icon:'book',a:'library31',v:''},
  {title:'Saved recordings',sub:'Compare recordings or free up space',icon:'sound',a:'files31',v:''},
  {title:'Personal dictionary',sub:'Add a word or expression',icon:'book',a:'word31',v:'new'},
  {title:'Live speaking',sub:'Talk with Gemini',icon:'sound',a:'live',v:''},
  {title:'Surprise me',sub:'Random or custom topic',icon:'shuffle',a:'surprise',v:''},
  {title:'Text practice',sub:'Type or paste your answer',icon:'book',a:'type28',v:''},
  {title:'Personal tutor',sub:'See your priorities',icon:'target',a:'openCat',v:'exams'},
  {title:'Tutor memory',sub:'Goals, history and sharing',icon:'target',a:'tutor',v:''}
 ];
 for(const [cat] of practiceCategories)items.push(...categoryItems(cat));
 const settings=[
  ['Learning','Daily time, level and goals','clock','settingsCat','learning'],
  ['Voice and feedback','Partner voice and corrections','sound','settingsCat','voice'],
  ['Connections','Google and OpenCode keys and models','mic','settingsCat','connections'],
  ['Recommended settings','Set Google voice and text models','tick','recommended22',''],
  ['Google API key','Add or replace key','lock','googleKey',''],
  ['OpenCode API key','Add or replace OpenCode key and model','lock','opencodeKey',''],
  ['Sound and look','Sounds, haptics and colours','palette','settingsCat','sound'],
  ['Data and backup','Storage, backups and reset','lock','settingsCat','data'],
  ['Privacy and data','How Cadence stores and sends data','lock','data8',''],
  ['Text reports and fallbacks','Default provider and backup models','book','settingsCat','advanced-reports',true],
  ['AI usage limits','Daily and monthly caps','flag','settingsCat','advanced-usage',true],
  ['Connection and device checks','Permissions, storage and tests','bolt','settingsCat','advanced-checks',true]
 ];
 for(const [title,sub,icon,a,v,adv] of settings)items.push({title,sub,icon,a,v,adv:!!adv});
 return items;
}
function findMarkup(query){
 const q=topicText(query);
 if(!q)return '';
 const hits=searchCatalog().filter(x=>topicText(x.title+' '+x.sub).includes(q)).slice(0,12);
 if(q.length>=2&&hits.length<12)hits.push(...Companion31.search(q).slice(0,12-hits.length));
 if(!hits.length)return '<div class="emptyState"><span class="bubble">'+ic('search')+'</span><b>Nothing matched “'+esc(query)+'”</b><small>Try a word like debate, grammar, backup or OpenCode.</small></div>';
 return section('Matches',pil(hits.length))+list(hits.map(x=>line(x.title,x.sub+(x.adv?' · Advanced':''),x.icon,'runFind',x.a+'|'+x.v+'|'+(x.adv?'1':'0'))).join(''));
}
function openFindSheet(){
 sheet('Find','<div class="searchPill">'+ic('search',20)+'<input type="search" id="findSheetInput" aria-label="Find activities and settings" placeholder="Activities, grammar, settings…" value="'+esc(findQuery)+'"></div>'+
  '<div id="findSheetResults">'+(findQuery.trim()?findMarkup(findQuery):'<small>Type to search all speaking activities, exams, grammar units and settings.</small>')+'</div>');
 setTimeout(()=>$('findSheetInput')?.focus?.(),10);
}
document.addEventListener('input',e=>{
 if(e.target.id==='findInput'){
  findQuery=e.target.value;
  if(page==='practice'&&$('practiceBody'))$('practiceBody').innerHTML=findQuery.trim()?findMarkup(findQuery):practiceHomeBody();
 }
 if(e.target.id==='findSheetInput'&&$('findSheetResults')){
  findQuery=e.target.value;
  $('findSheetResults').innerHTML=findQuery.trim()?findMarkup(findQuery):'<small>Type to search all speaking activities, exams, grammar units and settings.</small>';
 }
});
function setModalFocus(open){
 if(open)$('layer').querySelector?.('.sheet')?.focus({preventScroll:true});
 for(const id of ['app','reader','nav']){
  const el=$(id);
  if(!el)continue;
  el.inert=open;
  if(open)el.setAttribute?.('aria-hidden','true');
  else el.removeAttribute?.('aria-hidden');
 }
 if(!open){
  if(returnFocus?.isConnected)returnFocus.focus?.({preventScroll:true});
  returnFocus=null;
 }
}
document.addEventListener('keydown',event=>{
 if(!$('layer').innerHTML)return;
 if(event.key==='Escape'){event.preventDefault();goBack();return}
 if(event.key!=='Tab')return;
 const dialog=$('layer').querySelector('.sheet');
 if(!dialog)return;
 const items=[...dialog.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled,summary,[tabindex="0"]')]
  .filter(el=>el.getClientRects().length);
 if(!items.length){event.preventDefault();return}
 const first=items[0],last=items[items.length-1];
 if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){
  event.preventDefault();last.focus();
 }else if(!event.shiftKey&&document.activeElement===last){
  event.preventDefault();first.focus();
 }
});
// Only the Android bridge supplies the palette. Validate the individual colour
// roles and keep Cadence's neutral surfaces and error colours in either theme.
function applyAccent(){
 const root=document.documentElement;
 if(!root?.style)return;
 const roles=['primary','on-primary','teal','pale','dark','lime','secondary','on-secondary'];
 for(const role of roles)root.style.removeProperty('--'+role);
 root.style.removeProperty('--hero-bg');
 root.style.removeProperty('--hero-border');
 systemAccent=null;
 try{
  const colours=JSON.parse(D?.materialPalette?.()||'null');
  if(!colours||!roles.every(k=>/^#[0-9a-f]{6}$/i.test(colours[k])))return;
  systemAccent=colours;
  if(state.prefs.deviceAccent){
   for(const key of roles)root.style.setProperty('--'+key,colours[key]);
   root.style.setProperty('--hero-bg',colours.dark);
   root.style.setProperty('--hero-border',colours.dark);
  }
 }catch(e){/* An older Android build keeps the bundled palette. */}
}
const themeChoices={system:'System',light:'Light',dark:'Dark'};
function themeKey(v){return validChoice(themeChoices,v,'system')}
function resolvedNight(systemNight){
 const mode=themeKey(state?.prefs?.theme);
 return mode==='dark'?true:mode==='light'?false:!!systemNight;
}
function themeControl(){
 const mode=themeKey(state?.prefs?.theme);
 return '<div class="themeSetting"><span class="themeLabel"><b>Theme</b><small>System, Light, or Dark</small></span>'+
  '<div class="segControl themeSeg" role="group" aria-label="Theme">'+
  Object.entries(themeChoices).map(([k,label])=>'<button data-a="themeMode" data-v="'+k+'" aria-pressed="'+(mode===k)+'">'+label+'</button>').join('')+
  '</div></div>';
}
function setThemeMode(mode){
 const next=themeKey(mode);
 if(!savePreferences({theme:next}))return;
 const osNight=typeof window!=='undefined'&&window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)').matches:false;
 D?.command?.('setTheme',JSON.stringify({theme:next}));
 setNight(D?.isNight?.()??osNight);
 const group=$('app')?.querySelector?.('.themeSeg');
 if(group)for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.v===next));
}
function appearanceControl(){
 if(!systemAccent)return '';
 const on=!!state.prefs.deviceAccent;
 return '<button class="switchline appearance" role="switch" aria-checked="'+on+'" data-a="deviceAccent">'+
 '<span class="bubble">'+ic('palette')+'</span><span class="grow"><b>Android colours</b><small>Match your device’s accent colours</small></span>'+
 '<span class="switch '+(on?'yes':'')+'"></span></button>';
}
function toggleAccent(){
 if(!systemAccent||!savePreferences({deviceAccent:!state.prefs.deviceAccent}))return;
 applyAccent();
 const button=$('app').querySelector?.('[data-a=deviceAccent]');
 if(!button)return;
 button.setAttribute('aria-checked',String(state.prefs.deviceAccent));
 button.querySelector('.switch').classList.toggle('yes',state.prefs.deviceAccent);
}
