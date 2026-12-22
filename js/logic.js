(()=>{
 window.Lernwelt.register({
  id:'logic',navLabel:'Logik',title:'Logik-Detektive',titleByLevel:{CP:'Logik-Spiele',CE1:'Logik-Detektive'},
  description:'2000 CE1-Aufgaben in fünf Kategorien und 20 Blöcken pro Kategorie, mit Häkchen und Datum für gelöste Aufgaben und Blöcke.',
  descriptionByLevel:{
   CP:'2000 leichte Logik-Aufgaben in fünf Kategorien und 20 Blöcken pro Kategorie, mit Häkchen und Datum für gelöste Aufgaben und Blöcke.',
   CE1:'2000 CE1-Aufgaben in fünf Kategorien und 20 Blöcken pro Kategorie, mit Häkchen und Datum für gelöste Aufgaben und Blöcke.'
  },
  levels:['CP','CE1'],icon:'🧠',theme:'logic',templateId:'logic-template',
  mount:(root,profile)=>window.LernweltLogicModule.mount(root,profile)
 });
})();
