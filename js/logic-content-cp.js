window.LogicCategoriesCP=(()=>{
 function choices(correct,distractors,key){
  const options=[...distractors];
  let hash=0;
  for(const character of key)hash=(hash*31+character.codePointAt(0))>>>0;
  options.splice(hash%(distractors.length+1),0,correct);
  return{options,correct};
 }
 function item(kind,prompt,text,emoji,correct,distractors,hint,explanation){
  return{kind,type:'choice',prompt,text,emoji,...choices(correct,distractors,`${text}${correct}`),hint,explanation};
 }
 function rows(kind,items){return items.map(row=>item(kind,...row));}
 function memoryRows(items){return rows('memory',items).map(item=>({...item,memorize:true}));}
 const commonPrompt='Was haben beide gemeinsam?';
 const nextNumber='Welche Zahl kommt als Nächstes?';
 const memoryHint='Sprich die kurze Reihe leise nach.';
 const sortPrompt='Wähle die Reihe: erst die Zahlen, dann die Buchstaben.';
 const sortHint='Zahlen zuerst von klein nach groß. Dann kommt A, B, C.';
 const searchHint='Zähle von links nach rechts. Das erste Zeichen ist Position 1.';
 function search(text,position,correct,distractors){
  return[`Welches Zeichen steht an Position ${position}?`,text,'🔎',correct,distractors,searchHint,`An Position ${position} steht ${correct}.`];
 }
 return[
  {
   id:'language',title:'Sprachverständnis',shortTitle:'Sprache',icon:'💬',eyebrow:'CP · Was passt zusammen?',
   description:'Finde heraus, was zusammengehört.',
   items:rows('language',[
    [commonPrompt,'Hund und Katze','🐶🐱','Tiere',['Fahrzeuge','Möbel'],'Beide sind Lebewesen.','Hund und Katze sind Tiere.'],
    [commonPrompt,'Apfel und Banane','🍎🍌','Obst',['Gemüse','Brotsorten'],'Beide kann man essen.','Apfel und Banane sind Obst.'],
    [commonPrompt,'Auto und Bus','🚗🚌','Fahrzeuge',['Tierarten','Farben'],'Beide haben Räder.','Auto und Bus sind Fahrzeuge.'],
    [commonPrompt,'Löffel und Gabel','🥄🍴','Dinge zum Essen',['Dinge zum Fahren','Dinge zum Lesen'],'Du benutze beide beim Essen.','Löffel und Gabel sind Besteck.'],
    [commonPrompt,'Schuh und Socke','👟🧦','Dinge zum Anziehen',['Dinge zum Essen','Dinge zum Lesen'],'Du trägst beide an deinen Füßen.','Schuh und Socke ziehst du an.'],
    [commonPrompt,'Ball und Seil','⚽🪢','Spielzeug',['Möbel','Getränke'],'Damit kannst du spielen.','Ball und Seil sind Spielzeug.'],
    [commonPrompt,'Rot und Grün','🔴🟢','Farben',['Tiere','Zahlen'],'Du kannst damit malen.','Rot und Grün sind Farben.'],
    [commonPrompt,'Buch und Heft','📖📓','Schulsachen',['Obstsorten','Fahrzeuge'],'Du brauchst beide oft in der Schule.','Buch und Heft sind Schulsachen.'],
    [commonPrompt,'Sonne und Mond','☀️🌙','Am Himmel',['Im Wasser','Im Schrank'],'Du kannst beide am Himmel sehen.','Sonne und Mond sind am Himmel.'],
    [commonPrompt,'Auge und Ohr','👁️👂','Körperteile',['Fahrzeuge','Farben'],'Du hast beide an deinem Kopf.','Mit dem Auge siehst du, mit dem Ohr hörst du.']
   ])
  },
  {
   id:'thinking',title:'Logisches Denken',shortTitle:'Logik',icon:'🧩',eyebrow:'CP · Einfach knobeln',
   description:'Setze kleine Reihen fort und finde passende Wörter.',
   items:rows('thinking',[
    [nextNumber,'1 – 2 – 3 – ?','🔢','4',['3','5'],'Zähle einen Schritt weiter.','Nach 3 kommt 4.'],
    [nextNumber,'2 – 4 – 6 – ?','🔢','8',['6','10'],'Die Zahlen steigen immer um 2.','2, 4, 6, 8: Immer +2.'],
    [nextNumber,'1 – 3 – 5 – ?','🔢','7',['5','9'],'Die Zahlen steigen immer um 2.','1, 3, 5, 7: Immer +2.'],
    [nextNumber,'10 – 9 – 8 – ?','🔢','7',['6','9'],'Zähle rückwärts einen Schritt.','Nach 8 kommt rückwärts die 7.'],
    [nextNumber,'2 – 4 – 6 – 8 – ?','🔢','10',['8','12'],'Zähle in Zweierschritten weiter.','Nach 8 kommt in Zweierschritten die 10.'],
    [nextNumber,'5 – 6 – 7 – ?','🔢','8',['7','9'],'Zähle einen Schritt weiter.','Nach 7 kommt 8.'],
    ['Tag ist hell. Nacht ist …?','☀️ → 🌙','🌙','dunkel',['hell','laut'],'Nacht ist das Gegenteil von Tag.','Bei Nacht ist es dunkel.'],
    ['Ein Hund macht wau. Eine Katze macht …?','🐶 → 🐱','🐱','miau',['wau','muh'],'Wie macht eine Katze?','Die Katze macht miau.'],
    ['Mit den Augen siehst du. Mit den Ohren …?','👁️ → 👂','👂','hörst du',['siehst du','schmeckst du'],'Mit den Ohren nimmst du Geräusche wahr.','Mit den Ohren hörst du.'],
    ['Ein Schuh passt zum Fuß. Ein Handschuh passt zur …?','👟 → 🧤','🧤','Hand',['Nase','Bauch'],'Ein Handschuh gehört zur Hand.','Der Handschuh passt zur Hand.']
   ])
  },
  {
   id:'spatial',title:'Visuell-räumliches Denken',shortTitle:'Formen & Raum',icon:'🔺',eyebrow:'CP · Formen & Bildmuster',
   description:'Erkenne Formen und einfache Bildmuster.',
   items:rows('spatial',[
    ['Wie viele Ecken hat ein Dreieck?','🔺','🔺','3',['2','4'],'Zähle die Spitzen.','Ein Dreieck hat 3 Ecken.'],
    ['Wie viele Ecken hat ein Quadrat?','🟦','🟦','4',['3','5'],'Zähle die Ecken des Quadrats.','Ein Quadrat hat 4 Ecken.'],
    ['Wie ist ein Ball?','⚽','⚽','Rund',['Eckig','Spitz'],'Ein Ball hat keine Ecken.','Ein Ball ist rund.'],
    ['Welches Bild fehlt?','🔴 🔵 🔴 🔵 🔴 – ?','🔵','🔵',['🔴','🟢'],'Rot und Blau wechseln sich ab.','Nach Rot kommt Blau.'],
    ['Welches Bild fehlt?','⭐ 🌙 ⭐ 🌙 ⭐ – ?','🌙','🌙',['⭐','☀️'],'Stern und Mond wechseln sich ab.','Nach dem Stern kommt der Mond.'],
    ['Welches Bild fehlt?','🍎 🍌 🍎 🍌 🍎 – ?','🍌','🍌',['🍎','🍇'],'Apfel und Banane wechseln sich ab.','Nach dem Apfel kommt die Banane.'],
    ['Ein Pfeil zeigt nach oben. Du drehst ihn nach rechts. Wohin zeigt er jetzt?','↑ → drehen → ?','➡️','→',['←','↓'],'Oben, rechts, unten, links – im Kreis.','Der Pfeil zeigt jetzt nach rechts.'],
    ['Wie viele Räder haben 2 Fahrräder?','🚲 🚲','🚲','4',['2','6'],'Jedes Fahrrad hat 2 Räder.','2 Fahrräder haben 4 Räder.'],
    ['Wie viele Beine haben 2 Hunde?','🐕 🐕','🐕','8',['4','10'],'Jeder Hund hat 4 Beine.','2 Hunde haben 8 Beine.'],
    ['Welcher Gegenstand hat Ecken?','🎲 oder ⚽?','🎲','Der Würfel',['Der Ball','Keiner'],'Ein Ball ist rund.','Ein Würfel hat 8 Ecken; ein Ball ist rund.']
   ])
  },
  {
   id:'memory',title:'Arbeitsgedächtnis',shortTitle:'Merkspiele',icon:'🧠',eyebrow:'CP · Kurze Reihen merken',
   description:'Merke dir ganz kurze Reihen.',
   items:memoryRows([
    ['Merke dir die Zahlen.','2 – 5','🔢','2 – 5',['5 – 2','2 – 2'],memoryHint,'Die Reihe ist 2 – 5.'],
    ['Merke dir die Zahlen.','4 – 1 – 7','🔢','4 – 1 – 7',['1 – 4 – 7','4 – 7 – 1'],memoryHint,'Die Reihe ist 4 – 1 – 7.'],
    ['Merke dir die Zahlen.','8 – 3 – 6','🔢','8 – 3 – 6',['3 – 8 – 6','8 – 6 – 3'],memoryHint,'Die Reihe ist 8 – 3 – 6.'],
    ['Merke dir die Buchstaben.','A – B – C','🔤','A – B – C',['B – A – C','A – C – B'],memoryHint,'Die Reihe ist A – B – C.'],
    ['Wähle die Reihe rückwärts.','3 – 8','↩️','8 – 3',['3 – 8','8 – 8'],memoryHint,'Rückwärts ist die Reihe 8 – 3.'],
    ['Wähle die Reihe rückwärts.','2 – 5 – 9','↩️','9 – 5 – 2',['2 – 5 – 9','9 – 2 – 5'],memoryHint,'Rückwärts ist die Reihe 9 – 5 – 2.'],
    ['Wähle die Reihe rückwärts.','6 – 1 – 4','↩️','4 – 1 – 6',['6 – 1 – 4','4 – 6 – 1'],memoryHint,'Rückwärts ist die Reihe 4 – 1 – 6.'],
    [sortPrompt,'B – 1','🔤','1 – B',['B – 1','1 – 1'],sortHint,'Richtig ist 1 – B.'],
    [sortPrompt,'3 – A – 2','🔤','2 – 3 – A',['3 – A – 2','A – 2 – 3'],sortHint,'Richtig ist 2 – 3 – A.'],
    [sortPrompt,'C – 2 – A','🔤','2 – A – C',['C – 2 – A','A – C – 2'],sortHint,'Richtig ist 2 – A – C.']
   ])
  },
  {
   id:'speed',title:'Verarbeitungsgeschwindigkeit',shortTitle:'Suchen & Finden',icon:'🔎',eyebrow:'CP · Suchen & Finden',
   description:'Finde Zeichen in ganz kurzen Reihen.',
   items:rows('speed',[
    search('★ ● ★ ■ ★',3,'★',['●','■']),
    search('● ■ ● ■ ●',2,'■',['●','★']),
    search('A B A C A',4,'C',['A','B']),
    search('🍎 🍌 🍎 🍎 🍌',5,'🍌',['🍎','🍇']),
    search('🔴 🔵 🔴 🔵 🔴',1,'🔴',['🔵','🟢']),
    search('1 2 3 2 1',3,'3',['2','1']),
    search('🐱 🐶 🐱 🐶 🐱',4,'🐶',['🐱','🐰']),
    search('X O X O X',2,'O',['X','Q']),
    search('▲ ■ ▲ ■ ▲',5,'▲',['■','●']),
    search('☆ ★ ☆ ★ ☆',4,'★',['☆','●'])
   ])
  }
 ];
})();
