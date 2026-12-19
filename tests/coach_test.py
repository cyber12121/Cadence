"""Exercise the production Coach using in-process HTTPS and a host org.json shim."""
from pathlib import Path
import os, tempfile, subprocess

root = Path(__file__).resolve().parents[1]
jdk = Path(os.environ['JAVA_HOME'])/'bin'
sdk = Path(os.environ.get('ANDROID_HOME') or os.environ['ANDROID_SDK_ROOT'])
gson = next((sdk/'cmdline-tools').rglob('gson-*.jar'),None)
if not gson:
    cache=Path(os.environ.get('GRADLE_USER_HOME',Path.home()/'.gradle'))
    gson=next((cache/'wrapper/dists').glob('gradle-*/**/lib/gson-*.jar'),None)
if not gson:
    raise SystemExit("Install Android SDK command-line tools (for the host test's Gson library).")
sources = {
'android/util/Base64.java':'''package android.util;
public class Base64 {
 public static final int NO_WRAP=2;
 public static String encodeToString(byte[] data,int flags){return java.util.Base64.getEncoder().encodeToString(data);}
}''',
'Take.java':'''package app.cadence.coach;
class Take {static final int RATE=16000; static byte[] header(int n){return new byte[44];}}''',
'org/json/JSONObject.java':'''package org.json;
import com.google.gson.*;
public class JSONObject {
 final JsonObject o;
 public JSONObject(){o=new JsonObject();}
 public JSONObject(String text){o=JsonParser.parseString(text).getAsJsonObject();}
 public JSONObject put(String key,Object value){
  if(value instanceof JSONObject)o.add(key,((JSONObject)value).o);
  else if(value instanceof JSONArray)o.add(key,((JSONArray)value).a);
  else o.add(key,new Gson().toJsonTree(value));
  return this;
 }
 public String toString(){return o.toString();}
 public String getString(String k){return o.get(k).getAsString();}
 public Object opt(String k){return new Gson().fromJson(o.get(k),Object.class);}
 public String optString(String k){return optString(k,"");}
 public String optString(String k,String d){return o.has(k)?getString(k):d;}
 public boolean optBoolean(String k){return Boolean.TRUE.equals(opt(k));}
 public JSONObject getJSONObject(String k){return new JSONObject(o.get(k).toString());}
 public JSONArray getJSONArray(String k){return new JSONArray(o.getAsJsonArray(k));}
 public JSONArray optJSONArray(String k){return o.has(k)?getJSONArray(k):null;}
}''',
'org/json/JSONArray.java':'''package org.json;
import com.google.gson.*;
public class JSONArray {
 final JsonArray a;
 public JSONArray(){a=new JsonArray();}
 public JSONArray(JsonArray value){a=value;}
 public JSONArray put(JSONObject value){a.add(value.o);return this;}
 public String toString(){return a.toString();}
 public int length(){return a.size();}
 public JSONObject getJSONObject(int i){return new JSONObject(a.get(i).toString());}
}''',
'Probe.java':r'''package app.cadence.coach;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.cert.Certificate;
import javax.net.ssl.HttpsURLConnection;
import java.util.concurrent.CancellationException;
public class Probe {
 static int status=200,count=0;
 static String reply="OK",reason="stop";
 static JSONObject sent;
 static boolean nvidia=true;
 static String expected="nvidia/nemotron-3-ultra-550b-a55b",mock,path;
 static boolean google;static String freeId="openrouter/free";
 static class Endpoint extends HttpsURLConnection {
  ByteArrayOutputStream body=new ByteArrayOutputStream();
  Endpoint(URL u){super(u);}
  public void connect(){} public void disconnect(){} public boolean usingProxy(){return false;}
  public String getCipherSuite(){return null;}
  public Certificate[] getLocalCertificates(){return null;}
  public Certificate[] getServerCertificates(){return null;}
  public OutputStream getOutputStream(){return body;}
  public int getResponseCode(){
   count++;
   if(mock!=null){
    assert url.toString().equals(path)&&!getInstanceFollowRedirects();
    if(google){
     assert "fake-google".equals(getRequestProperty("x-goog-api-key"));
     assert getRequestProperty("Authorization")==null;
    }else assert getRequestProperty("Authorization").equals(nvidia?"Bearer fake-nv":"Bearer fake-or");
    if(getRequestMethod().equals("GET"))assert body.size()==0;
    else {
     sent=new JSONObject(new String(body.toByteArray(),StandardCharsets.UTF_8));
     assert sent.toString().contains("audio/wav")||sent.toString().contains("hello there")||sent.toString().contains("It was snowing.");
     assert !sent.toString().contains("hidden")&&!sent.toString().contains("fake-");
    }
    return 200;
   }
   assert getRequestMethod().equals("POST")&&!getInstanceFollowRedirects();
   assert url.toString().equals(nvidia?"https://integrate.api.nvidia.com/v1/chat/completions":"https://openrouter.ai/api/v1/chat/completions");
   assert getRequestProperty("Authorization").equals("Bearer "+(nvidia?"fake-nv":"fake-or"));
   sent=new JSONObject(new String(body.toByteArray(),StandardCharsets.UTF_8));
   assert sent.getString("model").equals(nvidia?expected:freeId);
   assert !sent.toString().contains("hidden")&&!sent.toString().contains("fake-");
   if(nvidia){
    if(expected.startsWith("nvidia/"))assert sent.getJSONObject("chat_template_kwargs").opt("enable_thinking").equals(false);
    else assert !sent.toString().contains("chat_template_kwargs");
   }
   else{
    JSONObject price=sent.getJSONObject("provider").getJSONObject("max_price");
    assert price.getString("prompt").equals("0")&&price.getString("completion").equals("0");
   }
   return status;
  }
  public InputStream getInputStream(){
   if(mock!=null){
    String value=mock;
    if(path.endsWith("pageSize=1000")){
     path+="&pageToken=more%2B";
     mock="{\"models\":[{\"name\":\"models/gemini-text\",\"supportedGenerationMethods\":[\"generateContent\"]}]}";
    }
    return new ByteArrayInputStream(value.getBytes(StandardCharsets.UTF_8));
   }
   JSONObject result=new JSONObject().put("choices",new JSONArray().put(new JSONObject()
      .put("message",new JSONObject().put("content",reply)).put("finish_reason",reason)));
   return new ByteArrayInputStream(result.toString().getBytes(StandardCharsets.UTF_8));
  }
 }
 public static void main(String[] args)throws Exception{
  URL.setURLStreamHandlerFactory(protocol->new URLStreamHandler(){
   protected URLConnection openConnection(URL u){return new Endpoint(u);}
  });
  Coach c=new Coach(Coach.Service.NVIDIA,"fake-nv","",s->{});
  c.test();
  assert sent.getJSONArray("messages").getJSONObject(1).getString("content").equals("Connection check");
  String sample="Learner: It was snowing.\nPartner: Really?";
  JSONObject job=new JSONObject().put("text",sample).put("key","hidden").put("audio","hidden");
  reply="<think>{}</think>\n{\"usable\":true,\"strength\":\"Good\",\"focus\":\"Pace\",\"drill\":\"Say more\"}";
  assert c.review(job).getString("drill").equals("Say more");
  assert sent.getJSONArray("messages").length()==2;
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.REVIEW_INSTRUCTION);
  assert Coach.REVIEW_INSTRUCTION.contains("up to 3 distinct genuine errors")&&Coach.REVIEW_INSTRUCTION.contains("Recommend 3 useful words");
  assert Coach.REVIEW_INSTRUCTION.contains("one level above")&&Coach.REVIEW_INSTRUCTION.contains("conversational in b1")&&Coach.REVIEW_INSTRUCTION.contains("Never infer pronunciation");
  assert sent.getJSONArray("messages").getJSONObject(1).getString("content").equals(sample);
  c.review(new JSONObject().put("text","{}").put("weekly",true));
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.WEEKLY_INSTRUCTION);
  c.review(new JSONObject().put("text",sample).put("day20",true));
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.DAY_INSTRUCTION);
  assert c.review(new JSONObject().put("text",sample).put("grammar23",true)).getString("focus").equals("Pace");
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.GRAMMAR_REVIEW_INSTRUCTION);
  assert Coach.GRAMMAR_REVIEW_INSTRUCTION.contains("GRAMMAR ONLY")&&Coach.GRAMMAR_REVIEW_INSTRUCTION.contains("grammarOnly");
  String previousReply=reply;
  reply=new JSONObject().put("phrases",new JSONArray().put(new JSONObject().put("phrase","heavy snow").put("example","Heavy snow fell."))).toString();
  assert c.review(new JSONObject().put("text","It was snowing.").put("vocabulary22",true)).getJSONArray("phrases").length()==1;
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.VOCAB_INSTRUCTION);
  reply=previousReply;
  for(int err:new int[]{401,403,402,429,500,307}){
   status=err;
   int before=count;
   try{c.review(job);throw new AssertionError("Unexpected success");}
   catch(Coach.Issue e){assert count==before+1;assert !e.getMessage().contains("fake-");}
  }
  status=200;
  for(String bad:new String[]{"","bad","{}","{\"usable\":true,\"focus\":\"missing fields\"}"}){
   reply=bad;
   try{c.review(job);throw new AssertionError("Bad response passed");}catch(Coach.Issue expected){}
  }
  reply="{\"usable\":false,\"focus\":\"Try a longer answer\"}";
  reason="length";
  try{c.review(job);throw new AssertionError("Truncated reply passed");}catch(Coach.Issue expected){}
  reason="stop";
  int before=count;
  c.cancel();
  try{c.review(job);throw new AssertionError("Cancelled request passed");}catch(CancellationException expected){}
  try{new Coach(Coach.Service.NVIDIA,"","",s->{}).review(job);throw new AssertionError("No key");}catch(Coach.Issue expected){}
  assert before==count;
  expected="vendor/other-chat";reply="Hello";
  Coach other=new Coach(Coach.Service.NVIDIA,"fake-nv",expected,s->{});
  assert other.probe("hello there").getString("answer").equals(reply);
  assert sent.getJSONArray("messages").getJSONObject(1).getString("content").equals("hello there");
  reply="{\"usable\":false,\"focus\":\"More speech\"}";
  other.review(job);
  path="https://integrate.api.nvidia.com/v1/models";
  mock="{\"data\":[{\"id\":\"vendor/other-chat\"},{\"id\":\"vendor/other-chat\"}]}";
  assert other.models().getJSONArray("rows").length()==1;
  google=true;
  Coach g=new Coach(Coach.Service.GOOGLE,"fake-google","gemini-text",s->{});
  path="https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000";
  mock="{\"models\":[{\"name\":\"models/gemini-voice\",\"supportedGenerationMethods\":[\"bidiGenerateContent\"]}],\"nextPageToken\":\"more+\"}";
  JSONArray list=g.models().getJSONArray("rows");
  assert list.length()==2&&list.getJSONObject(0).optBoolean("live")&&list.getJSONObject(1).optBoolean("text");
  path="https://generativelanguage.googleapis.com/v1beta/models/gemini-text:generateContent";
  mock="{\"candidates\":[{\"content\":{\"parts\":[{\"thought\":true,\"text\":\"private\"},{\"text\":\"Hi\"}]}}]}";
  assert g.probe("hello there").getString("answer").equals("Hi");
  mock="{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"{\\\"usable\\\":true,\\\"focus\\\":\\\"Tense\\\",\\\"strength\\\":\\\"Clear\\\",\\\"drill\\\":\\\"Try again\\\"}\"}]}}]}";
  assert g.review(job).getString("focus").equals("Tense");
  assert sent.getJSONObject("systemInstruction").getJSONArray("parts").getJSONObject(0).getString("text").equals(Coach.REVIEW_INSTRUCTION);
  assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text").equals(sample);
  mock="{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"{\\\"usable\\\":true,\\\"grammarOnly\\\":true,\\\"focus\\\":\\\"Past tense\\\",\\\"strength\\\":\\\"Clear\\\",\\\"drill\\\":\\\"Try again\\\"}\"}]}}]}";
  assert g.review(new JSONObject().put("text",sample).put("grammar23",true)).optBoolean("grammarOnly");
  assert sent.getJSONObject("systemInstruction").getJSONArray("parts").getJSONObject(0).getString("text").equals(Coach.GRAMMAR_REVIEW_INSTRUCTION);
  try{new Coach(Coach.Service.GOOGLE,"fake-google","../other",s->{}).probe("hello there");throw new AssertionError();}catch(Coach.Issue expected){}
  File recording=File.createTempFile("cadence-",".wav");
  try{
   try(DataOutputStream out=new DataOutputStream(new FileOutputStream(recording))){
    out.writeInt(0x52494646);out.write(new byte[32040]);
   }
   try{c.transcribe(recording,null);throw new AssertionError("wrong service");}catch(Coach.Issue expected){}
   String transcript=new JSONObject().put("transcript","I walk yesterday").put("sound","Stress walk.").toString();
   mock=new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",transcript)))))).toString();
   assert g.probeTranscription(new byte[32000]).getString("answer").equals("I walk yesterday");
   try{c.probeTranscription(new byte[32000]);throw new AssertionError();}catch(Coach.Issue expected){}
   JSONObject words=g.transcribe(recording,null);
   assert words.getString("text").equals("I walk yesterday");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(1).getJSONObject("inlineData").getString("mimeType").equals("audio/wav");

   JSONObject topicCtx=new JSONObject().put("mode","topic").put("level","B1").put("prompt","Plan vs improvise").put("goal","Everyday");
   String topicJson=new JSONObject().put("usable",true).put("transcript","Planning helps me focus.").put("strength","Clear view.")
    .put("focus","Give an example.").put("drill","Speak for 60s.")
    .put("levels",new JSONObject().put("fluency","B1").put("clarity","B1").put("accuracy","B1").put("range","B1").put("coherence","B1")).toString();
   mock=new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",topicJson)))))).toString();
   JSONObject topicOut=g.analyse(recording,new JSONObject().put("id","topic1").put("context",topicCtx),null);
   assert topicOut.optBoolean("usable")&&topicOut.getJSONObject("levels").getString("fluency").equals("B1");
   assert sent.getJSONObject("systemInstruction").getJSONArray("parts").getJSONObject(0).getString("text").contains("Analyse this speaking attempt");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text").contains("Plan vs improvise");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(1).getJSONObject("inlineData").getString("mimeType").equals("audio/wav");

   JSONObject liveCtx=new JSONObject().put("mode","live").put("level","B1").put("prompt","Work and stress")
    .put("esl_topic",new JSONObject().put("title","Work").put("category","Work, Education & Money").put("kind","topic"))
    .put("turns",new JSONArray().put(new JSONObject().put("speaker","Partner").put("text","Do you enjoy your work?")).put(new JSONObject().put("speaker","Learner").put("text","Yes, I work hard every day.")));
   String liveJson=new JSONObject().put("usable",true).put("transcript","Yes, I work hard every day.").put("strength","Clear reply.")
    .put("focus","Give an example.").put("drill","Explain a busy day.")
    .put("levels",new JSONObject().put("fluency","B1").put("clarity","B2").put("accuracy","B1").put("range","B1").put("coherence","B1").put("interaction","B1")).toString();
   mock=new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",liveJson)))))).toString();
   JSONObject liveOut=g.analyse(recording,new JSONObject().put("id","live1").put("context",liveCtx),null);
   assert liveOut.optBoolean("usable")&&liveOut.getJSONObject("levels").getString("interaction").equals("B1")&&liveOut.getJSONObject("levels").getString("fluency").equals("B1");
   assert sent.getJSONObject("systemInstruction").getJSONArray("parts").getJSONObject(0).getString("text").contains("conversation turns (Partner and Learner)");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text").contains("Work, Education & Money");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(1).getJSONObject("inlineData").getString("mimeType").equals("audio/wav");

   JSONObject shadowCtx=new JSONObject().put("mode","shadow").put("level","B1").put("text","The ship carried six sheep.");
   String shadowJson=new JSONObject().put("usable",true).put("heard_transcript","The ship carried six sheep.")
    .put("strength","Clear consonant endings.").put("chunk_drill","six SHEEP slowly").put("overall_score",88).put("confidence","medium")
    .put("targets",new JSONArray().put(new JSONObject().put("word","sheep").put("observed","short vowel").put("target_sound_or_stress","/i:/ long vowel").put("drill","six sheep"))).toString();
   mock=new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",shadowJson)))))).toString();
   JSONObject shadowOut=g.analyse(recording,new JSONObject().put("id","shadow1").put("context",shadowCtx),null);
   assert shadowOut.optBoolean("usable")&&shadowOut.getString("heard_transcript").equals("The ship carried six sheep.");
   assert shadowOut.opt("overall_score")==null;
   assert sent.getJSONObject("systemInstruction").getJSONArray("parts").getJSONObject(0).getString("text").equals(Coach.SHADOW_INSTRUCTION);
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text").contains("The ship carried six sheep.");
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(1).getJSONObject("inlineData").getString("mimeType").equals("audio/wav");

   shadowCtx.put("engine_scores",new JSONObject().put("overall_score",82));
   shadowOut=g.analyse(recording,new JSONObject().put("id","shadow2").put("context",shadowCtx),null);
   assert Integer.valueOf(88).equals(((Number)shadowOut.opt("overall_score")).intValue());
   assert sent.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text").contains("engine_scores");

   mock=new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text","{\"usable\":false,\"focus\":\"record again\"}")))))).toString();
   JSONObject shadowBad=g.analyse(recording,new JSONObject().put("id","shadow3").put("context",shadowCtx),null);
   assert !shadowBad.optBoolean("usable")&&shadowBad.getString("focus").equals("record again");
  }finally{recording.delete();}
  mock=null;google=false;
  nvidia=false;
  Coach free=new Coach(Coach.Service.FREE,"fake-or","paid/injected",s->{});
  assert !free.review(job).optBoolean("usable");
  assert sent.getJSONArray("messages").getJSONObject(0).getString("content").equals(Coach.REVIEW_INSTRUCTION);
  freeId="vendor/test:free";
  Coach chosen=new Coach(Coach.Service.FREE,"fake-or",freeId,s->{});
  assert !chosen.review(job).optBoolean("usable");
  path="https://openrouter.ai/api/v1/models";
  mock="{\"data\":[{\"id\":\"vendor/test:free\"},{\"id\":\"vendor/paid\"},{\"id\":\"../bad:free\"}]}";
  JSONArray filtered=chosen.models().getJSONArray("rows");
  assert filtered.length()==1&&filtered.getJSONObject(0).getString("id").equals(freeId);
  System.out.println("PASS: text-only reviews, explicit Google WAV transcription, provider isolation, error handling, cancellation and free routing");
 }
}'''
}
with tempfile.TemporaryDirectory(dir=root/'build') as directory:
    d=Path(directory)
    for name,contents in sources.items():
        path=d/name
        path.parent.mkdir(exist_ok=True,parents=True)
        path.write_text(contents,encoding='utf8')
    suffix='.exe' if os.name=='nt' else ''
    subprocess.run([jdk/('javac'+suffix),'-encoding','UTF-8','-cp',gson,'-d',d,
                    root/'app/src/main/java/app/cadence/coach/Coach.java',root/'app/src/main/java/app/cadence/coach/VoiceArchive.java',*d.rglob('*.java')],check=True)
    subprocess.run([jdk/('java'+suffix),'-ea','-cp',str(d)+os.pathsep+str(gson),
                    'app.cadence.coach.Probe'],check=True,timeout=20)
