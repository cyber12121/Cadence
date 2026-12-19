package app.cadence.coach;

import javax.crypto.*;
import javax.crypto.spec.*;
import java.security.SecureRandom;
import java.util.Arrays;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.*;

final class Archive {
    static final int LIMIT=48_000_000;
    private static final byte[] HEADER="Cadence1".getBytes(StandardCharsets.US_ASCII);
    interface Source {void write(Writer writer)throws Exception;}
    static boolean encrypted(byte[] data){
        return data.length>=HEADER.length&&Arrays.equals(HEADER,Arrays.copyOf(data,HEADER.length));
    }
    static byte[] read(InputStream in,int limit)throws IOException{
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] block=new byte[16384];
        int n;
        while((n=in.read(block))!=-1){
            if(n>limit-out.size())throw new IOException("Backup too large");
            out.write(block,0,n);
        }
        return out.toByteArray();
    }
    private static Cipher cipher(int mode,char[] password,byte[] salt,byte[] iv)throws Exception{
        PBEKeySpec spec=new PBEKeySpec(password,salt,600000,256);
        try{
            byte[] bytes=SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(mode,new SecretKeySpec(bytes,"AES"),new GCMParameterSpec(128,iv));
            Arrays.fill(bytes,(byte)0);
            c.updateAAD(HEADER);
            return c;
        }finally{spec.clearPassword();Arrays.fill(password,'\0');}
    }
    static byte[] encode(Source source,char[] password)throws Exception{
        ByteArrayOutputStream buffer=new ByteArrayOutputStream();
        OutputStream target=password==null?buffer:new GZIPOutputStream(buffer);
        OutputStream bounded=new FilterOutputStream(target){
            int left=LIMIT;
            @Override public void write(int b)throws IOException{
                if(--left<0)throw new IOException("Backup size limit");
                out.write(b);
            }
            @Override public void write(byte[] b,int start,int n)throws IOException{
                if((left-=n)<0)throw new IOException("Backup size limit");
                out.write(b,start,n);
            }
        };
        try(Writer writer=new OutputStreamWriter(bounded,StandardCharsets.UTF_8)){source.write(writer);}
        if(password==null)return buffer.toByteArray();
        byte[] zipped=buffer.toByteArray();
        buffer=null;
        byte[] salt=new byte[16],iv=new byte[12];
        SecureRandom random=new SecureRandom();random.nextBytes(salt);random.nextBytes(iv);
        Cipher c=cipher(Cipher.ENCRYPT_MODE,password,salt,iv);
        int prefix=HEADER.length+salt.length+iv.length;
        int outLen=c.getOutputSize(zipped.length);
        byte[] result=new byte[prefix+outLen];
        System.arraycopy(HEADER,0,result,0,HEADER.length);
        System.arraycopy(salt,0,result,HEADER.length,salt.length);
        System.arraycopy(iv,0,result,HEADER.length+salt.length,iv.length);
        int written=c.doFinal(zipped,0,zipped.length,result,prefix);
        zipped=null;
        return written==outLen?result:Arrays.copyOf(result,prefix+written);
    }
    static String open(byte[] data,char[] password)throws Exception{
        if(!encrypted(data)||data.length<52)throw new IOException();
        Cipher c=cipher(Cipher.DECRYPT_MODE,password,Arrays.copyOfRange(data,8,24),Arrays.copyOfRange(data,24,36));
        byte[] zipped=c.doFinal(data,36,data.length-36);
        byte[] raw;
        try(GZIPInputStream in=new GZIPInputStream(new ByteArrayInputStream(zipped))){
            raw=read(in,LIMIT);
        }finally{zipped=null;}
        return new String(raw,StandardCharsets.UTF_8);
    }
}
