package app.cadence.coach;
import java.io.*;
import java.nio.file.*;

public final class ZipaTest {
    public static void main(String[] args)throws Exception{
        if(!new PhonemeScore.Result(0,0,120,300).hasScore()
                ||new PhonemeScore.Result("Too quiet").hasScore())throw new AssertionError("Sound pair ZIPA eligibility");
        String[] tokens=ZipaFeatures.vocabulary(new FileInputStream("app/src/main/assets/zipa/tokens.txt"));
        float[][] example=new float[5][127];
        example[0][4]=example[1][4]=example[3][4]=example[4][5]=1;
        if(!"aab".equals(ZipaFeatures.decode(example,tokens)))throw new AssertionError("CTC blank/repeat");
        for(String file:args){
            if(file.endsWith(".pcm")){
                byte[] raw=Files.readAllBytes(Paths.get(file));
                PhonemeScore.Sample sample=PhonemeScore.extract(raw);
                float[][] features=ZipaFeatures.extract(raw,Math.max(0,(sample.start-200)*16),Math.min(raw.length/2,(sample.end+200)*16));
                try(DataOutputStream out=new DataOutputStream(new FileOutputStream(file+".features"))){
                    for(float[] frame:features)for(float value:frame)out.writeFloat(value);
                }
            }else{
                try(DataInputStream in=new DataInputStream(new FileInputStream(file))){
                    float[][] scores=new float[in.available()/(127*4)][127];
                    for(float[] frame:scores)for(int i=0;i<127;i++)frame[i]=in.readFloat();
                    String result=ZipaFeatures.decode(scores,tokens);
                    if(result.isEmpty())throw new AssertionError(file);
                    System.out.println(file+" "+result);
                }
            }
        }
    }
}
