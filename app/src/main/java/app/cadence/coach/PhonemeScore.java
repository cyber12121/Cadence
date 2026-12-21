package app.cadence.coach;

import java.io.*;
import java.util.*;

/**
 * Isolated minimal pair practice. Compare the same part of a word across speakers
 * with mel cepstra and a duration-constrained alignment. The output is a relative
 * acoustic match, never a probability of pronunciation correctness.
 */
final class PhonemeScore {
    static final int PAIRS=18,REFS=6,N=512,BANDS=26,D=14,HOP=160;
    static final int MAGIC=0x50483231;
    static final class Result {
        final String issue;
        final int score,agreement,start,end;
        boolean hasScore(){return score>=0;}
        Result(String issue){this.issue=issue;score=agreement=start=end=-1;}
        Result(int score,int votes,int start,int end){
            this.score=score;agreement=votes;this.start=start;this.end=end;issue="";
        }
    }
    static final class Sample {
        final float[][] frames;
        final int start,end;
        Sample(float[][] frames,int a,int b){this.frames=frames;start=a;end=b;}
    }
    private static final int[] edge=new int[BANDS+2];
    private static final double[][] basis=new double[D][BANDS];
    private static final double[] window=new double[400];
    static {
        for(int i=0;i<edge.length;i++)
            edge[i]=(int)Math.round(N*700*(Math.pow(1+7600./700,i/(BANDS+1.))-1)/16000);
        for(int k=0;k<D;k++)for(int i=0;i<BANDS;i++)basis[k][i]=Math.cos(Math.PI*(k+1)*(i+.5)/BANDS)/BANDS;
        for(int i=0;i<400;i++)window[i]=.54-.46*Math.cos(2*Math.PI*i/399);
    }
    static void spectrum(double[] x,double[] y){
        for(int i=1,j=0;i<N;i++){
            int bit=N>>1;
            for(; (j&bit)!=0;bit>>=1)j^=bit;
            j^=bit;
            if(i<j){double tmp=x[i];x[i]=x[j];x[j]=tmp;}
        }
        for(int m=2;m<=N;m*=2){
            double u=Math.cos(-2*Math.PI/m),v=Math.sin(-2*Math.PI/m);
            for(int i=0;i<N;i+=m){
                double c=1,s=0;
                for(int k=i;k<i+m/2;k++){
                    int j=k+m/2;
                    double a=x[j]*c-y[j]*s,b=x[j]*s+y[j]*c;
                    x[j]=x[k]-a;y[j]=y[k]-b;x[k]+=a;y[k]+=b;
                    double prev=c;c=c*u-s*v;s=s*u+prev*v;
                }
            }
        }
        for(int i=0;i<=N/2;i++)x[i]=x[i]*x[i]+y[i]*y[i];
    }
    static Sample extract(byte[] raw)throws IOException{
        int n=raw.length/2;
        if(n<2400||n>16*16000)throw new IOException("Record just one word.");
        double[] samples=new double[n],energy=new double[n/HOP];
        int clipped=0;
        for(int i=0;i<n;i++){
            double s=(short)((raw[2*i]&255)|(raw[2*i+1]<<8));
            if(Math.abs(s)>32500)clipped++;
            samples[i]=s;
            if(i/HOP<energy.length)energy[i/HOP]+=s*s;
        }
        double[] sorted=energy.clone();Arrays.sort(sorted);
        double peak=Math.sqrt(sorted[sorted.length-3]/HOP),floor=Math.sqrt(sorted[sorted.length/10]/HOP);
        if(peak<95)throw new IOException("Too quiet. Move closer and try again.");
        if(floor>peak*.33)throw new IOException("Pause briefly before and after the word in a quiet place.");
        double threshold=Math.pow(Math.max(peak*.036,Math.max(34,floor*2.8)),2)*HOP;
        int left=0,right=energy.length-1;
        while(left<right&&energy[left]<threshold)left++;
        while(right>left&&energy[right]<threshold)right--;
        if(right-left<9)throw new IOException("Too little speech. Say the whole word.");
        if(right-left>145)throw new IOException("Say the word once, without a sentence.");
        if(clipped>HOP*(right-left)*.012)throw new IOException("Audio clipped. Move back a little.");
        int quiet=0;
        for(int i=left;i<=right;i++){
            quiet=energy[i]<threshold?quiet+1:0;
            if(quiet>22)throw new IOException("I heard a gap. Repeat just one word.");
        }
        int start=Math.max(0,left-3),end=Math.min((n-400)/HOP,right+1);
        float[][] frames=new float[end-start+1][D];
        for(int f=start;f<=end;f++){
            double[] x=new double[N],y=new double[N];
            for(int i=0;i<400;i++){
                int t=f*HOP+i;
                x[i]=(samples[t]-.97*(t==0?0:samples[t-1]))*window[i];
            }
            spectrum(x,y);
            double[] log=new double[BANDS];double max=1;
            for(int b=0;b<BANDS;b++){
                int l=edge[b],mid=edge[b+1],r=edge[b+2];
                for(int k=l;k<r;k++)log[b]+=x[k]*(k<mid?(double)(k-l)/(mid-l):(double)(r-k)/(r-mid));
                max=Math.max(max,log[b]);
            }
            for(int b=0;b<BANDS;b++)log[b]=Math.log(Math.max(.00003,log[b]/max));
            for(int k=0;k<D;k++)for(int b=0;b<BANDS;b++)frames[f-start][k]+=log[b]*basis[k][b];
        }
        return new Sample(frames,start*10,end*10+25);
    }
    // Backtrack each alignment onto the learner's timeline. Matching regions of
    // both words carry little information about the sound that distinguishes them.
    static double distance(float[][] x,float[][] y,int pair,double[] local){
        byte[][] path=new byte[x.length+1][y.length+1];
        double[][] spectral=new double[x.length+1][y.length+1];
        int n=x.length,m=y.length;
        double[] prev=new double[m+1];Arrays.fill(prev,1e6);prev[0]=0;
        for(int i=1;i<=n;i++){
            double[] now=new double[m+1];Arrays.fill(now,1e6);
            for(int j=1;j<=m;j++){
                double t=(double)j/m;
                if(Math.abs((double)i/n-t)>.29)continue;
                double d=0;
                for(int k=0;k<D;k++){
                    double delta=x[i-1][k]-y[j-1][k];
                    d+=Math.min(1.4,delta*delta)*(k==0?.55:1);
                }
                boolean focus=pair<7?t>.18&&t<.84:pair<14?t<.49:t>.52;
                spectral[i][j]=Math.sqrt(d);
                double cost=spectral[i][j]*(focus?1.55:.55);
                double stretch=.09+Math.min(prev[j],now[j-1]);
                if(stretch<prev[j-1])path[i][j]=(byte)(prev[j]<=now[j-1]?1:2);
                now[j]=cost+Math.min(prev[j-1],stretch);
            }
            prev=now;
        }
        int i=n,j=m;
        int[] counts=new int[n];
        while(i>0&&j>0){
            local[i-1]+=spectral[i][j];
            counts[i-1]++;
            byte direction=path[i][j];
            if(direction!=2)i--;
            if(direction!=1)j--;
        }
        for(i=0;i<n;i++)local[i]/=Math.max(1,counts[i]);
        return prev[m]/Math.max(n,m);
    }
    static Result score(byte[] pcm,InputStream bank,int target)throws IOException{
        if(target<0||target>=PAIRS*2)throw new IOException("Unknown target");
        Sample sample;
        try{sample=extract(pcm);}catch(IOException issue){return new Result(issue.getMessage());}
        DataInputStream in=new DataInputStream(new BufferedInputStream(bank));
        if(in.readInt()!=MAGIC)throw new IOException("Invalid reference data");
        int pair=target/2,side=target%2;
        double[][] costs=new double[2][REFS];
        int n=sample.frames.length;
        double[][][] local=new double[2][REFS][n];
        for(int p=0;p<=pair;p++)for(int w=0;w<2;w++)for(int s=0;s<REFS;s++){
            int len=in.readUnsignedShort();
            if(len<1||len>180)throw new IOException();
            if(p!=pair){if(in.skipBytes(len*D*2)!=len*D*2)throw new EOFException();continue;}
            float[][] ref=new float[len][D];
            for(float[] frame:ref)for(int k=0;k<D;k++)frame[k]=in.readShort()/4096f;
            costs[w][s]=distance(sample.frames,ref,pair,local[w][s]);
        }
        // Search for a contiguous region where the paired references disagree
        // consistently. Restrict it to the expected vowel, onset or ending.
        int lo=pair<7?n/6:pair<14?0:n/2;
        int hi=pair<7?n*5/6:pair<14?n/2:n;
        int width=Math.min(29,Math.max(4,n*(pair<7?36:24)/100)),focus=lo;
        double peak=-1;
        for(int pos=lo;pos+width<=hi;pos++){
            double strength=0;
            for(int f=pos;f<pos+width;f++){
                double signed=0;
                for(int s=0;s<REFS;s++)signed+=local[0][s][f]-local[1][s][f];
                strength+=Math.abs(signed);
            }
            if(strength>peak){peak=strength;focus=pos;}
        }
        int votes=0;double margin=0,best=1e6;
        for(int i=0;i<REFS;i++){
            double match=costs[side][i],other=costs[1-side][i];
            best=Math.min(best,Math.min(match,other));
            double x=0,y=0;
            for(int f=focus;f<focus+width;f++){
                x+=local[side][i][f];y+=local[1-side][i][f];
            }
            match=.65*match+.35*x/width;
            other=.65*other+.35*y/width;
            if(match<other)votes++;
            margin+=(other-match)/(other+match+.00001);
        }
        if(best>1.35)return new Result("No close match. Listen and repeat the target once.");
        margin/=REFS;
        if(Math.abs(margin)<.02||votes==3||((votes>3)!=(margin>0)))return new Result("The two sounds were too close to distinguish. Listen and repeat once.");
        int value=(int)Math.round(50+49*Math.tanh(6*margin));
        return new Result(value,votes,sample.start+focus*10,
            Math.min(sample.end,sample.start+(focus+width)*10+15));
    }
}
