(()=>{
 const sentences=[
  {
   text:'Le chat dort sur le tapis.',translation:'Die Katze schläft auf dem Teppich.',emoji:'🐱',
   question:'Où dort le chat ?',answers:['Dans le jardin.','Sur le tapis.','Sur la chaise.'],correct:1,
   hint:'Achte auf den Ort, an dem die Katze schläft.',explanation:'Im Text steht: « Le chat dort sur le tapis ».'
  },
  {
   text:'Léa lit une histoire dans sa chambre.',translation:'Léa liest eine Geschichte in ihrem Zimmer.',emoji:'📚',
   question:'Que fait Léa ?',answers:['Elle regarde la télé.','Elle joue avec une balle.','Elle lit une histoire.'],correct:2,
   hint:'Achte darauf, was Léa in ihrem Zimmer macht.',explanation:'Im Text steht: « Léa lit une histoire ».'
  },
  {
   text:'Nous allons à l’école à pied.',translation:'Wir gehen zu Fuß zur Schule.',emoji:'🏫',
   question:'Comment allons-nous à l’école ?',answers:['À pied.','En voiture.','À vélo.'],correct:0,
   hint:'Achte auf die Angabe, wie ihr zur Schule kommt.',explanation:'Im Text steht: « à pied ».'
  },
  {
   text:'Le petit chien joue avec une balle rouge.',translation:'Der kleine Hund spielt mit einem roten Ball.',emoji:'🐶',
   question:'De quelle couleur est la balle ?',answers:['Bleue.','Verte.','Rouge.'],correct:2,
   hint:'Achte auf die Farbe des Balls.',explanation:'Im Text steht: « une balle rouge ».'
  },
  {
   text:'Maman prépare une soupe avec des légumes.',translation:'Mama bereitet eine Suppe mit Gemüse zu.',emoji:'🥣',
   question:'Qui prépare la soupe ?',answers:['Le chat.','Maman.','Mon frère.'],correct:1,
   hint:'Achte darauf, wer die Suppe zubereitet.',explanation:'Im Text steht: « Maman prépare une soupe ».'
  },
  {
   text:'Les oiseaux chantent dans les arbres.',translation:'Die Vögel singen in den Bäumen.',emoji:'🐦',
   question:'Où chantent les oiseaux ?',answers:['Dans les arbres.','Sur le tapis.','Dans la soupe.'],correct:0,
   hint:'Achte auf den Ort, an dem die Vögel singen.',explanation:'Im Text steht: « dans les arbres ».'
  },
  {
   text:'Mon frère range ses livres sur l’étagère.',translation:'Mein Bruder räumt seine Bücher ins Regal.',emoji:'📖',
   question:'Que range mon frère ?',answers:['Ses jouets.','Ses chaussures.','Ses livres.'],correct:2,
   hint:'Achte darauf, welche Gegenstände der Bruder aufräumt.',explanation:'Im Text steht: « range ses livres ».'
  },
  {
   text:'Après la pluie, nous voyons un arc-en-ciel.',translation:'Nach dem Regen sehen wir einen Regenbogen.',emoji:'🌈',
   question:'Que voyons-nous après la pluie ?',answers:['Une balle rouge.','Un arc-en-ciel.','Un oiseau.'],correct:1,
   hint:'Achte darauf, was nach dem Regen zu sehen ist.',explanation:'Im Text steht: « nous voyons un arc-en-ciel ».'
  }
 ];
 function mount(root){
  let index=0,speaking=false;
  let states=[];
  const $=id=>root.querySelector(`#${id}`);
  const audio=window.LernweltAudio;
  function freshStates(){
   return sentences.map(()=>({solved:false,firstTry:false,attempts:0,wrong:new Set()}));
  }
  function solvedCount(){
   return states.filter(state=>state.solved).length;
  }
  function firstTryCount(){
   return states.filter(state=>state.firstTry).length;
  }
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
  function updateScore(){
   $('reading-score').textContent=`✓ ${solvedCount()}/${sentences.length}`;
   $('reading-score').setAttribute('aria-label',`${solvedCount()} von ${sentences.length} Fragen gelöst`);
  }
  function updateProgress(){
   $('reading-progress').replaceChildren(...sentences.map((_,i)=>{
    const el=document.createElement('span');
    if(states[i].solved)el.className='done';
    if(i===index)el.className='current';
    return el;
   }));
   $('reading-progress').setAttribute('aria-label',`Satz ${index+1} von ${sentences.length}; ${solvedCount()} Fragen gelöst`);
  }
  function updateCompletion(){
   const complete=solvedCount()===sentences.length;
   $('reading-completion').hidden=!complete;
   if(complete)$('completion-text').textContent=`Du hast ${firstTryCount()} von ${sentences.length} Fragen beim ersten Versuch richtig beantwortet.`;
  }
  function renderOptions(){
   const sentence=sentences[index],state=states[index];
   $('question-text').textContent=sentence.question;
   $('answer-options').replaceChildren(...sentence.answers.map((answer,i)=>{
    const button=document.createElement('button');
    button.type='button';button.className='answer-option';button.textContent=answer;button.lang='fr';
    if(state.wrong.has(i))button.className+=' wrong';
    if(state.solved&&i===sentence.correct)button.className+=' correct';
    button.disabled=state.solved||state.wrong.has(i);
    button.addEventListener('click',()=>answerQuestion(i));
    return button;
   }));
   if(state.solved){
    $('question-feedback').textContent=`Richtig! ${sentence.explanation}`;
    $('question-feedback').className='feedback question-feedback success';
   }else if(state.attempts>0){
    $('question-feedback').textContent=sentence.hint;
    $('question-feedback').className='feedback question-feedback error';
   }else{
    $('question-feedback').textContent='Lies oder höre den Satz und wähle eine Antwort.';
    $('question-feedback').className='feedback question-feedback';
   }
  }
  function answerQuestion(selected){
   const sentence=sentences[index],state=states[index];
   if(state.solved||state.wrong.has(selected))return;
   if(selected===sentence.correct){
    state.solved=true;state.firstTry=state.attempts===0;
    updateScore();updateProgress();updateCompletion();renderOptions();
   }else{
    state.attempts++;state.wrong.add(selected);renderOptions();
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
   updateScore();updateProgress();updateCompletion();renderOptions();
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
  $('reading-restart').addEventListener('click',()=>{
   states=freshStates();index=0;render();
  });
  states=freshStates();
  const unsubscribe=audio.onChange(updateAudioState);
  render();
  return()=>{
   unsubscribe();audio.cancelSpeech();
  };
 }
 window.Lernwelt.register({
  id:'reading',navLabel:'Lesen',title:'Französisch lesen',
  description:'CE1-Sätze lesen, anhören und Verständnisfragen mit erklärendem Feedback beantworten.',
  icon:'📖',theme:'reading',templateId:'reading-template',mount
 });
})();
