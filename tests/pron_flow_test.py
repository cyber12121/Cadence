"""Exercise offline pronunciation in Chromium with simulated Android events."""
import json
from html import unescape
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
VIEWPORTS = [(320, 568), (375, 667), (667, 375), (390, 800), (768, 800), (1280, 800)]
CASES = [(width, height, mode) for width, height in VIEWPORTS for mode in ('light', 'dark')]

FLOW = r"""
document.addEventListener('DOMContentLoaded', async () => {
 const [width, height, theme] = location.hash.slice(1).split(',');
 const failures = [];
 const check = (test, message) => { if (!test) failures.push(message); };
 const find = selector => document.querySelector(selector);
 const click = selector => {
  const button = find(selector);
  if (!button?.getClientRects().length || button.disabled) throw Error('Unavailable: ' + selector);
  button.click();
 };
 const action = name => click(`[data-a="${name}"]`);
 const layout = stage => {
  // Landscape coverage here is scoped to the Progress and journal layouts.
  check(innerWidth === Number(width) && innerHeight === Number(height), stage + ': viewport');
  check(document.documentElement.dataset.theme === theme, stage + ': theme');
  check(document.documentElement.scrollWidth <= innerWidth, stage + ': page overflow');
  for (const node of document.querySelectorAll('.sheet,.sessionBody,.sessionActions,.pronWords21,.pronPhones21,.takeCompare21')) {
   if (node.clientWidth) check(node.scrollWidth <= node.clientWidth + 1, stage + ': ' + node.className + ' overflow');
  }
  const body = find('.sessionBody'), actions = find('.sessionActions');
  if (body && actions) {
   const footer = actions.getBoundingClientRect();
   check(footer.bottom <= innerHeight + 1, stage + ': session controls off screen');
   check(body.getBoundingClientRect().bottom <= footer.top + 1, stage + ': session controls overlap');
  }
  for (const node of document.querySelectorAll('button:enabled, textarea:enabled, summary')) {
   if (node.closest('[inert]') || !node.getClientRects().length) continue;
   const label = node.dataset.a || node.id || node.textContent.trim();
   check(node.offsetWidth >= 48 && node.offsetHeight >= 48,
    `${stage}: small target ${label} (${node.offsetWidth}x${node.offsetHeight})`);
  }
 };
 try {
  click('#nav [data-v="practice"]');
  check(find('[data-a="coach21"]').getClientRects().length && find('[data-a="shadow39"]').getClientRects().length, 'direct coach shortcuts');
  layout('practice shortcuts');
  action('studioOpen');
  action('coach21');
  check(!find('[data-a="mode"][data-v="shadow"]'), 'one shadowing route');
  action('shadow39');
  layout('shadow hub');
  action('back');
  layout('coach');
  action('readPron');
  layout('read aloud');
  find('#pronText').value = 'Three. Try again!';
  action('splitPron');
  layout('line chooser');
  const lines = [...document.querySelectorAll('[data-a="readLinePron"]')];
  check(lines.map(button => button.dataset.v).join('|') === 'Three.|Try again!', 'passage lines');
  action('readLinePron');
  check(page === 'setup' && lesson.mode === 'shadow' && lesson.text === 'Three.', 'chosen line setup');
  check(find('[data-a="togglePronFinish"]')?.getAttribute('aria-checked') === 'true', 'automatic finish default');
  check(find('.shadowControls39 [data-a="start"]') && find('.shadowStage39 .prompt').textContent === 'Three.', 'inline microphone');
  layout('setup');

  const count = state.log.length;
  const emptyId = '1'.repeat(32);
  const emptyCommands = calls.length;
  action('start');
  const record = calls.slice(emptyCommands).find(call => call[0] === 'record')?.[1];
  check(record?.captureVad === 'shadowing' && record.autoFinish === true, 'automatic shadow recording request');
  nativeEvent('started', {id: emptyId, seconds: 0});
  check(find('.shadowControls39 [data-a="finish"]') && find('.shadowStage39 .prompt').textContent === 'Three.', 'inline stop and same line');
  layout('recording');
  nativeEvent('stopped', {id: emptyId, seconds: 4, voice: 0, speechDetected: false, quality: 'no-speech',
   retryMessage: 'No clear speech was detected. Wait for recording to start, then speak and try again.'});
  check(page === 'setup' && state.log.length === count, 'no speech created a result');
  check(find('.sheet')?.textContent.includes('No clear speech was detected.'), 'no speech retry message');
  check(calls.slice(emptyCommands).some(([method, data]) => method === 'delete' && data.id === emptyId), 'empty audio not deleted');
  check(!calls.slice(emptyCommands).some(([method]) => ['shadowZipa', 'delivery39', 'score21'].includes(method)), 'empty audio analysed');
  layout('no speech');
  action('dismiss');

  const id = '2'.repeat(32);
  const validCommands = calls.length;
  action('togglePronFinish');
  action('start');
  check(calls.slice(validCommands).find(([method]) => method === 'record')?.[1]?.autoFinish === false, 'manual recording request');
  nativeEvent('started', {id, seconds: 0});
  action('finish');
  nativeEvent('stopped', {id, seconds: 3, voice: 2, pauses: 0});
  check(page === 'report' && item?.id === id && state.log.length === count + 1, 'valid take result');
  check(calls.slice(validCommands).some(([method, data]) => method === 'shadowZipa' && data.id === id), 'automatic ZIPA request');
  nativeEvent('shadowIpa21', {id, ipa: 'tɹi', units: [['t',180,-32],['ɹ',260,-22],['i',430,-18]], clips: [[100, 550]]});
  check(item.zipa21?.ipa === 'tɹi', 'ZIPA result saved');
  const word = find('[data-a="pronWord21"]');
  check(word?.querySelector('b')?.textContent.toLowerCase() === 'three' &&
   word.querySelector('small')?.textContent === 'Practise', 'trainable word feedback: ' + word?.textContent);
  check(document.querySelectorAll('[data-a="retryNow"]').length === 1 && !find('#takeOptions39').open && !find('.pronLike21'), 'compact review');
  layout('result');
  check(!find('#playTools39').open && !find('#deliveryTools39').open, 'collapsed extras');
  check(find('[data-a="retryNow"]').getClientRects().length, 'visible retry');
  action('pronWord21');
  const phones = [...document.querySelectorAll('.pronPhones21 tbody tr')].map(row =>
   [...row.cells].map(cell => cell.textContent.trim()));
  check(phones.some(([target, heard, status]) => target === 'θ' && heard === 't' && status === 'Practise'),
   'expected /θ/ vs /t/ in feedback: ' + JSON.stringify(phones));
  layout('word details');
  click('[data-a="pronSlice21"][data-v="0-0"]');
  check(calls.some(([method, data]) => method === 'play' && data.id === id && data.from21===80 && data.to21===330), 'slow sound playback');
  action('pronHear21');
  check(calls.some(([method, data]) => method === 'speak' && data.text.toLowerCase() === 'three' && data.offline31 === true), 'offline coach playback');
  action('pronRetry21');
  check(page === 'setup' && lesson.text.toLowerCase() === 'three', 'word retry setup');
  layout('word retry');
  enterDay20(C.dayNo(Date.now()));
  layout('speaking journal');
  check(find('#date20') && find('.journalScreen20 header [data-a="find20"]'),'journal date and search');
  check(find('.take20 button.grow') && !find('.take20 [aria-label="Open session"]'),'one journal open control per row');
  // Verify the same saved take is selectable in the date-based history.
  act('go','progress');
  click('[data-a="progressSeg"][data-v="history"]');
  click('[data-a="histFilter"][data-v="all"]');
  layout('session history');
  check(find('.histGroup').open, 'latest day open');
  const historyRow = find(`[data-history-id="${id}"]`);
  const pointer = (type, x=30) => historyRow.dispatchEvent(new PointerEvent(type,{
   bubbles:true, pointerId:1, isPrimary:true, pointerType:'touch', button:0, clientX:x
  }));
  const waitForHold = () => new Promise(resolve => setTimeout(resolve,550));
  check(!find('.histList input') && find('[data-a="histDelete"]').hidden, 'no idle selection controls');
  pointer('pointerdown');
  pointer('pointermove',50);
  await waitForHold();
  check(find('[data-a="histDelete"]').hidden,'drag cancels long press');
  pointer('pointerup');
  pointer('pointerdown');
  await waitForHold();
  pointer('pointerup');
  historyRow.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  check(historyRow.getAttribute('aria-pressed')==='true' && page==='progress','long press selects without opening');
  layout('history selection');
  action('histSelect');
  check(find('[data-a="histDelete"]').hidden && !historyRow.hasAttribute('aria-pressed'),'done exits selection');
  action('histSelect');
  historyRow.click();
  check(historyRow.getAttribute('aria-pressed')==='true','select works without a gesture');
  action('histDelete');
  action('dismiss');
  check(state.log.some(row=>row.id===id),'cancel kept recording');
  action('histDelete');
  action('histDeleteNow');
  check(!state.log.some(row=>row.id===id),'confirmed delete');
  window.addEventListener('error',e=>failures.push(e.error?.stack?.slice(0,450)||e.message));
  state.log.unshift({id:'3'.repeat(32),mode:'live',seconds:45,voice:30,time:Date.now(),
   ai:{usable:true,levels:{},corrections:[{kind:'grammar',tag:'Past tense',said:'I go yesterday.',better:'I went yesterday.'}],
    phrases:['focused','on time'],examples:['I stayed focused.','We arrived on time.']}});
  act('progressSeg','mistakes');
  layout('mistakes');
  const picker=find('#mistakeDay36');
  picker.value=String(C.dayNo(Date.now()));
  picker.dispatchEvent(new Event('change',{bubbles:true}));
  check(mistakeDay36===C.dayNo(Date.now()),'selected review date');
  for(const [tab,term] of [['vocabulary','focused'],['phrases','on time']]){
   click('[data-a="progressMistake36"][data-v="'+tab+'"]');
   action('dayWordDetail36');
   check(page==='progress' && find('.sheet h3').textContent===term,'local detail '+tab);
   layout(tab+' details');
   action('dismiss');
  }
  action('practiceDay36');
  for(const category of ['Grammar','Vocabulary','Phrases']){
   check(find('.sheet h2').textContent.includes(category),'mixed quiz '+category);
   layout(category+' question');
   action('answerDay36');
   if(category!=='Phrases')action('nextDayQuestion36');
  }
  check(find('.sheet').textContent.includes('of 3 correct'),'quiz finished');
  action('dismiss');
  action('dayWordDetail36');
  const callMark=calls.length;
  googleReady=true;
  action('dayWordLive36');
  check(liveTask.mistake28.better==='on time' && liveTask.noHistory,'selected phrase preview');
  click('[data-a="mistakeTime28"][data-v="600"]');
  check(liveTask.seconds===600 && !calls.slice(callMark).some(([method])=>method==='liveStart'),'time goal without starting');
  layout('adaptive Live preview');
  check(!liveTask.saveOutcome28,'outcomes default off');
  action('liveTurnMode28');
  action('mistakeOutcome28');
  check(liveTask.saveOutcome28 && liveTask.manualTurn28,'opt-in outcomes and manual turn mode');
  call=new GeminiLive({lesson:{...liveTask,level:'B1',mode:'instant'},command(){},update(){}});
  call.active=true;call.since=Date.now();updateCall(true);
  check(find('.liveControls #liveTurn28') && !find('#mute'),'persistent manual turn button');
  layout('manual speaking');
  call=null;liveTask={};

  const phrase='Three ships sail. Try again soon.';
  const shortened='Three ships sail.';
  const phoneOutput=text=>wordPractice39(text).map(word=>zipaPronunciations(word).variants[0].join('')).join(' ');
  const firstId='4'.repeat(32),latestId='5'.repeat(32),shortId='6'.repeat(32),manualId='7'.repeat(32);
  const pronunciationCalls=calls.length;
  const recordLine=(takeId,ipa)=>{
   action('start');
   nativeEvent('started',{id:takeId,seconds:0});
   action('finish');
   nativeEvent('stopped',{id:takeId,seconds:3,voice:2,pauses:0});
   check(page==='report'&&item.id===takeId,'record shadowing '+takeId[0]);
   nativeEvent('shadowIpa21',{id:takeId,ipa});
  };
  go('coach21');
  check(!find('[data-a="pronDrill21"]'),'text-only history has no sound recommendation');
  startLine39(phrase,'Shadowing');
  const difficult=phoneOutput(phrase).replace(/^θ/,'t');
  recordLine(firstId,difficult);
  if(!item.keep)action('retain');
  item.time-=2000;
  const firstTime=item.time;
  startLine39(phrase,'Shadowing');
  recordLine(latestId,difficult);
  check(find('.shadowNextHint39')?.textContent.includes('shorter phrase'),'difficulty suggests shorter phrase');
  check(item.time>firstTime,'distinct recording times');
  click('#firstLatest21 summary');
  check(find('.takeCompare21')?.textContent.includes('First take')&&find('.takeCompare21')?.textContent.includes('Latest take'),
   'first and latest recording comparison');
  click('#firstLatest21 [data-v="'+firstId+'"]');
  click('#firstLatest21 [data-v="'+latestId+'"]');
  check([firstId,latestId].every(id=>calls.slice(pronunciationCalls).some(([method,data])=>method==='play'&&data.id===id)),
   'first and latest playback');
  layout('first and latest recordings');
  const recommendation=pronRecommendations21()[0];
  check(recommendation?.count===2&&phonePair21(recommendation.pair)[recommendation.pair%2]==='thin','repeated audio evidence selects thin versus tin');
  const acoustic={mode:'shadow',phone21:16,match21:{score:28,votes:1}};
  check(pronRecommendations21([acoustic])[0]?.pair===16,'acoustic match suggests its performed pair');
  check(!pronRecommendations21([{...acoustic,match21:{score:50,votes:3}},
   {mode:'shadow',text:phrase}, {mode:'shadow',text:phrase,zipa21:{ipa:difficult,truncated:true}}]).length,
   'ambiguous, text-only and partial estimates do not recommend pairs');
  go('lab21');
  check(find('[data-a="pronDrill21"]')?.textContent.includes('thin · tin'),'suggested pair shown in sound lab');
  layout('recommended sound pair');
  action('pronDrill21');
  check(page==='setup'&&lesson.text==='thin','recommended sound pair starts correct side');
  go('shadow39');
  action('startShadow39');
  check(page==='setup'&&lesson.text===shortened,'difficult line is shortened around the detected sound');
  pronRate21=.75;
  recordLine(shortId,phoneOutput(shortened));
  check(find('.shadowNextHint39')?.textContent.includes('1×'),'matched take suggests one rate step');
  action('nextShadow39');
  check(page==='setup'&&pronRate21===1&&lesson.text!==shortened,'next drill steps up one rate');
  go('shadow39');
  action('startShadow39');
  check(pronRate21===1,'same successful recording advances the rate once');
  startLine39(shortened,'Shadowing');
  recordLine(manualId,phoneOutput(shortened));
  click('.pronDock21 [data-a="cycleRate21"]');
  click('.pronDock21 [data-a="cycleRate21"]');
  check(pronRate21===.5&&!find('.shadowNextHint39'),'manual selection clears speed suggestion');
  action('nextShadow39');
  check(pronRate21===.5,'next drill respects manual rate');
  check(!calls.slice(pronunciationCalls).some(([method])=>['liveStart','googleAudio'].includes(method)),'offline adaptation needs no provider');
  check(!document.body.dataset.problem, document.body.dataset.problem);
 } catch (error) {
  failures.push(error.stack || String(error));
 }
 parent.postMessage({name: `${width}x${height} ${theme}`, failures}, '*');
});
"""

RUNNER = """<!doctype html><meta charset="utf-8"><pre id="result">pending</pre><script>
const cases = CASES, results = [];
let frame;
function next() {
 frame?.remove();
 if (!cases.length) {
  document.getElementById('result').textContent = JSON.stringify(results);
  return;
 }
 const [width, height, mode] = cases.shift();
 frame = document.createElement('iframe');
 frame.width = width;
 frame.height = height;
 frame.src = `index.html#${width},${height},${mode}`;
 document.body.append(frame);
}
window.addEventListener('message', event => {
 if (event.source !== frame?.contentWindow || !event.data?.name) return;
 results.push(event.data);
 next();
});
next();
</script>"""


def chromium():
    configured = os.getenv('CADENCE_BROWSER')
    if configured:
        return configured
    for name in ('chromium', 'google-chrome', 'msedge'):
        path = shutil.which(name)
        if path:
            return path
    for path in (Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe'),
                 Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')):
        if path.is_file():
            return str(path)
    raise SystemExit('Set CADENCE_BROWSER to a Chromium executable.')


def main():
    with tempfile.TemporaryDirectory(prefix='cadence-pron-', ignore_cleanup_errors=True) as temporary:
        out = Path(temporary)
        for source in (ROOT / 'app/src/main/assets').iterdir():
            if source.is_file():
                shutil.copyfile(source, out / source.name)
        shutil.copyfile(ROOT / 'tests/device.js', out / 'device.js')
        index = out / 'index.html'
        html = index.read_text(encoding='utf8')
        # Mirror MainActivity's local WebView asset path filter.
        for name in re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html):
            assert re.fullmatch(r'[a-z0-9_-]+\.(js|css)', name), name
            assert (out/name).is_file(), name
        index.write_text(html.replace('<script src="course.js">', '<script src="device.js"></script>'
                                     '<script src="theme.js"></script><script src="course.js">')
                         .replace('</body>', '<script src="flow.js"></script></body>'), encoding='utf8')
        (out / 'theme.js').write_text("Device.isNight = () => location.hash.endsWith(',dark');", encoding='utf8')
        (out / 'flow.js').write_text(FLOW, encoding='utf8')
        runner = out / 'runner.html'
        runner.write_text(RUNNER.replace('CASES', json.dumps(CASES)), encoding='utf8')
        result = subprocess.run([
            chromium(), '--headless=new', '--disable-breakpad', '--disable-crash-reporter', '--disable-gpu',
            '--disable-background-networking', '--no-first-run', '--hide-scrollbars',
            f'--user-data-dir={out / "profile"}', '--virtual-time-budget=24000', '--dump-dom', runner.as_uri(),
        ], capture_output=True, text=True, encoding='utf8', errors='replace', timeout=60)
        match = re.search(r'<pre id="result">(.*?)</pre>', result.stdout, re.S)
        if result.returncode or not match or match[1] == 'pending':
            raise SystemExit(f'Chromium fixture did not finish. {result.stderr[-600:]}')
        reports = json.loads(unescape(match[1]))
        if len(reports) != len(CASES):
            raise SystemExit(f'Expected {len(CASES)} cases, received {len(reports)}.')
        for report in reports:
            outcomes = ', '.join(report['failures']) or 'PASS'
            print(f'{report["name"]}: {outcomes}')
        if any(report['failures'] for report in reports):
            raise SystemExit(1)


if __name__ == '__main__':
    main()
