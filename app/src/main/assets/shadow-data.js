'use strict';
// Fixed examples only. No recording contents are read or transmitted.
window.ShadowData = (() => {
 const config = Object.freeze({mock:true});
 function lessons(raw){
  const rows=JSON.parse(raw);
  if(!Array.isArray(rows)||!rows.length||rows.some(r=>!r||!['tea','train','meeting'].includes(r.id)||
    r.audio_asset!=='shadowing/'+r.id+'.mp3'||!['level','title','text'].every(k=>typeof r[k]==='string'&&r[k].trim())))
   throw Error('Lesson data is unavailable.');
  return rows;
 }
 async function assess({audio,reference_text}){
  if(!config.mock)throw Error('Server assessment is not configured.');
  if(!audio||!reference_text)throw Error('Record a sentence first.');
  await new Promise(resolve=>setTimeout(resolve,450));
  const examplePhones={
   could:'k ʊ d',i:'aɪ',have:'h æ v',a:'ə',cup:'k ʌ p',of:'ə v',tea:'t i',please:'p l i z',
   what:'w ʌ t',time:'t aɪ m',does:'d ʌ z',the:'ð ə',next:'n ɛ k s t',train:'t ɹ eɪ n',leave:'l i v',
   if:'ɪ f',meeting:'m i t ɪ ŋ',finishes:'f ɪ n ɪ ʃ ɪ z',early:'ɝ l i',we:'w i',can:'k æ n',
   walk:'w ɔ k',home:'h oʊ m',together:'t ə ɡ ɛ ð ɚ'
  };
  const words=reference_text.split(/\s+/).map(word=>{
   const key=word.toLowerCase().replace(/[^a-z]/g,'');
   const phonemes=(examplePhones[key]||'').split(' ').filter(Boolean).map(expected=>{
    const heard_guess=({'ð':'d',v:'w','æ':'ɛ','ŋ':'n'})[expected]||expected;
    const label=heard_guess===expected?'good':['ð','v'].includes(expected)?'bad':'almost';
    return {expected,heard_guess,label,score:{good:94,almost:72,bad:54}[label],start:null,end:null};
   });
   return {word,phonemes,score:phonemes.length?Math.min(...phonemes.map(p=>p.score)):null};
  });
  return {sample:true,sentence_score:78,completeness:100,words,intonation:81,rhythm:75,
   warnings:['Example only. Your recording was not assessed.'],
   pitch:{native:[156,164,188,184,172,155,158,174,186,178,166,152,141],user:[146,154,164,171,165,161,151,154,160,166,159,155,150]}};
 }
 function history(value){
  if(!Array.isArray(value))return [];
  return value.filter(r=>r&&['tea','train','meeting'].includes(r.lesson)&&Number.isSafeInteger(r.time)&&
   r.time>0&&r.time<=8640000000000000&&Number.isFinite(r.seconds)&&r.seconds>=.25&&r.seconds<=30)
   .map(({lesson,time,seconds})=>({lesson,time,seconds})).sort((a,b)=>b.time-a.time).slice(0,300);
 }
 function week(entries,now=new Date()){
  return Array.from({length:7},(_,i)=>{
   const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i);
   const next=new Date(date);next.setDate(next.getDate()+1);
   const day=entries.filter(r=>r.time>=date.getTime()&&r.time<next.getTime());
   return {date,count:day.length,seconds:day.reduce((sum,r)=>sum+r.seconds,0)};
  });
 }
 return Object.freeze({config,lessons,assess,history,week});
})();
