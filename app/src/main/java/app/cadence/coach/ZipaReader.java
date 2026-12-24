package app.cadence.coach;

import ai.onnxruntime.*;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.util.Log;
import java.io.*;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.util.*;

final class ZipaReader {
    // Keep the session scoped to one isolated word to release model memory after practice.
    static synchronized String read(AssetManager assets,byte[] pcm)throws Exception{
        return readWord(assets,pcm,null).ipa;
    }
    static synchronized ZipaFeatures.Decoded readWord(AssetManager assets,byte[] pcm,List<Object[]> units)throws Exception{
        PhonemeScore.Sample word=PhonemeScore.extract(pcm);
        return runRange(assets,pcm,Math.max(0,(word.start-200)*16),
            Math.min(pcm.length/2,(word.end+200)*16),40,null,unitSink(pcm,units));
    }
    private static ZipaFeatures.TokenSink unitSink(byte[] pcm,List<Object[]> units){
        return units==null?null:(token,startMs,endMs,confidence)->{
            int centerMs=(startMs+endMs)/2;
            int durationMs=Math.max(30,endMs-startMs+20);
            int f0=Delivery39.pitchHz(pcm,startMs,endMs);
            units.add(new Object[]{token,centerMs,
                ZipaFeatures.energyDb(pcm,startMs,endMs),Math.round(confidence*1000)/1000.0,durationMs,f0});
        };
    }
    // Offline whole-take IPA estimate for Shadowing (first 16 s of detected speech).
    static synchronized String readSentence(AssetManager assets,byte[] pcm,List<int[]> clips)throws Exception{
        return readSentence(assets,pcm,clips,null).ipa;
    }
    static synchronized ZipaFeatures.Decoded readSentence(AssetManager assets,byte[] pcm,List<int[]> clips,
                                                          List<Object[]> units)throws Exception{
        int[] range=sentenceRange(pcm);
        ZipaFeatures.TokenSink emitted=unitSink(pcm,units);
        ZipaFeatures.Decoded decoded=runRange(assets,pcm,range[0],range[1],360,clips,emitted);
        return range[1]<range[2]&&!decoded.truncated?new ZipaFeatures.Decoded(decoded.ipa,true):decoded;
    }
    // Return the analysis bounds and the end of the last window with detected activity.
    static int[] sentenceRange(byte[] pcm)throws IOException{
        int n=pcm.length/2;
        if(n<4000)throw new IOException("Recording too short. Speak for at least one second.");
        int hop=160,win=n/hop;
        double[] energy=new double[win];
        for(int i=0;i<win*hop;i++){
            double s=(short)((pcm[2*i]&255)|(pcm[2*i+1]<<8));
            energy[i/hop]+=s*s;
        }
        double[] sorted=energy.clone();Arrays.sort(sorted);
        double peak=Math.sqrt(sorted[Math.max(0,sorted.length-3)]/hop);
        double floor=Math.sqrt(sorted[sorted.length/10]/hop);
        if(peak<85)throw new IOException("Too quiet. Move closer to the microphone.");
        double threshold=Math.pow(Math.max(peak*.035,Math.max(30,floor*2.5)),2)*hop;
        int left=0,right=win-1;
        while(left<right&&energy[left]<threshold)left++;
        while(right>left&&energy[right]<threshold)right--;
        if(right-left<12)throw new IOException("Very little speech detected. Try speaking again.");
        int start=Math.max(0,(left-20)*hop);
        int detectedEnd=(right+1)*hop;
        int end=Math.min(n,Math.min(start+30*16000,detectedEnd+20*hop));
        return new int[]{start,end,detectedEnd};
    }
    // Estimate signal-to-noise ratio (dB) using 10 ms RMS frames (peak vs 10th-percentile floor).
    static int estimateSnrDb(byte[] pcm){
        int n=pcm.length/2,hop=160,win=n/hop;
        if(win<12)return 99;
        double[] energy=new double[win];
        for(int i=0;i<win*hop;i++){
            double s=(short)((pcm[2*i]&255)|(pcm[2*i+1]<<8));
            energy[i/hop]+=s*s;
        }
        Arrays.sort(energy);
        double peak=Math.sqrt(energy[Math.max(0,win-3)]/hop);
        double floor=Math.max(1.0,Math.sqrt(energy[win/10]/hop));
        return (int)Math.round(20.0*Math.log10(Math.max(1.0,peak)/floor));
    }
    // Waveform quality gate ported from Pronunciada quality.py (20 ms non-overlapping frames).
    static final class QualityCheck {
        final double durationS, clippedShare, noiseDb, speechDb, snrDb, speechS, speechShare;
        final List<String> issues;
        final boolean retryRecommended;
        QualityCheck(double durationS, double clippedShare, double noiseDb, double speechDb,
                     double snrDb, double speechS, double speechShare, List<String> issues) {
            this.durationS = durationS; this.clippedShare = clippedShare;
            this.noiseDb = noiseDb; this.speechDb = speechDb; this.snrDb = snrDb;
            this.speechS = speechS; this.speechShare = speechShare;
            this.issues = issues; this.retryRecommended = !issues.isEmpty();
        }
    }
    static QualityCheck checkQuality(byte[] pcm) {
        int n = pcm.length / 2, frame = 320, frames = n / frame;
        double dur = n / 16000.0;
        List<String> issues = new ArrayList<>();
        if (frames == 0) {
            issues.add("mostly_silence");
            return new QualityCheck(dur, 0, -90, -90, 0, 0, 0, issues);
        }
        float peak = 0f;
        int atRail = 0;
        float[] samples = new float[n];
        for (int i = 0; i < n; i++) {
            float v = ((short) ((pcm[2 * i] & 255) | (pcm[2 * i + 1] << 8))) / 32768f;
            samples[i] = v;
            float a = Math.abs(v);
            if (a >= 0.99f) atRail++;
            if (a > peak) peak = a;
        }
        int flatCount = 0;
        if (peak >= 0.1f && n >= 3) {
            float flatThr = peak * 0.999f;
            for (int i = 0; i < n; i++) {
                boolean near = Math.abs(samples[i]) >= flatThr;
                if (near && ((i >= 2 && Math.abs(samples[i - 1]) >= flatThr && Math.abs(samples[i - 2]) >= flatThr)
                        || (i >= 1 && i + 1 < n && Math.abs(samples[i - 1]) >= flatThr && Math.abs(samples[i + 1]) >= flatThr)
                        || (i + 2 < n && Math.abs(samples[i + 1]) >= flatThr && Math.abs(samples[i + 2]) >= flatThr))) {
                    flatCount++;
                }
            }
        }
        double clippedShare = Math.min(1.0, Math.max(atRail, flatCount) / (double) Math.max(1, n));
        double[] db = new double[frames];
        int nonSilentCount = 0;
        for (int f = 0; f < frames; f++) {
            double mean = 0;
            int off = f * frame;
            for (int i = 0; i < frame; i++) mean += samples[off + i];
            mean /= frame;
            double var = 0;
            for (int i = 0; i < frame; i++) { double d = samples[off + i] - mean; var += d * d; }
            double level = 10.0 * Math.log10(var / frame + 1e-12);
            db[f] = level;
            if (level > -90.0) nonSilentCount++;
        }
        double[] sorted = db.clone();
        Arrays.sort(sorted);
        double p95 = sorted[Math.min(frames - 1, (int) (frames * 0.95))];
        double noiseDb = -90.0;
        if (nonSilentCount > 0) {
            double[] active = new double[nonSilentCount];
            int k = 0;
            for (double v : db) if (v > -90.0) active[k++] = v;
            Arrays.sort(active);
            noiseDb = active[Math.min(nonSilentCount - 1, (int) (nonSilentCount * 0.10))];
        }
        double snrDb = p95 - noiseDb;
        double thr = Math.max(p95 - 30.0, noiseDb + 0.35 * snrDb);
        boolean[] isSpeech = new boolean[frames];
        for (int f = 0; f < frames; f++) isSpeech[f] = db[f] >= thr && db[f] > -90.0;
        // Bridge gaps shorter than 100 ms (5 frames) between speech frames.
        int prev = -1;
        for (int f = 0; f < frames; f++) {
            if (isSpeech[f]) {
                if (prev >= 0 && f - prev > 1 && f - prev <= 6) {
                    for (int g = prev + 1; g < f; g++) isSpeech[g] = true;
                }
                prev = f;
            }
        }
        int speechFrames = 0;
        double speechSum = 0;
        for (int f = 0; f < frames; f++) {
            if (isSpeech[f]) { speechFrames++; speechSum += db[f]; }
        }
        double speechDb = speechFrames > 0 ? speechSum / speechFrames : -90.0;
        double speechS = speechFrames * 0.02;
        double speechShare = dur > 0 ? speechS / dur : 0.0;
        if (clippedShare > 0.002) issues.add("clipped");
        if (snrDb < 12.1) issues.add("too_noisy");
        if (speechDb < -69.1) issues.add("too_quiet");
        if (speechS < 0.3 || speechShare < 0.312) issues.add("mostly_silence");
        return new QualityCheck(dur, clippedShare, noiseDb, speechDb, snrDb, speechS, speechShare, issues);
    }
    private static volatile String[] cachedTokens;
    private static OrtSession cachedSession;
    private static AssetFileDescriptor cachedFd;
    private static FileInputStream cachedStream;
    private static String[] loadTokens(AssetManager assets)throws IOException{
        String[] existing=cachedTokens;
        if(existing!=null)return existing;
        try(InputStream in=assets.open("zipa/tokens.txt")){
            String[] loaded=ZipaFeatures.vocabulary(in);
            cachedTokens=loaded;
            return loaded;
        }
    }
    private static synchronized OrtSession getSession(AssetManager assets)throws Exception{
        if(cachedSession!=null)return cachedSession;
        OrtEnvironment env=OrtEnvironment.getEnvironment();
        AssetFileDescriptor fd=assets.openFd("zipa/model.w8.onnx");
        FileInputStream input=null;
        try(OrtSession.SessionOptions options=new OrtSession.SessionOptions()){
            input=fd.createInputStream();
            ByteBuffer model=input.getChannel().map(FileChannel.MapMode.READ_ONLY,fd.getStartOffset(),fd.getLength());
            options.setIntraOpNumThreads(2);
            options.setInterOpNumThreads(1);
            cachedSession=env.createSession(model,options);
            cachedFd=fd;
            cachedStream=input;
            return cachedSession;
        }catch(Exception|LinkageError e){
            if(input!=null)try{input.close();}catch(Exception ex){Log.w("ZipaReader","Failed to close model stream",ex);}
            try{fd.close();}catch(Exception ex){Log.w("ZipaReader","Failed to close model fd",ex);}
            throw e;
        }
    }
    static synchronized void release(){
        if(cachedSession!=null){try{cachedSession.close();}catch(Exception ex){Log.w("ZipaReader","Failed to close ORT session",ex);} cachedSession=null;}
        if(cachedStream!=null){try{cachedStream.close();}catch(Exception ex){Log.w("ZipaReader","Failed to close cached stream",ex);} cachedStream=null;}
        if(cachedFd!=null){try{cachedFd.close();}catch(Exception ex){Log.w("ZipaReader","Failed to close cached fd",ex);} cachedFd=null;}
    }
    private static ZipaFeatures.Decoded runRange(AssetManager assets,byte[] pcm,int start,int end,int maxChars,
                                               List<int[]> clips,ZipaFeatures.TokenSink emitted)throws Exception{
        float[][] frames=ZipaFeatures.extract(pcm,start,end);
        String[] tokens=loadTokens(assets);
        OrtEnvironment env=OrtEnvironment.getEnvironment();
        OrtSession session=getSession(assets);
        try(OnnxTensor x=OnnxTensor.createTensor(env,new float[][][]{frames});
            OnnxTensor lengths=OnnxTensor.createTensor(env,new long[]{frames.length})){
            Map<String,OnnxTensor> inputs=new HashMap<>();
            inputs.put("x",x);inputs.put("x_lens",lengths);
            try(OrtSession.Result result=session.run(inputs)){
                return ZipaFeatures.decode(((float[][][])result.get(0).getValue())[0],tokens,maxChars,clips,start/16,end/16,emitted);
            }
        }
    }
}
