"""Host test of LiveSession with synthetic Android devices and an in-process Google endpoint."""
import os, subprocess, tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]
jdk=Path(os.environ['JAVA_HOME'])/'bin'
ext='.exe' if os.name=='nt' else ''
sources={
'android/media/AudioFormat.java':'''
package android.media;
public class AudioFormat {
 public static final int CHANNEL_IN_MONO=16, CHANNEL_OUT_MONO=4, ENCODING_PCM_16BIT=2;
 public static class Builder {
  public Builder setEncoding(int x){assert x==2;return this;}
  public Builder setSampleRate(int x){assert x==24000;return this;}
  public Builder setChannelMask(int x){assert x==4;return this;}
  public AudioFormat build(){return new AudioFormat();}
 }
}''',
'android/media/AudioAttributes.java':'''
package android.media;
public class AudioAttributes {
 public static final int USAGE_MEDIA=1,CONTENT_TYPE_SPEECH=1;
 public static class Builder {
  public Builder setUsage(int x){return this;}
  public Builder setContentType(int x){return this;}
  public AudioAttributes build(){return new AudioAttributes();}
 }
}''',
'android/media/MediaRecorder.java':'''
package android.media;
public class MediaRecorder {public static class AudioSource{public static int VOICE_COMMUNICATION=7;}}''',
'android/media/audiofx/AcousticEchoCanceler.java':'''
package android.media.audiofx;
public class AcousticEchoCanceler {
 public static boolean isAvailable(){return false;}
 public static AcousticEchoCanceler create(int id){return null;}
 public void setEnabled(boolean e){} public void release(){}
}''',
'android/media/AudioRecord.java':'''
package android.media;
public class AudioRecord {
 public static final int READ_NON_BLOCKING=1, RECORDSTATE_RECORDING=3;
 public static volatile boolean active,released;
 public static volatile int starts;
 public AudioRecord(int input,int rate,int channel,int encoding,int size){
  assert rate==16000&&channel==16&&encoding==2;
 }
 public static int getMinBufferSize(int a,int b,int c){return 1280;}
 public int getAudioSessionId(){return 1;}
 public void startRecording(){starts++;active=true;}
 public void stop(){active=false;}
 public void release(){released=true;}
 public int getRecordingState(){return active?3:1;}
 public int read(byte[] b,int off,int len,int mode){
  assert active&&mode==READ_NON_BLOCKING;
  int n=Math.min(320,len);
  for(int i=0;i<n;i++)b[i+off]=(byte)(i+off);
  return n;
 }
}''',
'android/media/AudioTrack.java':'''
package android.media;
public class AudioTrack {
 public static final int WRITE_NON_BLOCKING=1, MODE_STREAM=1;
 public static volatile boolean released;
 public static volatile int accepted,flushes;
 public static int getMinBufferSize(int a,int b,int c){return 4800;}
 public void play(){} public void pause(){} public void flush(){accepted=0;flushes++;}
 public void release(){released=true;}
 public int getPlaybackHeadPosition(){return 0;}
 public int write(byte[] b,int off,int len,int mode){
  assert mode==WRITE_NON_BLOCKING;
  int n=Math.min(1920-accepted,len);
  accepted+=n;return n;
 }
 public static class Builder {
  public Builder setAudioAttributes(AudioAttributes x){return this;}
  public Builder setAudioFormat(AudioFormat x){return this;}
  public Builder setTransferMode(int x){return this;}
  public Builder setBufferSizeInBytes(int x){return this;}
  public AudioTrack build(){return new AudioTrack();}
 }
}''',
'android/util/Base64.java':'''
package android.util;
public class Base64 {
 public static final int NO_WRAP=2;
 public static byte[] decode(String s,int flags){return java.util.Base64.getDecoder().decode(s);}
 public static String encodeToString(byte[] b,int flags){return java.util.Base64.getEncoder().encodeToString(b);}
}''',
'org/json/JSONObject.java':r'''
package org.json;
public class JSONObject {
 public JSONObject(String text){assert text.equals("{\"name\":\"auth_tokens/demo\"}");}
 public String getString(String key){assert key.equals("name");return "auth_tokens/demo";}
}''',
'Probe.java':r'''
package app.cadence.coach;
import android.media.*;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.function.BooleanSupplier;
import javax.net.ssl.HttpsURLConnection;
import java.security.cert.Certificate;
public class Probe {
 static volatile int frames,credentials,status=200;
 static volatile String error;
 static class Endpoint extends HttpsURLConnection {
  final ByteArrayOutputStream body=new ByteArrayOutputStream();
  Endpoint(URL u){super(u);}
  public void connect(){} public void disconnect(){} public boolean usingProxy(){return false;}
  public String getCipherSuite(){return null;}
  public Certificate[] getLocalCertificates(){return null;}
  public Certificate[] getServerCertificates(){return null;}
  public OutputStream getOutputStream(){return body;}
  public int getResponseCode(){
   assert getURL().toString().equals("https://generativelanguage.googleapis.com/v1beta/auth_tokens");
   assert !getInstanceFollowRedirects()&&getRequestMethod().equals("POST");
   assert getRequestProperty("x-goog-api-key").equals("fake");
   assert body.toString().equals("{\"uses\":1}");
   return status;
  }
  public InputStream getInputStream(){
   return new ByteArrayInputStream("{\"name\":\"auth_tokens/demo\"}".getBytes());
  }
 }
 static void waitFor(BooleanSupplier test)throws Exception{
  long limit=System.nanoTime()+3_000_000_000L;
  while(!test.getAsBoolean()&&System.nanoTime()<limit)Thread.sleep(5);
  assert test.getAsBoolean():"timed out, error="+error;
 }
 public static void main(String[] args)throws Exception{
  URL.setURLStreamHandlerFactory(p->new URLStreamHandler(){
   protected URLConnection openConnection(URL u){return new Endpoint(u);}
  });
  LiveSession.Listener listener=(s,type,data)->{
   if(type.equals("token")){assert data.equals("auth_tokens/demo");credentials++;}
   if(type.equals("error"))error=data.toString();
   if(type.equals("pcm")){
    byte[] frame=Base64.getDecoder().decode((String)data);
    assert frame.length==1280;
    for(int i=0;i<frame.length;i++)assert frame[i]==(byte)i;
    frames++;
   }
  };
  LiveSession check=new LiveSession(1,true,listener);
  check.connect("fake");waitFor(()->credentials==1);
  check.startAudio();Thread.sleep(75);check.close();assert AudioRecord.starts==0;
  LiveSession live=new LiveSession(2,false,listener);
  try{
   live.connect("fake");waitFor(()->credentials==2);
   assert AudioRecord.starts==0;
   live.startAudio();waitFor(()->frames>=2);
   live.mute(true);waitFor(()->!AudioRecord.active);
   int n=frames;
   live.play(Base64.getEncoder().encodeToString(new byte[3840]));
   waitFor(()->AudioTrack.accepted==1920);
   live.interrupt();waitFor(()->AudioTrack.flushes>0);
   Thread.sleep(70);assert frames==n&&AudioTrack.accepted==0;
   live.mute(false);waitFor(()->frames>n);assert AudioRecord.starts==2&&error==null;
  }finally{live.close();}
  waitFor(()->AudioTrack.released&&AudioRecord.released);
  assert !AudioRecord.active;
  LiveSession preview=new LiveSession(4,true,listener);
  try{
   preview.connect("fake");waitFor(()->credentials==3);
   preview.startPreview();
   preview.play(Base64.getEncoder().encodeToString(new byte[3840]));
   waitFor(()->AudioTrack.accepted==1920);
   assert !AudioRecord.active&&AudioRecord.starts==2;
  }finally{preview.close();}
  status=429;
  LiveSession limited=new LiveSession(3,false,listener);
  limited.connect("fake");waitFor(()->error!=null);limited.close();
  assert error.contains("quota")&&!error.contains("fake");
  System.out.println("PASS: mock Google exchange, no-mic check, 16 kHz capture, mute, 24 kHz output, interruption, cleanup and quota errors");
 }
}'''
}
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    for name,text in sources.items():
        f=d/name
        f.parent.mkdir(parents=True,exist_ok=True)
        f.write_text(text,encoding='utf8')
    subprocess.run([jdk/('javac'+ext),'-encoding','UTF-8','-d',d,root/'app/src/main/java/app/cadence/coach/LiveSession.java',*d.rglob('*.java')],check=True)
    subprocess.run([jdk/('java'+ext),'-ea','-cp',d,'app.cadence.coach.Probe'],check=True,timeout=20)
