"""Build compact acoustic templates and separate held-out synthetic checks."""
from pathlib import Path
import json,subprocess,wave,tempfile
import win32com.client as com
import scipy.signal as signal
import numpy as np
root=Path(__file__).resolve().parent
data=root/'build/phones'
data.mkdir(parents=True,exist_ok=True)
assets=root/'app/src/main/assets'
pairs=json.loads((assets/'phonemes21.js').read_text(encoding='utf8').split('=',1)[1].rstrip(';\n'))
for speaker,name in enumerate(['TTS_MS_EN-GB_HAZEL_11.0','TTS_MS_EN-US_DAVID_11.0','TTS_MS_EN-US_ZIRA_11.0']):
    token=com.Dispatch('SAPI.SpObjectToken')
    token.SetId('HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech\\Voices\\Tokens\\'+name)
    voice=com.Dispatch('SAPI.SpVoice');voice.Voice=token
    for rate in [-1,1,0]:
        voice.Rate=rate
        for i,row in enumerate(pairs):
            for side,word in enumerate(row[:2]):
                path=data/f'{i}-{side}-{speaker}-{rate}.pcm'
                if path.exists():continue
                wav=data/'temp.wav'
                stream=com.Dispatch('SAPI.SpFileStream')
                stream.Open(str(wav),3,False)
                voice.AudioOutputStream=stream
                voice.Speak(word,16)
                stream.Close()
                with wave.open(str(wav)) as f:
                    assert f.getsampwidth()==2 and f.getnchannels()==1
                    samples=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)
                    converted=signal.resample_poly(samples,16000,f.getframerate())
                    path.write_bytes(np.clip(converted,-32768,32767).astype('<i2').tobytes())
    print(name,flush=True)
print(len(list(data.glob('*.pcm'))),'samples ready')
