window.NumberExercises=(()=>{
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
  item('numbers','Welche Zahl kommt nach 499?','499 → ?','🔢','500',['498','510'],'Denke an den nächsten Schritt im Zahlenraum.','Nach 499 kommt 500.'),
  item('numbers','Welche Zahl ist größer?','702 oder 720?','⚖️','720',['702','Beide sind gleich'],'Vergleiche zuerst die Hunderter und dann die Zehner.','Beide Zahlen haben 7 Hunderter. 720 hat 2 Zehner, 702 hat 0 Zehner.'),
  item('numbers','Wie viele Hunderter stecken in 800?','800','💯','8',['80','800'],'Ein Hunderter entspricht 100.','800 besteht aus 8 Hundertern: 8 × 100 = 800.'),
  item('numbers','Wie zerlegst du 646 richtig?','646 = ?','🧱','600 + 40 + 6',['600 + 4 + 60','64 + 6'],'Achte auf Hunderter, Zehner und Einer.','646 sind 6 Hunderter, 4 Zehner und 6 Einer: 600 + 40 + 6.'),
  item('numbers','Welche Zahl ist 100 mehr als 375?','375 + 100 = ?','➕','475',['275','445'],'Addiere einen Hunderter.','375 + 100 = 475.'),
  item('numbers','Welche Zahl ist 10 weniger als 608?','608 − 10 = ?','➖','598',['618','600'],'Ziehe einen Zehner ab.','608 − 10 = 598.'),
  item('numbers','Welche Zahl ist die kleinste?','909, 990, 899','🔽','899',['909','990'],'Vergleiche die Hunderterziffern.','899 ist die kleinste Zahl, weil 8 Hunderter weniger als 9 Hunderter sind.'),
  item('numbers','Wie schreibt man 507 in Worten?','507','✍️','fünfhundertsieben',['fünfhundertundsiebzig','fünfundsiebzig'],'Zerlege die Zahl in 500 und 7.','507 heißt fünfhundertsieben.'),
  item('numbers','Welche Zahl liegt genau zwischen 240 und 260?','240 → ? ← 260','📏','250',['230','270'],'Der Abstand beträgt 20; die Mitte liegt 10 Schritte von jeder Zahl entfernt.','250 liegt genau zwischen 240 und 260.'),
  item('numbers','Was ist der Vorgänger von 1000?','1000 − 1 = ?','1000','999',['998','1001'],'Der Vorgänger ist um 1 kleiner.','Der Vorgänger von 1000 ist 999.'),
  item('operations','Wie lautet das Ergebnis?','35 + 24 = ?','➕','59',['58','69'],'Addiere zuerst die Zehner und dann die Einer.','35 + 24 = 59.'),
  item('operations','Wie lautet das Ergebnis?','83 − 27 = ?','➖','56',['46','66'],'Rechne schrittweise: erst 20, dann 7 abziehen.','83 − 27 = 56.'),
  item('operations','Wie lautet das Ergebnis?','60 + 40 = ?','💯','100',['90','110'],'Die Zehner ergeben zusammen einen Hunderter.','60 + 40 = 100.'),
  item('operations','Wie lautet das Ergebnis?','150 + 250 = ?','➕','400',['300','450'],'Addiere die Hunderter und die restlichen Zehner.','150 + 250 = 400.'),
  item('operations','Wie lautet das Ergebnis?','300 − 125 = ?','➖','175',['225','185'],'Zerlege 125 in 100 und 25.','300 − 125 = 175.'),
  item('operations','Wie viele sind 4 Gruppen mit je 5 Sternen?','4 × 5 = ?','⭐','20',['9','25'],'Rechne 5 + 5 + 5 + 5.','4 × 5 = 20.'),
  item('operations','Wie lautet das Ergebnis?','3 × 10 = ?','🔟','30',['13','40'],'Drei Zehner ergeben 30.','3 × 10 = 30.'),
  item('operations','Verteile 20 Bonbons auf 4 Teller. Wie viele kommen auf jeden Teller?','20 : 4 = ?','🍬','5',['4','6'],'Teile gleichmäßig in 4 Gruppen.','20 : 4 = 5; auf jedem Teller liegen 5 Bonbons.'),
  item('operations','Wie lautet das Ergebnis?','24 : 6 = ?','➗','4',['3','6'],'Frage dich, wie oft 6 in 24 passt.','24 : 6 = 4.'),
  item('operations','Ein Päckchen hat 6 Kekse. Wie viele Kekse sind in 3 Päckchen?','3 Päckchen mit je 6 Keksen','🍪','18',['9','12'],'Rechne 6 + 6 + 6.','3 × 6 = 18 Kekse.'),
  item('measurement','Wie viele Zentimeter sind 1 Meter?','1 m = ? cm','📏','100 cm',['10 cm','1000 cm'],'Ein Meter wird in 100 gleiche Teile geteilt.','1 Meter sind 100 Zentimeter.'),
  item('measurement','Mit welcher Einheit misst man die Länge eines Buches?','Länge eines Buches','📖','Zentimeter',['Kilogramm','Liter'],'Für Längen verwendet man Längeneinheiten.','Die Länge eines Buches misst man zum Beispiel in Zentimetern.'),
  item('measurement','Wie viel ist 500 g + 500 g?','500 g + 500 g = ?','⚖️','1 kg',['500 g','10 kg'],'Zusammen sind es 1000 g.','500 g + 500 g = 1000 g = 1 kg.'),
  item('measurement','Wie viele Minuten sind eine halbe Stunde?','½ Stunde = ? Minuten','🕒','30',['15','60'],'Eine ganze Stunde hat 60 Minuten.','Eine halbe Stunde sind 30 Minuten.'),
  item('measurement','Ein Film beginnt um 14:30 Uhr und dauert 30 Minuten. Wann ist er zu Ende?','14:30 Uhr + 30 Minuten','🎬','15:00 Uhr',['14:45 Uhr','15:30 Uhr'],'Nach 30 Minuten ist die nächste volle Stunde erreicht.','Der Film ist um 15:00 Uhr zu Ende.'),
  item('measurement','Du hast 2 € und bekommst 50 Cent dazu. Wie viel Geld hast du jetzt?','2 € + 50 Cent','💶','2,50 €',['2,05 €','3 €'],'50 Cent sind ein halber Euro.','2 € + 50 Cent = 2,50 €.'),
  item('geometry','Wie viele Ecken hat ein Quadrat?','Quadrat','🟦','4',['3','6'],'Zähle die Ecken der Figur.','Ein Quadrat hat 4 Ecken.'),
  item('geometry','Wie viele Seiten hat ein Dreieck?','Dreieck','🔺','3',['4','5'],'Der Name verrät bereits die Anzahl.','Ein Dreieck hat 3 Seiten.'),
  item('geometry','Welche Form hat ein Rad?','Rad','⭕','Kreis',['Quadrat','Dreieck'],'Ein Rad ist rund.','Ein Rad hat die Form eines Kreises.'),
  item('geometry','Wie viele Ecken hat ein Würfel?','Würfel','🎲','8',['6','12'],'Unterscheide Ecken, Flächen und Kanten.','Ein Würfel hat 8 Ecken, 6 Flächen und 12 Kanten.')
 ];
})();
