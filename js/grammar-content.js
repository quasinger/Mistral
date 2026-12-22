window.GrammarExercises=(()=>{
 function choices(correct,distractors,key){
  const options=[...distractors];
  let hash=0;
  for(const character of key)hash=(hash*31+character.codePointAt(0))>>>0;
  options.splice(hash%(distractors.length+1),0,correct);
  return{options,correct};
 }
 function order(answer,translation,emoji){
  return{
   kind:'order',type:'build',prompt:'Bringe die Wörter in die richtige Reihenfolge.',text:'',revealText:answer,audioText:answer,translation,emoji,
   parts:answer.split(' '),answer,hint:'Achte auf Subjekt, Verb und die übrigen Satzteile.',
   explanation:`Der richtige Satz lautet: „${answer}“`
  };
 }
 function verb(before,after,correct,distractors,fullSentence,translation,emoji){
  return{
   kind:'verb',type:'choice',prompt:'Wähle die passende Verbform im Präsens.',text:`${before} ____ ${after}`.trim(),revealText:fullSentence,audioText:fullSentence,translation,emoji,
   ...choices(correct,distractors,fullSentence),hint:'Achte auf die Person und die passende Präsensform.',
   explanation:`Richtig ist „${correct}“: „${fullSentence}“`
  };
 }
 function grammar(prompt,text,translation,emoji,correct,distractors,hint,explanation,audioText=text){
  return{
   kind:'grammar',type:'choice',prompt,text,audioText,translation,emoji,...choices(correct,distractors,`${text}${correct}`),hint,explanation
  };
 }
 return[
  order('Le chat dort sur le tapis.','Die Katze schläft auf dem Teppich.','🐱'),
  order('Marie porte un cartable vert.','Marie trägt eine grüne Schultasche.','🎒'),
  order('Nous mangeons des pommes.','Wir essen Äpfel.','🍎'),
  order('Le maître ouvre la fenêtre.','Der Lehrer öffnet das Fenster.','🪟'),
  order('Les enfants construisent un château.','Die Kinder bauen ein Schloss.','🏰'),
  order('Mon père lit le journal.','Mein Vater liest die Zeitung.','📰'),
  order('Les papillons volent au-dessus des fleurs.','Die Schmetterlinge fliegen über den Blumen.','🦋'),
  order('Ma grande sœur m’aide à faire mes devoirs.','Meine große Schwester hilft mir bei den Hausaufgaben.','📝'),
  verb('Je','une pomme.','mange',['manges','mangons'],'Je mange une pomme.','Ich esse einen Apfel.','🍎'),
  verb('Tu','à l’école.','vas',['va','allons'],'Tu vas à l’école.','Du gehst zur Schule.','🏫'),
  verb('Il','un livre.','lit',['lis','lisons'],'Il lit un livre.','Er liest ein Buch.','📖'),
  verb('Nous','des fleurs.','plantons',['plantez','plantent'],'Nous plantons des fleurs.','Wir pflanzen Blumen.','🌷'),
  verb('Vous','la porte.','fermez',['ferme','fermons'],'Vous fermez la porte.','Ihr schließt die Tür.','🚪'),
  verb('Elles','dans le jardin.','jouent',['joue','jouons'],'Elles jouent dans le jardin.','Sie spielen im Garten.','🧒'),
  verb('Je','content.','suis',['es','est'],'Je suis content.','Ich bin zufrieden.','😊'),
  verb('Nous','deux chats.','avons',['avez','ont'],'Nous avons deux chats.','Wir haben zwei Katzen.','🐱'),
  grammar('Steht das Wort in der Einzahl oder in der Mehrzahl?','les chats','die Katzen','🐱','Mehrzahl',['Einzahl','Weiblich'],'Achte auf « les » und das « s » am Ende.','« les chats » steht in der Mehrzahl.'),
  grammar('Welche Wortart ist « chanter »?','chanter','singen','🎵','Verb',['Nomen','Adjektiv'],'Frage dich, welche Tätigkeit das Wort beschreibt.','« chanter » bezeichnet eine Tätigkeit und ist ein Verb.'),
  grammar('Welches Adjektiv passt zu « une fleur »?','une ____','eine schöne Blume','🌸','belle',['beau','beaux'],'Achte auf das weibliche Nomen « fleur ».','« fleur » ist weiblich; deshalb heißt es « une belle fleur ».','une belle fleur'),
  grammar('Wie heißt die Einzahl von « les oiseaux »?','les oiseaux','der Vogel','🐦','l’oiseau',['le oiseau','les oiseau'],'Verändere Artikel und Endung.','Die Einzahl lautet « l’oiseau ».'),
  grammar('Welches Adjektiv passt zu « une robe »?','une robe ____','ein gelbes Kleid','👗','jaune',['jaunes','jaun'],'Achte auf Einzahl und weibliche Form.','« jaune » passt hier in der Einzahl zu « une robe ».','une robe jaune'),
  grammar('Welche Wortart ist « rapidement »?','Il court rapidement.','Er rennt schnell.','🏃','Adverb',['Verb','Nomen'],'Das Wort beschreibt die Art der Bewegung.','« rapidement » beschreibt, wie er rennt; es ist ein Adverb.'),
  grammar('Wie heißt die Mehrzahl von « le cheval »?','le cheval','die Pferde','🐴','les chevaux',['les chevals','le chevaux'],'Achte auf die besondere Endung « -x ».','Die Mehrzahl lautet « les chevaux ».'),
  grammar('Welcher Artikel passt zu « ____ école »?','____ école','die Schule','🏫','l’',['le','la'],'« école » beginnt mit einem Vokal.','Vor einem Vokal verwenden wir « l’école ».','l’école')
 ];
})();
