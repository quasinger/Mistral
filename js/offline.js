(()=>{
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 const local=['localhost','127.0.0.1','::1'].includes(location.hostname);
 if(location.protocol!=='https:'&&!local)return;
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
 });
})();
