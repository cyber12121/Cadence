package app.cadence.coach;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.concurrent.ArrayBlockingQueue;
import org.json.*;

/** Feed the existing mic stream to Android's offline recognizer. Never open a second mic. */
final class CaptionStream implements RecognitionListener {
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ArrayBlockingQueue<byte[]> queue=new ArrayBlockingQueue<>(100);
    private final String id;
    private final MainActivity owner;
    private SpeechRecognizer recognizer;
    private ParcelFileDescriptor input;
    private OutputStream output;
    private final StringBuilder settled=new StringBuilder();
    private String interim="";
    private volatile boolean ended;
    private boolean stopping,partialOnly;
    private Runnable onDone;
    private Thread writer;
    private static final byte[] EOF=new byte[0];
    CaptionStream(MainActivity owner,String id){this.owner=owner;this.id=id;}
    static boolean supported(Context c){
        try{return android.os.Build.VERSION.SDK_INT>=33&&SpeechRecognizer.isOnDeviceRecognitionAvailable(c);}
        catch(Exception ignored){return false;}
    }
    void start(){
        try{
            recognizer=SpeechRecognizer.createOnDeviceSpeechRecognizer(owner);
            recognizer.setRecognitionListener(this);
            ParcelFileDescriptor[] pipe=ParcelFileDescriptor.createPipe();
            input=pipe[0];output=new ParcelFileDescriptor.AutoCloseOutputStream(pipe[1]);
            Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US")
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true)
                .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE,input)
                .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT,1)
                .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE,Take.RATE)
                .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING,android.media.AudioFormat.ENCODING_PCM_16BIT)
                .putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION,RecognizerIntent.EXTRA_AUDIO_SOURCE);
            recognizer.startListening(i);
            writer=new Thread(()->{
                try(OutputStream stream=output){
                    while(!ended){
                        byte[] block=queue.take();
                        if(block==EOF)break;
                        stream.write(block);
                    }
                }catch(Exception ignored){main.post(()->complete(true));}
            },"cadence-captions");
            writer.start();
        }catch(Exception e){complete(true);}
    }
    void offer(byte[] pcm){
        if(!ended&&!queue.offer(pcm.clone()))main.post(()->complete(true));
    }
    void finish(Runnable done){
        if(ended){done.run();return;}
        stopping=true;onDone=done;
        if(!queue.offer(EOF))complete(true);
        else main.postDelayed(()->complete(true),1800);
    }
    JSONObject attach(JSONObject stats){
        try{stats.put("caption",text()).put("incomplete",partialOnly||!interim.isEmpty());}
        catch(Exception ignored){}
        return stats;
    }
    private String text(){return (settled.toString()+" "+interim).trim();}
    private void notifyPage(){
        try{owner.send("caption20",new JSONObject().put("id",id).put("text",text()).put("partial",partialOnly));}
        catch(Exception ignored){}
    }
    void complete(boolean interrupted){
        if(ended)return;
        ended=true;partialOnly=interrupted||!stopping;
        if(writer!=null)writer.interrupt();
        try{if(recognizer!=null)recognizer.destroy();}catch(Exception ignored){}
        try{if(input!=null)input.close();}catch(Exception ignored){}
        try{if(output!=null)output.close();}catch(Exception ignored){}
        notifyPage();
        if(onDone!=null)onDone.run();
    }
    private void accept(Bundle b,boolean commit){
        if(ended||b==null)return;
        ArrayList<String> values=b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if(values==null||values.isEmpty()||values.get(0)==null||values.get(0).trim().isEmpty())return;
        interim=values.get(0).trim();
        if(text().length()>60000){interim="";complete(true);return;}
        if(commit){settled.append(interim).append(' ');interim="";}
        notifyPage();
    }
    public void onSegmentResults(Bundle b){accept(b,true);}
    public void onPartialResults(Bundle b){accept(b,false);}
    public void onResults(Bundle b){if(settled.length()==0)accept(b,true);complete(false);}
    public void onEndOfSegmentedSession(){complete(false);}
    public void onError(int code){complete(true);}
    public void onReadyForSpeech(Bundle b){}
    public void onBeginningOfSpeech(){}
    public void onRmsChanged(float value){}
    public void onBufferReceived(byte[] data){}
    public void onEndOfSpeech(){}
    public void onEvent(int event,Bundle b){}
}
