(()=>{
 function mount(root,profile){
  const total=10,taskSeconds=30;
  const profileId=profile&&profile.id||'default';
  let tasks=[],index=0,stars=0,skips=0,timeouts=0,timeLeft=taskSeconds,deadline=0,countdownTimer,timeoutTimer;
  let celebrating=false,transitioning=false,celebrationTimer,wrongAnswerTimer;
  const $=id=>root.querySelector(`#${id}`);
  const audio=window.LernweltAudio;
  const random=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer=window.matchMedia('(pointer:coarse)').matches;
  const i18n=window.LernweltI18n||{setup:()=>()=>{}};
  const localize=i18n.setup({root,profileId,moduleId:'math',getTaskId:()=>index<total?`math-${index+1}`:'math-end'});
  $('answer').readOnly=coarsePointer;
  $('answer').inputMode=coarsePointer?'none':'numeric';
  $('answer').setAttribute('aria-readonly',String(coarsePointer));
  const keypadButtons=root.querySelectorAll('[data-digit], [data-action]');
  function createTasks(){
   const seen=new Set(),list=[];
   while(list.length<total){
    const plus=Math.random()<.5;
    const a=random(1,100),b=plus?random(0,100-a):random(0,a);
    const key=`${a}:${b}:${plus}`;
    if(seen.has(key))continue;
    seen.add(key);list.push({a,b,op:plus?'+':'−',result:plus?a+b:a-b});
   }
   return list;
  }
  function feedback(text,type=''){
   const wrong=type==='wrong';
   $('feedback').textContent=(wrong?'🤔 ':'')+text;
   $('feedback').className='feedback '+type;
   $('feedback').setAttribute('role',wrong?'alert':'status');
   $('feedback').setAttribute('aria-live',wrong?'assertive':'polite');
   localize();
  }
  function clearWrongHighlight(){
   $('answer').className='';
  }
  function cancelWrongClear(){
   clearTimeout(wrongAnswerTimer);
  }
  function handleNewInput(){
   cancelWrongClear();clearWrongHighlight();
  }
  function scheduleWrongClear(value){
   cancelWrongClear();
   wrongAnswerTimer=setTimeout(()=>{
    if(!celebrating&&!transitioning&&index<total&&$('answer').value===value){
     $('answer').value='';clearWrongHighlight();
    }
   },900);
  }
  function highlightWrongAnswer(){
   const input=$('answer');
   input.className='';
   void input.offsetWidth;
   input.className='wrong-answer';
   try{
    if(window.navigator&&typeof window.navigator.vibrate==='function')window.navigator.vibrate(40);
   }catch{}
  }
  function updateScore(){
   $('score').textContent=`★ ${stars} ${stars===1?'Stern':'Sterne'}`;
   localize();
  }
  function setControls(){
   const locked=celebrating||transitioning||index>=total;
   $('answer').disabled=locked;
   $('check').disabled=locked;
   $('skip').disabled=locked||skips>=3;
   keypadButtons.forEach(button=>{button.disabled=locked;});
  }
  function updateCountdown(){
   $('timer').textContent=`⏱ ${timeLeft} s`;
   $('timer').setAttribute('aria-label',`Noch ${timeLeft} ${timeLeft===1?'Sekunde':'Sekunden'}`);
   $('timer').className='timer'+(timeLeft<=10?' warning':'');
   localize();
  }
  function stopCountdown(){
   clearInterval(countdownTimer);
   countdownTimer=undefined;
  }
  function startCountdown(){
   stopCountdown();
   timeLeft=taskSeconds;deadline=Date.now()+taskSeconds*1000;
   updateCountdown();
   countdownTimer=setInterval(()=>{
    const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    if(remaining===timeLeft)return;
    timeLeft=remaining;updateCountdown();
    if(timeLeft===0)handleTimeout();
   },250);
  }
  function render(){
   cancelWrongClear();stopCountdown();
   updateScore();
   $('progress').replaceChildren(...Array.from({length:total},(_,i)=>{
    const el=document.createElement('span');if(i<index)el.className='done';return el;
   }));
   $('progress').setAttribute('aria-label',`${index} von ${total} Aufgaben geschafft`);
   $('skip-count').textContent=skips===3?'Alle 3 Sprünge genutzt':`Noch ${3-skips} Mal möglich`;
   setControls();
   if(index===total){
    $('play').hidden=true;$('end').hidden=false;
    $('task-number').textContent='Ziel erreicht!';
    $('summary').textContent=`Du hast ${stars} von ${total} Aufgaben richtig gelöst und ${skips} ${skips===1?'Aufgabe':'Aufgaben'} übersprungen. Bei ${timeouts} ${timeouts===1?'Aufgabe':'Aufgaben'} lief die Zeit ab. Toll, dass du geübt hast!`;
    $('restart').focus();localize();return;
   }
   $('task-number').textContent=`Aufgabe ${index+1} von ${total}`;
   const t=tasks[index];
   $('equation').textContent=`${t.a} ${t.op} ${t.b} = ?`;
   $('answer').value='';clearWrongHighlight();
   startCountdown();localize();
  }
  function showCelebration(){
   const container=$('confetti');
   container.replaceChildren();
   $('celebration').hidden=false;
   if(reducedMotion.matches)return;
   const colors=['#ffdb70','#ee9475','#276751','#94b793','#bb651e'];
   container.replaceChildren(...Array.from({length:28},()=>{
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
  function celebrateCorrectAnswer(){
   stars++;celebrating=true;stopCountdown();
   updateScore();setControls();showCelebration();audio.playSuccess();
   celebrationTimer=setTimeout(()=>{
    index++;celebrating=false;
    $('celebration').hidden=true;
    $('confetti').replaceChildren();
    render();
    if(index<total){feedback('Richtig! Ein Stern für dich. Weiter geht’s!','success');$('answer').focus();}
   },reducedMotion.matches?1000:1500);
  }
  function handleTimeout(){
   if(celebrating||transitioning||index>=total)return;
   cancelWrongClear();stopCountdown();timeLeft=0;updateCountdown();
   timeouts++;transitioning=true;setControls();
   $('timeout-overlay').hidden=false;
   feedback('Zeit um! Gleich kommt die nächste Aufgabe.','error');audio.playTimeout();
   timeoutTimer=setTimeout(()=>{
    index++;transitioning=false;
    $('timeout-overlay').hidden=true;
    render();
    if(index<total){feedback('Neue Aufgabe – du hast wieder 30 Sekunden.');$('answer').focus();}
   },3000);
  }
  root.querySelectorAll('[data-digit]').forEach(button=>button.addEventListener('click',()=>{
   if(celebrating||transitioning||index>=total)return;
   if(Date.now()>=deadline){handleTimeout();return;}
   handleNewInput();
   const value=($('answer').value+button.dataset.digit).replace(/^0+(?=\d)/,'');
   if(value.length<=3)$('answer').value=value;
  }));
  root.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
   if(celebrating||transitioning||index>=total)return;
   if(Date.now()>=deadline){handleTimeout();return;}
   handleNewInput();
   const action=button.dataset.action;
   if(action==='clear')$('answer').value='';
   if(action==='backspace')$('answer').value=$('answer').value.slice(0,-1);
   if(action==='check'){
    if($('form').requestSubmit)$('form').requestSubmit();
    else $('form').dispatchEvent(new Event('submit',{cancelable:true}));
   }
  }));
  $('answer').addEventListener('input',handleNewInput);
  $('answer').addEventListener('animationend',clearWrongHighlight);
  $('form').addEventListener('submit',event=>{
   event.preventDefault();
   if(celebrating||transitioning||index>=total)return;
   if(Date.now()>=deadline){handleTimeout();return;}
   const value=$('answer').value.trim();
   if(!/^\d{1,3}$/.test(value)||Number(value)>100){
    feedback('Schreibe eine ganze Zahl von 0 bis 100.','error');$('answer').focus();return;
   }
   if(Number(value)===tasks[index].result){
    celebrateCorrectAnswer();
   }else{
    const wrongValue=$('answer').value;
    feedback('Noch nicht ganz! Schau genau hin und versuch es noch einmal.','wrong');
    highlightWrongAnswer();audio.playWrong();scheduleWrongClear(wrongValue);
    $('answer').focus();$('answer').select();
   }
  });
  $('skip').addEventListener('click',()=>{
   if(celebrating||transitioning||skips>=3||index>=total)return;
   if(Date.now()>=deadline){handleTimeout();return;}
   skips++;index++;render();
   if(index<total){feedback('Weiter geht’s mit einer neuen Aufgabe.');$('answer').focus();}
  });
  function start(){
   clearTimeout(celebrationTimer);clearTimeout(timeoutTimer);cancelWrongClear();stopCountdown();
   celebrating=false;transitioning=false;
   $('celebration').hidden=true;$('confetti').replaceChildren();$('timeout-overlay').hidden=true;
   tasks=createTasks();index=0;stars=0;skips=0;timeouts=0;
   $('play').hidden=false;$('end').hidden=true;
   feedback('Du schaffst das!');render();
  }
  $('restart').addEventListener('click',()=>{start();$('answer').focus();});
  start();
  return()=>{
   clearTimeout(celebrationTimer);clearTimeout(timeoutTimer);cancelWrongClear();stopCountdown();
  };
 }
 window.Lernwelt.register({
  id:'math',navLabel:'Rechnen',title:'Rechenreise',
  description:'Plus und Minus üben, Sterne sammeln und gegen die 30-Sekunden-Uhr rechnen.',
  icon:'➕',theme:'math',templateId:'math-template',mount
 });
})();
