"""Verify each bundled recording matches its source row, decodes and has usable sound."""
from pathlib import Path
from array import array
import json,hashlib,subprocess,math,concurrent.futures
root=Path(__file__).resolve().parents[1]
assets=root/'app/src/main/assets'
index=json.loads((root/'tests/listening_checksums.json').read_text())
script="const fs=require('fs'),vm=require('vm');const load=(file,expr)=>vm.runInNewContext(fs.readFileSync(file,'utf8').split(expr==='papers41'?'const speaking41':'// END AUDIO')[0]+'\\n;'+expr);process.stdout.write(JSON.stringify([load('exams.js','papers41'),load('papers.js','dialogue60'),load('papers7.js','listening70'),load('papers8.js','listening80')]))"
sets=json.loads(subprocess.check_output(['node','-e',script],cwd=assets))
clips={f'{form}-{level}-{i}.mp3':q[0] for form,bank in enumerate(sets) for level,rows in enumerate(bank) for i,q in enumerate(rows)}
assert len(clips)==96 and clips.keys()==index.keys()
assert len({checks[1] for checks in index.values()})==96
def test(name):
    path=assets/'listening'/name
    assert [hashlib.sha256(data).hexdigest() for data in (clips[name].encode(),path.read_bytes())]==index[name],name
    pcm=array('h',subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ar','8000','-ac','1','pipe:1']))
    duration=len(pcm)/8000
    rms=math.sqrt(sum(x*x for x in pcm)/len(pcm))
    assert 1<duration<50 and 100<rms<12000,(name,duration,rms)
    return duration
with concurrent.futures.ThreadPoolExecutor(4) as pool:
    lengths=list(pool.map(test,clips))
print('PASS: 96 unique offline recordings, source hashes, audio decoding and levels.',round(sum(lengths)),'seconds')
