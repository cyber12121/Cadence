"""Focused offline tests for Phase 1 Item 3: AutoBackup failed writes and recovery.

Uses an isolated temporary directory and host AES key stub (no Android Keystore,
no network, no APK build). Verifies that valid encrypted snapshots and external
copies are preserved across failed writes and recovered cleanly on retry.
"""
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / "app/src/main/java/app/cadence/coach"
java_home = os.environ.get("JAVA_HOME")
if java_home:
    jdk = Path(java_home) / "bin"
else:
    javac = shutil.which("javac")
    if not javac:
        raise RuntimeError("JAVA_HOME is not set and javac was not found on PATH.")
    resolved = Path(javac).resolve()
    jdk_bin = resolved.parent.parent / "bin"
    jdk = jdk_bin if (jdk_bin / resolved.name).exists() else resolved.parent

code = (src / "AutoBackup.java").read_text(encoding="utf8").replace("import android.security.keystore.*;", "")
start = code.index("    private SecretKey key(")
code = (
    code[:start]
    + """    private SecretKey temporary;
    private SecretKey key(boolean create)throws Exception{
        if(temporary==null&&create)temporary=KeyGenerator.getInstance("AES").generateKey();
        return temporary;
    }
"""
    + code[code.index("    // Only a Keystore-", start) :]
)

files = {
    "AutoBackup.java": code,
    "android/util/Base64.java": """package android.util;
public class Base64 {
 public static final int NO_WRAP=2;
 public static String encodeToString(byte[] b,int flags){return java.util.Base64.getEncoder().encodeToString(b);}
 public static byte[] decode(String s,int flags){return java.util.Base64.getDecoder().decode(s);}
}""",
    "android/net/Uri.java": """package android.net;public class Uri {
 private String u;
 public static Uri parse(String s){Uri p=new Uri();p.u=s;return p;}
 public String getScheme(){return u.split(":")[0];}
 public String toString(){return u;}
}""",
    "android/content/Intent.java": "package android.content;public class Intent {public static int FLAG_GRANT_WRITE_URI_PERMISSION=2;}",
    "android/content/ComponentName.java": "package android.content;public class ComponentName {public ComponentName(Context c,Class<?> k){}}",
    "android/content/SharedPreferences.java": """package android.content;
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
}""",
    "android/content/Context.java": """package android.content;
import android.net.Uri;
import java.io.*;
public class Context {
 public static final int MODE_PRIVATE=0;
 public String failMode="none"; // none | open | midWrite | flush | close
 public boolean grant;
 public volatile byte[] file;
 public volatile int writes;
 public final SharedPreferences prefs=new SharedPreferences();
 public final File snapDir=new File("nobackup");
 public Context(){snapDir.mkdirs();}
 public SharedPreferences getSharedPreferences(String name,int m){return prefs;}
 public File getNoBackupFilesDir(){return snapDir;}
 public Context getApplicationContext(){return this;}
 public Context getContentResolver(){return this;}
 public <T> T getSystemService(Class<T> t){try{return t.getConstructor().newInstance();}catch(Exception e){throw new AssertionError();}}
 public void takePersistableUriPermission(Uri uri,int flags){grant=true;}
 public void releasePersistableUriPermission(Uri uri,int flags){grant=false;}
 public OutputStream openOutputStream(Uri uri,String mode)throws Exception{
  assert mode.equals("wt")&&grant;
  if(failMode.equals("open"))throw new IOException("open failed");
  if(failMode.equals("midWrite")){
   file=new byte[0]; // simulate "wt" truncation before mid-stream failure
   return new OutputStream(){
    int total=0;
    public void write(int b)throws IOException{throw new IOException("mid-write failed");}
    public void write(byte[] b,int off,int len)throws IOException{
     total+=len;
     file=java.util.Arrays.copyOfRange(b,off,off+Math.min(len,4));
     if(total>0)throw new IOException("mid-write failed");
    }
   };
  }
  return new ByteArrayOutputStream(){
   boolean aborted=false;
   public void flush()throws IOException{if(failMode.equals("flush")){aborted=true;throw new IOException("flush failed");}}
   public void close()throws IOException{
    if(failMode.equals("close"))throw new IOException("close failed");
    if(!aborted){file=toByteArray();writes++;}
   }
  };
 }
}""",
    "android/app/job/JobInfo.java": """package android.app.job;
public class JobInfo {
 public static final int BACKOFF_POLICY_EXPONENTIAL=1;
 public static class Builder{
  public Builder(int id,android.content.ComponentName n){}
  public Builder setMinimumLatency(long a){return this;}
  public Builder setOverrideDeadline(long a){return this;}
  public Builder setBackoffCriteria(long a,int b){return this;}
  public JobInfo build(){return new JobInfo();}
 }
}""",
    "android/app/job/JobScheduler.java": """package android.app.job;
public class JobScheduler{
 public void cancel(int id){}
 public JobInfo getPendingJob(int id){return null;}
 public int schedule(JobInfo job){return 1;}
}""",
    "org/json/JSONObject.java": """package org.json;
public class JSONObject{
 private String text="";
 public JSONObject put(String key,Object value){text+=key+"="+value+" ";return this;}
 public String toString(){return text;}
}""",
    "Probe.java": r"""package app.cadence.coach;
import android.net.Uri;
import android.content.Context;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.*;
class BackupJob {}
class Journal{
 String contents="journal-v1";
 Journal(Context c){}
 boolean commit(String meta,String changes,String removed,int count){contents=meta;return true;}
 void export(Writer out)throws IOException{out.write(contents);}
}
public class Probe{
 static void flush(AutoBackup b)throws Exception{
  CountDownLatch done=new CountDownLatch(1);
  b.runJob(done::countDown);
  if(!done.await(20,TimeUnit.SECONDS))throw new AssertionError("flush timeout");
 }
 static void assertEq(Object actual,Object expected,String msg){
  if(!java.util.Objects.equals(actual,expected))
   throw new AssertionError(msg+": expected="+expected+" actual="+actual);
 }
 static void assertTrue(boolean cond,String msg){
  if(!cond)throw new AssertionError(msg);
 }
 static void run()throws Exception{
  Context c=new Context();
  AutoBackup b=AutoBackup.get(c,0);
  String pass="strong test passphrase 2026";
  String sealed=b.seal(pass.toCharArray());
  b.enable(Uri.parse("content://provider/phase1"),sealed,"cadence.bak");
  flush(b);
  assertEq(c.writes,1,"initial write");
  assertEq(Archive.open(c.file,pass.toCharArray()),"journal-v1","initial content");

  String today=LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
  // 1) snapshot() must reject non-archive / truncated bytes without overwriting valid copy.
  String rev="test-rev";
  c.prefs.edit().putString("revision",rev).commit();
  byte[] validV1=c.file.clone();
  b.snapshot(rev,validV1,LocalDate.now());
  boolean threw=false;
  try{b.snapshot(rev,"Cadence1short".getBytes(StandardCharsets.US_ASCII),LocalDate.now());}
  catch(IOException expected){threw=true;}
  assertTrue(threw,"snapshot() must reject truncated archive");
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v1","valid snapshot preserved after truncated snapshot attempt");
  threw=false;
  try{b.snapshot(rev,"not-an-archive-at-all".getBytes(StandardCharsets.UTF_8),LocalDate.now());}
  catch(IOException expected){threw=true;}
  assertTrue(threw,"snapshot() must reject unencrypted bytes");
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v1","valid snapshot preserved after corrupt snapshot attempt");
  assertTrue(!new File(c.snapDir,"restore.tmp").exists(),"restore.tmp cleaned up");

  // 2) restore() must reject a truncated header-only file (<52 bytes).
  String badDay="20260101";
  Files.write(new File(c.snapDir,"restore-"+badDay+".cadence").toPath(),"Cadence1".getBytes(StandardCharsets.US_ASCII));
  threw=false;
  try{b.restore(badDay);}catch(IOException expected){threw=true;}
  assertTrue(threw,"restore() must reject header-only truncated snapshot");
  new File(c.snapDir,"restore-"+badDay+".cadence").delete();

  // 3) External open failure leaves BOTH previous external copy and valid encrypted snapshot intact.
  c.failMode="open";
  b.commit("journal-v2","[]","[]",0,"change");
  flush(b);
  assertEq(c.writes,1,"open failure must not count write");
  assertTrue(b.pending()&&b.status().contains("error=true")&&b.status().contains("errorCode=io"),"open failure recorded");
  assertEq(Archive.open(c.file,pass.toCharArray()),"journal-v1","previous external copy preserved on open failure");
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v1","valid encrypted local snapshot preserved on open failure");

  // 4) Mid-stream write failure (after "wt" truncation) keeps revision pending and valid encrypted local snapshot recoverable.
  c.failMode="midWrite";
  b.commit("journal-v3","[]","[]",0,"change");
  flush(b);
  assertEq(c.writes,1,"mid-write failure must not count write");
  assertTrue(b.pending()&&b.status().contains("error=true")&&b.status().contains("errorCode=io"),"mid-write failure recorded");
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v1","local encrypted snapshot recoverable after mid-write failure");

  assertTrue(java.util.Arrays.equals(validV1,b.restore(today)),"previous encrypted bytes survive truncation");
  // 5) Flush and close failures keep revision pending and recover cleanly once provider works.
  for(String fm:new String[]{"flush","close"}){
   c.failMode=fm;
   b.commit("journal-"+fm,"[]","[]",0,"change");
   flush(b);
   assertEq(c.writes,1,fm+" failure must not count write");
   assertTrue(b.pending()&&b.status().contains("error=true"),fm+" failure recorded");
   assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v1","local snapshot intact after "+fm+" failure");
  }

  // 6) Recovery on retry writes complete valid encrypted copy to external destination.
  c.failMode="none";
  b.resume();
  flush(b);
  assertEq(c.writes,2,"retry write succeeds");
  assertTrue(!b.pending()&&b.status().contains("error=false")&&b.status().contains("errorCode= "),"error cleared after recovery");
  assertEq(Archive.open(c.file,pass.toCharArray()),"journal-close","recovered external backup matches latest journal");

  // 7) snapshot() failure when temp directory is blocked (e.g. file exists named restore.tmp? no, read-only/unwritable) preserves external copy.
  // Use a separate slot with existing valid external file and replace snapDir target with non-empty directory to force move failure.
  b.commit("journal-v4","[]","[]",0,"change");
  File blocker=new File(c.snapDir,"restore-"+today+".cadence");
  byte[] savedSnap=Files.readAllBytes(blocker.toPath());
  blocker.delete();
  blocker.mkdir();
  new File(blocker,"keep").createNewFile();
  flush(b);
  assertEq(c.writes,2,"snapshot move failure must abort external write");
  assertTrue(b.pending()&&b.status().contains("error=true"),"snapshot failure recorded");
  assertEq(Archive.open(c.file,pass.toCharArray()),"journal-close","previous external copy preserved on snapshot failure");
  new File(blocker,"keep").delete();
  blocker.delete();
  Files.write(blocker.toPath(),savedSnap);
  b.resume();
  flush(b);
  assertEq(c.writes,3,"external recovers after snapshot path restored");
  assertEq(Archive.open(c.file,pass.toCharArray()),"journal-v4","latest revision written after recovery");
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v4","local snapshot matches after recovery");

  // 8) Stale revision passed to snapshot() must be ignored without overwriting current valid snapshot.
  b.snapshot("stale-revision","Cadence1junk".getBytes(StandardCharsets.US_ASCII),LocalDate.now());
  assertEq(Archive.open(b.restore(today),pass.toCharArray()),"journal-v4","stale revision ignored");

  System.out.println("PASS: phase1 AutoBackup failed writes, snapshot integrity, truncation checks and recovery");
 }
 public static void main(String[] args){
  try{run();System.exit(0);}catch(Throwable t){t.printStackTrace();System.exit(1);}
 }
}""",
}

with tempfile.TemporaryDirectory(dir=root / "build") as directory:
    d = Path(directory)
    for name, text in files.items():
        p = d / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf8")
    ext = ".exe" if os.name == "nt" else ""
    subprocess.run(
        [jdk / ("javac" + ext), "-encoding", "UTF-8", "-d", d, src / "Archive.java", *d.rglob("*.java")],
        check=True,
    )
    subprocess.run([jdk / ("java" + ext), "-ea", "-cp", d, "app.cadence.coach.Probe"], cwd=d, timeout=60, check=True)
