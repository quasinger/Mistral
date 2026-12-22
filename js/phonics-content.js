window.PhonicsExercises=(()=>{
 function choices(correct,distractors,key){
  const options=[...distractors];
  let hash=0;
  for(const character of key)hash=(hash*31+character.codePointAt(0))>>>0;
  options.splice(hash%(distractors.length+1),0,correct);
  return{options,correct};
 }
 function sound(word,translation,emoji,sound,distractors){
  return{
   kind:'sound',type:'choice',prompt:'Welchen Laut hörst du?',text:'',revealText:word,audioText:word,translation,emoji,
   ...choices(sound,distractors,word),hint:'Höre das Wort noch einmal und achte auf seinen Laut.',
   explanation:`Im Wort „${word}“ hörst du den Laut „${sound}“.`
  };
 }
 function same(first,second,translation,emoji,firstSound,secondSound){
  const identical=firstSound===secondSound;
  const correct=identical?'Gleicher Laut':'Unterschiedliche Laute';
  const distractor=identical?'Unterschiedliche Laute':'Gleicher Laut';
  return{
   kind:'same',type:'choice',prompt:'Haben beide Wörter denselben Laut?',text:`${first} • ${second}`,audioText:`${first}. ${second}.`,translation,emoji,
   ...choices(correct,[distractor],`${first}${second}`),
   hint:identical?`Achte auf den gemeinsamen Laut „${firstSound}“.`:`Vergleiche „${firstSound}“ und „${secondSound}“.`,
   explanation:identical?`In „${first}“ und „${second}“ hörst du denselben Laut: „${firstSound}“.`:`In „${first}“ hörst du „${firstSound}“, in „${second}“ dagegen „${secondSound}“.`
  };
 }
 function syllables(word,translation,emoji,count,segmented){
  const correct=String(count);
  const distractors=['1','2','3','4'].filter(value=>value!==correct);
  return{
   kind:'syllables',type:'choice',prompt:'Wie viele Silben hat das Wort?',text:word,audioText:word,translation,emoji,
   ...choices(correct,distractors,word),hint:'Sprich das Wort langsam und zähle seine Silben.',
   explanation:`Die Silben sind: „${segmented}“. Das sind ${count} ${count===1?'Silbe':'Silben'}.`
  };
 }
 function build(word,translation,emoji,parts){
  return{
   kind:'build',type:'build',prompt:'Baue das Wort aus den Silben.',text:'',revealText:word,audioText:word,translation,emoji,
   parts,answer:word,hint:'Höre das Wort und setze die Silben in die richtige Reihenfolge.',
   explanation:`Richtig zusammengesetzt: „${parts.join('-')}“ = „${word}“.`
  };
 }
 return[
  sound('ballon','der Ballon','🎈','on',['in','ou']),
  sound('lapin','das Kaninchen','🐰','in',['on','an']),
  sound('oiseau','der Vogel','🐦','oi',['ou','on']),
  sound('montagne','der Berg','⛰️','gn',['ch','in']),
  sound('rouge','rot','🟥','ou',['oi','on']),
  sound('maman','die Mama','👩','an',['in','on']),
  sound('chat','die Katze','🐱','ch',['gn','oi']),
  sound('parlez','sprecht','🗣️','é',['è','ai']),
  same('ballon','pont','Ballon • Brücke','🎈','on','on'),
  same('lapin','jardin','Kaninchen • Garten','🐰','in','in'),
  same('rouge','jouer','rot • spielen','🟥','ou','ou'),
  same('chat','montagne','Katze • Berg','🐱','ch','gn'),
  same('maman','enfant','Mama • Kind','👩','an','an'),
  same('oiseau','rouge','Vogel • rot','🐦','oi','ou'),
  syllables('chat','die Katze','🐱',1,'chat'),
  syllables('école','die Schule','🏫',2,'é-cole'),
  syllables('papillon','der Schmetterling','🦋',3,'pa-pi-llon'),
  syllables('ordinateur','der Computer','💻',4,'or-di-na-teur'),
  syllables('banane','die Banane','🍌',2,'ba-nane'),
  syllables('éléphant','der Elefant','🐘',3,'é-lé-phant'),
  syllables('tomate','die Tomate','🍅',2,'to-mate'),
  syllables('crocodile','das Krokodil','🐊',3,'cro-co-dile'),
  build('papier','das Papier','📄',['pa','pier']),
  build('ballon','der Ballon','🎈',['bal','lon']),
  build('école','die Schule','🏫',['é','cole']),
  build('papillon','der Schmetterling','🦋',['pa','pi','llon']),
  build('jardin','der Garten','🌻',['jar','din']),
  build('mandarine','die Mandarine','🍊',['man','da','rine']),
  build('ordinateur','der Computer','💻',['or','di','na','teur']),
  build('crocodile','das Krokodil','🐊',['cro','co','dile'])
 ];
})();
