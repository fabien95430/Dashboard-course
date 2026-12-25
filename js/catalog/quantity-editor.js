(() => {
'use strict';
/* Sélecteur de quantité du Catalogue : un tap sur + ajoute une unité (compteur par défaut, pour tous les produits).
   Seuls les produits dont COURSES_QUANTITIES.getManualEntryUnit renvoie une unité de MANUAL_UNITS ouvrent, par appui long,
   un sélecteur − / + dans la carte : poids par 50 g (produits au poids), volume par 10 cl (crèmes),
   nombre par 1 (unité 'piece' : œufs, tranches, pains, wraps, galettes ; mot donné par getManualCountLabel).
   Œufs seulement (getManualOpensOnTap) : un tap ouvre le même sélecteur, au nombre d'œufs.
   La valeur se tape aussi au clavier (en g ou en cl) et s'enregistre par `save` (setManualGrams de js/core/app.js), dans l'unité de base (g ou ml).
   Départ : quantité déjà saisie, sinon unités ajoutées × référence, sinon référence (getManualStartGrams : 0 g pour le poids). */
const esc=window.COURSES_TEXT.escape;
const PRODUCT_LONG_PRESS_MS=450;
const PRODUCT_EDITOR_KEYBOARD_MARGIN=8;
// Fermeture : le rebond de l'ouverture 5B joué à l'envers (sans étincelles) sur fond uni, puis le contenu
// de la carte (image, nom, +) réapparaît avec le même rebond (option A validée). Durée totale des animations .is-closing de css/styles.css.
const PRODUCT_EDITOR_CLOSE_MS=560;
// Fin du rebond de retour du contenu de la carte (dernier délai + durée, css/styles.css).
const PRODUCT_CARD_RETURN_MS=1100;
// Délai après un toucher dans le sélecteur pendant lequel une sortie du champ ne le ferme pas.
const PRODUCT_EDITOR_BLUR_GRACE_MS=400;
// Repli si la zone visible ne rétrécit pas à l'ouverture du clavier (iPhone installé en app) :
// part de l'écran couverte par le pavé numérique et sa barre ˄˅✓, mesurée sur iPhone.
const PRODUCT_EDITOR_KEYBOARD_RATIO=.42;
// Durée de l'ouverture du clavier iOS pendant laquelle la page est maintenue en place.
const PRODUCT_EDITOR_KEYBOARD_HOLD_MS=700;
const MANUAL_GRAMS_MAX=10000;
// Unités du sélecteur du Catalogue (voir openProductQuantityEditor). factor : unité affichée et tapée → unité enregistrée (1 cl = 10 ml).
const MANUAL_UNITS=Object.freeze({
  g:Object.freeze({step:50,max:MANUAL_GRAMS_MAX,factor:1,label:'g',noun:'le poids',field:'en grammes',error:'Poids non enregistré'}),
  ml:Object.freeze({step:100,max:3000,factor:10,label:'cl',noun:'la quantité',field:'en centilitres',error:'Quantité non enregistrée'}),
  // token : mot écrit dans la note (« 12 pièces ») quand il diffère de la clé de l'unité.
  // label : mot par défaut ; chaque produit au nombre a le sien (manualUnitLabel).
  piece:Object.freeze({step:1,max:99,factor:1,label:'œufs',noun:'le nombre',field:'en nombre',error:'Nombre non enregistré',token:'pièces'})
});
function manualEntryUnit(name){
  const unit=window.COURSES_QUANTITIES?.getManualEntryUnit?.(name);
  return Object.hasOwn(MANUAL_UNITS,unit)?unit:'unit';
}
function manualUnitConfig(name){
  const unit=manualEntryUnit(name);
  return unit==='unit'?null:MANUAL_UNITS[unit];
}
function manualOpensOnTap(name){
  return manualEntryUnit(name)==='piece'&&Boolean(window.COURSES_QUANTITIES?.getManualOpensOnTap?.(name));
}
function manualStartGrams(name){
  const grams=Number(window.COURSES_QUANTITIES?.getManualStartGrams?.(name))||0;
  const max=manualUnitConfig(name)?.max||MANUAL_GRAMS_MAX;
  return grams>0?Math.min(max,Math.round(grams)):0;
}
// Mot affiché après la valeur : g, cl, ou le mot du produit au nombre (« œufs », « tranches »…).
function manualUnitLabel(name){
  const unit=manualEntryUnit(name);
  if(unit!=='piece')return MANUAL_UNITS[unit]?.label||'';
  return window.COURSES_QUANTITIES?.getManualCountLabel?.(name)||MANUAL_UNITS.piece.label;
}
// Étincelles de l'ouverture (effet 5B) : décor seul, ignoré par les lecteurs d'écran.
const PRODUCT_EDITOR_SPARKS=[[-70,6,0],[-52,-34,.04],[-18,-46,.02],[22,-30,.07],[30,12,.03],[-40,52,.06],[-88,70,.09],[6,60,.05]];
function productEditorSparks(){
  return '<span class="product-quantity-sparks" aria-hidden="true">'+PRODUCT_EDITOR_SPARKS.map(([x,y,delay],index)=>
    '<i style="--spark-x:'+x+'px;--spark-y:'+y+'px;--spark-delay:'+delay+'s'+(index%2?';font-size:9px':'')+'">✦</i>').join('')+'</span>';
}
/* Ma liste (js/core/app.js) reste propriétaire des quantités : elle fournit leur lecture et leur enregistrement. */
function create({isLocked,displayName,unitCount,measured,addUnit,save}){
let productQuantityEditor=null;
function bindProductQuantityBadge(card,badge,name){
  let timer=null,pointerId=null,startX=0,startY=0,longPressed=false;
  const clear=()=>{clearTimeout(timer);timer=null;pointerId=null};
  badge.addEventListener('pointerdown',event=>{
    if(event.button!==undefined&&event.button!==0)return;
    longPressed=false;clearTimeout(timer);timer=null;
    // Appui long réservé aux produits au poids, au volume ou au nombre : les autres gardent seulement le tap +1.
    if(manualEntryUnit(name)==='unit')return;
    pointerId=event.pointerId;startX=event.clientX;startY=event.clientY;
    timer=setTimeout(()=>{timer=null;longPressed=true;openProductQuantityEditor(card,name)},PRODUCT_LONG_PRESS_MS);
  });
  badge.addEventListener('pointermove',event=>{
    if(event.pointerId!==pointerId||!timer)return;
    if(Math.abs(event.clientX-startX)>10||Math.abs(event.clientY-startY)>10)clear();
  },{passive:true});
  ['pointerup','pointercancel','pointerleave'].forEach(type=>badge.addEventListener(type,clear));
  badge.addEventListener('contextmenu',event=>{if(manualEntryUnit(name)!=='unit')event.preventDefault()});
  badge.onclick=event=>{
    if(longPressed){longPressed=false;event.preventDefault();return}
    // Œufs : le tap ouvre toujours le sélecteur du nombre.
    if(manualOpensOnTap(name)){openProductQuantityEditor(card,name);return}
    // Une quantité déjà saisie se modifie dans le sélecteur plutôt que de mélanger quantité et unités.
    if(manualEntryUnit(name)!=='unit'&&measured(name).grams>0){openProductQuantityEditor(card,name);return}
    void addUnit(name);
  };
}
function openProductQuantityEditor(card,name){
  const config=manualUnitConfig(name);
  if(isLocked()||!card.isConnected||!config)return;
  closeProductQuantityEditor({commit:true});
  // L'appui long a pu laisser une sélection de texte iOS : le premier toucher du chiffre ne servait
  // alors qu'à l'effacer et il fallait toucher deux fois pour ouvrir le clavier.
  try{window.getSelection?.()?.removeAllRanges()}catch{}
  const grams=measured(name).grams;
  const count=unitCount(name);
  const reference=manualStartGrams(name);
  const editor=document.createElement('div');
  editor.className='product-quantity-editor';
  editor.setAttribute('role','group');
  const noun=config.noun.replace(/^l[ea] /,'');
  editor.setAttribute('aria-label',noun.charAt(0).toUpperCase()+noun.slice(1)+' de '+name);
  editor.innerHTML=productEditorSparks()+
    '<span class="product-quantity-name">'+esc(displayName(name))+'</span>'+
    '<label class="product-quantity-value is-grams'+(manualEntryUnit(name)==='piece'?' is-count':'')+'"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" placeholder="0" enterkeyhint="done" aria-label="'+esc(noun.charAt(0).toUpperCase()+noun.slice(1))+' de '+esc(name)+' '+config.field+'"><span aria-hidden="true">'+esc(manualUnitLabel(name))+'</span></label>'+
    '<span class="product-quantity-steps">'+
      '<button type="button" class="product-quantity-step" data-step="-1">−</button>'+
      '<button type="button" class="product-quantity-step is-plus" data-step="1">+</button>'+
    '</span>';
  // Départ : poids saisi, sinon unités déjà ajoutées × poids de référence, sinon poids de référence.
  const start=grams||Math.min(config.max,count&&reference?count*reference:reference);
  // Produit au nombre encore compté en paquets : valider, même à 0, remplace ces paquets par le nombre choisi.
  const session={card,name,editor,value:start,initial:grams,replaceUnits:manualEntryUnit(name)==='piece'&&!grams&&count>0,baseHeight:Math.round(window.visualViewport?.height||window.innerHeight)};
  const input=editor.querySelector('input');
  const render=()=>{
    // Le champ affiche l'unité tapée (g ou cl) ; la session garde l'unité enregistrée (g ou ml).
    const shown=Math.round(session.value/config.factor);
    if(document.activeElement!==input||Number(input.value)!==shown)input.value=shown?String(shown):'';
    const [minus,plus]=editor.querySelectorAll('.product-quantity-step');
    minus.setAttribute('aria-label','Retirer '+config.step/config.factor+' '+manualUnitLabel(name)+' de '+name);
    plus.setAttribute('aria-label','Ajouter '+config.step/config.factor+' '+manualUnitLabel(name)+' de '+name);
    minus.disabled=session.value<=0;
  };
  editor.querySelectorAll('.product-quantity-step').forEach(button=>button.onclick=()=>{
    const up=Number(button.dataset.step)>0,value=session.value;
    // On se cale sur le pas suivant ou précédent (1 230 g → 1 250 g ou 1 200 g ; 25 cl → 30 cl ou 20 cl).
    const step=config.step;
    const next=up?Math.floor(value/step)*step+step:Math.ceil(value/step)*step-step;
    session.value=Math.max(0,Math.min(config.max,next));
    window.CoursesHaptics?.play('tick');
    render();
  });
  input.addEventListener('input',event=>{
    // Premier chiffre tapé après le toucher : il remplace la valeur de départ (sans la surligner).
    const typed=session.fresh&&event.inputType==='insertText'&&/^[0-9]+$/.test(event.data||'')?event.data:'';
    session.fresh=false;
    const digits=(typed||String(input.value||'')).replace(/[^0-9]/g,'').slice(0,5);
    session.value=Math.min(config.max,(Number(digits)||0)*config.factor);
    render();
  });
  // Toucher du chiffre : focus sans défilement automatique (méthode validée en v935, comme l'écran de
  // connexion). Le toucher natif est annulé : iOS ne fait plus glisser la page à l'ouverture du clavier
  // (à-coup visible en v942), seule la grille défile ensuite.
  editor.querySelector('.product-quantity-value').addEventListener('touchend',event=>{
    if(document.activeElement===input||!event.cancelable)return;
    event.preventDefault();
    input.focus({preventScroll:true});
  },{passive:false});
  // Champ texte à pavé numérique (comme l'écran de connexion) : iOS ouvre le clavier dès le premier toucher,
  // ce qu'il ne faisait pas pour un champ « nombre » activé par le code. Aucun surlignage : le curseur se
  // place à la fin et le premier chiffre tapé remplace le poids de départ.
  input.addEventListener('focus',()=>{
    session.fresh=true;
    requestAnimationFrame(()=>{try{const end=input.value.length;input.setSelectionRange(end,end)}catch{}});
    holdProductPageDuringKeyboard(session);
    keepProductEditorAboveKeyboard();
  });
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();closeProductQuantityEditor({commit:true})}});
  // ✓ de la barre du clavier iOS : il ferme le clavier sans touche Entrée, on valide donc à la sortie du champ.
  // Un toucher sur − / + du sélecteur juste avant ne compte pas : le sélecteur reste ouvert.
  editor.addEventListener('pointerdown',()=>{session.touchedAt=Date.now()},true);
  input.addEventListener('blur',()=>setTimeout(()=>{
    if(productQuantityEditor!==session||editor.contains(document.activeElement))return;
    if(Date.now()-(session.touchedAt||0)<PRODUCT_EDITOR_BLUR_GRACE_MS)return;
    closeProductQuantityEditor({commit:true});
  },0));
  editor.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeProductQuantityEditor({commit:false})}});
  session.outside=event=>{if(!editor.contains(event.target))closeProductQuantityEditor({commit:true})};
  session.viewport=()=>{
    if(window.scrollX||window.scrollY)window.scrollTo(0,0);
    keepProductEditorAboveKeyboard();
  };
  card.appendChild(editor);
  card.classList.remove('is-returning');
  card.classList.add('is-editing-quantity');
  productQuantityEditor=session;
  render();
  document.addEventListener('pointerdown',session.outside,true);
  window.visualViewport?.addEventListener('resize',session.viewport,{passive:true});
  window.visualViewport?.addEventListener('scroll',session.viewport,{passive:true});
  window.CoursesHaptics?.play('tick');
  // Le clavier s'ouvre quand on touche le chiffre (iOS ne l'ouvre pas à la fin d'un appui long).
  editor.querySelector('.is-plus').focus({preventScroll:true});
}
// Pendant l'ouverture du clavier, iOS fait glisser toute la page vers le champ puis la remet en place :
// l'écran se déforme puis se rétablit. On la maintient à l'origine image par image pendant l'animation
// du clavier (durée bornée), au lieu de la recaler 120 ms plus tard : seule la grille bouge.
function holdProductPageDuringKeyboard(session){
  cancelAnimationFrame(session.holdFrame);
  const until=performance.now()+PRODUCT_EDITOR_KEYBOARD_HOLD_MS;
  const hold=()=>{
    if(productQuantityEditor!==session)return;
    if(window.scrollX||window.scrollY)window.scrollTo(0,0);
    if(performance.now()<until)session.holdFrame=requestAnimationFrame(hold);
  };
  hold();
}
// Clavier ouvert : la carte remonte juste au-dessus si le clavier la recouvre (cartes du bas de l'écran).
// Deux mesures : pendant l'ouverture du clavier, puis une fois ouvert (iOS annule parfois un défilement en cours).
function keepProductEditorAboveKeyboard(){
  const session=productQuantityEditor;
  if(!session||document.activeElement!==session.editor.querySelector('input'))return;
  clearTimeout(session.scrollTimer);
  clearTimeout(session.settleTimer);
  session.scrollTimer=setTimeout(()=>alignProductEditorAboveKeyboard(session,false),120);
  session.settleTimer=setTimeout(()=>alignProductEditorAboveKeyboard(session,true),480);
}
function productEditorVisibleBottom(session,settled){
  const viewport=window.visualViewport;
  const visibleBottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
  const height=viewport?viewport.height:window.innerHeight;
  // Zone visible inchangée alors que le clavier est ouvert : on retire la hauteur estimée du clavier.
  const unchanged=height>session.baseHeight-100;
  if(settled&&unchanged&&window.matchMedia?.('(pointer: coarse)').matches)return visibleBottom-Math.round(height*PRODUCT_EDITOR_KEYBOARD_RATIO);
  return visibleBottom;
}
function alignProductEditorAboveKeyboard(session,settled){
  if(productQuantityEditor!==session||!session.card.isConnected)return;
  if(document.activeElement!==session.editor.querySelector('input'))return;
  // Si iOS a malgré tout fait glisser la page, on la remet en place : seule la grille bouge.
  if(window.scrollX||window.scrollY)window.scrollTo(0,0);
  const overflow=Math.ceil(session.card.getBoundingClientRect().bottom+PRODUCT_EDITOR_KEYBOARD_MARGIN-productEditorVisibleBottom(session,settled));
  if(overflow<=0)return;
  const scroller=productScrollParent(session.card);
  // Dernières rangées : la grille n'a pas assez de place pour défiler, on lui ajoute le manque en bas.
  const room=scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop;
  if(room<overflow&&scroller!==document.scrollingElement){
    const padding=parseFloat(getComputedStyle(scroller).paddingBottom)||0;
    scroller.style.setProperty('padding-bottom',Math.ceil(padding+overflow-room)+'px','important');
    session.paddedScroller=scroller;
  }
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  scroller.scrollBy({top:overflow,behavior:reduce?'auto':'smooth'});
}
function productScrollParent(node){
  for(let el=node.parentElement;el&&el!==document.body;el=el.parentElement){
    const overflowY=getComputedStyle(el).overflowY;
    if((overflowY==='auto'||overflowY==='scroll')&&el.scrollHeight>el.clientHeight)return el;
  }
  return document.scrollingElement||document.documentElement;
}
function closeProductQuantityEditor({commit=true}={}){
  const session=productQuantityEditor;
  if(!session)return;
  productQuantityEditor=null;
  clearTimeout(session.scrollTimer);
  clearTimeout(session.settleTimer);
  cancelAnimationFrame(session.holdFrame);
  document.removeEventListener('pointerdown',session.outside,true);
  window.visualViewport?.removeEventListener('resize',session.viewport);
  window.visualViewport?.removeEventListener('scroll',session.viewport);
  session.paddedScroller?.style.removeProperty('padding-bottom');
  session.card.classList.remove('is-editing-quantity');
  // Retour en douceur à la carte : le sélecteur s'efface (immédiat si le téléphone réduit les animations).
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reduce)session.editor.remove();
  else{
    session.editor.classList.add('is-closing');
    session.card.classList.add('is-returning');
    setTimeout(()=>session.editor.remove(),PRODUCT_EDITOR_CLOSE_MS);
    setTimeout(()=>{if(!session.card.querySelector('.product-quantity-editor'))session.card.classList.remove('is-returning')},PRODUCT_CARD_RETURN_MS);
  }
  if(!commit||(session.value===session.initial&&!session.replaceUnits))return;
  void save(session.name,session.value);
}
return {manualEntryUnit,manualUnitConfig,manualOpensOnTap,bindProductQuantityBadge};
}
window.COURSES_QUANTITY_EDITOR=Object.freeze({MANUAL_UNITS,MANUAL_GRAMS_MAX,unitLabel:manualUnitLabel,create});
})();
