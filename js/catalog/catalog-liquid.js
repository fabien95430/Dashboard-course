(() => {
'use strict';
/* Sélecteurs à trait coulissant (Produits / Plats, demandes, erreurs) : mesures, trait et clic.
   Ressort et traitement tactile : moteur commun COURSES_LIQUID_MOTION (js/ui/bottom-nav-liquid.js).
   Chaque sélecteur possède son état indépendant, sans polling. */
if(window.COURSES_SEGMENTED_LIQUID)return;
const {create:createMotion,contain,reduced}=window.COURSES_LIQUID_MOTION;
const controllers=new WeakMap();
function attach(track,buttonSelector,flag){
  if(!track)return null;
  if(controllers.has(track))return controllers.get(track);
  let allowProgrammatic=false;
  const items=()=>[...track.querySelectorAll(buttonSelector)];
  const trackOrigin=()=>{const rect=track.getBoundingClientRect();return rect.left+track.clientLeft};
  const metrics=item=>{const rect=item.getBoundingClientRect();return{x:rect.left-trackOrigin(),w:rect.width}};
  function paint(){
    if(!track.isConnected)return;
    const list=items();
    if(!list.length||!liquid.w)return;
    const lift=Math.max(-.12,Math.min(1.12,liquid.lift));
    const speed=Math.min(1,Math.abs(liquid.vx)/1700);
    const first=metrics(list[0]),last=metrics(list[list.length-1]);
    const lensW=Math.max(48,Math.min(liquid.w*0.5,108));
    const box=contain(liquid.x+(liquid.w-lensW)/2,lensW,1+Math.max(0,lift)*.04+speed*.06,first.x,last.x+last.w);
    track.style.setProperty('--catalog-lens-x',box.x.toFixed(2)+'px');
    track.style.setProperty('--catalog-lens-w',lensW.toFixed(2)+'px');
    track.style.setProperty('--catalog-liquid-sx',box.sx.toFixed(4));
    track.classList.toggle('is-liquid-moving',Boolean(liquid.scrub)||lift>.035||Math.abs(liquid.vx)>18);
  }
  const {state:liquid,sync,bindPointer}=createMotion({
    getTrack:()=>track,items,metrics,itemSelector:buttonSelector,paint,direct:true,paintOnSync:true,
    choose(target){
      window.CoursesHaptics?.vibrate(4);
      allowProgrammatic=true;
      try{target.click()}finally{allowProgrammatic=false}
      requestAnimationFrame(()=>sync(true));
    }
  });
  track.dataset[flag]='1';
  track.addEventListener('click',event=>{
    if(liquid.justScrubbed&&!allowProgrammatic){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
  track.addEventListener('click',event=>{
    if(event.target.closest(buttonSelector))requestAnimationFrame(()=>sync(true));
  });
  bindPointer(track);
  const controller={sync};
  controllers.set(track,controller);
  requestAnimationFrame(()=>sync(false));
  return controller;
}
const api={
  bindCatalog(){
    const track=document.querySelector('.catalog-mode-switch');
    if(track)track.querySelectorAll('.catalog-mode>svg,.catalog-mode>.catalog-mode-fork').forEach(node=>node.remove());
    return attach(track,'.catalog-mode','catalogLiquidBound');
  },
  bindMissing(){
    return attach(document.querySelector('#missingProductsDialog .missing-mode-switch'),'.missing-mode-button','segmentedLiquidBound');
  },
  bindSegment(track,buttonSelector){return attach(track,buttonSelector,'segmentedLiquidBound')},
  syncCatalog(animate=true){api.bindCatalog()?.sync(animate)},
  syncMissing(animate=true){api.bindMissing()?.sync(animate)}
};
window.COURSES_SEGMENTED_LIQUID=api;
function init(){
  api.bindCatalog();
  api.bindMissing();
  window.addEventListener('resize',()=>{
    requestAnimationFrame(()=>{api.syncCatalog(false);api.syncMissing(false)});
  },{passive:true});
  document.querySelector('.tab[data-view="catalog"]')?.addEventListener('click',()=>requestAnimationFrame(()=>api.syncCatalog(false)));
  document.getElementById('settingsMissingProductsBtn')?.addEventListener('click',()=>requestAnimationFrame(()=>api.syncMissing(false)));
  document.addEventListener('courses:missing-requests-rendered',()=>requestAnimationFrame(()=>api.syncMissing(true)));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
