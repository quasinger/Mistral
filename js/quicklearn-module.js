window.LernweltQuicklearnModule=(()=>{
 function shuffled(source,random){
  const list=[...source];
  for(let index=list.length-1;index>0;index--){
   const other=Math.min(index,Math.floor(random()*(index+1)));
   [list[index],list[other]]=[list[other],list[index]];
  }
  return list;
 }
 function buildSession(profile,random=Math.random){
  const categories=window.LernweltLogicBlocks.forLevel(profile.level);
  const logic=categories.flatMap(category=>{
   const items=category.blocks.flatMap(block=>block.items.map(item=>Object.assign({},item,{
    quickId:item.id,source:'logic',categoryTitle:category.title
   })));
   return shuffled(items,random).slice(0,5);
  });
  const source=profile.level==='CP'?window.NumberExercisesCP:window.NumberExercises;
  const mathematics=shuffled(source.map((item,index)=>Object.assign({},item,{
   quickId:`numbers-${profile.level.toLowerCase()}-${index+1}`,source:'numbers',categoryTitle:'Mathematik'
  })),random).slice(0,5);
  const session=shuffled(logic.concat(mathematics),random);
  if(session.length!==30||new Set(session.map(item=>item.quickId)).size!==30)throw new Error('Quicklearn konnte keine 30 eindeutigen Aufgaben erstellen.');
  return session;
 }
 function mount(root,profile){
  const $=role=>root.querySelector(`[data-role="${role}"]`);
  const audio=window.LernweltAudio;
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  let items=[],states=[],index=0,successTimer,speechTimer,renderVersion=0;
  const localize=i18n.setup({root,profileId:profile.id,moduleId:'quicklearn',getTaskId:()=>items[index]?items[index].quickId:'overview'});
  function make(tag,className,text){
   const element=document.createElement(tag);
   if(className)element.className=className;
   if(text!==undefined)element.textContent=text;
   return element;
  }
  function pad(value){return String(value).padStart(2,'0');}
  function formatDate(iso){
   if(!iso)return'';
   const date=new Date(iso);
   if(Number.isNaN(date.getTime()))return'';
   return`${pad(date.getUTCDate())}.${pad(date.getUTCMonth()+1)}.${date.getUTCFullYear()}`;
  }
  function solvedCount(){return states.filter(state=>state.solved).length;}
  function cancelTimers(){clearTimeout(successTimer);clearTimeout(speechTimer);audio.cancelSpeech();}
  function renderTaskList(){
   $('task-list').replaceChildren(...items.map((item,itemIndex)=>{
    const state=states[itemIndex],date=formatDate(state.solvedAt),button=make('button',`task-jump${state.solved?' solved':''}${itemIndex===index?' current':''}`);
    button.type='button';button.textContent=state.solved?`✓ ${itemIndex+1}`:String(itemIndex+1);
    button.setAttribute('aria-label',`Aufgabe ${itemIndex+1}${state.solved?`, gelöst${date?` am ${date}`:''}`:', noch offen'}`);
    if(itemIndex===index)button.setAttribute('aria-current','step');
    if(date)button.title=`Gelöst am ${date}`;
    button.addEventListener('click',()=>{index=itemIndex;render();});
    return button;
   }));
   const solvedAt=states[index].solvedAt;
   $('task-date').textContent=solvedAt?`Gelöst am ${formatDate(solvedAt)}`:'';
  }
  function renderOptions(){
   const item=items[index],state=states[index];
   $('options').replaceChildren(...item.options.map(option=>{
    const button=make('button','answer-option',option);
    button.type='button';
    if(state.wrong.has(option))button.className+=' wrong';
    if(state.solved&&option===item.correct)button.className+=' correct';
    button.disabled=state.solved||state.wrong.has(option);
    button.addEventListener('click',()=>answer(option));
    return button;
   }));
  }
  function render(){
   renderVersion++;cancelTimers();$('success').hidden=true;$('audio-status').hidden=true;
   $('title').textContent='Lernblitz';
   $('eyebrow').textContent=`${profile.level} · Quicklearn`;
   $('intro').textContent='30 zufällige Aufgaben aus Logik und Mathematik für ein kurzes Konzentrationstraining.';
   $('mascot').textContent='⚡';
   const item=items[index],state=states[index],waiting=item.memorize&&!state.answersVisible;
   $('count').textContent=`Aufgabe ${index+1} von ${items.length}`;
   $('score').textContent=`✓ ${solvedCount()}/${items.length}`;
   $('level').textContent='Quicklearn';
   $('emoji').textContent=item.emoji||'⚡';
   $('prompt').textContent=item.prompt;
   const text=waiting?item.text:item.memorize&&!state.solved?'':item.text||'';
   $('text').textContent=text;$('text').hidden=!text;
   $('memorize').hidden=!waiting;$('options').hidden=waiting;
   if(waiting)$('options').replaceChildren();else renderOptions();
   if(waiting){
    $('feedback').textContent='Merke dir die Reihe. Klicke danach auf „Gemerkt – Antworten zeigen“.';
    $('feedback').className='feedback exercise-feedback';
   }else if(state.solved){
    $('feedback').textContent=`Richtig! ${item.explanation}`;
    $('feedback').className='feedback exercise-feedback success';
   }else if(state.attempts>0){
    $('feedback').textContent=item.hint;
    $('feedback').className='feedback exercise-feedback error';
   }else{
    $('feedback').textContent='Wähle die passende Antwort.';
    $('feedback').className='feedback exercise-feedback';
   }
   $('prev').disabled=index===0;$('next').disabled=index===items.length-1;
   const complete=solvedCount()===items.length;
   $('completion').hidden=!complete;
   if(complete)$('completion-text').textContent=`Du hast ${solvedCount()} von ${items.length} Aufgaben gelöst.`;
   renderTaskList();localize();
  }
  function showSuccess(item){
   $('success').textContent=item.source==='numbers'?'★ Gut gerechnet!':'★ Logisch gelöst!';
   $('success').hidden=false;audio.playPreview();localize();
   clearTimeout(successTimer);successTimer=setTimeout(()=>{$('success').hidden=true;},700);
  }
  function audioError(version){
   if(version!==renderVersion)return;
   $('audio-status').hidden=false;
   $('audio-status').textContent='Das Vorlesen hat nicht funktioniert. Du kannst die Erklärung auch lesen.';
   $('audio-status').className='feedback error';localize();
  }
  function scheduleSpeech(item){
   const version=renderVersion;clearTimeout(speechTimer);
   speechTimer=setTimeout(()=>{
    if(version!==renderVersion||!audio.isEnabled())return;
    const started=audio.speak(`Richtig! ${item.explanation}`,{lang:'de-DE',rate:.9,onError:()=>audioError(version)});
    if(!started)audioError(version);
   },700);
  }
  function answer(option){
   const item=items[index],state=states[index];
   if(state.solved||state.wrong.has(option)||item.memorize&&!state.answersVisible)return;
   audio.cancelSpeech();
   if(option!==item.correct){state.attempts++;state.wrong.add(option);render();return;}
   state.solved=true;state.firstTry=state.attempts===0;state.solvedAt=new Date().toISOString();
   render();showSuccess(item);scheduleSpeech(item);
  }
  function newSession(){
   items=buildSession(profile);
   states=items.map(()=>({solved:false,firstTry:false,attempts:0,wrong:new Set(),answersVisible:false,solvedAt:null}));
   index=0;render();
  }
  $('memorize').addEventListener('click',()=>{
   const item=items[index],state=states[index];
   if(!item||!item.memorize||state.answersVisible)return;
   state.answersVisible=true;render();
  });
  $('prev').addEventListener('click',()=>{if(index>0){index--;render();}});
  $('next').addEventListener('click',()=>{if(index<items.length-1){index++;render();}});
  $('restart').addEventListener('click',newSession);
  const unsubscribe=audio.onChange(enabled=>{if(!enabled){clearTimeout(speechTimer);audio.cancelSpeech();}});
  newSession();
  return()=>{renderVersion++;cancelTimers();unsubscribe();};
 }
 return{mount,buildSession,shuffled};
})();
