package app.cadence.coach;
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
    private volatile boolean end,paused,failed,expired;
    private volatile int frames,voice,longGaps,peak;
    private Thread worker;
    private final Object micLock=new Object();
    private volatile AudioRecord mic;
    Take(File f,int seconds){ file=f; limit=Math.max(10,Math.min(seconds,1800))*20; }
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
        try{
            created=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(min*2,16000));
            created.startRecording();
            if(created.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING) throw new IOException("Microphone busy.");
            synchronized(micLock){mic=created;}
        }catch(Exception e){ if(created!=null)created.release();throw e; }
        worker=new Thread(this::capture,"cadence-capture");
        worker.start();
    }
    private void capture(){
        try(RandomAccessFile out=new RandomAccessFile(file,"rw")){
            out.setLength(0);out.write(header(0));
            short[] samples=new short[BLOCK];byte[] pcm=new byte[BLOCK*2];
            int silence=0,hang=0; boolean speaking=false;
            double noise=110;
            while(!end && frames<limit){
                if(paused){SystemClock.sleep(35);continue;}
                AudioRecord active;
                synchronized(micLock){active=mic;}
                if(active==null||paused||end)continue;
                int size;
                try{size=active.read(samples,0,BLOCK,AudioRecord.READ_BLOCKING);}
                catch(Exception e){if(paused||end)continue;throw e;}
                if(paused||end)continue;
                if(size<0)throw new IOException();
                if(size!=BLOCK)continue;
                double energy=0;
                for(int i=0;i<size;i++){
                    short v=samples[i];energy+=(double)v*v;
                    pcm[i*2]=(byte)v;pcm[i*2+1]=(byte)(v>>8);
                }
                out.write(pcm);frames++;
                if(captions!=null)captions.accept(pcm);
                double rms=Math.sqrt(energy/BLOCK);
                noise=Math.max(45,Math.min(850,noise*.965+Math.min(rms,noise*1.07)*.035));
                peak=(int)Math.min(100,Math.sqrt(rms/5500)*100);
                if(rms>Math.max(180,noise*2.3))hang=3;
                if(hang>0){
                    if(speaking&&silence>=40)longGaps++;
                    silence=0;speaking=true;voice++;hang--;
                } else silence++;
            }
            out.seek(0);out.write(header(frames*BLOCK*2));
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
                try{mic.startRecording();paused=false;}catch(Exception e){failed=true;end=true;}
            }
        }
    }
    synchronized void finish(){
        end=true;
        synchronized(micLock){
            if(mic!=null&&!expired)try{mic.stop();}catch(Exception ignored){}
        }
        if(worker!=null)try{worker.join(1200);}catch(InterruptedException e){Thread.currentThread().interrupt();}
    }
    JSONObject stats(){
        JSONObject v=new JSONObject();
        try{ v.put("seconds",frames/20.0).put("voice",voice/20.0).put("pauses",longGaps).put("amp",peak)
            .put("paused",paused).put("done",expired).put("failed",failed).put("id",file.getName().replace(".wav","")); }catch(Exception ignored){}
        return v;
    }
}
