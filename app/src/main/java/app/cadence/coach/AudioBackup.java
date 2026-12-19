package app.cadence.coach;

import java.io.*;
import java.security.SecureRandom;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;

/** Portable, authenticated, bounded-memory backup. Every frame binds sequence,
 * recording identity, total length and the unique archive salt. */
final class AudioBackup {
    static final byte[] HEADER="Cadence2".getBytes(StandardCharsets.US_ASCII);
    static final int BLOCK=256*1024;
    static final long MAX=8L*1024*1024*1024;
    private final SecretKey key;
    private final byte[] salt;
    private final SecureRandom random=new SecureRandom();
    private int sequence;
    private AudioBackup(char[] password,byte[] salt)throws Exception{
        this.salt=salt;
        PBEKeySpec spec=new PBEKeySpec(password,salt,600000,256);
        try{
            byte[] bytes=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            key=new SecretKeySpec(bytes,"AES");Arrays.fill(bytes,(byte)0);
        }finally{spec.clearPassword();Arrays.fill(password,'\0');}
    }
    private Cipher cipher(int mode,byte[] iv)throws Exception{
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode,key,new GCMParameterSpec(128,iv));
        c.updateAAD(HEADER);c.updateAAD(salt);
        c.updateAAD(ByteBuffer.allocate(4).putInt(sequence++).array());
        return c;
    }
    private void write(DataOutputStream out,byte[] buf,int offset,int n)throws Exception{
        byte[] iv=new byte[12];random.nextBytes(iv);
        out.writeInt(n);out.write(iv);out.write(cipher(Cipher.ENCRYPT_MODE,iv).doFinal(buf,offset,n));
    }
    private byte[] read(DataInputStream in,int expected)throws Exception{
        int n=in.readInt();
        if(n<0||n>BLOCK||expected>=0&&expected!=n)throw new IOException("Invalid block");
        byte[] iv=new byte[12],data=new byte[n+16];in.readFully(iv);in.readFully(data);
        return cipher(Cipher.DECRYPT_MODE,iv).doFinal(data);
    }
    static void save(OutputStream dest,byte[] journal,Collection<String> sessions,File dir,
                     SecretKey deviceKey,char[] password)throws Exception{
        if(journal.length>Archive.LIMIT||sessions.size()>50000)throw new IOException();
        DataOutputStream out=new DataOutputStream(new BufferedOutputStream(dest));
        byte[] salt=new byte[16];new SecureRandom().nextBytes(salt);
        out.write(HEADER);out.write(salt);
        AudioBackup a=new AudioBackup(password,salt);
        a.write(out,ByteBuffer.allocate(8).putInt(journal.length).putInt(sessions.size()).array(),0,8);
        for(int i=0;i<journal.length;i+=BLOCK)a.write(out,journal,i,Math.min(BLOCK,journal.length-i));
        long total=0;
        byte[] buf=new byte[BLOCK];
        Set<String> seen=new HashSet<>();
        for(String id:sessions){
            if(!id.matches("[0-9a-f]{32}")||!seen.add(id))throw new IOException("Invalid session");
            try(VoiceArchive src=new VoiceArchive(new File(dir,id+".wav"),deviceKey)){
                long size=src.length();total+=size;
                if(total>MAX||size<=44)throw new IOException("Audio limit");
                byte[] info=ByteBuffer.allocate(40).put(id.getBytes(StandardCharsets.US_ASCII)).putLong(size).array();
                a.write(out,info,0,40);
                for(long pos=0;pos<size;pos+=BLOCK){
                    int len=(int)Math.min(BLOCK,size-pos);
                    src.readFully(buf,0,len);
                    if(pos==0)validateWav(buf,size);
                    a.write(out,buf,0,len);
                }
            }
        }
        a.write(out,buf,0,0);out.flush();
    }
    static void validateWav(byte[] b,long n)throws IOException{
        if(n<=44||n>400000000||n%2!=0||!Arrays.equals(Arrays.copyOf(b,44),Take.header((int)n-44)))
            throw new IOException("Expected 16 kHz mono PCM");
    }
    static final class Pending {
        final File dir;
        final Set<String> ids=new LinkedHashSet<>();
        String json;
        Pending(File dir){this.dir=dir;}
        void clear(){
            File[] files=dir.listFiles();
            if(files!=null)for(File f:files)if(f.getName().matches("[a-f0-9]{32}\\.wav|sealing-.*\\.tmp"))VoiceArchive.delete(f);
            dir.delete();
        }
    }
    static Pending open(InputStream source,File dir,SecretKey deviceKey,char[] password)throws Exception{
        DataInputStream in=new DataInputStream(new BufferedInputStream(source));
        byte[] header=new byte[8],salt=new byte[16];in.readFully(header);in.readFully(salt);
        if(!Arrays.equals(header,HEADER)||!dir.mkdir())throw new IOException();
        Pending pending=new Pending(dir);
        try{
            AudioBackup a=new AudioBackup(password,salt);
            ByteBuffer info=ByteBuffer.wrap(a.read(in,8));
            int length=info.getInt(),count=info.getInt();
            if(length<2||length>Archive.LIMIT||count<0||count>50000)throw new IOException();
            byte[] json=new byte[length];
            for(int i=0;i<length;i+=BLOCK){
                byte[] chunk=a.read(in,Math.min(BLOCK,length-i));
                System.arraycopy(chunk,0,json,i,chunk.length);
            }
            pending.json=new String(json,StandardCharsets.UTF_8);
            long total=0;
            for(int i=0;i<count;i++){
                byte[] row=a.read(in,40);
                String id=new String(row,0,32,StandardCharsets.US_ASCII);
                long size=ByteBuffer.wrap(row).getLong(32);
                if(!id.matches("[0-9a-f]{32}")||!pending.ids.add(id)||size<=44||size>400000000||
                    (total+=size)>MAX||dir.getUsableSpace()<size+5000000)throw new IOException("Invalid recording or insufficient space");
                File target=new File(dir,id+".wav");
                try(DataOutputStream out=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(target)))){
                    VoiceArchive.begin(out,size);
                    for(int index=0;index*BLOCK<size;index++){
                        byte[] block=a.read(in,(int)Math.min(BLOCK,size-index*BLOCK));
                        if(index==0)validateWav(block,size);
                        VoiceArchive.append(out,deviceKey,target.getName(),size,index,block,block.length);
                    }
                }
            }
            a.read(in,0);
            if(in.read()!=-1)throw new IOException("Trailing data");
            return pending;
        }catch(Exception invalid){pending.clear();throw invalid;}
    }
}
