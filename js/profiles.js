window.LernweltProfiles=(()=>{
 const profiles=[
  {id:'cp',name:'Kind 1',level:'CP',avatar:'avatar-princess.svg',avatarAlt:'Prinzessin',description:'Ich lerne mit einfachen Sätzen und Zahlen bis 100.'},
  {id:'ce1',name:'Kind 2',level:'CE1',avatar:'avatar-fairy.svg',avatarAlt:'Fee',description:'Ich lerne mit den CE1-Sätzen und allen Modulen.'}
 ];
 const storageKey='lernreise.profile.v1';
 let current=null;
 try{
  const saved=localStorage.getItem(storageKey);
  current=profiles.find(profile=>profile.id===saved)||null;
 }catch{}
 function select(id){
  const profile=profiles.find(item=>item.id===id);
  if(!profile)return null;
  current=profile;
  try{localStorage.setItem(storageKey,id);}catch{}
  return current;
 }
 function clear(){
  current=null;
  try{localStorage.removeItem(storageKey);}catch{}
 }
 return{profiles,current:()=>current,select,clear};
})();
