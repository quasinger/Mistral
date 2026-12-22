window.LogicCategories=(()=>{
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
 const commonPrompt='Was haben diese beiden Dinge gemeinsam?';
 const commonHint='Überlege, zu welcher gemeinsamen Gruppe beide Dinge gehören.';
 const nextNumber='Welche Zahl kommt als Nächstes?';
 const analogy='Welche Antwort passt zur Wort-Analogie?';
 const memoryHint='Sprich die Reihe leise und achte genau auf ihre Reihenfolge.';
 const sortPrompt='Wähle die sortierte Reihe: erst Zahlen aufsteigend, dann Buchstaben im Alphabet.';
 const lookalikes={
  p:['q','b','d'],'6':['9','8','5'],M:['W','N','H'],E:['F','B','L'],'3':['8','5','9'],
  d:['b','p','q'],O:['Q','0','D'],'5':['S','6','8'],n:['u','h','m'],'+':['×','−','='],
  q:['p','g','b'],'2':['Z','7','3'],V:['Y','U','W'],l:['I','t','i'],'7':['1','4','9'],
  c:['e','o','a'],K:['X','H','R'],'4':['A','9','7'],t:['f','l','i'],'☆':['★','✦','☆']
 };
 function speed(target,sequence,index){
  const characters=Array.from(sequence.replace(/ /g,''));
  const position=(index*5+2)%characters.length,correct=characters[position];
  const distractors=lookalikes[target].filter((value,i,array)=>value!==correct&&array.indexOf(value)===i).slice(0,2);
  return item('speed',`Welches Zeichen steht an Position ${position+1}?`,sequence,'🔎',correct,distractors,
   'Zähle die Zeichen von links nach rechts. Position 1 ist das erste Zeichen.',
   `An Position ${position+1} steht das Zeichen „${correct}“.`);
 }
 function speedRows(items){return items.map((row,index)=>speed(...row,index));}
 return[
  {
   id:'language',title:'Sprachverständnis',shortTitle:'Sprache',icon:'💬',eyebrow:'Logik · Sprachverständnis',
   description:'Finde Gemeinsamkeiten und passe passende Wörter zusammen.',
   items:rows('language',[
    [commonPrompt,'Hund und Katze','🐶🐱','Sie sind Tiere.',['Sie sind Fahrzeuge.','Sie sind Möbel.'],commonHint,'Hunde und Katzen sind Tiere; viele leben als Haustiere mit uns.'],
    [commonPrompt,'Apfel und Birne','🍎🍐','Sie sind Obstsorten.',['Sie sind Gemüsesorten.','Sie sind Getränke.'],commonHint,'Äpfel und Birnen wachsen an Bäumen und gehören zum Obst.'],
    [commonPrompt,'Auto und Fahrrad','🚗🚲','Sie sind Fahrzeuge.',['Sie sind Möbel.','Sie sind Tiere.'],commonHint,'Beide haben Räder und können Menschen transportieren.','Autos und Fahrräder sind Fahrzeuge.'],
    [commonPrompt,'Winter und Sommer','❄️☀️','Sie sind Jahreszeiten.',['Sie sind Tageszeiten.','Sie sind Farben.'],commonHint,'Denke an die vier Jahreszeiten.','Winter und Sommer sind zwei der vier Jahreszeiten.'],
    [commonPrompt,'Tisch und Stuhl','🪑','Sie sind Möbel.',['Sie sind Werkzeuge.','Sie sind Kleidungsstücke.'],commonHint,'Wo findest du diese Dinge häufig?','Tisch und Stuhl gehören zu den Möbeln.'],
    [commonPrompt,'Milch und Wasser','🥛💧','Sie sind Getränke.',['Sie sind feste Speisen.','Sie sind Werkzeuge.'],commonHint,'Beide kannst du in ein Glas füllen und trinken.','Milch und Wasser kann man als Getränke verwenden.'],
    [commonPrompt,'Hammer und Säge','🔨🪚','Sie sind Werkzeuge.',['Sie sind Musikinstrumente.','Sie sind Obstsorten.'],commonHint,'Mit diesen Dingen kannst du bauen oder reparieren.','Hammer und Säge sind Werkzeuge.'],
    [commonPrompt,'Gitarre und Klavier','🎸🎹','Sie sind Musikinstrumente.',['Sie sind Fahrzeuge.','Sie sind Möbel.'],commonHint,'Mit beiden kannst du Musik machen.','Gitarre und Klavier sind Musikinstrumente.'],
    [commonPrompt,'Rot und Blau','🔴🔵','Sie sind Farben.',['Sie sind Tiere.','Sie sind Jahreszeiten.'],commonHint,'Womit malst du diese Dinge?','Rot und Blau sind Farben.'],
    [commonPrompt,'Jacke und Hose','🧥👖','Sie sind Kleidungsstücke.',['Sie sind Möbel.','Sie sind Getränke.'],commonHint,'Du trägst beide am Körper.','Jacke und Hose sind Kleidungsstücke.'],
    [commonPrompt,'Auge und Ohr','👁️👂','Sie sind Sinnesorgane.',['Sie sind Fahrzeuge.','Sie sind Möbel.'],commonHint,'Womit siehst du und womit hörst du?','Auge und Ohr sind Sinnesorgane.'],
    [commonPrompt,'Sonne und Mond','☀️🌙','Sie sind Himmelskörper.',['Sie sind Landschaftsformen.','Sie sind Getränke.'],commonHint,'Beide kannst du am Himmel sehen.','Sonne und Mond sind Himmelskörper.'],
    [commonPrompt,'Buch und Zeitung','📖📰','Sie sind Dinge zum Lesen.',['Sie sind Dinge zum Essen.','Sie sind Musikinstrumente.'],commonHint,'In beiden findest du geschriebene Texte und Bilder.','Bücher und Zeitungen kann man lesen.'],
    [commonPrompt,'Lachen und Weinen','😄😢','Beide zeigen Gefühle.',['Beide sind Jahreszeiten.','Beide sind Fahrzeuge.'],commonHint,'Denke daran, wie sich Menschen ausdrücken.','Lachen und Weinen sind verschiedene Arten, Gefühle zu zeigen.'],
    [commonPrompt,'Berg und Tal','⛰️🏞️','Beide sind Landschaftsformen.',['Beide sind Himmelskörper.','Beide sind Getränke.'],commonHint,'Beide findest du in der Natur.','Berg und Tal sind Formen der Landschaft.'],
    [commonPrompt,'Biene und Ameise','🐝🐜','Sie sind Insekten.',['Sie sind Vögel.','Sie sind Fische.'],commonHint,'Beide haben sechs Beine.','Bienen und Ameisen sind Insekten.'],
    [commonPrompt,'Flugzeug und Hubschrauber','✈️🚁','Beide können fliegen.',['Beide fahren auf Schienen.','Beide sind Möbel.'],commonHint,'Wo bewegst du dich mit diesen Geräten fort?','Flugzeuge und Hubschrauber sind Fluggeräte.'],
    [commonPrompt,'Gold und Silber','🥇🥈','Sie sind Edelmetalle.',['Sie sind Edelsteine.','Sie sind Holzarten.'],commonHint,'Beide sind wertvolle Metalle.','Gold und Silber sind Edelmetalle.'],
    [commonPrompt,'Anfang und Ende','▶️⏹️','Sie sind Gegenteile.',['Sie sind Farben.','Sie sind Tiere.'],commonHint,'Was ist das Gegenteil von Anfang?','Anfang und Ende sind entgegengesetzte Begriffe.'],
    [commonPrompt,'Stift und Heft','✏️📓','Sie sind Schulsachen.',['Sie sind Obstsorten.','Sie sind Musikinstrumente.'],commonHint,'Beide brauchst du häufig in der Schule.','Stift und Heft gehören zu den Schulsachen.']
   ])
  },
  {
   id:'thinking',title:'Logisches Denken',shortTitle:'Logik',icon:'🧩',eyebrow:'Logik · Reihen & Analogien',
   description:'Setze Zahlenreihen fort und finde passende Wortpaare.',
   items:rows('thinking',[
    [nextNumber,'1 – 3 – 5 – 7 – ?','🔢','9',['7','11'],'Die Zahlen steigen jeweils um 2.','1, 3, 5, 7, 9: Jeder Schritt ist +2.'],
    [nextNumber,'10 – 20 – 30 – 40 – ?','🔟','50',['40','60'],'Die Zahlen steigen jeweils um 10.','10, 20, 30, 40, 50: Jeder Schritt ist +10.'],
    [nextNumber,'18 – 16 – 14 – 12 – ?','⬇️','10',['8','12'],'Die Zahlen werden jeweils um 2 kleiner.','18, 16, 14, 12, 10: Jeder Schritt ist −2.'],
    [nextNumber,'5 – 10 – 15 – 20 – ?','5️⃣','25',['20','30'],'Die Zahlen steigen jeweils um 5.','5, 10, 15, 20, 25: Jeder Schritt ist +5.'],
    [nextNumber,'2 – 4 – 8 – 16 – ?','✖️','32',['24','64'],'Jede Zahl wird verdoppelt.','2, 4, 8, 16, 32: Die nächste Zahl ist immer doppelt so groß.'],
    [nextNumber,'1 – 4 – 7 – 10 – ?','➕','13',['11','14'],'Die Zahlen steigen jeweils um 3.','1, 4, 7, 10, 13: Jeder Schritt ist +3.'],
    [nextNumber,'50 – 45 – 40 – 35 – ?','➖','30',['25','35'],'Die Zahlen werden jeweils um 5 kleiner.','50, 45, 40, 35, 30: Jeder Schritt ist −5.'],
    ['Knobel-Zusatz: Welche Zahl kommt als Nächstes?','2 – 3 – 5 – 8 – 12 – ?','🧠','17',['15','20'],'Die Schritte werden größer: +1, +2, +3, +4. Der nächste Schritt ist +5.','2, 3, 5, 8, 12, 17: Die Schritte sind +1, +2, +3, +4, +5.'],
    [nextNumber,'100 – 90 – 80 – 70 – ?','💯','60',['50','70'],'Die Zahlen werden jeweils um 10 kleiner.','100, 90, 80, 70, 60: Jeder Schritt ist −10.'],
    ['Knobel-Zusatz: Welche Zahl kommt als Nächstes?','1 – 1 – 2 – 3 – 5 – ?','🧠','8',['6','13'],'Addiere die letzten beiden Zahlen: 3 + 5.','1, 1, 2, 3, 5, 8: Jede neue Zahl ist die Summe der beiden vorherigen.'],
    [analogy,'Tag verhält sich zu Nacht wie hell zu …?','🌞🌙','dunkel',['kalt','laut'],'Nacht ist das Gegenteil von Tag. Suche das Gegenteil von hell.','Tag und Nacht sowie hell und dunkel sind Gegensätze.'],
    [analogy,'Schuh verhält sich zu Fuß wie Handschuh zu …?','👟🧤','Hand',['Kopf','Bauch'],'Ein Schuh gehört zum Fuß. Wozu gehört ein Handschuh?','Der Schuh passt zum Fuß, der Handschuh zur Hand.'],
    [analogy,'Gras verhält sich zu grün wie Schnee zu …?','🌱❄️','weiß',['schwarz','laut'],'Nenne die typische Farbe von Schnee.','Gras ist grün, Schnee ist weiß.'],
    [analogy,'Lehrer verhält sich zu Schule wie Arzt zu …?','👩‍🏫⚕️','Krankenhaus',['Bäckerei','Schule'],'Wo arbeitet ein Arzt häufig?','Ein Lehrer arbeitet in der Schule, ein Arzt zum Beispiel im Krankenhaus oder in einer Praxis.'],
    [analogy,'Messer verhält sich zu schneiden wie Stift zu …?','🔪✏️','schreiben',['lesen','schwimmen'],'Was machst du mit einem Messer? Was machst du mit einem Stift?','Mit einem Messer schneidet man, mit einem Stift schreibt oder malt man.'],
    [analogy,'Hund verhält sich zu Welpe wie Katze zu …?','🐶🐱','Kätzchen',['Kater','Pferd'],'Ein Welpe ist ein junger Hund. Wie heißt ein junges Kätzchen?','Der Welpe ist der junge Hund, das Kätzchen die junge Katze.'],
    [analogy,'Auge verhält sich zu sehen wie Nase zu …?','👁️👃','riechen',['hören','laufen'],'Was machst du mit deinen Augen? Was machst du mit deiner Nase?','Mit den Augen sieht man, mit der Nase riecht man.'],
    [analogy,'Fisch verhält sich zu Wasser wie Vogel zu …?','🐟🐦','Luft',['Erde','Wasser'],'Ein Fisch schwimmt im Wasser. Worin fliegt ein Vogel?','Fische leben im Wasser, Vögel fliegen in der Luft.'],
    [analogy,'Buch verhält sich zu lesen wie Lied zu …?','📖🎵','hören',['schreiben','schneiden'],'Was machst du mit einem Buch? Was machst du mit einem Lied?','Ein Buch liest man, ein Lied hört man oder singt man.'],
    [analogy,'Eis verhält sich zu kalt wie Feuer zu …?','🧊🔥','heiß',['kalt','weich'],'Eis ist kalt. Wie fühlt sich Feuer an?','Eis ist kalt, Feuer ist heiß.']
   ])
  },
  {
   id:'spatial',title:'Visuell-räumliches Denken',shortTitle:'Formen & Raum',icon:'🔺',eyebrow:'Logik · Formen & Raum',
   description:'Stell dir Formen, Drehungen und Positionen vor.',
   items:rows('spatial',[
    ['Wie viele Ecken hat ein Dreieck?','🔺','🔺','3',['2','4'],'Zähle die Spitzen des Dreiecks.','Ein Dreieck hat 3 Ecken.'],
    ['Wie viele Flächen hat ein Würfel?','🎲','🎲','6',['4','8'],'Ein Würfel hat oben, unten und vier Seitenflächen.','Ein Würfel hat 6 Flächen und 8 Ecken.'],
    ['Du faltest ein quadratisches Blatt waagerecht genau in der Mitte. Welche Form entsteht?','🟦 → falten → ?','📄','Ein Rechteck',['Ein Kreis','Ein Dreieck'],'Falte die obere Kante auf die untere Kante.','Beim waagerechten Falten in der Mitte entsteht ein Rechteck.'],
    ['Du schneidest ein Rechteck einmal gerade quer durch. Wie viele Teile entstehen?','▭ → schneiden → ?','✂️','2',['1','4'],'Ein gerader Schnitt teilt die Form in zwei Hälften.','Durch einen einzigen geraden Schnitt entstehen 2 Teile.'],
    ['Welchen Buchstaben erhältst du, wenn du M auf den Kopf stellst?','M → auf den Kopf → ?','🔤','W',['M','A'],'Stell dir die Zacken von M nach unten gerichtet vor.','Auf den Kopf gestellt wird aus M ein W.'],
    ['Bei diesem Spielwürfel ergeben gegenüberliegende Seiten zusammen 7. Welche Zahl liegt gegenüber der 1?','1 ↔ ?','🎲','6',['5','7'],'Welche Zahl ergibt mit 1 zusammen 7?','6 + 1 = 7; gegenüber der 1 liegt bei diesem Würfel die 6.'],
    ['Bei diesem Spielwürfel ergeben gegenüberliegende Seiten zusammen 7. Welche Zahl liegt gegenüber der 3?','3 ↔ ?','🎲','4',['2','6'],'Welche Zahl ergibt mit 3 zusammen 7?','4 + 3 = 7; gegenüber der 3 liegt bei diesem Würfel die 4.'],
    ['Welcher Körper hat keine Ecken?','Würfel, Ball oder Buch?','⚽','Der Ball',['Der Würfel','Das Buch'],'Ein Ball ist rund.','Ein Ball ist eine Kugel und hat keine Ecken.'],
    ['Ein Pfeil zeigt nach oben. Du drehst ihn eine Vierteldrehung nach rechts. Wohin zeigt er jetzt?','↑ → Viertel nach rechts → ?','➡️','Nach rechts',['Nach links','Nach unten'],'Eine Vierteldrehung entspricht 90 Grad.','Nach einer Vierteldrehung nach rechts zeigt der Pfeil nach rechts.'],
    ['Ein Pfeil zeigt nach unten. Du drehst ihn halb herum. Wohin zeigt er jetzt?','↓ → halb herum → ?','⬆️','Nach oben',['Nach rechts','Nach unten'],'Eine halbe Drehung sind 180 Grad.','Nach einer halben Drehung zeigt der Pfeil in die entgegengesetzte Richtung: nach oben.'],
    ['Wie viele Räder haben 3 Fahrräder zusammen?','3 Fahrräder × 2 Räder','🚲','6',['5','8'],'Jedes Fahrrad hat 2 Räder.','3 Fahrräder haben 3 × 2 = 6 Räder.'],
    ['Wie viele Beine haben 2 Hunde und 1 Ente zusammen?','2 Hunde + 1 Ente','🐕🦆','10',['8','12'],'Ein Hund hat 4 Beine, eine Ente 2.','2 Hunde haben 8 Beine, die Ente hat 2: zusammen 10 Beine.'],
    ['Du legst zwei gleich große Quadrate mit einer gemeinsamen Kante nebeneinander. Welche Form entsteht?','🟦 + 🟦','🟫','Ein Rechteck',['Ein Dreieck','Ein Kreis'],'Die äußere Form hat vier rechte Winkel und zwei längere Seiten.','Zwei gleich große Quadrate nebeneinander bilden ein Rechteck.'],
    ['Es ist 3 Uhr. Wie stehen die beiden Zeiger zueinander?','🕒','🕒','Sie bilden eine Ecke.',['Sie bilden eine gerade Linie.','Sie liegen genau übereinander.'],'Der Minutenzeiger zeigt nach oben, der Stundenzeiger nach rechts.','Um 3 Uhr bilden die Zeiger einen rechten Winkel, also eine Ecke.'],
    ['Es ist 6 Uhr. Wie stehen die beiden Zeiger zueinander?','🕕','🕕','Sie bilden eine gerade Linie.',['Sie bilden eine Ecke.','Sie liegen genau übereinander.'],'Ein Zeiger zeigt nach oben, der andere nach unten.','Um 6 Uhr stehen die Zeiger einander gegenüber und bilden eine gerade Linie.'],
    ['Welcher Großbuchstabe sieht bei einem Spiegel an der Seite genauso aus wie normal?','A oder B?','🪞','A',['B','Keiner'],'Achte auf die linke und rechte Seite des Buchstabens.','Der Großbuchstabe A ist bei üblicher Schreibweise spiegelsymmetrisch, B nicht.'],
    ['Welcher Großbuchstabe sieht auf dem Kopf genauso aus wie normal?','H oder T?','🔤','H',['T','Keiner'],'Drehe jeden Buchstaben gedanklich um 180 Grad.','H sieht nach einer halben Drehung gleich aus; aus T wird ein umgedrehtes T.'],
    ['Du hast einen Würfel aus Knete und schneidest eine Ecke ab. Hat er jetzt mehr oder weniger Ecken?','🎲 → Ecke abschneiden','🔪','Mehr Ecken',['Weniger Ecken','Genau gleich viele Ecken'],'An der Schnittstelle entstehen neue Ecken.','Beim Abschneiden einer Ecke entstehen drei neue Ecken; die Gesamtzahl erhöht sich.'],
    ['Du baust einen Turm aus 3 roten Steinen. Ganz oben liegt ein blauer, ganz unten ein gelber Stein. Welcher Stein ist in der Mitte?','🟡 – 🔴 – 🔴 – 🔴 – 🔵','🧱','Ein roter Stein',['Der blaue Stein','Der gelbe Stein'],'Zähle die fünf Steine und suche den dritten von unten.','Bei fünf Steinen ist der dritte Stein in der Mitte; das ist einer der roten Steine.'],
    ['Stell dir ein Kreuz (+) vor. Wenn du es schräg drehst, welches Rechenzeichen entsteht?','+ → schräg drehen','✖️','Ein Malzeichen',['Ein Pluszeichen','Ein Gleichheitszeichen'],'Die beiden Striche stehen dann diagonal.','Durch das Schrägstellen wird aus + das Malzeichen ×.']
   ])
  },
  {
   id:'memory',title:'Arbeitsgedächtnis',shortTitle:'Merkreihen',icon:'🧠',eyebrow:'Logik · Merkreihen',
   description:'Merke dir Reihen und wähle die richtige Reihenfolge aus.',
   items:memoryRows([
    ['Wähle die gemerkte Reihe in der richtigen Reihenfolge.','Merke dir: 7 – 2 – 9','🔢','7 – 2 – 9',['2 – 7 – 9','7 – 9 – 2'],memoryHint,'Die richtige Reihenfolge ist 7, dann 2, dann 9.'],
    ['Wähle die gemerkte Reihe in der richtigen Reihenfolge.','Merke dir: 4 – 1 – 8 – 3','🔢','4 – 1 – 8 – 3',['1 – 4 – 8 – 3','4 – 8 – 1 – 3'],memoryHint,'Die richtige Reihenfolge ist 4, 1, 8, 3.'],
    ['Wähle die gemerkte Reihe in der richtigen Reihenfolge.','Merke dir: 9 – 5 – 2 – 6','🔢','9 – 5 – 2 – 6',['5 – 9 – 2 – 6','9 – 2 – 5 – 6'],memoryHint,'Die richtige Reihenfolge ist 9, 5, 2, 6.'],
    ['Wähle die gemerkte Reihe in der richtigen Reihenfolge.','Merke dir: 3 – 8 – 1 – 7 – 4','🔢','3 – 8 – 1 – 7 – 4',['8 – 3 – 1 – 7 – 4','3 – 1 – 8 – 7 – 4'],memoryHint,'Die richtige Reihenfolge ist 3, 8, 1, 7, 4.'],
    ['Wähle die gemerkte Reihe in der richtigen Reihenfolge.','Merke dir: 6 – 2 – 9 – 4 – 1','🔢','6 – 2 – 9 – 4 – 1',['2 – 6 – 9 – 4 – 1','6 – 9 – 2 – 4 – 1'],memoryHint,'Die richtige Reihenfolge ist 6, 2, 9, 4, 1.'],
    ['Knobel-Zusatz: Wähle die gemerkte Reihe.','Merke dir: 5 – 1 – 8 – 3 – 9 – 2','🧠','5 – 1 – 8 – 3 – 9 – 2',['1 – 5 – 8 – 3 – 9 – 2','5 – 8 – 1 – 3 – 9 – 2'],memoryHint,'Die richtige Reihenfolge ist 5, 1, 8, 3, 9, 2.'],
    ['Wähle die Reihe rückwärts.','4 – 9','↩️','9 – 4',['4 – 9','9 – 9'],memoryHint,'Beginne mit der letzten Zahl.','Rückwärts lautet die Reihe 9 – 4.'],
    ['Wähle die Reihe rückwärts.','2 – 7 – 5','↩️','5 – 7 – 2',['2 – 7 – 5','5 – 2 – 7'],memoryHint,'Beginne mit der letzten Zahl und gehe zurück.','Rückwärts lautet die Reihe 5 – 7 – 2.'],
    ['Wähle die Reihe rückwärts.','8 – 1 – 6','↩️','6 – 1 – 8',['8 – 1 – 6','6 – 8 – 1'],memoryHint,'Beginne mit der letzten Zahl und gehe zurück.','Rückwärts lautet die Reihe 6 – 1 – 8.'],
    ['Wähle die Reihe rückwärts.','3 – 9 – 2 – 7','↩️','7 – 2 – 9 – 3',['3 – 9 – 2 – 7','7 – 9 – 2 – 3'],memoryHint,'Beginne mit der letzten Zahl und gehe zurück.','Rückwärts lautet die Reihe 7 – 2 – 9 – 3.'],
    ['Wähle die Reihe rückwärts.','5 – 1 – 8 – 4','↩️','4 – 8 – 1 – 5',['5 – 1 – 8 – 4','4 – 1 – 8 – 5'],memoryHint,'Beginne mit der letzten Zahl und gehe zurück.','Rückwärts lautet die Reihe 4 – 8 – 1 – 5.'],
    ['Knobel-Zusatz: Wähle die Reihe rückwärts.','9 – 3 – 6 – 2 – 8','🧠','8 – 2 – 6 – 3 – 9',['9 – 3 – 6 – 2 – 8','8 – 6 – 2 – 3 – 9'],memoryHint,'Beginne mit der letzten Zahl und gehe zurück.','Rückwärts lautet die Reihe 8 – 2 – 6 – 3 – 9.'],
    [sortPrompt,'B – 2','🔤','2 – B',['B – 2','2 – 2'],'Zahlen kommen vor Buchstaben.','Sortiert lautet die Reihe 2 – B.'],
    [sortPrompt,'5 – A','🔤','5 – A',['A – 5','5 – 5'],'Zahlen kommen vor Buchstaben.','Diese Reihe ist schon richtig sortiert: 5 – A.'],
    [sortPrompt,'C – 3 – A','🔤','3 – A – C',['C – 3 – A','A – C – 3'],'Zuerst die Zahl, dann A vor C.','Sortiert lautet die Reihe 3 – A – C.'],
    [sortPrompt,'8 – B – 2','🔤','2 – 8 – B',['8 – B – 2','B – 2 – 8'],'Sortiere zuerst 2 und 8, dann kommt B.','Sortiert lautet die Reihe 2 – 8 – B.'],
    [sortPrompt,'D – 4 – B – 1','🔤','1 – 4 – B – D',['D – 4 – B – 1','1 – 4 – D – B'],'Zahlen aufsteigend, danach B vor D.','Sortiert lautet die Reihe 1 – 4 – B – D.'],
    [sortPrompt,'7 – C – 3 – A','🔤','3 – 7 – A – C',['7 – C – 3 – A','3 – 7 – C – A'],'Zahlen aufsteigend, danach A vor C.','Sortiert lautet die Reihe 3 – 7 – A – C.'],
    [sortPrompt,'E – 9 – A – 2','🔤','2 – 9 – A – E',['E – 9 – A – 2','2 – 9 – E – A'],'Zahlen aufsteigend, danach A vor E.','Sortiert lautet die Reihe 2 – 9 – A – E.'],
    ['Knobel-Zusatz: '+sortPrompt,'6 – D – 1 – B – 4','🧠','1 – 4 – 6 – B – D',['6 – D – 1 – B – 4','1 – 4 – 6 – D – B'],'Sortiere erst 1, 4, 6 und dann B, D.','Sortiert lautet die Reihe 1 – 4 – 6 – B – D.']
   ])
  },
  {
   id:'speed',title:'Verarbeitungsgeschwindigkeit',shortTitle:'Suchen & Finden',icon:'🔎',eyebrow:'Logik · Suchen & Finden',
   description:'Finde Zeichen an bestimmten Positionen – ohne Zeitdruck.',
   items:speedRows([
    ['p','b d p q d b q p b d p q'],
    ['6','9 6 9 9 6 6 9 6 9 6 9 9'],
    ['M','W M W W M M W M W W M W'],
    ['E','F E F E F F E F E E F F'],
    ['3','8 3 8 3 3 8 8 3 8 3 8 8'],
    ['d','b d b b d d b d b b d b'],
    ['O','Q O Q O O Q Q O Q O Q Q'],
    ['5','S 5 S 5 5 S S 5 S 5 S S'],
    ['n','u n u n n u u n u n u u'],
    ['+','× + × + + × × + × + × ×'],
    ['q','p q p q q p p q p q p p'],
    ['2','Z 2 Z 2 2 Z Z 2 Z 2 Z Z'],
    ['V','Y V Y V V Y Y V Y V Y Y'],
    ['l','I l I l l I I l I l I I'],
    ['7','1 7 1 7 7 1 1 7 1 7 1 1'],
    ['c','e c e c c e e c e c e e'],
    ['K','X K X K K X X K X K X X'],
    ['4','A 4 A 4 4 A A 4 A 4 A A'],
    ['t','f t f t t f f t f t f f'],
    ['☆','★ ☆ ★ ☆ ☆ ★ ★ ☆ ★ ☆ ★ ★']
   ])
  }
 ];
})();
