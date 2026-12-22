window.LernweltAudio=(()=>{
 let enabled=true,audioContext,masterGain;
 const listeners=new Set();
 const speechSupported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 function notify(){
  listeners.forEach(listener=>listener(enabled));
 }
 function prepare(){
  if(!enabled)return null;
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass){setEnabled(false);return null;}
  try{
   if(!audioContext){
    audioContext=new AudioContextClass();
    masterGain=audioContext.createGain();
    masterGain.connect(audioContext.destination);
   }
   masterGain.gain.setValueAtTime(enabled?1:0,audioContext.currentTime);
   return audioContext;
  }catch{
   setEnabled(false);return null;
  }
 }
 function resumeContext(context){
  return context.state==='suspended'?context.resume():Promise.resolve();
 }
 function unlock(){
  const context=prepare();
  if(context)resumeContext(context).catch(()=>{});
 }
 function setEnabled(value){
  enabled=value;
  if(!enabled){
   cancelSpeech();
   if(audioContext&&masterGain)masterGain.gain.setValueAtTime(0,audioContext.currentTime);
  }else{
   const context=prepare();
   if(context)resumeContext(context).catch(()=>{});
  }
  notify();
  return enabled;
 }
 function toggle(){
  return setEnabled(!enabled);
 }
 function onChange(listener){
  listeners.add(listener);listener(enabled);
  return()=>listeners.delete(listener);
 }
 function playNotes(notes,gap,duration,volume,type){
  const context=prepare();
  if(!context)return;
  const schedule=()=>{
   if(!enabled||context.state!=='running')return;
   try{
    const start=context.currentTime+.03;
    notes.forEach((frequency,i)=>{
     const oscillator=context.createOscillator();
     const gain=context.createGain();
     const noteStart=start+i*gap;
     oscillator.type=type;
     oscillator.frequency.setValueAtTime(frequency,noteStart);
     gain.gain.setValueAtTime(0,noteStart);
     gain.gain.linearRampToValueAtTime(volume,noteStart+.025);
     gain.gain.exponentialRampToValueAtTime(.001,noteStart+duration);
     oscillator.connect(gain);
     gain.connect(masterGain);
     oscillator.start(noteStart);
     oscillator.stop(noteStart+duration+.02);
    });
   }catch{
    setEnabled(false);
   }
  };
  if(context.state==='running')schedule();
  else resumeContext(context).then(schedule).catch(()=>{});
 }
 function playSuccess(){
  playNotes([523.25,659.25,783.99,1046.5],.13,.3,.14,'sine');
 }
 function playTimeout(){
  playNotes([392,329.63,261.63],.22,.38,.12,'triangle');
 }
 function playWrong(){
  playNotes([329.63,277.18],.09,.16,.08,'triangle');
 }
 function playPreview(){
  playNotes([659.25,880],.09,.18,.1,'sine');
 }
 function cancelSpeech(){
  if(speechSupported)window.speechSynthesis.cancel();
 }
 function getVoice(language){
  if(!speechSupported)return null;
  const lang=language.toLowerCase(),shortLang=lang.split('-')[0];
  const voices=window.speechSynthesis.getVoices();
  return voices.find(voice=>voice.lang.toLowerCase()===lang)||voices.find(voice=>voice.lang.toLowerCase().startsWith(shortLang))||null;
 }
 function getFrenchVoice(){return getVoice('fr-FR');}
 function hasFrenchVoice(){
  return Boolean(getFrenchVoice());
 }
 function hasGermanVoice(){
  return Boolean(getVoice('de-DE'));
 }
 function speak(text,options={}){
  if(!enabled||!speechSupported)return false;
  try{
   cancelSpeech();
   const utterance=new window.SpeechSynthesisUtterance(text);
   const language=options.lang||'fr-FR';
   const voice=getVoice(language);
   utterance.lang=language;
   utterance.rate=options.rate||.85;
   utterance.pitch=1;
   if(voice)utterance.voice=voice;
   utterance.onstart=()=>{if(options.onStart)options.onStart();};
   utterance.onend=()=>{if(options.onEnd)options.onEnd();};
   utterance.onerror=event=>{if(options.onError)options.onError(event);};
   window.speechSynthesis.speak(utterance);
   return true;
  }catch{
   if(options.onError)options.onError();
   return false;
  }
 }
 document.addEventListener('pointerdown',unlock,{once:true});
 document.addEventListener('keydown',unlock,{once:true});
 return{
  toggle,setEnabled,onChange,playSuccess,playTimeout,playWrong,playPreview,speak,cancelSpeech,
  hasFrenchVoice,hasGermanVoice,isEnabled:()=>enabled,speechSupported
 };
})();
