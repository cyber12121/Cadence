package app.cadence.coach;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.crypto.*;

public class MediaProbe {
    static void check(boolean ok){if(!ok)throw new AssertionError();}
    public static void run(File root)throws Exception{
        List<ClipCues> rows=ClipCues.parse("\ufeffWEBVTT\n\nid\n00:01.020 --> 00:02.900 align:start\none\n<i>two</i>\n\n1\n00:00:03,020 --> 00:00:04,900\nthree\n");
        check(rows.size()==2&&rows.get(0).text.equals("one two"));
        check(ClipCues.at(rows,2100)==0&&ClipCues.at(rows,2900)==-1&&ClipCues.at(rows,3020)==1);
        check(ClipCues.parse("01:60:88,200 --> 02:00:00,000\nbad\n").isEmpty());
        System.out.println("PASS: SRT and WebVTT times, cue boundaries, multiline captions and malformed input");
        String id="f5a28ed285624a1ca1e291f375f964a4";
        File wav=new File(root,id+".wav");
        VoiceTape tape=new VoiceTape(wav);
        byte[] pcm=new byte[800000];new Random(55).nextBytes(pcm);tape.write(pcm);check(tape.finish());
        SecretKey k=KeyGenerator.getInstance("AES").generateKey();
        SecretKey other=KeyGenerator.getInstance("AES").generateKey();
        VoiceArchive.protect(wav,k);
        String json="{\"test\":\"hello beyond your phone\"}";
        String pass="a temporary test passphrase";
        ByteArrayOutputStream buf=new ByteArrayOutputStream();
        AudioBackup.save(buf,json.getBytes(StandardCharsets.UTF_8),Collections.singletonList(id),root,k,pass.toCharArray());
        byte[] backup=buf.toByteArray();
        check(!new String(backup,StandardCharsets.ISO_8859_1).contains(id));
        File dir=new File(root,"staged");
        AudioBackup.Pending imported=AudioBackup.open(new ByteArrayInputStream(backup),dir,other,pass.toCharArray());
        check(json.equals(imported.json)&&imported.ids.contains(id));
        try(VoiceArchive restored=new VoiceArchive(new File(dir,wav.getName()),other)){
            byte[] actual=new byte[pcm.length];restored.seek(44);restored.readFully(actual,0,actual.length);
            check(Arrays.equals(pcm,actual));
            byte[] loop=restored.soundLoop(8000,8300);
            int n=440*32;
            check(Arrays.equals(Take.header(loop.length-44),Arrays.copyOf(loop,44)));
            check(Arrays.equals(Arrays.copyOfRange(loop,44,44+n),Arrays.copyOfRange(pcm,7930*32,8370*32)));
            check(Arrays.equals(Arrays.copyOfRange(loop,44,44+n),Arrays.copyOfRange(loop,loop.length-n,loop.length)));
            try{restored.soundLoop(-1,5);throw new AssertionError();}catch(IOException expected){}
            System.out.println("PASS: two precise sound segments from encrypted WAV, bounds and WAV header");
        }
        imported.clear();check(!dir.exists()&&wav.exists());
        for(int n=0;n<4;n++){
            byte[] bad=Arrays.copyOf(backup,backup.length+(n==2?-7:n==3?1:0));
            if(n==1)bad[bad.length/2]^=1;
            try{
                AudioBackup.open(new ByteArrayInputStream(bad),dir,other,(n==0?"incorrect passphrase":pass).toCharArray());
                throw new AssertionError("Bad backup accepted");
            }catch(IOException|java.security.GeneralSecurityException expected){}
            check(!dir.exists()&&wav.exists());
        }
        check(PhonemeScore.score(new byte[32000],new ByteArrayInputStream(new byte[0]),0).score<0);
        System.out.println("PASS: encrypted multi-block backup, fresh device key, wrong password, tamper, truncation, extra bytes and cleanup");
    }
}