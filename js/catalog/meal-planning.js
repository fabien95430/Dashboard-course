(()=>{
'use strict';
/* js/catalog/meal-planning.js — propriétaire du Planning des plats.
   - Bouton « ••• » du Catalogue : un appui l'étire en tuile autour de Planning et d'Historique
     (le bouton Historique reste celui de js/catalog/purchase-intelligence.js).
   - Choix du jour dans la carte « Sélection validée » de la fiche plat : js/catalog/dishes-ui.js
     appelle pickDay() ; l'ajout à Ma liste n'attend jamais ce choix.
   - Fenêtre Planning : bande de 7 jours, un plat par ligne (badge Midi doré ou Soir vert),
     appui long puis glisser pour changer de jour, glisser à gauche pour retirer (geste commun
     avec Ma liste : COURSES_SWIPE_DELETE, js/ui/app-ui.js).
   Partage : compte administrateur par un article « Planning des plats » de `todo.courses_demandes`
   (repas fusionnés un par un avec la dernière version partagée) ; familles par les préférences Supabase
   (js/family/family-service.js). Le mode test reste sur l'appareil. */

const STORAGE_KEY='courses-meal-planning-v1';
const CHANGED_EVENT='courses:meal-planning-changed';
const SHARED_PREFIX='courses-meal-planning-v1:';
const SHARED_LABEL='Planning des plats';
const DAY=86400000,KEEP_PAST_DAYS=14,MAX_ITEMS=120;
const HOLD=420,SLOP=8,SWIPE_OPEN=30;
const DAYS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const LETTERS=['D','L','M','M','J','V','S'];
const MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const CAL_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.8" y="5.2" width="16.4" height="15" rx="3"/><path d="M3.8 9.8h16.4M8.2 3.3v3.6M15.8 3.3v3.6"/><path d="M7.8 13.4h1.6M11.2 13.4h1.6M14.6 13.4h1.6M7.8 16.6h1.6M11.2 16.6h1.6"/></svg>';
const DAY_RE=/^\d{4}-\d{2}-\d{2}$/,ID_RE=/^[a-z0-9-]{4,40}$/i;

const esc=window.COURSES_TEXT.escape;
const startOfDay=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const today=()=>startOfDay(Date.now());
// Jours ajoutés au calendrier, pas par tranches de 24 h : un jour de changement d'heure en compte 23 ou 25.
const addDays=(t,count)=>{const d=new Date(t);d.setDate(d.getDate()+count);return d.getTime()};
const weekStart=t=>{const d=new Date(startOfDay(t));return addDays(d,-((d.getDay()+6)%7))};
const iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fromIso=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d).getTime()};
const dayLabel=key=>{const d=new Date(fromIso(key));return DAYS[d.getDay()]+' '+(d.getDate()===1?'1er':d.getDate())};
const mealLabel=meal=>meal==='midi'?', le midi':', le soir';
const capitalize=text=>text.charAt(0).toUpperCase()+text.slice(1);
const newId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const reducedMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;

/* ---------- Données ---------- */
function cleanItem(raw){
  if(!raw||typeof raw!=='object')return null;
  const id=String(raw.id||''),dish=String(raw.dish||'').trim().slice(0,100),day=String(raw.day||'');
  if(!ID_RE.test(id)||!dish||!DAY_RE.test(day)||!Number.isFinite(fromIso(day)))return null;
  return {id,dish,day,meal:raw.meal==='midi'?'midi':'soir'};
}
function cleanState(raw){
  const at=Math.floor(Number(raw?.at))||0,cutoff=iso(addDays(today(),-KEEP_PAST_DAYS));
  const seen=new Set();
  const items=(Array.isArray(raw?.items)?raw.items:[]).map(cleanItem)
    .filter(item=>item&&item.day>=cutoff&&!seen.has(item.id)&&seen.add(item.id)).slice(-MAX_ITEMS);
  return {v:1,at:Math.max(0,Math.min(at,Date.now()+DAY)),items};
}
function readState(){
  try{return cleanState(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'))}catch(_){return cleanState(null)}
}
function items(){return readState().items}
// Toute modification locale est horodatée : elle part ensuite vers Home Assistant ou le service famille.
function writeItems(list,{at=Date.now(),share=true}={}){
  const next=cleanState({at,items:list});
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next))}catch(_){}
  document.dispatchEvent(new CustomEvent(CHANGED_EVENT,{detail:{shared:!share}}));
  if(share)scheduleShared();
}
/* Fusion repas par repas : ce que cet appareil a changé depuis `base` (dernière version partagée) s'ajoute à la
   version des autres. Sans base commune, la plus récente l'emporte. */
function sameItems(a,b){
  const text=list=>JSON.stringify([...list].sort((x,y)=>x.id<y.id?-1:1));
  return text(a)===text(b);
}
function mergeStates(base,local,remote){
  if(!base||!local.at)return local.at>remote.at?local:remote;
  const by=list=>new Map(list.map(item=>[item.id,item]));
  const was=by(base.items),mine=by(local.items),out=by(remote.items);
  for(const id of new Set([...was.keys(),...mine.keys()])){
    if(JSON.stringify(was.get(id))===JSON.stringify(mine.get(id)))continue;
    if(mine.has(id))out.set(id,mine.get(id));else out.delete(id);
  }
  return {v:1,at:Math.max(local.at,remote.at),items:[...out.values()]};
}
// Même fusion pour les familles (js/family/family-service.js), à partir des textes enregistrés.
function mergeText(base,local,remote){
  const read=raw=>{try{return typeof raw==='string'?cleanState(JSON.parse(raw)):null}catch(_){return null}};
  const [was,mine,theirs]=[base,local,remote].map(read);
  if(!mine||!theirs)return null;
  const merged=mergeStates(was||cleanState(null),mine,theirs);
  return JSON.stringify(sameItems(merged.items,mine.items)&&merged.at===mine.at?mine:cleanState(merged));
}
function addItem(dish,day,meal){writeItems([...items(),{id:newId(),dish,day,meal}])}
// Plat retiré de Ma liste (js/catalog/dish-added-marker.js) : il quitte le Planning, aujourd'hui compris.
// Les jours passés restent ; un plat dont les courses sont achetées n'est pas concerné.
function removeDish(dish){
  const t0=iso(today()),list=items(),kept=list.filter(item=>item.dish!==dish||item.day<t0);
  if(kept.length!==list.length)writeItems(kept);
  return list.length-kept.length;
}

/* ---------- Partage administrateur (Home Assistant) ---------- */
// Connexion, abonnement et file d'attente : js/core/shared-todo.js.
const SHARED_TODO=window.COURSES_SHARED_TODO;
function decodeRow(row){
  const payload=SHARED_TODO.payload(row,SHARED_PREFIX);
  if(!payload)return null;
  const state=cleanState(payload);
  return state.at?{...state,item:String(row.uid||row.summary||'')}:null;
}
// Dernière version partagée connue de cet appareil : elle dit ce qui a changé ici depuis.
const BASE_KEY='courses-meal-planning-base-v1';
function readBase(){try{const raw=JSON.parse(localStorage.getItem(BASE_KEY)||'null');return raw?cleanState(raw):null}catch(_){return null}}
function saveBase(state){try{localStorage.setItem(BASE_KEY,JSON.stringify(state))}catch(_){}}
async function syncShared(){
  const [latest,...duplicates]=(await SHARED_TODO.read()).map(decodeRow).filter(Boolean).sort((a,b)=>b.at-a.at);
  const local=readState();
  let next=local;
  if(latest){
    const merged=mergeStates(readBase(),local,latest);
    const received=sameItems(merged.items,latest.items);
    // Une fusion doit paraître plus récente que la version partagée, pour les appareils pas encore à jour.
    next=cleanState({at:received?Math.max(merged.at,latest.at):Math.max(local.at,latest.at+1),items:merged.items});
    if(next.at!==local.at||!sameItems(next.items,local.items))writeItems(next.items,{at:next.at,share:false});
    if(received)saveBase(next);
  }
  for(const row of duplicates){
    if(!SHARED_TODO.connected())return;
    if(row.item)await SHARED_TODO.write('remove_item',{item:row.item});
  }
  if(!SHARED_TODO.connected()||!next.at||(latest&&sameItems(next.items,latest.items)))return;
  const description=SHARED_PREFIX+JSON.stringify({v:1,at:next.at,items:next.items});
  if(!latest)await SHARED_TODO.write('add_item',{item:SHARED_LABEL,description});
  else{
    if(!latest.item)throw new Error('Identifiant du planning indisponible');
    await SHARED_TODO.write('update_item',{item:latest.item,description});
  }
  saveBase(next);
}
const sharedPlanning=SHARED_TODO.createChannel({label:'planning',sync:syncShared});
const connectShared=()=>sharedPlanning.connectQuietly();
let shareTimer=0;
function scheduleShared(){
  clearTimeout(shareTimer);
  shareTimer=setTimeout(()=>{void sharedPlanning.request()?.catch(()=>{})},400);
}

/* ---------- Interface commune ---------- */
// Demandée dès le démarrage ; Planning et choix du jour ne s'affichent qu'une fois la feuille prête
// (avant : tous les jours de la bande apparaissaient en vrac un instant à la première ouverture).
let stylesReady=false,stylesPending=null;
function ensureStyles(){
  if(stylesPending)return stylesPending;
  const link=document.createElement('link');
  link.rel='stylesheet';link.href='./css/meal-planning.css?v=1088';link.dataset.mealPlanning='style';
  // En cas d'échec, on ouvre quand même : le Planning reste utilisable.
  stylesPending=new Promise(resolve=>{link.onload=link.onerror=()=>{stylesReady=true;resolve()}});
  document.head.appendChild(link);
  return stylesPending;
}
function toast(message){
  const el=document.getElementById('toast');
  if(!el)return;
  window.CoursesHaptics?.forMessage?.(message);
  clearTimeout(el._t);
  el.textContent=message;el.classList.add('is-visible');
  el._t=setTimeout(()=>el.classList.remove('is-visible'),2200);
}
function dishImage(name){
  const files=window.COURSES_DISH_FILES;
  return files?.card?files.card(name):'';
}
// Bande de 7 jours façon calendrier : lettre du jour, date dans un rond.
// Repère au-dessus des jours (Fabien) : « Décembre – Semaine 52 », mois et numéro ISO pris au jeudi de la semaine.
const HEAD_MONTHS=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
function weekLabel(start){
  const thu=new Date(addDays(start,3)+12*3600e3),jan4=new Date(thu.getFullYear(),0,4);
  const n=1+Math.round((weekStart(thu.getTime())-weekStart(jan4.getTime()))/(7*DAY));
  return HEAD_MONTHS[thu.getMonth()]+' – Semaine '+n;
}
function strip(start,{attr,count}){
  const t0=today();let html='';
  for(let i=0;i<count;i++){
    const t=addDays(start,i),key=iso(t),d=new Date(t);
    html+='<button type="button" class="meal-plan-day'+(t===t0?' is-today':'')+(t<t0?' is-past':'')+'" '+attr+'="'+key+'"'+(t<t0?' disabled':'')+
      ' aria-label="'+esc(capitalize(dayLabel(key)))+'"><small aria-hidden="true">'+LETTERS[d.getDay()]+'</small><b aria-hidden="true">'+d.getDate()+'</b></button>';
  }
  return '<div class="meal-plan-strip">'+html+'</div>';
}

/* ---------- 1. Bouton du Catalogue : « ••• » qui s'ouvre en tuile ---------- */
let actions=null,moreButton=null,planningButton=null;
function setExpanded(open){
  if(!actions)return;
  actions.classList.toggle('is-open',open);
  moreButton.setAttribute('aria-expanded',String(open));
}
function installButton(){
  actions=document.getElementById('catalogActions');
  moreButton=document.getElementById('catalogActionsButton');
  if(!actions||!moreButton||document.getElementById('mealPlanningButton'))return;
  planningButton=document.createElement('button');
  planningButton.id='mealPlanningButton';planningButton.type='button';
  planningButton.className='icon-btn catalog-actions-item catalog-actions-planning';
  planningButton.setAttribute('aria-label','Planning des plats');planningButton.innerHTML=CAL_ICON;
  moreButton.after(planningButton);
  moreButton.addEventListener('click',()=>setExpanded(!actions.classList.contains('is-open')));
  planningButton.addEventListener('click',()=>{setExpanded(false);openPlanning()});
  // Historique ouvert depuis la tuile : elle se referme derrière lui.
  actions.addEventListener('click',event=>{if(event.target.closest?.('#purchaseTripsButton'))setExpanded(false)});
  document.addEventListener('pointerdown',event=>{if(actions.classList.contains('is-open')&&!actions.contains(event.target))setExpanded(false)},true);
}

/* ---------- 2. Choix du jour dans « Sélection validée » ---------- */
let presetDay='',presetMeal='';
// Roulette façon réveil de l'iPhone (choix D de Fabien) : les jours à gauche, Midi / Soir à droite, la ligne du
// milieu est le choix. Tourner ou toucher une ligne ; chaque colonne s'arrête toujours sur une ligne.
// Monte le choix dans `container` ; la promesse se résout sur « Sans jour » (null), « Valider » (jour prévu)
// ou la croix ({cancelled:true} : rien n'est ajouté).
function pickDay(container,{dish}={}){
  if(!stylesReady)return ensureStyles().then(()=>pickDay(container,{dish}));
  const first=today(),meals=['midi','soir'];
  // D'aujourd'hui au dernier jour de la bande du Planning.
  const count=TOTAL_DAYS-BACK_DAYS-Math.round((first-weekStart(first))/DAY);
  const days=Array.from({length:count},(_,i)=>iso(addDays(first,i)));
  let day=presetDay&&days.includes(presetDay)?presetDay:'',meal=presetMeal||'soir';
  // Sans jour imposé par le Planning : premier jour où ce repas est encore libre.
  if(!day)day=days.find(key=>!slotTaken(key,meal))||days[0];
  const line=(attr,value,label)=>'<button type="button" '+attr+'="'+value+'">'+esc(label)+'</button>';
  container.innerHTML='<div class="meal-plan-picker"><strong class="meal-plan-picker-title">Planning des repas</strong>'+
    '<button type="button" class="meal-plan-picker-close" data-plan-action="close" aria-label="Fermer"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11"/></svg></button>'+
    '<div class="whats-new-rule" aria-hidden="true"><span></span><b></b><span></span></div>'+
    '<div class="meal-plan-wheels"><div class="meal-plan-wheel" role="group" aria-label="Jour">'+
      days.map(key=>line('data-plan-day',key,capitalize(dayLabel(key))+' '+MONTHS[new Date(fromIso(key)).getMonth()])).join('')+'</div>'+
    '<div class="meal-plan-wheel" role="group" aria-label="Repas">'+line('data-meal','midi','Midi')+line('data-meal','soir','Soir')+'</div></div>'+
    '<div class="meal-plan-actions"><button type="button" data-plan-action="none">Sans jour</button><button type="button" data-plan-action="ok">Valider</button></div></div>';
  const ok=container.querySelector('[data-plan-action="ok"]');
  const [dayWheel,mealWheel]=container.querySelectorAll('.meal-plan-wheel');
  const rowHeight=wheel=>wheel.firstElementChild.offsetHeight||1;
  const turnTo=(wheel,index,smooth)=>wheel.scrollTo({top:index*rowHeight(wheel),behavior:smooth&&!reducedMotion()?'smooth':'auto'});
  // Un seul plat le midi et un seul le soir par jour (Fabien) : un jour dont ce repas est déjà prévu est grisé
  // et ne se valide pas.
  const paint=()=>{
    dayWheel.querySelectorAll('button').forEach(button=>{
      const active=button.dataset.planDay===day;
      button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
      button.classList.toggle('is-taken',slotTaken(button.dataset.planDay,meal));
    });
    mealWheel.querySelectorAll('button').forEach(button=>{
      const active=button.dataset.meal===meal;
      button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
    });
    ok.disabled=slotTaken(day,meal);
    ok.textContent=ok.disabled?'Déjà prévu':'Valider';
  };
  const follow=(wheel,values,choose)=>wheel.addEventListener('scroll',()=>{
    choose(values[Math.max(0,Math.min(values.length-1,Math.round(wheel.scrollTop/rowHeight(wheel))))]);
  },{passive:true});
  paint();
  turnTo(dayWheel,days.indexOf(day));turnTo(mealWheel,meals.indexOf(meal));
  follow(dayWheel,days,value=>{if(value!==day){day=value;paint()}});
  follow(mealWheel,meals,value=>{if(value!==meal){meal=value;paint()}});
  return new Promise(resolve=>{
    container.addEventListener('click',event=>{
      const row=event.target.closest?.('.meal-plan-wheel button');
      if(row){window.CoursesHaptics?.vibrate?.(6);turnTo(row.parentElement,[...row.parentElement.children].indexOf(row),true);return}
      const action=event.target.closest?.('[data-plan-action]');
      if(!action||action.disabled)return;
      // Croix : le jour imposé par le Planning est gardé pour un nouvel essai depuis la même fiche.
      if(action.dataset.planAction==='close'){resolve({cancelled:true});return}
      presetDay='';presetMeal='';
      if(action.dataset.planAction==='ok'&&dish&&!slotTaken(day,meal)){
        addItem(dish,day,meal);
        // Texte repris sous « Sélection validée » (js/catalog/dishes-ui.js).
        resolve({day,meal,label:'Prévu '+dayLabel(day)+mealLabel(meal)});
      }else resolve(null);
    });
  });
}

/* ---------- 3. Fenêtre Planning ---------- */
// dayIndex : premier jour visible de la bande, compté depuis `firstDay` (lundi d'il y a deux semaines).
const BACK_DAYS=14,TOTAL_DAYS=BACK_DAYS+7*12;
// todayIndex : place du jour même ; le Planning s'ouvre dessus (Fabien), les jours passés restent à gauche.
let firstDay=0,todayIndex=BACK_DAYS,dayIndex=BACK_DAYS,scroller=null,settleTimer=0;
// chosenDay : jour cerclé dans la bande. dayHeld : jour touché, gardé jusqu'au prochain geste (les derniers jours ne montent pas jusqu'en haut).
let chosenDay='',dayHeld=false;
let dialog=null,body=null,week=null,drag=null,swipe=null,leaving=false,noClickUntil=0,renderFrame=0;
function ensureDialog(){
  if(dialog)return;
  dialog=document.createElement('dialog');
  dialog.id='mealPlanningDialog';dialog.className='dialog settings-sheet meal-planning-dialog';dialog.tabIndex=-1;
  // En-tête fixe (Fabien) : titre, mois et semaine en sous-titre, « Aujourd'hui » et bande des jours restent en haut.
  dialog.innerHTML='<div class="meal-plan-week"><h3><span class="settings-sheet-icon" aria-hidden="true">'+CAL_ICON+'</span><span class="settings-sheet-title">Planning</span></h3>'+
    '<p class="meal-plan-when"></p><button type="button" class="meal-plan-back" data-plan-today hidden>Aujourd’hui</button><div class="meal-plan-scroll"></div></div><div class="meal-plan-body"></div>';
  document.body.appendChild(dialog);
  body=dialog.querySelector('.meal-plan-body');week=dialog.querySelector('.meal-plan-week');
  dialog.addEventListener('click',onDialogClick);
  dialog.addEventListener('scroll',()=>{week.classList.toggle('is-stuck',dialog.scrollTop>1);followDay()},{passive:true});
  dialog.addEventListener('pointerdown',()=>{dayHeld=false});
  dialog.addEventListener('wheel',()=>{dayHeld=false},{passive:true});
  dialog.addEventListener('pointerdown',press);
  dialog.addEventListener('pointermove',pointerMove);
  dialog.addEventListener('pointerup',pointerEnd);
  dialog.addEventListener('pointercancel',pointerEnd);
  // Au doigt, comme l'Historique : le déplacement suit touchmove (iOS annule les pointeurs quand la fenêtre défile).
  dialog.addEventListener('touchmove',touchMove,{passive:false});
  dialog.addEventListener('touchend',touchEnd);
  dialog.addEventListener('touchcancel',touchEnd);
  dialog.addEventListener('contextmenu',event=>{if(event.target.closest?.('.meal-plan-row'))event.preventDefault()});
  dialog.addEventListener('close',()=>{cancelDrag();endSwipe(false)});
}
function onDialogClick(event){
  if(Date.now()<noClickUntil)return;
  if(event.target===dialog){dialog.close();return}
  if(event.target.closest?.('[data-plan-today]')){setDayIndex(todayIndex);dialog.scrollTo({top:0,behavior:reducedMotion()?'auto':'smooth'});return}
  const go=event.target.closest?.('[data-plan-goto]');
  if(go){
    // Jour à moitié visible au bord droit : la bande avance jusqu'à lui, puis la liste descend à ce jour.
    const index=Math.round((new Date(go.dataset.planGoto+'T12:00').getTime()-firstDay)/DAY);
    if(index>dayIndex+6){setDayIndex(index-6,true);render()}
    goToDay(go.dataset.planGoto);return;
  }
  const remove=event.target.closest?.('[data-plan-remove]');
  if(remove){removeRow(remove.closest('.meal-plan-row'));return}
  const more=event.target.closest?.('[data-plan-more]');
  if(more){
    const row=more.closest('.meal-plan-row'),open=!row.classList.contains('is-options');
    dialog.querySelectorAll('.meal-plan-row:is(.is-options,.is-swiped)').forEach(other=>other.classList.remove('is-options','is-swiped'));
    row.classList.toggle('is-options',open);
    return;
  }
  const meal=event.target.closest?.('[data-plan-meal]');
  if(meal){changeMeal(meal.closest('.meal-plan-row'),meal.dataset.planMeal);return}
  const add=event.target.closest?.('[data-plan-add]');
  if(add&&!add.disabled){presetDay=add.dataset.planAdd;presetMeal=add.dataset.slot||'';dialog.close();chooseDish(presetDay);return}
  const row=event.target.closest?.('.meal-plan-row');
  if(!row)return;
  if(row.classList.contains('is-swiped')||row.classList.contains('is-options')){row.classList.remove('is-swiped','is-options');return}
  // La fiche s'ouvre par-dessus avant que le Planning se ferme : plus d'instant sans fenêtre (flash).
  // (la fiche attend sa photo : le Planning ne se ferme qu'une fois la fiche affichée)
  const close=()=>{clearTimeout(timer);document.removeEventListener('courses:dish-sheet-opened',close);if(dialog.open)dialog.close()};
  const timer=setTimeout(close,500);
  document.addEventListener('courses:dish-sheet-opened',close);
  // Fiche ouverte depuis le Planning : à sa fermeture, on revient au Planning (seulement dans ce cas).
  const sheet=document.getElementById('dishDialog'),scroll=dialog.scrollTop,shown=dayIndex;
  sheet?.addEventListener('close',()=>{if(dialog.open)return;openPlanning();if(shown!==dayIndex){setDayIndex(shown,true);render()}dialog.scrollTop=scroll},{once:true});
  window.COURSES_DISH_SHEET?.open?.(row.dataset.dish);
}
function chooseDish(day){
  window.COURSES_DISH_SHEET?.showDishes?.();
  toast('Choisissez un plat pour '+dayLabel(day));
}
// Nom du plat sur une ligne et en entier, et même taille pour tous les plats (Fabien) : on cherche la taille
// qui fait tenir le nom le plus long (par demi-pixel, 13 px au plus petit) et on l'applique à toutes les tuiles.
function fitNames(){
  const names=[...body.querySelectorAll('.meal-plan-name')];
  names.forEach(name=>{name.style.fontSize=''});
  let size=15.5;
  const overflows=()=>names.some(name=>name.scrollWidth>name.clientWidth+1);
  while(size>13&&overflows()){size-=.5;names.forEach(name=>{name.style.fontSize=size+'px'})}
}
function slotTaken(day,meal,except=''){return items().some(item=>item.day===day&&item.meal===meal&&item.id!==except)}
function other(meal){return meal==='midi'?'soir':'midi'}
// Midi ⇄ Soir depuis la flèche : la tuile change de couleur et reprend sa place dans le jour (midi avant soir).
function changeMeal(row,meal){
  if(!row||(meal!=='midi'&&meal!=='soir'))return;
  const list=items(),item=list.find(entry=>entry.id===row.dataset.plan);
  if(!item||item.meal===meal)return;
  if(slotTaken(item.day,meal,item.id)){toast(meal==='midi'?'Un plat est déjà prévu ce midi':'Un plat est déjà prévu ce soir');return}
  const before=positions(),scroll=dialog.scrollTop;
  item.meal=meal;
  writeItems(list);
  render();
  dialog.scrollTop=scroll;
  slideFrom(before,'');
  window.CoursesHaptics?.vibrate?.(8);
  toast(meal==='midi'?'Prévu le midi':'Prévu le soir');
}
// Corbeille touchée : même sortie sur fond rouge que le glissement.
function removeRow(row){
  if(!row||leaving)return;
  void leaveRow({row,tile:window.COURSES_SWIPE_DELETE.begin(row)});
}
function render(){
  if(!dialog?.open)return;
  if(drag?.active){drag.deferred=true;return}
  // Tuile sous le doigt ou en train de sortir : l'affichage se met à jour juste après.
  if(swipe?.active){swipe.deferred=true;return}
  if(leaving)return;
  const start=addDays(firstDay,dayIndex),t0=today(),list=items();
  drawHead();
  let html='';
  for(let i=0;i<7;i++){
    const t=addDays(start,i),key=iso(t),past=t<t0,isToday=t===t0;
    const rows=list.filter(item=>item.day===key).sort((a,b)=>(a.meal==='midi'?0:1)-(b.meal==='midi'?0:1));
    html+='<section class="meal-plan-block'+(isToday?' is-today':'')+(past?' is-past':'')+(rows.length?' has-dish':'')+'" data-day="'+key+'"><h4>'+esc(dayLabel(key))+'</h4>';
    // Deux places fixes par jour (Fabien) : Midi en haut, Soir en bas. Une place libre invite à ajouter un plat.
    // Jour passé sans plat : une seule ligne « Aucun plat ».
    if(past&&!rows.length)html+='<button type="button" class="meal-plan-empty" data-plan-add="'+key+'" data-slot="" disabled><span>Aucun plat</span></button>';
    ['midi','soir'].forEach(slot=>{
      const inSlot=rows.filter(item=>item.meal===slot);
      if(!inSlot.length&&!past)html+='<button type="button" class="meal-plan-empty is-'+slot+'" data-plan-add="'+key+'" data-slot="'+slot+'"><span>'+(slot==='midi'?'Ajouter un midi':'Ajouter un soir')+'</span><b aria-hidden="true">+</b></button>';
      inSlot.forEach(item=>{
        const image=dishImage(item.dish);
        html+='<div class="meal-plan-row is-'+item.meal+'" data-plan="'+esc(item.id)+'" data-day="'+key+'" data-dish="'+esc(item.dish)+'" role="button" tabindex="0">'+
          '<div class="meal-plan-face"><span class="meal-plan-thumb" aria-hidden="true">'+(image?'<img src="'+esc(image)+'" alt="" decoding="sync">':'')+'</span>'+
          '<span class="meal-plan-name">'+esc(item.dish)+'</span>'+
          // Toucher le badge : passe du midi au soir (ou l'inverse) si l'autre repas du jour est libre.
          '<button type="button" class="meal-plan-badge is-'+item.meal+'" data-plan-meal="'+other(item.meal)+'" aria-label="Passer au '+other(item.meal)+'">'+(item.meal==='midi'?'Midi':'Soir')+'</button>'+
          '<button type="button" class="meal-plan-more" data-plan-more aria-label="Options du plat"><svg class="meal-plan-caret" aria-hidden="true"><use href="#i-chevron"></use></svg></button>'+
          // Flèche touchée : seulement la corbeille, à sa place.
          '<button type="button" class="meal-plan-remove" data-plan-remove aria-label="Retirer du planning"><svg aria-hidden="true"><use href="#i-trash"></use></svg></button></div></div>';
      });
    });
    html+='</section>';
  }
  // Les vignettes déjà affichées sont reprises telles quelles : aucun clignotement après un déplacement.
  const kept=new Map();
  body.querySelectorAll('.meal-plan-row:not(.meal-plan-ghost) img').forEach(img=>{const src=img.getAttribute('src'),list=kept.get(src)||[];list.push(img);kept.set(src,list)});
  body.innerHTML=html;
  body.querySelectorAll('img').forEach(img=>{const old=kept.get(img.getAttribute('src'))?.shift();if(old)img.replaceWith(old)});
  fitNames();
  followDay();
}
function scheduleRender(){
  if(renderFrame||!dialog?.open)return;
  renderFrame=requestAnimationFrame(()=>{renderFrame=0;render()});
}
/* Bande du Planning (Fabien) : elle défile jour par jour sous le doigt, comme une liste iPhone, et reste fixée
   en haut quand on descend dans les plats. La liste montre les 7 jours à partir du premier jour visible. */
function buildWeek(){
  firstDay=addDays(weekStart(Date.now()),-BACK_DAYS);
  todayIndex=Math.round((today()-firstDay)/DAY);
  week.querySelector('.meal-plan-scroll').outerHTML='<div class="meal-plan-scroll">'+strip(firstDay,{attr:'data-plan-goto',count:TOTAL_DAYS})+'</div>';
  chosenDay='';dayHeld=false;
  scroller=week.querySelector('.meal-plan-scroll');
  week.style.setProperty('--plan-pad',getComputedStyle(dialog).paddingTop);
  // La feuille de style du Planning peut arriver après l'ouverture (ou l'écran tourner) : la largeur des jours change,
  // la bande se recale alors sur le même premier jour.
  if(window.ResizeObserver)new ResizeObserver(()=>{scroller.scrollLeft=dayIndex*dayStep()}).observe(scroller.firstElementChild);
  scroller.addEventListener('scroll',()=>{
    const index=Math.max(0,Math.min(TOTAL_DAYS-7,Math.round(scroller.scrollLeft/dayStep())));
    if(index===dayIndex)return;
    dayIndex=index;
    drawHead();
    // La liste suit quand la bande s'arrête (pas à chaque image du défilement).
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{render();dialog.scrollTop=0},120);
  },{passive:true});
}
// Mois et semaine du premier jour visible ; retour au jour même dès qu'on a fait défiler la bande (Fabien).
function drawHead(){
  week.querySelector('.meal-plan-when').textContent=weekLabel(weekStart(addDays(firstDay,dayIndex)));
  week.querySelector('[data-plan-today]').hidden=dayIndex===todayIndex;
}
function dayStep(){const days=scroller.querySelectorAll('.meal-plan-day');return days.length>1?days[1].offsetLeft-days[0].offsetLeft:1}
function setDayIndex(index,instant){
  dayIndex=Math.max(0,Math.min(TOTAL_DAYS-7,index));
  if(instant||reducedMotion())scroller.scrollLeft=dayIndex*dayStep();
  else scroller.scrollTo({left:dayIndex*dayStep(),behavior:'smooth'});
}
// Jour choisi cerclé dans la bande (choix B de Fabien) ; aujourd'hui garde son rond plein.
function chooseDay(key){
  if(key===chosenDay)return;
  chosenDay=key;
  week.querySelectorAll('[data-plan-goto]').forEach(button=>{
    const active=button.dataset.planGoto===key;
    button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
  });
}
// Au défilement, le cercle suit le jour affiché en haut de la liste. Les derniers jours ne peuvent pas monter jusque-là :
// en fin de liste, la ligne de repère descend jusqu'au dernier jour, qui reste cerclé tout en bas (rebond iOS compris).
function followDay(){
  if(dayHeld)return;
  const blocks=[...body.querySelectorAll('.meal-plan-block')],last=blocks[blocks.length-1];
  if(!last)return;
  const left=Math.max(0,dialog.scrollHeight-dialog.clientHeight-dialog.scrollTop);
  let line=week.getBoundingClientRect().bottom+24;
  // missing : distance qui manque au dernier jour pour atteindre le repère une fois la liste en butée.
  const missing=last.getBoundingClientRect().top-left-line;
  if(missing>left)line+=missing-left;
  const block=blocks.filter(item=>item.getBoundingClientRect().top<=line).pop()||blocks[0];
  chooseDay(block.dataset.day);
}
function goToDay(key){
  const block=dialog.querySelector('.meal-plan-block[data-day="'+key+'"]');if(!block)return;
  dayHeld=true;chooseDay(key);
  // Bas de la bande une fois fixée, même si l'en-tête est encore visible au moment du toucher.
  const stuckBottom=dialog.getBoundingClientRect().top+dialog.clientTop+parseFloat(getComputedStyle(dialog).paddingTop)+week.offsetHeight;
  const target=dialog.scrollTop+block.getBoundingClientRect().top-stuckBottom-6;
  dialog.scrollTo({top:Math.max(0,target),behavior:reducedMotion()?'auto':'smooth'});
}
function openPlanning(){
  if(!stylesReady){void ensureStyles().then(openPlanning);return}
  ensureDialog();
  if(!dialog.open)dialog.showModal();
  buildWeek();
  setDayIndex(todayIndex,true);
  render();
  dialog.focus({preventScroll:true});
  dialog.scrollTop=0;
}

/* Appui long puis glisser : la tuile se soulève, le jour survolé s'éclaire en fondu (« Lâcher ici »),
   puis elle se pose exactement à sa nouvelle place. Glisser un peu vers la gauche : la corbeille reste affichée ; au tiers ou d'un geste vif, lâcher retire le repas. */
function press(event){
  if(drag||event.button>0||event.isPrimary===false)return;
  const row=event.target.closest?.('.meal-plan-row');
  if(!row||leaving||event.target.closest('[data-plan-remove]'))return;
  endSwipe(false);
  dialog.querySelectorAll('.meal-plan-row.is-swiped').forEach(other=>{if(other!==row)other.classList.remove('is-swiped')});
  const point={x:event.clientX,y:event.clientY};
  swipe={row,start:point,pointerId:event.pointerId,active:false};
  // Sur le badge ou la flèche : on peut glisser pour retirer, mais pas soulever la tuile.
  if(event.target.closest('[data-plan-more],[data-plan-meal]'))return;
  drag={row,start:point,y:point.y,touch:event.pointerType==='touch',pointerId:event.pointerId,active:false,target:null,timer:setTimeout(lift,HOLD)};
}
function lift(){
  const current=drag;if(!current||current.active||swipe?.active)return;
  current.timer=0;
  if(!dialog.open||!body.contains(current.row)){drag=null;return}
  const rect=current.row.getBoundingClientRect(),box=body.getBoundingClientRect();
  const ghost=current.row.cloneNode(true);
  ghost.classList.add('meal-plan-ghost');ghost.classList.remove('is-swiped','is-options');ghost.removeAttribute('data-plan');ghost.setAttribute('aria-hidden','true');
  ghost.style.cssText='left:'+(rect.left-box.left)+'px;top:'+(rect.top-box.top)+'px;width:'+rect.width+'px';
  body.appendChild(ghost);
  current.row.classList.add('is-drag-source');
  Object.assign(current,{active:true,ghost,scroll:dialog.scrollTop});
  swipe=null;
  try{current.row.setPointerCapture?.(current.pointerId)}catch(_){}
  requestAnimationFrame(()=>{if(drag===current)ghost.classList.add('is-lifted')});
  window.CoursesHaptics?.vibrate?.(10);
}
// Doigt près du haut ou du bas de la fenêtre : le Planning défile doucement pour atteindre les autres jours.
function edgeScroll(){
  const current=drag;if(!current?.active){return}
  // Zones étroites et vitesse douce : avant, le haut de la fenêtre faisait remonter le Planning d'un coup.
  const view=dialog.getBoundingClientRect(),edge=56,top=Math.max(view.top,week.getBoundingClientRect().bottom);
  const speed=current.y>view.bottom-edge?(current.y-(view.bottom-edge))/edge*5:current.y<top+edge?-((top+edge)-current.y)/edge*5:0;
  if(!speed){current.edgeFrame=0;return}
  // Une seule boucle à la fois : la prochaine image est réservée AVANT moveDrag, qui sinon en relançait une
  // deuxième à chaque image (les boucles se multipliaient et le Planning partait d'un coup tout en haut).
  current.edgeFrame=requestAnimationFrame(edgeScroll);
  const before=dialog.scrollTop;dialog.scrollTop+=Math.max(-5,Math.min(5,speed));
  if(dialog.scrollTop!==before)moveDrag(current.y);
}
// Place (Midi ou Soir d'un jour à venir) sous le doigt. Chaque jour commence à son titre ; l'espace entre
// deux places appartient à celle du dessus. Doigt au-dessus des jours : première place à venir, si visible.
function slotAt(y){
  const view=dialog.getBoundingClientRect();let found=null,lastBlock=null;
  dialog.querySelectorAll('.meal-plan-block:not(.is-past)').forEach(block=>{
    block.querySelectorAll(':scope>.meal-plan-row,:scope>.meal-plan-empty[data-slot]').forEach((el,index)=>{
      const start=index?el.getBoundingClientRect().top-4:block.querySelector('h4').getBoundingClientRect().top;
      if(start<=y){found=el;lastBlock=block}
    });
  });
  if(found)return y<=lastBlock.getBoundingClientRect().bottom+24?found:null;
  const first=dialog.querySelector('.meal-plan-block:not(.is-past) :is(.meal-plan-row,.meal-plan-empty[data-slot])');
  return first&&first.getBoundingClientRect().top>=view.top?first:null;
}
// La copie soulevée prend la couleur et le badge du repas de la place survolée.
function paintGhost(meal){
  const ghost=drag.ghost;if(!ghost)return;
  ghost.classList.toggle('is-midi',meal==='midi');ghost.classList.toggle('is-soir',meal!=='midi');
  const badge=ghost.querySelector('.meal-plan-badge');
  if(badge){badge.classList.toggle('is-midi',meal==='midi');badge.classList.toggle('is-soir',meal!=='midi');badge.textContent=meal==='midi'?'Midi':'Soir'}
}
function moveDrag(y){
  drag.y=y;
  if(!drag.edgeFrame)drag.edgeFrame=requestAnimationFrame(edgeScroll);
  // Midi ⇄ Soir en déplaçant (Fabien) : toute place libre est une cible, y compris l'autre repas du même jour.
  const el=slotAt(y),free=el&&el.classList.contains('meal-plan-empty');
  const target=free?el.closest('.meal-plan-block'):null,meal=free?el.dataset.slot:null;
  if(target!==drag.target||meal!==drag.meal){
    drag.target?.classList.remove('is-drop-target');target?.classList.add('is-drop-target');
    if(target)window.CoursesHaptics?.vibrate?.(6);
    drag.target=target;drag.meal=meal;
  }
  paintGhost(meal||(drag.row.classList.contains('is-midi')?'midi':'soir'));
  // La tuile se cale à sa place future seulement si cette place est à l'écran : sinon elle reste sous
  // le doigt (avant, elle filait hors de vue et semblait disparaître).
  // Au-dessus de son propre jour, la tuile se recale à sa place d'origine : entre deux jours, elle ne
  // flotte plus librement (le passage d'un jour à l'autre ne saute plus).
  const box=body.getBoundingClientRect(),view=dialog.getBoundingClientRect();
  const own=el===drag.row?drag.row.getBoundingClientRect().top-box.top:null;
  const slot=free?el.getBoundingClientRect().top-box.top:own;
  const visible=slot!==null&&slot+box.top>=view.top&&slot+box.top+drag.ghost.offsetHeight<=view.bottom-8;
  if(visible){
    drag.ghost.classList.add('is-snapped');drag.ghost.classList.remove('is-lifted');
    drag.ghost.style.translate='0 '+(slot-parseFloat(drag.ghost.style.top))+'px';
  }else{
    if(drag.ghost.classList.contains('is-snapped')){
      // En quittant un jour, la tuile rejoint le doigt en douceur au lieu de sauter.
      const ghost=drag.ghost;ghost.classList.add('is-returning');
      clearTimeout(drag.returnTimer);drag.returnTimer=setTimeout(()=>ghost.classList.remove('is-returning'),200);
    }
    drag.ghost.classList.remove('is-snapped');drag.ghost.classList.add('is-lifted');
    // La tuile reste dans la zone des jours : jamais sur l'en-tête « Planning » ni la bande des dates.
    const blocks=dialog.querySelectorAll('.meal-plan-block'),first=dialog.querySelector('.meal-plan-block:not(.is-past)')||blocks[0];
    const minTop=first.querySelector('h4').getBoundingClientRect().bottom-box.top,maxTop=blocks[blocks.length-1].getBoundingClientRect().bottom-box.top-drag.ghost.offsetHeight;
    const top=parseFloat(drag.ghost.style.top),wanted=top+y-drag.start.y+dialog.scrollTop-drag.scroll;
    drag.ghost.style.translate='0 '+(Math.min(maxTop,Math.max(minTop,wanted))-top)+'px';
  }
}
function pointerMove(event){
  if(drag?.active){if(!drag.touch&&event.pointerId===drag.pointerId){event.preventDefault();moveDrag(event.clientY)}return}
  if(!swipe||event.pointerId!==swipe.pointerId)return;
  const dx=event.clientX-swipe.start.x,dy=event.clientY-swipe.start.y;
  if(!swipe.active&&Math.abs(dx)>SLOP&&Math.abs(dx)>Math.abs(dy)){
    cancelDrag();
    if(!body.contains(swipe.row)){swipe=null;return}
    swipe.wasOpen=swipe.row.classList.contains('is-swiped')||swipe.row.classList.contains('is-options');
    swipe.row.classList.remove('is-swiped','is-options');
    swipe.active=true;swipe.tile=window.COURSES_SWIPE_DELETE.begin(swipe.row);
  }
  if(!swipe.active){
    // Le doigt bouge : plus d'appui long. Le glissement n'est abandonné que si le geste est surtout vertical.
    if(Math.hypot(dx,dy)>SLOP)cancelDrag();
    if(Math.abs(dy)>SLOP&&Math.abs(dy)>=Math.abs(dx))swipe=null;
    return;
  }
  swipe.tile.move(dx+SLOP);
}
function pointerEnd(event){
  if(drag?.active){if(!drag.touch)finishDrag(event.type==='pointerup');return}
  if(swipe&&event.pointerId!==swipe.pointerId)return;
  cancelDrag();
  endSwipe(event.type==='pointerup');
}
// Fin du glissement : au tiers ou d'un geste vif, le repas est retiré ; un peu, la corbeille reste ; sinon la tuile revient.
function endSwipe(released){
  const current=swipe;swipe=null;
  if(!current?.active)return;
  noClickUntil=Date.now()+300;
  if(released&&current.tile.armed()){void leaveRow(current);return}
  const reveal=released&&!current.wasOpen&&current.tile.shift()<-SWIPE_OPEN;
  current.tile.cancel();
  if(reveal)current.row.classList.add('is-swiped');
  if(current.deferred)scheduleRender();
}
// Une place libre de même hauteur remplace la tuile : l'espace ne se referme que s'il ne reste rien à y afficher.
async function leaveRow({row,tile}){
  const id=row.dataset.plan,list=items(),item=list.find(entry=>entry.id===id);
  if(!item){tile.cancel();scheduleRender();return}
  const past=fromIso(item.day)<today(),shared=list.some(entry=>entry.id!==id&&entry.day===item.day&&(past||entry.meal===item.meal));
  leaving=true;
  window.CoursesHaptics?.play?.('remove');
  try{await tile.leave({collapse:shared})}finally{leaving=false}
  const scroll=dialog.scrollTop;
  writeItems(items().filter(entry=>entry.id!==id));
  render();
  dialog.scrollTop=scroll;
  if(!reducedMotion())body.querySelector('.meal-plan-empty[data-plan-add="'+item.day+'"]:is([data-slot="'+item.meal+'"],[data-slot=""])')?.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease'});
  toast('Retiré du planning');
}
function touchMove(event){
  if(!drag?.active&&!swipe?.active)return;
  if(event.cancelable)event.preventDefault();
  const touch=drag?.active&&drag.touch&&event.touches[0];
  if(touch)moveDrag(touch.clientY);
}
function touchEnd(event){
  if(!drag?.active||!drag.touch||event.touches.length)return;
  finishDrag(event.type==='touchend');
}
function cancelDrag(){
  const current=drag;drag=null;
  if(!current)return;
  if(current.timer)clearTimeout(current.timer);
  if(current.edgeFrame)cancelAnimationFrame(current.edgeFrame);
  current.ghost?.remove();current.row.classList.remove('is-drag-source');current.target?.classList.remove('is-drop-target');
  if(current.deferred)scheduleRender();
}
// Positions avant le nouveau rendu : les autres tuiles glissent ensuite vers leur nouvelle place.
function positions(){
  const map=new Map();
  body.querySelectorAll('.meal-plan-row,.meal-plan-empty,.meal-plan-block>h4').forEach(el=>map.set(positionKey(el),el.getBoundingClientRect().top));
  return map;
}
function positionKey(el){return el.dataset.plan||(el.dataset.planAdd?el.dataset.planAdd+':'+el.dataset.slot:'h'+el.parentElement.dataset.day)}
function slideFrom(before,skip){
  if(reducedMotion())return;
  body.querySelectorAll('.meal-plan-row,.meal-plan-empty,.meal-plan-block>h4').forEach(el=>{
    const key=positionKey(el);if(key===skip||!before.has(key))return;
    const delta=before.get(key)-el.getBoundingClientRect().top;
    if(Math.abs(delta)>=1)el.animate([{transform:'translateY('+delta+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.78,.18,1)'});
  });
}
function finishDrag(drop){
  const current=drag;if(!current)return;
  const target=drop?current.target:null,id=current.row.dataset.plan,ghost=current.ghost;
  current.ghost=null;current.deferred=false;
  cancelDrag();
  noClickUntil=Date.now()+600;
  if(!target){ghost.remove();return}
  const list=items(),item=list.find(entry=>entry.id===id);
  if(!item){ghost.remove();return}
  const before=positions(),scroll=dialog.scrollTop;
  item.day=target.dataset.day;
  if(current.meal)item.meal=current.meal;
  writeItems(list);
  render();
  dialog.scrollTop=scroll;
  slideFrom(before,id);
  toast('Déplacé au '+dayLabel(item.day)+mealLabel(item.meal));
  window.CoursesHaptics?.play?.('success');
  // La copie soulevée glisse jusqu'à la place finale puis laisse la vraie tuile, sans rebond.
  const row=body.querySelector('.meal-plan-row[data-plan="'+CSS.escape(id)+'"]');
  body.appendChild(ghost);
  if(!row||reducedMotion()){ghost.remove();return}
  row.style.opacity='0';
  const box=body.getBoundingClientRect(),rect=row.getBoundingClientRect();
  ghost.classList.remove('is-lifted','is-snapped');ghost.classList.add('is-landing');
  ghost.style.translate='0 '+((rect.top-box.top)-parseFloat(ghost.style.top))+'px';
  setTimeout(()=>{row.style.transition='none';row.style.opacity='';row.getBoundingClientRect();row.style.transition='';ghost.remove()},360);
}

/* ---------- Démarrage ---------- */
function init(){
  installButton();
  void ensureStyles();
  document.addEventListener(CHANGED_EVENT,scheduleRender);
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY)scheduleRender()});
  window.COURSES_MEAL_PLANNING=Object.freeze({
    storageKey:STORAGE_KEY,
    changedEvent:CHANGED_EVENT,
    items,
    pickDay,
    removeDish,
    merge:mergeText,
    open:openPlanning,
    connectShared
  });
  if(SHARED_TODO.connected())void connectShared();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
