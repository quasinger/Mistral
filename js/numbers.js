(()=>{
 window.LernweltExercises.register({
  id:'numbers',navLabel:'Zahlen',title:'Zahlen bis 1000',titleByLevel:{CP:'Zahlen bis 100',CE1:'Zahlen bis 1000'},
  description:'30 Aufgaben zu Zahlenraum, Rechnen, Größen, Geld und Geometrie auf CE1-Niveau.',
  descriptionByLevel:{CP:'20 einfache Aufgaben zu Zahlen bis 100, Rechnen, Größen und Formen.',CE1:'30 Aufgaben zu Zahlenraum, Rechnen, Größen, Geld und Geometrie auf CE1-Niveau.'},
  levels:['CP','CE1'],itemsForLevel:level=>level==='CP'?window.NumberExercisesCP:window.NumberExercises,
  icon:'🔢',theme:'numbers',level:'CE1 · Mathematik',levelByLevel:{CP:'CP · Mathematik',CE1:'CE1 · Mathematik'},
  eyebrow:'Mathematik · Zahlen bis 1000',eyebrowByLevel:{CP:'Mathematik · Zahlen bis 100',CE1:'Mathematik · Zahlen bis 1000'},
  intro:'Vergleiche Zahlen, rechne und entdecke Größen und Formen.',
  introByLevel:{CP:'Vergleiche Zahlen bis 100 und rechne mit kleinen Schritten.',CE1:'Vergleiche Zahlen, rechne und entdecke Größen und Formen.'},mascot:'🔢',
  items:window.NumberExercises,language:'de',audio:false,countNoun:'Aufgabe',
  defaultFeedback:'Lies die Aufgabe und wähle die passende Antwort.',successText:'★ Gut gerechnet!',successDuration:650,
  completionTitle:'Alle Zahlenaufgaben geschafft! 🎉',restartLabel:'Noch einmal üben'
 });
})();
