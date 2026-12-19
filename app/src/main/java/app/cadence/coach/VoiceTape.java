package app.cadence.coach;
import java.io.*;

/** An optional microphone-only take, fed from the same unmuted stream as Live. */
final class VoiceTape {
    private final File file;
    private RandomAccessFile out;
    private int bytes;
    private boolean failed;
    VoiceTape(File f)throws IOException{
        file=f;
        if(f.getParentFile().getUsableSpace()<8_000_000||!f.createNewFile())throw new IOException();
        try{
            out=new RandomAccessFile(f,"rw");
            out.write(Take.header(0));
        }catch(IOException ex){failed=true;finish();throw ex;}
    }
    synchronized void write(byte[] pcm){
        if(out==null||failed)return;
        try{
            if(bytes>320_000_000||(bytes%320000<pcm.length&&file.getParentFile().getUsableSpace()<5_000_000))
                throw new IOException();
            out.write(pcm);bytes+=pcm.length;
        }catch(IOException ex){failed=true;}
    }
    synchronized boolean finish(){
        if(out!=null){
            try{out.seek(0);out.write(Take.header(bytes));}catch(IOException e){failed=true;}
            try{out.close();}catch(IOException e){failed=true;}
            out=null;
        }
        if(failed||bytes==0)file.delete();
        return !failed;
    }
}
