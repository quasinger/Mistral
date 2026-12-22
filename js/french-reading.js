(()=>{
 const sentences=[
  {text:'Le chat dort sur le tapis.',translation:'Die Katze schläft auf dem Teppich.',emoji:'🐱'},
  {text:'Léa lit une histoire dans sa chambre.',translation:'Léa liest eine Geschichte in ihrem Zimmer.',emoji:'📚'},
  {text:'Nous allons à l’école à pied.',translation:'Wir gehen zu Fuß zur Schule.',emoji:'🏫'},
  {text:'Le petit chien joue avec une balle rouge.',translation:'Der kleine Hund spielt mit einem roten Ball.',emoji:'🐶'},
  {text:'Maman prépare une soupe avec des légumes.',translation:'Mama bereitet eine Suppe mit Gemüse zu.',emoji:'🥣'},
  {text:'Les oiseaux chantent dans les arbres.',translation:'Die Vögel singen in den Bäumen.',emoji:'🐦'},
  {text:'Mon frère range ses livres sur l’étagère.',translation:'Mein Bruder räumt seine Bücher ins Regal.',emoji:'📖'},
  {text:'Après la pluie, nous voyons un arc-en-ciel.',translation:'Nach dem Regen sehen wir einen Regenbogen.',emoji:'🌈'}
 ];
 function mount(root){
  let index=0,speaking=false;
  const $=id=>root.querySelector(`#${id}`);
  const audio=window.LernweltAudio;
  function setSpeaking(value){
   speaking=value;
   $('read-sentence').textContent=value?'■ Stopp':'▶ Vorlesen';
   $('read-sentence').className='read-button'+(value?' speaking':'');
  }
  function updateAudioState(enabled){
   $('read-sentence').disabled=!enabled||!audio.speechSupported;
   if(!enabled){
    audio.cancelSpeech();setSpeaking(false);
    $('reading-status').textContent='Ton ist aus. Schalte oben den Ton ein, um den Satz zu hören.';
    $('reading-status').className='feedback error';
   }else if(!audio.speechSupported){
    $('reading-status').textContent='Vorlesen wird von diesem Browser nicht unterstützt.';
    $('reading-status').className='feedback error';
   }else if(!speaking){
    $('reading-status').textContent='Klicke auf „Vorlesen“, um den Satz zu hören.';
    $('reading-status').className='feedback';
   }
  }
  function render(){
   audio.cancelSpeech();setSpeaking(false);
   const sentence=sentences[index];
   $('reading-count').textContent=`Satz ${index+1} von ${sentences.length}`;
   $('french-sentence').textContent=sentence.text;
   $('reading-emoji').textContent=sentence.emoji;
   $('reading-translation').textContent=sentence.translation;
   $('reading-translation').hidden=true;
   $('translate-sentence').textContent='Bedeutung anzeigen';
   $('translate-sentence').setAttribute('aria-expanded','false');
   $('reading-prev').disabled=index===0;
   $('reading-next').disabled=index===sentences.length-1;
   $('reading-progress').replaceChildren(...sentences.map((_,i)=>{
    const el=document.createElement('span');
    if(i<index)el.className='done';
    if(i===index)el.className='current';
    return el;
   }));
   $('reading-progress').setAttribute('aria-label',`Satz ${index+1} von ${sentences.length}`);
   updateAudioState(audio.isEnabled());
  }
  $('read-sentence').addEventListener('click',()=>{
   if(speaking){
    audio.cancelSpeech();setSpeaking(false);
    $('reading-status').textContent='Vorlesen gestoppt.';
    $('reading-status').className='feedback';
    return;
   }
   const started=audio.speak(sentences[index].text,{
    rate:.82,
    onStart:()=>setSpeaking(true),
    onEnd:()=>{
     setSpeaking(false);
     $('reading-status').textContent='Fertig vorgelesen. Du kannst den Satz noch einmal anhören.';
     $('reading-status').className='feedback success';
    },
    onError:()=>{
     setSpeaking(false);
     $('reading-status').textContent='Das Vorlesen hat nicht funktioniert. Bitte versuche es erneut.';
     $('reading-status').className='feedback error';
    }
   });
   if(!started){
    setSpeaking(false);
    $('reading-status').textContent='Der Satz kann gerade nicht vorgelesen werden.';
    $('reading-status').className='feedback error';
    return;
   }
   const hasFrenchVoice=audio.hasFrenchVoice();
   setSpeaking(true);
   $('reading-status').textContent=hasFrenchVoice?'Der Satz wird auf Französisch vorgelesen.':'Keine französische Stimme gefunden. Die Aussprache kann abweichen.';
   $('reading-status').className='feedback';
  });
  $('translate-sentence').addEventListener('click',()=>{
   const show=$('reading-translation').hidden;
   $('reading-translation').hidden=!show;
   $('translate-sentence').textContent=show?'Bedeutung ausblenden':'Bedeutung anzeigen';
   $('translate-sentence').setAttribute('aria-expanded',String(show));
  });
  $('reading-prev').addEventListener('click',()=>{
   if(index===0)return;
   index--;render();
  });
  $('reading-next').addEventListener('click',()=>{
   if(index>=sentences.length-1)return;
   index++;render();
  });
  const unsubscribe=audio.onChange(updateAudioState);
  render();
  return()=>{
   unsubscribe();audio.cancelSpeech();
  };
 }
 window.Lernwelt.register({
  id:'reading',navLabel:'Lesen',title:'Französisch lesen',
  description:'Kleine Sätze auf CE1-Niveau lesen, anhören und ins Deutsche übersetzen.',
  icon:'📖',theme:'reading',templateId:'reading-template',mount
 });
})();
