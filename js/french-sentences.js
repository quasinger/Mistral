window.FrenchSentences=(()=>{
 function positionFor(text){
  let hash=0;
  for(const character of text)hash=(hash*31+character.codePointAt(0))>>>0;
  return hash%3;
 }
 function hintFor(question){
  if(question.startsWith('Où'))return 'Achte auf den Ort, der im Satz genannt wird.';
  if(question.startsWith('Quand'))return 'Achte auf die Zeitangabe im Satz.';
  if(question.startsWith('Qui'))return 'Achte auf die Person, über die der Satz spricht.';
  if(question.startsWith('Pourquoi'))return 'Achte auf den Grund, der im Satz genannt wird.';
  if(question.startsWith('Comment'))return 'Achte auf die Art und Weise, die im Satz beschrieben wird.';
  return 'Lies oder höre den Satz noch einmal und achte auf die gesuchte Information.';
 }
 function makeSentence(text,translation,emoji,question,correctAnswer,distractors,evidence){
  const answers=[...distractors];
  const correct=positionFor(text);
  answers.splice(correct,0,correctAnswer);
  return{
   text,translation,emoji,question,answers,correct,
   hint:hintFor(question),explanation:`Im Text steht: « ${evidence} ».`
  };
 }
 return[
  makeSentence('Le chat dort sur le tapis.','Die Katze schläft auf dem Teppich.','🐱','Où dort le chat ?','Sur le tapis.',['Dans le jardin.','Sur la chaise.'],'sur le tapis'),
  makeSentence('Léa lit une histoire dans sa chambre.','Léa liest eine Geschichte in ihrem Zimmer.','📚','Que fait Léa ?','Elle lit une histoire.',['Elle regarde la télé.','Elle joue avec une balle.'],'Léa lit une histoire'),
  makeSentence('Nous allons à l’école à pied.','Wir gehen zu Fuß zur Schule.','🏫','Comment allons-nous à l’école ?','À pied.',['En voiture.','À vélo.'],'à pied'),
  makeSentence('Le petit chien joue avec une balle rouge.','Der kleine Hund spielt mit einem roten Ball.','🐶','De quelle couleur est la balle ?','Rouge.',['Bleue.','Verte.'],'une balle rouge'),
  makeSentence('Maman prépare une soupe avec des légumes.','Mama bereitet eine Suppe mit Gemüse zu.','🥣','Qui prépare la soupe ?','Maman.',['Le chat.','Mon frère.'],'Maman prépare une soupe'),
  makeSentence('Les oiseaux chantent dans les arbres.','Die Vögel singen in den Bäumen.','🐦','Où chantent les oiseaux ?','Dans les arbres.',['Sur le tapis.','Dans la soupe.'],'dans les arbres'),
  makeSentence('Mon frère range ses livres sur l’étagère.','Mein Bruder räumt seine Bücher ins Regal.','📖','Que range mon frère ?','Ses livres.',['Ses jouets.','Ses chaussures.'],'range ses livres'),
  makeSentence('Après la pluie, nous voyons un arc-en-ciel.','Nach dem Regen sehen wir einen Regenbogen.','🌈','Que voyons-nous après la pluie ?','Un arc-en-ciel.',['Une balle rouge.','Un oiseau.'],'nous voyons un arc-en-ciel'),
  makeSentence('Le soleil brille dans le ciel bleu.','Die Sonne scheint am blauen Himmel.','☀️','Que fait le soleil ?','Il brille.',['Il pleut.','Il neige.'],'Le soleil brille'),
  makeSentence('Marie porte un cartable vert.','Marie trägt eine grüne Schultasche.','🎒','De quelle couleur est le cartable ?','Vert.',['Rouge.','Bleu.'],'un cartable vert'),
  makeSentence('Papa répare son vélo dans le garage.','Papa repariert sein Fahrrad in der Garage.','🚲','Où papa répare-t-il son vélo ?','Dans le garage.',['Dans la cuisine.','Sur le tapis.'],'dans le garage'),
  makeSentence('La maîtresse écrit au tableau.','Die Lehrerin schreibt an die Tafel.','✏️','Que fait la maîtresse ?','Elle écrit au tableau.',['Elle dort.','Elle nage.'],'écrit au tableau'),
  makeSentence('Nous mangeons des pommes après l’école.','Wir essen Äpfel nach der Schule.','🍎','Quand mangeons-nous des pommes ?','Après l’école.',['Avant le réveil.','Pendant la nuit.'],'après l’école'),
  makeSentence('Le petit lapin mange une carotte.','Das kleine Kaninchen frisst eine Karotte.','🐰','Que mange le petit lapin ?','Une carotte.',['Une soupe.','Un gâteau.'],'une carotte'),
  makeSentence('Les enfants construisent un château de sable.','Die Kinder bauen eine Sandburg.','🏖️','Que construisent les enfants ?','Un château de sable.',['Une maison en bois.','Un gâteau.'],'un château de sable'),
  makeSentence('Le chaton boit du lait dans sa gamelle.','Das Kätzchen trinkt Milch aus seinem Napf.','🐱','Où boit le chaton ?','Dans sa gamelle.',['Dans son cartable.','Sur le tableau.'],'dans sa gamelle'),
  makeSentence('Le train arrive à neuf heures.','Der Zug kommt um neun Uhr an.','🚆','À quelle heure arrive le train ?','À neuf heures.',['À midi.','À minuit.'],'à neuf heures'),
  makeSentence('Julie dessine une fleur avec des crayons de couleur.','Julie zeichnet eine Blume mit Buntstiften.','🎨','Avec quoi Julie dessine-t-elle ?','Avec des crayons de couleur.',['Avec une gomme.','Avec une règle.'],'des crayons de couleur'),
  makeSentence('Nous regardons les étoiles le soir.','Wir beobachten die Sterne am Abend.','⭐','Quand regardons-nous les étoiles ?','Le soir.',['Le matin.','À midi.'],'le soir'),
  makeSentence('Le fermier nourrit les poules chaque matin.','Der Bauer füttert jeden Morgen die Hühner.','🐔','Que fait le fermier le matin ?','Il nourrit les poules.',['Il répare un vélo.','Il lit une histoire.'],'nourrit les poules'),
  makeSentence('Ma sœur met ses chaussures rouges.','Meine Schwester zieht ihre roten Schuhe an.','👟','De quelle couleur sont les chaussures ?','Rouges.',['Vertes.','Bleues.'],'chaussures rouges'),
  makeSentence('Le maître ouvre la fenêtre de la classe.','Der Lehrer öffnet das Fenster des Klassenzimmers.','🪟','Que fait le maître ?','Il ouvre la fenêtre.',['Il ferme la porte.','Il range les livres.'],'ouvre la fenêtre'),
  makeSentence('Nous buvons de l’eau après le sport.','Wir trinken nach dem Sport Wasser.','💧','Que buvons-nous après le sport ?','De l’eau.',['De la soupe.','Du lait.'],'de l’eau'),
  makeSentence('Le chaton grimpe dans l’arbre.','Das Kätzchen klettert auf den Baum.','🐈','Où grimpe le chaton ?','Dans l’arbre.',['Sur le tapis.','Dans le garage.'],'dans l’arbre'),
  makeSentence('La pluie tombe sur le toit de la maison.','Der Regen fällt auf das Dach des Hauses.','🌧️','Où tombe la pluie ?','Sur le toit.',['Dans le cartable.','Sur la chaise.'],'sur le toit'),
  makeSentence('Mon grand-père travaille dans le jardin.','Mein Großvater arbeitet im Garten.','🌻','Où travaille mon grand-père ?','Dans le jardin.',['Dans la classe.','Sur le tapis.'],'dans le jardin'),
  makeSentence('Les élèves écoutent une histoire le vendredi.','Die Schüler hören freitags eine Geschichte.','📚','Quel jour les élèves écoutent-ils une histoire ?','Le vendredi.',['Le samedi.','Le dimanche.'],'le vendredi'),
  makeSentence('Nina choisit une robe jaune.','Nina wählt ein gelbes Kleid.','👗','De quelle couleur est la robe ?','Jaune.',['Rouge.','Verte.'],'une robe jaune'),
  makeSentence('Le boulanger prépare du pain le matin.','Der Bäcker bereitet morgens Brot zu.','🥖','Que prépare le boulanger ?','Du pain.',['Une soupe.','Un château.'],'du pain'),
  makeSentence('Nous voyons un film au cinéma avec ma classe.','Wir sehen mit unserer Klasse einen Film im Kino.','🎬','Où voyons-nous un film ?','Au cinéma.',['À la piscine.','Dans le jardin.'],'au cinéma'),
  makeSentence('Le petit oiseau cherche des graines.','Der kleine Vogel sucht Körner.','🐦','Que cherche le petit oiseau ?','Des graines.',['Des livres.','Des chaussures.'],'des graines'),
  makeSentence('Mon frère joue au football dans le parc.','Mein Bruder spielt im Park Fußball.','⚽','Où joue mon frère ?','Dans le parc.',['Dans la classe.','Sur le toit.'],'dans le parc'),
  makeSentence('La lune apparaît dans le ciel.','Der Mond erscheint am Himmel.','🌙','Qu’est-ce qui apparaît dans le ciel ?','La lune.',['Le soleil.','Un arc-en-ciel.'],'La lune'),
  makeSentence('Les canards nagent dans la mare.','Die Enten schwimmen im Teich.','🦆','Où nagent les canards ?','Dans la mare.',['Dans le garage.','Sur le tableau.'],'dans la mare'),
  makeSentence('Je range mes crayons dans ma trousse.','Ich räume meine Stifte in mein Mäppchen.','✏️','Où est-ce que je range mes crayons ?','Dans ma trousse.',['Dans ma gamelle.','Sur le tapis.'],'dans ma trousse'),
  makeSentence('Le vent fait voler les feuilles.','Der Wind lässt die Blätter fliegen.','🍃','Que fait le vent ?','Il fait voler les feuilles.',['Il prépare du pain.','Il lit une histoire.'],'fait voler les feuilles'),
  makeSentence('Ma maman achète des fraises au marché.','Meine Mama kauft Erdbeeren auf dem Markt.','🍓','Qu’achète maman ?','Des fraises.',['Des carottes.','Un cartable.'],'des fraises'),
  makeSentence('Les enfants chantent une chanson de Noël.','Die Kinder singen ein Weihnachtslied.','🎄','Que chantent les enfants ?','Une chanson de Noël.',['Une histoire.','Un conte.'],'une chanson de Noël'),
  makeSentence('Le chien dort sous la table.','Der Hund schläft unter dem Tisch.','🐶','Où dort le chien ?','Sous la table.',['Sur le toit.','Dans l’arbre.'],'sous la table'),
  makeSentence('Nous plantons une fleur dans le jardin.','Wir pflanzen eine Blume im Garten.','🌷','Que plantons-nous dans le jardin ?','Une fleur.',['Un gâteau.','Un chapeau.'],'une fleur'),
  makeSentence('Le facteur distribue le courrier le matin.','Der Briefträger verteilt morgens die Post.','✉️','Que distribue le facteur ?','Le courrier.',['Des graines.','Des crayons.'],'le courrier'),
  makeSentence('Léa met son pull parce qu’il fait froid.','Léa zieht ihren Pullover an, weil es kalt ist.','🧥','Pourquoi Léa met-elle son pull ?','Parce qu’il fait froid.',['Parce qu’il fait chaud.','Parce qu’elle nage.'],'parce qu’il fait froid'),
  makeSentence('Les poissons nagent dans l’aquarium.','Die Fische schwimmen im Aquarium.','🐟','Où nagent les poissons ?','Dans l’aquarium.',['Dans le cartable.','Sur la chaise.'],'dans l’aquarium'),
  makeSentence('Mon père lit le journal après le dîner.','Mein Vater liest nach dem Abendessen die Zeitung.','📰','Quand mon père lit-il le journal ?','Après le dîner.',['Avant l’école.','Pendant la récréation.'],'après le dîner'),
  makeSentence('Les papillons volent au-dessus des fleurs.','Die Schmetterlinge fliegen über den Blumen.','🦋','Où volent les papillons ?','Au-dessus des fleurs.',['Sous la table.','Dans la trousse.'],'au-dessus des fleurs'),
  makeSentence('Nous faisons un gâteau pour l’anniversaire de Mamie.','Wir backen einen Kuchen für Omas Geburtstag.','🎂','Pour qui faisons-nous un gâteau ?','Pour Mamie.',['Pour le facteur.','Pour le chien.'],'pour l’anniversaire de Mamie'),
  makeSentence('Le chat chasse une souris dans la cuisine.','Die Katze jagt eine Maus in der Küche.','🐭','Que chasse le chat ?','Une souris.',['Un ballon.','Une voiture.'],'une souris'),
  makeSentence('Les enfants patinent sur la glace en hiver.','Die Kinder laufen im Winter auf dem Eis Schlittschuh.','⛸️','Quand les enfants patinent-ils ?','En hiver.',['En été.','À midi.'],'en hiver'),
  makeSentence('Ma grande sœur m’aide à faire mes devoirs.','Meine große Schwester hilft mir bei den Hausaufgaben.','📝','Qui m’aide à faire mes devoirs ?','Ma grande sœur.',['Le boulanger.','Le chat.'],'Ma grande sœur'),
  makeSentence('Nous disons au revoir à la maîtresse le soir.','Wir verabschieden uns abends von der Lehrerin.','👋','À qui disons-nous au revoir ?','À la maîtresse.',['Au boulanger.','Au chat.'],'à la maîtresse')
 ];
})();
