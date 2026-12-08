export function registerOffline(){
  if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
  const start=()=>{void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(()=>{console.warn('Finora offline setup failed. Online use is still available.');});};
  if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
}
