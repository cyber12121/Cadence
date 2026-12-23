'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const piperJava = fs.readFileSync(path.join(root, 'app/src/main/java/app/cadence/coach/PiperTts.java'), 'utf8');
const mainJava = fs.readFileSync(path.join(root, 'app/src/main/java/app/cadence/coach/MainActivity.java'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app/src/main/assets/app.js'), 'utf8');
const buildPy = fs.readFileSync(path.join(root, 'build_apk.py'), 'utf8');
const buildGradle = fs.readFileSync(path.join(root, 'app/build.gradle'), 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

test('PiperTts.java exposes curated female/male Piper catalog, reflection engine, and safe zip import', () => {
  for (const id of ['en_US-lessac-medium', 'en_US-amy-medium', 'en_GB-jenny_dioco-medium', 'en_GB-alba-medium', 'en_US-ryan-medium']) {
    assert(piperJava.includes(id), `Missing catalog voice: ${id}`);
  }
  assert(piperJava.includes('Class.forName("com.k2fsa.sherpa.onnx.OfflineTts")'), 'Missing reflection detection');
  assert(piperJava.includes('canonicalOut.startsWith(canonicalStage)'), 'Missing zip-slip guard');
  assert(piperJava.includes('tokens.txt') && piperJava.includes('espeak-ng-data') && piperJava.includes('.onnx'), 'Missing voice pack validation');
  assert(piperJava.includes('AudioTrack.MODE_STREAM'), 'Missing AudioTrack playback');
  assert(piperJava.includes('void release()'), 'Missing release()');
});

test('MainActivity.java routes readExercise through PiperTts with Android TTS fallback and lifecycle cleanup', () => {
  assert(mainJava.includes('PiperTts piper;'), 'Missing piper field');
  assert(mainJava.includes('piper=new PiperTts(this,()->send("piperStatus",true));'), 'Missing piper init');
  assert(mainJava.includes('piper.ensureBundledVoiceAsync();'), 'Missing bundled Piper voice auto-extract call');
  assert(mainJava.includes('if(piper!=null&&piper.isReadyToSpeak())'), 'Missing Piper-first speak branch');
  assert(mainJava.includes('Delivery39.contour(Delivery39.mono16(pcm,hz))'), 'Missing shadowing pitch contour from Piper PCM');
  assert(mainJava.includes('if(piper!=null)piper.stop();'), 'Missing piper.stop() in silence()');
  assert(mainJava.includes('if(piper!=null)piper.release();'), 'Missing piper.release() in onDestroy()');
  assert(mainJava.includes('if(req==76)'), 'Missing SAF zip import handler req==76');
  assert(mainJava.includes('public String piperStatus()'), 'Missing Device.piperStatus()');
  for (const cmd of ['case "piperSelect":', 'case "piperImport":', 'case "piperDelete":']) {
    assert(mainJava.includes(cmd), `Missing bridge command ${cmd}`);
  }
});

test('app.js renders Offline neural voice (Piper) card and wires actions/events', () => {
  assert(appJs.includes('function piperCard()'), 'Missing piperCard()');
  assert(appJs.includes('Offline neural voice (Piper)'), 'Missing Piper settings title');
  assert(appJs.includes("case 'piperStatus':"), 'Missing piperStatus native event');
  for (const action of ["case 'piperSelect':", "case 'piperImport':", "case 'piperDelete':", "case 'piperTest':"]) {
    assert(appJs.includes(action), `Missing settings action ${action}`);
  }
});

test('build_apk.py and app/build.gradle auto-package sherpa-onnx AAR and deduplicate libonnxruntime.so', () => {
  assert(buildPy.includes("libs_dir.glob('*.aar')"), 'build_apk.py should discover all *.aar files');
  assert(buildPy.includes('seen_so=set()'), 'build_apk.py should deduplicate native .so entries');
  assert(buildGradle.includes("fileTree(dir: 'libs', include: ['*.aar', '*.jar'])"), 'build.gradle should use fileTree for AARs');
  assert(buildGradle.includes("pickFirsts += ['**/libonnxruntime.so']"), 'build.gradle should configure pickFirsts for libonnxruntime.so');
});

test('Bundled Lessac voice asset exists and review speaker icons wire to Piper TTS', () => {
  const bundledZip = path.join(root, 'app/src/main/assets/piper/en_US-lessac-medium.zip');
  assert(fs.existsSync(bundledZip), 'Missing bundled Piper voice zip asset');
  assert(piperJava.includes('void ensureBundledVoiceAsync()'), 'Missing ensureBundledVoiceAsync()');
  assert(buildPy.includes("'-0','zip'"), 'build_apk.py should store .zip assets uncompressed');
  assert(buildGradle.includes("'zip'"), 'build.gradle should include zip in noCompress');
  assert(appJs.includes('function speakIcon('), 'Missing speakIcon helper');
  assert(appJs.includes("case 'speakClip':"), 'Missing speakClip action');
  const polishCss = fs.readFileSync(path.join(root, 'app/src/main/assets/polish.css'), 'utf8');
  assert(polishCss.includes('.speakMini{') && polishCss.includes('min-width:48px;min-height:48px'), 'speakMini must meet 48x48 touch target');
});

console.log(`\nPhase 8 Piper TTS tests passed (${passed}/${passed}).`);
