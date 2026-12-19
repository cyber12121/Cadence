package app.cadence.coach;

import android.media.*;
import android.media.audiofx.AcousticEchoCanceler;
import android.util.Base64;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import javax.net.ssl.HttpsURLConnection;

/** A single Gemini connection. Only a short-lived, single-use credential goes to the WebView. */
final class LiveSession {
    interface Listener { void event(LiveSession source,String type,Object value); }
    final int id;
    final boolean test;
    private final Listener listener;
    private volatile boolean closed;
    private volatile HttpsURLConnection request;
    private volatile boolean authorised;
    private boolean started;
    private volatile boolean muted;
    private final ArrayDeque<byte[]> output=new ArrayDeque<>();
    private int queued,offset;
    private boolean flush;
    private static final int IN=16000,OUT=24000,PCM=AudioFormat.ENCODING_PCM_16BIT;

    LiveSession(int id,boolean test,Listener listener){
        this.id=id;this.test=test;this.listener=listener;
    }
    private void emit(String type,Object value){
        if(!closed)listener.event(this,type,value);
    }
    void connect(String key){
        new Thread(()->{
            HttpsURLConnection c=null;
            try{
                c=(HttpsURLConnection)new URL("https://generativelanguage.googleapis.com/v1beta/auth_tokens").openConnection();
                request=c;
                if(closed)return;
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(12000);c.setReadTimeout(12000);
                c.setRequestMethod("POST");c.setDoOutput(true);
                c.setRequestProperty("x-goog-api-key",key);
                c.setRequestProperty("Content-Type","application/json");
                byte[] body="{\"uses\":1}".getBytes(StandardCharsets.UTF_8);
                c.setFixedLengthStreamingMode(body.length);
                try(OutputStream out=c.getOutputStream()){out.write(body);}
                int status=c.getResponseCode();
                if(status!=200){
                    emit("error",status==429?"Google quota reached. Check your AI Studio limits or try later.":
                        status==400||status==401||status==403?"Google rejected the key. Check your AI Studio key and Gemini API access.":
                        "Google could not start the session ("+status+"). Try again later.");
                    return;
                }
                ByteArrayOutputStream response=new ByteArrayOutputStream();
                try(InputStream in=c.getInputStream()){
                    byte[] buf=new byte[4096];int n;
                    while((n=in.read(buf))!=-1){
                        if(closed)return;
                        if(response.size()+n>65536)throw new IOException();
                        response.write(buf,0,n);
                    }
                }
                String name=new JSONObject(response.toString("UTF-8")).getString("name");
                if(!name.startsWith("auth_tokens/")||name.length()<=12)throw new IOException();
                authorised=true;
                emit("token",name);
            }catch(Exception e){
                emit("error","Could not connect to Google. Check your internet connection and try again.");
            }finally{
                request=null;
                if(c!=null)c.disconnect();
            }
        },"cadence-live-token").start();
    }
    java.util.function.Consumer<byte[]> capture;
    void startAudio(){
        if(closed||test||!authorised||started)return;
        started=true;
        new Thread(this::audioLoop,"cadence-live-audio").start();
    }
    // A preview uses a test token and a speaker only. It can never enable capture.
        void startPreview(){
            if(closed||!test||!authorised||started)return;
            started=true;
            new Thread(this::audioLoop,"cadence-preview").start();
        }
        void mute(boolean value){muted=value;}
    synchronized void interrupt(){
        output.clear();queued=offset=0;flush=true;
    }
    synchronized void play(String data){
        if(closed||!started)return;
        if(data.length()>2_000_000)throw new IllegalArgumentException();
        byte[] pcm=Base64.decode(data,Base64.NO_WRAP);
        if(pcm.length==0)return;
        if(pcm.length%2!=0||queued+pcm.length>OUT*2*30)throw new IllegalArgumentException();
        output.addLast(pcm);queued+=pcm.length;
    }
    void close(){
        closed=true;
        interrupt();
        HttpsURLConnection c=request;
        if(c!=null)new Thread(c::disconnect,"cadence-live-cancel").start();
    }

    // One worker owns both audio devices. Non-blocking reads and writes let it
    // discard queued speech on barge-in without stalling capture or the UI.
    private long written;
    private synchronized boolean pumpSpeaker(AudioTrack track)throws IOException{
        if(flush){
            track.pause();track.flush();written=0;flush=false;
            track.play();
        }
        while(!output.isEmpty()){
            byte[] head=output.peekFirst();
            int n=track.write(head,offset,head.length-offset,AudioTrack.WRITE_NON_BLOCKING);
            if(n<0)throw new IOException();
            if(n==0)break;
            written+=n/2;offset+=n;queued-=n;
            if(offset==head.length){output.removeFirst();offset=0;}
        }
        return !output.isEmpty()||written>(track.getPlaybackHeadPosition()&0xffffffffL);
    }
    private void audioLoop(){
        AudioRecord mic=null;
        AudioTrack speaker=null;
        AcousticEchoCanceler echo=null;
        try{
            int inMin=test?1:AudioRecord.getMinBufferSize(IN,AudioFormat.CHANNEL_IN_MONO,PCM);
            int outMin=AudioTrack.getMinBufferSize(OUT,AudioFormat.CHANNEL_OUT_MONO,PCM);
            if(inMin<=0||outMin<=0)throw new IOException();
            if(!test){
                mic=new AudioRecord(MediaRecorder.AudioSource.VOICE_COMMUNICATION,IN,
                    AudioFormat.CHANNEL_IN_MONO,PCM,Math.max(inMin*2,IN/2));
                try{
                    if(AcousticEchoCanceler.isAvailable()){
                        echo=AcousticEchoCanceler.create(mic.getAudioSessionId());
                        if(echo!=null)echo.setEnabled(true);
                    }
                }catch(RuntimeException ignored){} // Optional on Android hardware.
            }
            speaker=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setAudioFormat(new AudioFormat.Builder().setEncoding(PCM).setSampleRate(OUT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setTransferMode(AudioTrack.MODE_STREAM).setBufferSizeInBytes(Math.max(outMin,OUT/5)).build();
            if(closed)return;
            speaker.play();
            byte[] block=new byte[IN*2/25]; // 40 ms mono PCM16, little-endian on Android
            int used=0;
            boolean speaking=false,recording=false,ready=false;
            while(!closed){
                boolean wantMic=!test&&!muted;
                if(recording!=wantMic){
                    used=0;
                    if(!wantMic){mic.stop();recording=false;}
                    else{
                        mic.startRecording();
                        if(mic.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IOException();
                        recording=true;
                        if(!ready){ready=true;emit("ready",true);}
                    }
                }
                boolean playing=pumpSpeaker(speaker);
                if(playing!=speaking){speaking=playing;emit("speaking",playing);}
                if(recording&&!muted){
                    int n=mic.read(block,used,block.length-used,AudioRecord.READ_NON_BLOCKING);
                    if(n<0)throw new IOException();
                    used+=n;
                    if(used==block.length){
                        if(!muted){
                            if(capture!=null)capture.accept(block);
                            emit("pcm",Base64.encodeToString(block,Base64.NO_WRAP));
                        }
                        used=0;
                    }
                }
                Thread.sleep(10);
            }
        }catch(Exception e){
            emit("error",test?"Could not play the preview. Check your audio output.":"Live audio stopped. Check microphone access and close other audio apps, then try again.");
        }finally{
            if(mic!=null){try{mic.stop();}catch(Exception ignored){}}
            if(echo!=null)echo.release();
            if(mic!=null)mic.release();
            if(speaker!=null){
                try{speaker.pause();speaker.flush();}catch(Exception ignored){}
                speaker.release();
            }
        }
    }
}
