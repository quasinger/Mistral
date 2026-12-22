(()=>{
 const modules=window.Lernwelt.modules;
 const profiles=window.LernweltProfiles;
 const audio=window.LernweltAudio;
 const app=document.getElementById('app');
 const navigation=document.getElementById('module-nav');
 const soundButton=document.getElementById('sound');
 const profileButton=document.getElementById('profile-button');
 const profileAvatar=document.getElementById('profile-avatar');
 const profileLabel=document.getElementById('profile-label');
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
 function moduleText(module,field,profile){
  const byLevel=profile&&module[`${field}ByLevel`];
  return byLevel&&byLevel[profile.level]||module[field];
 }
 function availableModules(profile){
  return modules.filter(module=>!module.levels||module.levels.includes(profile.level));
 }
 function cleanupActive(){
  if(typeof activeCleanup==='function')activeCleanup();
  activeCleanup=null;audio.cancelSpeech();
 }
 function buildNavigation(){
  const items=[{id:'start',navLabel:'Startseite'},...modules];
  items.forEach(module=>{
   const button=routeButton(module.navLabel,module.id,'nav-button');
   navigation.append(button);navItems.push({id:module.id,module,button});
  });
 }
 function updateNavigation(route,profile){
  const available=profile?availableModules(profile):[];
  navItems.forEach(item=>{
   item.button.hidden=item.id!=='start'&&!available.some(module=>module.id===item.id);
   if(item.id!=='start')item.button.textContent=moduleText(item.module,'navLabel',profile);
   item.button.setAttribute('aria-current',item.id===route?'page':'false');
  });
 }
 function updateProfileButton(profile){
  profileButton.hidden=!profile;
  if(!profile)return;
  profileAvatar.src=profile.avatar;profileAvatar.alt=profile.avatarAlt;
  profileLabel.textContent=`${profile.name} · ${profile.level}`;
  profileButton.setAttribute('aria-label',`Kind wechseln: ${profile.name}, ${profile.level}`);
 }
 function renderProfileSelection(){
  cleanupActive();app.replaceChildren();navigation.hidden=true;updateProfileButton(null);updateNavigation('profile',null);
  const section=make('section','profile-view arrive');
  const hero=make('div','profile-hero');
  hero.append(
   make('div','eyebrow','Willkommen bei Lernreise'),
   make('h1','','Wer lernt heute?'),
   make('p','home-intro','Wähle dein Profil und dein Avatar.')
  );
  const grid=make('div','profile-grid');
  profiles.profiles.forEach(profile=>{
   const card=make('button',`profile-card ${profile.id}`);
   card.type='button';card.dataset.profile=profile.id;
   card.setAttribute('aria-label',`${profile.name} mit Avatar ${profile.avatarAlt} und Niveau ${profile.level} wählen`);
   const image=make('img','profile-avatar');image.src=profile.avatar;image.alt=profile.avatarAlt;
   card.append(
    image,
    make('span','profile-name',profile.name),
    make('span','profile-level',profile.level),
    make('span','profile-description',profile.description),
    make('span','profile-select',`${profile.name} auswählen →`)
   );
   grid.append(card);
  });
  section.append(hero,grid);app.append(section);
  document.title='Profil wählen · Lernreise';
 }
 function renderHome(profile){
  const section=make('section','home-view arrive');
  const hero=make('div','home-hero');
  hero.append(
   make('div','eyebrow','Deine Lernreise'),
   make('h1','','Was möchtest du heute lernen?'),
   make('p','home-intro','Wähle ein Modul aus. Jedes Abenteuer dauert nur ein paar Minuten.')
  );
  const grid=make('div','module-grid');
  availableModules(profile).forEach(module=>{
   const card=routeButton('',module.id,`module-card ${module.theme}`);
   card.setAttribute('aria-label',`${moduleText(module,'title',profile)} öffnen`);
   card.append(
    make('span','module-icon',module.icon),
    make('span','module-card-title',moduleText(module,'title',profile)),
    make('span','module-card-description',moduleText(module,'description',profile)),
    make('span','module-card-link','Modul öffnen →')
   );
   grid.append(card);
  });
  section.append(hero,grid);app.append(section);
  document.title='Lernreise · Lernmodule';
 }
 function getRoute(){
  return location.hash.replace(/^#\/?/,'')||'start';
 }
 function renderRoute(route){
  const profile=profiles.current();
  if(!profile){renderProfileSelection();return;}
  cleanupActive();app.replaceChildren();navigation.hidden=false;updateProfileButton(profile);
  const available=availableModules(profile);
  if(route!=='start'&&!available.some(module=>module.id===route))route='start';
  updateNavigation(route,profile);
  if(window.scrollTo)window.scrollTo(0,0);
  if(route==='start'){renderHome(profile);return;}
  const module=available.find(item=>item.id===route);
  const template=document.getElementById(module.templateId);
  const view=make('section','module-view arrive');
  view.setAttribute('aria-label',moduleText(module,'title',profile));
  view.append(template.content.cloneNode(true));
  app.append(view);
  document.title=`${moduleText(module,'title',profile)} · Lernreise`;
  activeCleanup=module.mount(view,profile);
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
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-profile]');
  if(!trigger)return;
  event.preventDefault();profiles.select(trigger.dataset.profile);navigate('start');
 });
 window.addEventListener('hashchange',()=>renderRoute(getRoute()));
 profileButton.addEventListener('click',()=>{profiles.clear();renderProfileSelection();});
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
