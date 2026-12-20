package app.cadence.coach;

import java.io.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

/** Random-access authenticated audio. Old RIFF files remain playable during migration. */
final class VoiceArchive implements Closeable {
    private static final int MAGIC=0x43564131, RIFF=0x52494646, BLOCK=256*1024, IV=12, TAG=16;
    private final RandomAccessFile input;
    private final String name;
    private final SecretKey key;
    private final boolean plain;
    private final long length;
    private byte[] cached;
    private int current=-1;
    private long pointer;
    VoiceArchive(File file,SecretKey secret)throws IOException{
        name=file.getName();
        key=secret;
        input=new RandomAccessFile(file,"r");
        try{
            int header=input.readInt();
            plain=header==RIFF;
            if(!plain&&header!=MAGIC)throw new IOException();
            length=plain?input.length():input.readLong();
            if(length<44||length>400000000||
                !plain&&input.length()!=12+length+((length+BLOCK-1)/BLOCK)*(IV+TAG))throw new IOException("Invalid recording");
        }catch(IOException error){input.close();throw error;}
    }
    private static byte[] aad(String name,long length,int index){
        byte[] id=name.getBytes(StandardCharsets.UTF_8);
        return ByteBuffer.allocate(16+id.length).putInt(MAGIC).putLong(length).putInt(index).put(id).array();
    }
    static synchronized void delete(File file){file.delete();}
    static void begin(DataOutputStream out,long length)throws IOException{
        out.writeInt(MAGIC);out.writeLong(length);
    }
    static void append(DataOutputStream out,SecretKey key,String name,long length,int i,byte[] chunk,int n)throws Exception{
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE,key);
        c.updateAAD(aad(name,length,i));
        byte[] iv=c.getIV();
        if(iv.length!=IV)throw new IOException();
        out.write(iv);out.write(c.doFinal(chunk,0,n));
    }
    static void protect(File file,SecretKey key)throws Exception{
        File staging=File.createTempFile("sealing-",".tmp",file.getParentFile());
        try{
            try(RandomAccessFile raw=new RandomAccessFile(file,"r");
                DataOutputStream out=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(staging)))){
                if(raw.readInt()!=RIFF)return;
                long length=raw.length();raw.seek(0);
                if(length%2!=0&&length>45)length--;
                if(length<=44||file.getParentFile().getUsableSpace()<length+5_000_000)throw new IOException();
                begin(out,length);
                byte[] chunk=new byte[BLOCK];
                for(int i=0;raw.getFilePointer()<length;i++){
                    int n=(int)Math.min(BLOCK,length-raw.getFilePointer());
                    raw.readFully(chunk,0,n);
                    // Restore length fields when a previous app process died mid-take.
                    if(i==0)ByteBuffer.wrap(chunk).order(java.nio.ByteOrder.LITTLE_ENDIAN)
                        .putInt(4,(int)length-8).putInt(40,(int)length-44);
                    append(out,key,file.getName(),length,i,chunk,n);
                }
            }
            synchronized(VoiceArchive.class){
                if(file.exists())Files.move(staging.toPath(),file.toPath(),StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);
            }
        }finally{staging.delete();}
    }
    long length(){return length;}
    synchronized int readAt(long position,byte[] dst,int offset,int amount)throws IOException{
        if(position<0||position>=length)return -1;
        if(plain){input.seek(position);return input.read(dst,offset,amount);}
        int index=(int)(position/BLOCK),within=(int)(position%BLOCK);
        if(index!=current){
            input.seek(12L+index*(long)(BLOCK+IV+TAG));
            byte[] iv=new byte[IV],chunk=new byte[(int)Math.min(BLOCK,length-(long)index*BLOCK)+TAG];
            input.readFully(iv);input.readFully(chunk);
            try{
                Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,iv));
                c.updateAAD(aad(name,length,index));
                cached=c.doFinal(chunk);current=index;
            }catch(GeneralSecurityException invalid){throw new IOException("Cannot unlock recording",invalid);}
        }
        int n=Math.min(cached.length-within,amount);
        System.arraycopy(cached,within,dst,offset,n);
        return n;
    }
    // Keep short sound loops entirely in memory, including a little context.
    // Mono 16 kHz signed 16-bit WAV has exactly 32 bytes per millisecond.
    byte[] soundLoop(int startMs,int endMs)throws IOException{
        if(startMs<0||endMs<=startMs||endMs>180000||endMs-startMs>1600||44L+endMs*32>length)
            throw new IOException("Invalid sound window");
        int from=44+32*Math.max(0,startMs-70);
        int count=(int)Math.min(length,44+32*(endMs+70))-from;
        int gap=32*240;
        byte[] loop=new byte[44+2*count+gap];
        System.arraycopy(Take.header(loop.length-44),0,loop,0,44);
        seek(from);readFully(loop,44,count);
        System.arraycopy(loop,44,loop,44+count+gap,count);
        return loop;
    }
    void seek(int pos){pointer=pos;}
    void readFully(byte[] dst,int offset,int bytes)throws IOException{
        while(bytes>0){
            int got=readAt(pointer,dst,offset,bytes);
            if(got<=0)throw new EOFException();
            bytes-=got;pointer+=got;offset+=got;
        }
    }
    @Override public synchronized void close()throws IOException{
        if(cached!=null)Arrays.fill(cached,(byte)0);
        cached=null;
        current=-1;
        input.close();
    }
}
