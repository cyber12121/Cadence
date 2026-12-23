"""Host JVM test of the production capture loop with deterministic synthetic input."""
from pathlib import Path
import tempfile, subprocess, os, shutil, wave
src=Path(__file__).resolve().parent.parent
coach=src/'app/src/main/java/app/cadence/coach'
java_home=os.environ.get('JAVA_HOME')
if java_home:
    jdk=Path(java_home)/'bin'
else:
    javac=shutil.which('javac')
    if not javac:
        raise RuntimeError('JAVA_HOME is not set and javac was not found on PATH.')
    resolved=Path(javac).resolve()
    jdk_bin=resolved.parent.parent/'bin'
    jdk=jdk_bin if (jdk_bin/resolved.name).exists() else resolved.parent
suffix='.exe' if os.name=='nt' else ''
spec={
'android/media/AudioRecord.java':'''
package android.media;
public class AudioRecord {
  public static final int STATE_INITIALIZED=1; public int getState(){return STATE_INITIALIZED;}
  public static final int RECORDSTATE_RECORDING=3,READ_BLOCKING=0,READ_NON_BLOCKING=1;
  public static int frames;
  public AudioRecord(int... args){}
  public static int getMinBufferSize(int a,int b,int c){return 1600;}
  public void startRecording(){} public void stop(){} public void release(){}
  public int getRecordingState(){return RECORDSTATE_RECORDING;}
  public int read(short[] samples,int offset,int len,int mode){
    // Eight seconds of a 400 Hz sine wave, then four seconds of silence.
    boolean talk=(frames++%240)<160;
    for(int n=0;n<len;n++)samples[n]=talk?(short)(5000*Math.sin(n*Math.PI/20)):0;
    return len;
  }
}''',
'android/media/MediaRecorder.java':'package android.media; public class MediaRecorder {public static class AudioSource{public static int VOICE_RECOGNITION=6,MIC=1;}}',
'android/media/AudioFormat.java':'package android.media; public class AudioFormat{public static int CHANNEL_IN_MONO=16, ENCODING_PCM_16BIT=2;}',
'android/os/SystemClock.java':'package android.os; public class SystemClock{public static long elapsedRealtime(){return System.nanoTime()/1000000;}public static void sleep(long ms){}}',
'android/content/res/AssetManager.java':'package android.content.res; public class AssetManager {}',
'ai/onnxruntime/OrtException.java':'package ai.onnxruntime; public class OrtException extends Exception {}',
'SileroVad.java':'''
package app.cadence.coach;
import ai.onnxruntime.OrtException;
import android.content.res.AssetManager;
import java.io.IOException;

// This host fixture exercises the capture loop without the Android ONNX runtime.
final class SileroVad implements AutoCloseable {
  SileroVad(AssetManager assets) throws IOException, OrtException {
    throw new IOException("No Android model assets in host tests");
  }
  void accept(short[] pcm, CaptureQuality quality) throws OrtException {throw new AssertionError();}
  void flush(CaptureQuality quality) throws OrtException {throw new AssertionError();}
  void reset() {throw new AssertionError();}
  public void close() {}
}''',
'org/json/JSONObject.java':'package org.json; public class JSONObject extends java.util.HashMap<String,Object>{public JSONObject put(String k,Object v){super.put(k,v);return this;}}',
'Probe.java':'''
package app.cadence.coach;
import java.io.*;
import org.json.JSONObject;
public class Probe {
  public static void main(String[] args)throws Exception{
    File f=new File(args[0]);MediaProbe.run(f.getParentFile());
    Take t=new Take(f,600);
    int[] blocks={0};t.captions=p->{if(p.length!=1600)throw new AssertionError();blocks[0]++;};t.start();
    long deadline=System.nanoTime()+20_000_000_000L;
    while(!(Boolean)t.stats().get("done")&&System.nanoTime()<deadline)Thread.sleep(10);
    t.finish();
    if(blocks[0]!=12000)throw new AssertionError();
    File clip=new File(f.getParent(),"tape.wav");
    VoiceTape tape=new VoiceTape(clip);
    byte[] pcm=new byte[680000];new java.util.Random(5).nextBytes(pcm);tape.write(pcm);
    if(!tape.finish())throw new AssertionError();
    javax.crypto.SecretKey key=javax.crypto.KeyGenerator.getInstance("AES").generateKey();
    byte[] copy=new byte[pcm.length];
    try(VoiceArchive legacy=new VoiceArchive(clip,key)){legacy.seek(44);legacy.readFully(copy,0,copy.length);}
    if(!java.util.Arrays.equals(pcm,copy))throw new AssertionError();
    VoiceArchive.protect(clip,key);
    try(VoiceArchive vault=new VoiceArchive(clip,key)){
        if(vault.length()!=pcm.length+44)throw new AssertionError();
        java.util.Arrays.fill(copy,(byte)0);vault.seek(44);vault.readFully(copy,0,copy.length);
        if(!java.util.Arrays.equals(pcm,copy))throw new AssertionError();
        vault.readAt(44+103,copy,0,20);
        if(copy[1]!=pcm[104])throw new AssertionError();
    }
    try(RandomAccessFile corrupt=new RandomAccessFile(clip,"rw")){
        corrupt.seek(50);int b=corrupt.read();corrupt.seek(50);corrupt.write(b^1);
    }
    try(VoiceArchive bad=new VoiceArchive(clip,key)){
        bad.readAt(0,copy,0,1);throw new AssertionError("Altered recording accepted");
    }catch(IOException expected){}
    System.out.println("PASS: unmuted Live tape, PCM feed, encrypted seek, legacy playback and audio tamper rejection");
    JSONObject report=t.stats();
    if((Boolean)report.get("failed") || (Double)report.get("seconds")!=600d
       || (Integer)report.get("pauses")!=49 || (Double)report.get("voice")!=405d)
        throw new AssertionError(report.toString());
    System.out.println("PASS: production capture loop with synthetic microphone "+report);
  }
}'''
}
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    for name,data in spec.items():
        f=d/name;f.parent.mkdir(exist_ok=True,parents=True);f.write_text(data,encoding='utf8')
    sources=['Take', 'CaptureQuality', 'VoiceTape', 'VoiceArchive', 'AudioBackup', 'Archive', 'ClipCues', 'PhonemeScore']
    subprocess.run([jdk/('javac'+suffix),'-encoding','UTF-8','-d',d,src/'tests/MediaProbe.java',
                    *(coach/(name+'.java') for name in sources),*d.rglob('*.java')],check=True)
    subprocess.run([jdk/('java'+suffix),'-cp',d,'app.cadence.coach.Probe',d/'sample.wav'],check=True)
    with wave.open(str(d/'sample.wav'),'rb') as sound:
        assert sound.getnchannels()==1 and sound.getsampwidth()==2 and sound.getframerate()==16000
        assert sound.getnframes()==9600000
        print('PASS: WAV header verified, 9,600,000 frames, 10 minutes, mono 16 kHz')
