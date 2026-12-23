'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const elements={};
const dom=()=>({innerHTML:'',style:{},dataset:{},textContent:'',children:[],classList:{add(){},remove(){}}});
let sockets=[],timeout;const timers=new Map();
class Socket {
 constructor(url){this.url=url;this.readyState=1;this.sent=[];this.bufferedAmount=0;sockets.push(this)}
 send(s){this.sent.push(JSON.parse(s))}
 close(code){this.readyState=3;assert.equal(code,1000)}
 frame(o,binary){const text=JSON.stringify(o);this.onmessage({data:binary?new TextEncoder().encode(text).buffer:text})}
}
const sandbox={document:{getElementById:k=>elements[k]??=dom(),body:dom(),addEventListener(){}},scrollTo(){},
 setTimeout:(fn,ms)=>{if(ms===30000)timeout=fn;timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id),fire:ms=>timers.get(ms)(),setInterval(){},clearInterval(){},console,
 atob,crypto:require("node:crypto").webcrypto,WebSocket:Socket,TextDecoder,assert,sockets,expire:()=>timeout()};
sandbox.window=sandbox;
const ctx=vm.createContext(sandbox);
for(const name of [path.join(__dirname,'device.js'),...['course','topics23','live','review','memory','training','models','murphy','grammar','feedback','partner','path','papers','exams','curriculum','coach6','papers7','papers8','tutor7','release8','brain10','bench10','platform10','material','dictation20','journal20','phonemes21','pron-session','pron-view','practice21','coach22','coaches28','learning31','exercises31','studio','progress31','esl31','companion31','day-language','day-plan','day-view','day-actions','day-flow','live-ui','mistakes-ui','history-ui','actions-ext','app'].map(x=>path.join(assets,x+'.js'))]){
 vm.runInContext(fs.readFileSync(name,'utf8'),ctx,{filename:name});
}
vm.runInContext('('+function(){
 const last=()=>calls.at(-1);
 const ev=(type,data,id=call.id)=>nativeEvent('live',{id,type,data});
 const start=()=>{
  act('startLive');
  assert.equal(last()[0],'liveStart');
  assert.equal(last()[1].test,false);
  ev('token','auth_tokens/session');
  const s=sockets.at(-1);
  assert.match(s.url,/^wss:\/\/generativelanguage\.googleapis\.com\/ws\/.*v1beta.*Constrained\?access_token=auth_tokens%2Fsession$/);
  s.onopen();
  assert.equal(s.sent.length,1);
  s.frame({setupComplete:{}},true);
  assert.equal(last()[0],'liveMic');
  ev('ready',true);
  assert.match($('app').innerHTML,/End call/);
  assert.match($('app').innerHTML,/Live captions/);
  return s;
 };
 assert.match($('app').innerHTML,/Live speaking/);
 act('go','practice');act('live');
 assert.match($('app').innerHTML,/Add Google API key/);
 act('googleKey');assert.equal(last()[0],'googleKey');
 nativeEvent('googleKey',true);assert.equal(googleReady,true);
 const scene=liveScene;act('nextScene');assert.notEqual(liveScene,scene);
 goBack();assert.equal(page,'practice');
 act('settings');act('testGoogle');
 assert.equal(last()[1].test,true);
 ev('token','auth_tokens/test');const s=sockets.at(-1);s.onopen();
 assert.equal(s.sent[0].setup.systemInstruction,undefined);
 s.frame({setupComplete:{}});assert.equal(call,null);
 assert.equal(s.readyState,3);
 assert.ok(!calls.some(([a])=>a==='liveMic'));
 const form=(id,prompt,query='')=>{$('candidate').value=id;$('probeText').value=prompt;$('modelSearch').value=query};
 act('pickModel','live');form(LIVE_MODEL,'A question');act('importModels');
 assert.equal(last()[0],'googleModels');assert.deepEqual(last()[1],{catalog:true});
 nativeEvent('modelList',{rows:[{id:'gemini-text',name:'Text',known:true,text:true},{id:'gemini-demo-live',name:'Voice',live:true,known:true}]});
 assert.equal(picker.matches[0].id,'gemini-demo-live');
 form('gemini-demo-live','What is a noun?');act('probeModel');
 ev('token','auth_tokens/demo');const probe=sockets.at(-1);probe.onopen();
 assert.equal(probe.sent[0].setup.model,'models/gemini-demo-live');
 probe.frame({setupComplete:{}});
 assert.match(probe.sent[1].realtimeInput.text,/What is a noun/);
 probe.frame({serverContent:{outputTranscription:{text:'A noun '}}});
 probe.frame({serverContent:{outputTranscription:{text:'names a thing.'},turnComplete:true}});
 assert.equal(call,null);assert.equal(picker.result,'A noun names a thing.');
 assert.equal(state.log.length,0);assert.equal(state.liveModel,LIVE_MODEL);
 assert.ok(!calls.some(([a])=>a==='liveMic'));
 form('gemini-text','hello');act('applyModel');assert.ok(picker.error);
 act('dismiss');act('pickModel','google');form('gemini-text','What is a verb?');act('probeModel');
 assert.deepEqual(last()[1],{model:'gemini-text',prompt:'What is a verb?'});
 nativeEvent('modelAnswer',{model:'gemini-text',answer:'<script>text</script>'});
 assert.doesNotMatch($('layer').innerHTML,/<script>/);
 form('gemini-text','hello');act('applyModel');assert.equal(state.googleText,'gemini-text');
 Device.captionSample=()=> 'AQID';
 act('pickModel','captions');form('gemini-text','');act('applyModel');
 assert.ok(picker.error);assert.equal(picker.role,'captions');
 form('gemini-demo-live','');act('probeModel');
 ev('token','auth_tokens/captions');const captionProbe=sockets.at(-1);captionProbe.onopen();
 assert.equal(captionProbe.sent[0].setup.model,'models/gemini-demo-live');
 assert.equal(captionProbe.sent[0].setup.outputAudioTranscription,undefined);
 captionProbe.frame({setupComplete:{}});
 assert.ok(captionProbe.sent[1].realtimeInput.activityStart);
 assert.equal(captionProbe.sent[2].realtimeInput.audio.data,'AQID');
 assert.ok(captionProbe.sent[3].realtimeInput.activityEnd);
 captionProbe.frame({serverContent:{inputTranscription:{text:'Good morning.',finished:true},outputTranscription:{text:'Ignored'}}});
 assert.equal(picker.result,'Good morning.');assert.equal(call,null);
 assert.ok(!calls.some(([a])=>a==='liveMic'||a==='record'));
 form('gemini-demo-live','');act('applyModel');
 act('pickModel','transcription');form('gemini-demo-live','');act('applyModel');
 assert.ok(picker.error);assert.equal(picker.role,'transcription');
 form('gemini-audio','');act('probeModel');
 assert.deepEqual(last(),['googleModels',{model:'gemini-audio',captionSample:true}]);
 nativeEvent('modelAnswer',{model:'gemini-audio',answer:'Good morning.'});
 assert.equal(picker.result,'Good morning.');form('gemini-audio','');act('applyModel');
 assert.equal(state.captionModel,'gemini-demo-live');assert.equal(state.transcriptionModel,'gemini-audio');
 assert.equal(state.googleText,'gemini-text');assert.equal(state.liveModel,LIVE_MODEL);
 assert.equal(state.log.length,0);
 $('liveModel').value='google/gemini';act('saveLiveModel');assert.equal(state.liveModel,LIVE_MODEL);
 $('liveModel').value='models/gemini-4-live';act('saveLiveModel');
 act('go','home');act('live');
 const cueEvents=[];Device.feel=kind=>cueEvents.push(kind);
 const socket=start();assert.deepEqual(cueEvents,['connected']);
 assert.equal(socket.sent[0].setup.model,'models/gemini-4-live');
 assert.equal(socket.sent[0].setup.generationConfig.responseModalities[0],'AUDIO');
 assert.ok(socket.sent[0].setup.systemInstruction.parts[0].text.includes(C.scenes[state.goal][liveScene]));
 assert.ok(!socket.sent[0].setup.systemInstruction.parts[0].text.includes('scripted ESL'));
 assert.ok(socket.sent[1].realtimeInput.text);
 let peak=0;call.onLevel=x=>{peak=Math.max(peak,x)};
 ev('pcm','AAEC');
 assert.equal(socket.sent[2].realtimeInput.audio.mimeType,'audio/pcm;rate=16000');
 assert.equal(socket.sent[2].realtimeInput.audio.data,'AAEC');
 act('mute');ev('pcm','do-not-send');assert.equal(socket.sent.length,4);
 ev('level',900);assert.equal(peak,0);
 assert.ok(last()[1].muted&&socket.sent[3].realtimeInput.audioStreamEnd);
 act('mute');assert.equal(last()[1].muted,false);
 ev('pcm','AQID');assert.equal(socket.sent.length,5);ev('level',900);assert.ok(peak>0);
 const packet={inlineData:{mimeType:'audio/pcm;rate=24000',data:'AQI='}};
 socket.frame({serverContent:{modelTurn:{parts:[packet,{text:'ignored'},packet]},
   inputTranscription:{text:'my private answer'},outputTranscription:{text:'<img>'}}},true);
 socket.frame({serverContent:{outputTranscription:{text:' question'}}});
 assert.equal($('theirWords').textContent,'<img> question');
 assert.equal($('myWords').textContent,'my private answer');
 assert.equal(calls.filter(([a])=>a==='livePlay').length,2);
 socket.frame({serverContent:{interrupted:true,modelTurn:{parts:[packet]},outputTranscription:{text:'Discarded interruption fragment'}}});
 assert.ok(!call.turns.some(t=>t.text.includes('Discarded interruption fragment')));
 assert.equal(last()[0],'liveInterrupt');
 socket.frame({serverContent:{turnComplete:true}});
 socket.frame({serverContent:{outputTranscription:{text:'Next question'}}});
 assert.equal($('theirWords').textContent,'Next question');
 const old=call.id;
 goBack();assert.deepEqual(cueEvents,['connected','ended']);assert.equal(last()[0],'liveEnd');assert.equal(call,null);assert.equal(socket.readyState,3);
 assert.equal(state.log.length,0);
 act('export');assert.doesNotMatch(last()[1].data,/auth_tokens|private answer|Next question|AQID/);
 const legacy=JSON.parse(last()[1].data);delete legacy.captionModel;delete legacy.transcriptionModel;
 legacy.liveModel='previous-live';const migrated=validateBackup(JSON.stringify(legacy));
 assert.equal(migrated.captionModel,'previous-live');assert.equal(migrated.transcriptionModel,'gemini-text');
 assert.equal(transcriptionSettings({captionModel:'../bad',transcriptionModel:'sk-invalid'}).transcriptionModel,'');
 assert.equal(transcriptionSettings({captionModel:'../bad'}).captionModel,LIVE_MODEL);
 delete legacy.liveModel;
 assert.ok(isDraft());assert.match($('app').innerHTML,/&lt;img&gt;/);
 assert.ok(!saved.includes('private answer'));
 goBack();assert.match($('layer').innerHTML,/Keep this conversation/);act('discardCall');act('live');
 assert.equal(validateBackup(JSON.stringify(legacy)).liveModel,LIVE_MODEL);
 act('startLive');ev('token','auth_tokens/late',old);assert.equal(call.socket,undefined);
 ev('error','Permission denied');assert.equal(call,null);assert.match($('layer').innerHTML,/Recording unavailable/);assert.match($('layer').innerHTML,/Permission denied/);assert.match($('layer').innerHTML,/Type instead/);act('dismiss');
 act('startLive');expire();assert.equal(call,null);
 const slow=start();slow.bufferedAmount=70000;ev('pcm','AAEC');assert.equal(call,null);
 const lost=start();lost.onclose({code:1008});assert.equal(call,null);
 const leave=start();ev('error','Left Cadence');assert.equal(leave.readyState,3);
 assert.equal(state.coaching,'natural');
 assert.equal(state.allowCredits,undefined);
 act('nvidiaKey');assert.equal(last()[0],'nvidiaKey');nativeEvent('nvidiaKey',true);
 act('pickModel','nvidia');form('vendor/sample','Say hello');act('probeModel');
 assert.deepEqual(last()[1],{model:'vendor/sample',prompt:'Say hello'});
 nativeEvent('error','No access');assert.equal(picker.error,'No access');assert.equal(state.nvidiaModel,NV_MODEL);
 form('vendor/sample','hello');act('applyModel');assert.equal(state.nvidiaModel,'vendor/sample');
 act('testNvidia');assert.equal(last()[0],'testNvidia');nativeEvent('testOK','NVIDIA');
 const requests=()=>calls.filter(c=>c[0]==='liveReview');
 const tool=(socket,id,observation)=>socket.frame({toolCall:{functionCalls:[
  {id,name:'pronunciation_note',args:{observation,target:'missed',practice:'We missed the bus.',more:[
   {target:'taxi',observation:'Stress the first syllable.',practice:'Take a taxi.'},
   {target:'glad',observation:'Clear initial consonants.',practice:'I felt glad.'}] }}
 ]}});
 const liveResult={usable:true,focus:'Keep the story in the past.',drill:'Talk about a different trip.',
  strength:'Clear storytelling.',corrections:[
   {said:'I miss the bus',better:'I missed the bus',why:'This happened in the past.',tag:'Past tense'},
   {said:'invented quote',better:'This is incorrect feedback.'}],
  levels:{accuracy:'B1',range:'B2',clarity:'C2',fluency:'C2'},confidence:'high',
  phrases:['at the last minute'],b2:'I missed the bus.',c1:'I narrowly missed my bus.'};
 const long='Yesterday I miss the bus. '+'We took a taxi. '.repeat(60);
 const socket2=start();
 assert.match(socket2.sent[0].setup.systemInstruction.parts[0].text,/Occasionally/);
 assert.equal(socket2.sent[0].setup.tools[0].functionDeclarations[0].name,'pronunciation_note');
 tool(socket2,'not-now','Do not use');
 assert.equal(call.note,null);
 socket2.frame({serverContent:{inputTranscription:{text:long}}});
 socket2.frame({serverContent:{inputTranscription:{text:'On time.',finished:true}}});
 assert.equal(call.captions.input.length,600);
 socket2.frame({serverContent:{outputTranscription:{text:'What happened next?'},turnComplete:true}});
 socket2.frame({serverContent:{inputTranscription:{text:'I was happy.'}}});
 act('finishCall');
 assert.ok(call.closing&&call.muted);assert.match($('app').innerHTML,/Skip to review/);
 assert.ok(socket2.sent.at(-1).realtimeInput.audioStreamEnd);
 const before=socket2.sent.length;
 act('mute');ev('pcm','hiddenbytes');assert.equal(socket2.sent.length,before);
 fire(1100);
 assert.match(socket2.sent.at(-1).realtimeInput.text,/closing recap/);
 tool(socket2,'cancelled','cancelled note');
 socket2.frame({toolCallCancellation:{ids:['cancelled']}});assert.equal(call.note,null);
 tool(socket2,'note1','Practise final consonants.');
 assert.equal(socket2.sent.at(-1).toolResponse.functionResponses[0].id,'note1');
 ev('speaking',true);
 socket2.frame({serverContent:{outputTranscription:{text:'Listen to the sound in missed.'},turnComplete:true}});
 fire(550);assert.ok(call);
 ev('speaking',false);fire(550);
 assert.equal(call,null);assert.equal(page,'report');assert.ok(isDraft());
 assert.equal(item.turns.length,4);assert.equal(item.turns[0].text,long+'On time.');
 assert.equal(item.note.observation,'Practise final consonants.');
 assert.equal(C.notes(item).length,3);
 assert.equal(requests().length,0);assert.ok(!saved.includes('I was happy'));
 act('editTurn','2');assert.match($('layer').innerHTML,/I was happy/);
 $('captionEdit').value='I felt glad.';act('applyEdit','2');
 assert.equal(item.turns[2].text,'I felt glad.');assert.ok(!saved.includes('I felt glad'));
 act('confirmReview','nvidia');assert.equal(requests().length,0);
 act('reviewWith','nvidia');assert.match($('layer').innerHTML,/Learner: Yesterday/);
 act('dismiss');act('confirmReview','nvidia');assert.equal(requests().length,0);
 act('reviewWith','nvidia');act('confirmReview','nvidia');act('confirmReview','nvidia');
 assert.equal(requests().length,1);assert.deepEqual(Object.keys(last()[1]).sort(),['model','provider','text']);
 assert.equal(last()[1].provider,'nvidia');assert.match(last()[1].text,/Gemini listening notes: Practise final consonants/);
 assert.match(last()[1].text,/Stress the first syllable/);
 assert.match(last()[1].text,/I felt glad/);assert.doesNotMatch(last()[1].text,/I was happy|hiddenbytes|auth_tokens|private answer|cancelled note/);
 act('cancel');nativeEvent('liveReport',liveResult);assert.ok(!item.ai);
 act('reviewWith','nvidia');act('confirmReview','nvidia');nativeEvent('error','Limit reached.');
 assert.ok(isDraft());assert.equal(requests().length,2);assert.match($('app').innerHTML,/Limit reached/);
 act('reviewWith','nvidia');act('confirmReview','nvidia');nativeEvent('liveReport',{usable:true});
 assert.ok(!item.ai&&!busy);
 act('reviewWith','nvidia');act('confirmReview','nvidia');nativeEvent('liveReport',liveResult);
 assert.ok(!isDraft());assert.equal(item.ai.corrections.length,1);assert.equal(item.ai.levels.clarity,null);
 assert.equal(item.ai.levels.fluency,null);assert.equal(item.ai.levels.accuracy,'B1');
 assert.equal(item.ai.confidence,'medium');assert.equal(C.estimate(item),'');assert.equal(C.errors(state).length,1);
 assert.match($('app').innerHTML,/Your practice plan/);assert.match($('app').innerHTML,/C1 example/);
 assert.equal(item.ai.promptVersion,REVIEW_PROMPT_VERSION);
 const reportHtml=$('app').innerHTML;
 assert.ok(reportHtml.indexOf('id="facts22"')>=0&&reportHtml.indexOf(item.ai.promptVersion)>reportHtml.indexOf('id="facts22"'));
 assert.equal(reportHtml.split(item.ai.promptVersion).length,2);
 act('hearPractice');assert.equal(last()[1].text,'We missed the bus.');
 act('export');const copy=last()[1].data;assert.doesNotMatch(copy,/auth_tokens|hiddenbytes|private answer/);
 const roundtrip=validateBackup(copy);assert.equal(roundtrip.log[0].ai.usable,true);
 assert.equal(roundtrip.log[0].ai.promptVersion,REVIEW_PROMPT_VERSION);
 assert.equal(roundtrip.nvidiaModel,'vendor/sample');assert.equal(roundtrip.googleText,'gemini-text');
 assert.equal(roundtrip.captionModel,'gemini-demo-live');assert.equal(roundtrip.transcriptionModel,'gemini-audio');
 assert.equal(roundtrip.log[0].voiceModel,LIVE_MODEL);assert.equal(roundtrip.log[0].reportModel,'vendor/sample');
 assert.equal(roundtrip.log[0].note.practice,item.note.practice);
 assert.equal(roundtrip.log[0].note.target,'missed');
 assert.equal(C.notes(roundtrip.log[0])[2].target,'glad');
 act('hearPractice','1');assert.equal(last()[1].text,'Take a taxi.');
 assert.throws(()=>validateBackup(copy.replace('"who":"input"','"who":"spoofed"')));
 const originalId=item.id;
 act('drill');assert.equal(lesson.seconds,60);assert.ok(lesson.prompt.startsWith(liveResult.drill));assert.ok(lesson.prompt.includes('at the last minute'));
 act('progress');act('history',originalId);act('repeatLive');
 act('coachMode','instant');const instant=start();
 assert.match(instant.sent[0].setup.systemInstruction.parts[0].text,/immediate correction/);
 instant.frame({serverContent:{inputTranscription:{text:'That was good.'}}});
 act('finishCall');fire(1100);
 instant.frame({serverContent:{outputTranscription:{text:'Pronunciation recap. Keep that pace.'},turnComplete:true}});
 fire(550);
 assert.equal(item.note.observation,'Keep that pace.');
 assert.equal(item.note.source,'spoken_fallback');
 act('saveCall');assert.equal(page,'progress');const savedId=state.log[0].id;
 act('history',savedId);
 act('reviewWith','nvidia');assert.match($('layer').innerHTML,/NVIDIA/);
 act('confirmReview','nvidia');assert.equal(last()[1].provider,'nvidia');
 nativeEvent('liveReport',liveResult);assert.equal(state.log.length,2);assert.equal(state.log[0].ai.levels.accuracy,null);
 act('remove');act('removeNow');assert.ok(!saved.includes(savedId));
 act('live');act('coachMode','end');const end=start();
 assert.match(end.sent[0].setup.systemInstruction.parts[0].text,/without giving any corrections/);
 end.frame({serverContent:{inputTranscription:{text:'Can I have a coffee?'}}});
 act('finishCall');fire(28000);assert.ok(isDraft());assert.equal(item.note,null);
 act('discardCall');assert.ok(!saved.includes('coffee'));
 act('live');const partial=start();
 partial.frame({serverContent:{inputTranscription:{text:'An interrupted session'}}});ev('error','Left Cadence');
 assert.ok(isDraft());act('discardCall');
 assert.equal(requests().length,5);
 // Multi-model fallback configuration, consent, payload, and fallback attribution.
 act('settings');
 act('addFallback');
 act('fallbackProvider','nvidia');
 form('moonshotai/kimi-k2-instruct','hello');act('applyModel');
 assert.equal(state.reportFallbacks.length,1);
 assert.deepEqual(state.reportFallbacks[0],{provider:'nvidia',model:'moonshotai/kimi-k2-instruct'});
 act('addFallback');
 act('fallbackProvider','nvidia');
 form('nvidia/nemotron-3-ultra-550b-a55b','hello');act('applyModel');
 act('addFallback');
 act('fallbackProvider','google');
 form('gemini-fallback-test','hello');act('applyModel');
 assert.equal(state.reportFallbacks.length,3);
 act('moveFallbackDown','0');
 assert.equal(state.reportFallbacks[0].model,'nvidia/nemotron-3-ultra-550b-a55b');
 act('moveFallbackUp','1');
 assert.equal(state.reportFallbacks[0].model,'moonshotai/kimi-k2-instruct');
 act('removeFallback','2');
 assert.equal(state.reportFallbacks.length,2);
 const fbBackup=validateBackup(JSON.stringify(state));
 assert.equal(fbBackup.reportFallbacks.length,2);
 assert.equal(fbBackup.reportFallbacks[0].model,'moonshotai/kimi-k2-instruct');
 act('live');const fbCall=start();
 fbCall.frame({serverContent:{inputTranscription:{text:'I would like to practise talking about my work.'}}});
 act('finishCall');fire(28000);
 state.sharing.geminiText=true;state.sharing.nvidia=false;
 const priorView37=state.prefs.feedbackView;
 state.prefs.feedbackView='Detailed';
 act('reviewWith','google');
 assert.match($('layer').innerHTML,/include37/);
 act('confirmReview','google');
 assert.equal(upgradeJob37,null);
 act('cancel');
 act('reviewWith','google');
 $('include37').checked=true;
 assert.equal(shareReport,false);
 assert.match($('layer').innerHTML,/Fallbacks if primary fails/);
 assert.match($('layer').innerHTML,/moonshotai\/kimi-k2-instruct/);
 act('confirmReview','google');
 assert.equal(last()[1].provider,'google');
 assert.equal(last()[1].fallbacks.length,2);
 assert.equal(last()[1].fallbacks[0].model,'moonshotai/kimi-k2-instruct');
 nativeEvent('liveReport',{...liveResult,_provider:'nvidia',_model:'moonshotai/kimi-k2-instruct'});
 assert.equal(item.provider,'nvidia');
 assert.equal(item.reportModel,'moonshotai/kimi-k2-instruct');
 assert.equal(requested,'upgrade37');
 assert.equal(last()[1].upgrade37,true);
 assert.equal(last()[1].provider,'google');
 assert.ok(!last()[1].fallbacks);
 const answer37=JSON.parse(last()[1].text).answers[0];
 nativeEvent('liveReport',{upgrades:[{id:answer37.id,corrected:answer37.answer,upgrade:'I would like to practise discussing my work.',why:'Discussing is more concise.'}]});
 assert.equal(item.upgrades37[0].source,answer37.answer);
 assert.equal(validateBackup(JSON.stringify(state)).log.find(r=>r.id===item.id).upgrades37[0].why,'Discussing is more concise.');
 const exists38=D.exists,oldAudio38=item.audio,report38=item.ai;
 D.exists=()=>true;item.audio=true;
 act('voiceOnly38');
 assert.match($('layer').innerHTML,/Audio-only feedback/);
 act('analyseGoogle');
 assert.equal(last()[0],'analyse');
 assert.equal(JSON.stringify(last()[1].context),JSON.stringify({mode:'voiceOnly38'}));
 nativeEvent('result',{voiceNotes38:['Pause after the first clause.']});
 assert.equal(item.ai,report38);
 assert.equal(item.voiceNotes38[0],'Pause after the first clause.');
 D.exists=exists38;item.audio=oldAudio38;
 state.prefs.feedbackView=priorView37;
 act('remove');act('removeNow');
 console.log('PASS: all coaching modes, closing notes, full transcripts, privacy, retry, backup, report grounding and progress');
 go('practice');assert.doesNotMatch($('app').innerHTML,/Quick response/);
 const ownTopic=(first=true)=>{
  act('ownTopic');$('ownTitle').value='Trains <img>'; $('ownText').value='More trains reduce car use. <script>';
  $('ownSummary').checked=true;$('ownFirst').checked=first;act('saveTopic');
  assert.doesNotMatch($('app').innerHTML,/<img>|<script>/);
 };
 googleReady=true;act('mode','conversation');assert.equal(page,'live');
 assert.match($('app').innerHTML,/Guided Q&amp;A/);
 assert.equal(preferences({style:'untrusted words'}).style,'adaptive');
 for(const [key,style] of Object.entries(stylesLive)){
  const prefs=preferences({style:key});
  assert.ok(partnerInstructions({prefs,level:'C1'}).includes(style.instruction));
  assert.ok(previewInstructions(prefs,'B1').includes(style.sample));
  for(const extra of [{check:true},{check:true,mock:true}])assert.ok(!partnerInstructions({prefs,level:'B1',...extra}).includes(style.instruction));
 }
 savePreferences({style:'friend'});
 ownTopic();const custom=start();
 assert.equal(custom.sent.length,1);
 const instruction=custom.sent[0].setup.systemInstruction.parts[0].text;
 assert.ok(instruction.includes(stylesLive.friend.instruction));
 act('clarify','slower');assert.equal(custom.sent.length,1);
 assert.match(instruction,/most recent answer/);assert.match(instruction,/More trains/);
 custom.frame({serverContent:{inputTranscription:{text:'I prefer trains.'},turnComplete:true}});
 custom.frame({serverContent:{outputTranscription:{text:'What is your favourite route?'},turnComplete:true}});
 custom.frame({serverContent:{inputTranscription:{text:'The coastal route.'},turnComplete:true}});
 const sent=custom.sent.length;
 ev('speaking',true);act('clarify','rephrase');assert.equal(custom.sent.length,sent);
 ev('speaking',false);act('clarify','slower');
 assert.match(custom.sent.at(-1).realtimeInput.text,/slower pace/);
 act('clarify','rephrase');assert.equal(custom.sent.length,sent+1);
 call.helpAfter=0;act('clarify','rephrase');
 assert.match(custom.sent.at(-1).realtimeInput.text,/simpler/);
 call.since-=18000;act('hangup');
 assert.equal(item.turns.length,3);assert.equal(item.adaptive,true);
 assert.match(reviewText(item),/Reference material/);assert.match(reviewText(item),/Task: summarise/);
 const customId=item.id;act('saveCall');
 const restored=validateBackup(saved).log.find(r=>r.id===customId);
 assert.equal(restored.style,'friend');assert.equal(restored.helpCount,2);assert.equal(restored.usedHint,true);
 assert.equal(restored.own.summary,true);assert.equal(restored.text,'More trains reduce car use. <script>');
 act('history',customId);act('repeatLive');assert.equal(liveTask.own.title,'Trains <img>');
 act('back');act('live');assert.equal(liveTask.own,undefined);
 ownTopic(false);const prompted=start();assert.match(prompted.sent[1].realtimeInput.text,/summarise/);act('hangup');act('back');
 act('slot',3);assert.equal(liveTask.slot,3);const daily=start();
 daily.frame({serverContent:{inputTranscription:{text:'Here is a project update.'},turnComplete:true}});
 call.since-=14000;act('hangup');act('saveCall');assert.equal(dailyPlan()[3].done,false);assert.match(dailyPlan()[3].partial,/call seconds/);
 act('mode','conversation');act('solo');assert.equal(page,'setup');
 saveLevel('B1');
 for(const mode of ['topic','debate']){
  act('mode',mode);ownTopic();act('duration',5);
  assert.equal(lesson.seconds,300);assert.equal(lesson.own.summary,true);
  assert.match(lesson.prompt,/Summarise/);assert.doesNotMatch(recordScreen(),/More trains/);
  act('clearTopic');assert.equal(lesson.own,undefined);
 }
 console.log('PASS: adaptive dialogue, learner-first voice, guided summaries, custom recordings, daily progress and history');
 act('erase');assert.ok(calls.slice(-4).some(([name])=>name==='forgetGoogle'));
}.toString()+')()',ctx);
console.log('PASS: Gemini setup, no-mic connection test, PCM streaming, captions, interruption, mute, ending, errors, timeouts and backup privacy');

vm.runInContext('('+function(){
 go('settings');
 googleReady=true;
 act('voiceSetup');
 $('vStyle').value='challenger';$('vVoice').value='Achird';$('vAccent').value='en-IN';$('vTempo').value='auto';$('vPause').value='patient';
 $('vReader').value='';$('vRate').value='1';
 const before=calls.length;
 act('previewPartner');
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 ev('token','auth_tokens/test');
 const sample=sockets.at(-1);sample.onopen();
 assert.equal(sample.sent[0].setup.generationConfig.speechConfig.languageCode,'en-IN');
 assert.equal(sample.sent[0].setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,'Achird');
 sample.frame({setupComplete:{}});
 assert.ok(sample.sent.at(-1).realtimeInput.text.includes(stylesLive.challenger.sample));
 sample.frame({serverContent:{modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm',data:'AAEC'}}]},turnComplete:true}});
 assert.ok(calls.slice(before).some(([a])=>a==='previewPlay'));
 assert.ok(!calls.slice(before).some(([a])=>a==='liveMic'));
 fire(550);assert.equal(call,null);
 act('saveVoice');
 assert.equal(state.prefs.voice,'Achird');assert.equal(state.prefs.style,'challenger');
 act('minutes','30');
 assert.equal(dailyPlan().length,6);assert.equal(dailyPlan().reduce((sum,x)=>sum+x.seconds,0),1800);
 act('minutes','15');assert.equal(dailyPlan().length,4);
 go('progress');saveLevel('B2');act('checkLive');
 assert.equal(liveTask.check,true);assert.equal(shareCall,false);
 act('startLive');ev('token','auth_tokens/test');
 const socket=sockets.at(-1);socket.onopen();
 assert.equal(socket.sent[0].setup.realtimeInputConfig.automaticActivityDetection.silenceDurationMs,1550);
 assert.match(socket.sent[0].setup.systemInstruction.parts[0].text,/independent speaking check/);
 assert.ok(!socket.sent[0].setup.systemInstruction.parts[0].text.includes(stylesLive.challenger.instruction));
 socket.frame({setupComplete:{}});ev('ready',true);call.since-=160000;
 for(let i=0;i<3;i++){
  socket.frame({serverContent:{inputTranscription:{text:'One factor is that the plan gives every new colleague a fair chance to learn independently before we make the final decision. '.repeat(2)}}});
  socket.frame({serverContent:{outputTranscription:{text:'What if the team objects?'},turnComplete:true}});
 }
 const countHelp=socket.sent.length;
 act('clarify','slower');assert.equal(socket.sent.length,countHelp);
 act('finishCall');call.requestRecap();
 socket.frame({toolCall:{functionCalls:[{name:'pronunciation_note',id:'sound',args:{target:'chance',practice:'A fair chance.',observation:'Clear ending.',fluency:'C1',clarity:'C1',audioReason:'Connected phrases, clear rhythm.'}}]}});
 act('hangup');
 item.ai=normaliseReview(item,{usable:true,rubric:C.rubric,proof:{accuracy:'the plan gives every new colleague',range:'a fair chance to learn independently',coherence:'before we make the final decision',interaction:'One factor is that the plan'},nextPractice:{skill:'interaction',quote:'a fair chance',reason:'Ask about the decision.'},confidence:'medium',usage:{
  argument:{level:'B2',quote:'the plan gives every new colleague a fair chance'},
  register:{level:'C2',quote:'quote that never occurred'}
 },levels:{accuracy:'C1',range:'C1',interaction:'C1',coherence:'C1',fluency:'C2'},focus:'Clarify',strength:'Clear',drill:'Try again'});
 assert.equal(item.ai.levels.fluency,null);
 assert.equal(item.ai.usage.argument.level,'B2');assert.equal(item.ai.usage.register,undefined);
 assert.equal(checkIssues(item).length,0);
 assert.equal(item.ai.nextPractice.skill,'interaction');
 assert.equal(normaliseReview(item,{...item.ai,nextPractice:{...item.ai.nextPractice,quote:'What if the team objects?'}}).nextPractice,undefined);
 const sampleProfile={log:[item],recurring:[],due:[]};
 assert.equal(priorities(sampleProfile).main,'argument');
 const tied={...item,ai:{...item.ai,usage:{}}};
 const practice=personalPlan(C.schedule(state),{...sampleProfile,log:[tied]});
 assert.equal(practice[3].title,C.skills.interaction);
 assert.ok(!practice[3].scene.includes('a fair chance'));
 assert.ok(checkHistory(C.assessmentWindow({level:item.level,log:[item]})).includes('Rubric 8.0'));
 assert.ok(!levelActions(2).includes('Move to'));
 assert.ok(levelActions(3).includes('Move to'));
 const current=item,prior={...item,time:item.time-86400000,prompt:'A different task'};
 const attempts=(...log)=>C.passes({level:'B2',log}).length;
 assert.equal(attempts(current,prior),2);
 assert.equal(attempts(current,{...prior,prompt:current.prompt}),1);
 assert.equal(attempts(current,{...prior,time:item.time}),1);
 assert.equal(attempts({...current,edited:true}),0);
 assert.equal(attempts({...current,audioCheck:null}),0);
 assert.equal(attempts({...current,seconds:23}),0);
 assert.equal(attempts({...current,ai:{...current.ai,confidence:'low'}}),0);
 assert.ok(saveConversation());
 const copy=validateBackup(JSON.stringify({...state,log:[item]}));
 assert.equal(copy.prefs.voice,'Achird');assert.equal(attempts(...copy.log),1);
 assert.equal(copy.log[0].ai.rubric,'8.0');
 assert.equal(copy.log[0].ai.nextPractice.skill,'interaction');
 go('practice');act('challenge','2');assert.equal(lesson.mode,'retell');
 assert.ok(!setup().includes(lesson.text));
 act('hear');assert.equal(calls.at(-1)[1].text,lesson.text);
 act('start');nativeEvent('started',{seconds:0});
 nativeEvent('stopped',{seconds:30,voice:20,pauses:1,id:'f'.repeat(32)});
 act('listenAnswer','1-1');act('listenAnswer','0-0');act('listenAnswer','0-1');
 assert.equal(item.listening.answers.join(),'false,true');
 assert.ok(listenReview(item).includes('1 / 2'));
 const restored=validateBackup(JSON.stringify({...state,log:[item]})).log[0];
 assert.equal(restored.listened,true);assert.equal(restored.listening.answers.join(),'false,true');
 const phrase='at the last minute';
 const source={mode:'geminiChat',time:2,ai:{usable:true,phrases:[phrase]},id:'4'.repeat(32)};
 state.log=[source];state.journal.since=0;
 const sampleRow={mode:'live',time:86400000,prompt:'A train journey',turns:[{who:'input',text:'I cancelled at the last minute.'}]};
 sampleRow.spoken=observedPhrases(sampleRow);
 const use=(extra={})=>wordStage({stage:0},usageByPhrase([sampleRow,{...sampleRow,time:172800000,prompt:'A birthday',...extra}]).get(phrase));
 assert.equal(use(),'Active');assert.equal(use({memoryUsed:true}),'Applied');assert.equal(use({prompt:sampleRow.prompt}),'Applied');
 assert.equal(observedPhrases({...sampleRow,turns:[{who:'output',text:phrase},...sampleRow.turns]}).length,0);
 assert.equal(observedPhrases({...sampleRow,parent:'retry'}).length,0);
 state.log=[];go('practice');act('exams');
 const countBefore=state.papers.length;
 for(const level of C.levels){
  act('examLevel',level);act('mockListen');
  assert.equal(exam.level,level);
  for(const q of paperFor(exam)){
   assert.equal(q.length,7);
   act('paperChoose','1');assert.equal(exam.pick,null);
   act('paperPlay');nativeEvent('paperError',exam.token);assert.equal(exam.plays,0);
   act('paperPlay');nativeEvent('paperDone','old-token');assert.equal(exam.plays,0);
   nativeEvent('paperDone',exam.token);act('paperPlay');nativeEvent('paperDone',exam.token);
   act('paperPlay');assert.equal(exam.plays,2);assert.ok(!exam.token);
   act('paperChoose',String(q[5]));act('paperNext');
  }
  assert.equal(paperMark(exam),4);act('paperExit');
 }
 assert.equal(state.papers.length,countBefore+6);
 assert.equal(validateBackup(JSON.stringify({...state,log:[]})).papers.length,state.papers.length);
 act('paperResult','0');act('paperDelete');act('paperRemove');assert.equal(state.papers.length,countBefore+5);
 for(const level of C.levels){
  act('examLevel',level);
  for(const kind of ['reading','usage']){
   act('written',kind);
   assert.equal(paperFor(exam).length,4);
   for(const [i,q] of paperFor(exam).entries()){
    assert.equal(q.length,7);assert.equal(new Set(q.slice(2,5)).size,3);
    assert.ok(q[5]>=0&&q[5]<=2);
    act('paperChoose',String((q[5]+Number(i===0))%3));act('paperNext');
   }
   assert.equal(paperMark(exam),3);assert.equal(exam.kind,kind);act('paperExit');
  }
 }
 act('written','writing');
 state.reportProvider='google';googleReady=true;state.googleText='gemini-test';
 const original='I support this change because the evidence is clear.';
 $('composition').value=original;act('submitText');
 assert.equal(exam.text,original);assert.ok(state.papers.includes(exam));
 const beforeReview=calls.length;
 act('sendText');assert.equal(calls.length,beforeReview);
 act('previewText');act('sendText');
 assert.equal(calls.at(-1)[0],'liveReview');
 const payload=calls.at(-1)[1];assert.equal(payload.writing,true);
 assert.equal(JSON.parse(payload.text).answer,original);assert.ok(!payload.fallbacks);
 const feedback={usable:true,_provider:'google',_model:'test',quote:'imaginary quote',...Object.fromEntries(Object.keys(writingFields).map(k=>[k,'Clear writing']))};
 nativeEvent('liveReport',feedback);assert.ok(!exam.notes);
 act('previewText');act('sendText');nativeEvent('liveReport',{...feedback,quote:'the evidence'});
 assert.equal(exam.notes.model,'test');
 const savedPapers=validateBackup(JSON.stringify({...state,log:[]})).papers;
 assert.ok(savedPapers.some(r=>r.notes?.quote==='the evidence'));
 assert.equal(savedPapers.filter(r=>r.kind==='reading').length,6);
 assert.equal(restorePapers([{version:42,level:'A1',time:Date.now(),kind:'usage',answers:[1,1,2,3]}]).length,0);
 act('rewriteText');assert.ok(!exam.time);assert.equal(exam.text,original);
 $('composition').value='A new idea.';act('submitText');
 assert.equal(state.papers[1].text,original);act('paperExit');
 console.log('PASS: 48 written questions, writing consent, grounding, revisions and restore');
 act('examLevel','B1');act('mockTalk');assert.equal(liveLevel,'B1');assert.ok(!shareCall);
 act('startLive');ev('token','auth_tokens/test');
 const oral=sockets.at(-1);oral.onopen();oral.frame({setupComplete:{}});ev('ready',true);
 assert.ok(!call.lesson.memory);act('mockNext');assert.ok(!call.part);
 for(let i=0;i<4;i++){
  assert.equal(call.part||0,i);
  oral.frame({serverContent:{inputTranscription:{text:'I would prefer to learn with a friend because we can practise every day.'}}});
  oral.frame({serverContent:{outputTranscription:{text:'Can you give a reason?'},turnComplete:true}});
  act('mockNext');
 }
 act('hangup');assert.equal(item.mock.completed,4);
 assert.ok(!C.assess(item).complete);
 assert.equal(validateBackup(JSON.stringify({...state,log:[item]})).log[0].mock.completed,4);
 console.log('PASS: mock playback, marking, deletion, restore and Live part changes');
 act('saveCall');go('practice');act('exams');act('paperForm','1');
 for(const level of C.levels){
  act('examLevel',level);
  for(const kind of ['reading','usage','listening']){
   if(kind==='listening')act('mockListen');else act('written',kind);
   assert.equal(exam.form,1);
   for(const [i,q] of paperFor(exam).entries()){
    if(kind==='usage'){
     $('gapAnswer').value=q[2].split('|').at(-1).toUpperCase();act('gapNext');
    }else{
     if(kind==='listening'){
      act('paperPlay');assert.equal(calls.at(-1)[0],'paperAudio');
      assert.equal(calls.at(-1)[1].clip,'1-'+C.levels.indexOf(level)+'-'+i);
      nativeEvent('paperDone',exam.token);
     }
     assert.ok(q[5]>=0&&q[5]<3);
     act('paperChoose',String(q[5]));act('paperNext');
    }
   }
   assert.equal(paperMark(exam),4);assert.equal(paperMark(restorePapers([exam])[0]),4);
   act('paperExit');
  }
  act('written','writing');assert.equal(writingTask(exam)[0],essays60[C.levels.indexOf(level)][0]);act('paperExit');
 }
 act('paperTimer');act('written','reading');exam.until=Date.now()-1;tickPaper();
 assert.equal(exam.expired,true);assert.equal(paperMark(exam),0);act('paperExit');
 const listeningStart=Date.now();act('mockListen');
 assert.ok(exam.until>=listeningStart+300000&&exam.until<=Date.now()+300000);
 act('paperPlay');act('paperStop');assert.equal(exam.plays,1);
 act('paperPlay');act('paperStop');act('paperPlay');assert.equal(exam.plays,2);assert.equal(exam.token,'');act('paperExit');
 act('roleLab','listen');assert.equal(page,'live');act('startLive');ev('token','auth_tokens/test');
 const listen=sockets.at(-1);listen.onopen();listen.frame({setupComplete:{}});ev('ready',true);
 assert.match(listen.sent[0].setup.systemInstruction.parts[0].text,/spoken message/);
 listen.frame({serverContent:{outputTranscription:{text:'The concert is tomorrow.'},turnComplete:true}});
 assert.doesNotMatch($('theirWords').textContent,/concert/);
 act('showListening');assert.match($('theirWords').textContent,/concert/);
 listen.frame({serverContent:{inputTranscription:{text:'A concert is coming soon.'},turnComplete:true}});
 act('hangup');assert.ok(item.usedHint);assert.equal(item.role,'listen');
 act('saveCall');go('progress');
 for(const role of Object.keys(roleLab))assert.ok(rolePrompt({role,level:'C2'}).includes(roleLab[role][2]));
 const cueFlow={lesson:{}};
 assert.equal(turnState(cueFlow),'Connected · Your turn');
 cueFlow.thinkingUntil=Date.now()+3000;
 assert.equal(turnState(cueFlow),'Partner thinking…');
 for(let i=0;i<151;i++)trackWindow(cueFlow,900);
 assert.equal(turnState(cueFlow),'You’re speaking');
 assert.match(paceHint(cueFlow),/pause/);
 assert.equal(paceHint({...cueFlow,lesson:{check:true}}),'');
 assert.equal(turnState({...cueFlow,speaking:true}),'Partner speaking');
 assert.equal(paceHint({...cueFlow,muted:true}),'');
 for(let i=0;i<11;i++)trackWindow(cueFlow,0);
 assert.equal(paceHint(cueFlow),'');
 const sampleFlow={};
 for(let i=0;i<3;i++){
  resetWindow(sampleFlow,true);
  for(let m=0;m<6;m++)trackWindow(sampleFlow,0);
  for(let m=0;m<60;m++)trackWindow(sampleFlow,900);
  for(let m=0;m<25;m++)trackWindow(sampleFlow,0);
  for(let m=0;m<20;m++)trackWindow(sampleFlow,900);
 }
 const timed=speechSnapshot(sampleFlow,{seconds:30});assert.equal(timed.gaps,3);assert.equal(timed.delay,480);
 assert.equal(cleanFlow(timed,{seconds:30}).gaps,3);
 assert.equal(cleanFlow({...timed,gaps:-1},{seconds:30}),undefined);
 const lexical={mode:'live',flow:timed,turns:[{who:'input',text:'Well I I think we should visit the little museum next to the station and uh then we could eat lunch together.'}]};
 assert.equal(phraseStats(lexical).repeats,1);assert.equal(phraseStats(lexical).fillers,1);
 const oldCalls=calls.length;
 act('weekPreview');assert.equal(calls.length,oldCalls);
 act('weekSend');const summary=calls.at(-1)[1];
 assert.equal(summary.weekly,true);assert.doesNotMatch(summary.text,/private|concert|original|councillors|auth_tokens|evidence is clear/i);
 nativeEvent('liveReport',{usable:true,strength:'Several sessions',focus:'Use a counterpoint',drill:'Defend your proposal.',method:'contrast',_model:'test-model',_provider:'google'});
 assert.equal(recentCoach().method,'contrast');
 assert.equal(validateBackup(JSON.stringify({...state,log:[]})).journal.weekly.model,'test-model');
 assert.equal(parseWeek({...recentCoach(),method:'arbitrary'}).method,undefined);
 act('forgetWeek');assert.equal(recentCoach(),null);
 const oldUsage={days:new Set([1,2,3]),contexts:new Set(['a','b','c']),first:12,last:43};
 assert.equal(wordStage({stage:5},oldUsage),'Mastered');assert.equal(wordStage({stage:3},oldUsage),'Retained');
 console.log('PASS: form B, timed expiry, fixed clips, Live listening, speech measures, weekly plan privacy and retention');
 console.log('PASS: preview without capture, daily plans, independent Live checks, missing evidence and restored check');
}.toString()+')()',ctx);

vm.runInContext('('+function(){
 go('home');saveLevel('B2');state.log=[];state.papers=[];state.journal=journal();googleReady=true;
 for(const minutes of [15,30,45,60]){
  act('minutes',minutes);
  const plan=dailyPlan();
  assert.equal(plan.length,minutes>=45?7:minutes===30?6:4);
  assert.equal(plan.reduce((n,s)=>n+s.seconds,0),minutes*60);
  assert.equal(preferences(JSON.parse(JSON.stringify(state.prefs))).minutes,minutes);
 }
 assert.equal(preferences({minutes:75}).minutes,15);
 act('slot','6');assert.equal(lesson.mode,'vocab');assert.equal(lesson.slot,6);
 nativeEvent('started',{seconds:0});nativeEvent('stopped',{id:'7'.repeat(32),voice:65,seconds:80,pauses:1});
 const backedUp=validateBackup(JSON.stringify(state));
 assert.equal(backedUp.log[0].slot,6);assert.equal(backedUp.prefs.minutes,60);
 assert.ok(dailyPlan()[6].done);
 go('practice');
 for(let i=0;i<soundLessons.length;i++){
  act('soundLesson7',i);assert.equal(lesson.mode,'shadow');assert.ok(lesson.text.includes(soundLessons[i][2]));
  go('practice');
 }
 for(const role of Object.keys(advancedRoles)){
  act('roleLab',role);assert.equal(liveTask.role,role);assert.ok(liveInstructions({...liveTask,level:'C1'}).includes(advancedRoles[role][2]));go('practice');
 }
 act('exams');act('paperForm','2');
 for(const level of C.levels){
  act('examLevel',level);
  for(const kind of ['listening','reading','usage']){
   if(kind==='listening')act('mockListen');else act('written',kind);
   assert.equal(exam.form,2);assert.equal(exam.repeat,false);
   const bank=paperFor(exam);assert.equal(bank.length,4);
   for(const [i,q] of bank.entries()){
    assert.equal(q.length,7);assert.equal(new Set(q.slice(2,5)).size,3);assert.ok(q[5]>=0&&q[5]<3&&q[6].length>5);
    if(kind==='listening'){
     act('paperPlay');assert.equal(calls.at(-1)[1].clip,'2-'+C.levels.indexOf(level)+'-'+i);
     nativeEvent('paperDone',exam.token);
    }
    act('paperChoose',String(q[5]));act('paperNext');
   }
   assert.equal(paperMark(exam),4);assert.equal(paperMark(restorePapers([exam])[0]),4);assert.ok(paperLabel(exam).includes(' C'));
   act('paperExit');
  }
  act('written','writing');assert.equal(writingTask(exam)[0],essays70[C.levels.indexOf(level)][0]);act('paperExit');
  assert.equal(oralBank(2)[C.levels.indexOf(level)].length,5);
  assert.equal(monthRows(level).filter(x=>x.row).length,3);
 }
 assert.equal(restorePapers([{...state.papers[0],form:4}]).length,0);
 assert.equal(cleanSeen(['B2-reading-2','B2-reading-2','B2-secret-1',1]).length,1);
 const backup7=validateBackup(JSON.stringify(state));assert.equal(backup7.papers.length,18);
 assert.ok(backup7.journal.seen.includes('C2-writing-2'));
 act('mockListen');assert.equal(exam.repeat,true);act('paperExit');
 act('monthStart','writing');assert.equal(exam.form,0);act('paperExit');
 act('monthStart','writing');assert.equal(exam.form,1);act('paperExit');
 act('paperForm','2');act('mockTalk');assert.equal(liveTask.form,2);assert.ok(liveTask.mock);
 assert.equal(mockPrompt('C2',0),oral70[5][1]);go('practice');
 const original={id:'9'.repeat(32),time:Date.now()-1200,level:'B2',goal:'Work',mode:'live',adaptive:true,prompt:'My weekend',coaching:'natural',voice:0,seconds:120,pauses:0,
  turns:[{who:'input',text:'A private trip to London.'},{who:'output',text:'How was your train?'}]};
 state.log.unshift(original);
 go('home');act('resume7',original.id);assert.match($('layer').innerHTML,/private trip/);
 $('resumeNotes').value='Just the train.';act('resumeSetup7',original.id);assert.equal(shareCall,false);
 const prompt7=liveInstructions({...liveTask,scene:original.prompt});
 assert.match(prompt7,/Just the train/);assert.doesNotMatch(prompt7,/London/);
 act('clearTopic');assert.ok(!liveTask.text&&!liveTask.resume);
 go('progress');
 original.ai={usable:true,corrections:[{tag:'Past tense',said:'I go',better:'I went',why:'Use the past form.'}],phrases:['by the way'],confidence:'medium',levels:{accuracy:'B1'}};
 const mistakeIndex=C.errors(learningState()).findIndex(e=>e.sessionId===original.id&&e.said==='I go');
 assert.ok(mistakeIndex>=0);
 act('notebook',mistakeIndex);
 assert.match($('layer').innerHTML.replace(/<[^>]*>/g,''),/I went/);
 assert.match($('layer').innerHTML,/<mark> went<\/mark>|<mark>went<\/mark>/);
 assert.doesNotMatch($('layer').innerHTML,/fixVoice32/);
 act('choice32',mistakeIndex);
 for(let n=1;n<=3;n++){
  assert.ok($('layer').innerHTML.includes('Question '+n+' of 3'));
  act('right32',mistakeIndex);
  assert.match($('layer').innerHTML,/Your answer · Correct answer/);
  if(n<3)act('nextQuiz36',mistakeIndex);
 }
 assert.match($('layer').innerHTML,/3 of 3 correct/);
 act('liveFix33',mistakeIndex);
 assert.equal(page,'live');assert.ok(!call&&liveTask.noHistory&&!shareCall);
 assert.match(mistakeSetup28(),/I go/);
 go('progress');act('liveFix33',mistakeIndex);
 assert.equal(liveTask.mistake28.better,'I went');assert.ok(!call&&!shareCall);
 go('progress');assert.equal(skillSamples(profile()).accuracy.value,'B1');
 assert.doesNotMatch(JSON.stringify(weeklyData(profile())),/London|train|I went|by the way/i);
 const sentence='A quiet walk around our village helps me decide which of my plans should come first. Yesterday I noticed a family of ducks swimming towards a floating branch near the old bridge where we used to play every summer.';
 const take={id:'1'.repeat(32),mode:'check',level:'B2',time:Date.now()-86400000,prompt:'A first task',voice:75,seconds:85,responded:true,responseAt:40,
  ai:{usable:true,confidence:'high',levels:Object.fromEntries(Object.keys(C.skills).map(k=>[k,'C1'])),transcript:sentence}};
 indexCheck(take);assert.ok(take.wordPrint.length>=25);
 const repeated={...take,id:'2'.repeat(32),prompt:'Another task',time:Date.now()};
 assert.ok(C.repeatedAnswer(repeated,[take]));
 assert.equal(C.passes({level:'B2',log:[repeated,take]}).length,1);
 assert.equal(C.passes({level:'B2',log:[repeated]}).length,1);
 const edited7={...take,edited:true};indexCheck(edited7);assert.equal(edited7.wordPrint,undefined);
 const alternative={...repeated,ai:{...take.ai,transcript:sentence.split(' ').reverse().join(' ')}};
 indexCheck(alternative);assert.equal(C.passes({level:'B2',log:[alternative,take]}).length,2);
 console.log('PASS: 7.0 lesson durations, recall slots, pronunciation studio, advanced roles, 72 Set C questions, monthly rotation, history, resume consent, correction hints, profile privacy and similar answers');
}.toString()+')()',ctx);

vm.runInContext('('+function(){
 go('home');state=defaults();saveLevel('B2');googleReady=true;
 const one={level:'B2',mode:'live',adaptive:true,seconds:14,planned:1200,participation:{exchanges:1,words:6}};
 assert.equal(C.participation(one).done,false);
 assert.equal(C.participation({...one,seconds:1200}).done,false);
 assert.equal(C.participation({...one,seconds:900,participation:{exchanges:10,words:320},flow:{seconds:150}}).done,true);
 assert.equal(C.participation({...one,seconds:900,participation:{exchanges:10,words:320},flow:{seconds:15}}).done,false);
 assert.equal(C.participation({mode:'retell',listened:true,voice:55,planned:240,listening:{answers:[true,null]}}).review,true);
 assert.ok(C.participation({mode:'retell',listened:true,voice:55,planned:240,listening:{answers:[true,false]}}).done);
 assert.equal(C.participation({mode:'review',repair:'verb',voice:40,planned:180}).review,true);
 let disk='';
 Device.checkpoint=v=>disk=v;Device.loadCheckpoint=()=>disk;
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 act('live');act('startLive');ev('token','auth_tokens/private');
 const s=sockets.at(-1);s.onopen();
 assert.ok(s.sent[0].setup.sessionResumption);assert.ok(s.sent[0].setup.contextWindowCompression.slidingWindow);
 s.frame({setupComplete:{}});ev('ready',true);
 s.frame({sessionResumptionUpdate:{resumable:true,newHandle:'private-handle'}});
 s.frame({serverContent:{inputTranscription:{text:'I want to change my plans.'},turnComplete:true}});
 assert.ok(disk.includes('change my plans'));assert.doesNotMatch(disk,/private-handle|auth_tokens|key|memory/);
 call.thinkingUntil=Date.now()+6000;act('mute');s.onclose({code:1006});assert.ok(call.reconnecting);assert.equal(call.thinkingUntil,0);
 const n=calls.length;ev('pcm','AA==');assert.equal(calls.length,n);
 const beforeSockets=sockets.length;
 fire(900);
 assert.equal(sockets.length,beforeSockets);
 assert.equal(calls.at(-1)[0],'liveReconnectToken');
 ev('reconnectToken','bad-token');assert.equal(sockets.length,beforeSockets);
 ev('reconnectToken','auth_tokens/reconnect-1');
 const next=sockets.at(-1);
 assert.ok(next.url.includes('auth_tokens%2Freconnect-1'));
 assert.ok(!next.url.includes('auth_tokens%2Fprivate'));
 next.onopen();
 assert.equal(next.sent[0].setup.sessionResumption.handle,'private-handle');
 next.frame({setupComplete:{}});assert.ok(call.muted);assert.equal(calls.at(-1)[1].muted,true);
 assert.equal(next.sent.length,1);assert.equal(call.turns.length,1);assert.ok(!call.openTurn.input);
 act('mute');next.frame({sessionResumptionUpdate:{resumable:true,newHandle:'second'}});
 next.frame({goAway:{timeLeft:'5s'}});fire(2000);fire(2800);
 assert.equal(calls.at(-1)[0],'liveReconnectToken');
 ev('reconnectToken','auth_tokens/reconnect-2');
 const last=sockets.at(-1);
 assert.ok(last.url.includes('auth_tokens%2Freconnect-2'));
 last.onopen();assert.equal(last.sent[0].setup.sessionResumption.handle,'second');
 last.frame({setupComplete:{}});last.onclose({code:1006});assert.equal(call,null);
 assert.equal(page,'report');assert.ok(disk);const savedDraft=disk;
 item=null;go('home');loadCheckpoint();assert.ok(recoveredDraft?.usedHint);
 act('recovery8');act('restore8');assert.equal(page,'report');assert.equal(item.slot,-1);assert.ok(item.memoryUsed);
 act('saveCall');assert.equal(disk,'');assert.equal(state.log.length,1);
 act('history',state.log[0].id);act('flag8');act('confirmFlag8');assert.equal(learningState().log.length,0);
 assert.ok(validateBackup(JSON.stringify(state)).log[0].flagged);
 act('flag8');act('confirmFlag8');assert.equal(learningState().log.length,1);
 disk=JSON.stringify({...JSON.parse(savedDraft),id:'2'.repeat(32),time:Date.now()-86500000});
 loadCheckpoint();assert.equal(disk,'');assert.equal(recoveredDraft,null);
 go('settings');$('callCap8').value='5';$('reportCap8').value='10';act('caps8');
 state.usage={month:monthCode(Date.now()),live:5,nvidia:8,google:2};
 assert.equal(allowance8(false).left,0);assert.equal(allowance8(true).left,0);
 act('live');act('startLive');assert.equal(call,null);
 const before=calls.length;send('liveReview',{text:'blocked'});assert.equal(calls.length,before);
 state.usage.month--;assert.equal(allowance8(false).left,10);
 go('home');act('startPlan8');assert.equal(lesson.mode,'drill');
 const anchor=state.journal.program;
 for(let i=0;i<30;i++){
  const model=roadmap(profile(),Date.now()+86400000*i);assert.equal(model.index,i);assert.ok(model.title&&model.task);
 }
 assert.equal(validateBackup(JSON.stringify(state)).journal.program,anchor);
 const original={transcript:'We took a short break to clear our heads.',usable:true,rubric:'8.0',levels:{range:'B1'},
  proof:{range:'a short break',accuracy:'nonexistent proof here'},wordUse:[
  {phrase:'clear our heads',quote:'to clear our heads',verdict:'fits',why:'An idiom about thinking.'},
  {phrase:'raining',quote:'to clear our heads',verdict:'fits',why:'Not heard.'}]};
 const checked=C.normalise(original);C.groundQuotes(checked,[original.transcript]);
 assert.equal(checked.wordUse.length,1);assert.equal(checked.proof.accuracy,undefined);
 assert.ok(checked.proof.range);assert.equal(checked.wordUse[0].verdict,'fits');
 const check={mode:'check',voice:80,seconds:100,responded:true,responseAt:50,time:Date.now(),prompt:'New task',level:'B2',ai:{...checked,confidence:'medium',levels:Object.fromEntries(Object.keys(C.skills).map(k=>[k,'C1']))}};
 assert.equal(C.assess(check).complete,false);
 check.ai.proof={range:'a short break',accuracy:'We took a short',interaction:'clear our heads',coherence:'break to clear'};
 assert.equal(C.assess(check).complete,true);
 go('practice');act('clip8');assert.equal(calls.at(-1)[0],'chooseClip');
 nativeEvent('clipReady',true);assert.ok(lesson.localClip);act('clipListen8');assert.equal(calls.at(-1)[0],'listenClip');
 nativeEvent('clipPlaying',true);assert.ok(lesson.heardClip);go('practice');
 act('exams');act('paperForm',3);
 for(const level of C.levels){
  act('examLevel',level);
  for(const kind of ['listening','reading','usage']){
   if(kind==='listening')act('mockListen');else act('written',kind);
   assert.equal(exam.form,3);const bank=paperFor(exam);assert.equal(bank.length,4);
   for(const [i,q] of bank.entries()){
    if(kind==='usage'){
     assert.ok(isGap(exam));$('gapAnswer').value=q[2].split('|')[0];act('gapNext');
    }else{
     assert.equal(new Set(q.slice(2,5)).size,3);assert.ok(q[6]&&q[5]>=0&&q[5]<=2);
     if(kind==='listening'){act('paperPlay');assert.equal(calls.at(-1)[1].clip,'3-'+C.levels.indexOf(level)+'-'+i);nativeEvent('paperDone',exam.token)}
     act('paperChoose',q[5]);act('paperNext');
    }
   }
   assert.equal(paperMark(restorePapers([exam])[0]),4);assert.ok(paperLabel(exam).includes(' D'));act('paperExit');
  }
  act('written','writing');assert.equal(writingTask(exam)[0],essays80[C.levels.indexOf(level)][0]);act('paperExit');
  assert.equal(oralBank(3)[C.levels.indexOf(level)].length,5);
 }
 assert.equal(restorePapers(state.papers).length,18);
 console.log('PASS: 8.0 participation, WebSocket resumption, recovery, flags, budgets, 30-day plan, evidence, audio picker and 72 Set D questions');
}.toString()+')()',ctx);

vm.runInContext('('+function(){
 state=defaults();state.setup=true;googleReady=ready=nvidiaReady=true;
 go('practice');
 const sample=parsePack10(sample10);
 assert.equal(sample.items.length,7);
 assert.throws(()=>parsePack10({...sample,items:[{...sample.items[3],key:99}]}));
 assert.throws(()=>parsePack10({...sample,items:[sample.items[0],sample.items[0]]}));
 assert.throws(()=>parsePack10({...sample,items:[{type:'code',level:'C2',prompt:'bad'}]}));
 assert.throws(()=>parsePack10({...sample,items:[{...sample.items[3],unit:146}]}));
 previewPack10(JSON.stringify({...sample,title:'<script>alert(1)</script>',enabled:true,auto:true,allowCredits:true}));
 assert.doesNotMatch($('layer').innerHTML,/<script>/);
 act('install10');assert.doesNotMatch($('layer').innerHTML,/<script>/);
 assert.equal(state.studio.enabled,false);assert.equal(state.studio.auto,false);assert.equal(state.allowCredits,undefined);
 act('quiz10','0');
 assert.equal(quiz10.ids.length,4);
 for(let i=0;i<4;i++){
  const correct=sample.items[quiz10.ids[i].i].key;
  act('answer10',i+'-'+correct);act('answer10',i+'-'+correct);
 }
 assert.equal(state.studio.packs[0].tests.length,1);
 assert.equal(packResult10(sample,state.studio.packs[0].tests[0]).hits,4);
 act('dismiss');act('exams');
 assert.equal(parsePack10(benchmarkPack10()).items.length,48);
 for(const level of C.levels){
  const seen=new Set();
  for(let m=0;m<3;m++){
   act('benchmark10',level);
   for(let i=0;i<4;i++){
    const n=quiz10.ids[i].i;
    assert.equal(benchmarkPack10().items[n].level,level);
    assert.equal(seen.has(n),m===2);seen.add(n);
    act('answer10',i+'-0');
   }
   assert.equal(state.studio.exams[0].repeat,m===2);
   act('dismiss');
  }
  assert.equal(seen.size,8);
 }
 assert.equal(validateBackup(JSON.stringify(state)).studio.exams.length,18);
 act('back');go('practice');
 for(let i=0;i<6;i++){
  act('think10',i);assert.equal(page,'setup');assert.equal(lesson.prep,0);
  assert.equal(lesson.heading,thinking10[i][0]);go('practice');
 }
 act('story10','0');act('episode10','0');assert.equal(liveTask.episode.step,0);act('solo');
 completed({id:'a'.repeat(32),voice:19,seconds:21,pauses:0});
 act('decision10');$('choice10').value='Start on Tuesday';act('saveDecision10');go('practice');
 assert.equal(journey10(0).step,1);
 act('story10','0');assert.match($('layer').innerHTML,/Start on Tuesday/);
 act('episode10','0');assert.match(liveTask.text,/Start on Tuesday/);assert.equal(shareCall,false);
 assert.equal(validateBackup(JSON.stringify(state)).log[0].episode.choice,'Start on Tuesday');
 state.log[0].flagged=true;assert.equal(journey10(0).step,0);state.log[0].flagged=false;
 go('settings');
 assert.equal(providerName('free'),'Legacy provider');
 act('reportProvider','free');
 assert.notEqual(state.reportProvider,'free');
 const legacyOrBackup=validateBackup(JSON.stringify({
  ...state,
  model:'openrouter/free',
  allowCredits:true,
  googleText:'',
  reportProvider:'free',
  reportFallbacks:[{provider:'free',model:'openrouter/free'},{provider:'nvidia',model:'nvidia/nemotron-3-ultra-550b-a55b'}],
  studio:{...state.studio,freeModel:'openrouter/free'},
  log:[{id:'9'.repeat(32),time:Date.now()-9000,mode:'live',level:'B1',goal:'Work',prompt:'Old session',turns:[{who:'input',text:'Hello'}],ai:{usable:true,focus:'Past tense',strength:'Clear',drill:'Try again'},provider:'free',voice:0,seconds:30,pauses:0,slot:-1}]
 }));
 assert.equal(legacyOrBackup.allowCredits,undefined);
 assert.equal(legacyOrBackup.model,undefined);
 assert.equal(legacyOrBackup.studio.freeModel,undefined);
 assert.equal(legacyOrBackup.reportProvider,'nvidia');
 assert.deepEqual(legacyOrBackup.reportFallbacks,[{provider:'nvidia',model:'nvidia/nemotron-3-ultra-550b-a55b'}]);
 assert.equal(legacyOrBackup.log[0].provider,'free');
 const legacyGoogleBackup=validateBackup(JSON.stringify({
  ...state,
  googleText:'gemini-text',
  reportProvider:'free',
  reportFallbacks:[]
 }));
 assert.equal(legacyGoogleBackup.reportProvider,'google');
 state.studio.textDay=5;
 for(let n=0;n<5;n++)trackUse('google');
 assert.equal(allowance8(false).left,0);assert.equal(allowance8(true).left,Infinity);
 const start=calls.length;send('liveReview',{provider:'google',model:'abc'});assert.equal(calls.length,start);
 state.usage.day--;assert.equal(allowance8(false).left,5);
 state.studio.prompt='Use simpler examples';state.studio.enabled=false;
 const r={level:'A1',goal:'Work',prompt:'Test',mode:'live',turns:[{who:'input',text:'I went home last night.'}]};
 assert.ok(!reviewText(r).includes('simpler examples'));
 state.studio.enabled=true;assert.ok(reviewText(r).includes('simpler examples'));
 assert.ok(!reviewText({...r,check:true}).includes('simpler examples'));
 const backup=validateBackup(JSON.stringify(state));
 assert.equal(backup.studio.enabled,false);assert.equal(backup.studio.auto,false);
 assert.equal(backup.studio.packs[0].tests.length,1);
 const ai=C.normalise({transcript:r.turns[0].text,usable:true,grammarUse:[{key:'past',quote:r.turns[0].text},{key:'agreement',quote:'A made up example.'}]});
 C.groundQuotes(ai,[r.turns[0].text]);assert.deepEqual(ai.grammarUse,[{key:'past',quote:r.turns[0].text}]);
 // First-run 3-step checklist, Advanced pref migration, and Re-evaluate session.
 state.setup=false;googleReady=false;state.prefs.testedGoogle=false;testedLive='';go('home');
 assert.match($('app').innerHTML,/1\. Paste Google API key/);
 assert.match($('app').innerHTML,/To do · Saved on this phone/);
 nativeEvent('googleKey',true);nativeEvent('testOK','Google');
 assert.equal(state.prefs.testedGoogle,true);
 assert.match($('app').innerHTML,/Done · No-mic check/);
 assert.equal(preferences().advanced,false);
 const legacyNoAdv=JSON.parse(JSON.stringify(state));delete legacyNoAdv.prefs.advanced;
 assert.equal(validateBackup(JSON.stringify(legacyNoAdv)).prefs.advanced,false);
 state.prefs.advanced=true;
 assert.equal(validateBackup(JSON.stringify(state)).prefs.advanced,true);
 saveLevel('B1');state.usage.textToday=0;state.studio.textDay=0;
 const evalItem={id:'f'.repeat(32),time:Date.now(),mode:'live',level:'B1',goal:'Work',prompt:'Test',coaching:'natural',turns:[{who:'input',text:'I went to work yesterday and talked with my manager about our schedule.'}],seconds:45,voice:0,pauses:0,ai:C.normalise({usable:true,strength:'Clear order',focus:'Original saved focus',drill:'Original drill',transcript:''})};
 state.log.unshift(evalItem);item=evalItem;page='report';render();
 assert.match($('app').innerHTML,/Re-evaluate session/);
 act('reviewWith','nvidia');act('confirmReview','nvidia');
 nativeEvent('liveReport',{usable:true,strength:'Second strength',focus:'Second opinion focus',drill:'Second drill',corrections:[],phrases:[]});
 assert.match($('layer').innerHTML,/Second opinion/);
 assert.equal(evalItem.ai.focus,'Original saved focus');
 console.log('PASS: 10.0 packs, input validation, 48 benchmark questions, repeat detection, story continuity, offline drills, free routing, daily caps, prompt privacy and grammar grounding');
}.toString()+')()',ctx);

vm.runInContext('('+function(){
 go('home');state=defaults();saveLevel('C1');googleReady=true;
 startConversation({kind:'grammar',level:'C1'});
 act('pickQ23','2');
 const topic=activeEslTopic23(),questions=topic.questions;
 assert.equal(questions[0],eslTopicById(topic.id).questions[2]);
 act('startLive');
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 ev('token','auth_tokens/esl');
 const socket=sockets.at(-1);socket.onopen();
 const instruction=socket.sent[0].setup.systemInstruction.parts[0].text;
 const data=JSON.parse(instruction.split(untrustedTag)[1]);
 assert.equal(data.grammar_topic,topic.title);
 assert.equal(data.level,liveLevel);
 assert.deepEqual(data.questions,questions);
 socket.frame({setupComplete:{}});ev('ready',true);
 assert.match(socket.sent.at(-1).realtimeInput.text,/first question/);
 const output=text=>socket.frame({serverContent:{outputTranscription:{text},turnComplete:true}});
 output(questions[0]);
 call.clarify('next');
 assert.match(socket.sent.at(-1).realtimeInput.text,/ask question 2 /);
 output(questions[1]);call.helpAfter=0;call.clarify('next');
 assert.match(socket.sent.at(-1).realtimeInput.text,/ask question 3 /);
 output(questions[2]);
 const answer='I have already finished my homework.';
 call.finish();
 socket.frame({serverContent:{outputTranscription:{text:questions[3]},turnComplete:true}});
 socket.frame({serverContent:{inputTranscription:{text:answer,finished:true}}});
 fire(650);
 assert.equal(page,'report');
 assert.equal(learnerText(item),answer);
 assert.deepEqual(item.turns.map(t=>t.who),['output','output','output','output','input']);
 const example={questions:['Will they come tomorrow?','Can we meet on Friday?']};
 const progress=eslProgress31(example,[
  {who:'output',text:example.questions[0]},
  {who:'output',text:'Can we meet'},
  {who:'input',text:'I hope so.'}
 ]);
 assert.equal(progress.answered.size,0);
 assert.ok(progress.asked.has(0));
 const pending=[{who:'output',text:example.questions[0]},{who:'input',text:'Could you explain what that means?'}];
 assert.equal(eslProgress31(example,pending).answered.size,0);
 pending.push({who:'output',text:'I mean the day after today.'},{who:'input',text:'Yes, they will.'});
 assert.ok(eslProgress31(example,pending).answered.has(0));
 console.log('PASS: ESL starting question, ordered skips, late learner captions and speaker labels');
}.toString()+')()',ctx);


vm.runInContext('('+function(){
 go('progress');state=defaults();googleReady=true;
 state.prefs.liveTape20=true;state.studio.enabled=true;state.studio.prompt='Extra coach instructions';
 const mistake={tag:'Past tense',said:'I go yesterday.',better:'I went yesterday.',why:'Use past tense for a finished time.',practice:'A trip home'};
 startMistakeLive28(mistake);
 assert.ok(!call&&!shareCall&&liveTask.noHistory);
 assert.match($('app').innerHTML,/Google receives your voice, level and the practice details above/);
 assert.match($('app').innerHTML,/Audio and captions stay out of your history and backups/);
 act('liveGear');
 assert.match($('layer').innerHTML,/aria-labelledby="mistakeTimeLabel28"/);
 assert.match($('layer').innerHTML,/data-v="180" aria-pressed="true">3 min/);
 act('mistakeTime28','300');
 assert.match($('layer').innerHTML,/data-v="300" aria-pressed="true">5 min/);
 act('mistakeTime28','600');
 act('mistakeTime28','1200');
 assert.equal(liveTask.seconds,600);
 assert.match($('layer').innerHTML,/data-v="600" aria-pressed="true">10 min/);
 act('dismiss');
 const prompt=mistakeInstructions28({...liveTask,level:'B1'});
 assert.match(prompt,/retry of the same target/);
 assert.match(prompt,/one hint such as two choices or a sentence starter/);
 assert.match(prompt,/independent answer in a different situation/);
 assert.match(prompt,/two consecutive independent successes, raise the difficulty/);
 assert.match(prompt,/Lower it after repeated struggle/);
 assert.match(prompt,/audio is unclear, ask the learner to repeat/);
 assert.deepEqual(JSON.parse(prompt.split(untrustedTag)[1]),mistake);
 assert.match(mistakeInstructions28({level:'B1',mistake28:{practiceType:'word'}}),/check meaning and natural use/);
 assert.match(mistakeInstructions28({level:'B1',mistake28:{practiceType:'drill'}}),/retelling without revealing the story/);
 act('startLive');
 assert.equal(call.lesson.seconds,600);
 assert.equal(calls.at(-1)[0],'liveStart');
 assert.ok(!calls.at(-1)[1].voiceId);
 assert.equal(call.lesson.memory,'');
 assert.equal(call.lesson.coaching10,'');
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 ev('token','auth_tokens/adaptive');
 const socket=sockets.at(-1);socket.onopen();
 const setup=socket.sent[0].setup;
 assert.equal(setup.systemInstruction.parts[0].text,prompt);
 assert.equal(setup.tools[0].functionDeclarations[0].name,'check_attempt');
 socket.frame({setupComplete:{}});ev('ready',true);
 assert.match(socket.sent.at(-1).realtimeInput.text,/without giving a model answer/);
 socket.frame({serverContent:{outputTranscription:{text:'What did you do after school?'},turnComplete:true}});
 call.clarify('rephrase');
 assert.match(socket.sent.at(-1).realtimeInput.text,/one short hint without revealing the answer/);
 const attempt=(text,fits)=>{
  socket.frame({serverContent:{inputTranscription:{text,finished:true}}});
  socket.frame({toolCall:{functionCalls:[{id:text,name:'check_attempt',args:{quote:text,reason:'Fits the finished time.',fits}}]}});
  return socket.sent.at(-1).toolResponse.functionResponses[0].response.checked;
 };
 assert.equal(attempt(mistake.better,true),false);
 assert.equal(attempt('I walked my dog after school.',true),true);
 assert.equal(call.practiceChecks.get(call.openTurn.input).fits,true);
 call.since=Date.now()-181000;
 updateCall();
 assert.equal(call.closing,false);
 assert.match($('liveAim').textContent,/to your time goal/);
 act('finishCall');fire(650);
 assert.equal(state.log.length,0);
 assert.match($('layer').innerHTML,/Target met in this attempt/);
 assert.equal(socket.sent.some(m=>m.realtimeInput?.text?.includes('Cadence closing recap')),false);
 act('mistakeRetry28');
 assert.equal(liveTask.seconds,600);
 console.log('PASS: adaptive mistake prompts, duration choice, guided retry, grounded independent review and private Live lifecycle');
}.toString()+')()',ctx);

vm.runInContext('('+function(){
 go('progress');state=defaults();googleReady=true;
 let saved=[],checkpointWrites=0;
 globalThis.skillDifficulty22=m=>m?.unitId===7?1:0;
 globalThis.saveSkillOutcomes22=(mistake,attempts)=>{saved.push({mistake,attempts});return true};
 Device.checkpoint=()=>checkpointWrites++;
 const mistake={tag:'Past stories',said:'I buy it last week.',better:'I bought it last week.',unitId:7};
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 const start=()=>{
  act('startLive');ev('token','auth_tokens/simulated');
  const socket=sockets.at(-1);socket.onopen();socket.frame({setupComplete:{}});ev('ready',true);
  return socket;
 };
 startMistakeLive28(mistake);
 assert.equal(liveTask.mistake28.unitId,7);
 act('liveGear');
 assert.match($('layer').innerHTML,/aria-checked="false" data-a="mistakeOutcome28"/);
 assert.match($('layer').innerHTML,/practice target, date and result counts on this device and in enabled backups/);
 act('mistakeOutcome28');act('liveTurnMode28');act('dismiss');
 let socket=start();
 const setup=socket.sent[0].setup;
 assert.ok(setup.realtimeInputConfig.automaticActivityDetection.disabled);
 assert.match(setup.systemInstruction.parts[0].text,/fresh situation that needs a little more thought/);
 assert.doesNotMatch(setup.systemInstruction.parts[0].text,/unitId|saveOutcome28/);
 assert.ok(calls.some(([a,v])=>a==='liveMic'&&v.waitForTurn===true));
 const pcmCount=()=>socket.sent.filter(p=>p.realtimeInput?.audio).length;
 socket.frame({serverContent:{outputTranscription:{text:'What happened at the shop?'},turnComplete:true}});
 ev('pcm','AA==');assert.equal(pcmCount(),0);
 act('liveTurn28');assert.ok(call.manualSpeaking);assert.ok(socket.sent.at(-1).realtimeInput.activityStart);
 ev('pcm','AA==');ev('pcm','AA==');assert.equal(pcmCount(),2);
 act('liveTurn28');assert.ok(!call.manualSpeaking);assert.ok(socket.sent.at(-1).realtimeInput.activityEnd);
 ev('pcm','AA==');assert.equal(pcmCount(),2);
 const caption=(text,finished=true)=>socket.frame({serverContent:{inputTranscription:{text,finished}}});
 const assess=(id,quote,fits,support)=>{
  socket.frame({toolCall:{functionCalls:[{id,name:'check_attempt',args:{quote,reason:'Verb tense.',fits,support}}]}});
  return socket.sent.at(-1).toolResponse.functionResponses[0].response.checked;
 };
 caption('I returned',false);assert.equal(assess('partial','I returned',true,'independent'),false);
 caption(' a coat.');assert.equal(assess('1','I returned a coat.',true,'independent'),true);
 assert.equal(assess('dup','I returned a coat.',true,'independent'),false);
 caption('I ask for a receipt.');assert.equal(assess('1','I ask for a receipt.',false,'independent'),false);
 assert.equal(assess('2','I ask for a receipt.',false),true);
 caption('The clerk helped me.');assert.equal(assess('cancel','The clerk helped me.',true,'independent'),true);
 socket.frame({toolCallCancellation:{ids:['cancel']}});
 caption('I took the bag.');assert.equal(assess('3','I took the bag.',true,'hinted'),true);
 socket.frame({serverContent:{outputTranscription:{text:'When was that?'},turnComplete:true}});
 act('clarify','rephrase');caption('It was on Tuesday.');assert.equal(assess('4','It was on Tuesday.',true,'independent'),true);
 act('finishCall');fire(650);
 assert.deepEqual(saved,[{mistake:{...mistake,why:''},attempts:[{correct:true,hinted:false},{correct:false,hinted:true},{correct:true,hinted:true},{correct:true,hinted:true}]}]);
 assert.equal(checkpointWrites,0);
 assert.equal(state.log.length,0);
 assert.match($('layer').innerHTML,/Practice target, date and result counts saved/);
 act('mistakeRetry28');act('liveGear');assert.match($('layer').innerHTML,/aria-checked="false" data-a="mistakeOutcome28"/);

 act('mistakeOutcome28');act('dismiss');socket=start();
 caption('I called the store.');assert.equal(assess('5','I called the store.',true,'independent'),true);
 socket.onclose({code:1006});
 assert.equal(saved.length,1);assert.match($('layer').innerHTML,/Preview continuation/);
 act('mistakeResume28');assert.match($('layer').innerHTML,/I called the store/);
 $('mistakeResumeText28').value='The store asked about a receipt.';
 const before=calls.length;
 act('mistakeResumeSetup28');
 assert.ok(!call&&!calls.slice(before).some(([a])=>a==='liveStart'));
 assert.match($('app').innerHTML,/The store asked about a receipt/);
 act('liveGear');
 assert.match($('layer').innerHTML,/aria-checked="false" data-a="mistakeOutcome28"/);
 act('dismiss');
 socket=start();
 const prompt=socket.sent[0].setup.systemInstruction.parts[0].text;
 assert.match(prompt,/Continue the unresolved point/);
 assert.match(prompt,/The store asked about a receipt/);
 assert.doesNotMatch(prompt,/I called the store/);
 assert.match(socket.sent.at(-1).realtimeInput.text,/one natural follow-up/);
 caption('The cashier looked it up.');assert.equal(assess('6','The cashier looked it up.',true,'independent'),true);
 act('finishCall');fire(650);assert.equal(saved.length,1);
 startMistakeLive28({practiceType:'word',recall:true,tag:'Recall in context',better:'at short notice',practice:'An appointment moved to this afternoon.',why:'With little warning'});
 assert.match($('app').innerHTML,/<details\b[^>]*><summary>Preview reference sent to Google<\/summary><p><b>at short notice/);
 assert.match($('app').innerHTML,/An appointment moved to this afternoon/);
 assert.match(mistakeInstructions28({...liveTask,level:'B1'}),/without saying the expression first/);
 const batch=[mistake,...['focused','on time'].map(better=>({practiceType:'word',tag:'Recall in context',better,recall:true}))].map(cleanMistake28);
 startRound36(batch);
 assert.match($('app').innerHTML,/Grammar · 1.*Vocabulary · 1.*Phrases · 1/);
 act('mistakeOutcome28');socket=start();
 assert.doesNotMatch(socket.sent[0].setup.systemInstruction.parts[0].text,/on time/);
 for(const [i,text] of ['I bought a coat.','I focused on work.','We arrived on time.'].entries()){
  caption(text);assert.equal(assess('round'+i,text,i!==1,'independent'),true);
  const response=socket.sent.at(-1).toolResponse.functionResponses[0].response;
  if(i===2)assert.ok(response.complete);
  else assert.equal(response.reference.better,batch[i+1].better);
 }
 act('finishCall');fire(650);
 assert.deepEqual(saved.at(-1).attempts.map(a=>a.target36.better),batch.map(m=>m.better));
 assert.match($('layer').innerHTML,/3 of 3 checked/);
 act('roundAgain36');socket=start();caption('I bought two bags.');assess('more','I bought two bags.',true,'independent');
 act('finishCall');fire(650);act('roundAgain36');
 assert.equal(liveTask.batch36.length,2);assert.equal(liveTask.mistake28.better,'focused');
 delete globalThis.saveSkillOutcomes22;delete globalThis.skillDifficulty22;
 console.log('PASS: optional manual turns, contextual recall, editable private continuation, distinct grounded attempts and per-session outcome consent');
}.toString()+')()',ctx);
vm.runInContext('('+function(){
 state=defaults();state.setup=true;state.prefs.minutes=60;state.prefs.dayFocus='pronunciation';googleReady=true;
 const ev=(type,data)=>nativeEvent('live',{id:call.id,type,data});
 for(const key of ['review','learn','live','listen']){
  go('home');act('dayStart',key);
  assert.equal(liveTask.dayStep.key,key);
  assert.equal(liveTask.dailyShared,false);
  assert.ok($('app').innerHTML.includes('dayShare'));
  act('dayShare');assert.ok(liveTask.dailyShared);assert.ok(!state.sharing.google);
  const reference=liveTask.text;
  act('startLive');ev('token','auth_tokens/simulated');
  const socket=sockets.at(-1);socket.onopen();socket.frame({setupComplete:{}});ev('ready',true);
  const instruction=socket.sent[0].setup.systemInstruction.parts[0].text;
  assert.ok(instruction.includes(JSON.stringify(reference)));
  assert.ok(instruction.includes(dailyTeaching[key]));
  if(key==='listen'){
   socket.frame({serverContent:{outputTranscription:{text:'A hidden story.'},turnComplete:true}});
   assert.ok(!$('theirWords').textContent.includes('hidden story'));
   act('showListening');assert.ok(call.revealed);
  }
  const term=liveTask.dailyTargets[0]?.term;
  const quote='Yesterday I tried using '+(term||'this expression')+' with a close friend.';
  socket.frame({serverContent:{inputTranscription:{text:quote,finished:true}}});
  if(term){
   const assess=(id,text)=>{socket.frame({toolCall:{functionCalls:[{id,name:'check_daily_usage',args:{number:1,quote:text,reason:'Context fits.',verdict:'appropriate'}}]}});
    return socket.sent.at(-1).toolResponse.functionResponses[0].response.checked};
   assert.equal(assess('invented','I invented '+term+' today.'),false);
   assert.equal(assess('actual',quote),true);
  }
  socket.frame({serverContent:{turnComplete:true}});
  socket.frame({serverContent:{inputTranscription:{text:'I would try it again tomorrow.',finished:true}}});
  socket.frame({serverContent:{turnComplete:true}});
  socket.frame({serverContent:{inputTranscription:{text:'We could discuss the changes after lunch.',finished:true}}});
  act('finishCall');fire(650);
  assert.equal(page,'report');
  assert.equal(item.dayStep.key,key);
  assert.ok(saveConversation());
  assert.equal(DayFlow.plan().steps.find(s=>s.key===key).status,'done');
 }
 assert.ok(Object.keys(state.journal.language).length);
 console.log('PASS: five simulated daily Live modes, opt-in preview, contextual usage and hidden story');
}.toString()+')()',ctx);
