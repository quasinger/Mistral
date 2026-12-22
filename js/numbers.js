(()=>{
 window.LernweltExercises.register({
  id:'numbers',navLabel:'Zahlen',title:'Zahlen bis 1000',
  description:'30 Aufgaben zu Zahlenraum, Rechnen, Größen, Geld und Geometrie auf CE1-Niveau.',
  icon:'🔢',theme:'numbers',level:'CE1 · Mathematik',eyebrow:'Mathematik · Zahlen bis 1000',
  intro:'Vergleiche Zahlen, rechne und entdecke Größen und Formen.',mascot:'🔢',
  items:window.NumberExercises,language:'de',audio:false,countNoun:'Aufgabe',
  defaultFeedback:'Lies die Aufgabe und wähle die passende Antwort.',successText:'★ Gut gerechnet!',successDuration:650,
  completionTitle:'Alle Zahlenaufgaben geschafft! 🎉',restartLabel:'Noch einmal üben'
 });
})();
