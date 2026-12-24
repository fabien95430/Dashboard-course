(() => {
'use strict';

const STORAGE_PREFERRED_SERVINGS='courses-dish-preferred-servings-v1';
const STORAGE_SERVINGS='courses-dish-servings-v1';
const SERVING_OPTIONS=Object.freeze([2,4,5]);
const DEFAULT_SERVINGS=2;
const DOCUMENTATION_URL='./docs/guide-fonctionnement-courses.pdf?v=1062';

function clearLegacyCatalogMode(){
  try{
    localStorage.removeItem('courses-catalog-preferred-mode-v1');
    localStorage.removeItem('courses-catalog-mode-v1');
  }catch(_){}
}
function readPreferredServings(){
  try{
    const value=Number(localStorage.getItem(STORAGE_PREFERRED_SERVINGS));
    return SERVING_OPTIONS.includes(value)?value:DEFAULT_SERVINGS;
  }catch(_){
    return DEFAULT_SERVINGS;
  }
}
function persistPreferredServings(value){
  try{
    localStorage.setItem(STORAGE_PREFERRED_SERVINGS,String(value));
    localStorage.setItem(STORAGE_SERVINGS,String(value));
  }catch(_){}
}
function syncDishServings(value){
  try{localStorage.setItem(STORAGE_SERVINGS,String(value))}catch(_){}
  const quantities=window.COURSES_QUANTITIES;
  if(typeof quantities?.setServings!=='function')return false;
  return quantities.setServings(value)!==false;
}
function bindDishServingsSync(){
  const sync=()=>syncDishServings(readPreferredServings());
  document.addEventListener('courses:quantities-ready',sync);
  sync();
}
function initPreferencesExtras(){
  clearLegacyCatalogMode();
  const dialog=document.getElementById('preferencesDialog');
  const startView=document.getElementById('preferencesStartView');
  if(!dialog||!startView)return;

  /* Aide › Documentation : ouvre le guide PDF dans un nouvel onglet. */
  const documentationButton=document.getElementById('settingsDocumentationBtn');
  if(documentationButton&&documentationButton.dataset.bound!=='1'){
    documentationButton.dataset.bound='1';
    documentationButton.addEventListener('click',()=>{
      const link=document.createElement('a');
      link.href=DOCUMENTATION_URL;
      link.target='_blank';
      link.rel='noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  const startField=startView.closest('.field');
  let servingsSelect=document.getElementById('preferencesServings');
  if(!servingsSelect){
    const field=document.createElement('label');
    field.className='field';
    field.innerHTML='<span>Nombre de personnes</span><select id="preferencesServings" aria-label="Nombre de personnes"><option value="2">2 personnes</option><option value="4">4 personnes</option><option value="5">5 personnes</option></select>';
    startField?.after(field);
    servingsSelect=field.querySelector('select');
  }
  if(!servingsSelect)return;

  const initialServings=readPreferredServings();
  persistPreferredServings(initialServings);
  servingsSelect.value=String(initialServings);
  bindDishServingsSync();

  const syncSelects=()=>{servingsSelect.value=String(readPreferredServings())};
  dialog.addEventListener('close',syncSelects);
  document.getElementById('settingsListBtn')?.addEventListener('click',syncSelects);
  servingsSelect.addEventListener('change',()=>{
    const nextServings=Number(servingsSelect.value);
    if(SERVING_OPTIONS.includes(nextServings)){
      persistPreferredServings(nextServings);
      syncDishServings(nextServings);
    }
  });
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initPreferencesExtras,{once:true});
}else{
  initPreferencesExtras();
}
})();

(() => {
'use strict';
if(document.querySelector('script[data-missing-products-dishes]'))return;
const script=document.createElement('script');
script.src='./js/catalog/missing-products-dishes.js?v=1075';
script.defer=true;
script.dataset.missingProductsDishes='1';
document.head.appendChild(script);
})();

(() => {
'use strict';
if(document.querySelector('script[data-missing-products-modern]'))return;
const script=document.createElement('script');
script.src='./js/catalog/missing-products-modern.js?v=929';
script.defer=true;
script.dataset.missingProductsModern='1';
document.head.appendChild(script);
})();

(() => {
'use strict';

const PREFERENCE_DIALOG_SELECTOR='#preferencesDialog,#missingProductsDialog,.recipe-customization-dialog';
const PREFERENCE_KEYBOARD_INPUT_TYPES=new Set(['text','search','number','email','url','tel','password']);
const preferenceKeyboardLocks=new WeakSet();
const preferenceKeyboardUnlockTimers=new WeakMap();

function preferenceDialogFor(target){
  return target?.closest?.(PREFERENCE_DIALOG_SELECTOR)||null;
}
function isPreferenceKeyboardField(target){
  if(!target?.matches)return false;
  if(target.matches('textarea,[contenteditable="true"]'))return true;
  if(!target.matches('input'))return false;
  return PREFERENCE_KEYBOARD_INPUT_TYPES.has(String(target.type||'text').toLowerCase());
}
function clearPreferenceKeyboardUnlock(dialog){
  const timer=preferenceKeyboardUnlockTimers.get(dialog);
  if(timer){
    clearTimeout(timer);
    preferenceKeyboardUnlockTimers.delete(dialog);
  }
}
function lockPreferenceDialog(dialog){
  if(!dialog?.open)return;
  clearPreferenceKeyboardUnlock(dialog);
  if(preferenceKeyboardLocks.has(dialog))return;
  const rect=dialog.getBoundingClientRect();
  if(rect.width<=0||rect.height<=0)return;
  dialog.style.setProperty('--preference-dialog-lock-top',rect.top+'px');
  dialog.style.setProperty('--preference-dialog-lock-left',rect.left+'px');
  dialog.style.setProperty('--preference-dialog-lock-width',rect.width+'px');
  dialog.style.setProperty('--preference-dialog-lock-height',rect.height+'px');
  dialog.classList.add('is-preference-keyboard-locked');
  preferenceKeyboardLocks.add(dialog);
}
function unlockPreferenceDialog(dialog){
  if(!dialog)return;
  clearPreferenceKeyboardUnlock(dialog);
  dialog.classList.remove('is-preference-keyboard-locked');
  dialog.style.removeProperty('--preference-dialog-lock-top');
  dialog.style.removeProperty('--preference-dialog-lock-left');
  dialog.style.removeProperty('--preference-dialog-lock-width');
  dialog.style.removeProperty('--preference-dialog-lock-height');
  preferenceKeyboardLocks.delete(dialog);
}
function schedulePreferenceDialogUnlock(dialog){
  if(!dialog||!preferenceKeyboardLocks.has(dialog))return;
  clearPreferenceKeyboardUnlock(dialog);
  const timer=setTimeout(()=>{
    preferenceKeyboardUnlockTimers.delete(dialog);
    const active=document.activeElement;
    if(dialog.open&&dialog.contains(active)&&isPreferenceKeyboardField(active))return;
    unlockPreferenceDialog(dialog);
  },450);
  preferenceKeyboardUnlockTimers.set(dialog,timer);
}
function bindPreferenceKeyboardStability(){
  if(document.documentElement.dataset.preferenceKeyboardStability==='1')return;
  document.documentElement.dataset.preferenceKeyboardStability='1';
  document.addEventListener('pointerdown',event=>{
    if(!isPreferenceKeyboardField(event.target))return;
    lockPreferenceDialog(preferenceDialogFor(event.target));
  },true);
  document.addEventListener('focusin',event=>{
    if(!isPreferenceKeyboardField(event.target))return;
    lockPreferenceDialog(preferenceDialogFor(event.target));
  },true);
  document.addEventListener('focusout',event=>{
    if(!isPreferenceKeyboardField(event.target))return;
    schedulePreferenceDialogUnlock(preferenceDialogFor(event.target));
  },true);
  document.addEventListener('close',event=>{
    const dialog=event.target?.matches?.(PREFERENCE_DIALOG_SELECTOR)?event.target:null;
    if(dialog)unlockPreferenceDialog(dialog);
  },true);
}

function installPreferenceDialogAppearance(){
  if(document.getElementById('preferences-dialog-appearance'))return;
  const style=document.createElement('style');
  style.id='preferences-dialog-appearance';
  style.textContent=`
    .preference-dialog-scroll{
      flex:1 1 auto;
      min-height:0;
      overflow:auto;
      overscroll-behavior:contain;
      -webkit-overflow-scrolling:touch;
    }
    #missingProductsDialog .missing-products-header,
    #missingProductsDialog .missing-mode-switch,
    #missingProductsDialog .missing-products-add,
    #missingProductsDialog .missing-category-panel,
    #missingProductsDialog .missing-products-list-heading{
      flex:0 0 auto;
    }
    #missingProductsDialog .missing-products-list,
    #missingProductsDialog .missing-dishes-list{
      flex:1 1 auto!important;
      min-height:0!important;
      max-height:none!important;
      overflow:auto!important;
      overscroll-behavior:contain;
      -webkit-overflow-scrolling:touch;
    }
    #preferencesDialog.is-preference-keyboard-locked,
    #missingProductsDialog.is-preference-keyboard-locked,
    .recipe-customization-dialog.is-preference-keyboard-locked{
      position:fixed!important;
      inset:auto!important;
      top:var(--preference-dialog-lock-top)!important;
      left:var(--preference-dialog-lock-left)!important;
      right:auto!important;
      bottom:auto!important;
      width:var(--preference-dialog-lock-width)!important;
      max-width:none!important;
      height:var(--preference-dialog-lock-height)!important;
      max-height:var(--preference-dialog-lock-height)!important;
      margin:0!important;
      transform:none!important;
    }
    #preferencesDialog .preference-dialog-scroll>h3{display:flex;align-items:center;gap:6px}
    #preferencesNotificationsPanel[hidden]{display:none!important}
    #preferencesNotificationsPanel{display:grid;gap:14px;padding-top:18px}
    #preferencesNotificationsPanel .notifications-management-summary{display:grid;gap:6px;padding:14px;border:1px solid #e4eee6;border-radius:17px;background:#f4f9f4}
    #preferencesNotificationsPanel .notifications-management-summary strong{font-size:var(--fs-text);color:#173527}
    #preferencesNotificationsPanel .notifications-management-summary small{font-size:var(--fs-note);color:#557364;line-height:1.45;overflow-wrap:anywhere}
    #preferencesNotificationsPanel .notifications-devices[hidden]{display:none}
    #preferencesNotificationsPanel .notifications-devices{list-style:none;margin:6px 0 0;padding:0;display:grid}
    #preferencesNotificationsPanel .notifications-devices li{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 0;border-top:1px solid rgba(71,98,77,.11)}
    #preferencesNotificationsPanel .notifications-device-copy{display:grid;gap:2px;min-width:0;flex:1}
    #preferencesNotificationsPanel .notifications-device-copy strong{font-size:var(--fs-text);color:#173527;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #preferencesNotificationsPanel .notifications-device-copy small{font-size:var(--fs-note);color:#557364;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #preferencesNotificationsPanel .notifications-device-remove{flex:0 0 auto;min-height:34px;margin:0;padding:0 12px;border:1px solid rgba(71,98,77,.11);border-radius:11px;background:rgba(255,255,255,.35);color:#385540;font-size:var(--fs-note);font-weight:750;white-space:nowrap}
    #preferencesNotificationsPanel .notifications-device-remove:disabled{opacity:.5}
    #preferencesNotificationsPanel .notifications-management-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}
    #preferencesNotificationsPanel .notifications-management-actions button{width:100%;height:47px;margin:0;border-radius:15px;padding:0 12px;font-size:var(--fs-text);font-weight:750;white-space:nowrap}
    #preferencesNotificationsPanel .notifications-management-hint{margin:0;font-size:var(--fs-note);line-height:1.5;color:#7d858d}
    .connection-dialog .connection-sync-section{margin-top:0;padding:12px 13px;border:1px solid #e5ede6;border-radius:16px;background:#f8faf7}
    .connection-dialog .sheet-section-title{margin:14px 0 7px;font-size:var(--fs-note);color:#52675a;font-weight:800}
    .connection-dialog .connection-sync-line{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:7px 0;font-size:var(--fs-note)}
    .connection-dialog .connection-sync-line+.connection-sync-line{border-top:1px solid #e7eee8}
    .connection-dialog .connection-sync-line>span:first-child{flex:0 0 auto;font-weight:700;color:#26362c}
    .connection-dialog .connection-sync-line>span:last-child{min-width:0;text-align:right;font-size:var(--fs-note);line-height:1.4;color:#748076;overflow-wrap:anywhere}
    .connection-dialog .connection-sync-line>span[data-state="synced"]{color:#147545}
    .connection-dialog .connection-sync-line>span[data-state="error"],.connection-dialog .connection-sync-line>span[data-state="missing"]{color:#b6652c}
    @media(max-width:390px){.connection-dialog .connection-sync-line{align-items:flex-start;flex-direction:column;gap:3px}.connection-dialog .connection-sync-line>span:last-child{text-align:left}}
  `;
  document.head.appendChild(style);
}

function ensurePreferenceDialogScroll(dialog){
  let content=dialog.querySelector(':scope>.preference-dialog-scroll');
  if(content)return content;
  content=document.createElement('div');
  content.className='preference-dialog-scroll';
  while(dialog.firstChild)content.appendChild(dialog.firstChild);
  dialog.appendChild(content);
  return content;
}

/* Les sous-vues de la feuille Préférences (Affichage et liste, Notifications, Messages d’erreur)
   s'ouvrent directement depuis Réglages : pas de menu intermédiaire ni de flèche retour. */
function initSettingsNavigation(){
  installPreferenceDialogAppearance();
  bindPreferenceKeyboardStability();
  const dialog=document.getElementById('preferencesDialog');
  const selectionsButton=document.getElementById('settingsListBtn');
  const notificationsButton=document.getElementById('settingsNotificationsBtn');
  if(!dialog||!selectionsButton)return;
  const content=ensurePreferenceDialogScroll(dialog);
  const notificationsPanel=document.getElementById('preferencesNotificationsPanel');
  const currentNotificationStatus=window.COURSES_NOTIFICATIONS?.getStatus?.();
  if(currentNotificationStatus){
    const summary=document.getElementById('notificationsManagementSummary');
    if(summary)summary.textContent=currentNotificationStatus;
  }

  const title=content.querySelector(':scope>h3');
  const intro=content.querySelector(':scope>.dialog-intro');
  const iconUse=title?.querySelector('.settings-sheet-icon use');
  const originalIcon=iconUse?.getAttribute('href')||'#i-list';
  const originalTitle=title?.querySelector('.settings-sheet-title')?.textContent||title?.textContent||'Affichage et liste';
  const originalIntro=intro?.textContent||'';
  const selectionNodes=[...content.children].filter(node=>node!==title&&node!==intro&&node!==notificationsPanel);
  const originalHidden=new Map(selectionNodes.map(node=>[node,node.hidden]));

  /* Titre et icône de la sous-vue affichée ; sans icône, celle de Préférences. */
  function setTitle(label,icon=''){
    const labelNode=title?.querySelector('.settings-sheet-title');
    if(labelNode)labelNode.textContent=label;
    else if(title)title.textContent=label;
    iconUse?.setAttribute('href',icon?'#i-'+icon:originalIcon);
  }

  function showSelections(){
    [...content.children].forEach(node=>{if(node!==title&&node!==intro)node.hidden=true});
    selectionNodes.forEach(node=>{node.hidden=Boolean(originalHidden.get(node))});
    setTitle(originalTitle);
    if(intro)intro.textContent=originalIntro;
  }

  function showNotifications(){
    [...content.children].forEach(node=>{if(node===title||node===intro||node===notificationsPanel)return;node.hidden=true});
    if(notificationsPanel)notificationsPanel.hidden=false;
    setTitle('Notifications','bell');
    if(intro)intro.textContent='Gérez les notifications envoyées à cet iPhone.';
    if(!dialog.open)dialog.showModal();
    void globalThis.COURSES_NOTIFICATIONS?.refreshDevices?.();
  }

  window.COURSES_SETTINGS_NAV=Object.freeze({setTitle});
  selectionsButton.addEventListener('click',showSelections,true);
  notificationsButton?.addEventListener('click',showNotifications);
  dialog.addEventListener('close',showSelections);
}

function initializeSettingsNavigation(){
  initSettingsNavigation();
  document.dispatchEvent(new CustomEvent('courses:settings-management-ready'));
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initializeSettingsNavigation,{once:true});
}else{
  initializeSettingsNavigation();
}
})();

(() => {
'use strict';

/* Feuilles du bas (.settings-sheet) : tirer la poignée ou le titre vers le bas les ferme. La feuille suit le doigt ;
   lâchée trop tôt, elle remonte. Le reste de la feuille défile comme avant.
   Écrans pleins (Personnalisation, Bureau) et nom de l'appareil (étape obligatoire) : pas de glissement. */
const SHEET_SELECTOR='.settings-sheet:not(.recipe-customization-dialog,#bureauDialog,#familyDeviceDialog)';
const SHEET_CLOSE_DISTANCE=90,SHEET_FLICK_DISTANCE=24,SHEET_FLICK_SPEED=.5,SHEET_SLIDE_MS=200;
const boundSheets=new WeakSet();
let pull=null;

function sheetHandleBottom(sheet,rect){
  const title=sheet.querySelector('h3');
  const box=title?.getBoundingClientRect();
  // Titre parti avec le défilement : le geste sert à revenir en haut, pas à fermer.
  if(!box?.height||box.top-rect.top<24)return 0;
  const intro=title.nextElementSibling;
  return intro?.matches('.dialog-intro,.meal-plan-when')?Math.max(box.bottom,intro.getBoundingClientRect().bottom):box.bottom;
}
function moveSheet(sheet,y,animated){
  // « important » : l'animation d'ouverture garde sinon la main sur la position.
  sheet.style.setProperty('transition',animated?'transform '+SHEET_SLIDE_MS+'ms cubic-bezier(.2,.8,.3,1)':'none','important');
  sheet.style.setProperty('transform','translateY('+y+'px)','important');
}
function restSheet(sheet){
  sheet.classList.remove('is-sheet-leaving');
  sheet.style.removeProperty('transition');
  sheet.style.removeProperty('transform');
}
// Même chemin que toucher à côté : chaque feuille garde sa propre fermeture (formulaire vidé, sous-vue remise à zéro…).
function closeSheet(sheet){
  if(!sheet.open)return;
  const rect=sheet.getBoundingClientRect();
  sheet.dispatchEvent(new MouseEvent('click',{cancelable:true,clientX:rect.left+rect.width/2,clientY:rect.top-1}));
}
function startPull(event){
  const sheet=event.currentTarget;
  if(pull?.leaving)return;
  if(pull){cancelPull();return}
  if(event.touches.length!==1||sheet.classList.contains('is-preference-keyboard-locked'))return;
  if(event.target.closest('button,a,input,select,textarea'))return;
  const touch=event.touches[0],rect=sheet.getBoundingClientRect();
  if(touch.clientY<rect.top||touch.clientY>sheetHandleBottom(sheet,rect))return;
  pull={sheet,x:touch.clientX,y:touch.clientY,dy:0,speed:0,last:touch.clientY,time:event.timeStamp,active:false,leaving:false};
}
function movePull(event){
  if(!pull||pull.leaving||pull.sheet!==event.currentTarget)return;
  const touch=event.touches[0],dx=touch.clientX-pull.x,dy=touch.clientY-pull.y;
  if(!pull.active){
    if(!dx&&!dy)return;
    // Vers le haut ou de côté : défilement habituel.
    if(dy<=0||Math.abs(dx)>dy||!event.cancelable){pull=null;return}
    pull.active=true;
  }
  event.preventDefault();
  const elapsed=event.timeStamp-pull.time;
  if(elapsed>0)pull.speed=(touch.clientY-pull.last)/elapsed;
  pull.last=touch.clientY;pull.time=event.timeStamp;pull.dy=Math.max(0,dy);
  moveSheet(pull.sheet,pull.dy,false);
}
function endPull(event){
  if(!pull||pull.leaving||pull.sheet!==event.currentTarget)return;
  if(!pull.active){pull=null;return}
  // Doigt arrêté avant d'être levé : l'élan ne compte plus.
  const flick=event.timeStamp-pull.time<80&&pull.speed>SHEET_FLICK_SPEED&&pull.dy>SHEET_FLICK_DISTANCE;
  if(pull.dy>SHEET_CLOSE_DISTANCE||flick)settlePull(true);else settlePull(false);
}
function cancelPull(){
  if(!pull||pull.leaving)return;
  if(pull.active)settlePull(false);else pull=null;
}
function settlePull(closing){
  const current=pull,{sheet}=current;
  current.leaving=true;
  const finish=()=>{
    if(pull!==current)return;
    if(closing)closeSheet(sheet);
    pull=null;
    restSheet(sheet);
  };
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
  if(closing)sheet.classList.add('is-sheet-leaving');
  moveSheet(sheet,closing?sheet.offsetHeight+24:0,true);
  setTimeout(finish,SHEET_SLIDE_MS);
}
function bindSheet(event){
  const sheet=event.target?.closest?.(SHEET_SELECTOR);
  if(!sheet||boundSheets.has(sheet))return;
  boundSheets.add(sheet);
  sheet.addEventListener('touchstart',startPull,{passive:true});
  sheet.addEventListener('touchmove',movePull,{passive:false});
  sheet.addEventListener('touchend',endPull);
  sheet.addEventListener('touchcancel',cancelPull);
  // Fermée autrement (verrouillage…) pendant le geste : elle se rouvrira à sa place.
  sheet.addEventListener('close',()=>{if(pull?.sheet===sheet)pull=null;restSheet(sheet)});
}
// L'ouverture donne le focus à la feuille : elle est prête avant le premier geste, même créée plus tard.
document.addEventListener('focusin',bindSheet);
document.addEventListener('touchstart',bindSheet,{passive:true,capture:true});
})();

(() => {
'use strict';

/* Titres de section selon le compte : la famille n'a ni Home Assistant ni Sécurité,
   et sa section Administrateur devient « Contribuer » (Idées et corrections). */
function initAccountSections(){
  const accountTitle=document.getElementById('settingsAccountTitle');
  const adminTitle=document.getElementById('settingsAdministratorTitle');
  if(!accountTitle||!adminTitle)return;
  const apply=kind=>{
    const family=kind==='family';
    accountTitle.textContent=family?'Compte':'Compte et sécurité';
    adminTitle.textContent=family?'Contribuer':'Administrateur';
  };
  apply(document.documentElement.dataset.account==='family'?'family':'admin');
  document.addEventListener('courses:account-changed',event=>apply(event.detail?.kind));
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initAccountSections,{once:true});
}else{
  initAccountSections();
}
})();