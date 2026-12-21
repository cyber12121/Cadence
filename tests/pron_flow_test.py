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
VIEWPORTS = [(320, 568), (390, 800), (768, 800), (1280, 800)]
CASES = [(width, height, mode) for width, height in VIEWPORTS for mode in ('light', 'dark')]

FLOW = r"""
document.addEventListener('DOMContentLoaded', () => {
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
  check(innerWidth === Number(width) && innerHeight === Number(height), stage + ': viewport');
  check(document.documentElement.dataset.theme === theme, stage + ': theme');
  check(document.documentElement.scrollWidth <= innerWidth, stage + ': page overflow');
  for (const node of document.querySelectorAll('.sheet,.sessionBody,.sessionActions,.pronWords21,.pronPhones21')) {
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
  layout('setup');

  const count = state.log.length;
  const emptyId = '1'.repeat(32);
  const emptyCommands = calls.length;
  action('start');
  const record = calls.slice(emptyCommands).find(call => call[0] === 'record')?.[1];
  check(record?.captureVad === 'shadowing' && record.autoFinish === true, 'automatic shadow recording request');
  nativeEvent('started', {id: emptyId, seconds: 0});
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
  check(!document.body.dataset.problem, document.body.dataset.problem);
 } catch (error) {
  failures.push(String(error));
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
            f'--user-data-dir={out / "profile"}', '--virtual-time-budget=12000', '--dump-dom', runner.as_uri(),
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
