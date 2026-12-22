window.FrenchSentencesCP=(()=>{
 function positionFor(text){
  let hash=0;
  for(const character of text)hash=(hash*31+character.codePointAt(0))>>>0;
  return hash%3;
 }
 function hintFor(question){
  if(question.startsWith('Où'))return 'Achte auf den Ort im Satz.';
  if(question.startsWith('Qui'))return 'Achte auf die Person oder das Tier im Satz.';
  if(question.startsWith('De quelle couleur'))return 'Achte auf die Farbe im Satz.';
  return 'Lies oder höre den Satz noch einmal.';
 }
 function makeSentence(text,translation,emoji,question,correctAnswer,distractors,evidence){
  const answers=[...distractors];
  const correct=positionFor(text);
  answers.splice(correct,0,correctAnswer);
  return{text,translation,emoji,question,answers,correct,hint:hintFor(question),explanation:`Im Text steht: « ${evidence} ».`};
 }
 return[
  makeSentence('Le chat est là.','Die Katze ist da.','🐱','Qui est là ?','Le chat.',['Le chien.','La souris.'],'Le chat est là'),
  makeSentence('Le chien est petit.','Der Hund ist klein.','🐶','Comment est le chien ?','Petit.',['Grand.','Rouge.'],'Le chien est petit'),
  makeSentence('L’école est là.','Die Schule ist da.','🏫','Qu’est-ce qui est là ?','L’école.',['Le parc.','La maison.'],'L’école est là'),
  makeSentence('Maman cuisine.','Mama kocht.','👩','Qui cuisine ?','Maman.',['Papa.','Le chat.'],'Maman cuisine'),
  makeSentence('Papa lit.','Papa liest.','👨','Que fait papa ?','Il lit.',['Il dort.','Il nage.'],'Papa lit'),
  makeSentence('Le ballon est rouge.','Der Ballon ist rot.','🎈','De quelle couleur est le ballon ?','Rouge.',['Bleu.','Vert.'],'Le ballon est rouge'),
  makeSentence('La fleur est jaune.','Die Blume ist gelb.','🌻','De quelle couleur est la fleur ?','Jaune.',['Rouge.','Bleue.'],'La fleur est jaune'),
  makeSentence('Je joue au parc.','Ich spiele im Park.','⚽','Où est-ce que je joue ?','Au parc.',['À l’école.','Dans le lit.'],'Je joue au parc'),
  makeSentence('Nous mangeons une pomme.','Wir essen einen Apfel.','🍎','Que mangeons-nous ?','Une pomme.',['Un gâteau.','Une carotte.'],'Nous mangeons une pomme'),
  makeSentence('Le soleil brille.','Die Sonne scheint.','☀️','Que fait le soleil ?','Il brille.',['Il pleut.','Il neige.'],'Le soleil brille'),
  makeSentence('La pluie tombe.','Der Regen fällt.','🌧️','Que fait la pluie ?','Elle tombe.',['Elle brille.','Elle chante.'],'La pluie tombe'),
  makeSentence('Mon chat dort.','Meine Katze schläft.','🐱','Qui dort ?','Mon chat.',['Mon chien.','Ma sœur.'],'Mon chat dort'),
  makeSentence('La maîtresse parle.','Die Lehrerin spricht.','👩','Qui parle ?','La maîtresse.',['Le ballon.','La fleur.'],'La maîtresse parle'),
  makeSentence('Les oiseaux chantent.','Die Vögel singen.','🐦','Que font les oiseaux ?','Ils chantent.',['Ils dorment.','Ils nagent.'],'Les oiseaux chantent'),
  makeSentence('Je bois de l’eau.','Ich trinke Wasser.','💧','Qu’est-ce que je bois ?','De l’eau.',['Du lait.','De la soupe.'],'Je bois de l’eau'),
  makeSentence('Le livre est sur la table.','Das Buch liegt auf dem Tisch.','📖','Où est le livre ?','Sur la table.',['Sous la chaise.','Dans le jardin.'],'Le livre est sur la table'),
  makeSentence('Mon frère joue.','Mein Bruder spielt.','🧒','Qui joue ?','Mon frère.',['Ma maman.','Le maître.'],'Mon frère joue'),
  makeSentence('La lune est dans le ciel.','Der Mond ist am Himmel.','🌙','Où est la lune ?','Dans le ciel.',['Sur la table.','Dans l’arbre.'],'La lune est dans le ciel'),
  makeSentence('Nous aimons les fraises.','Wir mögen Erdbeeren.','🍓','Qu’est-ce que nous aimons ?','Les fraises.',['Les épinards.','Les chaussures.'],'Nous aimons les fraises'),
  makeSentence('Au revoir, la maîtresse !','Auf Wiedersehen, liebe Lehrerin!','👋','À qui dit-on au revoir ?','À la maîtresse.',['Au ballon.','À la fleur.'],'Au revoir, la maîtresse')
 ];
})();
