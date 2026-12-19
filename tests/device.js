// Browser-only test double. Never packaged in the APK.
let saved='',calls=[],connected=false;
window.Device={
 load:()=>saved,
 save:x=>(saved=x,true),
 ready:()=>connected,
 googleReady:()=>false,
 nvidiaReady:()=>false,
 command:(method,body)=>{calls.push([method,JSON.parse(body)])},
 exists:()=>true,
 meter:()=>JSON.stringify({seconds:11,voice:7,amp:35,paused:false})
};
window.onerror=(message,file,line)=>{document.body.dataset.problem=message+' @ '+line};
