package app.cadence.coach;

import java.util.Arrays;

/** Relative pitch contour from PCM16 mono at 16 kHz. Zero means no reliable periodicity. */
final class Delivery39 {
    static byte[] mono16(byte[] source,int rate){
        if(rate<8000||rate>96000||source.length<4)return new byte[0];
        if(rate==16000)return source;
        int n=source.length/2;
        byte[] out=new byte[2*(int)((long)(n-1)*16000/rate)];
        for(int i=0;i<out.length/2;i++){
            double pos=(double)i*rate/16000;
            int j=(int)pos*2;
            int a=(source[j]&255)|(source[j+1]<<8);
            int b=(source[j+2]&255)|(source[j+3]<<8);
            int value=(int)Math.round(a+(b-a)*(pos-j/2));
            out[2*i]=(byte)value;out[2*i+1]=(byte)(value>>8);
        }
        return out;
    }
    static int[] contour(byte[] pcm){
        int samples=pcm.length/2;
        if(samples<640||samples>180*16000)return new int[0];
        int count=1+(samples-640)/320;
        int[] hz=new int[count];
        double[] x=new double[320],corr=new double[117];
        // Downsample to 8 kHz. Compare 25 ms of each frame with shifted copies.
        for(int f=0;f<count;f++){
            double mean=0;
            for(int i=0;i<x.length;i++){
                int p=640*f+4*i;
                x[i]=(((pcm[p]&255)|(pcm[p+1]<<8))+((pcm[p+2]&255)|(pcm[p+3]<<8)))*.5;
                mean+=x[i]/320;
            }
            double power=0;
            for(int i=0;i<x.length;i++){x[i]-=mean;if(i<200)power+=x[i]*x[i];}
            if(power<200*100*100)continue;
            double best=0;
            for(int lag=18;lag<=116;lag++){
                double dot=0,other=0;
                for(int i=0;i<200;i++){
                    double v=x[i+lag];dot+=v*x[i];other+=v*v;
                }
                corr[lag]=dot/Math.sqrt(power*other+1);
                best=Math.max(best,corr[lag]);
            }
            for(int lag=19;lag<=115;lag++){
                if(corr[lag]>=Math.max(.68,best*.91)&&corr[lag]>=corr[lag-1]&&corr[lag]>corr[lag+1]){
                    hz[f]=Math.round(8000f/lag);break;
                }
            }
        }
        int bins=Math.min(72,count),valid=0;
        int[] result=new int[bins];
        for(int k=0;k<bins;k++){
            int first=k*count/bins,last=(k+1)*count/bins;
            Arrays.sort(hz,first,last);
            int i=first;
            while(i<last&&hz[i]==0)i++;
            valid+=last-i;
            if(i<last&&4*(last-i)>=last-first)result[k]=hz[(i+last)/2];
        }
        return valid>=8?result:new int[0];
    }
    /** Estimate median voiced fundamental frequency (75-450 Hz) inside [startMs, endMs] of 16 kHz PCM16 mono. */
    static int pitchHz(byte[] pcm,int startMs,int endMs){
        if(pcm==null||pcm.length<1280)return 0;
        int totalSamples=pcm.length/2;
        int mid=(startMs+endMs)/2;
        int half=Math.max(25,(endMs-startMs)/2+10);
        int s0=Math.max(0,(mid-half)*16);
        int s1=Math.min(totalSamples,(mid+half)*16);
        int len=s1-s0;
        if(len<640)return 0;
        int count=1+(len-640)/160;
        int[] vals=new int[count];
        int valid=0;
        double[] x=new double[320],corr=new double[117];
        for(int f=0;f<count;f++){
            int base=(s0+160*f)*2;
            if(base+1280>pcm.length)break;
            double mean=0;
            for(int i=0;i<x.length;i++){
                int p=base+4*i;
                x[i]=(((pcm[p]&255)|(pcm[p+1]<<8))+((pcm[p+2]&255)|(pcm[p+3]<<8)))*.5;
                mean+=x[i]/320;
            }
            double power=0;
            for(int i=0;i<x.length;i++){x[i]-=mean;if(i<200)power+=x[i]*x[i];}
            if(power<200*90*90)continue;
            double best=0;
            for(int lag=18;lag<=116;lag++){
                double dot=0,other=0;
                for(int i=0;i<200;i++){
                    double v=x[i+lag];dot+=v*x[i];other+=v*v;
                }
                corr[lag]=dot/Math.sqrt(power*other+1);
                best=Math.max(best,corr[lag]);
            }
            for(int lag=19;lag<=115;lag++){
                if(corr[lag]>=Math.max(.66,best*.91)&&corr[lag]>=corr[lag-1]&&corr[lag]>corr[lag+1]){
                    int f0=Math.round(8000f/lag);
                    if(f0>=75&&f0<=450)vals[valid++]=f0;
                    break;
                }
            }
        }
        if(valid==0)return 0;
        Arrays.sort(vals,0,valid);
        return vals[valid/2];
    }
}
