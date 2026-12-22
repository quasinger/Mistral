(()=>{
 function mount(root,profile){
  const sentences=profile&&profile.level==='CP'?window.FrenchSentencesCP:window.FrenchSentences;
  const level=profile&&profile.level||'CE1';
  let index=0,activeSpeech=null,celebrationTimer;
  let states=[];
  const $=id=>root.querySelector(`#${id}`);
  const audio=window.LernweltAudio;
  const profileId=profile&&profile.id||'default';
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  const localize=i18n.setup({root,profileId,moduleId:'reading',getTaskId:()=>`reading-${index+1}`});
  $('reading-eyebrow').textContent=`Französisch · ${level}`;
  $('reading-level').textContent=level;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const random=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
  function freshStates(){
   return sentences.map(()=>({solved:false,firstTry:false,attempts:0,wrong:new Set()}));
  }
  function solvedCount(){
   return states.filter(state=>state.solved).length;
  }
  function firstTryCount(){
   return states.filter(state=>state.firstTry).length;
  }
  function updateSpeechButtons(){
   const supported=audio.isEnabled()&&audio.speechSupported;
   $('read-sentence').disabled=!supported;
   $('read-sentence').textContent=activeSpeech==='sentence'?'■ Stopp':'▶ Vorlesen';
   $('read-sentence').className='read-button'+(activeSpeech==='sentence'?' speaking':'');
   sentences[index].answers.forEach((answer,i)=>{
    const button=$(`answer-listen-${i}`);
    if(!button)return;
    const active=activeSpeech===`answer:${i}`;
    button.disabled=!supported;
    button.textContent=active?'■ Stopp':'🔊 Anhören';
    button.className='answer-listen'+(active?' speaking':'');
    button.setAttribute('aria-label',active?`Vorlesen der Antwort ${i+1} stoppen`:`Antwort ${i+1} vorlesen: ${answer}`);
   });
   localize();
  }
  function setSpeech(value){
   activeSpeech=value;updateSpeechButtons();
  }
  function updateAudioState(enabled){
   if(!enabled){audio.cancelSpeech();activeSpeech=null;}
   updateSpeechButtons();
   if(!enabled){
    $('reading-status').textContent='Ton ist aus. Schalte oben den Ton ein, um Sätze und Antworten zu hören.';
    $('reading-status').className='feedback error';
   }else if(!audio.speechSupported){
    $('reading-status').textContent='Vorlesen wird von diesem Browser nicht unterstützt.';
    $('reading-status').className='feedback error';
   }else if(!activeSpeech){
    $('reading-status').textContent='Klicke auf „Vorlesen“ oder höre dir eine Antwort an.';
    $('reading-status').className='feedback';
   }
   localize();
  }
  function updateScore(){
   $('reading-score').textContent=`✓ ${solvedCount()}/${sentences.length}`;
   $('reading-score').setAttribute('aria-label',`${solvedCount()} von ${sentences.length} Fragen gelöst`);
   localize();
  }
  function updateProgress(){
   $('reading-progress').replaceChildren(...sentences.map((_,i)=>{
    const el=document.createElement('span');
    if(states[i].solved)el.className='done';
    if(i===index)el.className='current';
    return el;
   }));
   $('reading-progress').setAttribute('aria-label',`Satz ${index+1} von ${sentences.length}; ${solvedCount()} Fragen gelöst`);
   localize();
  }
  function updateCompletion(){
   const complete=solvedCount()===sentences.length;
   $('reading-completion').hidden=!complete;
   if(complete)$('completion-text').textContent=`Du hast ${firstTryCount()} von ${sentences.length} Fragen beim ersten Versuch richtig beantwortet.`;
   localize();
  }
  function hideCelebration(){
   clearTimeout(celebrationTimer);
   $('reading-celebration').hidden=true;
   $('reading-confetti').replaceChildren();
  }
  function showCelebration(){
   hideCelebration();
   $('reading-celebration').hidden=false;
   audio.playSuccess();
   if(!reducedMotion.matches){
    const colors=['#ffdb70','#ee9475','#276751','#94b793','#bb651e'];
    $('reading-confetti').replaceChildren(...Array.from({length:28},()=>{
     const piece=document.createElement('span');
     piece.className='confetti-piece';
     piece.style.setProperty('--x',`${random(-180,180)}px`);
     piece.style.setProperty('--y',`${random(-170,240)}px`);
     piece.style.setProperty('--rotation',`${random(-420,420)}deg`);
     piece.style.setProperty('--delay',`${random(0,150)/1000}s`);
     piece.style.setProperty('--color',colors[random(0,colors.length-1)]);
     return piece;
    }));
   }
   celebrationTimer=setTimeout(hideCelebration,reducedMotion.matches?1000:1500);
  }
  function toggleAnswerSpeech(i){
   const key=`answer:${i}`;
   if(activeSpeech===key){
    audio.cancelSpeech();setSpeech(null);
    $('reading-status').textContent='Vorlesen gestoppt.';
    $('reading-status').className='feedback';localize();
    return;
   }
   const started=audio.speak(sentences[index].answers[i],{
    rate:.85,
    onStart:()=>setSpeech(key),
    onEnd:()=>{
     if(activeSpeech!==key)return;
     setSpeech(null);
     $('reading-status').textContent='Die Antwort wurde vorgelesen.';
     $('reading-status').className='feedback success';localize();
    },
    onError:()=>{
     if(activeSpeech!==key)return;
     setSpeech(null);
     $('reading-status').textContent='Die Antwort konnte nicht vorgelesen werden.';
     $('reading-status').className='feedback error';localize();
    }
   });
   if(!started){
    setSpeech(null);
    $('reading-status').textContent='Die Antwort kann gerade nicht vorgelesen werden.';
    $('reading-status').className='feedback error';localize();
    return;
   }
   setSpeech(key);
   $('reading-status').textContent=audio.hasFrenchVoice()?'Die Antwort wird auf Französisch vorgelesen.':'Keine französische Stimme gefunden. Die Aussprache kann abweichen.';
   $('reading-status').className='feedback';localize();
  }
  function renderOptions(){
   const sentence=sentences[index],state=states[index];
   $('question-text').textContent=sentence.question;
   $('answer-options').replaceChildren(...sentence.answers.map((answer,i)=>{
    const row=document.createElement('div');row.className='answer-choice';
    const button=document.createElement('button');
    button.type='button';button.className='answer-option';button.textContent=answer;button.lang='fr';
    if(state.wrong.has(i))button.className+=' wrong';
    if(state.solved&&i===sentence.correct)button.className+=' correct';
    button.disabled=state.solved||state.wrong.has(i);
    button.addEventListener('click',()=>answerQuestion(i));
    const listen=document.createElement('button');
    listen.id=`answer-listen-${i}`;listen.type='button';listen.className='answer-listen';
    listen.addEventListener('click',()=>toggleAnswerSpeech(i));
    row.append(button,listen);
    return row;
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
   updateSpeechButtons();localize();
  }
  function answerQuestion(selected){
   const sentence=sentences[index],state=states[index];
   if(state.solved||state.wrong.has(selected))return;
   audio.cancelSpeech();activeSpeech=null;
   if(selected===sentence.correct){
    state.solved=true;state.firstTry=state.attempts===0;
    updateScore();updateProgress();updateCompletion();renderOptions();showCelebration();
   }else{
    state.attempts++;state.wrong.add(selected);renderOptions();
   }
  }
  function render(){
   hideCelebration();audio.cancelSpeech();activeSpeech=null;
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
   updateAudioState(audio.isEnabled());localize();
  }
  $('read-sentence').addEventListener('click',()=>{
   if(activeSpeech==='sentence'){
    audio.cancelSpeech();setSpeech(null);
    $('reading-status').textContent='Vorlesen gestoppt.';
    $('reading-status').className='feedback';localize();
    return;
   }
   const started=audio.speak(sentences[index].text,{
    rate:.82,
    onStart:()=>setSpeech('sentence'),
    onEnd:()=>{
     if(activeSpeech!=='sentence')return;
     setSpeech(null);
     $('reading-status').textContent='Fertig vorgelesen. Du kannst den Satz noch einmal anhören.';
     $('reading-status').className='feedback success';localize();
    },
    onError:()=>{
     if(activeSpeech!=='sentence')return;
     setSpeech(null);
     $('reading-status').textContent='Das Vorlesen hat nicht funktioniert. Bitte versuche es erneut.';
     $('reading-status').className='feedback error';localize();
    }
   });
   if(!started){
    setSpeech(null);
    $('reading-status').textContent='Der Satz kann gerade nicht vorgelesen werden.';
    $('reading-status').className='feedback error';localize();
    return;
   }
   setSpeech('sentence');
   $('reading-status').textContent=audio.hasFrenchVoice()?'Der Satz wird auf Französisch vorgelesen.':'Keine französische Stimme gefunden. Die Aussprache kann abweichen.';
   $('reading-status').className='feedback';localize();
  });
  $('translate-sentence').addEventListener('click',()=>{
   const show=$('reading-translation').hidden;
   $('reading-translation').hidden=!show;
   $('translate-sentence').textContent=show?'Bedeutung ausblenden':'Bedeutung anzeigen';
   $('translate-sentence').setAttribute('aria-expanded',String(show));localize();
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
   unsubscribe();audio.cancelSpeech();hideCelebration();
  };
 }
 window.Lernwelt.register({
  id:'reading',navLabel:'Lesen',title:'Französisch lesen',
  description:'50 CE1-Sätze mit Verständnisfragen, Antwort-Audio und Erfolgsanimationen bearbeiten.',
  descriptionByLevel:{CP:'20 einfache Sätze mit Verständnisfragen, Antwort-Audio und Erfolgsanimationen.',CE1:'50 CE1-Sätze mit Verständnisfragen, Antwort-Audio und Erfolgsanimationen.'},
  levels:['CP','CE1'],icon:'📖',theme:'reading',templateId:'reading-template',mount
 });
})();
