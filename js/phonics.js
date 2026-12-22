(()=>{
 window.LernweltExercises.register({
  id:'phonics',navLabel:'Laute',title:'Laute & Silben',
  description:'30 Hör-, Vergleichs-, Silben- und Wortbauaufgaben zu französischen Lauten.',
  descriptionByLevel:{CP:'16 einfache Hör-, Silben- und Wortbauaufgaben zu französischen Lauten.',CE1:'30 Hör-, Vergleichs-, Silben- und Wortbauaufgaben zu französischen Lauten.'},
  levels:['CP','CE1'],itemsForLevel:level=>level==='CP'?window.PhonicsExercisesCP:window.PhonicsExercises,
  icon:'🔤',theme:'phonics',level:'CE1 · Phonetik',levelByLevel:{CP:'CP · Phonetik',CE1:'CE1 · Phonetik'},eyebrow:'Französisch · Laute & Silben',
  intro:'Höre genau hin, erkenne Laute und baue Wörter aus ihren Silben.',
  introByLevel:{CP:'Höre einfache Wörter, zähle Silben und baue erste Wörter.',CE1:'Höre genau hin, erkenne Laute und baue Wörter aus ihren Silben.'},
  mascot:'🔤',items:window.PhonicsExercises,language:'fr',join:'',countNoun:'Übung',
  audioLabel:'▶ Wort anhören',audioPrompt:'Klicke auf „Wort anhören“ und bearbeite danach die Aufgabe.',
  speakingText:'Das Wort wird auf Französisch vorgelesen.',
  defaultFeedback:'Höre zu und bearbeite die Aufgabe.',successText:'★ Super gehört!',successDuration:650,
  completionTitle:'Alle Lautübungen geschafft! 🎉',restartLabel:'Noch einmal üben'
 });
})();
