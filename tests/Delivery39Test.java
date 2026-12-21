package app.cadence.coach;
import java.util.*;
public class Delivery39Test {
 public static void main(String[] args){
  byte[] pcm=new byte[64000];
  assert Delivery39.contour(pcm).length==0;
  for(int i=0;i<32000;i++){
   int sample=(int)(10000*Math.sin(2*Math.PI*(i<16000?125:200)*i/16000));
   pcm[2*i]=(byte)sample;pcm[2*i+1]=(byte)(sample>>8);
  }
  assert Delivery39.mono16(pcm,16000)==pcm;
  assert Delivery39.mono16(pcm,24000).length==42664;
  int[] pitch=Delivery39.contour(pcm);
  assert pitch.length==72;
  assert Math.abs(pitch[10]-125)<4&&Math.abs(pitch[60]-200)<4;
  String[] tokens={"blank","eos","unk"," ","t","i"};
  float[][] logits=new float[10][6];
  int i=0;
  for(int k:new int[]{3,4,4,5,0,3,4,0,5,0})logits[i++][k]=1;
  List<int[]> clips=new ArrayList<>();
  assert ZipaFeatures.decode(logits,tokens,180,clips,100,1300).equals("ti ti");
  assert clips.size()==2&&clips.get(0)[0]>=100&&clips.get(1)[1]<=1300;
  System.out.println("PASS silence, pitch change and grouped sound windows");
 }
}
