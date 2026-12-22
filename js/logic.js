(()=>{
 window.LernweltExercises.register({
  id:'logic',navLabel:'Logik',title:'Logik-Detektive',
  description:'100 kindgerechte Knobelaufgaben in fünf Kategorien im Stil von IQ-Tests: Sprache, logisches Denken, Formen und Raum, Merkreihen sowie Suchen und Finden. Ganz ohne IQ-Bewertung.',
  levels:['CE1'],icon:'🧠',theme:'logic',level:'CE1 · Logik',eyebrow:'CE1 · Knobeln & Kombinieren',
  intro:'Wähle eine Kategorie und löse 20 Aufgaben. Zu jeder Aufgabe gibt es große Antwortschaltflächen und einen hilfreichen Tipp.',
  mascot:'🧠',categories:window.LogicCategories,language:'de',audio:false,countNoun:'Aufgabe',
  defaultFeedback:'Wähle die Antwort, die logisch am besten passt.',successText:'★ Logisch gelöst!',successDuration:700,
  completionTitle:'Kategorie geschafft! 🎉',restartLabel:'Kategorie noch einmal üben'
 });
})();
