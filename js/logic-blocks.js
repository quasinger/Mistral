window.LernweltLogicBlocks=(()=>{
 const cache={};
 function choices(correct,distractors,key){
  const options=[...distractors];
  let hash=0;
  for(const character of key)hash=(hash*31+character.codePointAt(0))>>>0;
  options.splice(hash%(distractors.length+1),0,correct);
  return{options,correct};
 }
 function item(kind,prompt,text,emoji,correct,distractors,hint,explanation,extra={}){
  return{kind,type:'choice',prompt,text,emoji,...choices(correct,distractors,`${text}${correct}`),hint,explanation,...extra};
 }
 function pad(value){return String(value).padStart(2,'0');}
 function factorial(value){let result=1;for(let i=2;i<=value;i++)result*=i;return result;}
 function permutation(pool,length,index){
  const available=[...pool],result=[];
  let remaining=index;
  for(let position=0;position<length;position++){
   const count=available.length,block=factorial(count-1)/factorial(pool.length-length),choice=Math.floor(remaining/block);
   remaining%=block;
   result.push(available.splice(choice,1)[0]);
  }
  return result;
 }
 function languageGroups(){
  return[
   {cp:'Tiere',ce1:'Säugetiere',icon:'🐾',members:['Hund','Katze','Maus','Pferd','Kuh','Schaf','Hase','Fuchs','Löwe','Elefant','Tiger','Zebra']},
   {cp:'Obstsorten',ce1:'Obstsorten',icon:'🍎',members:['Apfel','Birne','Banane','Traube','Erdbeere','Kirsche','Pflaume','Pfirsich','Aprikose','Mango','Melone','Ananas']},
   {cp:'Fahrzeuge',ce1:'Fahrzeuge',icon:'🚗',members:['Auto','Bus','Fahrrad','Lastwagen','Motorrad','Traktor','Feuerwehrauto','Polizeiauto','Krankenwagen','Zug','Straßenbahn','Scooter']},
   {cp:'Farben',ce1:'Farben',icon:'🎨',members:['Rot','Blau','Grün','Gelb','Lila','Orange','Rosa','Braun','Schwarz','Weiß','Gold','Silber']},
   {cp:'Spielzeuge',ce1:'Spielzeuge',icon:'🧸',members:['Ball','Seil','Puppe','Bausteine','Schaukel','Rutsche','Reifen','Drachen','Yo-yo','Kreisel','Springseil','Spielzeugauto']},
   {cp:'Körperteile',ce1:'Körperteile',icon:'👂',members:['Auge','Ohr','Nase','Mund','Hand','Finger','Fuß','Zehe','Knie','Ellbogen','Schulter','Kopf']},
   {cp:'Schulsachen',ce1:'Schulsachen',icon:'✏️',members:['Buch','Heft','Stift','Radiergummi','Lineal','Schere','Kleber','Mäppchen','Taschenrechner','Farbstift','Wasserkasten','Block']},
   {cp:'Himmelsdinge',ce1:'Himmelserscheinungen',icon:'🌙',members:['Sonne','Mond','Stern','Wolke','Regenbogen','Komet','Planet','Satellit','Meteorit','Galaxie','Nebel','Sternschnuppe']},
   {cp:'Möbel',ce1:'Möbel',icon:'🪑',members:['Tisch','Stuhl','Bett','Schrank','Regal','Sessel','Lampe','Sofa','Kommode','Schreibtisch','Hocker','Sideboard']},
   {cp:'Kleidungsstücke',ce1:'Kleidungsstücke',icon:'🧥',members:['Schuh','Socke','Jacke','Hose','Hut','Handschuh','Schal','Pullover','Rock','Hemd','Stiefel','Mütze']},
   {cp:'Musikinstrumente',ce1:'Musikinstrumente',icon:'🎸',members:['Gitarre','Klavier','Geige','Flöte','Trommel','Trompete','Saxophon','Harfe','Cello','Triangel','Ukulele','Klarinette']},
   {cp:'Insekten',ce1:'Insekten',icon:'🐝',members:['Biene','Ameise','Schmetterling','Marienkäfer','Libelle','Heuschrecke','Käfer','Mücke','Fliege','Wespe','Hummel','Zikade']}
  ];
 }
 function languageTask(level,serial){
  const groups=languageGroups(),groupIndex=serial%groups.length,group=groups[groupIndex];
  const pairs=[];
  for(let i=0;i<group.members.length;i++)for(let j=i+1;j<group.members.length;j++)pairs.push([group.members[i],group.members[j]]);
  const pair=pairs[Math.floor(serial/groups.length)%pairs.length],label=level==='CP'?group.cp:group.ce1;
  const distractors=[groups[(groupIndex+1)%groups.length],groups[(groupIndex+2)%groups.length]].map(entry=>level==='CP'?entry.cp:entry.ce1);
  const explanations=[
   `${pair[0]} und ${pair[1]} gehören zur Gruppe „${label}“.`,
   `Beide gehören zu „${label}“: ${pair[0]} und ${pair[1]}.`,
   `Die gemeinsame Gruppe ist „${label}“ – mit ${pair[0]} und ${pair[1]}.`
  ];
  return item('language','Was haben beide gemeinsam?',`${pair[0]} und ${pair[1]}`,group.icon,label,distractors,'Überlege, zu welcher Gruppe beide gehören.',explanations[serial%3]);
 }
 function thinkingTask(level,serial){
  const cp=level==='CP';
  const start=serial%(cp?25:50)+1;
  const steps=cp?[1,2,3,4,5]:[2,3,4,5,10];
  const step=steps[Math.floor(serial/(cp?25:50))%steps.length];
  const direction=Math.floor(serial/(cp?125:250))%2===0?1:-1;
  const length=(cp?3:4)+Math.floor(serial/(cp?250:500))%2;
  let values=Array.from({length},(_,index)=>start+direction*step*index);
  let correct=start+direction*step*length;
  const minimum=Math.min(...values,correct);
  if(minimum<0){const shift=1-minimum;values=values.map(value=>value+shift);correct+=shift;}
  const distractors=[correct+step,correct-step,correct+1,correct-1,correct+2*step]
   .filter((value,index,array)=>value>=0&&value!==correct&&array.indexOf(value)===index).slice(0,2).map(String);
  const rule=direction===1?`+${step}`:`−${step}`;
  return item('thinking','Welche Zahl kommt als Nächstes?',`${values.join(' – ')} – ?`,'🔢',String(correct),distractors,
   `Achte auf die Schritte: immer ${rule}.`,`${values.join(', ')}, ${correct}: Die Schrittweite ist ${rule}.`);
 }
 const symbolSets=[
  ['🔴','🔵','🟢'],['⭐','🌙','☀️'],['🍎','🍌','🍇'],['🐱','🐶','🐰'],['🔺','🔲','⚪'],['A','B','C'],['1','2','3'],['▲','■','●'],
  ['🚗','🚌','🚲'],['🌸','🌞','🌈'],['🍓','🍒','🥝'],['🐟','🐦','🐢'],['🔔','🎁','🎈'],['👟','🧦','👕'],['✏️','📖','✂️'],['🍕','🍎','🍞'],
  ['🚀','🪐','⭐'],['🐝','🐜','🦋'],['🎸','🥁','🎹'],['❄️','🌧️','⛅']
 ];
 const cpPatterns=[[0,1],[0,0,1],[0,1,1],[0,1,2],[0,0,1,1],[0,1,1,0]];
 const ce1Patterns=[...cpPatterns,[0,1,2,2],[0,0,0,1],[0,1,0,2],[0,1,2,1,2]];
 function spatialTask(level,serial){
  const patterns=level==='CP'?cpPatterns:ce1Patterns,setIndex=serial%symbolSets.length;
  const patternIndex=Math.floor(serial/symbolSets.length)%patterns.length;
  const variant=Math.floor(serial/(symbolSets.length*patterns.length)),set=symbolSets[setIndex],pattern=patterns[patternIndex];
  const length=(level==='CP'?5:6)+variant%3,shift=Math.floor(variant/3)%pattern.length;
  const sequence=Array.from({length},(_,index)=>set[pattern[(index+shift)%pattern.length]]);
  const correct=set[pattern[(length+shift)%pattern.length]];
  const distractors=set.filter(symbol=>symbol!==correct).slice(0,2);
  return item('spatial','Welches Bild fehlt?',`${sequence.join(' ')} – ?`,set[0],correct,distractors,
   'Lies das Muster laut und setze es fort.',`Das Muster lautet ${pattern.map(index=>set[index]).join(' ')} und wiederholt sich.`);
 }
 function memoryPool(level){
  return level==='CP'?[...Array.from({length:9},(_,i)=>String(i+1)),...'ABCDEF']:[...Array.from({length:20},(_,i)=>String(i+1)),...'ABCDEFGH'];
 }
 function sequenceOptions(correct,pool,serial){
  const candidates=[],seen=new Set([correct.join(' – ')]);
  function add(parts){const key=parts.join(' – ');if(!seen.has(key)){seen.add(key);candidates.push(key);}}
  for(let i=0;i<correct.length;i++)for(let j=i+1;j<correct.length;j++){
   const parts=[...correct];[parts[i],parts[j]]=[parts[j],parts[i]];add(parts);
  }
  add([...correct.slice(1),correct[0]]);add([correct[correct.length-1],...correct.slice(0,-1)]);add([...correct].reverse());
  for(let i=0;i<correct.length&&candidates.length<2;i++){
   const parts=[...correct],current=pool.indexOf(parts[i]);
   parts[i]=pool[(current+1+serial)%pool.length];add(parts);
  }
  return candidates.slice(0,2);
 }
 function memoryTask(level,serial){
  const pool=memoryPool(level),type=serial%3,group=Math.floor(serial/3),length=(level==='CP'?2:3)+group%2;
  const parts=permutation(pool,length,Math.floor(group/2));
  let correct=[...parts],prompt='Merke dir die Reihe.',emoji='🔢',hint='Sprich die Reihe leise nach.';
  if(type===1){correct.reverse();prompt='Wähle die Reihe rückwärts.';emoji='↩️';hint='Beginne mit dem letzten Element.';}
  if(type===2){
   correct.sort((a,b)=>{
    const aNumber=/^\d+$/.test(a),bNumber=/^\d+$/.test(b);
    if(aNumber&&bNumber)return Number(a)-Number(b);
    if(aNumber!==bNumber)return aNumber?-1:1;
    return a<b?-1:a>b?1:0;
   });
   prompt='Wähle die Reihe: erst Zahlen, dann Buchstaben.';emoji='🔤';hint='Zahlen aufsteigend, danach das Alphabet.';
  }
  const answer=correct.join(' – ');
  return item('memory',prompt,parts.join(' – '),emoji,answer,sequenceOptions(correct,pool,serial),hint,`Richtig ist: ${answer}.`,{memorize:true});
 }
 function randomGenerator(seed){
  let value=seed>>>0;
  return()=>{
   value=(value+0x6D2B79F5)>>>0;
   let result=value;
   result=Math.imul(result^result>>>15,result|1);
   result^=result+Math.imul(result^result>>>7,result|61);
   return((result^result>>>14)>>>0)/4294967296;
  };
 }
 function shuffled(pool,seed){
  const result=[...pool],random=randomGenerator(seed);
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
 }
 function speedPool(level){
  const cp=['★','●','■','▲','A','B','C','X','O','1','2','3','4','5','🍎','🍌','🍇','🔴','🔵','🟢','🐱','🐶','🐰','🐟','🐦','🚗','🚌','🚲','☆','□'];
  const ce1=['p','q','b','d','6','9','M','W','E','F','3','8','O','Q','0','5','S','n','u','+','×','2','Z','7','V','Y','l','I','1','4','c','e','o','K','X','H','A','t','f','i','☆','★','✦'];
  return[...new Set(level==='CP'?cp:ce1)];
 }
 function speedTask(level,serial){
  const pool=speedPool(level),length=level==='CP'?5:12,row=shuffled(pool,serial+(level==='CP'?17:101)).slice(0,length);
  const position=(serial*5+2)%length,correct=row[position];
  const distractors=shuffled(pool,serial+777).filter(symbol=>symbol!==correct).slice(0,2);
  return item('speed',`Welches Zeichen steht an Position ${position+1}?`,row.join(' '),'🔎',correct,distractors,
   'Zähle von links nach rechts. Das erste Zeichen ist Position 1.',`An Position ${position+1} steht ${correct}.`);
 }
 function generate(categoryId,level,serial){
  if(categoryId==='language')return languageTask(level,serial);
  if(categoryId==='thinking')return thinkingTask(level,serial);
  if(categoryId==='spatial')return spatialTask(level,serial);
  if(categoryId==='memory')return memoryTask(level,serial);
  if(categoryId==='speed')return speedTask(level,serial);
  throw new Error(`Unbekannte Kategorie: ${categoryId}`);
 }
 function build(level){
  const base=level==='CP'?window.LogicCategoriesCP:window.LogicCategories;
  return base.map(category=>{
   const used=new Set(category.items.map(item=>item.text)),blocks=[];
   for(let blockIndex=0;blockIndex<20;blockIndex++){
    const items=blockIndex===0?category.items.map((item,index)=>({...item,options:[...item.options],id:`${category.id}-b01-t${pad(index+1)}`})):[];
    let serial=blockIndex*20+items.length,attempts=0;
    while(items.length<20){
     if(++attempts>5000)throw new Error(`Zu wenige Varianten für ${level}/${category.id}/Block ${blockIndex+1}`);
     const generated=generate(category.id,level,serial);
     serial++;
     if(used.has(generated.text))continue;
     used.add(generated.text);
     generated.id=`${category.id}-b${pad(blockIndex+1)}-t${pad(items.length+1)}`;
     items.push(generated);
    }
    blocks.push({id:`${category.id}-b${pad(blockIndex+1)}`,title:`Block ${blockIndex+1}`,items});
   }
   const{items,...metadata}=category;
   return{...metadata,blocks};
  });
 }
 function forLevel(level){
  const normalized=level==='CP'?'CP':'CE1';
  if(!cache[normalized])cache[normalized]=build(normalized);
  return cache[normalized];
 }
 return{forLevel};
})();
