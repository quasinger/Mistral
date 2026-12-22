window.LernweltExercises=(()=>{
 function mount(config,root,profile){
  const profileLevel=profile&&profile.level;
  const categories=config.categoriesForLevel?config.categoriesForLevel(profileLevel):(config.categories||null);
  let items=categories?[]:(config.itemsForLevel?config.itemsForLevel(profileLevel):config.items);
  let activeCategory=null;
  const sessions=new Map();
  const levelText=(value,byLevel)=>byLevel&&profileLevel&&byLevel[profileLevel]?byLevel[profileLevel]:value;
  const $=role=>root.querySelector(`[data-role="${role}"]`);
  const makeElement=(tag,className,text)=>{
   const element=document.createElement(tag);
   if(className)element.className=className;
   if(text!==undefined)element.textContent=text;
   return element;
  };
  const audio=window.LernweltAudio;
  const profileId=profile&&profile.id||'default';
  const join=config.join||'';
  const language=config.language||'fr';
  let index=0,states=[],activeSpeech=false,successTimer,feedbackSpeechTimer,renderVersion=0;
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  const localize=i18n.setup({root,profileId,moduleId:config.id,getTaskId:()=>items[index]?`${config.id}-${items[index].id||index+1}`:'overview'});
  function freshStates(){
   return items.map(()=>({solved:false,firstTry:false,attempts:0,wrong:new Set(),selected:[],answersVisible:false}));
  }
  function solvedCount(){return states.filter(state=>state.solved).length;}
  function firstTryCount(){return states.filter(state=>state.firstTry).length;}
  function currentItem(){return items[index];}
  function currentState(){return states[index];}
  function updateSpeechButton(){
   const item=currentItem();
   if(!item){$('audio').hidden=true;return;}
   const supported=audio.isEnabled()&&audio.speechSupported;
   $('audio').hidden=!item.audioText||config.audio===false;
   $('audio').disabled=!supported;
   $('audio').textContent=activeSpeech?'■ Stopp':config.audioLabel||'▶ Anhören';
   $('audio').className='read-button'+(activeSpeech?' speaking':'');
   localize();
  }
  function updateAudioState(enabled){
   const item=currentItem();
   if(!item){$('audio').hidden=true;$('audio-status').hidden=true;return;}
   if(!enabled){clearTimeout(feedbackSpeechTimer);audio.cancelSpeech();activeSpeech=false;}
   updateSpeechButton();
   $('audio-status').hidden=!item.audioText||config.audio===false;
   if(!item.audioText||config.audio===false)return;
   if(!enabled){
    $('audio-status').textContent='Ton ist aus. Schalte oben den Ton ein, um die Aufgabe zu hören.';
    $('audio-status').className='feedback error';
   }else if(!audio.speechSupported){
    $('audio-status').textContent='Vorlesen wird von diesem Browser nicht unterstützt.';
    $('audio-status').className='feedback error';
   }else if(!activeSpeech){
    $('audio-status').textContent=config.audioPrompt||'Klicke auf „Anhören“, um die Aufgabe zu hören.';
    $('audio-status').className='feedback';
   }
   localize();
  }
  function updateScore(){
   $('score').textContent=`✓ ${solvedCount()}/${items.length}`;
   $('score').setAttribute('aria-label',`${solvedCount()} von ${items.length} Aufgaben gelöst`);
   localize();
  }
  function updateProgress(){
   $('progress').replaceChildren(...items.map((_,i)=>{
    const element=document.createElement('span');
    if(states[i].solved)element.className='done';
    if(i===index)element.className='current';
    return element;
   }));
   $('progress').setAttribute('aria-label',`Aufgabe ${index+1} von ${items.length}; ${solvedCount()} gelöst`);
   localize();
  }
  function updateCompletion(){
   const complete=solvedCount()===items.length;
   $('completion').hidden=!complete;
   if(complete)$('completion-text').textContent=`Du hast ${firstTryCount()} von ${items.length} Aufgaben beim ersten Versuch richtig gelöst.`;
   localize();
  }
  function tileOrder(item){
   const indices=item.parts.map((_,i)=>i);
   let hash=0;
   for(const character of item.answer)hash=(hash*31+character.codePointAt(0))>>>0;
   const shift=indices.length>1?hash%(indices.length-1)+1:0;
   return indices.slice(shift).concat(indices.slice(0,shift));
  }
  function renderBuild(){
   const item=currentItem(),state=currentState();
   $('selected').textContent=state.selected.map(i=>item.parts[i]).join(join);
   $('selected').className='build-selected'+(state.attempts>0&&state.selected.length===0?' wrong':'');
   $('tiles').replaceChildren(...tileOrder(item).map(partIndex=>{
    const button=document.createElement('button');
    const selected=state.selected.includes(partIndex);
    button.type='button';button.className='build-tile';button.textContent=item.parts[partIndex];button.lang=language;
    button.disabled=state.solved||selected;
    button.addEventListener('click',()=>{
     if(state.solved||state.selected.includes(partIndex))return;
     state.selected.push(partIndex);renderBuild();
    });
    return button;
   }));
   $('check').disabled=state.solved||state.selected.length!==item.parts.length;
   $('reset').disabled=state.solved||state.selected.length===0;
  }
  function renderOptions(){
   const item=currentItem(),state=currentState();
   const waiting=item.memorize&&!state.answersVisible;
   $('memorize').hidden=!waiting;
   if(waiting){$('options').hidden=true;$('build').hidden=true;$('options').replaceChildren();return;}
   const build=item.type==='build';
   $('options').hidden=build;
   $('build').hidden=!build;
   if(build){renderBuild();return;}
   $('options').replaceChildren(...item.options.map(option=>{
    const button=document.createElement('button');
    button.type='button';button.className='answer-option';button.textContent=option;button.lang=language;
    if(state.wrong.has(option))button.className+=' wrong';
    if(state.solved&&option===item.correct)button.className+=' correct';
    button.disabled=state.solved||state.wrong.has(option);
    button.addEventListener('click',()=>answerChoice(option));
    return button;
   }));
  }
  function renderFeedback(){
   const item=currentItem(),state=currentState();
   if(item.memorize&&!state.answersVisible){
    $('feedback').textContent='Merke dir die Reihe. Klicke danach auf „Gemerkt – Antworten zeigen“.';
    $('feedback').className='feedback exercise-feedback';
   }else if(state.solved){
    $('feedback').textContent=`Richtig! ${item.explanation}`;
    $('feedback').className='feedback exercise-feedback success';
   }else if(state.attempts>0){
    $('feedback').textContent=item.hint;
    $('feedback').className='feedback exercise-feedback error';
   }else{
    $('feedback').textContent=config.defaultFeedback||'Wähle die passende Antwort.';
    $('feedback').className='feedback exercise-feedback';
   }
  }
  function categorySolved(category){
   const session=sessions.get(category.id);
   return session?session.states.filter(state=>state.solved).length:0;
  }
  function renderCategories(){
   $('category-view').hidden=false;$('game').hidden=true;$('welcome').hidden=false;$('category-back').hidden=true;
   $('eyebrow').textContent=levelText(config.eyebrow,config.eyebrowByLevel);
   $('title').textContent=levelText(config.title,config.titleByLevel);
   $('intro').textContent=levelText(config.intro,config.introByLevel);
   $('level').textContent=levelText(config.level,config.levelByLevel);
   const counts=[...new Set(categories.map(category=>category.items.length))];
   $('category-eyebrow').textContent=`${categories.length} Trainingsbereiche`;
   $('category-info').textContent=counts.length===1?`Jede Kategorie hat ${counts[0]} Aufgaben mit auswählbaren Antworten.`:'Wähle eine Kategorie mit auswählbaren Antworten.';
   $('category-list').replaceChildren(...categories.map(category=>{
    const solved=categorySolved(category),button=makeElement('button','category-option');
    button.type='button';
    button.setAttribute('aria-label',`${category.title}: ${solved} von ${category.items.length} Aufgaben gelöst. Kategorie öffnen`);
    const text=makeElement('span','category-option-text');
    text.append(
     makeElement('span','category-option-title',category.title),
     makeElement('span','category-option-description',category.description)
    );
    button.append(
     makeElement('span','category-option-icon',category.icon),
     text,
     makeElement('span','category-option-progress',`${solved}/${category.items.length} gelöst`)
    );
    button.addEventListener('click',()=>selectCategory(category));
    return button;
   }));
  }
  function selectCategory(category){
   activeCategory=category;items=category.items;
   const session=sessions.get(category.id);
   states=session?session.states:freshStates();index=session?session.index:0;
   $('category-view').hidden=true;$('game').hidden=false;$('category-back').hidden=false;
   $('eyebrow').textContent=category.eyebrow||category.title;
   $('intro').textContent=category.description;
   $('level').textContent=category.shortTitle||category.title;
   render();
  }
  function showCategories(){
   if(!activeCategory)return;
   sessions.set(activeCategory.id,{states,index});
   activeCategory=null;items=[];states=[];index=0;
   clearTimeout(successTimer);audio.cancelSpeech();activeSpeech=false;
   render();
  }
  function render(){
   renderVersion++;clearTimeout(successTimer);clearTimeout(feedbackSpeechTimer);
   audio.cancelSpeech();activeSpeech=false;
   $('success').hidden=true;
   if(categories&&!activeCategory){renderCategories();localize();return;}
   $('category-view').hidden=true;$('game').hidden=false;$('welcome').hidden=false;$('category-back').hidden=!categories;
   const item=currentItem(),state=currentState();
   $('count').textContent=`${config.countNoun||'Aufgabe'} ${index+1} von ${items.length}`;
   $('emoji').textContent=item.emoji||config.mascot||'';
   $('prompt').textContent=item.prompt;
   const revealed=state.solved&&item.revealText;
   const waiting=item.memorize&&!state.answersVisible;
   const text=waiting?item.text:item.memorize&&!state.solved?'':revealed||item.text||'';
   $('text').textContent=text;
   $('text').hidden=!text;
   $('text').lang=language;
   $('translation').textContent=item.translation||'';
   $('translation').hidden=true;
   $('translate').hidden=!item.translation;
   $('translate').textContent=config.translateLabel||'Bedeutung anzeigen';
   $('translate').setAttribute('aria-expanded','false');
   $('prev').disabled=index===0;
   $('next').disabled=index===items.length-1;
   updateScore();updateProgress();updateCompletion();renderOptions();renderFeedback();updateAudioState(audio.isEnabled());
   if(categories)sessions.set(activeCategory.id,{states,index});
   localize();
  }
  function showSuccess(){
   $('success').textContent=config.successText||'★ Richtig!';
   $('success').hidden=false;
   if(config.sound!==false)audio.playPreview();
   clearTimeout(successTimer);
   successTimer=setTimeout(()=>{$('success').hidden=true;},config.successDuration||700);
   localize();
  }
  function feedbackAudioError(version){
   if(version!==renderVersion)return;
   $('audio-status').hidden=false;
   $('audio-status').textContent='Das Vorlesen hat nicht funktioniert. Du kannst die Erklärung auch lesen.';
   $('audio-status').className='feedback error';localize();
  }
  function scheduleFeedbackSpeech(){
   if(!config.feedbackAudio)return;
   const item=currentItem(),version=renderVersion;
   clearTimeout(feedbackSpeechTimer);
   feedbackSpeechTimer=setTimeout(()=>{
    if(version!==renderVersion||!audio.isEnabled())return;
    const started=audio.speak(`Richtig! ${item.explanation}`,{
     lang:config.feedbackLanguage||'de-DE',
     rate:config.feedbackRate||.9,
     onError:()=>feedbackAudioError(version)
    });
    if(!started)feedbackAudioError(version);
   },config.successDuration||700);
  }
  function solve(){
   const state=currentState();
   if(state.solved)return;
   state.solved=true;state.firstTry=state.attempts===0;
   render();showSuccess();scheduleFeedbackSpeech();
  }
  function answerChoice(option){
   const item=currentItem(),state=currentState();
   if(state.solved||state.wrong.has(option)||item.memorize&&!state.answersVisible)return;
   audio.cancelSpeech();activeSpeech=false;
   if(option===item.correct){solve();return;}
   state.attempts++;state.wrong.add(option);render();
  }
  function checkBuild(){
   const item=currentItem(),state=currentState();
   if(state.solved||state.selected.length!==item.parts.length)return;
   audio.cancelSpeech();activeSpeech=false;
   const answer=state.selected.map(i=>item.parts[i]).join(join);
   if(answer===item.answer){solve();return;}
   state.attempts++;state.selected=[];render();
  }
  function speakCurrent(){
   const item=currentItem();
   if(activeSpeech){
    audio.cancelSpeech();activeSpeech=false;updateSpeechButton();
    $('audio-status').textContent='Vorlesen gestoppt.';$('audio-status').className='feedback';localize();
    return;
   }
   const version=renderVersion;
   const started=audio.speak(item.audioText,{
    rate:config.rate||.82,
    onStart:()=>{if(version===renderVersion){activeSpeech=true;updateSpeechButton();}},
    onEnd:()=>{
     if(version!==renderVersion||!activeSpeech)return;
     activeSpeech=false;updateSpeechButton();
     $('audio-status').textContent='Fertig vorgelesen.';$('audio-status').className='feedback success';localize();
    },
    onError:()=>{
     if(version!==renderVersion||!activeSpeech)return;
     activeSpeech=false;updateSpeechButton();
     $('audio-status').textContent='Das Vorlesen hat nicht funktioniert.';$('audio-status').className='feedback error';localize();
    }
   });
   if(!started){
    activeSpeech=false;updateSpeechButton();
    $('audio-status').textContent='Die Aufgabe kann gerade nicht vorgelesen werden.';$('audio-status').className='feedback error';localize();
    return;
   }
   activeSpeech=true;updateSpeechButton();
   $('audio-status').textContent=audio.hasFrenchVoice()?config.speakingText||'Die Aufgabe wird vorgelesen.':'Keine französische Stimme gefunden. Die Aussprache kann abweichen.';
   $('audio-status').className='feedback';localize();
  }
  $('audio').addEventListener('click',speakCurrent);
  $('translate').addEventListener('click',()=>{
   const show=$('translation').hidden;
   $('translation').hidden=!show;
   $('translate').textContent=show?config.translateHideLabel||'Bedeutung ausblenden':config.translateLabel||'Bedeutung anzeigen';
   $('translate').setAttribute('aria-expanded',String(show));localize();
  });
  $('check').addEventListener('click',checkBuild);
  $('reset').addEventListener('click',()=>{currentState().selected=[];renderBuild();localize();});
  $('memorize').addEventListener('click',()=>{
   const item=currentItem(),state=currentState();
   if(!item||!item.memorize||state.answersVisible)return;
   state.answersVisible=true;render();
  });
  $('category-back').addEventListener('click',showCategories);
  $('prev').addEventListener('click',()=>{if(index>0){index--;render();}});
  $('next').addEventListener('click',()=>{if(index<items.length-1){index++;render();}});
  $('restart').addEventListener('click',()=>{states=freshStates();index=0;render();});
  $('eyebrow').textContent=levelText(config.eyebrow,config.eyebrowByLevel);
  $('title').textContent=levelText(config.title,config.titleByLevel);
  $('intro').textContent=levelText(config.intro,config.introByLevel);
  $('mascot').textContent=config.mascot;
  $('level').textContent=levelText(config.level,config.levelByLevel);
  $('completion-title').textContent=config.completionTitle||'Alle Aufgaben geschafft! 🎉';
  $('restart').textContent=config.restartLabel||'Noch einmal üben';
  states=freshStates();
  const unsubscribe=audio.onChange(updateAudioState);
  render();
  return()=>{
   renderVersion++;clearTimeout(successTimer);clearTimeout(feedbackSpeechTimer);unsubscribe();audio.cancelSpeech();
  };
 }
 function register(config){
  window.Lernwelt.register({
   id:config.id,navLabel:config.navLabel,title:config.title,description:config.description,
   icon:config.icon,theme:config.theme,templateId:config.templateId||'exercise-template',
   levels:config.levels||['CP','CE1'],titleByLevel:config.titleByLevel,descriptionByLevel:config.descriptionByLevel,
   navLabelByLevel:config.navLabelByLevel,
   mount:(root,profile)=>mount(config,root,profile)
  });
 }
 return{register};
})();
