'use strict';
// Derive the summary from saved evidence. Deleting a session removes its influence.
let shareCall=false,shareReport=false,historySize=5,previousRows=new Map();
let memoryEpoch=0,profileCache=null,brainCache=null;
function cloneProfile(r){
 return {...r,deck:[...r.deck],personalWords22:[...r.personalWords22],due:[...r.due],recurring:[...r.recurring],mastered:[...r.mastered],dismissedTags:[...r.dismissedTags],dueBrain:[...r.dueBrain],errors:[...r.errors],skillLifecycle:[...r.skillLifecycle],recentTopics:[...r.recentTopics],strengths:[...(r.strengths||[])],weaknesses:[...(r.weaknesses||[])],interests:[...(r.interests||[])],forgottenSkills:[...(r.forgottenSkills||[])],previouslyMastered:[...(r.previouslyMastered||[])],evidenceLinks:[...(r.evidenceLinks||[])]};
}
function invalidateMemoryCache(){
 memoryEpoch++;
 profileCache=null;
 brainCache=null;
}
function rowSig(r){
 if(!r)return '';
 const ai=r.ai;
 return r.id+'|'+r.time+'|'+(r.level||'')+'|'+(r.goal||'')+'|'+(r.rev20||0)+'|'+(r.audioReview23?1:0)+'|'+(r.flagged?1:0)+(r.edited?2:0)+(r.usedHint?4:0)+(r.incomplete?8:0)+(r.parent?16:0)+(r.memoryUsed?32:0)+'|'+(r.grade||'')+'|'+(r.repair||'')+'|'+(r.focusKey||'')+'|'+(ai?.usable?1:0)+':'+(ai?.focus||'')+':'+(ai?.corrections?.length||0)+':'+(ai?.dismissedCorrections?.length||0)+':'+(ai?.dismissedTags?.length||0)+':'+(ai?.phrases?.length||0)+':'+(ai?.grammarUse?.length||0)+':'+(ai?.wordUse?.length||0)+'|'+(r.note?.observation?.length||0)+'|'+(r.spoken?.length||0)+'|'+(r.voice||0)+'|'+(r.mode||'')+'|'+(r.prompt?.length||0);
}
function memoryFingerprint(log,exclude,now){
 const j=state.journal||{};
 const g=state.grammar||{};
 const revs=j.reviews||[];
 const bres=j.brain?.results||[];
 const snap=j.memorySnapshot;
 const len=log.length;
 let parts=[
  memoryEpoch,exclude||'',C.dayNo(now),state.level,state.goal,state.partialLog===true?1:0,
  page==='live'?liveLevel:'',j.since||0,j.aim||'',j.days20?.length||0,
  revs.length,revs.length?revs.map(x=>x.key+':'+x.day+':'+x.stage).join(','):'',
  bres.length,bres.length?bres[bres.length-1].time+':'+bres[bres.length-1].key+':'+(bres[bres.length-1].answer||''):'',
  snap?.updatedAt||0,snap?.logCount||0,snap?.since||0,
  j.memoryEdits?(j.memoryEdits.known||[]).join(',')+'|'+(j.memoryEdits.focus||[]).join(',')+'|'+(j.memoryEdits.ignoredPhrases||[]).join(','):'',
  j.learning31?.interests||'',(j.brain?.notes||[]).length,
  Array.isArray(g.done)?g.done.join(','):'',g.last||0,Array.isArray(g.dismissed)?g.dismissed.join(','):'',
  len
 ];
 let h=5381;
 for(let i=0;i<len;i++){
  const s=rowSig(log[i]);
  for(let k=0;k<s.length;k++)h=((h<<5)+h+s.charCodeAt(k))|0;
 }
 parts.push('full:'+h);
 return parts.join('~');
}
function getBrainCache10(log,now){
 if(!brainCache)return null;
 const key=memoryFingerprint(log,'brain10',now);
 return brainCache.key===key?brainCache.value:null;
}
function setBrainCache10(log,now,value){
 brainCache={key:memoryFingerprint(log,'brain10',now),value};
}
const classifySkillStage=info=>typeof C!=='undefined'&&typeof C.classifySkillStage==='function'?C.classifySkillStage(info):'first_observation';
const defaultSharing=()=>({google:false,geminiText:false,opencode:false,nvidia:false});
const cleanPhraseKey=s=>{
 const str=typeof s==='string'?s:'';
 if(typeof C!=='undefined'&&typeof C.cleanPhrase==='function')return C.cleanPhrase(str);
 return str.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9'\s]+/g,' ').replace(/\s+/g,' ').trim();
};
const normalPhrase=s=>{
 const str=typeof s==='string'?s:'';
 if(typeof C!=='undefined'&&typeof C.normalizePhrase==='function')return C.normalizePhrase(str);
 return cleanPhraseKey(str);
};
const canonicalSkillTag=tag=>{
 const str=String(tag||'').replace(/[\u2013\u2014]/g,'-');
 return typeof C!=='undefined'&&typeof C.skillTag==='function'?C.skillTag(str):str.trim().toLowerCase().replace(/\s+/g,' ');
};
const cleanSummaryText=(s,max=120)=>typeof s==='string'?s.replace(/\s+/g,' ').trim().slice(0,max):'';
function dismissedKeysFor(r){
 const list=r?.ai?.dismissedCorrections;
 if(!Array.isArray(list)||!list.length)return null;
 const keys=new Set();
 for(const x of list){
  if(typeof x!=='string'||!x)continue;
  const raw=x.trim().toLowerCase();
  if(raw)keys.add(raw);
  const p=typeof phraseText==='function'?phraseText(x):'';
  if(p)keys.add(p);
  const c=cleanPhraseKey(x);
  if(c)keys.add(c);
  if(!p&&!c){const n=normalPhrase(x);if(n)keys.add(n);}
 }
 return keys.size?keys:null;
}
function isDismissedCorrection(r,c){
 if(!c)return true;
 const keys=dismissedKeysFor(r);
 if(!keys)return false;
 const said=typeof c.said==='string'?c.said:'';
 if(!said)return false;
 const raw=said.trim().toLowerCase();
 const p=typeof phraseText==='function'?phraseText(said):'';
 const ck=cleanPhraseKey(said);
 return keys.has(raw)||(p&&keys.has(p))||(ck&&keys.has(ck))||(!p&&!ck&&keys.has(normalPhrase(said)));
}
function activeCorrections(r){
 const list=r?.ai?.corrections;
 if(!Array.isArray(list)||!list.length)return [];
 if(!r.ai?.dismissedCorrections?.length)return list.filter(c=>c&&!C.optionalWording(c));
 return list.filter(c=>c&&!C.optionalWording(c)&&!isDismissedCorrection(r,c));
}
function filteredLog(log){
 let needsFilter=false;
 for(let i=0;i<log.length;i++){
  const r=log[i];
  if(r?.ai?.dismissedCorrections?.length&&Array.isArray(r.ai.corrections)){needsFilter=true;break;}
 }
 if(!needsFilter)return log;
 return log.map(r=>{
  if(!r?.ai?.dismissedCorrections?.length||!Array.isArray(r.ai.corrections))return r;
  const kept=r.ai.corrections.filter(c=>c&&!isDismissedCorrection(r,c));
  return kept.length===r.ai.corrections.length?r:{...r,ai:{...r.ai,corrections:kept}};
 });
}
function collectDismissedTags(log){
 const tags=new Set();
 for(const r of log){
  if(Array.isArray(r?.ai?.dismissedTags)){
   for(const t of r.ai.dismissedTags){
    if(typeof t==='string'&&t.trim()){const k=canonicalSkillTag(t);if(k)tags.add(k.slice(0,48));}
   }
  }
  if(r?.ai?.dismissedCorrections?.length&&Array.isArray(r.ai.corrections)){
   for(const c of r.ai.corrections){
    if(c&&!C.optionalWording(c)&&isDismissedCorrection(r,c)){
     const k=canonicalSkillTag(c.tag||c.better);
     if(k)tags.add(k.slice(0,48));
    }
   }
  }
 }
 return tags;
}
function skillKeyOf(tag){
 if(typeof C!=='undefined'&&typeof C.skillKey==='function'){
  const k=C.skillKey(String(tag||'').replace(/[\u2013\u2014]/g,'-'));
  if(k)return k;
 }
 if(typeof skill10==='function')return skill10(tag)||'';
 return '';
}
function cleanMemoryEdits12(v){
 const cleanList=(arr,max,len)=>Array.isArray(arr)?[...new Set(arr.filter(x=>typeof x==='string'&&x.trim()).map(x=>canonicalSkillTag(x).slice(0,len)).filter(Boolean))].slice(0,max):[];
 const known=cleanList(v?.known,32,48);
 const knownSet=new Set(known);
 const focus=cleanList(v?.focus,16,48).filter(t=>!knownSet.has(t));
 const ignoredPhrases=Array.isArray(v?.ignoredPhrases)?[...new Set(v.ignoredPhrases.filter(x=>typeof x==='string'&&x.trim()).map(x=>normalPhrase(x).slice(0,80)).filter(Boolean))].slice(0,64):[];
 return {known,focus,ignoredPhrases};
}
function masteryBand12(info){
 if(!info)return 'recognition';
 if(info.forgotten||info.reopened||info.stage==='relapse')return 'forgotten';
 if(info.stage==='mastered'||info.stage==='retained'||info.strictMastered)return 'retained';
 if(info.stage==='independent'||info.stage==='new context'||(info.independentUses||0)>0||(info.wins||0)>0||(info.contexts||0)>0)return 'independent';
 if(info.stage==='guided'||info.stage==='repaired'||info.stage==='assisted'||(info.guided||0)>0||(info.repaired||0)>0)return 'assisted';
 if(info.stage==='recalled'||(info.brainStage||0)>0||(info.recallStage||0)>0)return 'recall';
 return 'recognition';
}
function reconcileSkills(log,now=Date.now()){
 const cleanLog=filteredLog(log);
 const rawErrors=C.errors({log:cleanLog});
 const edits=cleanMemoryEdits12(state?.journal?.memoryEdits);
 const userKnown=new Set(edits.known),userFocus=new Set(edits.focus);
 const today=C.dayNo(now);
 const masteredAt=new Map(),failedRepairAt=new Map(),latestCorrAt=new Map(),seenTag=new Set();
 const corrCount=new Map(),lastSeenAt=new Map(),linkedSessions=new Map(),linkedQuotes=new Map(),linkedVocab=new Map();
 for(const r of cleanLog){
  if(r.time>now)continue;
  if(r.ai?.usable){
   const rTags=new Set();
   const rowPhrases=(r.ai.phrases||[]).slice(0,4).map(p=>cleanSummaryText(p,60)).filter(Boolean);
   for(const c of activeCorrections(r)){
    const tag=canonicalSkillTag(c.tag||c.better);
    if(!tag)continue;
    if(!latestCorrAt.has(tag)||r.time>latestCorrAt.get(tag))latestCorrAt.set(tag,r.time);
    if(!lastSeenAt.has(tag)||r.time>lastSeenAt.get(tag))lastSeenAt.set(tag,r.time);
    if(!rTags.has(tag)){rTags.add(tag);corrCount.set(tag,(corrCount.get(tag)||0)+1);}
    if(!linkedSessions.has(tag))linkedSessions.set(tag,new Set());
    linkedSessions.get(tag).add(r.id);
    if(!linkedQuotes.has(tag)&&c.said&&c.better)linkedQuotes.set(tag,{said:cleanSummaryText(c.said,80),better:cleanSummaryText(c.better,80),time:r.time});
    if(rowPhrases.length){
     if(!linkedVocab.has(tag))linkedVocab.set(tag,new Set());
     for(const ph of rowPhrases)linkedVocab.get(tag).add(ph);
    }
    seenTag.add(tag);
   }
   if(Array.isArray(r.ai.grammarUse)){
    for(const u of r.ai.grammarUse){
     const tag=canonicalSkillTag(typeof skillTags10!=='undefined'&&skillTags10[u.key]||u.key);
     if(!tag)continue;
     if(!lastSeenAt.has(tag)||r.time>lastSeenAt.get(tag))lastSeenAt.set(tag,r.time);
     if(!linkedSessions.has(tag))linkedSessions.set(tag,new Set());
     linkedSessions.get(tag).add(r.id);
    }
   }
  }
  if(r.repair){
   const tag=canonicalSkillTag(r.repair);
   if(!lastSeenAt.has(tag)||r.time>lastSeenAt.get(tag))lastSeenAt.set(tag,r.time);
   if(seenTag.has(tag))continue;
   if(r.voice>=5&&r.grade&&!r.usedHint&&!r.parent&&!r.edited&&!r.incomplete){
    if(r.grade==='good'){if(!masteredAt.has(tag)||r.time>masteredAt.get(tag))masteredAt.set(tag,r.time);}
    else if(r.grade==='again'){if(!failedRepairAt.has(tag)||r.time>failedRepairAt.get(tag))failedRepairAt.set(tag,r.time);}
   }
  }
 }
 const brain=typeof brain10Core==='function'?brain10Core(cleanLog,now,{rawErrors,masteredAt,failedRepairAt,alreadyFiltered:true}):null;
 const brainByTag=new Map();
 if(brain){
  for(const t of brain.all){
   const tag=t.tag||canonicalSkillTag(typeof skillTags10!=='undefined'&&skillTags10[t.key]||t.key);
   brainByTag.set(tag,t);
  }
 }
 const mastered=new Set();
 for(const e of rawErrors)if(e.strictMastered===true)mastered.add(e.tag);
 for(const [tag,t] of brainByTag){
  const mAt=masteredAt.get(tag)||0,fAt=failedRepairAt.get(tag)||0,cAt=latestCorrAt.get(tag)||0;
  if(mastered.has(tag)&&(t.lastFail||0)>mAt){
   mastered.delete(tag);
  }else if(t.solid&&t.contexts?.size>=2&&fAt<=(t.last||0)&&t.r.time>=cAt){
   mastered.add(tag);
  }
 }
 for(const tag of userFocus)mastered.delete(tag);
 const stageOrder={relapse:0,recurring:1,first_observation:2,guided:3,repaired:4,independent:5,retained:6,mastered:7};
 const skillLifecycle=[],forgottenSkills=[],previouslyMastered=[],evidenceLinks=[];
 const seenCanon=new Set();
 const dedupedRawErrors=[];
 for(const e of rawErrors){
  const canon=canonicalSkillTag(e.tag);
  if(!canon||seenCanon.has(canon))continue;
  seenCanon.add(canon);
  dedupedRawErrors.push(canon===e.tag?e:{...e,tag:canon});
 }
 const gDoneSet=new Set(Array.isArray(state?.grammar?.done)?state.grammar.done:[]);
 const errors=dedupedRawErrors.map(e=>{
  const t=brainByTag.get(e.tag);
  const isUserKnown=userKnown.has(e.tag);
  const isUserFocus=userFocus.has(e.tag);
  let m=mastered.has(e.tag)&&!isUserFocus;
  const wasStrict=!!e.strictMastered||!!t?.masteredByError;
  const lastGoodAt=Math.max(e.lastGoodAt||0,t&&!t.failed?t.last||0:0);
  const lastFailAt=Math.max(e.lastFailAt||0,t?.lastFail||0);
  const lastCorrAt=latestCorrAt.get(e.tag)||0;
  const lastSeen=Math.max(e.lastSeen||0,lastSeenAt.get(e.tag)||0,t?.last||0,t?.lastFail||0);
  const staleDays=lastSeen?today-C.dayNo(lastSeen):0;
  const decayed=m&&staleDays>=60&&(t?t.due<=today:staleDays>=90);
  if(decayed)mastered.delete(e.tag);
  m=mastered.has(e.tag)&&!isUserFocus;
  const reopened=!!(wasStrict&&!m&&t)||!!t?.reopened||decayed;
  const forgotten=!isUserKnown&&(reopened||(wasStrict&&!m));
  const count=Math.max(corrCount.get(e.tag)||1,t?.count||0);
  const dates=Math.max(e.dates||0,t?.uses?.size||0);
  const contexts=Math.max(e.contexts||0,t?.contexts?.size||0);
  const brainStage=t?.stage||0,brainUses=t?.uses?.size||0;
  const fails=(e.failCount||0)+(t?.fails||0);
  const stage=classifySkillStage({
   count,dates,contexts,wins:e.wins||0,guided:e.guidedCount||0,repaired:e.repairedCount||0,
   fails,brainStage,brainUses,spanDays:e.spanDays||0,
   lastGoodAt,lastFailAt,lastCorrAt,reopened,
   failedAfterMastery:wasStrict&&!m,wasMastered:wasStrict,
   strictMastered:m&&contexts>=2&&(!lastFailAt||lastGoodAt>lastFailAt)
  });
  const band=isUserKnown?'retained':masteryBand12({stage,forgotten,reopened,strictMastered:m,wins:e.wins||0,contexts,guided:e.guidedCount||0,repaired:e.repairedCount||0,brainStage,independentUses:brainUses});
  const due=reopened&&t?Math.min(e.due,t.due):(t?Math.min(e.due,t.due):e.due);
  const key=skillKeyOf(e.tag);
  const unit=key&&typeof skills10!=='undefined'&&skills10[key]?skills10[key][1]:0;
  const lifecycleItem={
   tag:e.tag,key,stage,band,forgotten,wasMastered:wasStrict,userKnown:isUserKnown,userFocus:isUserFocus,count,dates,contexts,wins:e.wins||0,due,lastSeen,
   evidence:{dates,contexts,guided:e.guidedCount||0,repaired:e.repairedCount||0,fails,brainStage,brainUses,spanDays:e.spanDays||0,lastGoodAt,lastFailAt,reopened,decayed}
  };
  skillLifecycle.push(lifecycleItem);
  if(wasStrict||m)previouslyMastered.push({tag:e.tag,key,retained:m&&!forgotten,forgotten,lastSeen,staleDays});
  if(forgotten)forgottenSkills.push({tag:e.tag,key,reason:decayed?'retention_decay':'relapse',lastSeen,staleDays,due});
  evidenceLinks.push({
   tag:e.tag,key,band,
   grammar:{unit,unitDone:unit?gDoneSet.has(unit):false,brainStage,brainChecks:t?t.stage+(t.fails||0):0},
   vocabulary:[...(linkedVocab.get(e.tag)||[])].slice(0,4),
   speaking:{sessions:linkedSessions.get(e.tag)?.size||count,independentUses:Math.max(e.wins||0,brainUses),contexts,latestQuote:linkedQuotes.get(e.tag)||null,lastSeen}
  });
  if(wasStrict&&!m&&t){
   return {...e,mastered:false,strictMastered:false,reopened:true,forgotten,stage,band,due:Math.min(e.due,t.due)};
  }
  return m===e.mastered&&m===e.strictMastered&&stage===e.stage&&!e.band?{...e,band,forgotten}:{...e,mastered:m,strictMastered:m,stage,band,forgotten};
 });
 skillLifecycle.sort((a,b)=>(stageOrder[a.stage]??9)-(stageOrder[b.stage]??9)||a.due-b.due||b.count-a.count);
 const dueBrain=brain?brain.due.filter(t=>{const tag=t.tag||canonicalSkillTag(typeof skillTags10!=='undefined'&&skillTags10[t.key]||t.key);return !mastered.has(tag)&&!userKnown.has(tag);}):[];
 const dismissedTags=collectDismissedTags(log);
 for(const tag of userKnown)dismissedTags.add(tag);
 return {cleanLog,errors,mastered,dismissedTags,brain,dueBrain,masteredAt,failedRepairAt,skillLifecycle,forgottenSkills,previouslyMastered,evidenceLinks,memoryEdits:edits};
}
function cleanMemorySnapshot(v){
 if(!v||typeof v!=='object'||v.v!==1)return null;
 const now=Date.now(),maxDay=C.dayNo(now)+365;
 const updatedAt=Number.isFinite(v.updatedAt)&&v.updatedAt>0&&v.updatedAt<=now+86400000?v.updatedAt:0;
 const since=Number.isFinite(v.since)?Math.max(0,Math.min(now,v.since)):0;
 const logCount=Number.isInteger(v.logCount)&&v.logCount>=0&&v.logCount<=50000?v.logCount:0;
 const oldestTime=Number.isFinite(v.oldestTime)&&v.oldestTime>0&&v.oldestTime<=now+86400000?v.oldestTime:null;
 const daysCount=Number.isInteger(v.daysCount)&&v.daysCount>=0&&v.daysCount<=50000?v.daysCount:0;
 const streak=Number.isInteger(v.streak)&&v.streak>=0&&v.streak<=50000?v.streak:0;
 const best=Number.isInteger(v.best)&&v.best>=0&&v.best<=50000?v.best:0;
 const focus=cleanSummaryText(v.focus,155);
 const cleanTags=arr=>Array.isArray(arr)?[...new Set(arr.filter(x=>typeof x==='string'&&x.trim()).map(x=>canonicalSkillTag(x).slice(0,48)).filter(Boolean))].slice(0,16):[];
 const recurring=Array.isArray(v.recurring)?v.recurring.filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()&&Number.isInteger(x.count)&&x.count>=2&&Number.isFinite(x.time)&&x.time>0).slice(0,6).map(x=>({
  tag:canonicalSkillTag(x.tag).slice(0,48),
  count:Math.min(9999,x.count),
  time:x.time,
  start:Number.isFinite(x.start)&&x.start>0?x.start:x.time,
  said:cleanSummaryText(x.said,120),
  better:cleanSummaryText(x.better,120),
  why:cleanSummaryText(x.why,120)
 })):[];
 const duePhrases=Array.isArray(v.duePhrases)?v.duePhrases.filter(x=>x&&typeof x.key==='string'&&x.key.length<=48&&typeof x.phrase==='string'&&x.phrase.trim()&&Number.isInteger(x.due)&&x.due<=maxDay).slice(0,8).map(x=>({
  key:x.key,
  phrase:cleanSummaryText(x.phrase,120),
  due:Math.max(0,x.due),
  stage:Number.isInteger(x.stage)?Math.min(7,Math.max(0,x.stage)):0,
  lapses:Number.isInteger(x.lapses)?Math.min(999,Math.max(0,x.lapses)):0
 })):[];
 const brain=Array.isArray(v.brain)?v.brain.filter(x=>x&&typeof x.key==='string'&&/^[a-z]{3,16}$/.test(x.key)&&Number.isInteger(x.count)&&x.count>=1).slice(0,8).map(x=>({
  key:x.key,
  count:Math.min(9999,x.count),
  stage:Number.isInteger(x.stage)?Math.min(7,Math.max(0,x.stage)):0,
  due:Number.isInteger(x.due)?Math.max(0,Math.min(maxDay,x.due)):0,
  solid:x.solid===true,
  fails:Number.isInteger(x.fails)?Math.min(999,Math.max(0,x.fails)):0,
  last:Number.isFinite(x.last)&&x.last>0?x.last:0,
  lastFail:Number.isFinite(x.lastFail)&&x.lastFail>0?x.lastFail:0,
  said:cleanSummaryText(x.said,120),
  better:cleanSummaryText(x.better,120),
  rTime:Number.isFinite(x.rTime)&&x.rTime>0?x.rTime:0,
  usesCount:Number.isInteger(x.usesCount)?Math.min(99,Math.max(0,x.usesCount)):0,
  seen:Array.isArray(x.seen)?[...new Set(x.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<8))]:[]
 })):[];
 if(!updatedAt&&!logCount)return null;
 return {v:1,updatedAt,since,logCount,oldestTime,daysCount,streak,best,focus,recurring,mastered:cleanTags(v.mastered),dismissed:cleanTags(v.dismissed),duePhrases,brain};
}
function computeFocus(repeated,dueBrain,last,sound){
 if(repeated.length){
  const [tag,data]=repeated[0];
  const sk=skillKeyOf(tag);
  const rule=sk&&typeof skills10!=='undefined'&&skills10[sk]?.[4]||'';
  if(rule)return cleanSummaryText('Practise '+tag+': '+rule,155);
  if(data.latest?.why)return cleanSummaryText('Practise '+tag+': '+data.latest.why,155);
  if(data.latest?.better)return cleanSummaryText('Practise '+tag+': '+data.latest.said+' → '+data.latest.better,155);
  return cleanSummaryText('Practise '+tag+' ('+data.count+' recent reports).',155);
 }
 if(dueBrain.length&&typeof skills10!=='undefined'&&skills10[dueBrain[0].key]){
  const [name,,,,rule]=skills10[dueBrain[0].key];
  return cleanSummaryText('Review '+name+': '+rule,155);
 }
 return last?.focus||sound?.practice||practiceTargets[C.levels.indexOf(state.level)];
}
function buildDailyObjective(focus,aim){
 const f=cleanSummaryText(focus,110);
 const g=cleanSummaryText(aim,60);
 if(!f)return g||'Complete one short speaking task today.';
 if(g&&!f.toLowerCase().includes(g.toLowerCase())&&f.length+g.length+9<=120){
  return cleanSummaryText(f.replace(/\.$/,'')+' — for: '+g,120);
 }
 return f;
}
function buildBriefSummary(p,report=false){
 const level=page==='live'?liveLevel:state.level;
 const goal=cleanSummaryText(state.journal.aim,110);
 const mastered=Array.isArray(p.mastered)?p.mastered:[];
 const dismissed=Array.isArray(p.dismissedTags)?p.dismissedTags:[];
 const avoid=[...new Set([...mastered,...dismissed])].slice(0,4).map(t=>cleanSummaryText(t,26)).filter(Boolean);
 const focusItems=[];
 const addFocus=s=>{
  const text=cleanSummaryText(s,90);
  if(!text||focusItems.length>=2)return;
  const low=text.toLowerCase();
  if(focusItems.some(x=>x.toLowerCase()===low||x.toLowerCase().includes(low)))return;
  focusItems.push(text);
 };
 addFocus(p.focus);
 const topRec=p.recurring?.find(([t])=>!mastered.includes(t))?.[0]||p.dueBrain?.[0]?.tag||'';
 if(topRec)addFocus(topRec);
 const duePhrase=!report&&p.due?.[0]?.phrase?cleanSummaryText(p.due[0].phrase,60):'';
 const voice=!report&&p.sound?.observation?cleanSummaryText(p.sound.observation,95):'';
 const lines=[
  'level: '+level,
  goal&&'goal: '+goal,
  focusItems.length&&'activeFocus: '+focusItems.join('; '),
  duePhrase&&'duePhrase: '+duePhrase,
  avoid.length&&'avoidRepeating: '+avoid.join(', '),
  voice&&'Prior voice: '+voice
 ].filter(Boolean);
 let out=lines.join('\n');
 if(out.length>560){
  out=lines.filter(l=>!l.startsWith('avoidRepeating:')).join('\n');
  if(out.length>560)out=out.slice(0,557)+'...';
 }
 return out;
}
function buildMemorySnapshot(log=learningState().log,now=Date.now()){
 const today=C.dayNo(now),j=state.journal;
 const skills=reconcileSkills(log,now);
 const cleanLog=skills.cleanLog;
 const words=new Map(),topics=new Map(),days=new Set(),voices=[];
 const grades=new Map(j.reviews.map(e=>[e.key,e]));
 for(const r of cleanLog){
  if(!isFeedback(r)&&!typed28(r))days.add(C.dayNo(r.time));
  if(r.note&&voices.length<3)voices.push(r);
  if(!r.ai?.usable)continue;
  const seen=new Set();
  for(const c of activeCorrections(r)){
   const t=canonicalSkillTag(c.tag);
   if(seen.has(t))continue;
   seen.add(t);
   const topic=topics.get(t)||{count:0,time:r.time,latest:c};
   topic.first=c;topic.start=r.time;topic.count++;topics.set(t,topic);
  }
  (r.ai.phrases||[]).forEach((phrase,i)=>{
   const key=r.id+':'+i,id=normalPhrase(phrase),g=grades.get(key);
   const old=words.get(id);
   if(!old||g&&g.day>old.day)words.set(id,{key,phrase,stage:g?.stage||0,lapses:g?.lapses||0,due:g?g.day+spacing[g.stage]:C.dayNo(r.time),day:g?.day||-1});
  });
 }
 if(typeof journalWords20==='function')journalWords20(cleanLog,words,grades);
 const duePhrases=[...words.values()].filter(w=>w.due<=today).sort((a,b)=>a.due-b.due||b.lapses-a.lapses||a.key.localeCompare(b.key)).slice(0,8).map(w=>({key:w.key.slice(0,48),phrase:cleanSummaryText(w.phrase,120),due:w.due,stage:w.stage,lapses:w.lapses}));
 const recurring=[...topics].filter(([,v])=>v.count>=2).sort((a,b)=>b[1].time-a[1].time||b[1].count-a[1].count).slice(0,6).map(([tag,v])=>({tag:tag.slice(0,48),count:v.count,time:v.time,start:v.start,said:cleanSummaryText(v.latest?.said,120),better:cleanSummaryText(v.latest?.better,120),why:cleanSummaryText(v.latest?.why,120)}));
 let d=days.has(today)?today:today-1,streak=0,best=0,run=0,prev=-1;
 while(days.has(d--))streak++;
 for(const day of [...days].sort((a,b)=>a-b)){run=day===prev+1?run+1:1;best=Math.max(best,run);prev=day;}
 const repeated=recurring.filter(v=>!skills.mastered.has(v.tag)&&today-C.dayNo(v.time)<=60).map(v=>[v.tag,{count:v.count,time:v.time,latest:{said:v.said,better:v.better,why:v.why}}]);
 const last=cleanLog.find(r=>r.ai?.usable)?.ai;
 const focus=computeFocus(repeated,skills.dueBrain,last,voices[0]?.note);
 const brain=(skills.brain?.all||[]).slice(0,12).map(t=>({key:t.key,count:t.count,stage:t.stage||0,due:t.due||0,solid:!!t.solid,fails:t.fails||0,last:t.last||0,lastFail:t.lastFail||0,said:cleanSummaryText(t.c?.said,120),better:cleanSummaryText(t.c?.better,120),rTime:t.r?.time||0,usesCount:t.uses?.size||0,seen:t.seen?[...t.seen].filter(n=>Number.isInteger(n)&&n>=0&&n<8):[]}));
 let oldestTime=null;
 for(let i=0;i<cleanLog.length;i++){
  const t=cleanLog[i].time;
  if(oldestTime===null||t<oldestTime)oldestTime=t;
 }
 return {v:1,updatedAt:now,since:j.since,logCount:cleanLog.length,oldestTime,daysCount:days.size,streak,best,focus:cleanSummaryText(focus,155),recurring,mastered:[...skills.mastered].slice(0,16).map(t=>t.slice(0,48)),dismissed:[...skills.dismissedTags].slice(0,16).map(t=>t.slice(0,48)),duePhrases,brain};
}
const spacing=[1,1,3,7,14,30,60,90];
let phraseCount=8,tutorFrom='home';
const practiceTargets=[
 'Introduce yourself and ask a simple question about someone else.',
 'Describe a familiar routine, then make a plan with another person.',
 'Tell a connected story, explain your choice and handle a follow-up.',
 'Defend your view with evidence and respond to an objection.',
 'Adapt a complex explanation to another audience and clarify a subtle distinction.',
 'Handle a nuanced disagreement. Reframe your point without losing precision.'
];
// Loaded summaries must never replace stored full sessions on a settings change.
const compactRows=new WeakSet();
function summaryOf(row){
 const {turns,context,text,caption,marks20,sound20,...summary}=row;
 if(caption||row.ai?.transcript)summary.hasCaption20=true;
 summary.patterns22=patternsIn22(row);
 if(typeof Learning31!=='undefined'&&row.mode==='shadow')summary.sounds31=Learning31.sounds(row);
 if(row.ai){
  const {transcript,original,a1,a2,b1,b2,c1,c2,evidence,follow,word_notes,...ai}=row.ai;
  summary.ai=ai;
 }
 return summary;
}
function openSession(id){
 const index=state.log.findIndex(r=>r.id===id);
 if(index<0)return;
 let row=state.log[index];
 if(compactRows.has(row)){
  try{
   const full=JSON.parse(D.session(id));
   if(full.id!==id||full.mode!==row.mode)throw Error();
   if(!full.keep)full.audio=false;
   state.log[index]=row=full;
   previousRows.set(id,JSON.stringify(full));
  }catch(e){toast(typeof storageErrorMessage==='function'?storageErrorMessage('Could not read this session. Reopen Cadence to retry.'):'Could not read this session. Reopen Cadence to retry.');return}
 }
 item=row;
 go('report');
}
function saveJournal(action='change'){
 const savedUnits=state.grammar?.recommendations;
 if(savedUnits&&!state.partialLog){
  const retained=new Set(state.log.map(r=>r.id));
  state.grammar.recommendations=Object.fromEntries(Object.entries(savedUnits).filter(([id])=>retained.has(id)));
 }
 invalidateMemoryCache();
 const prevSnap=state.journal?.memorySnapshot??null;
 if(state.journal){
  const curLog=learningState().log;
  const keepPartial=state.partialLog===true&&prevSnap&&prevSnap.since===state.journal.since&&prevSnap.logCount>curLog.length;
  if(!keepPartial)state.journal.memorySnapshot=buildMemorySnapshot(curLog);
 }
 if(!D.commit){
  const ok=D.save(JSON.stringify(state));
  if(!ok&&savedUnits)state.grammar.recommendations=savedUnits;
  if(!ok&&state.journal)state.journal.memorySnapshot=prevSnap;
  invalidateMemoryCache();
  return ok;
 } // browser fixtures
 const next=new Map(),remove=[];
 let changes=[],size=0,staged=0;
 for(const row of state.log){
  if(compactRows.has(row)){next.set(row.id,null);continue}
  const data=JSON.stringify(row);
  next.set(row.id,data);
  if(previousRows.get(row.id)===data)continue;
  const summary=JSON.stringify(summaryOf(row));
  changes.push([row.id,row.time,data,summary]);
  size+=data.length+summary.length;
  if(size>320000){
   if(!D.stage(JSON.stringify(changes),!staged)){if(savedUnits)state.grammar.recommendations=savedUnits;if(state.journal)state.journal.memorySnapshot=prevSnap;invalidateMemoryCache();return false;}
   staged+=changes.length;
   changes=[];size=0;
  }
 }
 for(const id of previousRows.keys())if(!next.has(id))remove.push(id);
 const ok=D.commit(JSON.stringify({...state,log:[]}),JSON.stringify(changes),JSON.stringify(remove),staged,action);
 if(!ok&&savedUnits)state.grammar.recommendations=savedUnits;
 if(ok)previousRows=next;
 else if(state.journal)state.journal.memorySnapshot=prevSnap;
 invalidateMemoryCache();
 return ok;
}
function initJournal(){
 invalidateMemoryCache();
 state.papers=restorePapers(state.papers);
 state.grammar=bookState(state.grammar);
 if(!validProvider(state.reportProvider))state.reportProvider=opencodeReady&&!state.googleText?'opencode':'google';
 state.sharing={google:state.sharing?.google===true,geminiText:state.sharing?.geminiText===true,opencode:state.sharing?.opencode===true,nvidia:state.sharing?.nvidia===true};
 if(!Array.isArray(state.log)||state.version!==1||!C.levels.includes(state.level)||!Object.keys(C.scenes).includes(state.goal))throw Error();
 const ids=new Set();
 for(const row of state.log){
  if(typeof row.id!=='string'||!/^[a-f0-9]{32}$/.test(row.id)||ids.has(row.id)||!C.levels.includes(row.level)||!Number.isFinite(row.time)||!storedMode(row.mode))throw Error();
  ids.add(row.id);
 }
 if(state.indexed){
  for(const r of state.log){compactRows.add(r);previousRows.set(r.id,null)}
  delete state.indexed;
 }
 state.journal=journal(state.journal);
 if(!state.partialLog&&typeof DayLanguage!=='undefined')DayLanguage.reconcileSources?.(state.journal,state.log);
 state.journal.reviews=state.journal.reviews.filter(e=>ids.has(e.key.slice(0,32)));
 if(!state.journal.memorySnapshot||state.journal.memorySnapshot.since!==state.journal.since){
  state.journal.memorySnapshot=buildMemorySnapshot(learningState().log);
 }
 if(!state.journal.levels.length&&!state.journal.since){
  // Only infer practice settings actually present in older saved sessions.
  const rows=state.log.filter(r=>!isFeedback(r)).reverse();
  for(const r of rows){
   if(state.journal.levels.slice(-1)[0]?.level!==r.level)state.journal.levels.push({level:r.level,time:r.time});
  }
  if(state.setup&&state.journal.levels.slice(-1)[0]?.level!==state.level)state.journal.levels.push({level:state.level,time:Date.now()});
 }
}
function compactHistory(){
 if(!D.commit)return;
 for(let i=0;i<state.log.length;i++){
  const r=state.log[i];
  if(compactRows.has(r)||r===item||previousRows.get(r.id)!==JSON.stringify(r))continue;
  const summary=summaryOf(r);
  state.log[i]=summary;
  compactRows.add(summary);
  previousRows.set(r.id,null);
 }
}
function journal(v={}){
 const levels=Array.isArray(v?.levels)?v.levels.filter(e=>C.levels.includes(e?.level)&&Number.isFinite(e.time)&&e.time>0&&e.time<=Date.now()+86400000).map(e=>({level:e.level,time:e.time})):[];
 const reviews=Array.isArray(v?.reviews)?v.reviews.filter(e=>/^[a-f0-9]{32}:(?:[0-7]|d[a-f0-9]{1,8})$/.test(e?.key)&&Number.isInteger(e.day)&&e.day>0&&e.day<=C.dayNo(Date.now())+1&&Number.isInteger(e.stage)&&e.stage>=0&&e.stage<=7).map(({key,day,stage,lapses})=>({key,day,stage,lapses:Number.isInteger(lapses)?Math.min(999,Math.max(0,lapses)):0})):[];
 const aim=typeof v?.aim==='string'?v.aim.trim().replace(/\s+/g,' ').slice(0,150):'';
 return {language:typeof DayLanguage==='undefined'?{}:DayLanguage.clean(v?.language),
  evidence18:typeof DayLanguage==='undefined'?null:DayLanguage.cleanEvidence?.(v?.evidence18)||null,
  ledger:typeof DayLanguage==='undefined'||!DayLanguage.cleanLedger?null:DayLanguage.cleanLedger(v?.ledger,v?.language),
  dayDifficulty:['easy','right','hard'].includes(v?.dayDifficulty)?v.dayDifficulty:'',
  dayLesson:typeof DayFlow==='undefined'?null:DayFlow.clean(v?.dayLesson),skillOutcomes22:cleanSkillOutcomes22(v?.skillOutcomes22,v?.since),esl31:typeof Esl31==='undefined'?null:Esl31.clean(v?.esl31),learning31:typeof Learning31==='undefined'?{}:Learning31.clean(v?.learning31,Number.isFinite(v?.since)?Math.min(Date.now(),v.since):0),days20:validDays20(v?.days20),brain:cleanBrain10(v?.brain),levels,reviews,aim,program:Number.isInteger(v?.program)&&v.program>0&&v.program<=C.dayNo(Date.now())?v.program:0,seen:cleanSeen(v?.seen),weekly:parseWeek(v?.weekly),since:Number.isFinite(v?.since)?Math.max(0,Math.min(Date.now(),v.since)):0,memorySnapshot:cleanMemorySnapshot(v?.memorySnapshot),memoryEdits:cleanMemoryEdits12(v?.memoryEdits),pendingReviews:Array.isArray(v?.pendingReviews)?[...new Set(v.pendingReviews.filter(id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)))].slice(-8):[]};
}
function learningState(){
 const since=state.journal.since;
 return {...state,log:state.log.filter(r=>!r.flagged&&r.time>since&&(!isFeedback(r)||r.ai?.usable))};
}
function profile(exclude='',now=Date.now()){
 const cacheKey=memoryFingerprint(state.log,exclude,now);
 if(profileCache&&profileCache.key===cacheKey)return cloneProfile(profileCache.value);
 const today=C.dayNo(now),j=state.journal;
 const rawLog=learningState().log.filter(r=>r.id!==exclude);
 const skills=reconcileSkills(rawLog,now);
 const log=skills.cleanLog;
 const words=new Map(),topics=new Map(),days=new Set(),voices=[];
 const recentTopics=[],seenTopic=new Set();
 const grades=new Map(j.reviews.map(e=>[e.key,e]));
 for(const r of log){
  if(!isFeedback(r)&&!typed28(r))days.add(C.dayNo(r.time));
  if(!isFeedback(r)&&recentTopics.length<12){
   const label=cleanSummaryText(r.heading||r.topicTitle||r.prompt||'',64);
   const tKey=label.toLowerCase();
   if(label&&!seenTopic.has(tKey)){
    seenTopic.add(tKey);
    recentTopics.push({topic:label,mode:r.mode,time:r.time,day:C.dayNo(r.time),...(r.topicId?{id:String(r.topicId).slice(0,48)}:{})});
   }
  }
  if(r.note&&voices.length<3)voices.push(r);
  if(!r.ai?.usable)continue;
  const seen=new Set();
  for(const c of activeCorrections(r)){
   const t=canonicalSkillTag(c.tag);
   if(seen.has(t))continue;
   seen.add(t);
   const topic=topics.get(t)||{count:0,time:r.time,latest:c};
   topic.first=c;topic.start=r.time;topic.count++;topics.set(t,topic);
  }
  (r.ai.phrases||[]).forEach((phrase,i)=>{
   const key=r.id+':'+i,id=normalPhrase(phrase),g=grades.get(key);
   const old=words.get(id);
   if(!old||g&&g.day>old.day)words.set(id,{key,phrase,...r.ai.phraseDetails?.[i],sessionId:r.id,topic:r.esl23?.title||r.prompt||'',usageNote:r.ai.phraseDetails?.[i]?.usage||'',example:r.ai.examples?.[i]||'',stage:g?.stage||0,lapses:g?.lapses||0,due:g?g.day+spacing[g.stage]:C.dayNo(r.time),day:g?.day||-1});
  });
 }
 journalWords20(log,words,grades);
 const snap=j.memorySnapshot;
 const oldest=rawLog[rawLog.length-1]?.time??Infinity;
 const useSnap=!exclude&&snap&&snap.since===j.since&&snap.logCount>rawLog.length&&(state.partialLog===true||(snap.oldestTime!=null&&snap.oldestTime<oldest));
 const mastered=new Set(skills.mastered);
 const dismissedTags=new Set(skills.dismissedTags);
 let dueBrain=skills.dueBrain.slice();
 if(useSnap){
  for(const s of snap.recurring||[]){
   const existing=topics.get(s.tag);
   if(!existing){
    const c={tag:s.tag,said:s.said,better:s.better,why:s.why};
    topics.set(s.tag,{count:s.count,time:s.time,start:s.start,first:c,latest:c});
   }else if(s.count>existing.count){
    existing.count=s.count;
    existing.start=Math.min(existing.start,s.start);
    existing.time=Math.max(existing.time,s.time);
   }
  }
  for(const t of snap.mastered||[])mastered.add(t);
  for(const t of snap.dismissed||[])dismissedTags.add(t);
  for(const w of snap.duePhrases||[]){
   const id=normalPhrase(w.phrase);
   if(!words.has(id))words.set(id,{key:w.key,phrase:w.phrase,example:'',stage:w.stage||0,lapses:w.lapses||0,due:w.due,day:-1});
  }
  if(Array.isArray(snap.brain)&&typeof skills10!=='undefined'){
   const liveKeys=new Set((skills.brain?.all||[]).map(t=>t.key));
   for(const s of snap.brain){
    if(liveKeys.has(s.key)||s.solid||s.due>today||!skills10[s.key])continue;
    const tag=canonicalSkillTag(typeof skillTags10!=='undefined'&&skillTags10[s.key]||s.key);
    if(!mastered.has(tag))dueBrain.push({key:s.key,tag,due:s.due,count:s.count,c:{tag,said:s.said,better:s.better},fromSnapshot:true});
   }
   dueBrain.sort((a,b)=>a.due-b.due||b.count-a.count);
  }
 }
 const ignoredSet=new Set(skills.memoryEdits?.ignoredPhrases||[]);
 const userKnownSet=new Set(skills.memoryEdits?.known||[]);
 const deck=[...words.values()].filter(w=>!ignoredSet.has(normalPhrase(w.phrase))).sort((a,b)=>a.due-b.due||a.key.localeCompare(b.key));
 const recurring=[...topics].filter(([t,v])=>v.count>=2&&!userKnownSet.has(t)).sort((a,b)=>b[1].time-a[1].time||b[1].count-a[1].count).slice(0,3);
 let d=days.has(today)?today:today-1,streak=0,best=0,run=0,prev=-1;
 while(days.has(d--))streak++;
 for(const day of [...days].sort((a,b)=>a-b)){run=day===prev+1?run+1:1;best=Math.max(best,run);prev=day}
 let daysCount=days.size;
 if(useSnap){
  daysCount=Math.max(daysCount,snap.daysCount||0);
  streak=Math.max(streak,snap.streak||0);
  best=Math.max(best,snap.best||0);
 }
 const last=log.find(r=>r.ai?.usable)?.ai;
 const sound=voices[0]?.note;
 const used=usageByPhrase(log);
 const recognized=new Set((j.learning31?.events||[]).filter(e=>e.kind==='wordchoice22'&&e.correct).map(e=>e.key));
 for(const w of deck){
  const use=used.get(normalPhrase(w.phrase));
  w.usage=wordStage(w,use);
  w.contextVerdict=use?.verdict;
  if(w.contextVerdict==='revise'&&use.verdictDay>w.day)w.due=Math.min(w.due,use.verdictDay+1);
  w.lastUse=use?.last;
  w.contexts=use?.contexts.size||0;
  w.aging=w.stage>0&&w.due<=today&&(w.lastUse==null||today-w.lastUse>=30);
  if(typeof vocabStage==='function')w.vocabStage=vocabStage(w);
  if(typeof vocabularyEvidence22==='function')w.evidence22=vocabularyEvidence22(w,use,recognized.has(phraseText(w.phrase)));
 }
 const personalWords22=(j.learning31?.words||[]).map(({term,...w})=>{
  const phrase=term;
  const evidence22=typeof vocabularyEvidence22==='function'?vocabularyEvidence22({phrase,stage:w.stage,personal:true},used.get(normalPhrase(phrase)),recognized.has(phraseText(phrase))):null;
  return {...w,phrase,evidence22};
 });
 deck.sort((a,b)=>a.due-b.due||b.lapses-a.lapses||Number(b.aging)-Number(a.aging)||a.key.localeCompare(b.key));
 for(const w of deck){
  const independent=w.contextVerdict==='fits'||(w.contexts||0)>0;
  const retained=w.stage>=6&&independent&&!w.aging;
  const forgotten=w.stage>=5&&w.aging;
  w.band=masteryBand12({stage:retained?'retained':independent?'independent':w.usage==='assisted'?'assisted':w.stage>0?'recall':'recognition',forgotten,recallStage:w.stage,contexts:w.contexts||0});
 }
 const due=deck.filter(w=>w.due<=today).sort((x,y)=>x.due-y.due||y.lapses-x.lapses||Number(y.aging)-Number(x.aging));
 const repeated=recurring.filter(([t,v])=>!mastered.has(t)&&!userKnownSet.has(t)&&today-C.dayNo(v.time)<=60);
 const focus=computeFocus(repeated,dueBrain,last,sound);
 const dailyObjective=buildDailyObjective(focus,j.aim);
 const g=state.grammar||{};
 const gDone=Array.isArray(g.done)?g.done.filter(n=>Number.isInteger(n)&&n>0):[];
 const gTotal=typeof unitTerms!=='undefined'&&Array.isArray(unitTerms)?unitTerms.length:145;
 const grammarStats={doneCount:gDone.length,totalUnits:gTotal,lastUnit:Number.isInteger(g.last)&&g.last>0?g.last:0,dismissedCount:Array.isArray(g.dismissed)?g.dismissed.length:0,completionRate:gTotal?Math.round(gDone.length*100/gTotal):0,recentUnits:gDone.slice(-5)};
 const forgottenTags=new Set((skills.forgottenSkills||[]).map(x=>x.tag));
 const weakTags=new Set();
 const weaknesses=[];
 for(const s of skills.skillLifecycle){
  if(s.userKnown||mastered.has(s.tag))continue;
  if(s.forgotten||s.stage==='relapse'||s.stage==='recurring'||s.due<=today||s.userFocus){
   weakTags.add(s.tag);
   weaknesses.push({tag:s.tag,band:s.band,stage:s.stage,forgotten:s.forgotten,count:s.count,due:s.due});
  }
 }
 const strengths=[];
 const seenStrength=new Set();
 const addStrength=(label,source,band='retained')=>{
  const clean=cleanSummaryText(label,80),k=clean.toLowerCase();
  if(!clean||seenStrength.has(k)||weakTags.has(canonicalSkillTag(clean))||forgottenTags.has(canonicalSkillTag(clean)))return;
  seenStrength.add(k);
  strengths.push({label:clean,source,band});
 };
 for(const tag of mastered)if(!forgottenTags.has(tag))addStrength(tag,'skill','retained');
 for(const s of skills.skillLifecycle)if(s.band==='independent'&&!s.forgotten&&!weakTags.has(s.tag))addStrength(s.tag,'skill','independent');
 if(last?.strength)addStrength(last.strength,'report','independent');
 for(const w of deck)if(w.band==='retained'||w.band==='independent')if(strengths.length<8)addStrength(w.phrase,'vocabulary',w.band);
 const rawInterests=String(j.learning31?.interests||'').split(/[,;\n]+/).map(x=>cleanSummaryText(x,48)).filter(Boolean);
 const interests=[...new Set([...rawInterests,...(j.brain?.notes||[]).map(x=>cleanSummaryText(x,80)).filter(Boolean)])].slice(0,12);
 const result={log,deck,personalWords22,due,recurring,streak,best,voices,last,sound,focus,dailyObjective,days:daysCount,mastered:[...mastered],dismissedTags:[...dismissedTags],dueBrain,errors:skills.errors,skillLifecycle:skills.skillLifecycle,recentTopics,grammarStats,strengths:strengths.slice(0,8),weaknesses:weaknesses.slice(0,8),interests,forgottenSkills:skills.forgottenSkills||[],previouslyMastered:skills.previouslyMastered||[],evidenceLinks:skills.evidenceLinks||[]};
 result.brief=typeof conciseMemory==='function'?conciseMemory(result,false):buildBriefSummary(result,false);
 if(skills.brain&&!useSnap&&!exclude)setBrainCache10(log,now,skills.brain);
 profileCache={key:cacheKey,value:result};
 return cloneProfile(result);
}
function shareable(exclude=''){
 return !!state.journal.aim||learningState().log.some(r=>r.id!==exclude)||!!curriculum({log:[]}).next;
}
function memoryOption(report=false){
 const enabled=report?shareReport:shareCall;
 const p=profile(report?item.id:'');
 if(!p.log.length&&!state.journal.aim&&!curriculum(p).next)return '';
 return '<div class="memoryOption"><button class="switchline" role="switch" aria-checked="'+enabled+'" data-a="'+(report?'shareReport':'shareCall')+'">Include tutor memory<span class="switch '+(enabled?'yes':'')+'"></span></button>'+
 '<details><summary>Preview learning summary</summary><p class="transcript">'+esc(conciseMemory(p,report))+'</p><small>This may contain examples from earlier sessions. Only shared for this '+(report?'report':'call')+' when switched on.</small></details></div>';
}
function editAim(){
 sheet('Your speaking goal','<label for="captionEdit">What would you like to do more confidently in English?</label><textarea maxlength="150" id="captionEdit" rows="3" placeholder="Explain my work clearly in interviews">'+esc(state.journal.aim)+'</textarea><small>Leave blank to clear. This stays on your phone unless you include memory in a call or report.</small>',btn('saveAim','Save goal','btn'));
}
function sharingOptions(){
 const option=(key,title)=>'<button class="switchline" role="switch" aria-checked="'+state.sharing[key]+'" data-a="memoryDefault" data-v="'+key+'">'+title+'<span class="switch '+(state.sharing[key]?'yes':'')+'"></span></button>';
 return fold('sharing','Sharing defaults',[state.sharing.google?'Gemini Live':'',state.sharing.geminiText?'Gemini text':'',state.sharing.opencode?'OpenCode':''].filter(Boolean).join(' · ')||'Off',
  '<p>Include your learning summary in calls or reports. You can change this for each session.</p>'+
  option('google','Gemini Live calls')+option('geminiText','Gemini text reports')+option('opencode','OpenCode text reports')+
  '<small>Off by default. These choices stay on this device. Sharing always starts off.</small>','lock');
}
function learningPatterns(p){
 if(!p.recurring.length)return '<p>Repeated corrections appear after two reports mention the same skill.</p>';
 const errors=p.errors||C.errors({log:filteredLog(p.log)});
 return p.recurring.map(([topic,data])=>{
  const idx=errors.findIndex(e=>e.tag===topic),e=errors[idx];
  const example=(label,date,c)=>'<small>'+label+' · '+fmt(date)+'</small><p>'+esc(c.said)+' → '+esc(c.better)+'</p>';
  return '<section class="pattern">'+dataLine(data.latest.tag,data.count+' reports')+
   (data.first.said===data.latest.said&&data.first.better===data.latest.better?
    example('Repeated example',data.time,data.latest):
    example('First',data.start,data.first)+example('Latest',data.time,data.latest))+
   '<small>'+(e?.mastered?'Self-rated mastery':(e?.wins||0)+' of 3 independent practice days')+' since the last correction or retry.</small>'+
   (e?btn('notebook','Practise again','link','mic',idx):'')+'</section>';
 }).join('');
}
function tutor(){
 const p=profile(),j=state.journal;
 p.route=curriculum(p);
 const history=j.levels.map(e=>esc(e.level)+' · '+fmt(e.time)+' '+new Date(e.time).getFullYear());
 const deck=p.deck.slice(0,phraseCount).map((w,i)=>line(w.phrase,vocabularyStages22[wordEvidence22(w).stage][0]+(w.contextVerdict==='fits'?' · Context checked':w.contextVerdict==='revise'?' · Revise usage':'')+(w.aging?' · Refresh in context':'')+(w.lapses?' · '+w.lapses+' recall resets':'')+' · '+(w.due<=C.dayNo(Date.now())?'Due now':'Review in '+(w.due-C.dayNo(Date.now()))+' days'),'book','recall',i,pil(w.stage+'/7'))).join('');
 const step=C.levels.indexOf(state.level);
 const milestone=[3,7,14,30,60,100,180,365].find(n=>n>p.days);
 return header('Tutor memory')+
 '<article class="coach memoryHero">'+eyebrow('Next practice · '+state.level)+'<h2>'+esc(p.focus)+'</h2><p>'+esc(p.last?.drill||j.aim||'Record a one-minute answer, then listen back.')+'</p>'+
 (p.due.length?btn('recall','Review a phrase','btn lime','book',0):btn('memoryDrill','Practise now','btn lime','mic'))+'</article>'+
 metrics([[p.streak,'Day streak'],[p.best,'Best streak'],[p.due.length,'Due today']])+
 (typeof Learning31==='undefined'?'':Learning31.center(p))+
 group(panel10(p)+learnerCard(p)+programPanel(p)+learningRoute(p)+line('My speaking goal',j.aim||'Set a personal goal','target','editAim')+
 fold('journey','Your level journey',state.level+' · '+p.days+(p.days===1?' practice day':' practice days'),'<div class="journey">'+C.levels.map(l=>'<b class="'+(state.level===l?'here':'')+'">'+l+'</b>').join('')+'</div><small>Practice level · '+state.level+'</small><p>'+esc(C.aims[step])+'</p>'+
 '<div class="milestone">'+eyebrow(step===5?'Keep refining':'Towards '+C.levels[step+1])+'<p>'+esc(practiceTargets[Math.min(5,step+1)])+'</p>'+btn('stretch','Try a speaking challenge','link','mic')+'</div>'+
 '<details><summary>Level changes</summary><p>'+ (history.reverse().join('<br>')||'Choose a level to start your timeline.')+'</p><small>Practice settings, including levels found in older sessions. These are not certified results.</small></details>'+btn('chooseLevel','Set practice level','link'),'flag')+
 fold('milestones','Milestones',milestone?'Next goal · '+milestone+' active days':'One year of practice days reached',
  dataLine('Practice days',p.days)+dataLine('Phrases at 7/7',p.deck.filter(w=>w.stage===7).length),'chart'))+
 section('Review')+
 group(line('Vocabulary bank',p.deck.length+' saved · '+p.due.length+' due','book','bank22')+feedbackButton()+masteryCard()+soundCard()+fold('patterns','Learning patterns',p.recurring.length?'Review recurring corrections':'Corrections and strengths',eyebrow('Recurring corrections')+learningPatterns(p)+
 (p.last?.strength?'<p><b>Strength</b> · '+esc(p.last.strength)+'</p>':'')+
 (p.sound?'<p><b>Voice note</b> · '+esc(p.sound.observation)+'</p>':'')+
 (p.voices.length>1?'<details><summary>Earlier pronunciation notes</summary>'+p.voices.slice(1).map(r=>'<p><b>'+fmt(r.time)+'</b> · '+esc(r.note.observation)+'</p>').join('')+'</details>':''),'chart')+
 fold('phrases','Phrase reviews',p.deck.length+' saved · '+p.due.length+' due',(deck?btn('recallTest','Test recall','link','book')+'<small>Speaking evidence comes from transcript matches. A match alone cannot confirm meaning or natural usage. The seven review intervals follow your recall ratings.</small>'+list(deck)+(p.deck.length>phraseCount?btn('morePhrases','Show more phrases','link'):''):box('Useful phrases from saved coaching reports will appear here.')),'book'))+
 section('Privacy')+group(sharingOptions()+
 fold('memorySummary','What your tutor remembers','Preview and correct your learning profile','<p class="transcript">'+esc(p.brief)+'</p>'+
  (p.strengths.length?dataLine('Strengths',p.strengths.slice(0,3).map(s=>s.label).join(', ')):'')+
  (p.weaknesses.length?dataLine('Active focus',p.weaknesses.slice(0,3).map(w=>w.tag).join(', ')):'')+
  (p.forgottenSkills.length?dataLine('Needs refresh',p.forgottenSkills.slice(0,3).map(f=>f.tag).join(', ')):'')+
  (p.interests.length?dataLine('Interests (local only)',p.interests.slice(0,3).join(', ')):'')+
  btn('correctMemory12','Correct tutor memory','link','target')+
  '<small>Stored on this phone. Your history stays with Cadence when you change models.</small>','book')+
 fold('fresh','Reset tutor memory','Start a fresh learning profile',btn('clearMemory','Start a fresh learning profile','link negative'),'refresh'));
}
function openMemoryCorrection12(){
 const p=profile(),edits=cleanMemoryEdits12(state.journal.memoryEdits);
 const active=p.skillLifecycle.filter(s=>!s.userKnown).slice(0,8);
 const body='<p>Adjust what Cadence focuses on. Your saved sessions stay untouched.</p>'+
  (active.length?section('Tracked skills')+active.map(s=>'<div class="row"><b>'+esc(s.tag)+'</b><small>'+esc(s.band)+(s.forgotten?' · needs refresh':'')+'</small><div class="tools">'+btn('markKnown12','Already known','soft','tick',s.tag)+(s.band==='retained'||s.band==='independent'?btn('keepFocus12','Keep practising','soft','refresh',s.tag):'')+'</div></div>').join(''):'<p>No tracked skills yet.</p>')+
  (edits.known.length?section('Marked as known')+edits.known.map(t=>'<div class="row"><b>'+esc(t)+'</b>'+btn('restoreMemory12','Restore','link','',t)+'</div>').join(''):'')+
  (edits.focus.length?section('Pinned to focus')+edits.focus.map(t=>'<div class="row"><b>'+esc(t)+'</b>'+btn('restoreMemory12','Unpin','link','',t)+'</div>').join(''):'');
 sheet('Correct tutor memory',body,btn('dismiss','Done','btn alt'));
}
function applyMemoryCorrection12(action,tag){
 const canon=canonicalSkillTag(tag);
 if(!canon)return false;
 const j=state.journal,old=j.memoryEdits;
 const next=cleanMemoryEdits12(old);
 if(action==='markKnown12'){
  next.known=[...new Set([...next.known,canon])].slice(0,32);
  next.focus=next.focus.filter(t=>t!==canon);
 }else if(action==='keepFocus12'){
  next.focus=[...new Set([...next.focus,canon])].slice(0,16);
  next.known=next.known.filter(t=>t!==canon);
 }else if(action==='restoreMemory12'){
  next.known=next.known.filter(t=>t!==canon);
  next.focus=next.focus.filter(t=>t!==canon);
 }else return false;
 j.memoryEdits=next;
 if(!persist()){j.memoryEdits=old;return false;}
 openMemoryCorrection12();
 render(false);
 return true;
}
function recall(i){
 const w=profile().deck[i];if(!w)return;
 const includesAnswer=value=>!!(value&&recallMask32(w.phrase)?.test(value));
 const cue=practiceCue32(w);
 const context=[question32(w.sessionId,w.source),w.topic].find(value=>value&&!includesAnswer(value));
 sheet('Recall in context',vocabularyBadge22(wordEvidence22(w))+(context?'<small>'+esc(context)+'</small>':'')+
  '<p>Which expression fits this context?</p><div class="quote">'+esc(cue)+'</div>'+btn('wordQuiz33','Multiple choice','btn alt','tick','deck:'+i)+btn('wordLive33','Gemini Live','btn','mic','deck:'+i)+
 '<details><summary>Reveal the phrase</summary><div class="quote">'+esc(w.phrase)+'</div>'+(w.meaning?'<p>'+esc(w.meaning)+'</p>':'')+(w.example?'<p>'+esc(w.example)+'</p>':'')+wordDetail32(w)+btn('hearPhrase','Listen','link','sound',i)+
 (w.due<=C.dayNo(Date.now())?btn('good','I used it independently','btn','tick',i)+btn('again','Review tomorrow','btn alt','refresh',i):'')+'</details>',btn('saveBankWord22','Add to collection','link','book',i));
}
function gradePhrase(i,grade){
 const w=profile().deck[i],day=C.dayNo(Date.now());
 if(!w||w.due>day)return;
 const old=state.journal.reviews,stage=grade==='good'?Math.min(7,w.stage+1):0;
 state.journal.reviews=old.filter(e=>e.key!==w.key).concat({key:w.key,day,stage,lapses:Math.min(999,w.lapses+Number(!stage&&w.stage>0))});
 if(!persist()){state.journal.reviews=old;return false}
 hide();render(false);toast(spacing[stage]===1?'Review tomorrow.':'Next review in '+spacing[stage]+' days.');
}
