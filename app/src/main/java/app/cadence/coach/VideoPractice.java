package app.cadence.coach;

import android.app.Dialog;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

/** No remote URLs, file permissions or uploads. User-selected content lives for this Activity only. */
final class VideoPractice {
    static final int VIDEO=81,SUBS=82;
    private final MainActivity owner;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private Dialog dialog;
    private VideoView video;
    private MediaPlayer media;
    private AudioFocusRequest videoFocus;
    private boolean requestFocus(){
        AudioManager manager=owner.getSystemService(AudioManager.class);
        if(manager==null)return true;
        abandonFocus();
        AudioFocusRequest request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build())
            .setOnAudioFocusChangeListener(change->{
                if(change<0&&change!=AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK)pause();
            }).build();
        if(manager.requestAudioFocus(request)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED)return false;
        videoFocus=request;
        return true;
    }
    private void abandonFocus(){
        AudioFocusRequest prior=videoFocus;
        videoFocus=null;
        if(prior!=null){
            AudioManager manager=owner.getSystemService(AudioManager.class);
            if(manager!=null)manager.abandonAudioFocusRequest(prior);
        }
    }
    private Uri source;
    private TextView line,elapsed;
    private SeekBar seek;
    private Button play,loop,mark,speed,visibility;
    private boolean hidden,repeat,scrubbing;
    private int a,b,position,until,rate=1;
    private long lastSeek;
    private List<ClipCues> cues=Collections.emptyList();
    private static final float[] SPEEDS={.75f,1f,1.25f,1.5f};
    VideoPractice(MainActivity owner){this.owner=owner;}
    private int dp(float n){return Math.round(n*owner.getResources().getDisplayMetrics().density);}
    private void toast(String text){Toast.makeText(owner,text,Toast.LENGTH_SHORT).show();}
    void pick(int code){
        pause();
        Intent it=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(code==VIDEO?"video/*":"*/*");
        try{owner.startActivityForResult(it,code);}catch(Exception e){toast("No file picker available.");}
    }
    void chosen(int code,Uri uri){
        if(uri==null||!"content".equals(uri.getScheme()))return;
        if(code==VIDEO){
            source=uri;position=a=b=until=0;hidden=repeat=false;rate=1;
            cues=Collections.emptyList();open();return;
        }
        Dialog active=dialog;
        new Thread(()->{
            try(InputStream in=owner.getContentResolver().openInputStream(uri)){
                List<ClipCues> rows=ClipCues.parse(new String(Archive.read(in,2000000),StandardCharsets.UTF_8));
                if(rows.isEmpty())throw new IOException();
                ui.post(()->{if(dialog==active&&active!=null){cues=rows;hidden=false;visibility.setText("Hide text");toast(rows.size()+" captions loaded");}});
            }catch(Exception e){ui.post(()->{if(dialog==active&&active!=null)toast("Choose a UTF-8 SRT or WebVTT file under 2 MB.");});}
        },"cadence-subtitles").start();
    }
    private LinearLayout row(LinearLayout body){
        LinearLayout r=new LinearLayout(owner);r.setGravity(Gravity.CENTER_VERTICAL);
        body.addView(r,new LinearLayout.LayoutParams(-1,-2));return r;
    }
    private Button button(LinearLayout row,String title,Runnable click,boolean primary){
        Button btn=new Button(owner);btn.setText(title);btn.setAllCaps(false);btn.setTextSize(14);
        btn.setTextColor(primary?0xff0a352a:0xffd2f8e9);btn.setPadding(dp(5),dp(6),dp(5),dp(6));
        btn.setMinHeight(dp(49));btn.setMinimumHeight(dp(49));btn.setMinWidth(0);btn.setMinimumWidth(0);
        GradientDrawable bg=new GradientDrawable();bg.setCornerRadius(dp(23));bg.setColor(primary?0xff8ae4c4:0xff203b33);
        btn.setBackground(bg);btn.setOnClickListener(v->click.run());
        LinearLayout.LayoutParams params=new LinearLayout.LayoutParams(0,-2,1);
        params.setMargins(dp(3),dp(4),dp(3),dp(4));row.addView(btn,params);return btn;
    }
    private TextView label(LinearLayout body,String text,int size){
        TextView t=new TextView(owner);t.setTextColor(0xffeff7f3);t.setTextSize(size);t.setText(text);
        t.setPadding(dp(5),dp(8),dp(5),dp(8));t.setGravity(Gravity.CENTER);body.addView(t,new LinearLayout.LayoutParams(-1,-2));return t;
    }
    void open(){
        if(source==null){pick(VIDEO);return;}
        if(dialog!=null)return;
        owner.silence();
        Dialog d=new Dialog(owner,android.R.style.Theme_Material_NoActionBar);dialog=d;
        LinearLayout root=new LinearLayout(owner);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff101716);
        boolean wide=owner.getResources().getDisplayMetrics().widthPixels>owner.getResources().getDisplayMetrics().heightPixels;
        if(wide)root.setOrientation(LinearLayout.HORIZONTAL);
        FrameLayout frame=new FrameLayout(owner);frame.setBackgroundColor(Color.BLACK);
        root.addView(frame,wide?new LinearLayout.LayoutParams(0,-1,1):new LinearLayout.LayoutParams(-1,0,1));
        VideoView current=video=new VideoView(owner);
        frame.addView(current,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));
        ScrollView scroll=new ScrollView(owner);
        root.addView(scroll,wide?new LinearLayout.LayoutParams(0,-1,1):new LinearLayout.LayoutParams(-1,0,1.45f));
        LinearLayout body=new LinearLayout(owner);body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(12),dp(6),dp(12),dp(24));scroll.addView(body);
        elapsed=label(body,"Preparing video…",14);
        seek=new SeekBar(owner);body.addView(seek,new LinearLayout.LayoutParams(-1,dp(48)));seek.setContentDescription("Video position");
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onStartTrackingTouch(SeekBar v){scrubbing=true;}
            public void onStopTrackingTouch(SeekBar v){scrubbing=false;move(v.getProgress());}
            public void onProgressChanged(SeekBar v,int pos,boolean user){if(user&&!scrubbing)move(pos);}
        });
        LinearLayout controls=row(body);
        button(controls,"−5 s",()->move(now()-5000),false);
        play=button(controls,"Play",()->{if(video.isPlaying())pause();else start();},true);
        button(controls,"+5 s",()->move(now()+5000),false);
        speed=button(controls,SPEEDS[rate]+"×",()->{rate=(rate+1)%SPEEDS.length;speed.setText(SPEEDS[rate]+"×");if(video.isPlaying())applyRate();},false);
        line=label(body,"Choose a section or load captions.",18);
        LinearLayout marks=row(body);
        mark=button(marks,"Mark start",this::boundary,false);
        loop=button(marks,repeat?"Loop on":"Loop off",this::toggle,false);
        button(marks,"Reset",()->{a=b=until=0;repeat=false;mark.setText("Mark start");loop.setText("Loop off");},false);
        LinearLayout actions=row(body);
        button(actions,"Shadow",()->practice(true),true);button(actions,"Summarise",()->practice(false),true);
        LinearLayout subs=row(body);
        button(subs,"SRT / VTT",()->pick(SUBS),false);
        visibility=button(subs,hidden?"Show text":"Hide text",()->{hidden=!hidden;visibility.setText(hidden?"Show text":"Hide text");},false);
        button(subs,"Loop line",this::loopCue,false);
        button(row(body),"Close video",d::dismiss,false);
        d.setContentView(root);
        d.setOnDismissListener(v->{
            if(dialog!=d)return;
            pause();ui.removeCallbacks(tick);current.stopPlayback();media=null;video=null;dialog=null;
        });
        current.setOnPreparedListener(m->{
            if(dialog!=d)return;media=m;seek.setMax(m.getDuration());current.seekTo(position);ui.post(tick);
        });
        current.setOnCompletionListener(m->{if(dialog==d){if(repeat){move(a);start();}else{play.setText("Play");move(0);}}});
        current.setOnErrorListener((m,w,e)->{if(dialog==d){source=null;d.dismiss();toast("Cannot play this file. Try another local video.");}return true;});
        d.show();
        if(Build.VERSION.SDK_INT>=30)root.setOnApplyWindowInsetsListener((v,i)->{
            Insets in=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            v.setPadding(in.left,in.top,in.right,in.bottom);return i;
        });
        current.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build());
        current.setVideoURI(source);
    }
    private int now(){return media==null||video==null?position:Math.max(0,video.getCurrentPosition());}
    private void move(int p){
        if(media==null)return;
        position=Math.max(0,Math.min(p,seek.getMax()-1));lastSeek=SystemClock.elapsedRealtime();
        try{media.seekTo(position,MediaPlayer.SEEK_CLOSEST);}catch(Exception e){video.seekTo(position);}
    }
    private void applyRate(){
        try{media.setPlaybackParams(media.getPlaybackParams().setSpeed(SPEEDS[rate]));}
        catch(Exception e){rate=1;speed.setText("1×");toast("This device cannot change speed.");}
    }
    void pause(){
        if(video!=null&&media!=null){
            try{position=now();video.pause();}catch(IllegalStateException ignored){}
            play.setText("Play");
        }
        abandonFocus();
    }
    void dispose(){if(dialog!=null)dialog.dismiss();source=null;cues=Collections.emptyList();}
    private void start(){
        if(media==null||video==null)return;
        if(!requestFocus()){toast("Audio is in use by another app.");return;}
        if(repeat&&(now()<a||now()>=b))move(a);
        try{video.start();applyRate();play.setText("Pause");}
        catch(IllegalStateException e){pause();toast("Could not start playback. Reopen the video.");}
    }
    private void boundary(){
        if(media==null)return;
        if(until==0){a=now();b=0;until=1;repeat=false;mark.setText("Mark end");loop.setText("Loop off");}
        else if(now()-a>=400){b=now();until=0;mark.setText("Mark start");toggle();}
        else toast("Select at least 0.4 seconds.");
    }
    private void toggle(){
        if(b<=a){toast("Mark the start and end first.");return;}
        repeat=!repeat;loop.setText(repeat?"Loop on":"Loop off");
        if(repeat){move(a);start();}
    }
    private void loopCue(){
        int i=ClipCues.at(cues,now());
        if(i<0){toast("Load captions and play to a line first.");return;}
        a=cues.get(i).start;b=Math.min(cues.get(i).end,seek.getMax());repeat=false;until=0;mark.setText("Mark start");toggle();
    }
    private static String stamp(int ms){return String.format(Locale.ROOT,"%02d:%02d",ms/60000,(ms/1000)%60);}
    private final Runnable tick=new Runnable(){
        public void run(){
            if(dialog==null||media==null)return;
            int time=now();
            if(repeat&&time>=b&&video.isPlaying()&&SystemClock.elapsedRealtime()-lastSeek>250)move(a);
            if(!scrubbing)seek.setProgress(time);
            elapsed.setText(stamp(time)+" / "+stamp(seek.getMax())+(b>a?"    ·    "+stamp(a)+" – "+stamp(b):until==1?"    ·    Start "+stamp(a):""));
            int index=ClipCues.at(cues,time);
            line.setText(hidden?"Captions hidden":index>=0?cues.get(index).text:cues.isEmpty()?"Listen once, then mark a section.":"…");
            ui.postDelayed(this,120);
        }
    };
    private void practice(boolean shadow){
        if(media==null)return;
        int at=now(),index=ClipCues.at(cues,at);
        if(b<=a&&at<500&&index<0){toast("Play a section first.");return;}
        int start=b>a?a:index>=0&&shadow?cues.get(index).start:0;
        int stop=b>a?b:index>=0&&shadow?cues.get(index).end:at;
        String text="";
        if(shadow&&!hidden&&index>=0)text=cues.get(index).text;
        pause();dialog.dismiss();ui.post(()->position=start);
        try{owner.send("videoPractice21",new JSONObject().put("shadow",shadow).put("start",stamp(start)).put("end",stamp(stop)).put("line",text));}
        catch(JSONException ignored){}
    }
}
