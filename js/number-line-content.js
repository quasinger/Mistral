window.NumberLineBlocks=(()=>{
 function choices(correct,distractors,key){
  const options=[...distractors];
  let hash=0;
  for(const character of key)hash=(hash*31+character.codePointAt(0))>>>0;
  options.splice(hash%(distractors.length+1),0,correct);
  return{options,correct};
 }
 const blocks=[],usedKeys=new Set();
 for(let blockIndex=0;blockIndex<20;blockIndex++){
  const step=blockIndex<7?1:blockIndex<14?10:100,items=[];
  for(let taskIndex=0;taskIndex<20;taskIndex++){
   const serial=blockIndex*20+taskIndex;
   const start=step===1?1+(blockIndex*37+taskIndex*11)%900:step===10?10*(1+(blockIndex*7+taskIndex*3)%90):100*((blockIndex+taskIndex)%2);
   const values=Array.from({length:10},(_,index)=>start+index*step);
   const targetIndex=1+(serial*3+blockIndex)%8;
   let knownIndices=[],layoutKey='',layout=serial,attempts=0;
   do{
    if(++attempts>1000)throw new Error(`Zu wenige Zahlenstrahl-Layouts für ${step}/${serial}`);
    const known=new Set([0,9]);
    for(let index=1;index<9;index++)if(index!==targetIndex&&(layout&(1<<(index-1))))known.add(index);
    for(let index=1;index<9&&known.size<4;index++)if(index!==targetIndex)known.add(index);
    knownIndices=[...known].sort((a,b)=>a-b);
    layoutKey=`${start}-${step}-${targetIndex}-${knownIndices.join('-')}`;
    layout++;
   }while(usedKeys.has(layoutKey));
   usedKeys.add(layoutKey);
   const correct=values[targetIndex];
   const distractors=[correct+step,correct-step,correct+2*step,correct-2*step,correct+1]
    .filter((value,index,array)=>value>=0&&value!==correct&&array.indexOf(value)===index).slice(0,2);
   items.push({
    id:`number-line-b${String(blockIndex+1).padStart(2,'0')}-t${String(taskIndex+1).padStart(2,'0')}`,
    kind:'number-line',type:'number-line',prompt:'Ziehe die passende Zahl auf das Fragezeichen.',
    text:'',emoji:'📏',step,start,values,targetIndex,knownIndices,
    ...choices(String(correct),distractors.map(String),`${start}-${step}-${targetIndex}-${knownIndices.join('-')}`),
    correct:String(correct),
    hint:`Zähle in ${step}er-Schritten von der nächsten bekannten Zahl.`,
    explanation:`Die Reihe geht in ${step}er-Schritten. An der markierten Stelle steht ${correct}.`
   });
  }
  blocks.push({id:`number-line-b${String(blockIndex+1).padStart(2,'0')}`,title:`Block ${blockIndex+1} · ${step}er-Schritte`,step,items});
 }
 return blocks;
})();
