package app.cadence.coach;

import android.media.*;
import android.media.audiofx.AcousticEchoCanceler;
import android.util.Base64;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

/** A single Gemini connection. Only a short-lived, single-use credential goes to the WebView. */
final class LiveSession {
    interface Listener { void event(LiveSession source,String type,Object value); }
    final int id;
    final boolean test;
    private final Listener listener;
    private volatile boolean closed;
    private volatile HttpsURLConnection request,tokenRequest;
    private volatile boolean authorised;
    private boolean started;
    private static final int IN=16000,OUT=24000,PCM=AudioFormat.ENCODING_PCM_16BIT;
    private static final int QUEUE_LIMIT=90*OUT*2; // 90 seconds of mono PCM16
    private boolean muted,flush;
    private int micGeneration;
    private boolean refreshing;
    private AudioTrack speaker;
    private volatile AudioRecord activeMic;
    private byte[] output=new byte[0];
    private int queued,offset;
    private static void startDaemon(Runnable task,String name){
        Thread t=new Thread(task,name);
        t.setDaemon(true);
        t.start();
    }

    LiveSession(int id,boolean test,Listener listener){
        this.id=id;this.test=test;this.listener=listener;
    }
    private void emit(String type,Object value){
        if(!closed)listener.event(this,type,value);
    }
    void connect(String key){
        requestToken(key,"token");
    }
    synchronized void refreshToken(String key){
        if(closed||test||!authorised||refreshing)return;
        refreshing=true;
        requestToken(key,"reconnectToken");
    }
    private void requestToken(String key,String eventType){
        final boolean refresh="reconnectToken".equals(eventType);
        startDaemon(()->{
            if(closed||(refresh&&(test||!authorised)))return;
            HttpsURLConnection c=null;
            try{
                c=(HttpsURLConnection)new URL("https://generativelanguage.googleapis.com/v1beta/auth_tokens").openConnection();
                synchronized(this){
                    if(closed)return;
                    if(refresh)tokenRequest=c;else request=c;
                }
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
                if(!refresh)authorised=true;
                emit(eventType,name);
            }catch(Exception e){
                emit("error","Could not connect to Google. Check your internet connection and try again.");
            }finally{
                synchronized(this){
                    if(refresh){refreshing=false;if(tokenRequest==c)tokenRequest=null;}
                    else{if(request==c)request=null;}
                }
                if(c!=null)c.disconnect();
            }
        },refresh?"cadence-live-retoken":"cadence-live-token");
    }
    java.util.function.Consumer<byte[]> capture;
    synchronized void startAudio(){
        if(closed||test||!authorised||started)return;
        started=true;
        startDaemon(this::playbackLoop,"cadence-live-speaker");
        startDaemon(this::captureLoop,"cadence-live-mic");
    }
    // A preview uses a test token and a speaker only. It can never enable capture.
    synchronized void startPreview(){
        if(closed||!test||!authorised||started)return;
        started=true;
        startDaemon(this::playbackLoop,"cadence-preview");
    }
    synchronized void mute(boolean value){
        if(muted!=value){muted=value;micGeneration++;notifyAll();}
    }
    synchronized void interrupt(){
        queued=offset=0;
        flush=true;
        // Pause releases an in-flight blocking write. Only the worker resumes playback.
        if(speaker!=null){
            try{speaker.pause();speaker.flush();}catch(IllegalStateException ignored){}
        }
        notifyAll();
    }
    synchronized void play(String data){
        if(closed||!started)return;
        // Gemini sends unwrapped Base64. Bound even a single oversized packet
        // before decoding, dropping groups of 8 characters (3 PCM16 samples).
        int extra=data.length()-QUEUE_LIMIT/3*4;
        if(extra>0)data=data.substring((extra+7)/8*8);
        byte[] pcm=Base64.decode(data,Base64.NO_WRAP);
        if(pcm.length==0)return;
        if(pcm.length%2!=0)throw new IllegalArgumentException();
        // The bridge runs on the UI thread. Grow on demand and, only at the cap,
        // discard the oldest complete samples rather than blocking a mute or end.
        if(queued+pcm.length>output.length&&output.length<QUEUE_LIMIT){
            int size=Math.max(queued+pcm.length,Math.max(OUT*4,output.length*2));
            byte[] next=new byte[Math.min(size,QUEUE_LIMIT)];
            copyHead(next,queued);
            output=next;offset=0;
        }
        int overflow=queued+pcm.length-output.length;
        if(overflow>0){
            offset=(offset+overflow)%output.length;
            queued-=overflow;
        }
        int tail=(offset+queued)%output.length;
        int first=Math.min(pcm.length,output.length-tail);
        System.arraycopy(pcm,0,output,tail,first);
        System.arraycopy(pcm,first,output,0,pcm.length-first);
        queued+=pcm.length;
        notifyAll();
    }
    private void copyHead(byte[] dest,int count){
        int first=Math.min(count,output.length-offset);
        System.arraycopy(output,offset,dest,0,first);
        System.arraycopy(output,0,dest,first,count-first);
    }
    synchronized void close(){
        if(closed)return;
        closed=true;
        interrupt();
        AudioRecord m=activeMic;
        if(m!=null){try{m.stop();}catch(Exception ignored){}}
        HttpsURLConnection c=request,r=tokenRequest;
        if(c!=null)startDaemon(()->{try{c.disconnect();}catch(Exception ignored){}},"cadence-live-cancel");
        if(r!=null&&r!=c)startDaemon(()->{try{r.disconnect();}catch(Exception ignored){}},"cadence-live-cancel");
    }
    private void audioError(){
        emit("error",test?"Could not play the preview. Check your audio output.":"Live audio stopped. Check microphone access and close other audio apps, then try again.");
        close();
    }
    private void playbackLoop(){
        AudioTrack track=null;
        try{
            int outMin=AudioTrack.getMinBufferSize(OUT,AudioFormat.CHANNEL_OUT_MONO,PCM);
            if(outMin<=0)throw new IOException();
            track=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setAudioFormat(new AudioFormat.Builder().setEncoding(PCM).setSampleRate(OUT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setTransferMode(AudioTrack.MODE_STREAM).setBufferSizeInBytes(Math.max(outMin,OUT/5)).build();
            synchronized(this){
                if(closed)return;
                speaker=track;
                track.play();
            }
            byte[] block=new byte[OUT*2/50]; // At most 20 ms per blocking write.
            long written=0;
            boolean speaking=false;
            int used=0,length=0;
            while(!closed){
                synchronized(this){
                    if(closed)return;
                    if(flush){
                        // Also discard a partial write that raced the interrupt.
                        track.pause();track.flush();track.play();
                        flush=false;written=0;used=length=0;
                    }
                    if(length==used&&queued==0){
                        long left=written-(track.getPlaybackHeadPosition()&0xffffffffL);
                        if(left>0){
                            // Wake on new speech, barge-in or expected hardware drain.
                            wait(Math.max(20,(left*1000+OUT-1)/OUT));
                        }else{
                            if(speaking){speaking=false;emit("speaking",false);}
                            wait();
                        }
                        continue;
                    }
                    if(length==used){
                        length=Math.min(queued,block.length);used=0;
                        copyHead(block,length);
                        queued-=length;offset=(offset+length)%output.length;
                    }
                    if(!speaking){speaking=true;emit("speaking",true);}
                }
                int n=track.write(block,used,length-used,AudioTrack.WRITE_BLOCKING);
                synchronized(this){
                    if(flush||closed)continue;
                    if(n<=0||n%2!=0)throw new IOException();
                    used+=n;written+=n/2;
                }
            }
        }catch(Exception e){audioError();}
        finally{
            synchronized(this){speaker=null;}
            if(track!=null){
                try{track.pause();track.flush();}catch(Exception ignored){}
                track.release();
            }
        }
    }
    private static long energySum(byte[] pcm){
        long energy=0;
        for(int i=0;i<pcm.length;i+=2){
            int sample=(pcm[i]&255)|(pcm[i+1]<<8);
            energy+=(long)sample*sample;
        }
        return energy;
    }
    private void captureLoop(){
        AudioRecord mic=null;
        AcousticEchoCanceler echo=null;
        try{
            int inMin=AudioRecord.getMinBufferSize(IN,AudioFormat.CHANNEL_IN_MONO,PCM);
            if(inMin<=0)throw new IOException();
            mic=new AudioRecord(MediaRecorder.AudioSource.VOICE_COMMUNICATION,IN,
                AudioFormat.CHANNEL_IN_MONO,PCM,Math.max(inMin*2,IN/2));
            activeMic=mic;
            try{
                if(AcousticEchoCanceler.isAvailable()){
                    echo=AcousticEchoCanceler.create(mic.getAudioSessionId());
                    if(echo!=null)echo.setEnabled(true);
                }
            }catch(RuntimeException ignored){} // Optional on Android hardware.
            byte[] block=new byte[IN*2/25]; // 40 ms mono PCM16, little-endian on Android
            boolean ready=false;
            // Manual turn mode connects the speaker first. Capture starts only on Speak.
            synchronized(this){if(muted&&!closed)ready=true;}
            if(ready)emit("ready",true);
            while(!closed){
                int generation;
                synchronized(this){
                    while(muted&&!closed)wait();
                    if(closed)return;
                    generation=micGeneration;
                }
                mic.startRecording();
                if(mic.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IOException();
                if(!ready){ready=true;emit("ready",true);}
                int used=0,frames=0;
                long windowEnergy=0;
                int windowSamples=0;
                while(!closed){
                    int n=mic.read(block,used,block.length-used,AudioRecord.READ_BLOCKING);
                    synchronized(this){
                        if(closed||generation!=micGeneration)break;
                    }
                    if(n<=0)throw new IOException();
                    used+=n;
                    if(used==block.length){
                        if(capture!=null)capture.accept(block);
                        emit("pcm",Base64.encodeToString(block,Base64.NO_WRAP));
                        // Accumulate both 40 ms blocks to match coach6.js trackWindow() 80 ms windows.
                        windowEnergy+=energySum(block);
                        windowSamples+=block.length/2;
                        if(++frames%2==0){
                            emit("level",Math.sqrt(windowEnergy/(double)windowSamples));
                            windowEnergy=0;
                            windowSamples=0;
                        }
                        used=0;
                    }
                }
                mic.stop();
            }
        }catch(Exception e){audioError();}
        finally{
            activeMic=null;
            if(mic!=null){try{mic.stop();}catch(Exception ignored){}}
            if(echo!=null){try{echo.release();}catch(RuntimeException ignored){}}
            if(mic!=null)mic.release();
        }
    }
}
