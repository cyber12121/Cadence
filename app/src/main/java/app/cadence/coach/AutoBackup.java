package app.cadence.coach;

import android.app.job.*;
import android.content.*;
import android.net.Uri;
import android.security.keystore.*;
import android.util.Base64;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyStore;
import java.util.Arrays;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

/** One user-created document. All writes are serialized, including JobScheduler retries. */
final class AutoBackup {
    private static final String ALIAS="cadence-automatic-backup-v1";
    private static final byte[] PASS_AAD="Cadence/AutoBackupPass/1".getBytes(StandardCharsets.UTF_8);
    static final int BASE_JOB=14711;
    private final int JOB;
    private static final java.util.Map<Integer,AutoBackup> instances=new java.util.HashMap<>();
    static AutoBackup get(Context context){return get(context,0);}
    static synchronized AutoBackup get(Context context,int slot){
        return instances.computeIfAbsent(slot,i->new AutoBackup(context.getApplicationContext(),i));
    }

    final Journal journal;
    private final Context app;
    private final SharedPreferences prefs;
    private final ScheduledExecutorService worker=Executors.newSingleThreadScheduledExecutor(r->{
        Thread t=new Thread(r,"cadence-autobackup");t.setDaemon(true);return t;
    });
    private ScheduledFuture<?> queued;
    private volatile String lastError="";
    volatile Runnable observer;

    private AutoBackup(Context context,int slot){
        JOB=BASE_JOB+slot;
        app=context;
        prefs=app.getSharedPreferences("automatic",Context.MODE_PRIVATE);
        journal=new Journal(app);
    }

    private SecretKey key(boolean create)throws Exception{
        KeyStore keys=KeyStore.getInstance("AndroidKeyStore");
        keys.load(null);
        if(keys.containsAlias(ALIAS))return (SecretKey)keys.getKey(ALIAS,null);
        if(!create)throw new IOException("Set up backup again");
        KeyGenerator g=KeyGenerator.getInstance("AES","AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return g.generateKey();
    }
    // Only a Keystore-sealed value survives the native passphrase dialog.
    String seal(char[] pass)throws Exception{
        ByteBuffer input=StandardCharsets.UTF_8.encode(CharBuffer.wrap(pass));
        byte[] raw=new byte[input.remaining()];
        input.get(raw);
        try{
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE,key(true));
            c.updateAAD(PASS_AAD);
            byte[] payload=c.doFinal(raw);
            return Base64.encodeToString(c.getIV(),Base64.NO_WRAP)+"."+Base64.encodeToString(payload,Base64.NO_WRAP);
        }finally{Arrays.fill(raw,(byte)0);if(input.hasArray())Arrays.fill(input.array(),(byte)0);}
    }
    private char[] unseal(String value)throws Exception{
        String[] parts=value==null?new String[0]:value.split("\\.",-1);
        if(parts.length!=2||parts[0].isEmpty()||parts[1].isEmpty())throw new IOException("Invalid sealed passphrase");
        SecretKey k=key(false);
        byte[] iv=Base64.decode(parts[0],Base64.NO_WRAP);
        byte[] ct=Base64.decode(parts[1],Base64.NO_WRAP);
        byte[] bytes;
        try{
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,k,new GCMParameterSpec(128,iv));
            c.updateAAD(PASS_AAD);
            bytes=c.doFinal(ct);
        }catch(AEADBadTagException legacy){
            // Backward compatibility for passphrases sealed before AAD binding.
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,k,new GCMParameterSpec(128,iv));
            bytes=c.doFinal(ct);
        }
        try{
            CharBuffer decoded=StandardCharsets.UTF_8.decode(ByteBuffer.wrap(bytes));
            char[] result=new char[decoded.remaining()];
            decoded.get(result);
            if(decoded.hasArray())Arrays.fill(decoded.array(),'\0');
            return result;
        }finally{Arrays.fill(bytes,(byte)0);}
    }
    // Keep one encrypted copy per active local day alongside the external backup.
    private File[] copies(){
        File[] files=app.getNoBackupFilesDir().listFiles(f->f.getName().matches("restore-[0-9]{8}\\.cadence"));
        if(files==null)return new File[0];
        Arrays.sort(files,(a,b)->b.getName().compareTo(a.getName()));
        return files;
    }
    private void trim(int keep){
        File[] list=copies();
        for(int i=keep;i<list.length;i++)list[i].delete();
    }
    synchronized void retention(int days){
        if(days!=0&&days!=3&&days!=7)throw new IllegalArgumentException();
        if(!prefs.contains("uri"))return;
        prefs.edit().putLong("keep",days).commit();
        trim(days);
    }
    private static boolean validArchive(byte[] data){
        return data!=null&&data.length>=52&&Archive.encrypted(data);
    }
    synchronized byte[] restore(String day)throws IOException{
        for(File file:copies())if(file.getName().equals("restore-"+day+".cadence")){
            try(InputStream in=new FileInputStream(file)){
                byte[] data=Archive.read(in,Archive.LIMIT+100000);
                if(validArchive(data))return data;
            }
        }
        throw new IOException();
    }
    synchronized void snapshot(String revision,byte[] data,java.time.LocalDate date)throws IOException{
        int keep=(int)prefs.getLong("keep",0);
        if(!current(revision)||keep==0)return;
        if(!validArchive(data))throw new IOException("Invalid archive");
        String day=date.format(java.time.format.DateTimeFormatter.BASIC_ISO_DATE);
        File directory=app.getNoBackupFilesDir();
        if(directory.getUsableSpace()<(long)data.length+5_000_000L)throw new IOException("Insufficient space");
        File temp=new File(directory,"restore.tmp");
        try{
            try(FileOutputStream out=new FileOutputStream(temp)){
                out.write(data);out.getFD().sync();
            }
            if(!current(revision))return;
            java.nio.file.Path target=new File(directory,"restore-"+day+".cadence").toPath();
            try{
                java.nio.file.Files.move(temp.toPath(),target,
                    java.nio.file.StandardCopyOption.ATOMIC_MOVE,java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }catch(java.nio.file.AtomicMoveNotSupportedException e){
                java.nio.file.Files.move(temp.toPath(),target,
                    java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }
            trim(keep);
        }finally{temp.delete();}
    }
    synchronized String status(){
        try{
            StringBuilder dates=new StringBuilder();
            for(File f:copies())dates.append(f.getName(),8,16).append(',');
            return new JSONObject().put("keep",prefs.getLong("keep",0)).put("dates",dates.toString()).put("enabled",prefs.contains("uri")).put("last",prefs.getLong("last",0))
                .put("pending",prefs.contains("revision")).put("error",prefs.getBoolean("error",false))
                .put("errorCode",prefs.getString("errorCode",""))
                .put("name",prefs.getString("name","")).toString();
        }catch(Exception e){return "{}";}
    }
    synchronized void enable(Uri uri,String secret,String name)throws Exception{
        if(secret==null||prefs.contains("uri")||!"content".equals(uri.getScheme()))throw new IOException();
        app.getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        if(!prefs.edit().clear().putString("uri",uri.toString()).putString("secret",secret)
            .putString("name",name).putLong("keep",3).putString("revision",UUID.randomUUID().toString()).commit()){
            disable();throw new IOException();
        }
        enqueue(0);
    }
    synchronized void disable(){
        final String path=prefs.getString("uri",null);
        trim(0);
        new File(app.getNoBackupFilesDir(),"restore.tmp").delete();
        lastError="";
        prefs.edit().clear().commit();
        if(queued!=null)queued.cancel(false);
        try{app.getSystemService(JobScheduler.class).cancel(JOB);}catch(Exception ignored){}
        if(path!=null)worker.execute(()->{
            try{app.getContentResolver().releasePersistableUriPermission(
                Uri.parse(path),Intent.FLAG_GRANT_WRITE_URI_PERMISSION);}catch(Exception ignored){}
        });
    }
    synchronized boolean commit(String meta,String changes,String removed,int count,String action){
        // An explicit restore or erase must never overwrite the user's recovery file.
        if(!journal.commit(meta,changes,removed,count))return false;
        if("replace".equals(action))disable();
        else if(!"boot".equals(action))changed(false);
        return true;
    }
    synchronized void changed(boolean now){
        if(!prefs.contains("uri"))return;
        prefs.edit().putString("revision",UUID.randomUUID().toString()).putBoolean("error",false).remove("errorCode").commit();
        enqueue(now?0:4);
    }
    synchronized void resume(){
        if(prefs.contains("revision"))enqueue(1);
    }
    private void enqueue(int seconds){
        if(queued!=null)queued.cancel(false);
        queued=worker.schedule(this::writePending,seconds,TimeUnit.SECONDS);
        // The in-process timer handles normal use. Android can finish pending
        // work after process death. Unfinished work is also resumed on launch.
        try{
            JobScheduler scheduler=app.getSystemService(JobScheduler.class);
            if(scheduler.getPendingJob(JOB)==null){
                scheduler.schedule(new JobInfo.Builder(JOB,new ComponentName(app,BackupJob.class))
                    .setMinimumLatency(30000).setOverrideDeadline(300000)
                    .setBackoffCriteria(60000,JobInfo.BACKOFF_POLICY_EXPONENTIAL).build());
            }
        }catch(Exception ignored){}
    }
    synchronized void runJob(Runnable finished){
        // The job drains the queue now. An older retry timer must not wake up
        // later and write a subsequent revision before its own delay expires.
        if(queued!=null){queued.cancel(false);queued=null;}
        worker.execute(()->{try{writePending();}finally{finished.run();}});
    }
    synchronized boolean pending(){return prefs.contains("revision");}
    private synchronized boolean current(String rev){return rev.equals(prefs.getString("revision",null));}
    private void writePending(){
        final String revision,path,secret;
        synchronized(this){
            revision=prefs.getString("revision",null);
            if(revision==null)return;
            path=prefs.getString("uri","");
            secret=prefs.getString("secret","");
        }
        char[] pass=null;
        boolean success=false;
        String errorCode="";
        try{
            pass=unseal(secret);
            if(pass.length<10)throw new IOException();
            // Build the complete authenticated file before opening the destination.
            byte[] data=Archive.encode(writer->{
                synchronized(this){
                    if(!current(revision))throw new IOException();
                    journal.export(writer);
                }
            },pass);
            if(!validArchive(data))throw new IOException("Invalid archive");
            if(!current(revision))return;
            // Keep the previous same-day recovery point until the provider closes successfully.
            java.time.LocalDate date=java.time.LocalDate.now();
            File target=new File(app.getNoBackupFilesDir(),"restore-"+date.format(java.time.format.DateTimeFormatter.BASIC_ISO_DATE)+".cadence");
            boolean deferred;
            synchronized(this){
                deferred=prefs.getLong("keep",0)>0&&target.isFile();
                if(!deferred)snapshot(revision,data,date);
                else if(target.getParentFile().getUsableSpace()<(long)data.length+5_000_000L)
                    throw new IOException("Insufficient space");
            }
            if(!current(revision))return;
            try(OutputStream out=app.getContentResolver().openOutputStream(Uri.parse(path),"wt")){
                if(out==null)throw new IOException();
                out.write(data);
                out.flush();
                if(out instanceof FileOutputStream){
                    try{((FileOutputStream)out).getFD().sync();}catch(SyncFailedException ignored){}
                }
            }
            if(deferred)snapshot(revision,data,date);
            success=true;
        }catch(Exception e){
            String msg=e.getMessage()==null?"":e.getMessage().toLowerCase(Locale.ROOT);
            if(e instanceof GeneralSecurityException)errorCode="keystore";
            else if(e instanceof SecurityException)errorCode="permission";
            else if(msg.contains("limit")||msg.contains("large")||msg.contains("size"))errorCode="size";
            else if(msg.contains("space")||app.getNoBackupFilesDir().getUsableSpace()<5_000_000L)errorCode="space";
            else errorCode="io";
        }
        finally{if(pass!=null)Arrays.fill(pass,'\0');}
        synchronized(this){
            if(!current(revision))return;
            lastError=success?"":errorCode;
            SharedPreferences.Editor e=prefs.edit().putBoolean("error",!success);
            if(success)e.remove("revision").remove("errorCode").putLong("last",System.currentTimeMillis());
            else e.putString("errorCode",errorCode);
            e.commit();
        }
        Runnable refresh=observer;
        if(refresh!=null)refresh.run();
    }
}
