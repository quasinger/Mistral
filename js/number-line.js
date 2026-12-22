(()=>{
 window.Lernwelt.register({
  id:'number-line',navLabel:'Zahlenstrahl',title:'Zahlenstrahl',
  description:'400 CE1-Aufgaben in 20 Blöcken: Zahlen per Drag & Drop oder Antippen auf dem Zahlenstrahl platzieren – mit 1er-, 10er- und 100er-Schritten, Häkchen und Datum.',
  levels:['CE1'],icon:'📏',theme:'number-line',templateId:'number-line-template',
  mount:(root,profile)=>window.LernweltNumberLineModule.mount(root,profile)
 });
})();
