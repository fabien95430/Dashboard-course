(() => {
'use strict';

const APP_VERSION=String(window.COURSES_APP_VERSION||document.querySelector('.page-version')?.textContent||'').trim();
let securityViewportSession=false;
let securityViewportRestoring=false;
let securityViewportRestoreFrame=0;
let retainedListEmptyState=null;
let listEmptyStateConfirmed=false;

// Libellé court affiché (v755 → v7.55) ; le texte du badge garde le numéro interne lu par les scripts.
function shortVersionLabel(version){
  const number=Number(String(version||'').replace(/^v/i,''));
  if(!Number.isInteger(number)||number<100)return String(version||'');
  return 'v'+Math.floor(number/100)+'.'+String(number%100).padStart(2,'0');
}
function syncPageVersions(){
  const label=shortVersionLabel(APP_VERSION);
  document.querySelectorAll('.page-version').forEach(badge=>{
    if(badge.textContent!==APP_VERSION)badge.textContent=APP_VERSION;
    if(badge.dataset.label!==label)badge.dataset.label=label;
  });
  if(!document.getElementById('app-version-ui')){
    const style=document.createElement('style');
    style.id='app-version-ui';
    style.textContent=`
      .catalog-view .product:not(.is-selected) .badge{font-size:0!important}
      .catalog-view .product:not(.is-selected) .badge::before,.catalog-view .product:not(.is-selected) .badge::after{
        content:'';
        position:absolute;
        left:50%;
        top:50%;
        width:11px;
        height:1.6px;
        border-radius:999px;
        background:currentColor;
        transform:translate(-50%,-50%);
        pointer-events:none;
      }
      .catalog-view .product:not(.is-selected) .badge::after{transform:translate(-50%,-50%) rotate(90deg)}
      html #missingProductsDialog .is-request-product .missing-product-copy small:not(.missing-dish-error):not(.missing-dish-progress){background:#f4f7f5!important;color:#66736c!important}
      html #missingProductsDialog .is-request-dish .missing-product-copy small:not(.missing-dish-error):not(.missing-dish-progress){background:#faf7ef!important;color:#7c705b!important}
      html #missingProductsDialog .is-request-dessert .missing-product-copy small:not(.missing-dish-error):not(.missing-dish-progress){background:#faf3ef!important;color:#8a6b60!important}
      #listItems.is-list-home-empty{
        position:relative;
        overflow:hidden;
        border-color:transparent!important;
        box-shadow:none!important;
        background:transparent!important;
      }
      #listItems.is-list-home-empty::before{
        content:'';
        position:absolute;
        left:50%;
        top:46%;
        width:min(82vw,340px);
        aspect-ratio:1;
        transform:translate(-50%,-50%);
        border-radius:50%;
        background:radial-gradient(circle,rgba(45,133,76,.075) 0,rgba(45,133,76,.034) 38%,rgba(45,133,76,0) 71%);
        filter:blur(2px);
        pointer-events:none;
      }
      #listItems .list-empty-state{
        position:relative;
        z-index:1;
        width:100%;
       height:100%!important;
        min-height:360px!important;
        padding:10px 22px max(30px,env(safe-area-inset-bottom))!important;
        display:flex!important;
        flex-direction:column;
        align-items:center!important;
        justify-content:center!important;
        gap:0!important;
        color:#0d5138!important;
        text-align:center;
      }
      .list-empty-visual{
        width:min(47vw,190px);
        aspect-ratio:14/11;
        display:grid;
        place-items:center;
        margin:0 auto 17px;
        filter:drop-shadow(0 8px 16px rgba(47,94,57,.055));
      }
      .list-empty-visual img{        display:block;
        width:100%;
        height:100%;
        object-fit:contain;
        user-select:none;
        -webkit-user-drag:none;
      }
      .list-empty-copy{display:flex;flex-direction:column;align-items:center;gap:5px}
      .list-empty-copy strong{
        color:#094c35;
        font-size:clamp(20px,5.2vw,24px);
        line-height:1.08;
        font-weight:800;
        letter-spacing:-.035em;
      }
      .list-empty-copy span{
        max-width:300px;
        color:#7d8490;
        font-size:clamp(12.5px,3.3vw,14.5px);
        line-height:1.4;
        font-weight:500;
        letter-spacing:-.01em;
      }
      html #dishDialog .dish-confirm-feedback-layer{
        width:min(calc(100vw - 40px),300px)!important;
        padding:26px 22px 22px!important;
        gap:0!important;
        border:0!important;
        border-radius:32px!important;
        background:linear-gradient(180deg,#fffffd,#f8f6ef)!important;
        box-shadow:0 30px 80px rgba(18,48,31,.22),0 9px 24px rgba(33,82,54,.12),inset 0 1px 0 rgba(255,255,255,.95),0 0 0 200vmax rgba(17,42,29,.095)!important;
        -webkit-backdrop-filter:blur(30px) saturate(145%)!important;
        backdrop-filter:blur(30px) saturate(145%)!important;
        overflow:visible!important;
      }
      html #dishDialog .dish-confirm-feedback-layer::before{
        content:'';
        position:absolute;
        inset:7px;
        border-radius:26px;
        border:1px solid var(--gold-hairline);
        pointer-events:none;
      }
      html #dishDialog .dish-confirm-feedback-mark{
        position:relative!important;
        width:64px!important;
        height:64px!important;
        margin-bottom:20px!important;
        background:var(--deep-green-button)!important;
        box-shadow:0 0 0 6px #fdfcf8,0 0 0 7px var(--gold-rule),0 12px 24px rgba(25,60,40,.2)!important;
      }
      html #dishDialog .dish-confirm-feedback-mark svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
      html #dishDialog .dish-confirm-feedback-mark::before{
        content:'';
        position:absolute;
        inset:-11px;
        border:1px solid var(--gold-rule);
        border-radius:50%;
        opacity:0;
      }
      html #dishDialog .dish-confirm-feedback-layer strong{
        position:relative;
        color:#12301f!important;
        font-family:var(--serif);
        font-size:23px!important;
        line-height:1.05!important;
        font-weight:500!important;
        letter-spacing:normal!important;
      }
      /* Ligne « Prévu … » seulement (enfant direct) : les lettres des jours du popup gardent leur couleur. */
      html #dishDialog .dish-confirm-feedback-layer>small{
        position:relative;
        color:#2f4236!important;
        font-size:16px!important;
        line-height:1.4!important;
        font-weight:400!important;
        letter-spacing:normal!important;
        text-align:center!important;
      }
      html #dishDialog.is-confirm-feedback .dish-confirm-feedback-layer{animation:dishConfirmPremium .56s cubic-bezier(.16,.88,.24,1) both!important}
      html #dishDialog.is-confirm-feedback .dish-confirm-feedback-mark::before{animation:dishConfirmHalo .58s ease-out both}
      html #dishDialog.is-confirm-feedback .dish-sheet-list,
      html #dishDialog.is-confirm-fedback .dish-sheet-head,
      html #dishDialog.is-confirm-fedback .dish-sheet-note{
        opacity:.15!important;
        filter:blur(1.15px) saturate(.86)!important;
        transition:opacity .18s ease,filter .18s ease!important;
      }
      @keyframes dishConfirmPremium{
        0%{opacity:0;transform:translate(-50%,-43%) scale(.88)}
        58%{opacity:1;transform:translate(-50%,-51%) scale(1.018)}
        100%{opacity:1;transform:translate(-50%,-50%) scale(1)}
      }
      @keyframes dishConfirmHalo{
        0%{opacity:0;transform:scale(.74)}
        48%{opacity:1}
        100%{opacity:.08;transform:scale(1.24)}
      }
      @media(max-width:520px) and (max-height:900px){
        #settingsView .settings-logout{
          height:44px!important;
          min-height:44px!important;
          margin:-12px 0 2px!important;
        }
      }
      @media(max-height:700px){
        #listItems .list-empty-state{min-height:300px!important;padding-top:8px!important;padding-bottom:20px!important}
        .list-empty-visual{width:min(42vw,165px);margin-bottom:12px}
      }
      @media(prefers-reduced-motion:reduce){
        html #dishDialog.is-confirm-feedback .dish-confirm-feedback-layer{animation:none!important;opacity:1!important;transform:translate(-50%,-50%)!important}
        html #dishDialog.is-confirm-feedback .dish-confirm-feedback-mark::before{animation:none!important;opacity:.12!important}
      }
    `;
    document.head.appendChild(style);
  }
}

function securityViewportHeight(){
  return Math.round(window.visualViewport?.height||window.innerHeight||document.documentElement.clientHeight||0);
}
function securityViewportOffsetTop(){
  return Math.max(0,Math.round(window.visualViewport?.offsetTop||0));
}
function isSecurityPasswordField(target=document.activeElement){
  return target===document.getElementById('securityIdentifier')||target===document.getElementById('securityPassword')||target===document.getElementById('securityConfirm');
}
function syncSecurityViewportPosition(){
  const shell=document.querySelector('.security-shell');
  if(!shell)return;
  const visible=document.getElementById('securityOverlay')?.classList.contains('is-visible');
  if(visible)securityViewportSession=true;
  const offset=visible?securityViewportOffsetTop():0;
  const overlay=document.getElementById('securityOverlay');
  // Clavier iOS ouvert : l'écran glisse de « offset ». Le bloc de connexion ET le fond suivent
  // la même compensation, pour que le fond ne bouge pas sous la carte.
  if(offset){
    shell.style.top=offset+'px';
    overlay?.style.setProperty('--security-viewport-offset',offset+'px');
  }else{
    shell.style.removeProperty('top');
    overlay?.style.removeProperty('--security-viewport-offset');
  }
}
function restoreSecurityViewportOrigin(){
  if(document.getElementById('securityOverlay')?.classList.contains('is-visible'))return;
  const scrolling=document.scrollingElement;
  if(scrolling){scrolling.scrollTop=0;scrolling.scrollLeft=0}
  if(window.scrollX||window.scrollY)window.scrollTo(0,0);
  syncSecurityViewportPosition();
  securityViewportRestoring=securityViewportOffsetTop()>0||window.scrollX!==0||window.scrollY!==0;
}
function scheduleSecurityViewportRestore(){
  if(securityViewportRestoreFrame)return;
  securityViewportRestoreFrame=requestAnimationFrame(()=>{
    securityViewportRestoreFrame=0;
    restoreSecurityViewportOrigin();
  });
}
// Hauteur complète mémorisée : le clavier ne recalcule ni la composition ni le cadrage.
let securityStableHeight=0;
let securityStableWidth=0;
function syncSecurityLayoutHeight(){
  const width=Math.round(window.innerWidth||document.documentElement.clientWidth||0);
  const installed=window.matchMedia?.('(display-mode:standalone)').matches||window.navigator.standalone===true;
  const physical=installed?(window.screen?.height||0):0;
  const height=Math.round(physical||window.innerHeight||securityViewportHeight());
  if(!securityStableHeight||width!==securityStableWidth){
    securityStableWidth=width;
    securityStableHeight=height;
  }else if(!isSecurityPasswordField()){
    securityStableHeight=Math.max(securityStableHeight,height);
  }
  document.documentElement.style.setProperty('--security-layout-height',securityStableHeight+'px');
  document.documentElement.dataset.securityCompact=String(securityStableHeight<=740||width>securityStableHeight);
}
function syncSecurityKeyboardState(){
  const shell=document.querySelector('.security-shell');
  if(!shell)return;
  syncSecurityLayoutHeight();
  syncSecurityViewportPosition();
  const visible=Boolean(document.getElementById('securityOverlay')?.classList.contains('is-visible'));
  const modal=shell.querySelector('.security-modal');
  // Normalement tout tient au-dessus du clavier. Le paysage, le texte agrandi et les messages
  // longs restent accessibles en faisant défiler le contenu, sans réduire ou masquer les champs.
  const available=securityViewportHeight();
  const scrollable=visible&&modal&&modal.offsetTop+modal.scrollHeight>available;
  shell.classList.toggle('is-scrollable',Boolean(scrollable));
  if(scrollable)shell.style.height=available+'px';
  else{shell.style.removeProperty('height');shell.scrollTop=0}
  if(!visible&&securityViewportRestoring)scheduleSecurityViewportRestore();
}
function bindSecurityKeyboardViewport(){
  if(document.documentElement.dataset.securityKeyboardViewport==='1')return;
  document.documentElement.dataset.securityKeyboardViewport='1';
  const modal=document.querySelector('.security-modal');
  // Les erreurs et le texte agrandi peuvent dépasser sans ouvrir ou fermer le clavier.
  if(modal&&window.ResizeObserver)new ResizeObserver(syncSecurityKeyboardState).observe(modal);
  document.getElementById('securityOverlay')?.addEventListener('touchmove',event=>{
    const shell=document.querySelector('.security-shell');
    if(event.currentTarget.classList.contains('is-visible')&&!shell?.classList.contains('is-scrollable')&&event.cancelable)event.preventDefault();
  },{passive:false});
  // Toucher d'un champ : focus sans défilement automatique. iOS ne fait plus glisser l'écran
  // à l'ouverture du clavier, il n'y a donc plus de recalage (le petit saut aller-retour).
  document.addEventListener('touchend',event=>{
    if(event.target.closest?.('button'))return;
    const field=event.target.closest?.('input')||event.target.closest?.('label')?.querySelector('input');
    if(!field||!isSecurityPasswordField(field)||document.activeElement===field||!event.cancelable)return;
    event.preventDefault();
    field.focus({preventScroll:true});
  },{capture:true,passive:false});
  document.addEventListener('focus',event=>{
    if(isSecurityPasswordField(event.target))syncSecurityKeyboardState();
  },true);
  document.addEventListener('blur',event=>{
    if(isSecurityPasswordField(event.target))requestAnimationFrame(syncSecurityKeyboardState);
  },true);
  window.visualViewport?.addEventListener('resize',syncSecurityKeyboardState,{passive:true});
  window.visualViewport?.addEventListener('scroll',syncSecurityKeyboardState,{passive:true});
  window.addEventListener('resize',syncSecurityKeyboardState,{passive:true});
  window.addEventListener('scroll',syncSecurityKeyboardState,{passive:true});
  window.addEventListener('pageshow',()=>requestAnimationFrame(syncSecurityKeyboardState),{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')requestAnimationFrame(syncSecurityKeyboardState);
  });
  document.addEventListener('courses:lock-changed',event=>{
    if(event.detail?.locked!==false){syncSecurityKeyboardState();return}
    if(!securityViewportSession)return;
    if(isSecurityPasswordField(document.activeElement))document.activeElement.blur();
    securityViewportSession=false;
    securityViewportRestoring=true;
    scheduleSecurityViewportRestore();
  });
  syncSecurityKeyboardState();
}

function syncListEmptyState(root){
  if(!root)return;
  const design='premium-v4';
  const empty=root.children.length===1&&root.firstElementChild?.classList.contains('empty')?root.firstElementChild:null;
  if(!listEmptyStateConfirmed){
    root.classList.remove('is-list-home-empty');
    if(empty)empty.hidden=false;
    return;
  }
  if(empty?.classList.contains('list-empty-state')&&empty.dataset.emptyDesign===design){
    retainedListEmptyState=empty;
    root.classList.add('is-list-home-empty');
    return;
  }
  const nativeEmpty=Boolean(empty&&empty.children.length===0&&empty.textContent.trim()==='La liste est vide.');
  if(nativeEmpty&&retainedListEmptyState){
    root.replaceChildren(retainedListEmptyState);
    root.classList.add('is-list-home-empty');
    return;
  }
  if(empty)empty.hidden=false;
  const shouldEnhance=Boolean(empty&&(nativeEmpty||empty.classList.contains('list-empty-state')));
  root.classList.toggle('is-list-home-empty',shouldEnhance);
  if(!shouldEnhance)return;
  empty.classList.add('list-empty-state');
  empty.dataset.emptyDesign=design;
  empty.innerHTML=`
    <div class="list-empty-visual" aria-hidden="true">
      <img src="./www/empty-list-premium-v4.webp?v=305" alt="" loading="eager" decoding="sync" fetchpriority="high" draggable="false">
    </div>
    <div class="list-empty-copy">
      <strong>Votre liste est prête</strong>
      <span>Ajoutez vos produits depuis le catalogue</span>
    </div>
  `;
  retainedListEmptyState=empty;
}
function syncListConfirmation(event){
  const title=String(event.detail?.title||'');
  listEmptyStateConfirmed=title==='Synchronisé'||title==='Mode test'
    // Compte famille : la liste de l'appareil fait foi, même hors ligne.
    ||title==='Hors ligne'&&document.documentElement.dataset.account==='family';
  syncListEmptyState(document.getElementById('listItems'));
}

/* Nouveautés après une mise à jour : une petite carte centrée, sur un voile qui masque l'appli.
   - Texte par version dans WHATS_NEW (numéro interne → phrases courtes). Une version sans entrée
     (mise à jour technique, photos de plats…) n'affiche rien.
   - Affichée seulement quand l'écran de connexion vient de se fermer (événement courses:lock-changed),
     jamais par-dessus le verrouillage ni par-dessus une autre fenêtre ouverte.
   - « C'est noté » mémorise la version sur cet appareil ; un verrouillage pendant l'affichage la ferme
     sans la valider, elle revient à l'ouverture suivante.
   - Installation neuve : rien n'est affiché, la version courante est considérée comme vue.
   - Une seule carte regroupe toutes les versions non vues : si une version plus récente est déjà
     installée ou en cours d'installation (COURSES_APP_UPDATE), cette page ne présente rien et la
     suivante montrera tout d'un coup. */
const WHATS_NEW=Object.freeze({
  1019:Object.freeze(['Une barre accompagne l’ouverture de votre liste']),
  931:Object.freeze([
    'Appui long sur + pour choisir le poids exact',
    'Poids affiché dans Ma liste, ajouté à celui des recettes'
  ]),
  939:Object.freeze([
    'Favoris partagés entre vos appareils'
  ]),
  946:Object.freeze([
    'Clavier plus fluide : un seul toucher, la page ne bouge plus',
    'Une seule carte Nouveautés pour les versions non vues',
    'Appui long sur + pour choisir la crème fraîche en cl',
    'Œufs : touche + pour choisir le nombre exact'
  ]),
  948:Object.freeze([
    'Appui long sur + : crèmes en cl, poissons et viandes en g',
    'Jambon, pains, wraps et galettes : appui long pour le nombre',
    'Raisin : appui long pour choisir le poids'
  ]),
  949:Object.freeze([
    'Catalogue : bouton ticket pour revoir vos courses passées',
    'Une course regroupe les produits cochés à moins de 2 h',
    'Les grammes, cl et pièces sont gardés dans l’historique'
  ]),
  950:Object.freeze([
    'Historique : appui long sur une course pour la déplacer',
    'Lâchez-la sur une autre course : les deux fusionnent',
    '« Annuler » reste disponible 5 secondes'
  ]),
  977:Object.freeze([
    'Vos préférences d’affichage suivent votre compte',
    'Tri de Ma liste et options identiques sur vos téléphones'
  ]),
  980:Object.freeze([
    'Des portions adaptées à chaque préparation',
    'Quantités de courses plus précises pour les recettes'
  ]),
  998:Object.freeze([
    'Le choix du poids démarre à 0 g : ajoutez le poids voulu'
  ]),
  1006:Object.freeze([
    'Comptes famille : Ma liste s’ouvre aussi hors ligne',
    'Vos ajouts partent dès le retour du réseau'
  ]),
  1030:Object.freeze([
    'Planning des plats : touchez ••• dans le Catalogue',
    'Choisissez le jour, midi ou soir, en ajoutant un plat',
    'Appui long pour changer de jour, glisser pour retirer'
  ]),
  1051:Object.freeze([
    'Modifiez une recette depuis la fiche du plat',
    'Dosez avec − et +, tout s’enregistre tout seul'
  ]),
  1054:Object.freeze([
    'Réglez une recette pour le nombre de personnes voulu',
    'Les plats personnalisés sont signalés dans le Catalogue'
  ]),
  1061:Object.freeze([
    'Planning : le jour choisi est entouré de vert'
  ]),
  1064:Object.freeze([
    'Jour d’un plat : une roulette, comme le réveil de l’iPhone'
  ]),
  1065:Object.freeze([
    'Planning des repas : fenêtre plus petite et plus élégante',
    'Croix ou toucher à côté : retour au plat, rien n’est ajouté'
  ]),
  1066:Object.freeze([
    'Fenêtres du bas : glissez le titre vers le bas pour fermer'
  ]),
  1067:Object.freeze([
    'Retirer un plat : fenêtre plus claire et plus élégante',
    'Croix ou toucher à côté : le plat est gardé'
  ]),
  1074:Object.freeze([
    'Retirer un plat ajouté l’enlève aussi du Planning'
  ]),
  1077:Object.freeze([
    'Glissez un produit ou un repas vers la gauche pour le supprimer'
  ]),
  1080:Object.freeze([
    'Les nouvelles versions arrivent dès l’ouverture de l’appli'
  ])
});
const WHATS_NEW_SEEN_KEY='courses-whats-new-seen-v1';
// Clés écrites seulement après une première connexion (compte, coffre, autorisation HA, mode test).
const WHATS_NEW_INSTALL_KEYS=['courses-account-v1','courses-secure-vault-v1','courses-external-auth-v1','courses-external-demo-items-v2'];
function appVersionNumber(version=APP_VERSION){
  const number=Number(String(version||'').replace(/^v/i,''));
  return Number.isInteger(number)&&number>0?number:0;
}
function whatsNewSeen(){
  try{
    const raw=localStorage.getItem(WHATS_NEW_SEEN_KEY);
    if(raw!==null){const value=Number(raw);return Number.isInteger(value)&&value>=0?value:0}
    // Aucune trace : appareil déjà utilisé avant cette fonction (dernière nouveauté seulement) ou installation neuve (rien).
    const used=WHATS_NEW_INSTALL_KEYS.some(key=>localStorage.getItem(key)!==null);
    return used?null:appVersionNumber();
  }catch(_){return appVersionNumber()}
}
function rememberWhatsNewSeen(version){
  try{localStorage.setItem(WHATS_NEW_SEEN_KEY,String(version))}catch(_){}
}
// Phrases à afficher, de la plus récente version à la plus ancienne non encore vue.
function pendingWhatsNew(seen,current,notes=WHATS_NEW){
  if(!current)return [];
  const versions=Object.keys(notes).map(Number).filter(version=>version<=current).sort((a,b)=>b-a);
  const unseen=seen===null?versions.slice(0,1):versions.filter(version=>version>seen);
  return unseen.flatMap(version=>notes[version]||[]);
}
let whatsNewQueued=0;
let whatsNewWaiting=null;
let whatsNewSession=0;
// Attente maximale du contrôle de version encore en cours. Au-delà, une installation est sans doute
// en cours : la carte est remise à l'ouverture suivante plutôt que présentée deux fois.
const WHATS_NEW_UPDATE_WAIT_MS=1500;
function newerVersionReady(){
  const api=window.COURSES_APP_UPDATE;
  if(!api?.newerVersionReady)return Promise.resolve(false);
  let timer=0;
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve(true),WHATS_NEW_UPDATE_WAIT_MS)});
  return Promise.race([Promise.resolve(api.newerVersionReady()).catch(()=>false),timeout]).finally(()=>clearTimeout(timer));
}
function whatsNewDialog(){return document.getElementById('whatsNewDialog')}
function appUnlocked(){
  return !document.getElementById('app')?.classList.contains('is-locked')
    &&!document.getElementById('securityOverlay')?.classList.contains('is-visible');
}
function reducedMotion(){
  try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}
}
function showWhatsNew(){
  whatsNewQueued=0;
  const dialog=whatsNewDialog();
  if(!dialog||dialog.open||!appUnlocked())return;
  const current=appVersionNumber();
  const lines=pendingWhatsNew(whatsNewSeen(),current);
  if(!lines.length){if(current)rememberWhatsNewSeen(current);return}
  // Une autre fenêtre est ouverte (nom de l'appareil famille…) : attendre sa fermeture.
  const other=document.querySelector('dialog[open]');
  if(other){
    if(whatsNewWaiting!==other){
      whatsNewWaiting=other;
      other.addEventListener('close',()=>{whatsNewWaiting=null;scheduleWhatsNew()},{once:true});
    }
    return;
  }
  const list=document.getElementById('whatsNewList');
  list.replaceChildren(...lines.map((text,index)=>{
    const item=document.createElement('li');
    item.textContent=text;
    item.style.setProperty('--whats-new-index',String(index));
    return item;
  }));
  document.getElementById('whatsNewVersion').textContent=shortVersionLabel(APP_VERSION);
  dialog.dataset.version=String(current);
  dialog.classList.remove('is-closing');
  // Le flou couvre Ma liste tout de suite ; la carte n'apparaît qu'une fois sûr qu'aucune version
  // plus récente n'attend (sinon deux cartes se suivraient). Sans contrôle en cours : même image.
  dialog.classList.add('is-waiting');
  const session=++whatsNewSession;
  dialog.showModal();
  document.getElementById('whatsNewOk')?.blur();
  newerVersionReady().then(newer=>{
    if(session!==whatsNewSession||!dialog.open)return;
    if(newer){dismissWhatsNew();return}
    dialog.classList.remove('is-waiting');
  });
}
// Ouverture dans la même image que la fermeture de l'écran de connexion : la carte apparaît avant
// Ma liste. La micro-tâche laisse d'abord s'ouvrir une fenêtre demandée dans le même geste
// (nom de l'appareil famille), que la carte attend alors.
function scheduleWhatsNew(){
  if(whatsNewQueued)return;
  whatsNewQueued=1;
  queueMicrotask(showWhatsNew);
}
function closeWhatsNew(validated){
  const dialog=whatsNewDialog();
  if(!dialog?.open)return;
  whatsNewSession++;
  if(!validated){dialog.classList.remove('is-closing','is-waiting');dialog.close();return}
  rememberWhatsNewSeen(Number(dialog.dataset.version)||appVersionNumber());
  window.CoursesHaptics?.play('success');
  fadeOutWhatsNew(dialog);
}
// Version plus récente déjà prête : le flou se dissipe sans rien valider ; la prochaine page regroupera tout.
function dismissWhatsNew(){
  const dialog=whatsNewDialog();
  if(!dialog?.open)return;
  whatsNewSession++;
  fadeOutWhatsNew(dialog);
}
function fadeOutWhatsNew(dialog){
  if(reducedMotion()){dialog.classList.remove('is-waiting');dialog.close();return}
  // Sortie : la carte se pose en s'effaçant pendant que le flou se dissipe ; fermeture à la fin du voile.
  dialog.classList.add('is-closing');
  let fallback=0;
  const finish=event=>{
    if(event&&event.target!==dialog)return;
    dialog.removeEventListener('animationend',finish);
    clearTimeout(fallback);
    if(!dialog.classList.contains('is-closing'))return;
    dialog.classList.remove('is-closing','is-waiting');
    if(dialog.open)dialog.close();
  };
  dialog.addEventListener('animationend',finish);
  fallback=setTimeout(finish,1000);
}
function bindWhatsNew(){
  const dialog=whatsNewDialog();
  if(!dialog)return;
  // La carte se valide uniquement par son bouton.
  dialog.addEventListener('cancel',event=>event.preventDefault());
  document.getElementById('whatsNewOk')?.addEventListener('click',()=>closeWhatsNew(true));
  if(appUnlocked())scheduleWhatsNew();
}
// Installation neuve : la version courante est vue d'office, avant toute première connexion.
(()=>{
  const seen=whatsNewSeen(),current=appVersionNumber();
  if(seen!==null&&current&&seen>=current)rememberWhatsNewSeen(seen);
})();
document.addEventListener('courses:lock-changed',event=>{
  if(event.detail?.locked===false){scheduleWhatsNew();return}
  whatsNewQueued=0;
  closeWhatsNew(false);
});

function bind(){
  syncPageVersions();
  syncListEmptyState(document.getElementById('listItems'));
  bindWhatsNew();
}

syncPageVersions();
bindSecurityKeyboardViewport();
document.addEventListener('courses:status-changed',syncListConfirmation);
document.addEventListener('courses:list-rendered',()=>syncListEmptyState(document.getElementById('listItems')));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});
else bind();
})();

// v634 — retour haptique unique de l'application.
// Android : API Vibration. iPhone (Safari 17.4+/iOS 18) : pas d'API Vibration ; le système joue un léger
// retour haptique à chaque bascule d'un interrupteur natif (<input type="checkbox" switch>) déclenchée par un geste.
(function(){
  'use strict';
  // Séquences en millisecondes : durée, pause, durée…
  const PATTERNS={
    tick:[5],
    success:[10],
    add:[10],
    save:[10],
    remove:[8,45,8],
    delete:[14,55,14],
    error:[22,70,22]
  };
  const PULSE_GAP_MS=70;
  let label=null;
  let lastAt=0;

  function ensureSwitch(){
    if(label||!document.body)return;
    label=document.createElement('label');
    label.setAttribute('aria-hidden','true');
    label.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;overflow:hidden';
    const input=document.createElement('input');
    input.type='checkbox';
    input.setAttribute('switch','');
    input.tabIndex=-1;
    label.appendChild(input);
    document.body.appendChild(label);
  }
  function pulse(){
    ensureSwitch();
    if(label)label.click();
  }
  function run(pattern,force){
    // Un même geste ne joue qu'un retour (le message de confirmation qui suit ne doit pas le doubler).
    const now=Date.now();
    if(!force&&now-lastAt<450)return true;
    lastAt=now;
    try{
      if(typeof navigator.vibrate==='function'){navigator.vibrate(pattern);return true}
      let at=0;
      pattern.forEach((ms,index)=>{
        if(index%2===0){if(at===0)pulse();else setTimeout(pulse,at)}
        at+=Math.max(ms,PULSE_GAP_MS/2);
      });
      return true;
    }catch(_){return false}
  }
  function play(kind){return run(PATTERNS[kind]||PATTERNS.success,kind==='error')}
  // Séquence libre (nombre ou tableau en millisecondes), pour les gestes déjà réglés finement.
  function vibrate(pattern){
    return run(Array.isArray(pattern)?pattern:[Math.max(1,Number(pattern)||10)]);
  }
  // Type de retour d'après le libellé affiché à l'utilisateur.
  function kindFor(message){
    const text=String(message||'').toLowerCase();
    if(!text)return null;
    if(/impossible|non enregistr|erreur|échec|echec|déjà noté|refus|invalide|entre une|indique/.test(text))return 'error';
    if(/supprim|retrait|retiré|retire|-1\b/.test(text))return 'remove';
    return 'success';
  }
  function forMessage(message,explicit){
    const kind=explicit||kindFor(message);
    return kind?play(kind):false;
  }
  window.CoursesHaptics={play,vibrate,forMessage,kindFor};
})();

(() => {
'use strict';
/* Glisser vers la gauche pour supprimer (Fabien) : même geste pour les produits de Ma liste et les repas du
   Planning (js/catalog/meal-planning.js, par COURSES_SWIPE_DELETE). La tuile suit le doigt ; la zone découverte
   passe en fondu du rose au rouge, plein au tiers de la tuile : lâcher à ce moment supprime. Un geste vif vers la
   gauche supprime aussi, même court (vitesse en px/ms sur les 100 dernières ms du mouvement). */
const SWIPE_DELETE_PART=1/3,SWIPE_FLICK_SPEED=.3,SWIPE_FLICK_MIN=24,SWIPE_FLICK_MS=100,SWIPE_DELETE_GAP=8,SWIPE_DELETE_BACK_MS=240,SWIPE_DELETE_OUT_MS=200,SWIPE_DELETE_CLOSE_MS=300;
function beginSwipeDelete(row){
  // Geste repris pendant le retour de la tuile : une seule zone rouge à la fois.
  row.querySelector(':scope>.swipe-delete-zone')?.remove();
  const width=row.offsetWidth,zone=document.createElement('span');
  zone.className='swipe-delete-zone';zone.setAttribute('aria-hidden','true');
  zone.innerHTML='<svg><use href="#i-trash"></use></svg>';
  row.appendChild(zone);row.classList.add('is-swiping');row.style.transition='none';
  let shift=0,trail=[{at:Date.now(),shift:0}];
  const flicked=()=>{
    const last=trail[trail.length-1],first=trail[0];
    // Doigt arrêté avant de lâcher : ce n'est plus un geste vif.
    if(-shift<SWIPE_FLICK_MIN||Date.now()-last.at>SWIPE_FLICK_MS)return false;
    return (first.shift-last.shift)/Math.max(1,last.at-first.at)>=SWIPE_FLICK_SPEED;
  };
  const place=value=>{
    shift=Math.min(0,value);
    const open=Math.max(0,-shift-SWIPE_DELETE_GAP),fade=Math.max(0,Math.min(1,(-shift/width-.15)/(SWIPE_DELETE_PART-.15)));
    row.style.transform='translate3d('+shift+'px,0,0)';
    zone.style.width=open+'px';
    zone.style.setProperty('--swipe-show',String(Math.min(1,open/70)));
    zone.style.setProperty('--swipe-red',String(fade*fade*(3-2*fade)));
  };
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const ease=(ms,properties)=>{
    row.style.transition=properties.map(name=>name+' '+ms+'ms cubic-bezier(.4,0,.2,1)').join(',');
    zone.style.transition='width '+ms+'ms cubic-bezier(.4,0,.2,1),opacity '+ms+'ms ease,background-color '+ms+'ms ease,color '+ms+'ms ease';
    row.getBoundingClientRect();
  };
  return {
    move(value){
      place(value);
      const at=Date.now();
      trail=trail.filter(point=>at-point.at<=SWIPE_FLICK_MS);trail.push({at,shift});
    },
    shift:()=>shift,
    armed:()=>-shift>=width*SWIPE_DELETE_PART||flicked(),
    // Retour à sa place : geste trop court, annulé ou suppression impossible.
    cancel(){
      const clear=()=>{
        if(!zone.isConnected)return;
        zone.remove();row.classList.remove('is-swiping');row.style.transform='';row.style.transition='';
      };
      if(reduced()){clear();return}
      ease(SWIPE_DELETE_BACK_MS,['transform']);place(0);
      setTimeout(clear,SWIPE_DELETE_BACK_MS);
    },
    // La tuile sort, puis le rouge s'efface en fondu ; collapse referme l'espace en même temps.
    async leave({collapse=true}={}){
      if(reduced())return;
      row.style.pointerEvents='none';
      ease(SWIPE_DELETE_OUT_MS,['transform']);place(-width-SWIPE_DELETE_GAP);
      await wait(SWIPE_DELETE_OUT_MS);
      const set=(name,value)=>row.style.setProperty(name,value,'important');
      if(collapse){set('min-height','0');set('height',row.offsetHeight+'px')}
      ease(SWIPE_DELETE_CLOSE_MS,['height','margin','padding','opacity']);
      if(collapse)['height','margin-top','margin-bottom','padding-top','padding-bottom'].forEach(name=>set(name,'0'));
      set('opacity','0');
      await wait(SWIPE_DELETE_CLOSE_MS);
    }
  };
}
window.COURSES_SWIPE_DELETE=Object.freeze({begin:beginSwipeDelete});
})();
