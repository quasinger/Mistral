window.NumberExercisesCP=(()=>{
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
 return[
  item('numbers','Welche Zahl kommt nach 9?','9 → ?','🔟','10',['8','11'],'Zähle einen Schritt weiter.','Nach 9 kommt 10.'),
  item('numbers','Welche Zahl kommt vor 10?','? → 10','⬅️','9',['8','11'],'Der Vorgänger ist um 1 kleiner.','Vor 10 kommt 9.'),
  item('numbers','Welche Zahl ist größer?','8 oder 12?','⚖️','12',['8','Beide sind gleich'],'Vergleiche die Zahlen der Reihe nach.','12 ist größer als 8.'),
  item('numbers','Welche Zahl ist kleiner?','7 oder 4?','🔽','4',['7','Beide sind gleich'],'Vergleiche die Zahlen der Reihe nach.','4 ist kleiner als 7.'),
  item('numbers','Wie zerlegst du 14 in Zehner und Einer?','14 = ?','🧱','10 + 4',['10 + 10','4 + 4'],'14 hat einen Zehner und vier Einer.','14 sind 10 + 4.'),
  item('numbers','Wie viele Zehner stecken in 20?','20','💯','2',['4','20'],'Ein Zehner entspricht 10.','20 besteht aus 2 Zehnern: 2 × 10 = 20.'),
  item('numbers','Wie schreibt man 17 in Worten?','17','✍️','siebzehn',['siebzig','zehn-sieben'],'Die Zahl besteht aus 10 und 7.','17 heißt siebzehn.'),
  item('numbers','Welche Zahl ist die kleinste?','5, 12, 9','🔽','5',['12','9'],'Vergleiche die drei Zahlen.','5 ist die kleinste Zahl.'),
  item('numbers','Welche Zahl liegt genau zwischen 10 und 20?','10 → ? ← 20','📏','15',['12','18'],'Die Mitte liegt 5 Schritte von jeder Zahl entfernt.','15 liegt genau zwischen 10 und 20.'),
  item('numbers','Was ist der Vorgänger von 100?','100 − 1 = ?','💯','99',['98','101'],'Der Vorgänger ist um 1 kleiner.','Der Vorgänger von 100 ist 99.'),
  item('operations','Wie lautet das Ergebnis?','5 + 3 = ?','➕','8',['6','9'],'Zähle 3 Schritte von 5 weiter.','5 + 3 = 8.'),
  item('operations','Wie lautet das Ergebnis?','9 − 4 = ?','➖','5',['4','6'],'Ziehe 4 von 9 ab.','9 − 4 = 5.'),
  item('operations','Wie lautet das Ergebnis?','10 + 10 = ?','➕','20',['15','30'],'Zwei Zehner ergeben 20.','10 + 10 = 20.'),
  item('operations','Wie lautet das Ergebnis?','20 − 5 = ?','➖','15',['10','25'],'Ziehe 5 von 20 ab.','20 − 5 = 15.'),
  item('operations','Welche Zahl fehlt?','7 + ? = 10','❓','3',['2','4'],'Ergänze bis zur 10.','7 + 3 = 10.'),
  item('operations','Zwei Päckchen haben je 4 Kekse. Wie viele Kekse sind das zusammen?','2 Päckchen mit je 4 Keksen','🍪','8',['6','10'],'Rechne 4 + 4.','2 × 4 = 8 Kekse.'),
  item('measurement','Welcher Stift ist länger?','12 cm oder 9 cm?','📏','Der Stift mit 12 cm',['Der Stift mit 9 cm','Beide sind gleich lang'],'Vergleiche die beiden Längenangaben.','12 cm sind länger als 9 cm.'),
  item('measurement','Wie viele Minuten hat eine ganze Stunde?','1 Stunde = ? Minuten','🕒','60',['30','100'],'Eine Stunde hat 60 Minuten.','Eine ganze Stunde hat 60 Minuten.'),
  item('geometry','Wie viele Ecken hat ein Quadrat?','Quadrat','🟦','4',['3','5'],'Zähle die Ecken der Figur.','Ein Quadrat hat 4 Ecken.'),
  item('geometry','Wie viele Seiten hat ein Dreieck?','Dreieck','🔺','3',['4','5'],'Der Name verrät die Anzahl.','Ein Dreieck hat 3 Seiten.')
 ];
})();
