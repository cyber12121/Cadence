'use strict';
window.ShadowReview=(()=>{
 const grade=n=>n==null?['Unrated','Neutral']:n>=85?['Clear','Good']:n>=65?['Almost','Mid']:['Needs work','Low'];
 const cues={
  'ð':'Rest your tongue lightly between your teeth. Keep your voice buzzing as air flows out.',
  'v':'Touch your lower lip to your upper teeth and let the air vibrate.',
  'æ':'Open your jaw a little wider and keep the front of your tongue low.',
  'ŋ':'Lift the back of your tongue and let the sound flow through your nose.'
 };
 function tips(words){
  const seen=new Set(),items=[];
  for(const label of ['bad','almost'])for(const [i,w] of words.entries()){
   const p=w.phonemes.find(p=>p.label===label&&cues[p.expected]&&!seen.has(p.expected));
   if(p&&!items.some(t=>t.i===i)){
    seen.add(p.expected);items.push({i,p,cue:cues[p.expected]});
    if(items.length===2)return items;
   }
  }
  return items;
 }
 function pitch(data){
  const sets=[data?.native,data?.user];
  if(!sets.every(a=>Array.isArray(a)&&a.length>1&&a.every(n=>Number.isFinite(n)&&n>0)))return '<p>Pitch unavailable for this take.</p>';
  const all=sets.flat(),lo=Math.min(...all),hi=Math.max(...all);
  const paths=sets.map((a,i)=>'<polyline fill="none" stroke="'+(i?'#ff987c':'#9dabff')+'" stroke-width="3" '+(i?'stroke-dasharray="6 5"':'')+
   ' points="'+a.map((n,k)=>(4+292*k/(a.length-1))+','+(70-58*(n-lo)/Math.max(1,hi-lo))).join(' ')+'"/>');
  return '<svg viewBox="0 0 300 82" role="img" aria-label="Sample pitch in hertz. Model '+sets[0].join(', ')+'. Example '+sets[1].join(', ')+'."><path d="M0 12H300 M0 41H300 M0 70H300" stroke="#39435f"/>'+paths.join('')+'</svg>';
 }
 function result(data,source){
  const n=data.sentence_score;
  const words=data.words.map((w,i)=>{
   const [label,cls]=grade(w.score);
   return '<button data-a="gsWord" data-v="'+i+'" class="gs'+cls+'" aria-label="'+esc(w.word+' · '+label)+'">'+esc(w.word)+'</button>';
  }).join(' ');
  const guidance=tips(data.words).map(({i,p})=>'<button data-a="gsWord" data-v="'+i+'">'+esc(data.words[i].word)+' · /'+esc(p.expected)+'/ '+ic('right',16)+'</button>').join('');
  return header('Sample feedback')+'<section class="gr">'+
   '<div class="grIntro"><div class="grArc"><svg viewBox="0 0 180 98" aria-hidden="true"><path d="M8 90 A82 82 0 0 1 172 90" pathLength="100"/><path d="M8 90 A82 82 0 0 1 172 90" pathLength="100" stroke-dasharray="'+n+' 100"/></svg><h1>'+grade(n)[0]+'</h1><small>'+n+' / 100</small></div>'+
   '<p>Example only · Your voice was not scored.</p></div>'+
   '<div class="grWords">'+words+'</div><p>Tap a word to see its sounds.</p>'+
   (guidance?'<div class="grFocus">'+guidance+'</div>':'')+
   '<figure><figcaption>Pitch <small>━ Model　┄ Example</small></figcaption>'+pitch(data.pitch)+'</figure>'+
   '<div class="gsRow">'+['a','b'].map((v,i)=>'<button data-a="gsPlay" data-v="'+v+'" aria-pressed="'+(source===v)+'">'+ic(source===v?'stop':'play',18)+(i?' Your take':' Coach')+'</button>').join('')+'</div>'+
   '<div class="grActions">'+btn('gsRetry','Try again','btn','mic')+btn('gsHistory','Progress','btn alt')+'</div></section>';
 }
 function word(data,i){
  const w=data.words[i];if(!w)return;
  const tip=tips(data.words).find(t=>t.i===i);
  const sounds=w.phonemes.map(p=>'<li><strong>/'+esc(p.expected)+'/</strong><span>'+esc({good:'Clear',almost:'Almost',bad:'Needs work'}[p.label])+'</span></li>').join('');
  sheet(w.word,'<div class="grDetail"><p>Sample sounds · Your voice was not scored.</p><ul>'+sounds+'</ul>'+
   (tip?'<h3>Coach tip</h3><p>Example: /'+esc(tip.p.heard_guess)+'/ instead of /'+esc(tip.p.expected)+'/</p><p>'+esc(tip.cue)+'</p>':'')+'</div>',
   btn('gsRetry','Try again','btn','mic')+btn('dismiss','Back to feedback','link'));
 }
 function activity(entries){
  const days=ShadowData.week(entries),max=Math.max(1,...days.map(d=>d.count));
  const total=days.reduce((n,d)=>n+d.count,0),seconds=Math.round(days.reduce((n,d)=>n+d.seconds,0));
  const bars=days.map(({date,count})=>'<div><b>'+count+'</b><i style="height:'+(count?Math.max(6,80*count/max):2)+'px"></i>'+date.toLocaleDateString('en',{weekday:'short'})+'</div>').join('');
  return '<figure><figcaption>Last 7 days</figcaption><h1>'+total+' take'+(total===1?'':'s')+'</h1><p>'+Math.floor(seconds/60)+'m '+seconds%60+'s recorded</p><div class="grBars">'+bars+'</div></figure>';
 }
 function history(rows,entries,limit){
  return header('Shadowing progress')+'<section class="gr grHistory">'+activity(entries)+
   '<p>Completed takes only. Sample scores are excluded.</p>'+section('Recent attempts')+
   (entries.length?list(entries.slice(0,limit).map(r=>line(rows.find(x=>x.id===r.lesson)?.title||r.lesson,
    new Date(r.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' · '+r.seconds.toFixed(1)+' s','mic','gsRepeat',r.lesson)).join(''))+
    (entries.length>limit?btn('gsMore','Show more','link'):'')+btn('gsClear','Clear shadowing history','link'):
    '<p>Record your first guided lesson to start your history.</p>')+'</section>';
 }
 return {result,word,history,tips,grade,activity};
})();
