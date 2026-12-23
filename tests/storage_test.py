"""Run production Journal and Archive on the host. Android SQLite calls go to Python SQLite in memory."""
import os,shutil,subprocess,sys,tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]
java=root/'app/src/main/java/app/cadence/coach'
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
sdk=Path(os.environ.get('ANDROID_HOME') or os.environ['ANDROID_SDK_ROOT'])
gson = next((sdk/'cmdline-tools').rglob('gson-*.jar'),None)
if not gson:
    cache=Path(os.environ.get('GRADLE_USER_HOME',Path.home()/'.gradle'))
    gson=next((cache/'wrapper/dists').glob('gradle-*/**/lib/gson-*.jar'),None)
if not gson:
    raise SystemExit("Install Android SDK command-line tools (for the host test's Gson library).")
sources={
'JournalKey.java':'''package app.cadence.coach;
import javax.crypto.*;
class JournalKey{
 static SecretKey key;
 static SecretKey get(boolean create)throws Exception{
  if(create&&key==null)key=KeyGenerator.getInstance("AES").generateKey();
  return key;
 }
}''',
'db.py':r'''
import base64,json,sqlite3,sys
db=sqlite3.connect(':memory:',isolation_level=None)
for line in sys.stdin:
    query,params=json.loads(line)
    params=[base64.b64decode(arg['blob']) if isinstance(arg,dict) else arg for arg in params]
    rows=db.execute(query,params).fetchall()
    print(json.dumps(rows,default=lambda b:base64.b64encode(b).decode()),flush=True)
''',
'android/content/Context.java':'''package android.content;
import java.io.File;
public class Context {public File getFilesDir(){return new File(".");}}
''',
'android/util/AtomicFile.java':'''package android.util;
import java.io.*;
public class AtomicFile {
 File file;
 public AtomicFile(File f){file=f;}
 public File getBaseFile(){return file;}
 public byte[] readFully()throws IOException{try(FileInputStream in=new FileInputStream(file)){return in.readAllBytes();}}
 public void delete(){file.delete();}
}''',
'android/database/Cursor.java':'''package android.database;
import com.google.gson.*;
public class Cursor implements AutoCloseable{
 private final JsonArray rows;private int pos=-1;
 public Cursor(JsonArray rows){this.rows=rows;}
 public boolean moveToNext(){return ++pos<rows.size();}
 public boolean moveToFirst(){pos=0;return rows.size()>0;}
 public boolean isFirst(){return pos==0;}
 public int getCount(){return rows.size();}
 public String getString(int i){return rows.get(pos).getAsJsonArray().get(i).getAsString();}
 public byte[] getBlob(int i){return java.util.Base64.getDecoder().decode(getString(i));}
 public void close(){}
}''',
'android/database/sqlite/SQLiteDatabase.java':'''package android.database.sqlite;
import java.io.*;
import java.nio.charset.StandardCharsets;
import com.google.gson.*;
import android.database.Cursor;
public class SQLiteDatabase {
 public boolean enableWriteAheadLogging(){return true;}
 final Process db;
 final PrintWriter out;final BufferedReader in;
 boolean success;
 public SQLiteDatabase(){
  try{
   db=new ProcessBuilder(System.getProperty("python"),"db.py").redirectError(ProcessBuilder.Redirect.INHERIT).start();
   out=new PrintWriter(db.getOutputStream(),true,StandardCharsets.UTF_8);
   in=new BufferedReader(new InputStreamReader(db.getInputStream(),StandardCharsets.UTF_8));
  }catch(IOException ex){throw new AssertionError(ex);}
 }
 private JsonArray query(String sql,Object[] params){
  JsonArray values=new JsonArray();
  if(params!=null)for(Object arg:params){
   if(arg instanceof byte[]){
    JsonObject obj=new JsonObject();obj.addProperty("blob",java.util.Base64.getEncoder().encodeToString((byte[])arg));values.add(obj);
   }else values.add(new Gson().toJsonTree(arg));
  }
  JsonArray line=new JsonArray();line.add(sql);line.add(values);
  out.println(line);
  try{return JsonParser.parseString(in.readLine()).getAsJsonArray();}catch(Exception e){throw new AssertionError(sql,e);}
 }
 public Cursor rawQuery(String q,String[] p){return new Cursor(query(q,p));}
 public void execSQL(String sql){query(sql,null);}
 public void execSQL(String sql,Object[] args){query(sql,args);}
 public void delete(String table,String where,String[] args){
  query("DELETE FROM "+table+(where==null?"":" WHERE "+where),args);
 }
 public void beginTransaction(){success=false;execSQL("BEGIN");}
 public void setTransactionSuccessful(){success=true;}
 public void endTransaction(){execSQL(success?"COMMIT":"ROLLBACK");}
 public void close(){out.close();}
}''',
'android/database/sqlite/SQLiteOpenHelper.java':'''package android.database.sqlite;
import android.content.Context;
public abstract class SQLiteOpenHelper {
 private SQLiteDatabase db;
 public SQLiteOpenHelper(Context c,String file,Object f,int v){}
 public void onConfigure(SQLiteDatabase db){}
 public abstract void onCreate(SQLiteDatabase db);
 public abstract void onUpgrade(SQLiteDatabase db,int old,int next);
 public SQLiteDatabase getReadableDatabase(){return getWritableDatabase();}
 public SQLiteDatabase getWritableDatabase(){if(db==null){db=new SQLiteDatabase();onConfigure(db);onCreate(db);}return db;}
 public void close(){db.close();}
}''',
'org/json/JSONException.java':'''package org.json;
public class JSONException extends Exception {
 public JSONException(String m){super(m);}
}''',
'org/json/JSONTokener.java':'''package org.json;
import com.google.gson.*;
public class JSONTokener {
 private final String s;
 public JSONTokener(String s){this.s=s;}
 public Object nextValue()throws JSONException{
  JsonElement e=JsonParser.parseString(s);
  if(e.isJsonObject())return new JSONObject(e.getAsJsonObject());
  if(e.isJsonArray())return new JSONArray(e.getAsJsonArray());
  if(e.isJsonPrimitive()){
   JsonPrimitive p=e.getAsJsonPrimitive();
   if(p.isBoolean())return p.getAsBoolean();
   if(p.isNumber())return p.getAsNumber();
   return p.getAsString();
  }
  return JSONObject.NULL;
 }
}''',
'org/json/JSONObject.java':'''package org.json;
import com.google.gson.*;
import java.util.*;
public class JSONObject {
 public static final Object NULL=new Object();
 final JsonObject o;
 public JSONObject(){o=new JsonObject();}
 JSONObject(JsonObject o){this.o=o;}
 public JSONObject(String s){o=JsonParser.parseString(s).getAsJsonObject();}
 public JSONObject put(String k,boolean v){o.addProperty(k,v);return this;}
 public JSONObject put(String k,Object v){
  if(v==null||v==NULL)o.add(k,JsonNull.INSTANCE);
  else if(v instanceof JSONObject)o.add(k,((JSONObject)v).o);
  else if(v instanceof JSONArray)o.add(k,((JSONArray)v).a);
  else if(v instanceof Boolean)o.addProperty(k,(Boolean)v);
  else if(v instanceof Number)o.addProperty(k,(Number)v);
  else o.addProperty(k,v.toString());
  return this;
 }
 public JSONObject optJSONObject(String k){
  JsonElement e=o.get(k);
  return e!=null&&e.isJsonObject()?new JSONObject(e.getAsJsonObject()):null;
 }
 public JSONArray optJSONArray(String k){
  JsonElement e=o.get(k);
  return e!=null&&e.isJsonArray()?new JSONArray(e.getAsJsonArray()):null;
 }
 public Object opt(String k){
  JsonElement e=o.get(k);
  if(e==null||e.isJsonNull())return null;
  if(e.isJsonObject())return new JSONObject(e.getAsJsonObject());
  if(e.isJsonArray())return new JSONArray(e.getAsJsonArray());
  if(e.isJsonPrimitive()){
   JsonPrimitive p=e.getAsJsonPrimitive();
   if(p.isBoolean())return p.getAsBoolean();
   if(p.isNumber())return p.getAsNumber();
   return p.getAsString();
  }
  return null;
 }
 public String optString(String k,String fallback){
  JsonElement e=o.get(k);
  return e!=null&&e.isJsonPrimitive()?e.getAsString():fallback;
 }
 public Iterator<String> keys(){return o.keySet().iterator();}
 public void remove(String k){o.remove(k);}
 public String toString(){return o.toString();}
}''',
'org/json/JSONArray.java':'''package org.json;
import com.google.gson.*;
public class JSONArray {
 final JsonArray a;
 public JSONArray(){a=new JsonArray();}
 JSONArray(JsonArray a){this.a=a;}
 public JSONArray(String s){a=JsonParser.parseString(s).getAsJsonArray();}
 public JSONArray getJSONArray(int i){return new JSONArray(a.get(i).toString());}
 public JSONObject optJSONObject(int i){
  if(i<0||i>=a.size())return null;
  JsonElement e=a.get(i);
  return e!=null&&e.isJsonObject()?new JSONObject(e.getAsJsonObject()):null;
 }
 public JSONArray put(Object v){
  if(v instanceof JSONObject)a.add(((JSONObject)v).o);
  else if(v instanceof JSONArray)a.add(((JSONArray)v).a);
  else if(v instanceof String)a.add((String)v);
  else if(v instanceof Number)a.add((Number)v);
  else if(v instanceof Boolean)a.add((Boolean)v);
  return this;
 }
 public int length(){return a.size();}
 public String getString(int i){return a.get(i).getAsString();}
 public long getLong(int i){return a.get(i).getAsLong();}
}''',
'Probe.java':r'''package app.cadence.coach;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.io.*;
import com.google.gson.*;
public class Probe {
 static String change(String id,long time,String extra){
  JsonArray row=new JsonArray();
  row.add(id);row.add(time);
  row.add("{\"id\":\""+id+"\",\"audio\":true,\"keep\":true,\"turns\":\""+extra+"\"}");
  row.add("{\"id\":\""+id+"\"}");
  JsonArray rows=new JsonArray();rows.add(row);return rows.toString();
 }
 static char[] password(){return "test only • 春天 12345".toCharArray();}
 static JsonObject json(String data){return JsonParser.parseString(data).getAsJsonObject();}
 public static void main(String[] args)throws Exception{
  Journal j=new Journal(new android.content.Context());
  assert j.load().equals("");
  assert j.loadPage(5,0).equals("[]");
  assert j.loadPage(0,0).equals("[]");
  assert j.loadPage(-3,0).equals("[]");
  assert j.lastError().equals("");
  Journal migrated=new Journal(new android.content.Context());
  var db=migrated.getWritableDatabase();
  db.execSQL("DROP TABLE envelope");
  db.execSQL("DROP TABLE ledger");
  db.execSQL("INSERT INTO profile VALUES(0,?)",new Object[]{"{\"aim\":\"personal\",\"journal\":{\"ledger\":{\"objectives\":{\"B1-0-0\":{\"id\":\"B1-0-0\",\"stage\":\"recalled\"}},\"lessons\":[{\"date\":\"2026-12-20\",\"completed\":true}],\"mistakes\":{\"tense\":{\"tag\":\"tense\",\"count\":2}}}}}".getBytes(StandardCharsets.UTF_8)});
  db.execSQL("INSERT INTO sessions VALUES('abc',111,?,?)",new Object[]{"{\"turns\":\"private\"}","{\"id\":\"abc\"}"});
  db.execSQL("INSERT INTO sessions VALUES('dec','1700000000000.6',?,?)",new Object[]{"{\"turns\":\"decimal\"}","{\"id\":\"dec\"}"});
  db.execSQL("INSERT INTO sessions VALUES('big',9007199254740993,?,?)",new Object[]{"{\"turns\":\"precise\"}","{\"id\":\"big\"}"});
  db.beginTransaction();migrated.onUpgrade(db,1,3);db.setTransactionSuccessful();db.endTransaction();
  var field=Journal.class.getDeclaredField("dataKey");field.setAccessible(true);field.set(migrated,null);
  String migLoaded=migrated.load();
  assert migLoaded.contains("personal")&&migLoaded.contains("B1-0-0")&&migLoaded.contains("2026-12-20")&&migLoaded.contains("tense");
  assert migrated.session("abc").contains("private");
  try(var c=db.rawQuery("SELECT COUNT(*) FROM ledger",null)){
   assert c.moveToFirst()&&Integer.parseInt(c.getString(0))==3;
  }
  assert migrated.session("dec").contains("decimal")&&migrated.session("big").contains("precise");
  try(var c=db.rawQuery("SELECT stamp FROM sessions WHERE id='dec'",null)){
   assert c.moveToFirst()&&Long.parseLong(c.getString(0))==1700000000001L;
  }
  try(var c=db.rawQuery("SELECT stamp FROM sessions WHERE id='big'",null)){
   assert c.moveToFirst()&&Long.parseLong(c.getString(0))==9007199254740993L;
  }
  try(var c=db.rawQuery("SELECT data FROM sessions WHERE id='abc'",null)){
   assert c.moveToFirst()&&!new String(c.getBlob(0),StandardCharsets.UTF_8).contains("private");
  }
  // AAD tamper: swap ciphertext across rows and across columns.
  db.execSQL("UPDATE sessions SET data=(SELECT data FROM sessions WHERE id='dec') WHERE id='abc'");
  try{migrated.session("abc");throw new AssertionError();}catch(IllegalStateException expected){assert migrated.lastError().equals("auth_failed");}
  try{migrated.session("missing-id");throw new AssertionError();}catch(IllegalStateException expected){assert migrated.lastError().equals("session_missing");}
  db.execSQL("UPDATE sessions SET data=summary WHERE id='dec'");
  try{migrated.session("dec");throw new AssertionError();}catch(IllegalStateException expected){assert migrated.lastError().equals("auth_failed");}
  // Ledger AAD tamper: swap ciphertext across ledger keys.
  db.execSQL("UPDATE ledger SET data=(SELECT data FROM ledger WHERE k='l/2026-12-20') WHERE k='o/B1-0-0'");
  try{migrated.load();throw new AssertionError();}catch(IllegalStateException expected){assert migrated.lastError().equals("auth_failed");}
  Path old=Path.of("learning.json");Files.writeString(old,"legacy");
  assert j.load().equals("legacy");
  assert j.load(true).equals("legacy");
  String large="é".repeat(70000);
  String meta="{\"version\":1,\"aim\":\""+large+"\",\"allowCredits\":true,\"log\":[]}";
  assert !j.commit(meta,"[[1]]","[]",0);
  assert j.lastError().equals("commit_failed");
  assert j.load().equals("legacy");
  assert !j.stage("not-json",true);
  assert j.lastError().equals("stage_failed");
  assert j.stage(change("one",1,"dialogue"),true);
  assert j.lastError().equals("");
  assert j.stage(change("two",2,"other"),false);
  // Staging isolation: staged rows must not be visible before commit.
  assert j.loadPage(10,0).equals("[]");
  assert j.commit(meta,"[]","[]",2);
  assert j.lastError().equals("");
  assert !Files.exists(old);
  assert json(j.load()).get("aim").getAsString().equals(large);
  var header=json(j.load(true));
  assert header.get("indexed").getAsBoolean()&&!header.has("log");
  assert header.get("aim").getAsString().equals(large);
  assert j.loadPage(1,0).contains("two")&&!j.loadPage(1,0).contains("one");
  assert j.loadPage(1,-5).contains("two")&&!j.loadPage(1,-5).contains("one");
  assert j.loadPage(0,0).equals("[]")&&j.loadPage(-2,0).equals("[]");
  assert j.loadPage(1,1).contains("one")&&!j.loadPage(1,1).contains("dialogue");
  assert j.loadPage(1,2).equals("[]");
  assert j.loadPage(5,999).equals("[]");
  assert !j.load().contains("dialogue");
  assert json(j.load()).getAsJsonArray("log").get(0).getAsJsonObject().get("id").getAsString().equals("two");
  assert j.session("one").contains("dialogue");
  assert j.stage(change("three",3,"staged"),true);
  assert j.loadPage(10,0).contains("one")&&!j.loadPage(10,0).contains("three");
  assert !j.commit("{}","[]","[\"one\"]",0);
  assert j.lastError().equals("count_mismatch");
  assert j.stage(change("three",3,"staged"),true);
  assert !j.commit("{}","[[0]]","[\"one\"]",1);
  assert j.lastError().equals("commit_failed");
  assert j.load().contains("one")&&!j.load().contains("three");
  assert j.session("one").contains("dialogue");
  String metaWithLedger="{\"version\":1,\"aim\":\""+large+"\",\"allowCredits\":true,\"journal\":{\"ledger\":{\"objectives\":{\"A1-0-0\":{\"id\":\"A1-0-0\",\"stage\":\"introduced\"}},\"lessons\":[{\"date\":\"2026-12-22\",\"completed\":true},{\"date\":\"2026-12-21\",\"completed\":false}],\"mistakes\":{}}},\"log\":[]}";
  assert j.commit(metaWithLedger,change("one",1,"amended"),"[\"two\"]",0);
  assert j.lastError().equals("");
  assert j.session("one").contains("amended");
  String loadedLedger=j.load();
  assert !loadedLedger.contains("two")&&loadedLedger.contains("A1-0-0")&&loadedLedger.contains("2026-12-22")&&loadedLedger.contains("2026-12-21");
  assert json(j.load(true)).getAsJsonObject("journal").getAsJsonObject("ledger").getAsJsonArray("lessons").get(0).getAsJsonObject().get("date").getAsString().equals("2026-12-22");
  byte[] plain=Archive.encode(j::export,null);
  String text=new String(plain,StandardCharsets.UTF_8);
  assert text.contains("amended")&&text.contains("A1-0-0")&&!text.contains("\"keep\":true")&&!text.contains("\"audio\":true");
  assert !text.contains("\"allowCredits\":true")&&!text.contains("indexed");
  char[] secret=password();
  byte[] data=Archive.encode(j::export,secret);
  assert secret[0]==0&&Archive.encrypted(data)&&!Archive.encrypted(plain);
  assert !Arrays.equals(data,Archive.encode(j::export,password()));
  assert Archive.open(data,password()).equals(text);
  try{Archive.open(data,"other secret".toCharArray());throw new AssertionError();}catch(javax.crypto.AEADBadTagException expected){}
  data[data.length-1]^=1;
  try{Archive.open(data,password());throw new AssertionError();}catch(javax.crypto.AEADBadTagException expected){}
  try{Archive.read(new ByteArrayInputStream(plain),100);throw new AssertionError();}catch(IOException expected){}
  String big="Practice today. ".repeat(850000);
  assert Archive.open(Archive.encode(w->w.write(big),password()),password()).equals(big);
  j.close();
  System.out.println("PASS: SQLite migration, rollback, upsert, lazy loading and cleartext exclusions. Encrypted backup passed large round trip, wrong password and tamper checks.");
 }
}'''
}
with tempfile.TemporaryDirectory(dir=root/'build') as directory:
    d=Path(directory)
    for name,content in sources.items():
        p=d/name
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_text(content,encoding='utf8')
    ext='.exe' if os.name=='nt' else ''
    subprocess.run([jdk/('javac'+ext),'-encoding','UTF-8','-cp',gson,'-d',d,java/'Journal.java',java/'Archive.java',*d.rglob('*.java')],check=True)
    subprocess.run([jdk/('java'+ext),'-Dpython='+sys.executable,'-ea','-cp',str(d)+os.pathsep+str(gson),'app.cadence.coach.Probe'],cwd=d,timeout=60,check=True)
