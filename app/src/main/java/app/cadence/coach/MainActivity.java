package app.cadence.coach;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.content.res.Configuration;
import android.media.MediaPlayer;
import android.media.AudioFocusRequest;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.net.Uri;
import android.os.*;
import android.security.keystore.*;
import android.speech.tts.TextToSpeech;
import android.text.InputType;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

public final class MainActivity extends CadenceHost {
    static final String HOST="cadence.invalid", KEY="cadence-key-v1";
    private FrameLayout holder;
    private int learnerSlot, pendingReminder=-1;
    private Context learner;
    private boolean listeningForRoute;
    private final BroadcastReceiver noisyRoute=new BroadcastReceiver(){
        @Override public void onReceive(Context context,Intent intent){
            if(!AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction()))return;
            boolean wasPlaying=player!=null;
            silence();
            if(wasPlaying)send("playEnd",true);
            if(live!=null){
                int id=live.id;
                endLive();
                liveEvent(id,"error","Headset disconnected. Check the audio route before calling again.");
            }
        }
    };
    private final java.util.concurrent.atomic.AtomicInteger workerSeq=new java.util.concurrent.atomic.AtomicInteger(1);
    private final ExecutorService workers=Executors.newFixedThreadPool(3,r->{
        Thread t=new Thread(r,"cadence-worker-"+workerSeq.getAndIncrement());
        t.setDaemon(true);
        return t;
    });
    private boolean submitWorker(Runnable task){
        if(dead||workers.isShutdown())return false;
        try{workers.execute(task);return true;}
        catch(java.util.concurrent.RejectedExecutionException ignored){return false;}
    }
    private Runnable unregisterBack;
    private volatile String offlineVoices="[]";
        private final Map<String,android.speech.tts.Voice> installed=new HashMap<>();
        private String defaultEnglish="";
        private void loadVoices(){
            try{
                android.speech.tts.Voice original=tts.getVoice();
                if(original!=null)defaultEnglish=original.getName();
                JSONArray names=new JSONArray();
                Set<android.speech.tts.Voice> all=tts.getVoices();
                if(all==null)return;
                for(android.speech.tts.Voice voice:all){
                    if(!"en".equals(voice.getLocale().getLanguage())||voice.isNetworkConnectionRequired())continue;
                    if(voice.getFeatures()!=null&&voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))continue;
                    installed.put(voice.getName(),voice);
                    names.put(new JSONObject().put("id",voice.getName()).put("region",voice.getLocale().toLanguageTag()).put("quality",voice.getQuality()));
                }
                offlineVoices=names.toString();
            }catch(Exception ignored){}
        }
        private void readExercise(JSONObject x)throws JSONException{
            String token=x.optString("utterance","");
            if(!token.matches("exam-[0-9a-f]{32}"))token="lesson";
            float rate=(float)Math.max(.5,Math.min(1.5,x.optDouble("rate",.93)));
            String ref=x.optString("reference39","");
            boolean wantPitch=x.optBoolean("offline31")&&ref.matches("[0-9a-f]{32}");
            if(wantPitch)token="pitch-"+ref+"-"+java.util.UUID.randomUUID();
            final String text=x.getString("text");
            final String reader=x.optString("reader","");
            final boolean offline31=x.optBoolean("offline31");
            if(piper!=null&&piper.isReadyToSpeak()){
                final String finalToken=token;
                if(!requestPlaybackFocus()){
                    if(finalToken.startsWith("exam-"))send("paperError",finalToken);
                    return;
                }
                final AudioFocusRequest piperFocus=playbackFocus;
                final int[] genHolder=new int[1];
                genHolder[0]=piper.speak(text,rate,finalToken,wantPitch,(id,ok,pcm,hz)->{
                    runOnUiThread(()->{
                        if(playbackFocus!=piperFocus)return;
                        abandonPlaybackFocus();
                        if(!ok&&!dead&&foreground&&take==null&&live==null&&piper!=null&&!piper.wasCancelled(genHolder[0])){
                            speakWithAndroidTts(text,reader,rate,offline31,finalToken);
                            return;
                        }
                        if(id!=null&&id.startsWith("exam-"))send(ok?"paperDone":"paperError",id);
                    });
                    if(ok&&pcm!=null&&hz>0&&id!=null&&id.startsWith("pitch-")){
                        submitWorker(()->{
                            try{
                                int[] pitch=Delivery39.contour(Delivery39.mono16(pcm,hz));
                                send("reference39",new JSONObject().put("id",id.substring(6,38))
                                    .put("pitch",new org.json.JSONArray(pitch)));
                            }catch(Exception ignored){}
                        });
                    }
                });
                return;
            }
            speakWithAndroidTts(text,reader,rate,offline31,token);
        }
        private void speakWithAndroidTts(String text,String reader,float rate,boolean offline31,String token){
            if(!ttsReady){if(token.startsWith("exam-"))send("paperError",token);warn("Enable an English voice in Android text-to-speech settings.");return;}
            if(live==null){
                AudioManager manager=getSystemService(AudioManager.class);
                if(manager!=null&&manager.getMode()==AudioManager.MODE_IN_COMMUNICATION){
                    try{manager.setMode(AudioManager.MODE_NORMAL);}catch(RuntimeException ignored){}
                }
            }
            tts.setAudioAttributes(speechAttributes());
            android.speech.tts.Voice voice=installed.get(reader);
            if(voice==null&&offline31){
                for(android.speech.tts.Voice candidate:installed.values())
                    if(voice==null||candidate.getQuality()>voice.getQuality())voice=candidate;
            }
            if(voice==null)voice=installed.get(defaultEnglish);
            if(voice==null||tts.setVoice(voice)!=TextToSpeech.SUCCESS){
                if(offline31||tts.setLanguage(Locale.US)<0){if(token.startsWith("exam-"))send("paperError",token);warn("Install an English voice in Android speech settings.");return;}
            }
            if(!requestPlaybackFocus()){
                if(token.startsWith("exam-"))send("paperError",token);
                warn("Audio is in use by another app.");return;
            }
            if("lesson".equals(token))token="lesson-"+UUID.randomUUID();
            ttsFocusId=token;
            tts.setSpeechRate(rate);
            if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,token)==TextToSpeech.ERROR){
                abandonPlaybackFocus();
                if(token.startsWith("exam-"))send("paperError",token);
                warn("Unable to play this example. Check your Android speech settings.");
            }
        }
        WebView web; TextToSpeech tts; boolean ttsReady;volatile boolean foreground;
        PiperTts piper;
    MediaPlayer player;
    volatile Take take;
    volatile Coach coach;
    volatile String googleToken="",nvidiaToken="",opencodeToken="";
    private String themePref="system";
    LiveSession live;
    int pendingLive;
    volatile boolean dead;
    Journal store;
    AutoBackup automatic;
    private String pendingSeal;
    private final Runnable refreshBackup=()->send("backupStatus",true);
    byte[] pendingBackup;
    volatile String imported;
    int wantedSeconds;
    private String wantedCaptureVad="";
    private boolean wantedAutoFinish;
    // Never read the clipboard. An explicit Android text share opens an unsaved preview.
    private final java.util.concurrent.atomic.AtomicReference<String> sharedFeedback=
        new java.util.concurrent.atomic.AtomicReference<>("");
    private boolean acceptFeedback(Intent intent){
        if(intent==null||!Intent.ACTION_SEND.equals(intent.getAction())||
           (intent.getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0)return false;
        String type=intent.getType();
        if(type==null)return false;
        int semi=type.indexOf(';');
        if(semi>=0)type=type.substring(0,semi);
        if(!"text/plain".equals(type.trim().toLowerCase(Locale.ROOT)))return false;
        try{
            CharSequence value=intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if(value==null||value.length()==0)return false;
            if(value.length()>24000){
                Toast.makeText(this,"Share up to 24,000 characters at a time.",Toast.LENGTH_LONG).show();
                return false;
            }
            if(!sharedFeedback.compareAndSet("",value.toString())){
                Toast.makeText(this,"Previous shared text is still waiting to be imported.",Toast.LENGTH_LONG).show();
                return false;
            }
            return true;
        }catch(RuntimeException invalid){return false;}
    }
    private final java.util.concurrent.atomic.AtomicBoolean practiceRequested = new java.util.concurrent.atomic.AtomicBoolean();
    private boolean requestPractice(Intent intent){
        if(intent==null || !PracticeWidget.OPEN.equals(intent.getAction()) ||
           (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0)return false;
        practiceRequested.set(true);
        return true;
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(requestPractice(intent)){send("widgetPractice",true);return;}
        if(acceptFeedback(intent))send("sharedFeedback",true);
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        if(state==null&&!requestPractice(getIntent()))acceptFeedback(getIntent());
        learnerSlot=0;
        learner=LearnerSpace.forSlot(this,0);
        automatic=AutoBackup.get(learner,learnerSlot);
        store=automatic.journal;
        automatic.observer=refreshBackup;
        List<String> failedKeys=new ArrayList<>();
        if(prefs().contains("cipher")||prefs().contains("iv"))prefs().edit().remove("cipher").remove("iv").apply();
        themePref=prefs().getString("theme","system");
        if(!"light".equals(themePref)&&!"dark".equals(themePref))themePref="system";
        googleToken=unlockSaved("google-","Google AI Studio",failedKeys);
        nvidiaToken=unlockSaved("nvidia-","NVIDIA",failedKeys);
        opencodeToken=unlockSaved("opencode-","OpenCode",failedKeys);
        if(!failedKeys.isEmpty()){
            String msg=failedKeys.size()==1
                ?"Could not unlock your saved "+failedKeys.get(0)+" API key. Please add it again."
                :"Could not unlock saved API keys ("+android.text.TextUtils.join(", ",failedKeys)+"). Please add them again.";
            Toast.makeText(this,msg,Toast.LENGTH_LONG).show();
        }
        holder=new FrameLayout(this);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            holder.setOnApplyWindowInsetsListener((v,i)->{
                android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;
            });
        }
        setContentView(holder);
        if(Build.VERSION.SDK_INT>=33){
            android.window.OnBackInvokedDispatcher dispatcher=getOnBackInvokedDispatcher();
            android.window.OnBackInvokedCallback callback=this::navigateBack;
            dispatcher.registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,callback);
            unregisterBack=()->dispatcher.unregisterOnBackInvokedCallback(callback);
        }
        piper=new PiperTts(this,()->send("piperStatus",true));
        piper.ensureBundledVoiceAsync();
        initWebView();
        tts=new TextToSpeech(this,status->runOnUiThread(()->{
            if(!dead&&status==TextToSpeech.SUCCESS&&tts!=null){
                tts.setAudioAttributes(speechAttributes());
                ttsReady=tts.setLanguage(Locale.US)>=0;
                if(ttsReady){
                    tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener(){
                        // Only capture PCM from explicit offline shadowing reference playback.
                        private String active;
                        private int rate;
                        private java.io.ByteArrayOutputStream reference;
                        public synchronized void onBeginSynthesis(String id,int hz,int format,int channels){
                            if(id==null||!id.startsWith("pitch-"))return;
                            active=id;rate=hz;
                            reference=channels==1&&format==android.media.AudioFormat.ENCODING_PCM_16BIT?
                                    new java.io.ByteArrayOutputStream():null;
                        }
                        public synchronized void onAudioAvailable(String id,byte[] audio){
                            if(reference==null||!active.equals(id))return;
                            if(reference.size()+audio.length>3000000){reference=null;return;}
                            reference.write(audio,0,audio.length);
                        }
                        public void onStart(String id){}
                        public void onDone(String id){finish(id,true);}
                        public void onError(String id){finish(id,false);}
                        public void onStop(String id,boolean interrupted){finish(id,false);}
                        private synchronized void finish(String id,boolean ok){
                            runOnUiThread(()->{if(id!=null&&id.equals(ttsFocusId))abandonPlaybackFocus();});
                            if(id!=null&&id.equals(active)){
                                final int hz=rate;
                                final byte[] bytes=reference!=null&&ok?reference.toByteArray():null;
                                active=null;reference=null;
                                if(bytes!=null){
                                    submitWorker(()->{
                                        try{
                                            int[] pitch=Delivery39.contour(Delivery39.mono16(bytes,hz));
                                            send("reference39",new JSONObject().put("id",id.substring(6,38))
                                                .put("pitch",new org.json.JSONArray(pitch)));
                                        }catch(Exception ignored){}
                                    });
                                }
                            }
                            if(id!=null&&id.startsWith("exam-"))send(ok?"paperDone":"paperError",id);
                        }
                    });
                    loadVoices();
                }
            }
        }));
    }
    private void initWebView(){
        web=new WebView(this);
        attachCadence(holder,web);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);s.setDomStorageEnabled(false);
        CookieManager.getInstance().setAcceptCookie(false);
        applyTheme();
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
                Uri u=req.getUrl();String path=u.getPath();
                if(HOST.equals(u.getHost())&&"https".equals(u.getScheme())&&path!=null&&path.matches("/[a-z0-9_-]+\\.(html|js|css|woff2)")){
                    String mime=path.endsWith(".html")?"text/html":path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":"font/woff2";
                    try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(path.substring(1)));}catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Unavailable",null,new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean onRenderProcessGone(WebView w,RenderProcessGoneDetail detail){
                if(w!=web||dead)return true;
                holder.removeAllViews();
                w.removeJavascriptInterface("Surface21");
                w.removeJavascriptInterface("Device");
                w.destroy();
                web=null;
                initWebView();
                Toast.makeText(MainActivity.this,"Display recovered.",Toast.LENGTH_SHORT).show();
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"Device");
        web.loadUrl("https://"+HOST+"/index.html");
    }
    @Override public void onTrimMemory(int level){
        super.onTrimMemory(level);
        if(level>=TRIM_MEMORY_BACKGROUND)ZipaReader.release();
        if(web!=null&&level>=TRIM_MEMORY_RUNNING_LOW){
            web.clearCache(false);
        }
    }
    private boolean nightMode(){
        if("dark".equals(themePref))return true;
        if("light".equals(themePref))return false;
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    }
    private void applyTheme(){
        boolean dark=nightMode();
        int color=dark?Color.rgb(15,21,20):Color.rgb(245,247,245);
        holder.setBackgroundColor(color);
        web.setBackgroundColor(color);
        if(Build.VERSION.SDK_INT>=30){
            WindowInsetsController controller=getWindow().getInsetsController();
            int light=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if(controller!=null)controller.setSystemBarsAppearance(dark?0:light,light);
            return;
        }
        getWindow().setStatusBarColor(color);
        getWindow().setNavigationBarColor(color);
        int icons=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        View decor=getWindow().getDecorView();
        int flags=decor.getSystemUiVisibility();
        decor.setSystemUiVisibility(dark?flags&~icons:flags|icons);
    }
    @Override public void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        if(web==null)return;
        applyTheme();
        web.evaluateJavascript("window.setNight && window.setNight("+nightMode()+")",null);
    }
    SharedPreferences prefs(){return learner.getSharedPreferences("options",MODE_PRIVATE);}
    synchronized SecretKey master()throws Exception{
        KeyStore keys=KeyStore.getInstance("AndroidKeyStore");keys.load(null);
        if(keys.containsAlias(KEY))return (SecretKey)keys.getKey(KEY,null);
        KeyGenerator g=KeyGenerator.getInstance("AES","AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
          .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return g.generateKey();
    }
    private String unlockSaved(String prefix,String label,List<String> failed){
        if(prefs().getString(prefix+"cipher","").isEmpty())return "";
        try{return unlock(prefix);}
        catch(Exception e){failed.add(label);return "";}
    }
    String unlock(String prefix)throws Exception{
        String code=prefs().getString(prefix+"cipher","");
        if(code.isEmpty())return "";
        byte[] iv=Base64.decode(prefs().getString(prefix+"iv",""),Base64.NO_WRAP);
        byte[] data=Base64.decode(code,Base64.NO_WRAP);
        SecretKey key=master();
        byte[] aad=("Cadence/Key/"+prefix).getBytes(StandardCharsets.UTF_8);
        try{
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,iv));
            c.updateAAD(aad);
            return new String(c.doFinal(data),StandardCharsets.UTF_8);
        }catch(javax.crypto.AEADBadTagException legacy){
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,iv));
            return new String(c.doFinal(data),StandardCharsets.UTF_8);
        }
    }
    void setToken(String prefix,String value,boolean remember)throws Exception{
        boolean google="google-".equals(prefix),nvidia="nvidia-".equals(prefix),opencode="opencode-".equals(prefix);
        if(!google&&!nvidia&&!opencode)return;
        SharedPreferences.Editor e=prefs().edit().remove(prefix+"cipher").remove(prefix+"iv");
        if(remember&&!value.isEmpty()){
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE,master());
            c.updateAAD(("Cadence/Key/"+prefix).getBytes(StandardCharsets.UTF_8));
            e.putString(prefix+"cipher",Base64.encodeToString(c.doFinal(value.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP));
            e.putString(prefix+"iv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP));
        }
        if(!e.commit())throw new IOException();
        if(google)googleToken=value;
        else if(nvidia)nvidiaToken=value;
        else opencodeToken=value;
        send(google?"googleKey":nvidia?"nvidiaKey":"opencodeKey",!value.isEmpty());
    }
    void keyDialog(String prefix){
        boolean google="google-".equals(prefix),nvidia="nvidia-".equals(prefix),opencode="opencode-".equals(prefix);
        if(!google&&!nvidia&&!opencode)return;
        String provider=google?"Google AI Studio":nvidia?"NVIDIA":"OpenCode";
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        int d=(int)(20*getResources().getDisplayMetrics().density);box.setPadding(d,d/2,d,0);
        EditText input=new EditText(this);input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setHint(google?"Gemini API key":nvidia?"nvapi-…":"API key or public");
        input.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        CheckBox remember=new CheckBox(this);remember.setText("Remember on this device (encrypted)");
        box.addView(input);box.addView(remember);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Your "+provider+" key")
            .setMessage((google?"Use a free-tier AI Studio project for live speaking.":
                nvidia?"Use your NVIDIA developer key for text reviews.":
                "Use your OpenCode Zen API key for text reviews and vocab formatting (or enter public for free models).")+
                " Leave the box unticked for this session only.")
            .setView(box).setNegativeButton("Cancel",null).setPositiveButton("Use key",null).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            String k=input.getText().toString().trim();
            boolean ok=opencode?("public".equals(k)||(!k.startsWith("AIza")&&!k.startsWith("nvapi-")&&k.matches("[!-~]{10,300}"))):
                google?(!k.startsWith("sk-")&&!k.startsWith("nvapi-")&&k.matches("[!-~]{20,300}")):
                (k.startsWith("nvapi-")&&k.matches("[!-~]{20,300}"));
            if(!ok){
                input.setError("Enter a valid "+provider+" API key.");return;
            }
            try{setToken(prefix,k,remember.isChecked());input.setText("");dialog.dismiss();}
            catch(Exception ex){input.setError("Could not save. Try session-only mode.");}
        });
    }
    void send(String event,Object object){
        String payload=object instanceof String?JSONObject.quote((String)object):String.valueOf(object);
        String script=("window.nativeEvent && window.nativeEvent("+JSONObject.quote(event)+","+payload+")")
            .replace("\u2028","\\u2028").replace("\u2029","\\u2029");
        runOnUiThread(()->{if(!dead)web.evaluateJavascript(script,null);});
    }
    void warn(String text){send("error",text);}
    private volatile String voiceSet="";
    private volatile AudioBackup.Pending stagedVoices;
    private ArrayList<String> backupIds;
    private File voiceDirectory(){
        return voiceSet.isEmpty()?learner.getFilesDir():new File(learner.getFilesDir(),voiceSet);
    }
    private synchronized void forgetStagedVoices(){
        AudioBackup.Pending pending=stagedVoices;stagedVoices=null;
        if(pending!=null&&!pending.dir.getName().equals(voiceSet))pending.clear();
    }
    private void cleanVoices(){
        File[] all=learner.getFilesDir().listFiles();
        if(all==null)return;
        for(File f:all){
            String name=f.getName();
            if(name.matches("voices-[a-f0-9]{32}")&&!name.equals(voiceSet)){
                if(stagedVoices==null||!f.equals(stagedVoices.dir))new AudioBackup.Pending(f).clear();
            }else if(!voiceSet.isEmpty()&&name.matches("[a-f0-9]{32}[.]wav"))VoiceArchive.delete(f);
        }
    }
    File audio(String id){
        if(!id.matches("[0-9a-f]{32}"))throw new IllegalArgumentException();
        return new File(voiceDirectory(),id+".wav");
    }
    void keepAwake(boolean b){
        if(b)getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void analyseShadowZipa(String id){
        submitWorker(()->{
            try(VoiceArchive clip=new VoiceArchive(audio(id),master())){
                long maxBytes=60L*32000L;
                long avail=Math.max(0L,clip.length()-44L);
                if(avail<4000L){send("shadowIpa21",new JSONObject().put("id",id).put("issue","Recording too short. Speak for at least one second."));return;}
                int readLen=(int)Math.min(avail,maxBytes);
                byte[] samples=new byte[readLen];
                clip.seek(44);clip.readFully(samples,0,readLen);
                java.util.List<int[]> clips=new java.util.ArrayList<>();
                java.util.List<Object[]> units=new java.util.ArrayList<>();
                int snrDb=ZipaReader.estimateSnrDb(samples);
                ZipaReader.QualityCheck qc=ZipaReader.checkQuality(samples);
                if(qc.issues.contains("too_quiet")||qc.speechS<0.3){
                    send("shadowIpa21",new JSONObject().put("id",id).put("issue","Too quiet or mostly silence. Speak closer to the microphone and try again.").put("snrDb",snrDb));
                    return;
                }
                if(qc.issues.contains("clipped")&&qc.clippedShare>0.02){
                    send("shadowIpa21",new JSONObject().put("id",id).put("issue","Audio clipped. Hold the phone slightly further away and try again.").put("snrDb",snrDb));
                    return;
                }
                if(qc.issues.contains("too_noisy")&&qc.snrDb<6.0){
                    send("shadowIpa21",new JSONObject().put("id",id).put("issue","Too much background noise. Move to a quieter spot and try again.").put("snrDb",snrDb));
                    return;
                }
                ZipaFeatures.Decoded result=ZipaReader.readSentence(getAssets(),samples,clips,units);
                if(result.ipa.isEmpty()){
                    send("shadowIpa21",new JSONObject().put("id",id).put("issue","No clear speech sounds detected. Try again in a quiet room."));
                }else{
                    send("shadowIpa21",new JSONObject().put("id",id).put("ipa",result.ipa)
                        .put("clips",new org.json.JSONArray(clips)).put("units",new org.json.JSONArray(units))
                        .put("truncated",avail>maxBytes||result.truncated).put("snrDb",snrDb)
                        .put("qualityIssues",new org.json.JSONArray(qc.issues)));
                }
            }catch(Exception|LinkageError e){
                android.util.Log.e("Cadence","Offline ZIPA failed",e);
                String msg=e instanceof IOException?e.getMessage():"Offline ZIPA analysis is unavailable on this device.";
                try{send("shadowIpa21",new JSONObject().put("id",id).put("issue",msg!=null&&!msg.isEmpty()?msg:"Offline ZIPA analysis failed."));}
                catch(JSONException ignored){}
            }
        });
    }
    private void delivery39(String id){
        submitWorker(()->{
            try(VoiceArchive clip=new VoiceArchive(audio(id),master())){
                long bytes=clip.length()-44;
                if(bytes<1280||bytes>180L*32000)throw new IOException();
                byte[] samples=new byte[(int)bytes];
                clip.seek(44);clip.readFully(samples,0,samples.length);
                send("delivery39",new JSONObject().put("id",id).put("pitch",new org.json.JSONArray(Delivery39.contour(samples))));
            }catch(Exception unavailable){send("noDelivery39",id);}
        });
    }
    private void analysePhone(String id,int target){
        submitWorker(()->{
            try(VoiceArchive clip=new VoiceArchive(audio(id),master());InputStream bank=getAssets().open("phonemes.bin")){
                if(clip.length()>16*32000+44)throw new IOException();
                byte[] samples=new byte[(int)clip.length()-44];
                clip.seek(44);clip.readFully(samples,0,samples.length);
                PhonemeScore.Result result=PhonemeScore.score(samples,bank,target);
                String ipa="";
                java.util.List<Object[]> units=new java.util.ArrayList<>();
                int snrDb=ZipaReader.estimateSnrDb(samples);
                if(result.hasScore()){
                    try{
                        ZipaFeatures.Decoded decoded=ZipaReader.readWord(getAssets(),samples,units);
                        if(!decoded.truncated)ipa=decoded.ipa;
                    }
                    catch(Exception|LinkageError unavailable){android.util.Log.w("Cadence","ZIPA unavailable: "+unavailable.getClass().getSimpleName());}
                }
                send("phoneMatch21",new JSONObject().put("ipa",ipa).put("units",new org.json.JSONArray(units)).put("snrDb",snrDb).put("id",id).put("target",target).put("issue",result.issue)
                    .put("score",result.score).put("votes",result.agreement).put("start",result.start).put("end",result.end));
            }catch(Exception e){send("phoneFailure21",id);}
        });
    }
    private Uri selectedClip;
    private boolean clipPlaying;
    private void selectClip(){
        if(!foreground||take!=null||live!=null)return;
        selectedClip=null;
        Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*");
        try{startActivityForResult(pick,74);}
        catch(Exception ex){warn("Open an audio file with the Android document picker.");}
    }
    private AudioFocusRequest playbackFocus;
    private String ttsFocusId;
    private static AudioAttributes speechAttributes(){
        return new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }
    private boolean requestPlaybackFocus(){
        AudioManager manager=getSystemService(AudioManager.class);
        if(manager==null)return true;
        if(live==null&&manager.getMode()==AudioManager.MODE_IN_COMMUNICATION){
            try{manager.setMode(AudioManager.MODE_NORMAL);}catch(RuntimeException ignored){}
        }
        abandonPlaybackFocus();
        AudioFocusRequest request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
            .setAudioAttributes(speechAttributes())
            .setOnAudioFocusChangeListener(change->{
                if(change==AudioManager.AUDIOFOCUS_LOSS||change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT){
                    runOnUiThread(()->{
                        if(!dead&&live==null&&playbackFocus!=null)silence();
                    });
                }
            }).build();
        if(manager.requestAudioFocus(request)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED)return false;
        playbackFocus=request;
        return true;
    }
    private void abandonPlaybackFocus(){
        ttsFocusId=null;
        AudioFocusRequest prior=playbackFocus;
        playbackFocus=null;
        if(prior!=null){
            AudioManager manager=getSystemService(AudioManager.class);
            if(manager!=null)manager.abandonAudioFocusRequest(prior);
        }
    }
    private void playClip(){
        silence();
        if(selectedClip==null||!foreground||take!=null||live!=null){warn("Choose an audio clip again.");return;}
        try{
            player=new MediaPlayer();
            player.setAudioAttributes(speechAttributes());
            clipPlaying=true;
            player.setDataSource(this,selectedClip);
            player.setOnPreparedListener(m->{
                if(m!=player||!foreground||!clipPlaying)return;
                if(!requestPlaybackFocus()){silence();warn("Audio is in use by another app.");return;}
                try{m.start();send("clipPlaying",true);}
                catch(IllegalStateException e){silence();warn("Could not play the file.");}
            });
            player.setOnCompletionListener(m->{if(m==player)silence();});
            player.setOnErrorListener((m,a,b)->{
                if(m==player){silence();warn("Try a shorter audio clip in a supported format.");}
                return true;
            });
            player.prepareAsync();
        }catch(Exception e){silence();warn("Cannot play the selected audio file.");}
    }
    private String paperToken;
    private void paperEnd(MediaPlayer source,boolean ok){
        if(source!=player||paperToken==null)return;
        String token=paperToken;
        paperToken=null;
        silence();
        send(ok?"paperDone":"paperError",token);
    }
    private void playPaper(String clip,String token){
        silence();
        if(!foreground||!clip.matches("[0-3]-[0-5]-[0-3]")||!token.matches("exam-[0-9a-f]{32}")){
            send("paperError",token);return;
        }
        paperToken=token;
        try(android.content.res.AssetFileDescriptor fd=getAssets().openFd("listening/"+clip+".mp3")){
            player=new MediaPlayer();
            player.setAudioAttributes(speechAttributes());
            player.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
            player.setOnPreparedListener(m->{
                if(player!=m)return;
                if(!foreground){paperEnd(m,false);return;}
                if(!requestPlaybackFocus()){paperEnd(m,false);return;}
                try{m.start();}catch(IllegalStateException ex){paperEnd(m,false);}
            });
            player.setOnCompletionListener(m->paperEnd(m,true));
            player.setOnErrorListener((m,a,b)->{paperEnd(m,false);return true;});
            player.prepareAsync();
        }catch(Exception ex){paperEnd(player,false);}
    }
    EslInput eslInput;
    void silence(){
        if(eslInput!=null)eslInput.stop(true);
        playbackId="";
        if(clipPlaying){clipPlaying=false;send("clipPlaying",false);}
        if(paperToken!=null){send("paperError",paperToken);paperToken=null;}
        if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}
        if(piper!=null)piper.stop();
        if(tts!=null)tts.stop();
        abandonPlaybackFocus();
    }
    private CaptionStream captions;
    private boolean wantCaptions,finishingTake;
    private volatile int stream20;
    private String liveTapeId="";
    private VoiceTape tape;
    private void finishTake(){
        if(take==null||finishingTake)return;
        finishingTake=true;
        Take t=take;keepAwake(false);
        CaptionStream stream=captions;
        Runnable done=()->{
            take=null;captions=null;stream20=0;finishingTake=false;
            if(dead){t.file.delete();return;}
            send("stopped",stream==null?t.stats():stream.attach(t.stats()));
        };
        new Thread(()->{
            t.finish();
            runOnUiThread(()->{
                if(dead||stream==null)done.run();else stream.finish(done);
            });
        },"cadence-finalize").start();
    }
    private void askMicrophone(int requestCode,String why,Runnable onCancel){
        if(shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO)){
            new AlertDialog.Builder(this)
                .setTitle("Microphone access")
                .setMessage(why)
                .setPositiveButton("Continue",(d,w)->requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},requestCode))
                .setNegativeButton("Not now",(d,w)->{if(onCancel!=null)onCancel.run();})
                .setOnCancelListener(d->{if(onCancel!=null)onCancel.run();})
                .show();
            return;
        }
        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},requestCode);
    }
    private void micDenied(String why){
        new AlertDialog.Builder(this)
            .setTitle("Microphone access needed")
            .setMessage(why)
            .setPositiveButton("Open Settings",(d,w)->{
                try{
                    startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.fromParts("package",getPackageName(),null)));
                }catch(Exception ignored){
                    warn("Allow microphone access under Android Settings → Apps → Cadence → Permissions.");
                }
            })
            .setNegativeButton("Cancel",null)
            .show();
    }
    void record(int seconds,String captureVad,boolean autoFinish){
        if(take!=null||live!=null||pendingLive!=0){warn("Finish the active session before recording.");return;}
        if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
            wantedSeconds=seconds;wantedCaptureVad=captureVad;wantedAutoFinish=autoFinish;
            askMicrophone(31,"Cadence needs your microphone to record your spoken answers.",()->warn("Microphone access was cancelled."));return;
        }
        if(getFilesDir().getUsableSpace()<(long)Math.max(10,Math.min(seconds,1800))*20*Take.BLOCK*2+5_000_000L){
            warn("Not enough free storage to start recording. Free up space and try again.");return;
        }
        silence();
        try{
            boolean shadowing="shadowing".equals(captureVad);
            boolean focused=shadowing||"pronunciation".equals(captureVad);
            Take t=new Take(audio(UUID.randomUUID().toString().replace("-","")),seconds,
                focused?getAssets():null,shadowing,autoFinish);
            CaptionStream stream=wantCaptions&&CaptionStream.supported(this)?
                new CaptionStream(this,t.file.getName().replace(".wav","")):null;
            if(stream!=null)t.captions=stream::offer;
            else if(stream20>0){
                final int nonce=stream20;
                t.captions=bytes->{
                    if(stream20!=nonce||dead||!foreground)return;
                    try{send("pcm20",new JSONObject().put("id",nonce).put("data",Base64.encodeToString(bytes,Base64.NO_WRAP)));}
                    catch(JSONException ignored){}
                };
            }
            t.start();take=t;captions=stream;keepAwake(true);send("started",t.stats());
            if(stream!=null)stream.start();
        }catch(SecurityException e){warn("Android blocked microphone access. Check microphone permissions.");}
        catch(Exception e){
            android.util.Log.w("CadenceAudio","Capture start failed",e);
            warn("Microphone unavailable. Close other recording apps or disconnect the headset and retry.");
        }
    }
    private void reminder(int minute){
        if(minute>=0&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
            pendingReminder=minute;
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},33);
            return;
        }
        send("reminder31",PracticeReminder.configure(this,minute)?
            (minute<0?"Reminder off.":"Daily reminder saved."):"Check notification settings and try again.");
    }
    @Override public void onRequestPermissionsResult(int request,String[] perm,int[] result){
        super.onRequestPermissionsResult(request,perm,result);
        if(request==33){
            int value=pendingReminder;pendingReminder=-1;
            if(result.length>0&&result[0]==PackageManager.PERMISSION_GRANTED&&value>=0)reminder(value);
            else send("reminder31","Reminder unchanged. Allow notifications in Android Settings.");
            return;
        }
        if(request==32&&pendingLive!=0){
            if(result.length==0||result[0]!=PackageManager.PERMISSION_GRANTED){
                liveEvent(pendingLive,"error","Microphone access is required for live calls.");
                pendingLive=0;
                micDenied("Allow Microphone permission in Android Settings to use Gemini Live.");
            }else if(foreground)startPendingLive();
        }
        if(request==31){
            if(result.length>0&&result[0]==PackageManager.PERMISSION_GRANTED)record(wantedSeconds,wantedCaptureVad,wantedAutoFinish);
            else {warn("Microphone access was denied.");micDenied("Allow Microphone permission in Android Settings to record speaking exercises.");}
        }
    }
    void liveEvent(int id,String type,Object data){
        try{send("live",new JSONObject().put("id",id).put("type",type).put("data",data));}
        catch(JSONException ignored){}
    }
    void startPendingLive(){
        int id=pendingLive;pendingLive=0;
        beginLive(id,false);
    }
    private AudioFocusRequest liveFocus;
    private BroadcastReceiver noisyReceiver;
    private int savedAudioMode=AudioManager.MODE_NORMAL;
    private boolean audioModeChanged,commDeviceSet,speakerphoneChanged,savedSpeakerphone;
    private static boolean hasExternalAudioOutput(AudioManager manager){
        if(manager==null)return false;
        try{
            for(android.media.AudioDeviceInfo dev:manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)){
                int t=dev.getType();
                if(t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADSET
                    ||t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADPHONES
                    ||t==android.media.AudioDeviceInfo.TYPE_USB_HEADSET
                    ||t==android.media.AudioDeviceInfo.TYPE_USB_DEVICE
                    ||t==android.media.AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                    ||t==android.media.AudioDeviceInfo.TYPE_BLUETOOTH_A2DP
                    ||t==android.media.AudioDeviceInfo.TYPE_BLE_HEADSET
                    ||t==android.media.AudioDeviceInfo.TYPE_BLE_SPEAKER){
                    return true;
                }
            }
        }catch(RuntimeException ignored){}
        return false;
    }
    private boolean focusForLive(int id){
        AudioManager manager=getSystemService(AudioManager.class);
        if(manager==null)return false;
        AudioFocusRequest request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setWillPauseWhenDucked(true)
            .setOnAudioFocusChangeListener(change->{
                if(change>=0||dead||live==null||live.id!=id)return;
                endLive();
                liveEvent(id,"error","Another app needed audio. Review the available captions before starting a new call.");
            }).build();
        if(manager.requestAudioFocus(request)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED)return false;
        liveFocus=request;
        try{
            savedAudioMode=manager.getMode();
            manager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            audioModeChanged=true;
        }catch(RuntimeException e){android.util.Log.w("CadenceAudio","Communication mode unavailable",e);}
        if(Build.VERSION.SDK_INT>=31){
            try{
                android.media.AudioDeviceInfo preferred=null;
                android.media.AudioDeviceInfo builtinSpeaker=null;
                for(android.media.AudioDeviceInfo dev:manager.getAvailableCommunicationDevices()){
                    int t=dev.getType();
                    if(t==android.media.AudioDeviceInfo.TYPE_BUILTIN_SPEAKER){
                        builtinSpeaker=dev;
                    }else if(t==android.media.AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                        ||t==android.media.AudioDeviceInfo.TYPE_BLE_HEADSET
                        ||t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADSET
                        ||t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADPHONES
                        ||t==android.media.AudioDeviceInfo.TYPE_USB_HEADSET){
                        preferred=dev;
                        if(t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADSET
                            ||t==android.media.AudioDeviceInfo.TYPE_WIRED_HEADPHONES
                            ||t==android.media.AudioDeviceInfo.TYPE_USB_HEADSET)break;
                    }
                }
                android.media.AudioDeviceInfo target=preferred!=null?preferred:builtinSpeaker;
                if(target!=null)commDeviceSet=manager.setCommunicationDevice(target);
                if(!commDeviceSet)android.util.Log.w("CadenceAudio","Communication route rejected");
            }catch(RuntimeException e){android.util.Log.w("CadenceAudio","Cannot select output",e);}
        }
        if(!commDeviceSet&&!hasExternalAudioOutput(manager)){
            try{
                savedSpeakerphone=manager.isSpeakerphoneOn();
                manager.setSpeakerphoneOn(true);
                speakerphoneChanged=true;
                if(!manager.isSpeakerphoneOn())send("message","Speaker unavailable. Check Android audio output.");
            }catch(RuntimeException e){
                android.util.Log.w("CadenceAudio","Speaker unavailable",e);
                send("message","Could not switch to loudspeaker. Check your audio output.");
            }
        }
        BroadcastReceiver receiver=new BroadcastReceiver(){
            @Override public void onReceive(Context context,Intent intent){
                if(dead||live==null||live.test||live.id!=id)return;
                if(!AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction()))return;
                endLive();
                liveEvent(id,"error","Audio output disconnected. Review the available captions before starting a new call.");
            }
        };
        try{
            IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
            if(Build.VERSION.SDK_INT>=33)registerReceiver(receiver,filter,Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(receiver,filter);
            noisyReceiver=receiver;
        }catch(RuntimeException ignored){}
        return true;
    }
    void beginLive(int id,boolean test){
        if(!foreground||take!=null||live!=null||pendingLive!=0||googleToken.isEmpty()){
            liveEvent(id,"error",googleToken.isEmpty()?"Add your Google API key first.":"Return to Cadence and finish any recording first.");
            return;
        }
        if(!test&&checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
            pendingLive=id;
            askMicrophone(32,"Cadence needs your microphone for live Gemini calls.",()->{
                if(pendingLive==id){
                    liveEvent(id,"error","Microphone access is required for live calls.");
                    pendingLive=0;
                }
            });
            return;
        }
        silence();
        if(!test&&!focusForLive(id)){
            liveEvent(id,"error","Audio is in use. End the other call and try again.");
            return;
        }
        live=new LiveSession(id,test,(source,type,value)->runOnUiThread(()->{
            if(dead||live!=source)return;
            if("error".equals(type))endLive();
            liveEvent(source.id,type,value);
        }));
        keepAwake(true);
        if(!test&&liveTapeId.matches("[a-f0-9]{32}")){
            if(getFilesDir().getUsableSpace()<5_000_000L){
                liveTapeId="";
                send("message","Low storage: Live audio will not be saved. Your captions are separate.");
            }else try{
                tape=new VoiceTape(audio(liveTapeId));
                live.capture=tape::write;
            }catch(IOException e){
                liveTapeId="";
                send("message","Could not save Live audio. Check available storage. Your captions are separate.");
            }
        }
        live.connect(googleToken);
    }
    void endLive(){
        pendingLive=0;
        try{
            if(noisyReceiver!=null){
                BroadcastReceiver r=noisyReceiver;noisyReceiver=null;
                // Best-effort receiver teardown if already unregistered.
                try{unregisterReceiver(r);}catch(RuntimeException ignored){}
            }
            if(live!=null){LiveSession active=live;live=null;keepAwake(false);active.close();}
            if(tape!=null){
                VoiceTape finished=tape;tape=null;
                String tapeId=liveTapeId;
                if(!finished.finish())send("message","Live recording unavailable. Your captions are separate.");
                else if(tapeId.matches("[a-f0-9]{32}"))protectVoice(audio(tapeId));
            }
        }finally{
            liveTapeId="";
            AudioManager manager=getSystemService(AudioManager.class);
            if(speakerphoneChanged){
                boolean prevSpk=savedSpeakerphone;speakerphoneChanged=false;
                if(manager!=null){
                    try{manager.setSpeakerphoneOn(prevSpk);}catch(RuntimeException ignored){}
                }
            }
            if(commDeviceSet){
                commDeviceSet=false;
                if(Build.VERSION.SDK_INT>=31&&manager!=null){
                    // Best-effort Bluetooth/headset/speaker route reset.
                    try{manager.clearCommunicationDevice();}catch(RuntimeException ignored){}
                }
            }
            if(audioModeChanged){
                int mode=savedAudioMode==AudioManager.MODE_IN_COMMUNICATION?AudioManager.MODE_NORMAL:savedAudioMode;
                audioModeChanged=false;
                if(manager!=null){
                    // Best-effort audio mode restoration.
                    try{manager.setMode(mode);}catch(RuntimeException ignored){}
                }
            }
            if(liveFocus!=null){
                AudioFocusRequest prior=liveFocus;liveFocus=null;
                if(manager!=null)manager.abandonAudioFocusRequest(prior);
            }
        }
    }
    private String playbackId="";
    private static final java.util.concurrent.ExecutorService sealing=
        java.util.concurrent.Executors.newSingleThreadExecutor();
    private void protectVoice(File source){
        final java.lang.ref.WeakReference<MainActivity> ref=new java.lang.ref.WeakReference<>(this);
        SecretKey captured=null;
        if(dead){
            try{captured=master();}catch(Exception ignored){}
        }
        final SecretKey fallbackKey=captured;
        sealing.execute(()->{
            if(!source.exists())return;
            try{
                boolean plain;
                try(RandomAccessFile check=new RandomAccessFile(source,"r")){
                    plain=check.readInt()==0x52494646;
                }
                if(!plain)return;
                SecretKey key=fallbackKey;
                if(key==null){
                    MainActivity owner=ref.get();
                    if(owner==null)return;
                    key=owner.master();
                }
                VoiceArchive.protect(source,key);
            }catch(Exception e){
                MainActivity owner=ref.get();
                if(owner!=null&&!owner.dead&&source.exists())owner.send("message","Could not encrypt a recording. Check storage. It remains in app-private storage.");
            }
        });
    }
    private android.media.MediaDataSource voiceSource(String id,int from,int to)throws Exception{
        if(to>0){
            final byte[] loop;
            try(VoiceArchive clip=new VoiceArchive(audio(id),master())){loop=clip.soundLoop(from,to);}
            return new android.media.MediaDataSource(){
                public long getSize(){return loop.length;}
                public int readAt(long position,byte[] data,int offset,int count){
                    if(position<0||position>=loop.length)return -1;
                    int n=Math.min(count,loop.length-(int)position);
                    System.arraycopy(loop,(int)position,data,offset,n);
                    return n;
                }
                public void close(){java.util.Arrays.fill(loop,(byte)0);}
            };
        }
        final VoiceArchive source=new VoiceArchive(audio(id),master());
        return new android.media.MediaDataSource(){
            public long getSize(){return source.length();}
            public int readAt(long position,byte[] data,int offset,int count)throws IOException{
                return source.readAt(position,data,offset,count);
            }
            public void close()throws IOException{source.close();}
        };
    }
    void play(String id,int position,double speed,int from,int to){
        play(id,position,speed,from,to,null,false);
    }
    private void play(String id,int position,double speed,int from,int to,String asset,boolean repeat){
        silence();
        try{
            player=new MediaPlayer();player.setAudioAttributes(speechAttributes());if(asset==null)player.setDataSource(voiceSource(id,from,to));
            else try(android.content.res.AssetFileDescriptor fd=getAssets().openFd(asset)){
                player.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
                player.setLooping(repeat);
            }
            player.setOnCompletionListener(m->{if(player==m){silence();send("playEnd",true);}});
            player.setOnErrorListener((m,a,b)->{if(player==m){silence();send("playEnd",true);warn("This recording is unavailable.");}return true;});
            player.setOnPreparedListener(m->{
                if(player!=m||dead)return;
                if(!foreground){silence();return;}
                if(!requestPlaybackFocus()){silence();send("playEnd",true);warn("Audio is in use by another app.");return;}
                try{
                    if(position>0)m.seekTo(Math.max(0,Math.min(position,m.getDuration()-1)));
                    m.start();playbackId=id;
                    try{m.setPlaybackParams(m.getPlaybackParams().setSpeed((float)Math.max(.5,Math.min(1.5,speed))));}
                    catch(Exception ignored){}
                    send("playing",id);
                }catch(RuntimeException e){silence();send("playEnd",true);warn("This recording is unavailable.");}
            });
            player.prepareAsync();
        }catch(Exception e){silence();warn("This recording is unavailable.");}
    }
    void external(String which){
        String url="nvidiaKeys".equals(which)?"https://build.nvidia.com/settings/keys"
            :"googleKeys".equals(which)?"https://aistudio.google.com/apikey":null;
        if(url==null)return;
        try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(Exception e){warn("Visit "+url+" in a browser.");}
    }
    private String secretFor(Coach.Service service){
        if(service==Coach.Service.OPENCODE)return opencodeToken;
        return service==Coach.Service.GOOGLE?googleToken:nvidiaToken;
    }
    private static Coach.Service serviceFor(String provider){
        if("google".equals(provider))return Coach.Service.GOOGLE;
        if("nvidia".equals(provider))return Coach.Service.NVIDIA;
        if("opencode".equals(provider))return Coach.Service.OPENCODE;
        return null;
    }
    private static String providerKey(Coach.Service service){
        if(service==Coach.Service.OPENCODE)return "opencode";
        return service==Coach.Service.GOOGLE?"google":"nvidia";
    }
    private static String errorMessage(Exception e){
        return e instanceof Coach.Issue?e.getMessage():e instanceof JSONException?
            "Could not read the reply. Please try again.":"Network error. Check your connection and try again.";
    }
    private byte[] samplePcm()throws IOException{
        try(InputStream in=getAssets().open("caption-sample.pcm")){
            return Archive.read(in,46000);
        }
    }
    void ask(JSONObject job,boolean test,Coach.Service service){
        ask(job,test,false,service);
    }
    void ask(JSONObject job,boolean test,boolean audioAnalyse,Coach.Service service){
        if(coach!=null){warn("Finish the current request first.");return;}
        boolean review=!audioAnalyse;
        java.util.List<Coach.Service> services=new java.util.ArrayList<>();
        java.util.List<String> models=new java.util.ArrayList<>();
        services.add(service);
        models.add(job.optString("model"));
        if(review&&!test&&!job.optBoolean("upgrade37")&&job.has("fallbacks")){
            JSONArray fb=job.optJSONArray("fallbacks");
            if(fb!=null){
                for(int i=0;i<fb.length()&&services.size()<9;i++){
                    JSONObject row=fb.optJSONObject(i);
                    if(row==null)continue;
                    Coach.Service fs=serviceFor(row.optString("provider"));
                    String fm=row.optString("model","");
                    String fkey=fs==null?"":secretFor(fs);
                    if(fs!=null&&fkey!=null&&!fkey.isEmpty()){
                        services.add(fs);
                        models.add(fm);
                    }
                }
            }
        }
        Coach initial=new Coach(services.get(0),secretFor(services.get(0)),models.get(0),text->runOnUiThread(()->{
            if(coach==null||dead)return;
            send("status",text);
        }));
        synchronized(this){coach=initial;}
        boolean started=submitWorker(()->{
            Coach c=initial;
            Exception lastError=null;
            for(int i=0;i<services.size();i++){
                Coach.Service s=services.get(i);
                String m=models.get(i);
                if(i>0){
                    final Coach prev=c;
                    final Coach next=new Coach(s,secretFor(s),m,text->runOnUiThread(()->{
                        if(coach==null||dead)return;
                        send("status",text);
                    }));
                    synchronized(this){
                        if(dead||prev.stopped||coach!=prev)return;
                        coach=next;
                        c=next;
                    }
                    runOnUiThread(()->{
                        if(!dead&&coach==next)send("status","Primary failed. Trying "+s.label);
                    });
                }
                final Coach current=c;
                try{
                    JSONObject result=new JSONObject();
                    boolean sample=test&&s==Coach.Service.GOOGLE&&job.optBoolean("captionSample");
                    boolean list=test&&job.optBoolean("catalog"),probe=sample||test&&job.has("prompt");
                    if(list)result=current.models();
                    else if(sample)result=current.probeTranscription(samplePcm());
                    else if(probe)result=current.probe(job.getString("prompt"));
                    else if(test)current.test();
                    else if(audioAnalyse){
                        result=current.analyse(audio(job.getString("id")),job,master());
                        result.put("_provider",providerKey(s));
                        result.put("_model",m==null||m.isEmpty()?s.model:m);
                    }
                    else if(job.optBoolean("captionJob")){
                        if(s!=Coach.Service.GOOGLE)throw new Coach.Issue("Choose a Gemini audio model.");
                        result=current.transcribe(audio(job.getString("id")),master());
                        result.put("id",job.getString("id"));
                    }
                    else{
                        final String attempted=providerKey(s);
                        runOnUiThread(()->send("providerAttempt",attempted));
                        result=current.review(job);
                        result.put("_provider",providerKey(s));
                        result.put("_model",m==null||m.isEmpty()?s.model:m);
                    }
                    current.check();
                    JSONObject response=result;
                    runOnUiThread(()->{
                        synchronized(MainActivity.this){
                            if(dead||coach!=current||current.stopped)return;
                            coach=null;
                        }
                        if(list)send("modelList",response);
                        else if(probe)send("modelAnswer",response);
                        else if(test)send("testOK",s.label);
                        else send(audioAnalyse?"result":job.optBoolean("captionJob")?"transcript20":"liveReport",response);
                    });
                    return;
                }catch(Exception e){
                    if(e instanceof java.util.concurrent.CancellationException||current.stopped||dead||coach!=current)return;
                    lastError=e;
                }
            }
            final Coach failed=c;
            final String msg=services.size()>1?"All "+services.size()+" models failed. Last error: "+errorMessage(lastError):errorMessage(lastError);
            runOnUiThread(()->{
                synchronized(MainActivity.this){
                    if(dead||coach!=failed||failed.stopped)return;
                    coach=null;
                }
                warn(msg);
            });
        });
        if(!started){
            synchronized(this){if(coach==initial)coach=null;}
            warn("Could not start the request. Please try again.");
        }
    }
    void cancel(){Coach c;synchronized(this){c=coach;coach=null;}if(c!=null)c.cancel();}
    private void backupPassword(byte[] encrypted,boolean recurring){
        backupPassword(encrypted,recurring,null,false);
    }
    private void transferVoices(Uri uri,boolean writing,char[] passphrase){
        submitWorker(()->{
            try{
                if(writing){
                    byte[] json=Archive.encode(store::export,null);
                    ArrayList<String> ids=backupIds;
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        AudioBackup.save(out,json,ids,voiceDirectory(),master(),passphrase);
                    }
                    finishTransfer("Encrypted backup saved with "+ids.size()+" recordings.");
                }else{
                    AudioBackup.Pending result;
                    File dir=new File(learner.getFilesDir(),"voices-"+UUID.randomUUID().toString().replace("-",""));
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        result=AudioBackup.open(in,dir,master(),passphrase);
                    }
                    final String json;
                    synchronized(this){
                        if(dead){result.clear();return;}
                        stagedVoices=result;
                        json=result.json;
                        result.json=null;
                    }
                    deliverImport(json);
                }
            }catch(Exception e){
                forgetStagedVoices();
                finishTransfer(writing?"Audio backup failed. Check recordings and available storage. Do not use the incomplete file.":"Cannot verify the audio backup. Check the passphrase, file and available space. History is unchanged.");
            }finally{Arrays.fill(passphrase,(char)0);}
        });
    }
    private void backupPassword(byte[] encrypted,boolean recurring,Uri bundle,boolean exporting){
        final boolean writing=bundle!=null?exporting:encrypted==null;
        LinearLayout form=new LinearLayout(this);
        form.setOrientation(LinearLayout.VERTICAL);
        int pad=(int)(20*getResources().getDisplayMetrics().density);
        form.setPadding(pad,0,pad,0);
        EditText pass=new EditText(this),repeat=new EditText(this);
        for(EditText field:new EditText[]{pass,repeat}){
            field.setSingleLine(true);
            field.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
            field.setHint(field==pass?"Backup passphrase":"Repeat passphrase");
            field.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
            if(field==pass||writing)form.addView(field);
        }
        AlertDialog dialog=new AlertDialog.Builder(this)
            .setTitle(recurring?"Automatic encrypted backup":writing?"Protect your backup":"Unlock your backup")
            .setMessage(recurring?"Create a passphrase of at least 10 characters. Android Keystore will protect it on this phone. Keep a separate copy to restore on a new phone. Choose a new file to be updated automatically.":writing?"Use 10 or more characters. Keep the passphrase somewhere safe. Cadence cannot recover it.":"Enter the passphrase used when this backup was created.")
            .setView(form).setNegativeButton("Cancel",(d,w)->finishTransfer(""))
            .setPositiveButton(recurring?"Choose location":writing?"Create backup":"Unlock",null)
            .setOnCancelListener(d->finishTransfer("")).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            if(writing&&pass.length()<10){pass.setError("Use at least 10 characters.");return;}
            if(writing&&!android.text.TextUtils.equals(pass.getText(),repeat.getText())){
                repeat.setError("Passphrases do not match.");return;
            }
            char[] secret=new char[pass.length()];
            pass.getText().getChars(0,pass.length(),secret,0);
            pass.setText("");repeat.setText("");dialog.dismiss();
            if(bundle!=null)transferVoices(bundle,writing,secret);
            else if(recurring)chooseAutomatic(secret);
            else if(writing)prepareExport(secret);
            else submitWorker(()->{
                try{deliverImport(Archive.open(encrypted,secret));}
                catch(Exception e){finishTransfer("Could not unlock the backup. Check the passphrase and file.");}
                finally{Arrays.fill(secret,'\0');}
            });
        });
    }
    private void chooseAutomatic(char[] secret){
        submitWorker(()->{
            try{
                final String seal=automatic.seal(secret);
                runOnUiThread(()->{
                    if(dead)return;
                    pendingSeal=seal;
                    Intent it=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/octet-stream")
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
                        .putExtra(Intent.EXTRA_TITLE,"Cadence-automatic.cadence");
                    try{startActivityForResult(it,73);}
                    catch(Exception e){finishTransfer("No document picker is available.");}
                });
            }catch(Exception e){finishTransfer("Android could not protect the passphrase. Try a manual backup.");}
            finally{Arrays.fill(secret,'\0');}
        });
    }
    private String displayName(Uri uri){
        String field=android.provider.OpenableColumns.DISPLAY_NAME;
        try(android.database.Cursor c=getContentResolver().query(uri,new String[]{field},null,null,null)){
            if(c!=null&&c.moveToFirst())return c.getString(0);
        }catch(Exception ignored){}
        return "Cadence automatic backup";
    }
    private void prepareExport(char[] password){
        submitWorker(()->{
            try{
                byte[] data=Archive.encode(store::export,password);
                runOnUiThread(()->{
                    if(dead)return;
                    pendingBackup=data;
                    chooseFile(true,password!=null);
                });
            }catch(Exception e){finishTransfer("Could not create the backup. Check storage and the 48 MB uncompressed limit.");}
            finally{if(password!=null)Arrays.fill(password,'\0');}
        });
    }
    private void finishTransfer(String message){
        runOnUiThread(()->{
            if(dead)return;
            pendingBackup=null;pendingSeal=null;backupIds=null;
            send("backupDone",message);
        });
    }
    private void deliverImport(String json){
        if(dead)return;
        // Transfer via a bridge return value, never a large executable script.
        imported=json;
        send("backupReady",true);
    }
    private void chooseFile(boolean writing,boolean secure){
        Intent it=new Intent(writing?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType(!writing?"*/*":secure?"application/octet-stream":"application/json");
        if(writing)it.putExtra(Intent.EXTRA_TITLE,"Cadence-"+java.time.LocalDate.now()+(secure?".cadence":".json"));
        try{startActivityForResult(it,writing?71:72);}catch(Exception e){finishTransfer("No document picker is available.");}
    }
    @Override protected void onActivityResult(int req,int code,Intent data){
        super.onActivityResult(req,code,data);
        if(req==76){
            if(code!=RESULT_OK||data==null||data.getData()==null){send("piperStatus",true);return;}
            Uri doc=data.getData();
            if(!"content".equals(doc.getScheme())){send("message","Choose a Piper voice .zip file from the Android picker.");send("piperStatus",true);return;}
            String name=displayName(doc);
            send("message","Importing offline voice pack...");
            submitWorker(()->{
                try(InputStream in=getContentResolver().openInputStream(doc)){
                    String id=piper.importZip(in,name);
                    send("piperStatus",true);
                    send("message","Installed offline voice: "+id+".");
                }catch(Exception e){
                    send("piperStatus",true);
                    String m=e.getMessage();
                    send("message",m!=null&&!m.isEmpty()?m:"Could not import that voice pack. Choose a .zip containing a .onnx model, tokens.txt, and espeak-ng-data/.");
                }
            });
            return;
        }
        if(req==75){
            if(code!=RESULT_OK||data==null||data.getData()==null){finishTransfer("");return;}
            Uri doc=data.getData();
            if(!"content".equals(doc.getScheme())){finishTransfer("Select a local or drive document.");return;}
            submitWorker(()->{
                try(InputStream in=getContentResolver().openInputStream(doc)){
                    imported=new String(Archive.read(in,256000),StandardCharsets.UTF_8);
                    send("packReady",true);
                }catch(Exception e){finishTransfer("Choose a JSON pack up to 256 KB.");}
            });
            return;
        }
        if(req==74){
            if(code!=RESULT_OK||data==null||data.getData()==null)return;
            Uri chosen=data.getData();
            if(!"content".equals(chosen.getScheme())){warn("Choose a file from the Android picker.");return;}
            selectedClip=chosen;
            send("clipReady",true);
            return;
        }
        if(req!=71&&req!=72&&req!=73)return;
        if(code!=RESULT_OK||data==null||data.getData()==null){finishTransfer("");return;}
        Uri uri=data.getData();byte[] backup=pendingBackup;pendingBackup=null;
        String seal=pendingSeal;pendingSeal=null;
        if(!"content".equals(uri.getScheme())){finishTransfer("Choose a file in the Android document picker.");return;}
        submitWorker(()->{
            try{
                if(req==73){
                    if(seal==null)throw new IOException();
                    if(LearnerSpace.inUse(this,learnerSlot,uri.toString()))throw new IOException("Choose a separate backup for each learner.");
                    automatic.enable(uri,seal,displayName(uri));
                    finishTransfer("Automatic backup enabled. Check its status in Settings.");
                }else if(req==71){
                    if(backupIds!=null){
                        runOnUiThread(()->{if(!dead)backupPassword(null,false,uri,true);});
                        return;
                    }
                    if(backup==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        if(out==null)throw new IOException("Cannot open backup destination");
                        out.write(backup);
                    }
                    finishTransfer(Archive.encrypted(backup)?"Encrypted backup saved.":"Plain JSON backup saved.");
                }else{
                    byte[] bytes;
                    try(DataInputStream in=new DataInputStream(new BufferedInputStream(getContentResolver().openInputStream(uri)))){
                        in.mark(16);
                        byte[] start=new byte[8];in.readFully(start);
                        if(Arrays.equals(start,AudioBackup.HEADER)){
                            runOnUiThread(()->{if(!dead)backupPassword(null,false,uri,false);});
                            return;
                        }
                        in.reset();
                        bytes=Archive.read(in,Archive.LIMIT+100000);
                    }
                    if(Archive.encrypted(bytes)){
                        runOnUiThread(()->{if(!dead)backupPassword(bytes,false);});
                    }else{
                        if(bytes.length>Archive.LIMIT)throw new IOException();
                        deliverImport(new String(bytes,StandardCharsets.UTF_8));
                    }
                }
            }catch(Exception e){finishTransfer(req==73?"Choose a location that allows ongoing write access, or use a manual backup.":"Could not read or write the file. Check permissions, file size and available space.");}
        });
    }
    private static final java.util.concurrent.ExecutorService drafts=
            java.util.concurrent.Executors.newSingleThreadExecutor();
    private android.util.AtomicFile draftFile(){
        return new android.util.AtomicFile(new File(learner.getNoBackupFilesDir(),"live.resume"));
    }
    private static short[] tone(int start,int end,int n){
        short[] pcm=new short[n];
        for(int i=0;i<n;i++){
            int hz=i<n/2?start:end;
            double envelope=Math.sin(Math.PI*i*(start==end?1:2)/n);
            pcm[i]=(short)(1450*envelope*envelope*Math.sin(2*Math.PI*hz*i/16000));
        }
        return pcm;
    }
    private static final short[] CONNECTED=tone(440,660,2080),ENDED=tone(660,440,2080),
        CORRECT=tone(740,740,1120),STEP=tone(523,659,2080),DONE=tone(523,784,3200);
    private final Handler cueReleases=new Handler(Looper.getMainLooper());
    private final Set<android.media.AudioTrack> cueTracks=new HashSet<>();
    private void releaseCue(android.media.AudioTrack track){
        if(cueTracks.remove(track))try{track.release();}catch(RuntimeException ignored){}
    }
    // Local earcons only. Never request audio focus or override system haptic settings.
    private void cue(String event,boolean sound,boolean touch){
        if(dead||!foreground||web==null)return;
        if(touch)web.performHapticFeedback("tap".equals(event)?
            HapticFeedbackConstants.VIRTUAL_KEY:HapticFeedbackConstants.CONTEXT_CLICK);
        if(!sound)return;
        short[] pcm;
        switch(event){
            case "connected":pcm=CONNECTED;break;
            case "ended":pcm=ENDED;break;
            case "correct":pcm=CORRECT;break;
            case "step":pcm=STEP;break;
            case "done":pcm=DONE;break;
            default:return;
        }
        try{
            int n=pcm.length;
            android.media.AudioTrack track=new android.media.AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setAudioFormat(new android.media.AudioFormat.Builder().setSampleRate(16000)
                    .setChannelMask(android.media.AudioFormat.CHANNEL_OUT_MONO)
                    .setEncoding(android.media.AudioFormat.ENCODING_PCM_16BIT).build())
                .setTransferMode(android.media.AudioTrack.MODE_STATIC).setBufferSizeInBytes(n*2).build();
            cueTracks.add(track);
            cueReleases.postDelayed(()->releaseCue(track),500);
            if(track.write(pcm,0,n)==n)track.play();
        }catch(RuntimeException ignored){
            // Feedback is optional on devices without a usable audio route.
        }
    }

    public final class Bridge {
        @JavascriptInterface public boolean takePracticeRequest(){return practiceRequested.getAndSet(false);}
        @JavascriptInterface public boolean eslAvailable31(){return EslInput.available(MainActivity.this);}
        @JavascriptInterface public void feel(String event,boolean sound,boolean touch){
            runOnUiThread(()->cue(event,sound,touch));
        }
        @JavascriptInterface public void checkpoint(String value){
            if(value==null||value.length()>DraftVault.MAX||value.getBytes(StandardCharsets.UTF_8).length>DraftVault.MAX)return;
            drafts.execute(()->{
                android.util.AtomicFile file=draftFile();
                if(value.isEmpty()){file.delete();return;}
                FileOutputStream out=null;
                try{
                    byte[] bytes=DraftVault.seal(master(),value);
                    out=file.startWrite();
                    out.write(bytes);
                    file.finishWrite(out);
                }catch(Exception ex){
                    if(out!=null)file.failWrite(out);
                    runOnUiThread(()->{if(!dead)send("checkpointFailure",true);});
                }
            });
        }
        @JavascriptInterface public String loadCheckpoint(){
            try{
                return drafts.submit(()->{
                    try{return DraftVault.open(master(),draftFile().readFully());}
                    catch(FileNotFoundException missing){return "";}
                    catch(Exception failed){return "unavailable";}
                }).get(3,java.util.concurrent.TimeUnit.SECONDS);
            }catch(Exception ex){return "unavailable";}
        }
        @JavascriptInterface public String availableVoices(){return offlineVoices;}
        @JavascriptInterface public String load(){
            try{return store.load(true);}catch(Exception e){return null;}
        }
        @JavascriptInterface public String loadPage(int limit,int offset){
            if(limit<1||limit>100||offset<0)return null;
            try{return store.loadPage(limit,offset);}catch(Exception e){return null;}
        }
        @JavascriptInterface public String takeImport(){
            String result=imported;imported=null;return result;
        }
        @JavascriptInterface public String session(String id){
            try{return store.session(id);}catch(Exception e){return null;}
        }
        @JavascriptInterface public String lastStorageError(){return store.lastError();}
        @JavascriptInterface public boolean stage(String rows,boolean first){return store.stage(rows,first);}
        @JavascriptInterface public String diagnostics(){
            try{
                return new JSONObject().put("mic",checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==android.content.pm.PackageManager.PERMISSION_GRANTED)
                    .put("tts",ttsReady).put("space",getFilesDir().getUsableSpace()/1048576L)
                    .put("sdk",Build.VERSION.SDK_INT).put("audio",getPackageManager().hasSystemFeature("android.hardware.microphone")).toString();
            }catch(Exception e){return "{}";}
        }
        @JavascriptInterface public String autoStatus(){return automatic.status();}
        @JavascriptInterface public int profile31(){return 0;}
        @JavascriptInterface public int reminder31(){return PracticeReminder.minute(MainActivity.this);}
        @JavascriptInterface public long bytes31(String id){
            if(!id.matches("[0-9a-f]{32}"))return 0;
            return audio(id).length();
        }
        @JavascriptInterface public void useVoiceFolder(String folder){
            if(folder.isEmpty()||folder.matches("voices-[a-f0-9]{32}"))voiceSet=folder;
        }
        @JavascriptInterface public String stagedAudio(){
            AudioBackup.Pending p=stagedVoices;
            if(p==null)return "";
            try{return new JSONObject().put("folder",p.dir.getName()).put("ids",new JSONArray(p.ids)).toString();}
            catch(JSONException invalid){return "";}
        }
        @JavascriptInterface public boolean commit(String meta,String changes,String removed,int count,String action){
            boolean replacing="replace".equals(action);
            String next="";
            if(replacing){
                try{next=new JSONObject(meta).optString("voiceSet21","");}catch(Exception e){return false;}
                if(!next.isEmpty()&&(stagedVoices==null||!next.equals(stagedVoices.dir.getName())))return false;
            }
            if(!automatic.commit(meta,changes,removed,count,action))return false;
            if(replacing){voiceSet=next;forgetStagedVoices();}
            return true;
        }
        @JavascriptInterface public String voiceStats(){
            long bytes=0;int count=0;
            File[] files=voiceDirectory().listFiles();
            if(files!=null)for(File f:files)if(f.isFile()&&f.getName().endsWith(".wav")){count++;bytes+=f.length();}
            try{return new JSONObject().put("count",count).put("bytes",bytes).toString();}catch(Exception e){return "{\"count\":0,\"bytes\":0}";}
        }
        @JavascriptInterface public String piperStatus(){
            return piper==null?"{\"engineBundled\":false,\"ready\":false,\"active\":\"\",\"voices\":[]}":piper.statusJson();
        }
        @JavascriptInterface public boolean nvidiaReady(){return !nvidiaToken.isEmpty();}
        @JavascriptInterface public boolean opencodeReady(){return !opencodeToken.isEmpty();}
        @JavascriptInterface public boolean googleReady(){return !googleToken.isEmpty();}
        @JavascriptInterface public String deviceInstruction31(){return Coach.DEVICE_ESL_INSTRUCTION;}
        @JavascriptInterface public String reportInstruction(){return Coach.REVIEW_INSTRUCTION;}
        @JavascriptInterface public String plainReviewInstruction(){return Coach.PLAIN_REVIEW_INSTRUCTION;}
        @JavascriptInterface public String grammarInstruction(){return Coach.GRAMMAR_REVIEW_INSTRUCTION;}
        @JavascriptInterface public String writingInstruction(){return Coach.WRITING_INSTRUCTION;}
        @JavascriptInterface public String vocabInstruction(){return Coach.VOCAB_INSTRUCTION;}
        @JavascriptInterface public String weeklyInstruction(){return Coach.WEEKLY_INSTRUCTION;}
        @JavascriptInterface public String shadowInstruction(){return Coach.SHADOW_INSTRUCTION;}
        @JavascriptInterface public String takeFeedback(){return sharedFeedback.getAndSet("");}
        // Android 12 system tones follow wallpaper changes and the system colour picker.
        // Only public palette values are read. The wallpaper itself stays with Android.
        private String tone(int resource){
            return String.format(Locale.ROOT,"#%06x",getColor(resource)&0xffffff);
        }
        @JavascriptInterface public String materialPalette(){
            if(Build.VERSION.SDK_INT<31)return "";
            try{
                boolean night=nightMode();
                return new JSONObject()
                    .put("primary",tone(night?android.R.color.system_accent1_200:android.R.color.system_accent1_700))
                    .put("on-primary",tone(night?android.R.color.system_accent1_900:android.R.color.system_accent1_0))
                    .put("teal",tone(night?android.R.color.system_accent1_100:android.R.color.system_accent1_800))
                    .put("pale",tone(night?android.R.color.system_accent1_800:android.R.color.system_accent1_100))
                    .put("dark",tone(android.R.color.system_accent1_900))
                    .put("lime",tone(android.R.color.system_accent1_100))
                    .put("secondary",tone(night?android.R.color.system_accent3_800:android.R.color.system_accent3_100))
                    .put("on-secondary",tone(night?android.R.color.system_accent3_100:android.R.color.system_accent3_900))
                    .toString();
            }catch(Exception unavailable){return "";}
        }
        @JavascriptInterface public boolean isNight(){return nightMode();}
        @JavascriptInterface public String shadowLessons(){
            try(BufferedReader in=new BufferedReader(new InputStreamReader(getAssets().open("shadowing/lessons.json"),"UTF-8"))){
                StringBuilder rows=new StringBuilder();
                for(String line;(line=in.readLine())!=null;)rows.append(line);
                return rows.toString();
            }catch(IOException e){return "[]";}
        }
        @JavascriptInterface public String meter(){Take t=take;return t==null?"":t.stats().toString();}
        @JavascriptInterface public String captionSample(){
            try{return Base64.encodeToString(samplePcm(),Base64.NO_WRAP);}
            catch(IOException e){return "";}
        }
        @JavascriptInterface public boolean offlineEnglish(){return CaptionStream.supported(MainActivity.this);}
        @JavascriptInterface public String dailyPrompt(){return Coach.DAY_INSTRUCTION;}
        @JavascriptInterface public int tapeSeconds20(String id){
            try(VoiceArchive source=new VoiceArchive(audio(id),master())){
                return Math.max(0,(int)((source.length()-44)/(Take.RATE*2)));
            }catch(Exception e){return 0;}
        }
        @JavascriptInterface public boolean exists(String id){return audio(id).isFile();}
        @JavascriptInterface public void command(String action,String payload){
            runOnUiThread(()->{
                if(dead)return;
                try{
                    JSONObject x=new JSONObject(payload);String id=x.optString("id");
                    if(handleLiveCommand(action,x)||handleAudioAndMediaCommand(action,x,id)||handleCoachCommand(action,x)||handleBackupAndDataCommand(action,x,id))return;
                    switch(action){
                        case "copyFeedbackPrompt":{
                            String text=x.getString("text");
                            if(text.length()>24000){warn("Prompt is too long to copy (max 24,000 characters).");break;}
                            ClipboardManager clipboard=getSystemService(ClipboardManager.class);
                            if(clipboard!=null)clipboard.setPrimaryClip(ClipData.newPlainText("Cadence feedback prompt",text));
                            if(Build.VERSION.SDK_INT<33)Toast.makeText(MainActivity.this,"Prompt copied",Toast.LENGTH_SHORT).show();
                            break;
                        }
                        case "link":external(x.optString("page"));break;
                        case "reminder31":reminder(x.getInt("minute"));break;
                        case "profile31":break;
                        case "setTheme":{
                            String next=x.optString("theme","system");
                            if(!"light".equals(next)&&!"dark".equals(next))next="system";
                            themePref=next;
                            prefs().edit().putString("theme",next).apply();
                            applyTheme();
                            web.evaluateJavascript("window.setNight && window.setNight("+nightMode()+")",null);
                            break;
                        }
                        case "exit":finish();break;
                    }
                }catch(Exception e){
                    if(action.startsWith("live")){
                        endLive();send("liveFailure",true);
                    }else warn("This action could not be completed. Try again.");
                }
            });
        }
    }
    private boolean handleLiveCommand(String action,JSONObject x)throws Exception{
        switch(action){
            case "liveStart":if(live==null&&pendingLive==0)liveTapeId=x.optString("voiceId","");beginLive(x.getInt("id"),x.optBoolean("test"));return true;
            case "liveReconnectToken":
                if(live!=null&&live.id==x.getInt("id")&&!live.test&&foreground&&!googleToken.isEmpty())live.refreshToken(googleToken);
                return true;
            case "liveEnd":{
                int liveId=x.getInt("id");
                if((live!=null&&live.id==liveId)||pendingLive==liveId)endLive();
                return true;
            }
            case "previewStart":case "previewPlay":
                if(live==null||live.id!=x.getInt("id")||!live.test||!foreground)return true;
                if("previewStart".equals(action))live.startPreview();
                else live.play(x.getString("data"));
                return true;
            case "liveMic":case "liveMute":case "livePlay":case "liveInterrupt":
                if(live==null||live.id!=x.getInt("id")||live.test||!foreground)return true;
                if("liveMic".equals(action)){if(x.optBoolean("waitForTurn"))live.mute(true);live.startAudio();}
                else if("liveMute".equals(action))live.mute(x.getBoolean("muted"));
                else if("liveInterrupt".equals(action))live.interrupt();
                else live.play(x.getString("data"));
                return true;
            default:return false;
        }
    }
    private boolean handleAudioAndMediaCommand(String action,JSONObject x,String id)throws Exception{
        switch(action){
            case "delivery39":delivery39(id);return true;
            case "score21":analysePhone(id,x.getInt("target"));return true;
            case "shadowZipa":analyseShadowZipa(id);return true;
            case "chooseClip":selectClip();return true;
            case "listenClip":playClip();return true;
            case "forgetClip":selectedClip=null;silence();return true;
            case "stopStream20":if(stream20==x.optInt("id"))stream20=0;return true;
            case "record":
                if(take!=null||live!=null){warn("Finish the active session before recording.");return true;}
                stream20=x.optInt("stream20");wantCaptions=x.optBoolean("captions");
                record(x.getInt("seconds"),x.optString("captureVad"),x.optBoolean("autoFinish",true));return true;
            case "pause":if(take!=null){take.pause();keepAwake(false);}return true;
            case "resume":if(take!=null&&foreground){take.resume();keepAwake(true);}return true;
            case "stop":finishTake();return true;
            case "silence":silence();return true;
            case "shadowReference":{
                String asset=x.getString("asset");
                if(take!=null||!foreground||live!=null||!asset.matches("shadowing/(tea|train|meeting)[.]mp3")){
                    warn("Reference audio is unavailable.");return true;
                }
                play("reference",0,x.optDouble("speed",1),0,0,asset,x.optBoolean("loop"));
                return true;
            }
            case "paperAudio":playPaper(x.getString("clip"),x.getString("utterance"));return true;
            case "eslListen31":{
                String token=x.getString("token");
                if(token.isEmpty()||token.length()>80)return true;
                if(!foreground||live!=null||take!=null||!EslInput.available(MainActivity.this)){
                    EslInput.reply(MainActivity.this,token,"","Offline dictation unavailable. Type your answer.");
                }else if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
                    EslInput.reply(MainActivity.this,token,"","Allow microphone access, then tap the microphone again.");
                    askMicrophone(34,"Use the microphone for on-device English dictation.",null);
                }else{
                    silence();
                    eslInput=new EslInput(MainActivity.this,token);
                    eslInput.start();
                }
                return true;
            }
            case "eslStop31":
                if(eslInput!=null&&eslInput.token.equals(x.optString("token")))eslInput.stop(x.optBoolean("cancel"));
                return true;
            case "speak":silence();readExercise(x);return true;
            case "piperSelect":{
                silence();
                String vid=x.optString("id","");
                if(piper!=null&&piper.setActiveVoice(vid)){
                    send("piperStatus",true);
                    send("message",vid.isEmpty()?"Switched to Android system voice.":"Offline neural voice active: "+vid+".");
                }else{
                    send("message","Install that voice pack before selecting it.");
                }
                return true;
            }
            case "piperImport":{
                Intent it=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                it.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/zip","application/x-zip-compressed","application/octet-stream"});
                try{startActivityForResult(it,76);}catch(Exception e){send("message","No document picker is available.");}
                return true;
            }
            case "piperDelete":{
                silence();
                String vid=x.optString("id","");
                if(piper!=null&&piper.deleteVoice(vid)){
                    send("piperStatus",true);
                    send("message","Removed offline voice: "+vid+".");
                }
                return true;
            }
            case "play":play(id,x.optInt("position"),x.optDouble("speed",1),x.optInt("from21"),x.optInt("to21"));return true;
            case "speed20":
                if(player!=null&&!id.isEmpty()&&id.equals(playbackId)){
                    try{player.setPlaybackParams(player.getPlaybackParams().setSpeed((float)Math.max(.5,Math.min(1.5,x.optDouble("speed",1)))));}
                    catch(Exception e){send("message","Speed controls unavailable on this device.");}
                }
                return true;
            case "seek20":
                if(player!=null&&id.equals(playbackId)&&!id.isEmpty()){
                    int pos=x.has("position")?x.getInt("position"):player.getCurrentPosition()+x.optInt("delta");
                    player.seekTo(Math.max(0,Math.min(pos,player.getDuration()-1)));
                }
                return true;
            case "protect20":if(take==null&&live==null)protectVoice(audio(id));return true;
            case "delete":silence();VoiceArchive.delete(audio(id));return true;
            case "prune":{
                HashSet<String> names=new HashSet<>();JSONArray list=x.getJSONArray("ids");
                for(int i=0;i<list.length();i++)names.add(list.getString(i)+".wav");
                cleanVoices();
                File[] files=voiceDirectory().listFiles();
                if(files!=null&&take==null&&live==null)for(File f:files){
                    if(!f.getName().endsWith(".wav"))continue;
                    if(names.contains(f.getName()))protectVoice(f);
                    else VoiceArchive.delete(f);
                }
                return true;
            }
            default:return false;
        }
    }
    private boolean handleCoachCommand(String action,JSONObject x)throws Exception{
        switch(action){
            case "nvidiaKey":keyDialog("nvidia-");return true;
            case "forgetNvidia":setToken("nvidia-","",false);return true;
            case "opencodeKey":keyDialog("opencode-");return true;
            case "forgetOpencode":setToken("opencode-","",false);return true;
            case "googleKey":keyDialog("google-");return true;
            case "forgetGoogle":endLive();setToken("google-","",false);return true;
            case "googleModels":ask(x,true,Coach.Service.GOOGLE);return true;
            case "testNvidia":ask(x,true,Coach.Service.NVIDIA);return true;
            case "testOpencode":ask(x,true,Coach.Service.OPENCODE);return true;
            case "transcribe20":
                x.remove("fallbacks");x.put("captionJob",true);
                ask(x,false,Coach.Service.GOOGLE);return true;
            case "liveReview":
                x.remove("captionJob");
                if("nvidia".equals(x.optString("provider")))ask(x,false,Coach.Service.NVIDIA);
                else if("opencode".equals(x.optString("provider")))ask(x,false,Coach.Service.OPENCODE);
                else if("google".equals(x.optString("provider")))ask(x,false,Coach.Service.GOOGLE);
                else warn("Unknown coach.");
                return true;
            case "analyse":
                if("google".equals(x.optString("provider"))){
                    x.remove("fallbacks");
                    ask(x,false,true,Coach.Service.GOOGLE);
                }else warn("Choose a Gemini audio model.");
                return true;
            case "cancel":cancel();return true;
            default:return false;
        }
    }
    private boolean handleBackupAndDataCommand(String action,JSONObject x,String id)throws Exception{
        switch(action){
            case "export":prepareExport(null);return true;
            case "autoSetup":backupPassword(null,true);return true;
            case "packFile":
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),75);}
                catch(Exception e){finishTransfer("No document picker available.");}
                return true;
            case "retention":automatic.retention(x.getInt("days"));automatic.changed(true);refreshBackup.run();return true;
            case "localRestore":
                submitWorker(()->{
                    try{
                        byte[] bytes=automatic.restore(id);
                        runOnUiThread(()->{if(!dead)backupPassword(bytes,false);});
                    }catch(Exception e){finishTransfer("Unable to open restore point.");}
                });
                return true;
            case "autoNow":automatic.changed(true);refreshBackup.run();return true;
            case "autoStop":automatic.disable();refreshBackup.run();return true;
            case "discardBundle21":forgetStagedVoices();return true;
            case "bundle21":{
                JSONArray refs=x.getJSONArray("ids");ArrayList<String> ids=new ArrayList<>();
                for(int i=0;i<refs.length();i++){
                    String ref=refs.getString(i);
                    if(!audio(ref).isFile()){finishTransfer("A recording is missing. Check your journal.");return true;}
                    ids.add(ref);
                }
                if(ids.isEmpty()){finishTransfer("Keep a recording first.");return true;}
                backupIds=ids;chooseFile(true,true);return true;
            }
            case "protectedExport":backupPassword(null,false);return true;
            case "import":chooseFile(false,false);return true;
            default:return false;
        }
    }
    private void navigateBack(){
        if(!dead)web.evaluateJavascript("window.goBack ? window.goBack() : Device.command('exit','{}')",null);
    }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed(){navigateBack();} // Android 8–12 and legacy dispatch.
    @Override protected void onResume(){
        super.onResume();foreground=true;automatic.resume();
        if(!listeningForRoute){
            IntentFilter route=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
            if(Build.VERSION.SDK_INT>=33)registerReceiver(noisyRoute,route,Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(noisyRoute,route);
            listeningForRoute=true;
        }
        if(web!=null){
            web.onResume();
            if(Build.VERSION.SDK_INT>=31)web.evaluateJavascript("window.applyAccent && window.applyAccent()",null);
        }
        if(pendingLive!=0&&checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)startPendingLive();
    }
    @Override protected void onPause(){
        if(eslInput!=null)eslInput.stop(true);
        if(listeningForRoute){unregisterReceiver(noisyRoute);listeningForRoute=false;}
        foreground=false;silence();
        if(live!=null){
            int id=live.id;endLive();liveEvent(id,"error","Live session ended when you left Cadence.");
        }
        if(take!=null){take.pause();keepAwake(false);}
        send("suspended",true);if(web!=null)web.onPause();super.onPause();
    }
    @Override protected void onDestroy(){
        if(eslInput!=null)eslInput.stop(true);
        dead=true;endLive();cancel();silence();forgetStagedVoices();
        if(unregisterBack!=null){unregisterBack.run();unregisterBack=null;}
        // Let ongoing backup writes finish and clear their passphrases.
        workers.shutdown();
        cueReleases.removeCallbacksAndMessages(null);
        for(android.media.AudioTrack track:new ArrayList<>(cueTracks))releaseCue(track);
        Take activeTake=take;take=null;
        if(activeTake!=null&&!finishingTake)new Thread(()->{
            activeTake.finish();activeTake.file.delete();
        },"cadence-discard").start();
        if(captions!=null)captions.complete(true);
        ZipaReader.release();
        if(piper!=null)piper.release();
        if(tts!=null)tts.shutdown();
        if(web!=null){web.removeJavascriptInterface("Surface21");web.removeJavascriptInterface("Device");web.destroy();}pendingBackup=null;pendingSeal=null;imported=null;
        if(automatic!=null&&automatic.observer==refreshBackup)automatic.observer=null;
        super.onDestroy();
    }
}
