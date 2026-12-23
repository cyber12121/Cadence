package app.cadence.coach;

import ai.onnxruntime.*;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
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
            units.add(new Object[]{token,centerMs,
                ZipaFeatures.energyDb(pcm,startMs,endMs),Math.round(confidence*1000)/1000.0,durationMs});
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
        ZipaFeatures.Decoded decoded=runRange(assets,pcm,range[0],range[1],180,clips,emitted);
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
        int end=Math.min(n,Math.min(start+16*16000,detectedEnd+20*hop));
        return new int[]{start,end,detectedEnd};
    }
    private static volatile String[] cachedTokens;
    private static String[] loadTokens(AssetManager assets)throws IOException{
        String[] existing=cachedTokens;
        if(existing!=null)return existing;
        try(InputStream in=assets.open("zipa/tokens.txt")){
            String[] loaded=ZipaFeatures.vocabulary(in);
            cachedTokens=loaded;
            return loaded;
        }
    }
    private static ZipaFeatures.Decoded runRange(AssetManager assets,byte[] pcm,int start,int end,int maxChars,
                                               List<int[]> clips,ZipaFeatures.TokenSink emitted)throws Exception{
        float[][] frames=ZipaFeatures.extract(pcm,start,end);
        String[] tokens=loadTokens(assets);
        OrtEnvironment env=OrtEnvironment.getEnvironment();
        try(AssetFileDescriptor fd=assets.openFd("zipa/model.w8.onnx");
            FileInputStream input=fd.createInputStream();
            OrtSession.SessionOptions options=new OrtSession.SessionOptions()){
            ByteBuffer model=input.getChannel().map(FileChannel.MapMode.READ_ONLY,fd.getStartOffset(),fd.getLength());
            options.setIntraOpNumThreads(2);
            options.setInterOpNumThreads(1);
            try(OrtSession session=env.createSession(model,options);
                OnnxTensor x=OnnxTensor.createTensor(env,new float[][][]{frames});
                OnnxTensor lengths=OnnxTensor.createTensor(env,new long[]{frames.length})){
                Map<String,OnnxTensor> inputs=new HashMap<>();
                inputs.put("x",x);inputs.put("x_lens",lengths);
                try(OrtSession.Result result=session.run(inputs)){
                    return ZipaFeatures.decode(((float[][][])result.get(0).getValue())[0],tokens,maxChars,clips,start/16,end/16,emitted);
                }
            }
        }
    }
}
