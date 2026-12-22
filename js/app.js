(()=>{
 const modules=window.Lernwelt.modules;
 const audio=window.LernweltAudio;
 const app=document.getElementById('app');
 const navigation=document.getElementById('module-nav');
 const soundButton=document.getElementById('sound');
 const navItems=[];
 let activeCleanup=null;
 function make(tag,className,text){
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text!==undefined)element.textContent=text;
  return element;
 }
 function routeButton(label,route,className){
  const button=make('button',className,label);
  button.type='button';button.dataset.route=route;
  return button;
 }
 function buildNavigation(){
  const items=[{id:'start',navLabel:'Startseite'},...modules];
  items.forEach(module=>{
   const button=routeButton(module.navLabel,module.id,'nav-button');
   navigation.append(button);navItems.push({id:module.id,button});
  });
 }
 function updateNavigation(route){
  navItems.forEach(item=>item.button.setAttribute('aria-current',item.id===route?'page':'false'));
 }
 function renderHome(){
  const section=make('section','home-view arrive');
  const hero=make('div','home-hero');
  hero.append(
   make('div','eyebrow','Deine Lernreise'),
   make('h1','','Was möchtest du heute lernen?'),
   make('p','home-intro','Wähle ein Modul aus. Jedes Abenteuer dauert nur ein paar Minuten.')
  );
  const grid=make('div','module-grid');
  modules.forEach(module=>{
   const card=routeButton('',module.id,`module-card ${module.theme}`);
   card.setAttribute('aria-label',`${module.title} öffnen`);
   card.append(
    make('span','module-icon',module.icon),
    make('span','module-card-title',module.title),
    make('span','module-card-description',module.description),
    make('span','module-card-link','Modul öffnen →')
   );
   grid.append(card);
  });
  section.append(hero,grid);app.append(section);
  document.title='Lernreise · Rechnen und Französisch lesen';
 }
 function getRoute(){
  return location.hash.replace(/^#\/?/,'')||'start';
 }
 function renderRoute(route){
  if(typeof activeCleanup==='function')activeCleanup();
  activeCleanup=null;audio.cancelSpeech();app.replaceChildren();
  if(route!=='start'&&!modules.some(module=>module.id===route))route='start';
  updateNavigation(route);
  if(window.scrollTo)window.scrollTo(0,0);
  if(route==='start'){renderHome();return;}
  const module=modules.find(item=>item.id===route);
  const template=document.getElementById(module.templateId);
  const view=make('section','module-view arrive');
  view.setAttribute('aria-label',module.title);
  view.append(template.content.cloneNode(true));
  app.append(view);
  document.title=`${module.title} · Lernreise`;
  activeCleanup=module.mount(view);
 }
 function navigate(route){
  const next=`#${route}`;
  if(location.hash===next)renderRoute(route);
  else location.hash=next;
 }
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-route]');
  if(!trigger)return;
  event.preventDefault();navigate(trigger.dataset.route);
 });
 window.addEventListener('hashchange',()=>renderRoute(getRoute()));
 audio.onChange(enabled=>{
  soundButton.textContent=enabled?'♪ Ton an':'♪ Ton aus';
  soundButton.setAttribute('aria-pressed',String(enabled));
  soundButton.setAttribute('aria-label',enabled?'Ton ausschalten':'Ton einschalten');
 });
 soundButton.addEventListener('click',()=>{
  if(audio.toggle())audio.playPreview();
 });
 buildNavigation();renderRoute(getRoute());
})();
