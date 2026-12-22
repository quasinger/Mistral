(()=>{
 window.Lernwelt.register({
  id:'quicklearn',navLabel:'Lernblitz',title:'Lernblitz',
  description:'Quicklearn: 30 zufällig gemischte Logik- und Mathematikaufgaben für ein kurzes Konzentrationstraining.',
  levels:['CP','CE1'],icon:'⚡',theme:'quicklearn',templateId:'quicklearn-template',
  mount:(root,profile)=>window.LernweltQuicklearnModule.mount(root,profile)
 });
})();
