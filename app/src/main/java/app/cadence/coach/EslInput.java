package app.cadence.coach;

import android.content.Context;
import android.content.Intent;
import android.os.*;
import android.speech.*;
import java.util.ArrayList;
import org.json.JSONObject;
import org.json.JSONException;

/** A single user-initiated utterance, bound to one question. Main thread only. */
final class EslInput implements RecognitionListener {
    static boolean available(Context context){
        try{return Build.VERSION.SDK_INT>=31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(context);}
        catch(RuntimeException ex){return false;}
    }
    static void reply(MainActivity owner,String token,String text,String error){
        try{owner.send("eslResult31",new JSONObject().put("token",token).put("text",text).put("error",error));}
        catch(JSONException ignored){}
    }
    private final MainActivity owner;
    final String token;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private SpeechRecognizer mic;
    private String partial="";
    private boolean closed;
    EslInput(MainActivity owner,String token){this.owner=owner;this.token=token;}
    void start(){
        try{
            mic=SpeechRecognizer.createOnDeviceSpeechRecognizer(owner);
            mic.setRecognitionListener(this);
            Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US")
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);
            mic.startListening(intent);
            handler.postDelayed(()->stop(false),90000);
        }catch(RuntimeException ex){finish("Install offline English speech recognition or type your answer.");}
    }
    void stop(boolean cancel){
        if(closed)return;
        if(cancel){finish(null);return;}
        handler.removeCallbacksAndMessages(null);
        handler.postDelayed(()->finish(""),5000);
        try{mic.stopListening();}catch(RuntimeException ex){finish("");}
    }
    private void finish(String error){
        if(closed)return;
        closed=true;
        handler.removeCallbacksAndMessages(null);
        if(owner.eslInput==this)owner.eslInput=null;
        if(mic!=null)try{mic.destroy();}catch(RuntimeException ignored){}
        if(error!=null)reply(owner,token,partial,partial.isEmpty()?(error.isEmpty()?"No speech detected. Try again or type.":error):"");
    }
    public void onPartialResults(Bundle b){
        ArrayList<String> values=b==null?null:b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if(values!=null&&!values.isEmpty()&&values.get(0)!=null&&!values.get(0).trim().isEmpty())partial=values.get(0).trim();
    }
    public void onResults(Bundle b){onPartialResults(b);finish("");}
    public void onError(int code){finish(code==7||code==6?"No speech detected. Try again or type.":"Check offline English recognition and microphone access, or type your answer.");}
    public void onReadyForSpeech(Bundle b){}
    public void onBeginningOfSpeech(){}
    public void onRmsChanged(float value){}
    public void onBufferReceived(byte[] data){}
    public void onEndOfSpeech(){}
    public void onEvent(int type,Bundle b){}
}
