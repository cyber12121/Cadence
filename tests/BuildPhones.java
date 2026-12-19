package app.cadence.coach;
import java.nio.file.*;
import java.io.*;
public class BuildPhones {
    static byte[] sample(int pair,int side,int voice,int rate)throws Exception{
        return Files.readAllBytes(Paths.get("build/phones/"+pair+"-"+side+"-"+voice+"-"+rate+".pcm"));
    }
    public static void main(String[] args)throws Exception{
        ByteArrayOutputStream bank=new ByteArrayOutputStream();
        DataOutputStream out=new DataOutputStream(bank);
        out.writeInt(PhonemeScore.MAGIC);
        for(int p=0;p<PhonemeScore.PAIRS;p++)for(int w=0;w<2;w++)for(int s=0;s<3;s++)for(int speed:new int[]{-1,1}){
            try{
                float[][] frames=PhonemeScore.extract(sample(p,w,s,speed)).frames;
                out.writeShort(frames.length);
                for(float[] f:frames)for(float v:f)out.writeShort(Math.round(v*4096));
            }catch(Exception e){throw new IOException(p+" / "+w+" / "+s+" / "+speed,e);}
        }
        byte[] data=bank.toByteArray();
        int right=0,wrong=0,abstain=0;
        for(int p=0;p<PhonemeScore.PAIRS;p++){
            System.out.print(p+" ");
            for(int w=0;w<2;w++)for(int s=0;s<3;s++){
                PhonemeScore.Result r=PhonemeScore.score(sample(p,w,s,0),new ByteArrayInputStream(data),p*2+w);
                PhonemeScore.Result other=PhonemeScore.score(sample(p,w,s,0),new ByteArrayInputStream(data),p*2+1-w);
                if((r.score<0)!=(other.score<0)||(r.score>=0&&r.score+other.score!=100))throw new AssertionError("asymmetric contrast");
                if(r.score>=0&&(r.start<0||r.end<=r.start||r.end>sample(p,w,s,0).length/32||other.start!=r.start||other.end!=r.end))throw new AssertionError("invalid sound window");
                if(r.score<0)abstain++;else if(r.score>50)right++;else wrong++;
                System.out.print(r.score+" ");
            }
            System.out.println();
        }
        System.out.printf("Held-out rate, same synthetic voices: %d target, %d other, %d withheld%n",right,wrong,abstain);
        if(right<68||wrong>10)throw new AssertionError();
        Files.write(Paths.get("app/src/main/assets/phonemes.bin"),data);
    }
}
