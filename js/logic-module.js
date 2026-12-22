window.LernweltLogicModule=(()=>{
 function mount(root,profile){
  const $=role=>root.querySelector(`[data-role="${role}"]`);
  const audio=window.LernweltAudio,progress=window.LernweltProgress;
  const categories=window.LernweltLogicBlocks.forLevel(profile.level),moduleId='logic',profileId=profile.id;
  const sessions=new Map();
  let category=null,block=null,items=[],states=[],index=0,successTimer,speechTimer,renderVersion=0;
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  const localize=i18n.setup({root,profileId,moduleId,getTaskId:()=>category&&block&&items[index]?taskId(items[index],index):'overview'});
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
  function taskId(item,index){return item.id||String(index+1);}
  function sessionKey(){return`${category.id}:${block.id}`;}
  function savedTask(item,index){return progress.getTask(profileId,moduleId,category.id,block.id,taskId(item,index));}
  function freshStates(){
   return items.map((item,index)=>{
    const solvedAt=savedTask(item,index);
    return{solved:Boolean(solvedAt),firstTry:false,attempts:0,wrong:new Set(),selected:[],answersVisible:Boolean(solvedAt),solvedAt};
   });
  }
  function solvedCount(){return states.filter(state=>state.solved).length;}
  function blockInfo(owner,block){
   const saved=progress.getBlock(profileId,moduleId,owner.id,block.id),session=sessions.get(`${owner.id}:${block.id}`);
   let solved=0,latest='';
   block.items.forEach((item,index)=>{
    const state=session&&session.states[index],solvedAt=saved[taskId(item,index)]||(state&&state.solvedAt)||null;
    if(saved[taskId(item,index)]||(state&&state.solved)){
     solved++;
     if(solvedAt&&solvedAt>latest)latest=solvedAt;
    }
   });
   return{solved,total:block.items.length,completedAt:solved===block.items.length&&latest?latest:null};
  }
  function categoryInfo(owner){
   const result={solved:0,total:0,completed:0};
   owner.blocks.forEach(block=>{
    const info=blockInfo(owner,block);
    result.solved+=info.solved;result.total+=info.total;
    if(info.completedAt)result.completed++;
   });
   return result;
  }
  function setWelcome(owner){
   const cp=profile.level==='CP';
   $('title').textContent=cp?'Logik-Spiele':'Logik-Detektive';
   $('eyebrow').textContent=owner?owner.eyebrow:cp?'CP · Spielerisch knobeln':'CE1 · Knobeln & Kombinieren';
   $('intro').textContent=owner?owner.description:cp?'Wähle ein Spiel und dann einen Block mit 20 kurzen Aufgaben.':'Wähle eine Kategorie und dann einen Block mit 20 Aufgaben.';
   $('mascot').textContent='🧠';
  }
  function cancelTimers(){
   clearTimeout(successTimer);clearTimeout(speechTimer);audio.cancelSpeech();
  }
  function saveSession(){
   if(category&&block)sessions.set(sessionKey(),{states,index});
  }
  function renderCategories(){
   $('category-view').hidden=false;$('block-view').hidden=true;$('game').hidden=true;$('welcome').hidden=false;
   setWelcome(null);
   $('category-eyebrow').textContent='5 Kategorien · 20 Blöcke je Kategorie';
   $('category-info').textContent='Jeder Block hat 20 Aufgaben. Häkchen und Datum zeigen deine gelösten Aufgaben.';
   $('category-list').replaceChildren(...categories.map(owner=>{
    const info=categoryInfo(owner),button=make('button',`category-option${info.completed===20?' solved':''}`);
    button.type='button';
    button.setAttribute('aria-label',`${owner.title}: ${info.completed} von 20 Blöcken abgeschlossen, ${info.solved} von ${info.total} Aufgaben gelöst`);
    const text=make('span','category-option-text');
    text.append(make('span','category-option-title',owner.title),make('span','category-option-description',owner.description));
    button.append(
     make('span','category-option-icon',info.completed===20?'✓':owner.icon),
     text,
     make('span','category-option-progress',`${info.completed}/20 Blöcke · ${info.solved}/${info.total}`)
    );
    button.addEventListener('click',()=>selectCategory(owner));
    return button;
   }));
  }
  function renderBlocks(){
   $('category-view').hidden=true;$('block-view').hidden=false;$('game').hidden=true;$('welcome').hidden=false;
   setWelcome(category);
   $('block-eyebrow').textContent=category.title;
   $('block-title').textContent='Wähle einen Block';
   $('block-info').textContent='20 Blöcke mit je 20 Aufgaben. Abgeschlossene Blöcke sind mit Häkchen und Datum markiert.';
   $('block-list').replaceChildren(...category.blocks.map((entry,index)=>{
    const info=blockInfo(category,entry),date=formatDate(info.completedAt),button=make('button',`category-option block-option${info.completedAt?' solved':''}`);
    button.type='button';
    button.setAttribute('aria-label',`${entry.title}: ${info.solved} von ${info.total} Aufgaben gelöst${date?`, abgeschlossen am ${date}`:''}`);
    const text=make('span','category-option-text');
    text.append(make('span','category-option-title',entry.title),make('span','category-option-description',`${info.solved} von ${info.total} Aufgaben gelöst`));
    button.append(
     make('span','category-option-icon',info.completedAt?'✓':category.icon),
     text,
     make('span','category-option-progress',date?`✓ ${date}`:`${info.solved}/${info.total}`)
    );
    button.addEventListener('click',()=>selectBlock(entry));
    return button;
   }));
  }
  function selectCategory(owner){
   category=owner;block=null;items=[];states=[];index=0;render();
  }
  function selectBlock(entry){
   block=entry;items=entry.items;
   const session=sessions.get(sessionKey());
   states=session?session.states:freshStates();index=session?session.index:0;
   render();
  }
  function showCategories(){
   saveSession();category=null;block=null;items=[];states=[];index=0;render();
  }
  function showBlocks(){
   if(!block)return;
   saveSession();block=null;items=[];states=[];index=0;render();
  }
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
  function renderTask(){
   const item=items[index],state=states[index],waiting=item.memorize&&!state.answersVisible;
   $('count').textContent=`Aufgabe ${index+1} von ${items.length}`;
   $('score').textContent=`✓ ${solvedCount()}/${items.length}`;
   $('level').textContent=block.title;
   $('emoji').textContent=item.emoji||'🧠';
   $('prompt').textContent=item.prompt;
   const text=waiting?item.text:item.memorize&&!state.solved?'':item.text||'';
   $('text').textContent=text;$('text').hidden=!text;
   $('memorize').hidden=!waiting;
   $('options').hidden=waiting;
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
   if(complete)$('completion-text').textContent=`Alle ${items.length} Aufgaben sind gelöst. Der Block ist mit Datum markiert.`;
   renderTaskList();saveSession();
  }
  function render(){
   renderVersion++;cancelTimers();$('success').hidden=true;$('audio-status').hidden=true;
   if(!category){renderCategories();localize();return;}
   if(!block){renderBlocks();localize();return;}
   $('category-view').hidden=true;$('block-view').hidden=true;$('game').hidden=false;$('welcome').hidden=false;
   $('category-back').hidden=false;$('category-back').textContent='← Blöcke';
   setWelcome(category);renderTask();localize();
  }
  function showSuccess(){
   $('success').textContent='★ Logisch gelöst!';$('success').hidden=false;audio.playPreview();
   clearTimeout(successTimer);successTimer=setTimeout(()=>{$('success').hidden=true;},700);localize();
  }
  function audioError(version){
   if(version!==renderVersion)return;
   $('audio-status').hidden=false;
   $('audio-status').textContent='Das Vorlesen hat nicht funktioniert. Du kannst die Erklärung auch lesen.';
   $('audio-status').className='feedback error';localize();
  }
  function scheduleSpeech(item){
   const version=renderVersion;
   clearTimeout(speechTimer);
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
   state.solved=true;state.firstTry=state.attempts===0;
   state.solvedAt=progress.markSolved(profileId,moduleId,category.id,block.id,taskId(item,index));
   render();showSuccess();scheduleSpeech(item);
  }
  $('category-back').addEventListener('click',showBlocks);
  $('block-back').addEventListener('click',showCategories);
  $('memorize').addEventListener('click',()=>{
   const item=items[index],state=states[index];
   if(!item||!item.memorize||state.answersVisible)return;
   state.answersVisible=true;render();
  });
  $('prev').addEventListener('click',()=>{if(index>0){index--;render();}});
  $('next').addEventListener('click',()=>{if(index<items.length-1){index++;render();}});
  $('restart').addEventListener('click',()=>{
   const german='Möchtest du diesen Block zurücksetzen? Alle Häkchen und Datumswerte in diesem Block werden gelöscht.';
   const language=typeof i18n.get==='function'?i18n.get(profileId,moduleId,taskId(items[index],index)):'de';
   const message=typeof i18n.translate==='function'?i18n.translate(language,german)||german:german;
   if(typeof window.confirm==='function'&&!window.confirm(message))return;
   progress.clearBlock(profileId,moduleId,category.id,block.id);sessions.delete(sessionKey());
   states=freshStates();index=0;render();
  });
  const unsubscribe=audio.onChange(enabled=>{
   if(!enabled){clearTimeout(speechTimer);audio.cancelSpeech();}
  });
  render();
  return()=>{renderVersion++;cancelTimers();unsubscribe();};
 }
 return{mount};
})();
