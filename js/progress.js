window.LernweltProgress=(()=>{
 const storageKey='lernreise.progress.v1';
 let data={};
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
  if(saved&&typeof saved==='object'&&!Array.isArray(saved))data=saved;
 }catch{}
 function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(data));}catch{}
 }
 function categoryBucket(profileId,moduleId,categoryId){
  return ((data[profileId]||{})[moduleId]||{})[categoryId]||{};
 }
 function blockBucket(profileId,moduleId,categoryId,blockId){
  return categoryBucket(profileId,moduleId,categoryId)[blockId]||{};
 }
 function getBlock(profileId,moduleId,categoryId,blockId){
  return{...blockBucket(profileId,moduleId,categoryId,blockId)};
 }
 function getTask(profileId,moduleId,categoryId,blockId,taskId){
  return blockBucket(profileId,moduleId,categoryId,blockId)[taskId]||null;
 }
 function getCategory(profileId,moduleId,categoryId){
  const result={},category=categoryBucket(profileId,moduleId,categoryId);
  Object.keys(category).forEach(blockId=>{result[blockId]={...category[blockId]};});
  return result;
 }
 function markSolved(profileId,moduleId,categoryId,blockId,taskId,timestamp){
  const solvedAt=timestamp||new Date().toISOString();
  const profile=data[profileId]||(data[profileId]={});
  const module=profile[moduleId]||(profile[moduleId]={});
  const category=module[categoryId]||(module[categoryId]={});
  const block=category[blockId]||(category[blockId]={});
  if(!block[taskId])block[taskId]=solvedAt;
  save();
  return block[taskId];
 }
 function clearBlock(profileId,moduleId,categoryId,blockId){
  const category=categoryBucket(profileId,moduleId,categoryId);
  if(category&&category[blockId]){
   delete category[blockId];
   save();
  }
 }
 return{getBlock,getTask,getCategory,markSolved,clearBlock,storageKey};
})();
