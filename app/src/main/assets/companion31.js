'use strict';
const Companion31=(()=>{
 const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const packs=[
  ['A day in town','A2','ask for directions','Where do I change buses?','The green bus stops at the library. Walk past the clock and turn left. Your stop is next to the bakery.','Where is the bus stop?',['Behind the library','By the bakery','At the clock'],1],
  ['At work','B1','clarify a deadline','Could we agree on a date?','We planned to send the draft on Friday. The client asked for an early copy, so I moved it to Thursday.','When will the client get the draft?',['Thursday','Friday','Monday'],0],
  ['Persuasion','B2','negotiate a compromise','I see your point, although','Our team favours a pilot in April. A full rollout would be expensive, so we agreed to test just one site first.','What did the team agree to?',['Cancel the project','Launch everywhere','Test one location'],2]
 ];
 function library(){
  sheet('Offline collections','<p>Practise without a provider key. Listening uses an installed English voice.</p>'+list(packs.map(([title,level,goal],i)=>
   line(title,level+' · '+goal,'book','pack31',i)).join(''))+btn('dismiss','Done','btn alt'));
 }
 function openPack(i){
  const [title,level,goal,text,story,prompt,options,key]=packs[i];
  const found=state.studio.packs.findIndex(p=>p.title===title);
  if(found>=0)return packMenu10(found);
  previewPack10(JSON.stringify({format:'cadence-pack-1',title,items:[
   {type:'phrase',level,text,prompt:'Use the phrase to '+goal+'.'},
   {type:'listen',level,text:story,prompt:'Listen, then explain the main point in your own words.'},
   {type:'quiz',level,prompt,options,key,why:story}
  ]}));
 }
 function reminder(){
  const m=D.reminder31?.()??-1;
  sheet('Daily reminder','<label>Local time<input id="alertTime31" type="time" value="'+time(m<0?1080:m)+'"></label>'+
   '<p>One reminder for this phone. Android may delay it to save power. No personal details appear in the notification.</p>',
   btn('alert31','Save reminder','btn','clock')+(m>=0?btn('alert31','Turn off','btn alt','','off'):''));
 }
 function quota(){
  const left=[allowance8(true),allowance8(false)];
  return left.some(x=>x.left<=2)?box('<b>AI practice limits</b>'+left.map((x,i)=>x.left<=2?
   dataLine(i?'Review requests':'Live calls',x.left+' left '+(x.daily?'today':'this month')):'').join('')+
   '<small>These are your Cadence limits. Provider charges and quotas are separate.</small>'+btn('library31','Practise offline','link','book')):'';
 }
 function recordings(page=0){
  const rows=state.log.filter(r=>r.keep&&r.audio),start=page*10;
  const entries=rows.slice(start,start+10).map(r=>{
   const bytes=D.bytes31?.(r.id);
   return line(title20(r),fmt(r.time)+' · '+clock(r.seconds)+(bytes?' · '+(bytes/1048576).toFixed(1)+' MiB':''),'sound','file31',r.id);
  });
  sheet('Saved recordings','<p>'+rows.length+' kept on this phone. Open a take to compare or remove just its audio.</p>'+
   (entries.length?list(entries.join('')):'<small>Choose Keep audio on a report to save a recording.</small>')+
   '<div class="tools">'+(start?btn('files31','Previous','soft','',page-1):'')+(rows.length>start+10?btn('files31','Next','soft','',page+1):'')+'</div>');
 }
 function file(id){
  const r=state.log.find(r=>r.id===id&&r.keep&&r.audio);if(!r)return;
  const prior=state.log.find(q=>q.time<r.time&&q.keep&&q.audio&&q.mode===r.mode&&!q.flagged);
  sheet('Listen and compare','<p>'+esc(title20(r))+' · '+fmt(r.time)+'</p>'+
   '<div class="tools">'+btn('play31','This take','soft','play',id)+btn('slow31','At ¾ speed','soft','sound',id)+'</div>'+
   (prior?'<p>Earlier in this mode · '+fmt(prior.time)+'</p>'+btn('play31',esc(title20(prior)),'soft','play',prior.id):'')+
   btn('stop31','Stop playback','link','stop'),
   btn('session31','Open report','btn alt','book',id)+btn('drop31','Remove audio only','link negative','',id));
 }
 function search(q){
  const results=[];
  const add=(title,sub,a,v,icon='book')=>results.push({title,sub,a,v,icon});
  for(const [i,w] of (state.journal.learning31?.words||[]).entries()){
   if(topicText(w.term+' '+w.meaning).includes(q))add(w.term,'My dictionary','card31',String(i));
   if(results.length===3)break;
  }
  for(const r of state.log){
   if(results.length>=6)break;
   if(r.flagged||!r.ai?.usable)continue;
   const hit=(r.ai.corrections||[]).find(c=>topicText(c.said+' '+c.better+' '+c.tag).includes(q));
   const phrase=(r.ai.phrases||[]).find(s=>topicText(s).includes(q));
   if(hit||phrase)add(hit?hit.better:phrase,(hit?'Correction':'Vocabulary')+' · '+fmt(r.time),'history',r.id);
  }
  return results;
 }
 function action(a,v){
  switch(a){
   case 'library31':library();break;
   case 'pack31':openPack(+v);break;
   case 'remind31':reminder();break;
   case 'alert31':{
    const value=$('alertTime31').value;
    if(v!=='off'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return toast('Select a time first.'),true;
    const [hour,min]=value.split(':').map(Number);
    hide();send('reminder31',{minute:v==='off'?-1:60*hour+min});break;
   }
   case 'font31':if(savePreferences({font31:+v}))render(false);break;
   case 'files31':recordings(+v||0);break;
   case 'file31':clearSound();file(v);break;
   case 'session31':hide();openSession(v);break;
   case 'play31':case 'slow31':
    if(state.log.some(r=>r.id===v&&r.keep&&canPlay(r)))send('play',{id:v,speed:a==='slow31'?.75:1});
    else toast('Recording unavailable.');
    break;
   case 'stop31':clearSound();break;
   case 'drop31':
    clearSound();
    sheet('Remove this recording?','<p>This permanently removes the local audio. The report and existing external backups stay unchanged.</p>',
     btn('confirmDrop31','Remove recording','btn danger','',v)+btn('file31','Cancel','btn alt','',v));break;
   case 'confirmDrop31':{
    const index=state.log.findIndex(q=>q.id===v&&q.keep&&q.audio),r=state.log[index];
    if(!r)break;
    // Keep summary-only fields out of the saved report and roll back failed writes.
    try{state.log[index]={...read20(r),keep:false,audio:false}}
    catch{return toast('Could not load this recording.'),true}
    if(!persist()){state.log[index]=r;break}
    send('delete',{id:v});recordings();render(false);
    break;
   }
   default:return false;
  }
  return true;
 }
 function size(){
  return fold('typeSize31','Reading size',(state.prefs.font31||100)+'%', '<div class="tools">'+
   [100,112,125,150].map(n=>btn('font31',n+'%','choice '+((state.prefs.font31||100)===n?'selected':''),'',n)).join('')+
   '</div><p>Read a sentence aloud at a comfortable pace.</p>','book');
 }
 return {action,search,size,quota,time};
})();
