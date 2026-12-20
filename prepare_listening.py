"""Regenerate bundled listening tracks on Windows with installed SAPI voices and ffmpeg."""
from pathlib import Path
import json, subprocess, tempfile, wave, hashlib
import win32com.client as com
root=Path(__file__).resolve().parent
assets=root/'app/src/main/assets'
out=assets/'listening'
out.mkdir(exist_ok=True)
script="const fs=require('fs'),vm=require('vm');const load=(file,expr)=>vm.runInNewContext(fs.readFileSync(file,'utf8').split(expr==='papers41'?'const speaking41':'// END AUDIO')[0]+'\\n;'+expr);process.stdout.write(JSON.stringify([load('exams.js','papers41'),load('papers.js','dialogue60'),load('papers7.js','listening70'),load('papers8.js','listening80')]))"
sets=json.loads(subprocess.check_output(['node','-e',script],cwd=assets))
voices=[]
for name in ['TTS_MS_EN-GB_HAZEL_11.0','TTS_MS_EN-US_DAVID_11.0','TTS_MS_EN-US_ZIRA_11.0']:
    t=com.Dispatch('SAPI.SpObjectToken')
    t.SetId('HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech\\Voices\\Tokens\\'+name)
    v=com.Dispatch('SAPI.SpVoice')
    v.Voice=t
    voices.append(v)
manifest={}
index=root/'tests/listening_checksums.json'
previous=json.loads(index.read_text()) if index.exists() else {}
with tempfile.TemporaryDirectory(dir=root/'build') as tmp:
    tmp=Path(tmp)
    for form,levels in enumerate(sets):
        for level,rows in enumerate(levels):
            for idx,row in enumerate(rows):
                name=f'{form}-{level}-{idx}.mp3'
                if name in previous and (out/name).is_file():
                    hashes=[hashlib.sha256(row[0].encode()).hexdigest(),hashlib.sha256((out/name).read_bytes()).hexdigest()]
                    if previous[name]==hashes:
                        manifest[name]=hashes
                        continue
                data=bytearray()
                for part,text in enumerate(row[0].split(' | ')):
                    voice=voices[(level+idx+part)%3]
                    voice.Rate=[-2,-1,-1,0,0,1][level]
                    stream=com.Dispatch('SAPI.SpFileStream')
                    path=tmp/f'{form}-{level}-{idx}-{part}.wav'
                    stream.Open(str(path),3,False)
                    voice.AudioOutputStream=stream
                    voice.Speak(text.replace('’',"'"),16)
                    stream.Close()
                    with wave.open(str(path)) as f:
                        assert f.getnchannels()==1 and f.getsampwidth()==2
                        hz=f.getframerate()
                        data.extend(f.readframes(f.getnframes()))
                        data.extend(bytes(int(hz*.16)*2))
                assert len(data)>hz
                subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(hz),'-ac','1','-i','pipe:0','-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','24000','-ac','1','-b:a','32k',str(out/name)],input=data,check=True)
                manifest[name]=[hashlib.sha256(row[0].encode()).hexdigest(),hashlib.sha256((out/name).read_bytes()).hexdigest()]
            print('Ready',form,level,flush=True)
(root/'tests/listening_checksums.json').write_text(json.dumps(manifest,indent=2))
