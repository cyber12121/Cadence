package app.cadence.coach;
import ai.onnxruntime.OrtException;
import android.content.res.AssetManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.SystemClock;
import org.json.JSONObject;
import java.io.*;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/** One continuous mono PCM take. Timing is based on samples, excluding pauses. */
final class Take {
    static final int RATE=16000, BLOCK=800;
    final File file;
    final int limit;
    private volatile String failureMessage="";
    private volatile boolean end,paused,failed,expired;
    private volatile int frames,voice,longGaps,peak;
    private Thread worker;
    private final Object micLock=new Object();
    private volatile AudioRecord mic;
    private final AssetManager vadAssets;
    private final CaptureQuality quality;
    private final boolean autoFinish;
    private volatile int resumeCount;
    private volatile String vadMode="loading", rejection="";
    private volatile boolean speechDetected,autoFinished;
    Take(File f,int seconds){ this(f,seconds,null,false,false); }
    Take(File f,int seconds,AssetManager assets,boolean shadowing,boolean autoFinish){
        file=f; limit=Math.max(10,Math.min(seconds,1800))*20;
        vadAssets=assets;
        quality=assets==null?null:new CaptureQuality(shadowing);
        this.autoFinish=autoFinish;
    }
    static byte[] header(int size){
        ByteBuffer b=ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);
        b.putInt(0x46464952).putInt(36+size).putInt(0x45564157).putInt(0x20746d66);
        b.putInt(16).putShort((short)1).putShort((short)1).putInt(RATE).putInt(RATE*2);
        b.putShort((short)2).putShort((short)16).putInt(0x61746164).putInt(size);
        return b.array();
    }
    java.util.function.Consumer<byte[]> captions;
    void start() throws Exception {
        int min=AudioRecord.getMinBufferSize(RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
        if(min<=0||file.getParentFile().getUsableSpace()<(long)limit*BLOCK*2+5_000_000)
            throw new IOException("Check free space or microphone availability.");
        AudioRecord created=null;
        int buffer=Math.max(min*2,quality==null?16000:RATE*4);
        int[] sources={MediaRecorder.AudioSource.VOICE_RECOGNITION,MediaRecorder.AudioSource.MIC};
        Exception lastError=null;
        for(int source:sources){
            AudioRecord candidate=null;
            try{
                candidate=new AudioRecord(source,RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,buffer);
                if(candidate.getState()!=AudioRecord.STATE_INITIALIZED){continue;}
                candidate.startRecording();
                if(candidate.getRecordingState()==AudioRecord.RECORDSTATE_RECORDING){created=candidate;break;}
            }catch(Exception e){lastError=e;}
            finally{
                if(candidate!=null&&candidate!=created)try{candidate.release();}catch(RuntimeException ignored){}
            }
        }
        if(created==null)throw lastError!=null?lastError:new IOException("Microphone busy.");
        synchronized(micLock){mic=created;}
        worker=new Thread(this::capture,"cadence-capture");
        worker.setDaemon(true);
        worker.start();
    }
    private void capture(){
        SileroVad detector=null;
        try(RandomAccessFile out=new RandomAccessFile(file,"rw")){
            out.setLength(0);out.write(header(0));
            short[] samples=new short[BLOCK];byte[] pcm=new byte[BLOCK*2];
            byte[] writeBuf=new byte[BLOCK*2*10];int writePos=0;
            int silence=0,hang=0,activeBlocks=0,resume=0;
            boolean speaking=false;
            double noise=110;
            if(quality!=null&&!end){
                try{
                    detector=new SileroVad(vadAssets);
                    vadMode=autoFinish?"auto":"manual";
                }catch(IOException|OrtException|RuntimeException|LinkageError unavailable){vadMode="manual";}
            }
            int filled=0,emptyBlocks=0,readGeneration=resumeCount;
            long lastRead=SystemClock.elapsedRealtime();
            while(!end && frames<limit){
                if(paused){SystemClock.sleep(35);continue;}
                if(readGeneration!=resumeCount){
                    readGeneration=resumeCount;filled=emptyBlocks=0;lastRead=SystemClock.elapsedRealtime();
                }
                AudioRecord active;
                synchronized(micLock){active=mic;}
                if(active==null||paused||end)continue;
                int size;
                try{size=active.read(samples,filled,BLOCK-filled,AudioRecord.READ_NON_BLOCKING);}
                catch(Exception e){if(paused||end)continue;throw e;}
                if(paused||end)continue;
                if(size<0){failureMessage="Microphone disconnected. Reconnect it and retry.";throw new IOException();}
                if(size==0){
                    if(SystemClock.elapsedRealtime()-lastRead>3000){
                        failureMessage="No microphone data. Close other recording apps and retry.";throw new IOException();
                    }
                    SystemClock.sleep(10);continue;
                }
                lastRead=SystemClock.elapsedRealtime();
                filled+=size;
                if(filled<BLOCK)continue;
                size=BLOCK;filled=0;
                double energy=0;
                int clipped=0;
                for(int i=0;i<size;i++){
                    short v=samples[i];energy+=(double)v*v;
                    if(quality!=null&&(v>=32760||v<=-32760))clipped++;
                    pcm[i*2]=(byte)v;pcm[i*2+1]=(byte)(v>>8);
                }
                if(energy==0){
                    if(++emptyBlocks>=60&&emptyBlocks==frames+1){
                        failureMessage="Microphone is silent. Check Android microphone privacy and close other audio apps.";
                        throw new IOException();
                    }
                }else emptyBlocks=0;
                System.arraycopy(pcm,0,writeBuf,writePos,pcm.length);writePos+=pcm.length;
                if(writePos>=writeBuf.length){out.write(writeBuf,0,writePos);writePos=0;}
                frames++;
                if(captions!=null)captions.accept(pcm);
                double rms=Math.sqrt(energy/BLOCK);
                noise=Math.max(45,Math.min(850,noise*.965+Math.min(rms,noise*1.07)*.035));
                peak=(int)Math.min(100,Math.sqrt(rms/5500)*100);
                if(rms>Math.max(180,noise*2.3)){hang=3;activeBlocks++;}
                if(hang>0){
                    if(speaking&&silence>=40)longGaps++;
                    silence=0;speaking=true;voice++;hang--;
                } else silence++;
                if(quality!=null){
                    quality.observe(rms,size,clipped);
                    if(detector!=null){
                        try{
                            if(resume!=resumeCount){
                                resume=resumeCount;
                                detector.reset();
                                quality.clearTail();
                            }
                            detector.accept(samples,quality);
                            speechDetected=quality.speechDetected();
                            if(autoFinish&&!end&&!paused&&quality.endpoint()){autoFinished=true;break;}
                        }catch(OrtException|RuntimeException|LinkageError unavailable){
                            detector.close();detector=null;vadMode="manual";
                        }
                    }
                }
            }
            if(writePos>0){out.write(writeBuf,0,writePos);writePos=0;}
            out.seek(0);out.write(header(frames*BLOCK*2));
            if(quality!=null){
                if(detector!=null){
                    try{
                        detector.flush(quality);
                        speechDetected=quality.speechDetected();
                    }catch(OrtException|RuntimeException|LinkageError unavailable){
                        detector.close();detector=null;vadMode="manual";
                    }
                }
                rejection=quality.rejection(detector!=null,activeBlocks);
            }
        }catch(Exception e){failed=true;}
        finally{
            synchronized(micLock){
                expired=true;
                if(mic!=null){
                    try{mic.stop();}catch(Exception ignored){}
                    try{mic.release();}catch(Exception ignored){}
                    mic=null;
                }
            }
            if(detector!=null)detector.close();
        }
    }
    synchronized void pause(){
        if(!paused&&!end&&!expired){
            paused=true;peak=0;
            synchronized(micLock){
                if(mic!=null&&!expired)try{mic.stop();}catch(Exception ignored){}
            }
        }
    }
    synchronized void resume(){
        if(paused&&!end&&!expired){
            synchronized(micLock){
                if(mic==null||expired){failed=true;end=true;return;}
                try{
                    mic.startRecording();
                    if(mic.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IOException();
                    resumeCount++;paused=false;
                }catch(Exception e){failureMessage="Microphone could not resume. Close other audio apps and retry.";failed=true;end=true;}
            }
        }
    }
    synchronized void finish(){
        end=true;
        synchronized(micLock){
            if(mic!=null&&!expired)try{mic.stop();}catch(Exception ignored){}
        }
        boolean interrupted=false;
        while(worker!=null&&worker.isAlive()){
            try{worker.join();}catch(InterruptedException e){interrupted=true;}
        }
        if(interrupted)Thread.currentThread().interrupt();
    }
    JSONObject stats(){
        JSONObject v=new JSONObject();
        try{
            if(!failureMessage.isEmpty())v.put("retryMessage",failureMessage);
            v.put("seconds",frames/20.0).put("voice",voice/20.0).put("pauses",longGaps).put("amp",peak)
                .put("paused",paused).put("done",expired).put("failed",failed).put("id",file.getName().replace(".wav",""));
            if(quality!=null){
                v.put("vad",vadMode).put("speechDetected",speechDetected).put("autoFinished",autoFinished);
                if(!rejection.isEmpty()){
                    String message;
                    switch(rejection){
                        case "clipped": message="The microphone overloaded. Hold it a little farther away and try again.";break;
                        case "quiet": message="The recording was too quiet. Move closer to the microphone and try again.";break;
                        default: message="No clear speech was detected. Wait for recording to start, then speak and try again.";
                    }
                    v.put("quality",rejection).put("retryMessage",message);
                }
            }
        }catch(Exception ignored){}
        return v;
    }
}
