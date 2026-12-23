package app.cadence.coach;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.function.BiConsumer;

// ZIPA Kaldi-style log filterbanks. PCM16, 16 kHz, 25 ms frames, 10 ms shift.
final class ZipaFeatures {
    private static final double[] window=new double[400];
    private static final double[][] filters=new double[80][256];
    static {
        for(int i=0;i<400;i++)window[i]=Math.pow(.5-.5*Math.cos(2*Math.PI*i/399),.85);
        double low=Math.log1p(20./700),step=(Math.log1p(7600./700)-low)/81;
        for(int k=0;k<256;k++){
            double bin=(Math.log1p(k*16000./512/700)-low)/step;
            for(int m=0;m<80;m++)filters[m][k]=Math.max(0,1-Math.abs(bin-(m+1)));
        }
    }
    static float[][] extract(byte[] pcm,int start,int end){
        int n=end-start;
        if(start<0||end>pcm.length/2||n<400||n>16000*16)throw new IllegalArgumentException();
        float[][] frames=new float[(n+80)/160][80];
        double[] x=new double[512],y=new double[512];
        for(int f=0;f<frames.length;f++){
            Arrays.fill(x,0);Arrays.fill(y,0);
            double mean=0;
            for(int i=0;i<400;i++){
                int j=f*160-120+i;
                if(j<0)j=-1-j;
                if(j>=n)j=2*n-1-j;
                int p=2*(start+j);
                x[i]=((pcm[p]&255)|(pcm[p+1]<<8))/32768.;
                mean+=x[i]/400;
            }
            for(int i=399;i>=0;i--)
                x[i]=((x[i]-mean)-.97*(x[Math.max(0,i-1)]-mean))*window[i];
            PhonemeScore.spectrum(x,y);
            for(int m=0;m<80;m++){
                double energy=0;
                for(int k=0;k<256;k++)energy+=filters[m][k]*x[k];
                frames[f][m]=(float)Math.log(Math.max(Math.ulp(1f),energy));
            }
        }
        return frames;
    }
    static String[] vocabulary(InputStream in)throws IOException{
        String[] tokens=new String[127];
        try(BufferedReader reader=new BufferedReader(new InputStreamReader(in,StandardCharsets.UTF_8))){
            String line;
            while((line=reader.readLine())!=null){
                int split=line.lastIndexOf(' ');
                tokens[Integer.parseInt(line.substring(split+1))]=line.substring(0,split);
            }
        }
        return tokens;
    }
    static String decode(float[][] scores,String[] tokens){
        return decode(scores,tokens,40);
    }
    static String decode(float[][] scores,String[] tokens,int maxChars){
        return decode(scores,tokens,maxChars,null,0,0);
    }
    // CTC peaks indicate approximate sound groups, not word boundaries or correctness.
    static String decode(float[][] scores,String[] tokens,int limit,List<int[]> clips,int offset,int end){
        return decode(scores,tokens,limit,clips,offset,end,null).ipa;
    }
    static final class Decoded {
        final String ipa;
        final boolean truncated;
        Decoded(String ipa,boolean truncated){
            this.ipa=ipa;
            this.truncated=truncated;
        }
    }
    interface TokenSink {
        void emit(String token,int startMs,int endMs,float confidence);
    }
    // Softmax probability of the winning token on one CTC frame. Works for raw
    // logits and for log-probability outputs (exp(log p) already sums to one).
    private static float probability(float[] frame,int best){
        float max=frame[best];
        double sum=0;
        for(float value:frame)sum+=Math.exp(value-max);
        return sum>0?(float)(1.0/sum):0f;
    }
    // GOP margin (OpenPronounce gop.py / Pronunciada llr_sub idea):
    // gap in log-posterior between winning token and best rival token on the same frame.
    static float gopMargin(float[] frame,int best){
        float bestVal=frame[best],rival=Float.NEGATIVE_INFINITY;
        for(int i=0;i<frame.length;i++){
            if(i!=best&&frame[i]>rival)rival=frame[i];
        }
        return rival==Float.NEGATIVE_INFINITY?0f:bestVal-rival;
    }
    // Frame posterior entropy (Pronunciada features.py): separates clear substitution from uncertain noise.
    static float entropy(float[] frame,int best){
        float max=frame[best];
        double sum=0;
        for(float value:frame)sum+=Math.exp(value-max);
        if(sum<=0)return 0f;
        double logZ=max+Math.log(sum),h=0;
        for(float value:frame){
            double p=Math.exp(value-logZ);
            if(p>1e-12)h-=p*Math.log(p);
        }
        return (float)h;
    }
    static Decoded decode(float[][] scores,String[] tokens,int limit,List<int[]> clips,int offset,int end,
                          TokenSink emitted){
        StringBuilder out=new StringBuilder();
        int previous=0,first=-1,last=-1;
        boolean truncated=false;
        // Defer emission until a token run ends so its units carry true span and peak-blended confidence.
        int runStart=-1,runEnd=-1,runFrames=0;
        double runProbability=0;
        float runMaxProb=0f;
        for(int t=0;t<scores.length;t++){
            float[] frame=scores[t];
            if(frame.length!=tokens.length)return new Decoded("",false);
            int best=0;
            for(int i=1;i<frame.length;i++)if(frame[i]>frame[best])best=i;
            if(best==2)return new Decoded("",false);
            float confidence=probability(frame,best);
            int time=offset+(int)((end-offset)*(t+.5)/scores.length);
            if(clips!=null&&first>=0&&(best==3||time-first>1250)){
                clips.add(new int[]{Math.max(offset,first-80),Math.min(end,last+140)});
                first=-1;
            }
            if(best!=previous){
                if(runStart>=0&&emitted!=null&&runFrames>0){
                    float meanProb=(float)(runProbability/runFrames);
                    emitted.emit(tokens[previous],runStart,runEnd,0.7f*runMaxProb+0.3f*meanProb);
                }
                runStart=-1;runEnd=-1;runFrames=0;runProbability=0;runMaxProb=0f;
            }
            if(best>3){
                if(best!=previous){
                    String token=tokens[best];
                    boolean space=first<0&&clips!=null&&out.length()>0;
                    if(out.length()+token.length()+(space?1:0)>limit){
                        truncated=true;
                        break;
                    }
                    if(space)out.append(' ');
                    out.append(token);
                    if(emitted!=null){runStart=time;runEnd=time;runFrames=0;runProbability=0;runMaxProb=0f;}
                }
                if(first<0){
                    first=time;
                }
                last=time;
                if(emitted!=null){
                    runEnd=time;
                    runProbability+=confidence;
                    if(confidence>runMaxProb)runMaxProb=confidence;
                    runFrames++;
                }
            }
            previous=best;
        }
        if(runStart>=0&&emitted!=null&&runFrames>0){
            float meanProb=(float)(runProbability/runFrames);
            emitted.emit(tokens[previous],runStart,runEnd,0.7f*runMaxProb+0.3f*meanProb);
        }
        if(clips!=null&&first>=0)clips.add(new int[]{Math.max(offset,first-80),Math.min(end,last+140)});
        return new Decoded(out.toString(),truncated);
    }
    static double energyDb(byte[] pcm,int centerMs){
        return energyDb(pcm,centerMs-25,centerMs+25);
    }
    static double energyDb(byte[] pcm,int startMs,int endMs){
        int mid=(startMs+endMs)/2;
        int from=Math.max(0,Math.min(startMs,mid-25)*16);
        int to=Math.min(pcm.length/2,Math.max(endMs,mid+25)*16);
        double energy=0;
        for(int i=from;i<to;i++){
            double sample=(short)((pcm[2*i]&255)|(pcm[2*i+1]<<8))/32768.0;
            energy+=sample*sample;
        }
        if(to<=from||energy==0)return -90;
        return Math.max(-90,Math.min(0,10*Math.log10(energy/(to-from))));
    }
}
