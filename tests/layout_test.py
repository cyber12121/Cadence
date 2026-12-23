"""Run the UI fixtures in Chromium, including open controls, without a device or keys."""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / 'build' / 'screens'
browser = (os.getenv('CADENCE_BROWSER') or shutil.which('chromium') or shutil.which('google-chrome')
           or r'C:\Program Files\Google\Chrome\Application\chrome.exe')
subprocess.run([sys.executable, root / 'tests/render.py', '--fixtures'], check=True)
states = re.findall(r'index.html#(\w+)', (out / 'gallery.html').read_text(encoding='utf8'))
assert len(states) == len(set(states)) >= 72
checks = r"""
(async()=>{
const fixture=location.hash.slice(1);
const failures=[];
function check(value,message){if(!value)failures.push(message)}
try{
 const find=s=>document.querySelector(s);
 const checkSize=()=>{
  for(const el of document.querySelectorAll('button:enabled,summary,input:enabled,select:enabled,textarea:enabled')){
   if(!el.getClientRects().length)continue;
   const target=el.type==='checkbox'&&el.closest('label')||el;
   check(target.offsetWidth>=48&&target.offsetHeight>=48,'small '+(el.dataset.a||el.id||el.className||el.tagName)+' '+target.offsetWidth+'x'+target.offsetHeight);
  }
  check(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow');
  for(const el of document.querySelectorAll('.sheet,.sessionBody,.line,.group,.card,.foldBody,.tools,.navbtn,.catalog,.sessionActions,.modelPanel,.shortcuts,.reportOptions,.catGrid,.catCard,.recentRow,.recentCard,.segControl,.searchPill')){
   if(el.clientWidth)check(el.scrollWidth<=el.clientWidth+1,el.className+' overflow');
  }
 };
 check(!document.body.dataset.problem,document.body.dataset.problem);
 check(document.getElementById('app').children.length,'blank page');
 if(fixture==='geminiConsent'){
  state.prefs.feedbackView='Detailed';reviewConsent('google');
  check(find('#include37')?.checked===false,'comparison must be opt-in');
 }
 if(fixture==='details22'){
  state.prefs.feedbackView='Detailed';
  item.level='B1';
  item.upgrades37=exchanges37(item).filter(a=>a.answer).map(a=>({
   id:a.id,question:a.prompt,source:a.answer,level:item.level,corrected:'I went home yesterday.',upgrade:'Yesterday I headed home.',why:'Headed home is conversational.'}));
  render(false);
  check(!!find('.compare37 mark'),'compare missing');
 }
 checkSize();
 const area=find('.sessionBody'),cta=find('.sessionActions');
 if(area&&innerHeight>460){
   const button=cta.getBoundingClientRect();
   check(area.getBoundingClientRect().bottom<=button.top+1,'footer overlap');
   check(button.bottom<=innerHeight+1,'actions off screen');
   check(area.clientHeight>110,'no space for prompt');
   area.scrollTop=area.scrollHeight;
   check(area.scrollTop+area.clientHeight>=area.scrollHeight-1,'scroll end hidden');
 }
 if(['home','practice','progress','settings','returning'].includes(fixture)){
  const nav=$('nav');
  check(getComputedStyle(nav).flexDirection===(innerWidth<600?'row':'column'),'navigation orientation');
  check(find('#nav [aria-current=page]')?.dataset.v===page,'current tab');
  const panes=document.querySelectorAll('.panes>.pane');
  if(innerWidth>=600)check((panes[0]||find('main>*')).getBoundingClientRect().left>=nav.getBoundingClientRect().right,'rail overlap');
  if(panes.length>=2)check((panes[0].offsetLeft!==panes[1].offsetLeft)===(innerWidth>=840),'pane layout');
 }
 if(fixture==='home'){
  check(!$('moreToday').open,'secondary group open');
  $('moreToday').open=true;checkSize();
  $('intro8').open=true;
  const before=calls.length;
  find('[data-a=recommended22]').click();
  check(find('.sheet').textContent.includes('gemini-3.1-flash-lite'),'missing preset preview');
  checkSize();find('[data-a=dismiss]').click();
  check(calls.length===before,'preset preview sent a command');
 }
 if(fixture==='lab21'){
  check(document.querySelectorAll('[data-a=choosePhone21]').length===18,'minimal pairs');
  find('[data-a=choosePhone21]').click();
  check(lesson.phone21===0&&page==='setup','sound pair selection');
 }
 if(fixture==='video21'){
  find('[data-a=pickVideo21]').click();
  check(calls.at(-1)[0]==='video21','native picker');
 }
 if(fixture==='journal20'){
  const first=find('[data-select20]');
  first.click();
  check(daySelection20.size===1,'day checkbox');
  find('[data-a=analyse20]').click();
  check(find('.sheet')&&dayRequest20.ids.length===1&&!dayRequest20.blocks[0].includes('last spring'),'journal selection preview');
  find('[data-a=dismiss]').click();
  find('[data-a=find20]').click();
  $('find20').value='debate';$('find20').dispatchEvent(new Event('input',{bubbles:true}));
  check(document.querySelectorAll('[data-a=findTake20]').length===1,'find journal take');
  find('[data-a=findTake20]').click();
  check(page==='report'&&item.mode==='debate','open journal result');
  find('[data-a=done]').click();
  check(page==='journal20','journal return');
 }
 if(fixture==='take20'){
  nativeEvent('playing',item.id);checkSize();
  find('[data-a=speed20]').click();
  check(rate20===1.25,'recording speed');
  find('[data-a=seek20]').click();
  nativeEvent('playEnd',true);
  $('spoken20').open=true;
  find('[data-a=edit20]').click();$('edit20').value='Corrected transcript';
  find('[data-a=saveEdit20]').click();check(item.caption==='Corrected transcript','edit transcript');
 }
 if(fixture==='daily20'){
  check(!!$('report20'),'no daily report');
  find('[data-a=drill20]').click();
  check(page==='setup'&&lesson.prompt.includes('although'),'drill from journal');
 }
 if(fixture==='practice'){
  check(document.querySelectorAll('.catCard').length===4,'four categories');
  check(!find('[data-a=openCat][data-v=exams]')&&find('[data-a=coach21]'),'pronunciation shortcut and four skill categories');
  find('[data-a=openCat][data-v=speak]').click();
  check(find('[data-a=mode][data-v=debate]')&&find('[data-a=roleLab][data-v=interview]'),'valuable speaking items visible');
  check(!find('[data-a=path40]')&&!$('lifeLab')&&!$('soloDrills24'),'redundant speaking items removed');
  checkSize();go('practice');
  find('[data-a=openCat][data-v=grammar]').click();
  check(find('[data-a=grammarBank36]')&&!find('[data-a=transfer40]')&&!$('sounds7'),'grammar simplified');
  go('practice');find('[data-a=openCat][data-v=vocab]').click();
  check(find('[data-a=bank22]')&&!find('[data-a=transfer40]'),'vocab simplified');
  go('practice');find('[data-a=openCat][data-v=grammar]').click();
  find('[data-a=practiceHome]').click();
  find('[data-a=openCat][data-v=pron]').click();check(find('[data-a=coach21]')&&find('[data-a=twisterHub21]')&&!find('[data-a=exams]'),'pronunciation filter');
  window.scrollTo(0,120);
  const y=scrollY;
  find('#nav [data-v=settings]').click();
  find('#nav [data-v=practice]').click();
  check($('sounds7').open&&practiceCat==='listen'&&scrollY===y&&y>0,'tab state');
  find('[data-a=practiceHome]').click();
 }
 if(fixture==='levels'){
  check(document.activeElement===find('.sheet')&&$('app').inert&&$('nav').inert,'dialog focus');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  check(!find('.sheet')&&!$('app').inert&&!$('nav').inert,'dialog dismissal');
 }
 if(fixture==='settings'){
  check(find('[data-a=toggleAdvanced]').getAttribute('aria-checked')==='false','advanced default off');
  find('[data-a=settingsCat][data-v=sound]').click();
  for(const mode of ['dark','light','system']){
   find('[data-a=themeMode][data-v='+mode+']').click();
   check(state.prefs.theme===mode&&find('[data-a=themeMode][data-v='+mode+']').getAttribute('aria-pressed')==='true','theme mode '+mode);
   if(mode!=='system')check(document.documentElement.getAttribute('data-theme')===mode,'theme attr '+mode);
  }
  const colours={primary:'#043332','on-primary':'#ffffff',teal:'#225555',pale:'#eeffff',dark:'#112233',lime:'#99ffcc',secondary:'#ffddbb','on-secondary':'#442211'};
  for(const key of ['sounds','haptics']){
   const toggle=()=>find('[data-a=cuePref][data-v='+key+']');
   check(toggle().getAttribute('aria-checked')==='true','cue default');
   toggle().click();
   check(toggle().getAttribute('aria-checked')==='false','cue switch off');
   toggle().click();
  }
  const accent=()=>document.documentElement.style.getPropertyValue('--primary');
  D.materialPalette=()=>JSON.stringify(colours);
  applyAccent();render(false);
  find('[data-a=deviceAccent]').click();
  check(accent()===colours.primary&&document.documentElement.style.getPropertyValue('--hero-bg')===colours.dark&&document.documentElement.style.getPropertyValue('--hero-border')===colours.dark&&state.prefs.deviceAccent,'device accent');
  find('[data-a=deviceAccent]').click();
  check(!accent()&&!document.documentElement.style.getPropertyValue('--hero-bg')&&!document.documentElement.style.getPropertyValue('--hero-border')&&!state.prefs.deviceAccent,'reset accent');
 }
 if(fixture==='providers'){
  $('googleSettings').open=true;
  find('[data-a=testModel][data-v=live]').click();
  check(find('.testPanel').open&&find('#probeText'),'connection test hidden');
  checkSize();
  find('[data-a=dismiss]').click();
  act('settingsCat','voice');
  $('pronunciation').open=true;
  find('[data-a=coachMode][data-v=end]').click();
  check($('pronunciation').open,'controls closed after change');
 }
 if(fixture==='geminiReport'){
  const click=p=>find('[data-a=reportProvider][data-v='+p+']').click();
  click('nvidia');check(find('[data-a=reviewWith]').dataset.v==='nvidia','NVIDIA choice');
  click('google');check(find('[data-a=reviewWith]').dataset.v==='google','Gemini choice');
  find('[data-a=reviewWith]').click();
  check(find('[data-a=confirmReview]').dataset.v==='google','wrong destination');
 }
 if(fixture==='feedbackForm'){
  D.takeFeedback=()=>'Focus: Past simple';
  nativeEvent('sharedFeedback',true);
  check($('chatReply').value==='Focus: Past simple','share to open form');
  find('[data-a=previewFeedback]').click();
  check($('chatFocus').value==='Past simple','focus extraction');
  find('[data-a=useFeedback]').click();
  check(item.mode==='geminiChat'&&item.ai.focus==='Past simple','saving feedback');
 }
 if(fixture==='live'){
  check(!find('#liveMoreOptions').open,'call options collapsed');
  const choice=find('#liveStyle');
  choice.value='friend';choice.dispatchEvent(new Event('change',{bubbles:true}));
  check(state.prefs.style==='friend'&&find('#liveStyle').value==='friend','partner selection');
 }
 if(fixture==='call'){
  check(!!find('[data-a=clarify]'),'missing in-call help');
 }
 if(fixture==='voiceSetup'){
  $('vStyle').value='colleague';$('vVoice').value='Aoede';$('vPause').value='patient';find('[data-a=saveVoice]').click();
  check(state.prefs.style==='colleague'&&state.prefs.voice==='Aoede'&&state.prefs.pause==='patient','voice settings not saved');
 }
 if(fixture==='hour7'||fixture==='plan7'){
  check(find('.dayCard')&&find('#todayRevision'),'daily plan and revision');
 }
 if(fixture==='month7'){
  find('[data-a=monthStart][data-v="reading"]').click();
  check(exam.kind==='reading','monthly navigation');
 }
 if(fixture==='resume7'){
  find('#resumeNotes').value='Only these edited words';
  find('[data-a=resumeSetup7]').click();
  check(liveTask.text==='Only these edited words'&&!shareCall,'resume consent');
 }
 if(fixture==='month8'){
  check(document.querySelectorAll('.day8').length===30,'missing dates');
  find('[data-a=startPlan8]').click();check(page==='setup','plan navigation');
 }
 if(fixture==='network8')check(find('#mute').disabled&&find('#micState').textContent.includes('paused'),'microphone not paused');
 if(fixture==='partial8')check(find('.dayCard')&&find('#todayRevision'),'daily plan and revision');
 if(fixture==='recover8'){find('[data-a=restore8]').click();check(page==='report','no draft');}
 if(fixture==='longPlan'){
  check(find('.dayCard')&&find('#todayRevision'),'daily lesson and optional revision');
 }
 if(fixture==='book'){
  find('#bookBands [data-v="C2"]').click();
  check(find('#bookBands [aria-pressed=true]').textContent==='C2','study level not selected');
  check(document.querySelectorAll('#unitList [data-a=unit]').length===studyBands.C2.length,'wrong unit count');checkSize();
  find('#unitList [data-a=unit]').click();checkSize();
  find('[data-a=bookBack]').click();
  check(find('#bookBands [aria-pressed=true]').textContent==='C2','lost filter on back');
  find('#bookBands [data-v=""]').click();
  check(document.querySelectorAll('#unitList [data-a=unit]').length===145,'cannot show all units');
 }
 if(fixture==='deepGrammar'){
  find('[data-a=unitExercises]').click();check(!!reading,'reader did not open');act('bookClose');
  check(!reading&&page==='setup'&&lesson.unit,'lost speaking setup');
 }
 if(fixture==='challenges'){
  find('[data-a=challenge][data-v="5"]').click();
  check(page==='live'&&liveTask.own.title.includes('meeting room'),'negotiation scene');
 }
 if(fixture==='quiz'){
  find('[data-a=listenAnswer][data-v="1-0"]').click();
  find('[data-a=listenAnswer][data-v="0-1"]').click();
  check(item.listening.answers.join()==='true,false','lost answers');
 }
 if(fixture==='examGap'){
  find('#gapAnswer').value='short';find('[data-a=gapNext]').click();
  check(exam.answers[0]==='short'&&correctItem(exam,0),'gap key failed');
 }
 if(fixture==='hiddenPassage'){
  check(!find('#theirWords').innerText.includes('train'),'listening answer revealed');
  find('[data-a=showListening]').click();
  check(find('#theirWords').innerText.includes('train'),'missing captions');
 }
 if(fixture==='route'){
  const launch=find('[data-a=coursePractice]');
  check(!!launch,'missing practice action');
  launch.click();
  check(page==='setup'&&lesson.unit===41,'targeted grammar link');
 }
 if(fixture==='weekly'){
  check(!find('#liveGoal')&&!find('[data-a=shareCall]')&&!!find('[data-a=startLive]'),'check controls');
 }
 if(fixture==='words22'){
  check(!find('[data-a=repeatFix22]'),'offline correction still visible');
  act('choice32','report:0');
  for(let n=1;n<=3;n++){
   checkSize();find('[data-a=right32]').click();
   check(!!find('.choiceResult33.correct.selected'),'correct grammar choice');checkSize();
   if(n<3)find('[data-a=nextQuiz36]').click();
  }
  check(find('#layer').textContent.includes('3 of 3 correct'),'quiz score');
 }
 if(fixture==='focus22'){
  check(document.querySelectorAll('.word22').length===3,'three visible suggestions');
  const switchReview=key=>find('[data-a=reportView32][data-v='+key+']').click();
  check(!find('#session32').open&&!find('#examples32').open,'summary should start compact');
  check(new Set([...document.querySelectorAll('.reportNav32 button')].map(b=>b.offsetTop)).size===1,'review tabs wrapped');
  switchReview('mistakes');
  const fix=find('.reviewFix');
  check(fix?!fix.open:find('#review32-mistakes').textContent.includes('No recurring mistakes'),'compact correction');
  if(fix){fix.querySelector('summary').click();checkSize();}
  switchReview('practice');
  check(find('#review32-practice [data-a=drill]').offsetHeight>0,'record action missing');
  checkSize();
  switchReview('overview');
  check(!find('#analysis22').open&&!find('#facts22').open,'details collapsed');
  check(!find('.word22').closest('details:not(.word22)'),'vocabulary is buried');
  find('[data-a=reportView32][data-v=words]').click();
  find('.word22 summary').click();find('.word22 [data-a=wordQuiz33]').click();
  checkSize();
  [...document.querySelectorAll('#layer [data-a=wordAnswer33]')].find(b=>b.textContent==='miss a connection').click();
  check(!!find('.choiceResult33.correct.selected'),'correct choice marked');
  checkSize();
  find('#layer [data-a=wordLive33]').click();
  check(page==='live'&&!call&&liveTask.noHistory&&liveTask.mistake28.better==='miss a connection','targeted Live preview');
  checkSize();
 }
 if(fixture==='progress'){
  find('[data-a=progressSeg][data-v=mistakes]').click();
  check(!find('[data-a=bank22]'),'bank in mistakes');
  const toggle=find('[data-a=toggleMistakeSearch]');
  toggle.click();checkSize();
  const input=find('#mistakeSearch');
  check(document.activeElement===input&&toggle.getAttribute('aria-expanded')==='true','search opened');
  if(find('#mistakeCards .nbSaid mark')){
   input.value=find('#mistakeCards .nbSaid mark').textContent;input.dispatchEvent(new Event('input',{bubbles:true}));
   check(!!find('#mistakeCards .nbEntry:not([hidden])'),'original wording is searchable');
  }
  input.value='zznomatchzz';input.dispatchEvent(new Event('input',{bubbles:true}));
  check(!find('#mistakeCards .nbEntry:not([hidden])'),'search filters corrections');
  toggle.click();
  check(!find('#mistakeCards .nbEntry[hidden]')&&find('#mistakeSearchBar').hidden,'search clears on close');
  for(const tab of ['grammar','vocabulary','phrases','pronunciation']){
   find('[data-a=progressMistake36][data-v='+tab+']').click();
   checkSize();
  }
  find('[data-a=progressSeg][data-v=overview]').click();
  find('#nav [data-v=practice]').click();
  find('[data-a=openCat][data-v=grammar]').click();
  find('[data-a=grammarBank36]').click();check(find('.sheet')?.textContent.includes('Grammar bank'),'grammar bank from Practice');checkSize();
 }
  if(fixture==='progressOverview'){
   check(document.querySelectorAll('[data-a=progressSeg]').length===3,'progress tabs missing');
   check(find('[data-a=progressSeg][data-v=overview]')?.getAttribute('aria-pressed')==='true','overview tab selected');
  }
  if(fixture==='progressHistory'){
   check(find('[data-a=progressSeg][data-v=history]')?.getAttribute('aria-pressed')==='true','history tab selected');
   check(document.querySelectorAll('[data-a=histFilter]').length===4,'history filters missing');
   check(document.querySelectorAll('#histListWrap [data-a=history]').length>=4,'history sessions missing');
   checkSize();
  }
  if(fixture==='vocabBank22'){
  const field=find('#filterWords22');field.value='connection';field.dispatchEvent(new Event('input',{bubbles:true}));
  check(document.querySelectorAll('#bankRows22 [data-a=recall]').length===1,'vocabulary search');
  const pick=v=>find('[data-a=bankTab22][data-v='+v+']').click();
  check(document.querySelectorAll('.bankTabs22 button').length===3,'three bank filters');
  pick('words');
  check(!find('#bankRows22 [data-a=recall]'),'words exclude phrases');
  pick('due');pick('phrases');
  check(field.value==='connection'&&find('#bankRows22 b').textContent.includes('miss a connection'),'phrase search retained');
  checkSize();
 }
 if(fixture==='coachPreview'){
  check($('chatFocus').value.startsWith('Keep your story'),'lost practice focus');
  check(!$('chatAudio').checked,'voice notes should be opt-in');
  find('[data-a=useFeedback]').click();
  check(!item.note,'imported voice by default');
 }
 if(fixture==='roundPreview36'){
  const preview=find('.roundPreview36');
  check(preview&&!preview.closest('.coach'),'round preview inside dark hero');
  check(!find('.roundCounts36').textContent.includes('?'),'round counts separator');
  check(find('.roundCounts36').querySelectorAll('.pill').length===3,'round count pills');
  check(document.querySelectorAll('.roundTargets36>li').length===12,'round targets listed');
  check(preview.textContent.includes('You said')&&preview.textContent.includes('Better'),'round preview labels');
  check(!preview.textContent.includes(' ? '),'round preview separator bug');
  check(preview.querySelector('summary').textContent.includes('12 targets'),'round preview summary count');
  checkSize();
 }
 if(fixture==='coachPatterns'){
  check($('patterns').textContent.includes('We went to the coast')&&$('patterns').textContent.includes('Yesterday I missed the train'),'first/latest comparison');
 }
 if(fixture==='coachPlan'){
  check(document.querySelectorAll('[data-a=reportStep]').length===4,'step count');
  find('[data-a=reportStep][data-v="3"]').click();
  check(page==='live'&&liveTask.own?.title.includes('colleague'),'personalised role-play');
 }
 if(fixture==='returning'){
  check(find('.dayCard')&&find('#todayRevision'),'today revision visible');
  check(!find('#moreSteps')&&!find('[data-a=resume7]')&&!find('.studioStrip'),'removed continue and 15m lesson from today');
  if(find('#dayLanguage summary')){find('#dayLanguage summary').click();checkSize();find('#dayLanguage summary').click();}
  find('#dayAgenda summary').click();checkSize();
  find('[data-a=dayPrefs]').click();checkSize();
  find('#dayMinutes').value='60';find('[data-a=daySave]').click();
  check(find('#dayAgenda').querySelectorAll('li').length===4,'four focused daily activities');
  check(find('.dayTimeButton')?.textContent.includes('60 min'),'60 minute target saved');
  const previousDay=state.journal.dayLesson;
  state.journal.dayLesson={date:C.dateKey(Date.now()),steps:DayFlow.plan().steps.map(s=>({key:s.key,status:'done'}))};
  render(false);checkSize();
  check(find('#dayAgenda').open&&document.querySelectorAll('[data-a=dayRevisit]').length===4,'completed lesson can be revisited');
  state.journal.dayLesson=previousDay;render(false);
  find('#dayRevision summary').click();
  checkSize();
  check(!find('#todayRevision .nbEntry')&&!find('#dayReason')&&!find('[data-a=dayWeek]'),'compact today');
  check(find('#todayRevision .todayRevRecent'),'recent sessions in revision');
  if(find('#todayRevision .isLive'))check(find('[data-a=todayRevQuiz]')&&find('[data-a=todayRevLive]'),'revision actions');
  find('#nav [data-v=progress]').click();
  find('[data-a=progressSeg][data-v=history]').click();
  find('[data-a=histFilter][data-v=all]').click();
  check($('sessionHistory')&&historyFilter==='all'&&find('[data-a=history]'),'history link');
 }
 if(fixture==='catalog'){
  const search=$('modelSearch');
  search.value='Nemotron';search.dispatchEvent(new Event('input',{bubbles:true}));
  check(document.querySelectorAll('.catalog button').length===1,'catalog filter');
  find('.catalog button').click();
  check($('candidate').value===NV_MODEL,'model choice');
 }
 for(const panel of document.querySelectorAll('details'))panel.open=true;
 checkSize();
 if(window.Surface21){
  const native=await new Promise(resolve=>setTimeout(()=>resolve(window.ui21),90));
  check(native&&native.body&&native.route,'missing presentation tree');
  if(fixture==='lab21'){
   const actions=[];
   function visit(node){if(node?.handle)actions.push(node);for(const child of node?.kids||[])visit(child)}
   visit(native.body);
   check(actions.some(n=>n.label==='Record take'),'Compose action label');
   const listen=actions.find(n=>n.label==='Coach');check(listen,'Coach playback available');
   if(listen){window.uiAction21(listen.handle,null,true);check(calls.at(-1)[0]==='speak','native event binding')}
  }
 }
 check(!document.body.dataset.problem,document.body.dataset.problem);
}catch(error){failures.push(String(error))}
parent.postMessage({fixture,failures},'*');
})();
"""
runner = """<!doctype html><meta charset="utf-8"><div id="result">pending</div>
<script>
const tests=STATES, errors=[];
let active;
function next(){
 if(active)active.remove();
 if(!tests.length){
  document.getElementById('result').textContent=JSON.stringify(errors);
  return;
 }
 active=document.createElement('iframe');
 active.width=WIDTH;active.height=HEIGHT;active.src="check.html#"+tests.shift();
 document.body.append(active);
}
window.onmessage=e=>{
 if(!active||e.source!==active.contentWindow||!e.data.fixture)return;
 if(e.data.failures.length)errors.push(e.data);
 next();
};
next();
</script>"""
template = (out / 'index.html').read_text(encoding='utf8')
(out / 'checks.js').write_text(checks,encoding='utf8')
with tempfile.TemporaryDirectory(dir=root/'build',ignore_cleanup_errors=True) as profile:
    for width,height,dark in [(320,568,True),(392,800,False),(412,866,True),(600,800,False),(740,360,True),(900,720,False),(1280,800,True)]:
        subset=states if width<600 else [f for f in states if f in {
            'plus31Studio','plus31Picture','plus31Sounds','plus31Dictate','plus31Memory','plus31Profile','plus31Stats','plus31Library','plus31Size','plus31Reminder',
            'pipIntro','pipGame','pipStress','pipGap','pipChart','pipWords',
            'home','practice','progress','settings','providers','returning','levels','setup','call','live','record',
            'focus22','words22','empty22','details22','vocabBank22','retry22','captionPicker','savedPicker','captionSetup','captionConsent','savedConsent','lab21','choose21','sound21','video21','shadow21','bundle21','journal20','daily20','consent20','caption20','take20','report','brain10','examHub','book','examPaper','voiceSetup','models','weekly','feedbackForm'}]
        js = 'window.Device.isNight=()=>'+json.dumps(dark)+';window.Surface21={update(raw){window.ui21=JSON.parse(raw)}};'
        (out / 'theme.js').write_text(js,encoding='utf8')
        html_out = re.sub(r'<script src="grammar\.js"(?:\s+defer)?>', '<script src="murphy.js" defer></script><script src="grammar.js" defer>', template)
        html_out = re.sub(r'<script src="alignzipa\.js"(?:\s+defer)?>', '<script src="zipadictionary.js" defer></script><script src="alignzipa.js" defer>', html_out)
        html_out = re.sub(r'<script src="app\.js"(?:\s+defer)?>', '<script src="theme.js" defer></script><script src="app.js" defer>', html_out)
        (out / 'check.html').write_text(html_out.replace('</body>', '<script src="checks.js" defer></script></body>'),encoding='utf8')
        path = out / 'layout.html'
        path.write_text(runner.replace('STATES', json.dumps(subset)).replace('WIDTH',str(width)).replace('HEIGHT',str(height)),encoding='utf8')
        args=[browser,*sys.argv[1:],'--headless=new','--disable-breakpad','--disable-crash-reporter','--disable-gpu','--disable-background-networking','--no-first-run',
              '--disable-crashpad-for-testing','--hide-scrollbars','--user-data-dir='+profile,
              '--virtual-time-budget=25000','--dump-dom',path.as_uri()]
        proc=subprocess.run(args,capture_output=True,timeout=140)
        report=re.search(r'<div id="result">(.*?)</div>',proc.stdout.decode('utf8','replace'))
        if not report or report[1]!='[]':
            sys.exit(f'{width}x{height}: '+(report[1] if report else proc.stderr.decode('utf8','replace')[-600:]))
        print(f"PASS: {len(subset)} layouts at {width}x{height}, {'dark' if dark else 'light'}",flush=True)
