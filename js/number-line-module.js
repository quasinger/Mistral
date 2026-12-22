window.LernweltNumberLineModule=(()=>{
 function mount(root,profile){
  const $=role=>root.querySelector(`[data-role="${role}"]`);
  const audio=window.LernweltAudio,progress=window.LernweltProgress,blocks=window.NumberLineBlocks;
  const moduleId='number-line',categoryId='default',profileId=profile.id,sessions=new Map();
  let block=null,items=[],states=[],index=0,selectedValue=null,successTimer,speechTimer,renderVersion=0;
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  const localize=i18n.setup({root,profileId,moduleId,getTaskId:()=>block&&items[index]?taskId(items[index],index):'overview'});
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
  function sessionKey(){return block.id;}
  function freshStates(){
   return items.map((item,index)=>{
    const solvedAt=progress.getTask(profileId,moduleId,categoryId,block.id,taskId(item,index));
    return{solved:Boolean(solvedAt),firstTry:false,attempts:0,wrong:new Set(),solvedAt};
   });
  }
  function solvedCount(){return states.filter(state=>state.solved).length;}
  function blockInfo(entry){
   const saved=progress.getBlock(profileId,moduleId,categoryId,entry.id),session=sessions.get(entry.id);
   let solved=0,latest='';
   entry.items.forEach((item,index)=>{
    const state=session&&session.states[index],solvedAt=saved[taskId(item,index)]||(state&&state.solvedAt)||null;
    if(saved[taskId(item,index)]||(state&&state.solved)){
     solved++;
     if(solvedAt&&solvedAt>latest)latest=solvedAt;
    }
   });
   return{solved,total:entry.items.length,completedAt:solved===entry.items.length&&latest?latest:null};
  }
  function cancelTimers(){clearTimeout(successTimer);clearTimeout(speechTimer);audio.cancelSpeech();}
  function saveSession(){if(block)sessions.set(sessionKey(),{states,index});}
  function renderBlocks(){
   $('block-view').hidden=false;$('game').hidden=true;$('welcome').hidden=false;
   $('title').textContent='Zahlenstrahl';$('eyebrow').textContent='CE1 · Mathematik';$('intro').textContent='Ziehe die passende Zahl auf das Fragezeichen. Auf dem Tablet tippst du erst die Zahl und dann das Zielfeld an.';$('mascot').textContent='📏';
   $('block-info').textContent='20 Blöcke mit je 20 Aufgaben: 1er-, 10er- und 100er-Schritte. Gelöste Blöcke sind mit Häkchen und Datum markiert.';
   $('block-list').replaceChildren(...blocks.map(entry=>{
    const info=blockInfo(entry),date=formatDate(info.completedAt),button=make('button',`category-option block-option${info.completedAt?' solved':''}`);
    button.type='button';
    button.setAttribute('aria-label',`${entry.title}: ${info.solved} von 20 Aufgaben gelöst${date?`, abgeschlossen am ${date}`:''}`);
    const text=make('span','category-option-text');
    text.append(make('span','category-option-title',entry.title),make('span','category-option-description',`${info.solved} von 20 Aufgaben gelöst`));
    button.append(make('span','category-option-icon',info.completedAt?'✓':'📏'),text,make('span','category-option-progress',date?`✓ ${date}`:`${info.solved}/20`));
    button.addEventListener('click',()=>selectBlock(entry));
    return button;
   }));
  }
  function selectBlock(entry){
   block=entry;items=entry.items;selectedValue=null;
   const session=sessions.get(sessionKey());states=session?session.states:freshStates();index=session?session.index:0;
   render();
  }
  function showBlocks(){
   if(!block)return;
   saveSession();block=null;items=[];states=[];index=0;selectedValue=null;render();
  }
  function renderTaskList(){
   $('task-list').replaceChildren(...items.map((item,itemIndex)=>{
    const state=states[itemIndex],date=formatDate(state.solvedAt),button=make('button',`task-jump${state.solved?' solved':''}${itemIndex===index?' current':''}`);
    button.type='button';button.textContent=state.solved?`✓ ${itemIndex+1}`:String(itemIndex+1);
    button.setAttribute('aria-label',`Aufgabe ${itemIndex+1}${state.solved?`, gelöst${date?` am ${date}`:''}`:', noch offen'}`);
    if(itemIndex===index)button.setAttribute('aria-current','step');
    if(date)button.title=`Gelöst am ${date}`;
    button.addEventListener('click',()=>{index=itemIndex;selectedValue=null;render();});
    return button;
   }));
   const solvedAt=states[index].solvedAt;$('task-date').textContent=solvedAt?`Gelöst am ${formatDate(solvedAt)}`:'';
  }
  function renderNumberLine(){
   const item=items[index],state=states[index];
   $('number-line').replaceChildren(...item.values.map((value,cellIndex)=>{
    const known=item.knownIndices.includes(cellIndex),target=cellIndex===item.targetIndex;
    const cell=make('div',`number-cell${known?' known':''}${target?' target':''}${target&&state.solved?' solved':''}`);
    cell.dataset.index=String(cellIndex);
    if(!target){
     cell.setAttribute('role','img');cell.setAttribute('aria-label',`Position ${cellIndex+1}: ${known?value:'leer'}`);cell.textContent=known?String(value):'·';
     return cell;
    }
    cell.setAttribute('role','button');cell.tabIndex=0;
    cell.setAttribute('aria-label',`Zielfeld Position ${cellIndex+1}${state.solved?`, gelöst mit ${item.correct}`:', Zahl hier ablegen'}`);
    cell.textContent=state.solved?item.correct:'?';
    cell.addEventListener('click',dropOnTarget);
    cell.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();dropOnTarget();}});
    cell.addEventListener('dragover',event=>{event.preventDefault();cell.classList.add('drag-over');});
    cell.addEventListener('dragleave',()=>cell.classList.remove('drag-over'));
    cell.addEventListener('drop',event=>{
     event.preventDefault();cell.classList.remove('drag-over');
     dropValue(event.dataTransfer.getData('text/plain'));
    });
    return cell;
   }));
  }
  function renderTiles(){
   const item=items[index],state=states[index];
   $('number-tiles').replaceChildren(...item.options.map(value=>{
    const button=make('button',`number-tile${selectedValue===value?' selected':''}${state.solved&&value===item.correct?' correct':''}${state.wrong.has(value)?' wrong':''}`,value);
    button.type='button';button.draggable=!state.solved;button.dataset.value=value;button.disabled=state.solved||state.wrong.has(value);
    button.setAttribute('aria-pressed',String(selectedValue===value));
    button.addEventListener('click',()=>selectValue(value));
    button.addEventListener('dragstart',event=>{
     selectedValue=value;event.dataTransfer.setData('text/plain',value);event.dataTransfer.effectAllowed='move';
    });
    return button;
   }));
  }
  function renderTask(){
   const item=items[index],state=states[index];
   $('count').textContent=`Aufgabe ${index+1} von ${items.length}`;$('score').textContent=`✓ ${solvedCount()}/${items.length}`;$('level').textContent=block.title;
   $('prompt').textContent=`${item.prompt} Oder tippe erst eine Zahl und dann das Zielfeld an.`;
   renderNumberLine();renderTiles();renderTaskList();
   if(state.solved){$('feedback').textContent=`Richtig! ${item.explanation}`;$('feedback').className='feedback exercise-feedback success';}
   else if(state.attempts>0){$('feedback').textContent=item.hint;$('feedback').className='feedback exercise-feedback error';}
   else{$('feedback').textContent='Wähle eine Zahl und lege sie auf dem Fragezeichen ab.';$('feedback').className='feedback exercise-feedback';}
   $('prev').disabled=index===0;$('next').disabled=index===items.length-1;
   const complete=solvedCount()===items.length;$('completion').hidden=!complete;
   if(complete)$('completion-text').textContent=`Alle ${items.length} Aufgaben sind gelöst. Der Block ist mit Datum markiert.`;
   saveSession();
  }
  function render(){
   renderVersion++;cancelTimers();$('success').hidden=true;$('audio-status').hidden=true;
   if(!block){renderBlocks();localize();return;}
   $('block-view').hidden=true;$('game').hidden=false;$('welcome').hidden=false;$('block-back').hidden=false;
   renderTask();localize();
  }
  function selectValue(value){
   const state=states[index];
   if(state.solved||state.wrong.has(value))return;
   selectedValue=value;render();
  }
  function dropOnTarget(){
   if(!selectedValue){$('feedback').textContent='Wähle zuerst eine Zahl aus.';$('feedback').className='feedback exercise-feedback error';localize();return;}
   dropValue(selectedValue);
  }
  function dropValue(value){
   const item=items[index],state=states[index];
   if(state.solved||!item.options.includes(value))return;
   if(value!==item.correct){state.attempts++;state.wrong.add(value);selectedValue=null;render();return;}
   state.solved=true;state.firstTry=state.attempts===0;selectedValue=null;
   state.solvedAt=progress.markSolved(profileId,moduleId,categoryId,block.id,taskId(item,index));
   render();showSuccess();scheduleSpeech(item);
  }
  function showSuccess(){
   $('success').textContent='★ Zahl richtig platziert!';$('success').hidden=false;audio.playPreview();
   clearTimeout(successTimer);successTimer=setTimeout(()=>{$('success').hidden=true;},700);localize();
  }
  function audioError(version){
   if(version!==renderVersion)return;
   $('audio-status').hidden=false;$('audio-status').textContent='Das Vorlesen hat nicht funktioniert. Du kannst die Erklärung auch lesen.';$('audio-status').className='feedback error';localize();
  }
  function scheduleSpeech(item){
   const version=renderVersion;clearTimeout(speechTimer);
   speechTimer=setTimeout(()=>{
    if(version!==renderVersion||!audio.isEnabled())return;
    const started=audio.speak(`Richtig! ${item.explanation}`,{lang:'de-DE',rate:.9,onError:()=>audioError(version)});
    if(!started)audioError(version);
   },700);
  }
  $('block-back').addEventListener('click',showBlocks);
  $('prev').addEventListener('click',()=>{if(index>0){index--;selectedValue=null;render();}});
  $('next').addEventListener('click',()=>{if(index<items.length-1){index++;selectedValue=null;render();}});
  $('restart').addEventListener('click',()=>{
   const german='Möchtest du diesen Block zurücksetzen? Alle Häkchen und Datumswerte in diesem Block werden gelöscht.';
   const language=typeof i18n.get==='function'?i18n.get(profileId,moduleId,taskId(items[index],index)):'de';
   const message=typeof i18n.translate==='function'?i18n.translate(language,german)||german:german;
   if(typeof window.confirm==='function'&&!window.confirm(message))return;
   progress.clearBlock(profileId,moduleId,categoryId,block.id);sessions.delete(sessionKey());selectedValue=null;states=freshStates();index=0;render();
  });
  const unsubscribe=audio.onChange(enabled=>{if(!enabled){clearTimeout(speechTimer);audio.cancelSpeech();}});
  render();
  return()=>{renderVersion++;cancelTimers();unsubscribe();};
 }
 return{mount};
})();
