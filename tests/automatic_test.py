'''Run the backup queue, archive and wrapping code against a host document provider.
Replace Android Keystore key acquisition with a fresh in-memory AES key.
'''
import os,shutil,subprocess,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
src=root/'app/src/main/java/app/cadence/coach'
java_home=os.environ.get('JAVA_HOME')
if java_home:
    jdk=Path(java_home)/'bin'
else:
    javac=shutil.which('javac')
    if not javac:
        raise RuntimeError('JAVA_HOME is not set and javac was not found on PATH.')
    resolved=Path(javac).resolve()
    jdk_bin=resolved.parent.parent/'bin'
    jdk=jdk_bin if (jdk_bin/resolved.name).exists() else resolved.parent
code=(src/'AutoBackup.java').read_text(encoding='utf8').replace('import android.security.keystore.*;','')
start=code.index('    private SecretKey key(')
code=code[:start]+'''    private SecretKey temporary;
    private SecretKey key(boolean create)throws Exception{
        if(temporary==null&&create)temporary=KeyGenerator.getInstance("AES").generateKey();
        return temporary;
    }
'''+code[code.index('    // Only a Keystore-',start):]
files={
'AutoBackup.java':code,
'android/util/Base64.java':'''package android.util;
public class Base64 {
 public static final int NO_WRAP=2;
 public static String encodeToString(byte[] b,int flags){return java.util.Base64.getEncoder().encodeToString(b);}
 public static byte[] decode(String s,int flags){return java.util.Base64.getDecoder().decode(s);}
}''',
'android/net/Uri.java':'''package android.net;public class Uri {
 private String u;
 public static Uri parse(String s){Uri p=new Uri();p.u=s;return p;}
 public String getScheme(){return u.split(":")[0];}
 public String toString(){return u;}
}''',
'android/content/Intent.java':'package android.content;public class Intent {public static int FLAG_GRANT_WRITE_URI_PERMISSION=2;}',
'android/content/ComponentName.java':'package android.content;public class ComponentName {public ComponentName(Context c,Class<?> k){}}',
'android/content/SharedPreferences.java':'''package android.content;
import java.util.*;
public class SharedPreferences{
 private final Map<String,Object> fields=new HashMap<>();
 public boolean contains(String k){return fields.containsKey(k);}
 public String getString(String k,String v){return (String)fields.getOrDefault(k,v);}
 public boolean getBoolean(String k,boolean v){return (Boolean)fields.getOrDefault(k,v);}
 public long getLong(String k,long v){return (Long)fields.getOrDefault(k,v);}
 public Editor edit(){return new Editor();}
 public class Editor{
  public Editor clear(){fields.clear();return this;}
  public Editor remove(String k){fields.remove(k);return this;}
  public Editor putBoolean(String k,boolean v){fields.put(k,v);return this;}
  public Editor putLong(String k,long v){fields.put(k,v);return this;}
  public Editor putString(String k,String v){fields.put(k,v);return this;}
  public boolean commit(){return true;}
 }
}''',
'android/database/DatabaseErrorHandler.java':'package android.database; public interface DatabaseErrorHandler {}',
'android/database/sqlite/SQLiteDatabase.java':'''package android.database.sqlite;
public class SQLiteDatabase {
 public interface CursorFactory {}
 public String name;
 public SQLiteDatabase(String name){this.name=name;}
}''',
'android/content/ContextWrapper.java':'''package android.content;
import java.io.File;
import android.database.sqlite.SQLiteDatabase;
public class ContextWrapper extends Context {
 private final Context base;
 protected ContextWrapper(Context c){base=c;}
 public Context getApplicationContext(){return base.getApplicationContext();}
 public File getFilesDir(){return base.getFilesDir();}
 public File getNoBackupFilesDir(){return base.getNoBackupFilesDir();}
 public SharedPreferences getSharedPreferences(String n,int m){return base.getSharedPreferences(n,m);}
 public File getDatabasePath(String n){return base.getDatabasePath(n);}
 public SQLiteDatabase openOrCreateDatabase(String n,int m,SQLiteDatabase.CursorFactory f){return base.openOrCreateDatabase(n,m,f);}
 public SQLiteDatabase openOrCreateDatabase(String n,int m,SQLiteDatabase.CursorFactory f,android.database.DatabaseErrorHandler h){
  return base.openOrCreateDatabase(n,m,f,h);
 }
}''',
'android/content/Context.java':'''package android.content;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import java.io.*;
public class Context {
 public static final int MODE_PRIVATE=0;
 public boolean fail,grant;
 public volatile byte[] file;
 public volatile int writes;
 public final SharedPreferences prefs=new SharedPreferences();
 private final java.util.Map<String,SharedPreferences> stores=new java.util.HashMap<>();
 public SharedPreferences getSharedPreferences(String name,int m){
  return name.equals("automatic")?prefs:stores.computeIfAbsent(name,k->new SharedPreferences());
 }
 public File getFilesDir(){return new File("files");}
 public File getDatabasePath(String n){return new File("databases",n);}
 public SQLiteDatabase openOrCreateDatabase(String n,int m,SQLiteDatabase.CursorFactory f){return new SQLiteDatabase(n);}
 public SQLiteDatabase openOrCreateDatabase(String n,int m,SQLiteDatabase.CursorFactory f,android.database.DatabaseErrorHandler h){return new SQLiteDatabase(n);}
 public File getNoBackupFilesDir(){return new File(".");}
 public Context getApplicationContext(){return this;}
 public Context getContentResolver(){return this;}
 public <T> T getSystemService(Class<T> t){try{return t.getConstructor().newInstance();}catch(Exception e){throw new AssertionError();}}
 public void takePersistableUriPermission(Uri uri,int flags){grant=true;}
 public void releasePersistableUriPermission(Uri uri,int flags){grant=false;}
 public OutputStream openOutputStream(Uri uri,String mode)throws Exception{
  assert mode.equals("wt")&&grant;
  if(fail)throw new IOException();
  return new ByteArrayOutputStream(){public void close(){file=toByteArray();writes++;}};
 }
}''',
'android/app/job/JobInfo.java':'''package android.app.job;
public class JobInfo {
 public static final int BACKOFF_POLICY_EXPONENTIAL=1;
 public static class Builder{
  public Builder(int id,android.content.ComponentName n){}
  public Builder setMinimumLatency(long a){return this;}
  public Builder setOverrideDeadline(long a){return this;}
  public Builder setBackoffCriteria(long a,int b){return this;}
  public JobInfo build(){return new JobInfo();}
 }
}''',
'android/app/job/JobScheduler.java':'''package android.app.job;
public class JobScheduler{
 public void cancel(int id){}
 public JobInfo getPendingJob(int id){return null;}
 public int schedule(JobInfo job){return 1;}
}''',
'org/json/JSONObject.java':'''package org.json;
public class JSONObject{
 private String text="";
 public JSONObject put(String key,Object value){text+=key+"="+value+" ";return this;}
 public String toString(){return text;}
}''',
'Probe.java':r'''package app.cadence.coach;
import android.net.Uri;
import android.content.Context;
import java.io.*;
import java.util.concurrent.*;
class BackupJob {}
class Journal{
 String contents="starting journal";
 Journal(Context c){}
 boolean commit(String meta,String changes,String removed,int count){
  if(meta.equals("fail"))return false;
  contents=meta;return true;
 }
 void export(Writer out)throws IOException{out.write(contents);}
}
public class Probe{
 static void flush(AutoBackup b)throws Exception{
  CountDownLatch done=new CountDownLatch(1);
  b.runJob(done::countDown);
  assert done.await(20,TimeUnit.SECONDS);
 }
 static String plain="secret multiple words 28 é";
 static void run()throws Exception{
  Context c=new Context();
  AutoBackup b=AutoBackup.get(c);
  assert LearnerSpace.COUNT==1;
  assert LearnerSpace.forSlot(c,0)==c&&LearnerSpace.backup(c,0)==b;
  java.util.Set<File> paths=new java.util.HashSet<>();
  for(int i=0;i<LearnerSpace.COUNT;i++){
   Context learner=LearnerSpace.forSlot(c,i);
   assert learner.getApplicationContext()==learner;
   assert paths.add(learner.getFilesDir())&&paths.add(learner.getNoBackupFilesDir());
   File db=learner.getDatabasePath("journal");
   assert paths.add(db);
   assert db.getName().equals(learner.openOrCreateDatabase("journal",0,null).name);
   assert db.getName().equals(learner.openOrCreateDatabase("journal",0,null,null).name);
   assert learner.getSharedPreferences("options",0).edit().putString("owner",""+i).commit();
  }
  for(int i=0;i<LearnerSpace.COUNT;i++)
   assert (""+i).equals(LearnerSpace.forSlot(c,i).getSharedPreferences("options",0).getString("owner",null));
  for(int invalid:new int[]{-1,1,LearnerSpace.COUNT}){
   try{LearnerSpace.forSlot(c,invalid);throw new AssertionError();}catch(IllegalArgumentException expected){}
  }
  assert b.commit("first","[]","[]",0,"change");
  assert !b.pending()&&c.writes==0;
  String sealed=b.seal(plain.toCharArray());
  assert !sealed.contains(plain);
  b.enable(Uri.parse("content://provider/123"),sealed,"backup.cadence");
  assert !LearnerSpace.inUse(c,0,"content://provider/123");
  assert b.status().contains("keep=3");
  flush(b);
  assert c.grant&&c.writes==1&&!b.pending()&&Archive.encrypted(c.file);
  assert Archive.open(c.file,plain.toCharArray()).equals("first");
  assert !b.status().contains(sealed)&&!b.status().contains(plain);
  assert b.status().contains("errorCode= ");
  assert !b.status().contains("dates= ");
  assert b.commit("first","[]","[]",0,"boot")&&!b.pending();
  assert b.commit("second","[]","[]",0,"change")&&b.pending();
  assert b.commit("third","[]","[]",0,"change");
  flush(b);
  assert c.writes==2&&Archive.open(c.file,plain.toCharArray()).equals("third");
  c.fail=true;
  assert b.commit("fourth","[]","[]",0,"change");
  flush(b);
  assert c.writes==2&&b.pending()&&b.status().contains("error=true")&&b.status().contains("errorCode=io");
  c.fail=false;b.resume();flush(b);
  assert c.writes==3&&!b.pending()&&b.status().contains("error=false")&&b.status().contains("errorCode= ");
  assert Archive.open(c.file,plain.toCharArray()).equals("fourth");
  assert !b.commit("fail","[]","[]",0,"replace")&&c.grant;
  // Malformed secret values must fail cleanly without leaking or crashing.
  for(String bad:new String[]{"onlyone","a.b.c",".","iv."}){
   c.prefs.edit().putString("secret",bad).commit();
   assert b.commit("bad-secret","[]","[]",0,"change");
   flush(b);
   assert c.writes==3&&b.pending()&&b.status().contains("error=true")&&b.status().contains("errorCode=io");
  }
  // Legacy passphrase sealed without AAD must still decrypt via fallback.
  var keyField=AutoBackup.class.getDeclaredField("temporary");
  keyField.setAccessible(true);
  javax.crypto.SecretKey k=(javax.crypto.SecretKey)keyField.get(b);
  javax.crypto.Cipher legacy=javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
  legacy.init(javax.crypto.Cipher.ENCRYPT_MODE,k);
  byte[] rawPlain=plain.getBytes(java.nio.charset.StandardCharsets.UTF_8);
  String legacySealed=android.util.Base64.encodeToString(legacy.getIV(),2)+"."+
   android.util.Base64.encodeToString(legacy.doFinal(rawPlain),2);
  c.prefs.edit().putString("secret",legacySealed).commit();
  assert b.commit("fourth","[]","[]",0,"change");
  flush(b);
  assert c.writes==4&&!b.pending()&&b.status().contains("error=false")&&b.status().contains("errorCode= ");
  assert Archive.open(c.file,plain.toCharArray()).equals("fourth");
  // Restore corrupted ciphertext triggers keystore errorCode.
  String[] parts=sealed.split("\\.");
  byte[] badCt=android.util.Base64.decode(parts[1],2);
  badCt[badCt.length-1]^=1;
  c.prefs.edit().putString("secret",parts[0]+"."+android.util.Base64.encodeToString(badCt,2)).commit();
  assert b.commit("corrupt","[]","[]",0,"change");
  flush(b);
  assert c.writes==4&&b.pending()&&b.status().contains("error=true")&&b.status().contains("errorCode=keystore");
  c.prefs.edit().putString("secret",sealed).commit();
  assert b.commit("fourth","[]","[]",0,"change");
  flush(b);
  assert c.writes==5&&!b.pending()&&b.status().contains("errorCode= ");
  // Disabling retention clears local snapshots cleanly.
  b.retention(0);
  assert b.status().contains("keep=0")&&b.status().contains("dates= ");
  String rev="pending-local";
  c.prefs.edit().putString("revision",rev).commit();
  b.snapshot(rev,c.file,java.time.LocalDate.of(2026,1,1));
  assert b.status().contains("dates= ");
  b.retention(3);
  // Cross the one-second resume deadline. The earlier job already flushed it.
  Thread.sleep(1300);
  assert c.writes==5&&b.pending();
  for(int i=1;i<=5;i++)b.snapshot(rev,c.file,java.time.LocalDate.of(2026,1,i));
  assert b.status().contains("20260105,20260104,20260103,")&&!b.status().contains("20260102");
  assert Archive.open(b.restore("20260103"),plain.toCharArray()).equals("fourth");
  try{b.restore("../foo");throw new AssertionError();}catch(IOException expected){}
  assert b.commit("pending","[]","[]",0,"change");
  assert b.commit("restored","[]","[]",0,"replace");
  flush(b);
  assert !b.status().contains("20260103");
  assert !c.grant&&c.writes==5&&!b.pending()&&!c.prefs.contains("secret");
  assert Archive.open(c.file,plain.toCharArray()).equals("fourth");
  System.out.println("PASS: automatic encryption, legacy fallback, error codes, default keep=3, retention(0), coalesced writes, failed provider, retry and restore protection");
 }
 public static void main(String[] args){
  try{run();System.exit(0);}catch(Throwable t){t.printStackTrace();System.exit(1);}
 }
}'''
}
with tempfile.TemporaryDirectory(dir=root/'build') as directory:
    d=Path(directory)
    for name,text in files.items():
        p=d/name
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_text(text,encoding='utf8')
    ext='.exe' if os.name=='nt' else ''
    subprocess.run([jdk/('javac'+ext),'-encoding','UTF-8','-d',d,src/'Archive.java',src/'LearnerSpace.java',*d.rglob('*.java')],check=True)
    subprocess.run([jdk/('java'+ext),'-ea','-cp',d,'app.cadence.coach.Probe'],cwd=d,timeout=60,check=True)
