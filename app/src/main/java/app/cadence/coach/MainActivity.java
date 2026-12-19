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
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

public final class MainActivity extends CadenceHost {
    static final String HOST="cadence.invalid", KEY="cadence-key-v1";
    private FrameLayout holder;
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
            if(!ttsReady){if(!token.equals("lesson"))send("paperError",token);warn("Enable an English voice in Android text-to-speech settings.");return;}
            android.speech.tts.Voice voice=installed.get(x.optString("reader",""));
            if(voice==null)voice=installed.get(defaultEnglish);
            if(voice==null||tts.setVoice(voice)!=TextToSpeech.SUCCESS){
                if(tts.setLanguage(Locale.US)<0){if(!token.equals("lesson"))send("paperError",token);warn("Install an English voice in Android speech settings.");return;}
            }
            tts.setSpeechRate((float)Math.max(.65,Math.min(1.2,x.optDouble("rate",.93))));
            if(tts.speak(x.getString("text"),TextToSpeech.QUEUE_FLUSH,null,token)==TextToSpeech.ERROR){
                if(!token.equals("lesson"))send("paperError",token);
                warn("Unable to play this example. Check your Android speech settings.");
            }
        }
        WebView web; TextToSpeech tts; boolean ttsReady;volatile boolean foreground;
    MediaPlayer player;
    volatile Take take;
    volatile Coach coach;
    volatile String token="",googleToken="",nvidiaToken="";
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
    // Never read the clipboard. An explicit Android text share opens an unsaved preview.
    private final java.util.concurrent.atomic.AtomicReference<String> sharedFeedback=
        new java.util.concurrent.atomic.AtomicReference<>("");
    private boolean acceptFeedback(Intent intent){
        if(intent==null||!Intent.ACTION_SEND.equals(intent.getAction())||
           !"text/plain".equals(intent.getType())||
           (intent.getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0)return false;
        try{
            CharSequence value=intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if(value==null||value.length()==0)return false;
            if(value.length()>24000){
                Toast.makeText(this,"Share up to 24,000 characters at a time.",Toast.LENGTH_LONG).show();
                return false;
            }
            return sharedFeedback.compareAndSet("",value.toString());
        }catch(RuntimeException invalid){return false;}
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(acceptFeedback(intent))send("sharedFeedback",true);
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        if(state==null)acceptFeedback(getIntent());
        automatic=AutoBackup.get(this);
        store=automatic.journal;
        automatic.observer=refreshBackup;
        try{token=unlock("");}catch(Exception ignored){}
        try{googleToken=unlock("google-");}catch(Exception ignored){}
        try{nvidiaToken=unlock("nvidia-");}catch(Exception ignored){}
        holder=new FrameLayout(this);
        web=new WebView(this);
        attachCadence(holder,web);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            holder.setOnApplyWindowInsetsListener((v,i)->{
                android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;
            });
        }
        setContentView(holder);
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
        });
        web.addJavascriptInterface(new Bridge(),"Device");
        web.loadUrl("https://"+HOST+"/index.html");
        tts=new TextToSpeech(this,status->runOnUiThread(()->{
            if(!dead&&status==TextToSpeech.SUCCESS&&tts!=null){
                ttsReady=tts.setLanguage(Locale.US)>=0;
                if(ttsReady){
                    tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener(){
                        public void onStart(String id){}
                        public void onDone(String id){finish(id,true);}
                        public void onError(String id){finish(id,false);}
                        public void onStop(String id,boolean interrupted){finish(id,false);}
                        private void finish(String id,boolean ok){
                            if(id!=null&&id.startsWith("exam-"))send(ok?"paperDone":"paperError",id);
                        }
                    });
                    loadVoices();
                }
            }
        }));
    }
    private boolean nightMode(){
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    }
    private void applyTheme(){
        boolean dark=nightMode();
        int color=dark?Color.rgb(16,23,22):Color.rgb(246,248,246);
        holder.setBackgroundColor(color);
        web.setBackgroundColor(color);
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
    SharedPreferences prefs(){return getSharedPreferences("options",MODE_PRIVATE);}
    synchronized SecretKey master()throws Exception{
        KeyStore keys=KeyStore.getInstance("AndroidKeyStore");keys.load(null);
        if(keys.containsAlias(KEY))return (SecretKey)keys.getKey(KEY,null);
        KeyGenerator g=KeyGenerator.getInstance("AES","AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
          .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return g.generateKey();
    }
    String unlock(String prefix)throws Exception{
        String code=prefs().getString(prefix+"cipher","");
        if(code.isEmpty())return "";
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE,master(),new GCMParameterSpec(128,Base64.decode(prefs().getString(prefix+"iv",""),Base64.NO_WRAP)));
        return new String(c.doFinal(Base64.decode(code,Base64.NO_WRAP)),StandardCharsets.UTF_8);
    }
    void setToken(String prefix,String value,boolean remember)throws Exception{
        SharedPreferences.Editor e=prefs().edit().remove(prefix+"cipher").remove(prefix+"iv");
        if(remember&&!value.isEmpty()){
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,master());
            e.putString(prefix+"cipher",Base64.encodeToString(c.doFinal(value.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP));
            e.putString(prefix+"iv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP));
        }
        if(!e.commit())throw new IOException();
        if("google-".equals(prefix))googleToken=value;
        else if("nvidia-".equals(prefix))nvidiaToken=value;
        else token=value;
        send("google-".equals(prefix)?"googleKey":"nvidia-".equals(prefix)?"nvidiaKey":"key",!value.isEmpty());
    }
    void keyDialog(String prefix){
        boolean google="google-".equals(prefix),nvidia="nvidia-".equals(prefix);
        String provider=google?"Google AI Studio":nvidia?"NVIDIA":"OpenRouter";
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        int d=(int)(20*getResources().getDisplayMetrics().density);box.setPadding(d,d/2,d,0);
        EditText input=new EditText(this);input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setHint(google?"Gemini API key":nvidia?"nvapi-…":"sk-or-…");
        input.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        CheckBox remember=new CheckBox(this);remember.setText("Remember on this device (encrypted)");
        box.addView(input);box.addView(remember);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Your "+provider+" key")
            .setMessage((google?"Use a free-tier AI Studio project for live speaking.":nvidia?
                "Use your NVIDIA developer key for text reviews.":"Use a separate key with a spending limit.")+
                " Leave the box unticked for this session only.")
            .setView(box).setNegativeButton("Cancel",null).setPositiveButton("Use key",null).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            String k=input.getText().toString().trim();
            boolean wrongProvider=google?(k.startsWith("sk-")||k.startsWith("nvapi-")):nvidia?!k.startsWith("nvapi-"):!k.startsWith("sk-or-");
            if(wrongProvider||!k.matches("[!-~]{20,300}")){
                input.setError("Enter a valid "+provider+" API key.");return;
            }
            try{setToken(prefix,k,remember.isChecked());input.setText("");dialog.dismiss();}
            catch(Exception ex){input.setError("Could not save. Try session-only mode.");}
        });
    }
    void send(String event,Object object){
        String json=object instanceof String?JSONObject.quote((String)object).replace("\u2028","\\u2028").replace("\u2029","\\u2029"):String.valueOf(object);
        runOnUiThread(()->{if(!dead)web.evaluateJavascript("window.nativeEvent && window.nativeEvent('"+event+"',"+json+")",null);});
    }
    void warn(String text){send("error",text);}
    private volatile String voiceSet="";
    private volatile AudioBackup.Pending stagedVoices;
    private ArrayList<String> backupIds;
    private File voiceDirectory(){
        return voiceSet.isEmpty()?getFilesDir():new File(getFilesDir(),voiceSet);
    }
    private synchronized void forgetStagedVoices(){
        AudioBackup.Pending pending=stagedVoices;stagedVoices=null;
        if(pending!=null&&!pending.dir.getName().equals(voiceSet))pending.clear();
    }
    private void cleanVoices(){
        File[] all=getFilesDir().listFiles();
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
    private VideoPractice videoPractice;
    private void analysePhone(String id,int target){
        new Thread(()->{
            try(VoiceArchive clip=new VoiceArchive(audio(id),master());InputStream bank=getAssets().open("phonemes.bin")){
                if(clip.length()>16*32000+44)throw new IOException();
                byte[] samples=new byte[(int)clip.length()-44];
                clip.seek(44);clip.readFully(samples,0,samples.length);
                PhonemeScore.Result result=PhonemeScore.score(samples,bank,target);
                send("phoneMatch21",new JSONObject().put("id",id).put("target",target).put("issue",result.issue)
                    .put("score",result.score).put("votes",result.agreement).put("start",result.start).put("end",result.end));
            }catch(Exception e){send("phoneFailure21",id);}
        },"cadence-phone-compare").start();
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
    private void playClip(){
        silence();
        if(selectedClip==null||!foreground||take!=null||live!=null){warn("Choose an audio clip again.");return;}
        try{
            player=new MediaPlayer();
            clipPlaying=true;
            player.setDataSource(this,selectedClip);
            player.setOnPreparedListener(m->{
                if(m!=player||!foreground||!clipPlaying)return;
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
            player.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
            player.setOnPreparedListener(m->{
                if(player!=m)return;
                if(!foreground){paperEnd(m,false);return;}
                try{m.start();}catch(IllegalStateException ex){paperEnd(m,false);}
            });
            player.setOnCompletionListener(m->paperEnd(m,true));
            player.setOnErrorListener((m,a,b)->{paperEnd(m,false);return true;});
            player.prepareAsync();
        }catch(Exception ex){paperEnd(player,false);}
    }
    void silence(){
        playbackId="";
        if(clipPlaying){clipPlaying=false;send("clipPlaying",false);}
        if(paperToken!=null){send("paperError",paperToken);paperToken=null;}
        if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}
        if(tts!=null)tts.stop();
    }
    private CaptionStream captions;
    private boolean wantCaptions,finishingTake;
    private volatile int stream20;
    private String liveTapeId="";
    private VoiceTape tape;
    private void finishTake(){
        if(take==null||finishingTake)return;
        finishingTake=true;
        Take t=take;t.finish();keepAwake(false);
        CaptionStream stream=captions;
        Runnable done=()->{
            take=null;captions=null;stream20=0;finishingTake=false;
            if(dead){t.file.delete();return;}
            send("stopped",stream==null?t.stats():stream.attach(t.stats()));
        };
        if(stream==null)done.run();else stream.finish(done);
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
    void record(int seconds){
        if(take!=null||live!=null||pendingLive!=0){warn("Finish the active session before recording.");return;}
        if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
            wantedSeconds=seconds;askMicrophone(31,"Cadence needs your microphone to record your spoken answers.",()->warn("Microphone access was cancelled."));return;
        }
        silence();
        try{
            Take t=new Take(audio(UUID.randomUUID().toString().replace("-","")),seconds);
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
        }catch(Exception e){warn("Cannot start. Check microphone access, other audio apps and free space.");}
    }
    @Override public void onRequestPermissionsResult(int request,String[] perm,int[] result){
        super.onRequestPermissionsResult(request,perm,result);
        if(request==32&&pendingLive!=0){
            if(result.length==0||result[0]!=PackageManager.PERMISSION_GRANTED){
                liveEvent(pendingLive,"error","Microphone access is required for live calls.");
                pendingLive=0;
                micDenied("Allow Microphone permission in Android Settings to use Gemini Live.");
            }else if(foreground)startPendingLive();
        }
        if(request==31){
            if(result.length>0&&result[0]==PackageManager.PERMISSION_GRANTED)record(wantedSeconds);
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
        liveFocus=request;return true;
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
            try{
                tape=new VoiceTape(audio(liveTapeId));
                live.capture=tape::write;
            }catch(IOException e){send("message","Could not save Live audio. Check available storage.");}
        }
        live.connect(googleToken);
    }
    void endLive(){
        pendingLive=0;
        if(live!=null){live.close();live=null;keepAwake(false);}
        if(tape!=null){
            if(!tape.finish())send("message","Live recording unavailable. Your captions are separate.");
            else if(liveTapeId.matches("[a-f0-9]{32}"))protectVoice(audio(liveTapeId));
            tape=null;
        }
        liveTapeId="";
        if(liveFocus!=null){
            AudioFocusRequest prior=liveFocus;liveFocus=null;
            AudioManager manager=getSystemService(AudioManager.class);
            if(manager!=null)manager.abandonAudioFocusRequest(prior);
        }
    }
    private String playbackId="";
    private static final java.util.concurrent.ExecutorService sealing=
        java.util.concurrent.Executors.newSingleThreadExecutor();
    private void protectVoice(File source){
        sealing.execute(()->{
            if(!source.exists())return;
            try(RandomAccessFile check=new RandomAccessFile(source,"r")){
                if(check.readInt()==0x52494646)VoiceArchive.protect(source,master());
            }catch(Exception e){
                if(source.exists())send("message","Could not encrypt a recording. Check storage. It remains in app-private storage.");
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
        silence();
        try{
            player=new MediaPlayer();player.setDataSource(voiceSource(id,from,to));
            player.setOnCompletionListener(m->{silence();send("playEnd",true);});
            player.setOnErrorListener((m,a,b)->{silence();send("playEnd",true);return true;});
            player.prepare();
            if(position>0)player.seekTo(Math.min(position,player.getDuration()-1));
            player.start();playbackId=id;
            try{player.setPlaybackParams(player.getPlaybackParams().setSpeed((float)Math.max(.75,Math.min(1.5,speed))));}
            catch(Exception ignored){}
            send("playing",id);
        }catch(Exception e){silence();warn("This recording is unavailable.");}
    }
    void external(String which){
        String url="https://openrouter.ai/"+("keys".equals(which)?"settings/keys":"docs/guides/privacy/data-collection");
        if("nvidiaKeys".equals(which))url="https://build.nvidia.com/settings/keys";
        if("googleKeys".equals(which))url="https://aistudio.google.com/apikey";
        try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(Exception e){warn("Visit "+url+" in a browser.");}
    }
    private String secretFor(Coach.Service service){
        return service==Coach.Service.GOOGLE?googleToken:service==Coach.Service.NVIDIA?nvidiaToken:token;
    }
    private static Coach.Service serviceFor(String provider){
        if("google".equals(provider))return Coach.Service.GOOGLE;
        if("nvidia".equals(provider))return Coach.Service.NVIDIA;
        if("free".equals(provider))return Coach.Service.FREE;
        return null;
    }
    private static String providerKey(Coach.Service service){
        return service==Coach.Service.GOOGLE?"google":service==Coach.Service.NVIDIA?"nvidia":"free";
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
        boolean review=!audioAnalyse&&service!=Coach.Service.AUDIO;
        java.util.List<Coach.Service> services=new java.util.ArrayList<>();
        java.util.List<String> models=new java.util.ArrayList<>();
        services.add(service);
        models.add(job.optString("model"));
        if(review&&!test&&job.has("fallbacks")){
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
        coach=initial;
        new Thread(()->{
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
                    boolean topic=!audioAnalyse&&!review&&job.has("preferences");
                    boolean sample=test&&s==Coach.Service.GOOGLE&&job.optBoolean("captionSample");
                    boolean list=test&&job.optBoolean("catalog"),probe=sample||test&&job.has("prompt");
                    if(list)result=current.models();
                    else if(sample)result=current.probeTranscription(samplePcm());
                    else if(probe)result=current.probe(job.getString("prompt"));
                    else if(test)current.test();
                    else if(audioAnalyse){
                        result=current.analyse(audio(job.getString("id")),job,master());
                        if(s!=Coach.Service.AUDIO){
                            result.put("_provider",providerKey(s));
                            result.put("_model",m==null||m.isEmpty()?s.model:m);
                        }
                    }
                    else if(review&&job.optBoolean("captionJob")){
                        if(s!=Coach.Service.GOOGLE)throw new Coach.Issue("Choose a Gemini audio model.");
                        result=current.transcribe(audio(job.getString("id")),master());
                        result.put("id",job.getString("id"));
                    }
                    else if(review){
                        final String attempted=providerKey(s);
                        runOnUiThread(()->send("providerAttempt",attempted));
                        result=current.review(job);
                        result.put("_provider",providerKey(s));
                        result.put("_model",m==null||m.isEmpty()?s.model:m);
                    }
                    else if(topic)result=current.newTopic(job);
                    else result=current.analyse(audio(job.getString("id")),job,master());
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
                        else send(audioAnalyse?"result":job.optBoolean("captionJob")?"transcript20":review?"liveReport":topic?"newTopic":"result",response);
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
        },"cadence-ai").start();
    }
    void cancel(){Coach c;synchronized(this){c=coach;coach=null;}if(c!=null)c.cancel();}
    private void backupPassword(byte[] encrypted,boolean recurring){
        backupPassword(encrypted,recurring,null,false);
    }
    private void transferVoices(Uri uri,boolean writing,char[] passphrase){
        new Thread(()->{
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
                    File dir=new File(getFilesDir(),"voices-"+UUID.randomUUID().toString().replace("-",""));
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        result=AudioBackup.open(in,dir,master(),passphrase);
                    }
                    if(dead){result.clear();return;}
                    stagedVoices=result;
                    String json=result.json;result.json=null;
                    deliverImport(json);
                }
            }catch(Exception e){
                forgetStagedVoices();
                finishTransfer(writing?"Audio backup failed. Check recordings and available storage. Do not use the incomplete file.":"Cannot verify the audio backup. Check the passphrase, file and available space. History is unchanged.");
            }finally{Arrays.fill(passphrase,(char)0);}
        },"cadence-recording-backup").start();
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
            else new Thread(()->{
                try{deliverImport(Archive.open(encrypted,secret));}
                catch(Exception e){finishTransfer("Could not unlock the backup. Check the passphrase and file.");}
                finally{Arrays.fill(secret,'\0');}
            },"cadence-unlock").start();
        });
    }
    private void chooseAutomatic(char[] secret){
        new Thread(()->{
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
        },"cadence-protect").start();
    }
    private String displayName(Uri uri){
        String field=android.provider.OpenableColumns.DISPLAY_NAME;
        try(android.database.Cursor c=getContentResolver().query(uri,new String[]{field},null,null,null)){
            if(c!=null&&c.moveToFirst())return c.getString(0);
        }catch(Exception ignored){}
        return "Cadence automatic backup";
    }
    private void prepareExport(char[] password){
        new Thread(()->{
            try{
                byte[] data=Archive.encode(store::export,password);
                runOnUiThread(()->{
                    if(dead)return;
                    pendingBackup=data;
                    chooseFile(true,password!=null);
                });
            }catch(Exception e){finishTransfer("Could not create the backup. Check storage and the 48 MB uncompressed limit.");}
            finally{if(password!=null)Arrays.fill(password,'\0');}
        },"cadence-backup").start();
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
        if(req==VideoPractice.VIDEO||req==VideoPractice.SUBS){
            if(code==RESULT_OK&&data!=null&&videoPractice!=null)videoPractice.chosen(req,data.getData());
            return;
        }
        if(req==75){
            if(code!=RESULT_OK||data==null||data.getData()==null){finishTransfer("");return;}
            Uri doc=data.getData();
            if(!"content".equals(doc.getScheme())){finishTransfer("Select a local or drive document.");return;}
            new Thread(()->{
                try(InputStream in=getContentResolver().openInputStream(doc)){
                    imported=new String(Archive.read(in,256000),StandardCharsets.UTF_8);
                    send("packReady",true);
                }catch(Exception e){finishTransfer("Choose a JSON pack up to 256 KB.");}
            },"cadence-pack").start();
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
        new Thread(()->{
            try{
                if(req==73){
                    if(seal==null)throw new IOException();
                    automatic.enable(uri,seal,displayName(uri));
                    finishTransfer("Automatic backup enabled. Check its status in Settings.");
                }else if(req==71){
                    if(backupIds!=null){
                        runOnUiThread(()->{if(!dead)backupPassword(null,false,uri,true);});
                        return;
                    }
                    if(backup==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){out.write(backup);}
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
        },"cadence-document").start();
    }
    private static final java.util.concurrent.ExecutorService drafts=
            java.util.concurrent.Executors.newSingleThreadExecutor();
    private android.util.AtomicFile draftFile(){
        return new android.util.AtomicFile(new File(getNoBackupFilesDir(),"live.resume"));
    }
    // Local earcons only. Never request audio focus or override system haptic settings.
    private void cue(String event,boolean sound,boolean touch){
        if(dead||!foreground||web==null)return;
        if(touch)web.performHapticFeedback("tap".equals(event)?
            HapticFeedbackConstants.VIRTUAL_KEY:HapticFeedbackConstants.CONTEXT_CLICK);
        if(!sound)return;
        int start,end;
        switch(event){
            case "connected":start=440;end=660;break;
            case "ended":start=660;end=440;break;
            case "correct":start=740;end=740;break;
            case "step":start=523;end=659;break;
            case "done":start=523;end=784;break;
            default:return;
        }
        android.media.AudioTrack track=null;
        try{
            int n="done".equals(event)?3200:start==end?1120:2080;
            short[] pcm=new short[n];
            for(int i=0;i<n;i++){
                int hz=i<n/2?start:end;
                double envelope=Math.sin(Math.PI*i*(start==end?1:2)/n);
                pcm[i]=(short)(1450*envelope*envelope*Math.sin(2*Math.PI*hz*i/16000));
            }
            track=new android.media.AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setAudioFormat(new android.media.AudioFormat.Builder().setSampleRate(16000)
                    .setChannelMask(android.media.AudioFormat.CHANNEL_OUT_MONO)
                    .setEncoding(android.media.AudioFormat.ENCODING_PCM_16BIT).build())
                .setTransferMode(android.media.AudioTrack.MODE_STATIC).setBufferSizeInBytes(n*2).build();
            if(track.write(pcm,0,n)==n)track.play();
        }catch(RuntimeException ignored){
            // Feedback is optional on devices without a usable audio route.
        }finally{
            if(track!=null)new Handler(Looper.getMainLooper()).postDelayed(track::release,500);
        }
    }

    public final class Bridge {
        @JavascriptInterface public void feel(String event,boolean sound,boolean touch){
            runOnUiThread(()->cue(event,sound,touch));
        }
        @JavascriptInterface public void checkpoint(String value){
            if(value==null||value.length()>DraftVault.MAX)return;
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
            try{return store.load();}catch(Exception e){return null;}
        }
        @JavascriptInterface public String takeImport(){
            String result=imported;imported=null;return result;
        }
        @JavascriptInterface public String session(String id){
            try{return store.session(id);}catch(Exception e){return null;}
        }
        @JavascriptInterface public boolean stage(String rows,boolean first){return store.stage(rows,first);}
        @JavascriptInterface public String diagnostics(){
            try{
                return new JSONObject().put("mic",checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==android.content.pm.PackageManager.PERMISSION_GRANTED)
                    .put("tts",ttsReady).put("space",getFilesDir().getUsableSpace()/1048576L)
                    .put("sdk",Build.VERSION.SDK_INT).put("audio",getPackageManager().hasSystemFeature("android.hardware.microphone")).toString();
            }catch(Exception e){return "{}";}
        }
        @JavascriptInterface public String autoStatus(){return automatic.status();}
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
            if(replacing){voiceSet=next;forgetStagedVoices();runOnUiThread(()->{if(videoPractice!=null)videoPractice.dispose();});}
            return true;
        }
        @JavascriptInterface public boolean ready(){return !token.isEmpty();}
        @JavascriptInterface public boolean nvidiaReady(){return !nvidiaToken.isEmpty();}
        @JavascriptInterface public boolean googleReady(){return !googleToken.isEmpty();}
        @JavascriptInterface public String reportInstruction(){return Coach.REVIEW_INSTRUCTION;}
        @JavascriptInterface public String grammarInstruction(){return Coach.GRAMMAR_REVIEW_INSTRUCTION;}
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
                    switch(action){
                        case "copyFeedbackPrompt":{
                            ClipboardManager clipboard=getSystemService(ClipboardManager.class);
                            clipboard.setPrimaryClip(ClipData.newPlainText("Cadence feedback prompt",x.getString("text")));
                            if(Build.VERSION.SDK_INT<33)Toast.makeText(MainActivity.this,"Prompt copied",Toast.LENGTH_SHORT).show();
                            break;
                        }
                        case "key":keyDialog("");break;
                        case "forget":setToken("","",false);break;
                        case "nvidiaKey":keyDialog("nvidia-");break;
                        case "forgetNvidia":setToken("nvidia-","",false);break;
                        case "googleKey":keyDialog("google-");break;
                        case "forgetGoogle":endLive();setToken("google-","",false);break;
                        case "liveStart":if(live==null&&pendingLive==0)liveTapeId=x.optString("voiceId","");beginLive(x.getInt("id"),x.optBoolean("test"));break;
                        case "liveEnd":
                            int liveId=x.getInt("id");
                            if((live!=null&&live.id==liveId)||pendingLive==liveId)endLive();
                            break;
                        case "previewStart":case "previewPlay":
                                if(live==null||live.id!=x.getInt("id")||!live.test||!foreground)break;
                                if("previewStart".equals(action))live.startPreview();
                                else live.play(x.getString("data"));
                                break;
                            case "liveMic":case "liveMute":case "livePlay":case "liveInterrupt":
                            if(live==null||live.id!=x.getInt("id")||live.test||!foreground)break;
                            if("liveMic".equals(action))live.startAudio();
                            else if("liveMute".equals(action))live.mute(x.getBoolean("muted"));
                            else if("liveInterrupt".equals(action))live.interrupt();
                            else live.play(x.getString("data"));
                            break;
                        case "link":external(x.optString("page"));break;
                        case "video21":case "resumeVideo21":
                            if(!foreground||take!=null||live!=null)break;
                            silence();
                            if(videoPractice==null)videoPractice=new VideoPractice(MainActivity.this);
                            if("video21".equals(action))videoPractice.pick(VideoPractice.VIDEO);
                            else videoPractice.open();
                            break;
                        case "score21":analysePhone(id,x.getInt("target"));break;
                        case "chooseClip":selectClip();break;
                        case "listenClip":playClip();break;
                        case "forgetClip":selectedClip=null;silence();break;
                        case "stopStream20":if(stream20==x.optInt("id"))stream20=0;break;
                        case "record":
                            if(take!=null||live!=null){warn("Finish the active session before recording.");break;}
                            stream20=x.optInt("stream20");wantCaptions=x.optBoolean("captions");record(x.getInt("seconds"));break;
                        case "pause":if(take!=null){take.pause();keepAwake(false);}break;
                        case "resume":if(take!=null&&foreground){take.resume();keepAwake(true);}break;
                        case "stop":
                            finishTake();break;
                        case "silence":silence();break;
                        case "paperAudio":playPaper(x.getString("clip"),x.getString("utterance"));break;
                        case "speak":
                            silence();
                            readExercise(x);
                                break;
                            case "play":play(id,x.optInt("position"),x.optDouble("speed",1),x.optInt("from21"),x.optInt("to21"));break;
                        case "speed20":
                            if(player!=null&&!id.isEmpty()&&id.equals(playbackId)){
                                try{player.setPlaybackParams(player.getPlaybackParams().setSpeed((float)Math.max(.75,Math.min(1.5,x.optDouble("speed",1)))));}
                                catch(Exception e){send("message","Speed controls unavailable on this device.");}
                            }
                            break;
                        case "seek20":
                            if(player!=null&&id.equals(playbackId)&&!id.isEmpty()){
                                int pos=x.has("position")?x.getInt("position"):player.getCurrentPosition()+x.optInt("delta");
                                player.seekTo(Math.max(0,Math.min(pos,player.getDuration()-1)));
                            }
                            break;
                        case "protect20":if(take==null&&live==null)protectVoice(audio(id));break;
                        case "delete":silence();VoiceArchive.delete(audio(id));break;
                        case "prune":
                            HashSet<String> names=new HashSet<>();JSONArray list=x.getJSONArray("ids");
                            for(int i=0;i<list.length();i++)names.add(list.getString(i)+".wav");
                            cleanVoices();
                            File[] files=voiceDirectory().listFiles();
                            if(files!=null&&take==null&&live==null)for(File f:files){
                                if(!f.getName().endsWith(".wav"))continue;
                                if(names.contains(f.getName()))protectVoice(f);
                                else VoiceArchive.delete(f);
                            }
                            break;
                        case "freeModels":ask(x,true,Coach.Service.FREE);break;
                        case "googleModels":ask(x,true,Coach.Service.GOOGLE);break;
                        case "testNvidia":ask(x,true,Coach.Service.NVIDIA);break;
                        case "transcribe20":
                            x.remove("fallbacks");x.put("captionJob",true);
                            ask(x,false,Coach.Service.GOOGLE);break;
                        case "liveReview":
                            x.remove("captionJob");
                            if("nvidia".equals(x.optString("provider")))ask(x,false,Coach.Service.NVIDIA);
                            else if("google".equals(x.optString("provider")))ask(x,false,Coach.Service.GOOGLE);
                            else if("free".equals(x.optString("provider")))ask(x,false,Coach.Service.FREE);
                            else warn("Unknown coach.");
                            break;
                        case "test":ask(x,true,Coach.Service.AUDIO);break;
                        case "topic":
                            if(x.optBoolean("allowCredits"))ask(x,false,false,Coach.Service.AUDIO);
                            else warn("Recorded AI requests are off. Check Settings.");
                            break;
                        case "analyse":
                            if("google".equals(x.optString("provider"))){
                                x.remove("fallbacks");
                                ask(x,false,true,Coach.Service.GOOGLE);
                            }else if(x.optBoolean("allowCredits"))ask(x,false,true,Coach.Service.AUDIO);
                            else warn("Recorded AI requests are off. Check Settings.");
                            break;
                        case "cancel":cancel();break;
                        case "export":prepareExport(null);break;
                        case "autoSetup":backupPassword(null,true);break;
                        case "packFile":
                            try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                                .setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),75);}
                            catch(Exception e){finishTransfer("No document picker available.");}
                            break;
                        case "retention":automatic.retention(x.getInt("days"));automatic.changed(true);refreshBackup.run();break;
                        case "localRestore":
                            new Thread(()->{
                                try{
                                    byte[] bytes=automatic.restore(id);
                                    runOnUiThread(()->{if(!dead)backupPassword(bytes,false);});
                                }catch(Exception e){finishTransfer("Unable to open restore point.");}
                            },"cadence-snapshot").start();
                            break;
                        case "autoNow":automatic.changed(true);refreshBackup.run();break;
                        case "autoStop":automatic.disable();refreshBackup.run();break;
                        case "discardBundle21":forgetStagedVoices();break;
                        case "bundle21":{
                            JSONArray refs=x.getJSONArray("ids");ArrayList<String> ids=new ArrayList<>();
                            for(int i=0;i<refs.length();i++){
                                String ref=refs.getString(i);
                                if(!audio(ref).isFile()){finishTransfer("A recording is missing. Check your journal.");return;}
                                ids.add(ref);
                            }
                            if(ids.isEmpty()){finishTransfer("Keep a recording first.");break;}
                            backupIds=ids;chooseFile(true,true);break;
                        }
                        case "protectedExport":backupPassword(null,false);break;
                        case "import":chooseFile(false,false);break;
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
    @Override public void onBackPressed(){web.evaluateJavascript("window.goBack ? window.goBack() : Device.command('exit','{}')",null);}
    @Override protected void onResume(){
        super.onResume();foreground=true;automatic.resume();
        if(web!=null){
            web.onResume();
            if(Build.VERSION.SDK_INT>=31)web.evaluateJavascript("window.applyAccent && window.applyAccent()",null);
        }
        if(pendingLive!=0&&checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)startPendingLive();
    }
    @Override protected void onPause(){
        foreground=false;silence();if(videoPractice!=null)videoPractice.pause();
        if(live!=null){
            int id=live.id;endLive();liveEvent(id,"error","Live session ended when you left Cadence.");
        }
        if(take!=null){take.pause();keepAwake(false);}
        send("suspended",true);if(web!=null)web.onPause();super.onPause();
    }
    @Override protected void onDestroy(){
        dead=true;if(videoPractice!=null)videoPractice.dispose();endLive();cancel();silence();forgetStagedVoices();
        if(take!=null){take.finish();take.file.delete();}
        if(captions!=null)captions.complete(true);
        if(tts!=null)tts.shutdown();
        web.removeJavascriptInterface("Surface21");web.removeJavascriptInterface("Device");web.destroy();pendingBackup=null;pendingSeal=null;imported=null;
        if(automatic.observer==refreshBackup)automatic.observer=null;
        super.onDestroy();
    }
}
