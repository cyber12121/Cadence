'use strict';

// This channel uses the existing one-use Live token and socket, with no partner,
// no tools, no speaker and no background retry. Android still owns the recording.
let captionSocket20=null,cloudChoice20=null;
function captionChoice20(l){
 if(!googleReady||target21(l.phone21))return '';
 const on=cloudChoice20?.lesson===l;
 return '<button class="switchline" data-a="cloud20" role="switch" aria-checked="'+on+'">Gemini Live captions<span class="switch '+(on?'yes':'')+'"></span></button>'+
 (on?'<small class="modelId">'+esc(cloudChoice20.model)+' · This take only</small>':'');
}
function chooseCloud20(){
 if(page!=='setup'||!googleReady)return;
 if(cloudChoice20?.lesson===lesson){cloudChoice20=null;render(false);return}
 sheet('Use Gemini captions?', '<p>Starting this take streams your microphone to Google for live transcription. Cadence records locally. No partner voice, saved history or feedback request is sent.</p><b class="modelId">'+esc(selectedModel('captions'))+'</b><p>This uses Live quota and may incur charges. Only this take will use Google.</p>',
  btn('agreeCloud20','Use for this take','btn','',selectedModel('captions'))+btn('pickModel','Change caption model','link','','captions')+btn('dismiss','Keep offline','btn alt'));
}
class Dictation20 extends GeminiLive {
 constructor(model){
  super({test:true,model,command:send});
  this.dictation=true;this.started=false;this.marks=[];this.text='';
 }
 start(){
  captionSocket20=this;trackUse('live');busy='Preparing Gemini captions';
  sheet('Gemini Live','<div class="pending"><span class="spin"></span><b>Connecting for captions…</b></div><small>Your microphone is off until connected.</small>',btn('cancel','Cancel','btn alt'));
  this.timeout=setTimeout(()=>this.end('Gemini timed out. Try recording offline.'),26000);
  this.command('liveStart',{test:true});
 }
 native(event){
  if(event.id!==this.id||this.closed)return;
  if(event.type==='token')this.connect(event.data);
  else if(event.type==='error')this.end(event.data);
 }
 receive(message){
  if(this.closed)return;
  if(message.error||message.goAway)return this.end('Gemini captions stopped. Check model access and quota.');
  if(message.setupComplete&&!this.configured){
   clearTimeout(this.timeout);this.configured=true;
   this.command('liveEnd');
   this.send({realtimeInput:{activityStart:{}}});
   if(this.closed)return;
   this.started=true;busy='';hide();
   send('record',{seconds:lesson.seconds,stream20:this.id});
   return;
  }
  const c=message.serverContent;
  if(!c)return;
  const fragment=c.inputTranscription;
  if(fragment?.text){
   if(this.text.length+fragment.text.length>60000)return this.end('Caption limit reached.');
   if(!this.marks.length||this.newLine.input){
    if(this.text&&!/\s$/.test(this.text)&&!/^\s/.test(fragment.text))this.text+=' ';
    this.marks.push({at:Math.max(0,Math.floor(met?.seconds||0)-2),start:this.text.length});
   }
   this.text+=fragment.text;
   updateCaption20({id:met?.id,text:this.text});
  }
  if(fragment?.finished)this.newLine.input=true;
  if(this.done&&(c.turnComplete||c.generationComplete))this.end();
 }
 pcm(v){
  if(!this.started||this.closed||this.done||v.id!==this.id)return;
  this.send({realtimeInput:{audio:{mimeType:'audio/pcm;rate=16000',data:v.data}}});
 }
 finish(data){
  this.done=data;
  if(this.closed)return this.commit(true);
  this.timeout=setTimeout(()=>this.end('Check the final words in your captions.'),3800);
  this.send({realtimeInput:{activityEnd:{}}});
 }
 commit(incomplete){
  const data=this.done;if(!data)return;
  this.done=null;captionSocket20=null;
  const caption=clean20(this.text,60000);
  completed({...data,caption,captionBy:'Gemini Live · '+this.model,incomplete:incomplete||!caption,
   marks20:cleanMarks20(this.marks,{...data,caption})});
 }
 end(message=''){
  if(this.closed)return;
  this.closed=true;clearTimeout(this.timeout);
  if(!this.configured)this.command('liveEnd');
  if(this.socket){
   this.socket.onopen=this.socket.onclose=this.socket.onmessage=this.socket.onerror=null;
   try{this.socket.close(1000)}catch(e){}
  }
  this.ephemeral='';
  if(!this.started){busy='';started=false;captionSocket20=null;hide();page='setup';render(false)}
  else if(this.done)this.commit(!!message);
  else{
   send('stopStream20',{id:this.id});
   updateCaption20({id:met?.id,text:this.text,partial:true});
  }
  if(message)toast(message);
 }
}
function stopCaption20(){
 if(captionSocket20){captionSocket20.end();captionSocket20=null}
}
