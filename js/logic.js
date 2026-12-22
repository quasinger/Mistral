(()=>{
 window.LernweltExercises.register({
  id:'logic',navLabel:'Logik',title:'Logik-Detektive',titleByLevel:{CP:'Logik-Spiele',CE1:'Logik-Detektive'},
  description:'100 kindgerechte Knobelaufgaben in fünf Kategorien im Stil von IQ-Tests: Sprache, logisches Denken, Formen und Raum, Merkreihen sowie Suchen und Finden. Ganz ohne IQ-Bewertung.',
  descriptionByLevel:{
   CP:'50 kurze und einfache Knobelspiele in fünf Kategorien: mit Bildern, kleinen Zahlen und kurzen Reihen für Kinder ab 6 Jahren.',
   CE1:'100 kindgerechte Knobelaufgaben in fünf Kategorien im Stil von IQ-Tests: Sprache, logisches Denken, Formen und Raum, Merkreihen sowie Suchen und Finden. Ganz ohne IQ-Bewertung.'
  },
  levels:['CP','CE1'],icon:'🧠',theme:'logic',level:'CE1 · Logik',levelByLevel:{CP:'CP · Logik',CE1:'CE1 · Logik'},
  eyebrow:'CE1 · Knobeln & Kombinieren',eyebrowByLevel:{CP:'CP · Spielerisch knobeln',CE1:'CE1 · Knobeln & Kombinieren'},
  intro:'Wähle eine Kategorie und löse 20 Aufgaben. Zu jeder Aufgabe gibt es große Antwortschaltflächen und einen hilfreichen Tipp.',
  introByLevel:{
   CP:'Wähle ein Spiel und löse 10 kurze Aufgaben. Tippe auf die passende Antwort.',
   CE1:'Wähle eine Kategorie und löse 20 Aufgaben. Zu jeder Aufgabe gibt es große Antwortschaltflächen und einen hilfreichen Tipp.'
  },
  mascot:'🧠',categoriesForLevel:level=>level==='CP'?window.LogicCategoriesCP:window.LogicCategories,
  language:'de',audio:false,feedbackAudio:true,feedbackLanguage:'de-DE',feedbackRate:.9,countNoun:'Aufgabe',
  defaultFeedback:'Wähle die Antwort, die logisch am besten passt.',successText:'★ Logisch gelöst!',successDuration:700,
  completionTitle:'Kategorie geschafft! 🎉',restartLabel:'Kategorie noch einmal üben'
 });
})();
