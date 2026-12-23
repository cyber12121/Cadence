from pathlib import Path
import shutil,subprocess,sys,tempfile,json,os
src=Path('app/src/main/assets')
out=Path('build/guided-results').resolve()
out.mkdir(exist_ok=True)
for p in src.iterdir():
 if p.is_file():shutil.copyfile(p,out/p.name)
(out/'device.js').write_text(Path('tests/device.js').read_text('utf8')+'\nDevice.shadowLessons=()=>'+json.dumps((src/'shadowing/lessons.json').read_text())+';Device.isNight=()=>location.hash.includes("dark");','utf8')
p=out/'index.html'
p.write_text(p.read_text('utf8').replace('<script src="course.js" defer>','<script src="device.js" defer></script><script src="course.js" defer>').replace('<script src="course.js">','<script src="device.js"></script><script src="course.js">').replace('</body>','<script src="demo.js" defer></script></body>'),'utf8')
(out/'demo.js').write_text("""
state.setup=true;go('shadow39');
function tap(a,v){
 const b=document.querySelector('[data-a="'+a+'"]'+(v?'[data-v="'+v+'"]':''));
 if(!b)throw Error('missing '+a+' '+v+' on '+page);
 b.click()
}
if(document.querySelectorAll('[data-a="gsLesson"]').length!==3)throw Error('lessons '+page);
tap('gsLesson','tea');tap('gsRate','0.75');tap('gsLoop');tap('gsPlay','a');
if(!calls.some(([a,x])=>a==='shadowReference'&&x.loop&&x.speed===.75))throw Error('reference');
tap('gsRecord');nativeEvent('error','Microphone access was denied.');
if(!document.querySelector('.gs [role=alert]'))throw Error('denial');
tap('gsRecord');nativeEvent('started',{});
setTimeout(()=>{
 if(document.getElementById('gsMeter').value!==35)throw Error('meter');
 tap('gsRecord');nativeEvent('stopped',{id:'abc',seconds:3});
 if(!calls.some(([a,x])=>a==='shadowZipa'&&x.id==='abc'))throw Error('missing ZIPA request');
 nativeEvent('shadowIpa21',{id:'stale',ipa:'a'});
 if(document.querySelector('.gsAnalysis'))throw Error('stale result');
 nativeEvent('shadowIpa21',{id:'abc',issue:'Unavailable'});
 tap('gsCheck');
 const ipa=wordPractice39('Could I have a cup of tea, please?').map(w=>zipaPronunciations(w).variants[0].join('')).join(' ');
 nativeEvent('shadowIpa21',{id:'abc',ipa});
 tap('gsPlay','b');nativeEvent('playEnd',true);
 if(!calls.some(([a,x])=>a==='play'&&x.id==='abc'))throw Error('playback');
 setTimeout(()=>{
 const gsText=document.querySelector('.gsAnalysis')?.textContent||'';
 if(!/\d+%/.test(gsText)||!/sound match/i.test(gsText))throw Error('ZIPA estimate');
 if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow');

 tap('gsWord','2');
 if(!document.querySelector('.grDetail h3, .psSheetWord, .psBreakList, .psBvSheet'))throw Error('tip');
 tap('dismiss');
 if(loadProfile(saved).guidedAttempts?.length!==1)throw Error('save');
 if(document.querySelectorAll('.grFocus button').length>2)throw Error('tip limit');
 if(location.hash==='#light'){
  if(document.querySelector('[data-a=gsGemini]')||calls.some(([a])=>a==='liveStart'))throw Error('offline only');
  tap('back');
  if(!calls.some(([a,x])=>a==='delete'&&x.id==='abc'))throw Error('temporary audio');
 }
 if(location.hash==='#dark'){
  tap('gsHistory');
  if(document.querySelectorAll('.grBars div').length!==7)throw Error('week');
  tap('back');
 }
 if(location.hash==='#compact')tap('gsWord','2');
 if(location.hash==='#history')tap('gsHistory');
 if(location.hash==='#retry'){
  tap('gsRecord');nativeEvent('started',{});tap('gsRecord');nativeEvent('stopped',{id:'def',seconds:4});
  if(state.guidedAttempts.length!==2)throw Error('retry');
  tap('back');tap('gsHistory');tap('gsClear');tap('gsConfirmClear');
  if(JSON.parse(saved).guidedAttempts.length)throw Error('clear');
 }
 if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow');
 document.body.dataset.check='passed';
 },600)
},250)
""",'utf8')
chrome=os.getenv('CADENCE_BROWSER') or shutil.which('chromium') or shutil.which('google-chrome') or next(x for x in [Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe'),Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')] if x.exists())
for w,theme in [(390,'light'),(768,'dark'),(320,'compact'),(390,'history'),(390,'retry')]:
 runner=out/'runner.html'
 runner.write_text(f'<body style="margin:0"><iframe style="border:0" width="{w}" height="880" src="index.html#{theme}"></iframe><script>setTimeout(()=>document.body.dataset.check=document.querySelector("iframe").contentDocument.body.dataset.check,1800)</script></body>')
 no_sandbox=['--no-sandbox'] if ('--no-sandbox' in sys.argv or os.getenv('CADENCE_NO_SANDBOX')=='1') else []
 with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
  r=subprocess.run([str(chrome),*no_sandbox,'--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+d,'--window-size='+str(w)+',900','--virtual-time-budget=2200','--dump-dom','--screenshot='+str(out/(theme+'.png')),runner.as_uri(),'--allow-file-access-from-files'],capture_output=True,timeout=75)
  html=r.stdout.decode('utf8')
  assert r.returncode==0 and 'data-check="passed"' in html,theme+' failed, inspect '+str(out/(theme+'.png'))
  print(theme,w,'passed')
