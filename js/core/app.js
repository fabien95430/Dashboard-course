(() => {
'use strict';

const CATALOG = window.COURSES_CATALOG;
if (!CATALOG) throw new Error('Catalogue indisponible');

const GROUPS = CATALOG.groups;
const FAVORITES = CATALOG.favorites;
const CATEGORY_META = {
  'Toutes': { label:'Tous' },
  'Favoris': { label:'Favoris' },
  'Boissons': { label:'Boissons' },
  'Épicerie': { label:'Épicerie' },
  'Frais': { label:'Frais' },
  'Fruits & Légumes': { label:'Fruits & légumes' },
  'Hygiène & soins': { label:'Hygiène & soins' },
  'Enfant': { label:'Enfant' },
  'Maison': { label:'Maison' },
  'Petit-déj & snacks': { label:'Petit-déj & snacks' },
  'Viandes & poissons': { label:'Viandes & poissons' }
};
const CATALOG_CATEGORY_ORDER=['Favoris','Boissons','Enfant','Épicerie','Frais','Fruits & Légumes','Hygiène & soins','Maison','Petit-déj & snacks','Viandes & poissons'];
const DEFAULT_CATALOG_CATEGORY=CATALOG_CATEGORY_ORDER[0];
const CATALOG_DISPLAY_NAMES=Object.freeze({
  "Lait demi-écrémé":"Lait 1/2 écr.",
  "Lait sans lactose":"Lait s. lact.",
  "Yaourts nature":"Yaourt nature",
  "Yaourts vanille":"Yaourts van.",
  "Yaourts fruits":"Yaourt fruits",
  "Petits-suisses":"Petit-suisse",
  "Crème dessert chocolat":"Crème choco.",
  "Crème dessert vanille":"Crème vanille",
  "Blanc de poulet":"Blanc poulet",
  "Escalopes de poulet":"Escalopes",
  "Pâtes fraîches":"Pâtes fraîch.",
  "Frites surgelées":"Frites surg.",
  "Légumes surgelés":"Légumes surg.",
  "Haricots verts surgelés":"Haricot surg.",
  "Petits pois surgelés":"Petits pois",
  "Poêlée de légumes":"Poêlée lég.",
  "Poisson surgelé":"Poisson surg.",


  "Glace chocolat":"Glace choco.",
  "Pain aux céréales":"Pain céréales",
  "Pains au chocolat":"Pains choco.",
  "Galettes de blé":"Galettes blé",
  "Fruit de la passion":"Fruit passion",
  "Haricots verts":"Haricot vert",
  "Pommes de terre":"Pommes terre",
  "Patates douces":"Patate douce",
  "Oignons jaunes":"Oignon jaune",
  "Oignons rouges":"Oignon rouge",
  "Olives fraîches":"Olives",
  "Tomates pelées":"Tomate pelée",
  "Concentré de tomate":"Concentré tom",
  "Haricots rouges":"Haricot rouge",
  "Petits pois carottes":"Petits pois",
  "Champignons en boîte":"Champignons",
  "Raviolis en boîte":"Raviolis",
  "Sauce barbecue":"Sauce BBQ",
  "Vinaigre balsamique":"Vinaigre bal.",
  "Vinaigre de vin":"Vinaigre vin",
  "Huile de tournesol":"Huile tourn.",
  "Café en grains":"Café grains",
  "Chocolat en poudre":"Chocolat poud",
  "Flocons d'avoine":"Flocons av.",
  "Pâte à tartiner":"Pâte tartiner",
  "Biscuits chocolat":"Biscuits choc",
  "Biscuits beurre":"Biscuits beur",
  "Barres céréales":"Barres céré.",
  "Compotes gourdes":"Compotes",
  "Chocolat au lait":"Chocolat lait",
  "Levure chimique":"Levure chim.",
  "Levure boulangère":"Levure boul.",
  "Pépites chocolat":"Pépites choc.",
  "Noix de coco râpée":"Noix coco",
  "Amandes en poudre":"Amandes poud.",


  "Nouilles instantanées":"Nouilles inst",
  "Nouilles chinoises":"Nouilles chin",
  "Purée en flocons":"Purée",
  "Bouillon cubes":"Bouillon cub.",
  "Soupes en brique":"Soupes",
  "Eau aromatisée":"Eau arom.",
  "Jus multifruits":"Jus multifr.",
  "Lait chocolaté":"Lait choco.",
  "Sirop de grenadine":"Sirop grenad.",
  "Sirop de menthe":"Sirop menthe",
  "Sirop de pêche":"Sirop pêche",
  "Boisson énergétique":"Boisson énerg",

  "Thé fruits rouges":"Thé fruits r.",
  "Infusion verveine":"Infusion verv",
  "Infusion camomille":"Infusion camo",
  "Infusion menthe":"Infusion ment",

  "Filtres à café":"Filtre à café",
  "Bière sans alcool":"Bière 0%",

  "Nettoyant multi-usages":"Nettoyant MU",
  "Nettoyant vitres":"Nettoyant vit",
  "Vinaigre ménager":"Vinaigre mén.",
  "Nettoyant salle de bain":"Nettoyant SDB",
  "Éponges magiques":"Éponges mag.",
  "Lingettes ménage":"Lingettes mén",
  "Lessive liquide":"Lessive liq.",
  "Lessive capsules":"Lessive caps.",
  "Lessive poudre":"Lessive poud.",
  "Lingettes anti-décoloration":"Lingette anti",
  "Filet de lavage":"Filet lavage",
  "Nettoyant machine à laver":"Nettoyant ML",
  "Désodorisant textile":"Désodorisant",
  "Pinces à linge":"Pince à linge",
  "Sacs linge délicat":"Sacs délicat",
  "Liquide vaisselle":"Liquide vaiss",
  "Tablettes lave-vaisselle":"Tablettes LV",
  "Sel lave-vaisselle":"Sel LV",
  "Liquide rinçage":"Liquide rinç.",
  "Nettoyant lave-vaisselle":"Nettoyant LV",

  "Papier toilette":"Papier WC",
  "Serviettes papier":"Serviettes",
  "Papier aluminium":"Papier alu",
  "Film alimentaire":"Film aliment.",
  "Papier cuisson":"Papier cuis.",
  "Sacs poubelle 30L":"Sac poub. 30L",
  "Sacs poubelle 50L":"Sac poub. 50L",
  "Sacs congélation":"Sacs cong.",

  "Après-shampoing":"Après-shamp.",
  "Brosses à dents":"Brosses dents",
  "Mouchoirs poche":"Mouchoirs p.",
  "Gel hydroalcoolique":"Gel hydro",
  "Papier toilette humide":"Papier WC hum",
  "Crème hydratante":"Crème hydra.",
  "Mousse à raser":"Mousse rasage",
  "Eau micellaire":"Eau micell.",
  "Protections hygiéniques":"Protections",
  "Thermomètre piles":"Thermomètre",
  "Lingettes bébé":"Lingette bébé",
  "Lait infantile":"Lait bébé",
  "Sacs à couches":"Sac à couches",
  "Croquettes chat":"Croquettes",
  "Croquettes chien":"Croquettes",
  "Sacs déjections":"Sacs déject.",
  "Friandises animaux":"Friandises"
});
const PRODUCT_DISPLAY_MAX=13;
function autoProductDisplayName(name){
  const value=String(name||'').trim();
  if(value.length<=PRODUCT_DISPLAY_MAX)return value;
  const words=value.split(/\s+/).filter(Boolean);
  if(!words.length)return value;
  let label=words[0];
  if(label.length>PRODUCT_DISPLAY_MAX)return label.slice(0,PRODUCT_DISPLAY_MAX-1)+'.';
  for(let index=1;index<words.length;index++){
    const full=label+' '+words[index];
    if(full.length<=PRODUCT_DISPLAY_MAX){label=full;continue}
    const remaining=PRODUCT_DISPLAY_MAX-label.length-1;
    if(remaining>=2)label+=' '+words[index].slice(0,Math.max(1,remaining-1))+'.';
    break;
  }
  return label;
}
const productDisplayName=name=>CATALOG_DISPLAY_NAMES[name]||autoProductDisplayName(name);
const PURCHASE_HOLD_MS=1100;
const PURCHASE_EXIT_MS=240;
const HA_TIMING=Object.freeze({
  requestTimeoutMs:12000,
  reconnectDelayMs:2500,
  eventRefreshDelayMs:120
});
const STATUS_TEXT=Object.freeze({
  demoTitle:'Mode test',
  demoDetail:'Stockage local sur ce téléphone',
  lockedTitle:'Verrouillé',
  passwordRequired:'Mot de passe local requis',
  unlockRequired:'Déverrouillage requis',
  manualLockReason:'Verrouillage manuel.',
  demoConnectHint:'Connecte Home Assistant pour synchroniser la vraie liste.'
});

const STORAGE = {
  // Legacy keys are kept only for one-time migration from the previous version.
  haUrl:'courses-external-ha-url-v1',
  auth:'courses-external-auth-v1',
  vault:'courses-secure-vault-v1',
  entity:'courses-external-entity-v1',
  entityPreference:'courses-external-entity-preference-v1',
  usage:'courses-external-usage-v1',
  autoLockMinutes:'courses-auto-lock-minutes-v1',
  account:'courses-account-v1'
};
const DEMO_KEY = 'courses-external-demo-items-v2';
// Empreinte SHA-256 de l'identifiant administrateur normalisé (trim + minuscules) : le tri
// admin / famille se fait localement, sans réseau ni dépendance au service famille.
/* Liste locale (mode local admin ou compte famille) : écriture unique ; en mode famille,
   le service famille la reflète aussitôt dans Supabase. */
function saveLocalItems(items){
  saveJson(DEMO_KEY,items);
  if(state.family)window.COURSES_FAMILY?.listChanged();
}
const ADMIN_IDENTIFIER_SHA256 = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
const OAUTH_STATE_KEY = 'courses-oauth-state-v2';
const OAUTH_TEMP_KEY = 'courses-oauth-temp-v2';
const LEGACY_OAUTH_STATE_KEY = 'courses-external-oauth-state';
const UNLOCK_GUARD_KEY = 'courses-unlock-guard-v1';
const LEGACY_UNLOCK_KEY = 'courses-faceid-v1';
const SECURITY = Object.freeze({
  version:1,
  kdf:'PBKDF2-SHA256',
  iterations:600000,
  minPasswordLength:10,
  unlockDelayBaseMs:2000,
  unlockDelayMaxMs:30000
});
const AUTO_LOCK_MINUTES=Object.freeze([5,10,20,30]);
const UTF8 = new TextEncoder();
const UTF8_DECODER = new TextDecoder();
const CLIENT_ID = location.origin;
const REDIRECT_URI = location.origin + location.pathname;
const $ = selector => document.querySelector(selector);
const UI = Object.freeze({
  securityPassword: document.getElementById('securityPassword'),
  settingsDialog: document.getElementById('settingsDialog'),
  settingsDialogFeedback: document.getElementById('settingsDialogFeedback'),
  connectionDialog: document.getElementById('connectionDialog'),
  connectionDialogFeedback: document.getElementById('connectionDialogFeedback'),
  preferencesDialog: document.getElementById('preferencesDialog'),
  securityOverlay: document.getElementById('securityOverlay'),
  securityConfirm: document.getElementById('securityConfirm'),
  securityIdentifier: document.getElementById('securityIdentifier'),
  securityIdentifierWrap: document.getElementById('securityIdentifierWrap'),
  connectionConnectBtn: document.getElementById('connectionConnectBtn'),
  connectionOAuthHint: document.getElementById('connectionOAuthHint'),
  familyDeviceDialog: document.getElementById('familyDeviceDialog'),
  familyDevicesDialog: document.getElementById('familyDevicesDialog'),
  familyDevicesList: document.getElementById('familyDevicesList'),
  familyDeviceName: document.getElementById('familyDeviceName'),
  familyDeviceSave: document.getElementById('familyDeviceSave'),
  familyDeviceSignOut: document.getElementById('familyDeviceSignOut'),
  familyDeviceFeedback: document.getElementById('familyDeviceFeedback'),
  familyFeedbackDialog: document.getElementById('familyFeedbackDialog'),
  familyFeedbackMessage: document.getElementById('familyFeedbackMessage'),
  familyFeedbackSend: document.getElementById('familyFeedbackSend'),
  familyFeedbackStatus: document.getElementById('familyFeedbackStatus'),
  familyFeedbackList: document.getElementById('familyFeedbackList'),
  securityShell: document.querySelector('.security-shell'),
  securitySubmit: document.getElementById('securitySubmit'),
  securityError: document.getElementById('securityError'),
  confirmNewLocalPassword: document.getElementById('confirmNewLocalPassword'),
  changePasswordError: document.getElementById('changePasswordError'),
  productSearch: document.getElementById('productSearch'),
  currentLocalPassword: document.getElementById('currentLocalPassword'),
  newLocalPassword: document.getElementById('newLocalPassword'),
  changePasswordPanel: document.getElementById('changePasswordPanel'),
  autoLockSelect: document.getElementById('autoLockSelect'),
  connectionHaUrl: document.getElementById('connectionHaUrl'),
  connectionVaultPassword: document.getElementById('connectionVaultPassword'),
  connectionVaultConfirm: document.getElementById('connectionVaultConfirm'),
  connectionVaultBtn: document.getElementById('connectionVaultBtn'),
  connectionEntitySelect: document.getElementById('connectionEntitySelect'),
  preferencesListSort: document.getElementById('preferencesListSort'),
  preferencesStartView: document.getElementById('preferencesStartView'),
  preferencesHideAdded: document.getElementById('preferencesHideAdded'),
  preferencesSmartFavorites: document.getElementById('preferencesSmartFavorites'),
  missingProductsDialog: document.getElementById('missingProductsDialog'),
  missingProductsFeedback: document.getElementById('missingProductsFeedback'),
  missingProductName: document.getElementById('missingProductName'),
  missingCategoryGrid: document.getElementById('missingCategoryGrid'),
  missingProductsList: document.getElementById('missingProductsList'),
  savePasswordChange: document.getElementById('savePasswordChange'),
  refreshBtn: document.getElementById('refreshBtn')
});
const norm = value => {
  const key=window.COURSES_TEXT.key(value);
  // Anciens noms toujours présents dans certaines listes Home Assistant : ne pas les renommer à distance.
  return key==='speculos'?'speculoos':key==='sirot d erable'?'sirop d erable':key;
};
const productSlug=window.COURSES_TEXT.slug;
const productImageSource=name=>'./www/Items/'+productSlug(name)+'.webp';
const esc = window.COURSES_TEXT.escape;

function normalizeHaUrl(value) {
  const raw=String(value||'').trim().replace(/\/+$/,'');
  if(!raw) return '';
  try {
    const url=new URL(raw);
    if(url.protocol!=='https:') return '';
    return url.origin + url.pathname.replace(/\/+$/,'');
  } catch (_) { return ''; }
}
function loadJson(key, fallback=null){try{return JSON.parse(localStorage.getItem(key)||'null') ?? fallback}catch(_){return fallback}}
function saveJson(key,value){localStorage.setItem(key,JSON.stringify(value))}
function deleteKey(key){localStorage.removeItem(key)}
function secureRandomToken(length=32){
  const bytes=crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}
function loadUnlockGuard(){
  try{return JSON.parse(sessionStorage.getItem(UNLOCK_GUARD_KEY)||'null')||{failures:0,blockedUntil:0}}catch(_){return {failures:0,blockedUntil:0}}
}
function saveUnlockGuard(value){
  try{sessionStorage.setItem(UNLOCK_GUARD_KEY,JSON.stringify(value))}catch(_){}
}
function unlockRetryMs(){
  const guard=loadUnlockGuard();
  return Math.max(0,Number(guard.blockedUntil||0)-Date.now());
}
function registerUnlockFailure(){
  const guard=loadUnlockGuard();
  const failures=Math.max(0,Number(guard.failures||0))+1;
  const delay=failures<3?0:Math.min(SECURITY.unlockDelayMaxMs,SECURITY.unlockDelayBaseMs*(2**(failures-3)));
  saveUnlockGuard({failures,blockedUntil:delay?Date.now()+delay:0});
  return delay;
}
function clearUnlockGuard(){
  try{sessionStorage.removeItem(UNLOCK_GUARD_KEY)}catch(_){}
}

const PREFERENCES=window.COURSES_PREFERENCES;
if(!PREFERENCES)throw new Error('Préférences indisponibles');
function persistPreferences(){state.preferences=PREFERENCES.write(state.preferences)}
function readAutoLockMinutes(){
  const saved=Number(localStorage.getItem(STORAGE.autoLockMinutes));
  return AUTO_LOCK_MINUTES.includes(saved)?saved:5;
}
function autoLockDelayMs(){return state.autoLockMinutes*60*1000}
const INITIAL_PREFERENCES=PREFERENCES.read();
const MISSING_REQUESTS=window.COURSES_MISSING_REQUESTS;
if(!MISSING_REQUESTS)throw new Error('Demandes manquantes indisponibles');
const MISSING_PRODUCT_CATEGORIES=MISSING_REQUESTS.productCategories;

const COURSES_ENTITY='todo.courses';
const URL_ENTITY='todo.url';
function preferredTodoEntity(entities){
  const list=(Array.isArray(entities)?entities:[]).filter(entry=>entry?.id!=='todo.courses_demandes'&&entry?.id!=='todo.courses_notifications');
  const explicit=String(localStorage.getItem(STORAGE.entityPreference)||'').trim();
  const legacy=String(localStorage.getItem(STORAGE.entity)||'').trim();
  const saved=explicit||legacy;
  return list.find(entry=>entry?.id===URL_ENTITY)
    || list.find(entry=>entry?.id===saved)
    || list.find(entry=>entry?.id===COURSES_ENTITY)
    || list[0]
    || null;
}

const ALL=[];
Object.entries(GROUPS).forEach(([category,subs])=>Object.entries(subs).forEach(([sub,names])=>names.forEach(name=>ALL.push({name,category,sub}))));
const BY_NAME=new Map(ALL.map(p=>[norm(p.name),p]));
const catalogMatchKey=value=>norm(String(value||'')
  .replace(/(\d+)\s*(?:litres?|l)\b/gi,'$1l')
  .replace(/\bsacs?\b/gi,'sac')
  .replace(/\bpoub\.?\b/gi,'poubelle'));
const catalogMatchTokens=value=>catalogMatchKey(value).split(' ').filter(Boolean).map(token=>token.length>3&&token.endsWith('s')?token.slice(0,-1):token);
const CATALOG_ALIASES=ALL.flatMap(product=>{
  const display=productDisplayName(product.name);
  return [{product,key:catalogMatchKey(product.name),tokens:catalogMatchTokens(product.name)},
    ...(display!==product.name?[{product,key:catalogMatchKey(display),tokens:catalogMatchTokens(display)}]:[])];
});
function catalogProductFor(value){
  const exact=BY_NAME.get(norm(value));
  if(exact)return exact;
  const key=catalogMatchKey(value);
  const exactAlias=CATALOG_ALIASES.find(entry=>entry.key===key);
  if(exactAlias)return exactAlias.product;
  const tokens=catalogMatchTokens(value);
  if(tokens.length<2)return null;
  const matches=unique(CATALOG_ALIASES.filter(entry=>tokens.every(token=>entry.tokens.some(candidate=>candidate===token||(token.length>=3&&candidate.length>=3&&(candidate.startsWith(token)||token.startsWith(candidate)))))).map(entry=>entry.product));
  return matches.length===1?matches[0]:null;
}
let state={
  haUrl:'',
  accessToken:'',
  accessTokenExpiresAt:0,
  refreshToken:'',
  // Coffre admin protégé par son propre mot de passe (différent du mot de passe Supabase).
  vaultCode:false,
  locked:true,
  securityMode:'',
  pendingOAuthCode:'',
  pendingOAuthState:'',
  ws:null,
  seq:1,
  pending:new Map(),
  entities:[],
  entity:localStorage.getItem(STORAGE.entity)||'',
  items:[],
  loading:true,
  error:'',
  category:DEFAULT_CATALOG_CATEGORY,
  productQuery:'',
  listQuery:'',
  listCategoryFilter:'Toutes',
  view:INITIAL_PREFERENCES.startView,
  reconnectTimer:null,
  reconnectPromise:null,
  intentionalClose:false,
  demo:false,
  adminVault:false,
  family:false,
  familyAdmin:null,
  lockTimer:null,
  backgroundLockTimer:null,
  backgroundedAt:0,
  resumeToList:false,
  productBusy:new Set(),
  pendingRemoval:new Set(),
  purchaseUndo:new Map(),
  listReorderBusy:false,
  listRefreshTimer:null,
  listReorderRefreshPending:false,
  missingProductCategory:'',
  missingProducts:MISSING_REQUESTS.readProducts(),
  autoLockMinutes:readAutoLockMinutes(),
  usage:loadJson(STORAGE.usage,{})||{},
  preferences:INITIAL_PREFERENCES
};
function syncMissingRequestsFromStore(){
  state.missingProducts=MISSING_REQUESTS.readProducts();
  renderMissingProducts();
  renderSettingsPage();
}
window.addEventListener(MISSING_REQUESTS.eventName,syncMissingRequestsFromStore);

const hashName = (value) => {
  let hash = 2166136261;
  for (const char of String(value || '')) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
};
const shortLabel = (value, max = 11) => {
  const words = String(value || '').split(/\s+/).filter(Boolean);
  if (!words.length) return 'PRODUIT';
  if (words.length === 1) return words[0].slice(0, max).toUpperCase();
  const joined = words.slice(0, 2).join(' ');
  return joined.length <= max ? joined.toUpperCase() : `${words[0].slice(0, Math.max(4, max - 3))} ${words[1].slice(0, 2)}`.toUpperCase();
};

function premiumVisualSpec(product) {
    const key = norm(product?.name), sub = norm(product?.sub), category = product?.category || '';
    const hash = hashName(`${product?.name}|${product?.sub}`);
    const hue = hash % 360, hue2 = (hue + 38 + (hash % 53)) % 360;
    let kind = 'box', base = `hsl(${hue} 68% 52%)`, accent = `hsl(${hue2} 76% 60%)`, detail = '#eef7ff';

    const fruitColors = {
      pommes:'#e83e3e', bananes:'#f4cf2e', poires:'#9bc84a', oranges:'#ef8a20', clementines:'#f28720', citrons:'#e9d62c',
      peches:'#ef765b', nectarines:'#dc5355', abricots:'#f39a42', prunes:'#72458e', raisin:'#6a49a2', kiwis:'#8b6b3f', fraises:'#e63d4d',
      framboises:'#d92e61', myrtilles:'#4059a8', mures:'#38264e', cerises:'#b62036', ananas:'#d8aa2d', mangue:'#f0a735', avocat:'#6da044',
      'noix de coco':'#8f673e', grenade:'#b5263f', 'fruit de la passion':'#8c4b96', melon:'#9bcf62', tomates:'#e64a3c', carottes:'#ef7d22',
      courgettes:'#5b9c4b', aubergines:'#6b3c78', poivrons:'#e44839', concombres:'#4f9c59', brocoli:'#4d8d46', 'chou fleur':'#e5e1c7',
      champignons:'#c39f7a', betteraves:'#9b2848', navets:'#d8c5dc', courge:'#db8a25', potiron:'#d86c1b', butternut:'#d39b58', mais:'#e0bd31',
      radis:'#e44d66', 'salade verte':'#62a94e', mache:'#5c9b48', roquette:'#598d42', endives:'#dde0aa', 'chou rouge':'#78468a',
      'pommes de terre':'#b5915c', 'patates douces':'#c66e3f', 'oignons jaunes':'#d7a946', 'oignons rouges':'#934a79', echalotes:'#a66377', ail:'#e1ddd0',
      gingembre:'#c69254', piments:'#d92d32', 'citron vert':'#85b845', 'olives fraiches':'#69782d', noix:'#9f764c', noisettes:'#9d6b40'
    };
    if (category === 'Fruits & Légumes') {
      kind = /banane/.test(key) ? 'banana' : /carotte|asperge|poireau|ciboulette|romarin|thym/.test(key) ? 'longveg' : /raisin|myrtille|framboise|mure|cerise|olive|noix|noisette/.test(key) ? 'cluster' : 'produce';
      base = fruitColors[key] || base;
      accent = `hsl(${(hue + 85) % 360} 52% 45%)`;
    } else if (/lait/.test(key)) kind = /amande|avoine/.test(key) ? 'carton' : 'bottle';
    else if (/yaourt|skyr|fromage blanc|petits suisses|creme dessert|riz au lait|flan|mascarpone/.test(key)) kind = 'cup';
    else if (/beurre/.test(key)) kind = 'butter';
    else if (/fromage|emmental|comte|camembert|brie|chevre|mozzarella|parmesan|roquefort|raclette|reblochon/.test(key)) kind = 'cheese';
    else if (/baguette/.test(key)) kind = 'baguette';
    else if (/pain|brioche/.test(key)) kind = 'bread';
    else if (/croissant|pains au chocolat/.test(key)) kind = 'pastry';
    else if (/wrap|galette/.test(key)) kind = 'wrap';
    else if (/steak|boeuf|porc|veau|agneau|viande|escalope/.test(key)) kind = 'meat';
    else if (/poulet|dinde/.test(key)) kind = 'poultry';
    else if (/saucisse|merguez|saucisson|chorizo|rosette|coppa|bacon|jambon|lardon|mortadelle/.test(key)) kind = 'slices';
    else if (/saumon|cabillaud|thon frais|truite|poisson/.test(key)) kind = 'fish';
    else if (/crevette/.test(key)) kind = 'shrimp';
    else if (/moule/.test(key)) kind = 'shell';
    else if (/pizza|quiche/.test(key)) kind = 'roundfood';
    else if (/glace|sorbet/.test(key)) kind = 'icecream';
    else if (/eau |^eau|jus|limonade|orangeade|soda|tonic|ginger beer|the glace|sirop|boisson energetique|smoothie|lait chocolate/.test(key)) kind = /jus|lait chocolate|smoothie/.test(key) ? 'carton' : 'drink';
    else if (/biere/.test(key)) kind = 'can';
    else if (/vin|champagne|prosecco|cidre|rhum|whisky|aperitif anise/.test(key)) kind = 'wine';
    else if (/conserve|boite|thon en|sardine|maquereaux|tomates pelees|mais en boite|raviolis/.test(`${sub} ${key}`)) kind = 'can';
    else if (/ketchup|mayonnaise|moutarde|sauce|huile|vinaigre|tabasco|pesto|harissa/.test(key)) kind = 'condiment';
    else if (/cafe|the |infusion|chicoree|matcha|chocolat chaud/.test(key)) kind = /capsule|dosette/.test(key) ? 'pods' : 'coffee';
    else if (/riz|spaghetti|penne|coquillette|tagliatelle|lasagne|semoule|quinoa|boulgour|polenta|nouille|couscous/.test(key)) kind = 'pouch';
    else if (/farine|sucre|maizena|chapelure|flocons|cereales|muesli/.test(key)) kind = 'bag';
    else if (/chips|tortilla|cacahuete|cajou|pistache|cracker|bretzel/.test(key)) kind = 'snack';
    else if (/biscuit|cookie|madeleine|brownie|gaufre|crepe|barres cereal|chocolat/.test(key)) kind = 'treat';
    else if (/papier toilette|essuie tout|mouchoir|serviette papier/.test(key)) kind = 'rolls';
    else if (/sac poubelle|sacs congelation|sacs zip|film alimentaire|papier aluminium|papier cuisson/.test(key)) kind = 'pack';
    else if (/lessive|adoucissant|detergent|liquide vaisselle|nettoyant|javel|desinfectant|vinaigre menager|detartrant|shampoing|gel douche|savon|creme|demaquillant|antiseptique|eau micellaire/.test(key)) kind = /vitres|multi usages|desinfectant/.test(key) ? 'spray' : 'cleaner';
    else if (/dentifrice/.test(key)) kind = 'tube';
    else if (/brosse/.test(key)) kind = 'brush';
    else if (/eponge|grattoir/.test(key)) kind = 'sponge';
    else if (/couche/.test(key)) kind = 'diaper';
    else if (/croquette|patee|litiere|friandise/.test(key)) kind = 'petbag';
    return { kind, base, accent, detail, label:shortLabel(product?.name), hash };
  }

function premiumProductVisual(product, compact = false) {
    const { kind, base, accent, detail, label, hash } = premiumVisualSpec(product);
    const id = `p${hash.toString(36)}`;
    const labelSize = compact ? 0 : (label.length > 9 ? 6.3 : 7.2);
    const defs = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${base}"/><stop offset="1" stop-color="${accent}"/></linearGradient><filter id="${id}s" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#6b4a5a" flood-opacity=".12"/></filter></defs>`;
    const commonLabel = labelSize ? `<rect x="30" y="48" width="60" height="19" rx="5" fill="rgba(255,255,255,.92)"/><text x="60" y="60.5" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Arial" font-size="${labelSize}" font-weight="800" fill="#142232">${esc(label)}</text><path d="M34 73h52" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/>` : '';
    let body = '';
    switch (kind) {
      case 'bottle': body = `<g filter="url(#${id}s)"><path d="M48 12h24v13l8 9v54c0 10-8 18-20 18s-20-8-20-18V34l8-9z" fill="url(#${id}g)"/><rect x="48" y="8" width="24" height="9" rx="3" fill="#d8e7f2"/><rect x="43" y="39" width="34" height="40" rx="9" fill="rgba(255,255,255,.88)"/>${commonLabel}<path d="M48 30c8 4 16 4 24 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/></g>`; break;
      case 'carton': body = `<g filter="url(#${id}s)"><path d="M38 20h43l8 13v69H34V30z" fill="url(#${id}g)"/><path d="M38 20l12-10h30l1 10z" fill="#eef4f7"/><path d="M81 20l8 13H49l-11-13z" fill="rgba(255,255,255,.42)"/>${commonLabel}</g>`; break;
      case 'cup': body = `<g filter="url(#${id}s)"><ellipse cx="60" cy="30" rx="34" ry="10" fill="#eff5f8"/><path d="M28 31h64l-7 62c-1 9-10 14-25 14s-24-5-25-14z" fill="url(#${id}g)"/><ellipse cx="60" cy="31" rx="31" ry="7" fill="#fff" fill-opacity=".8"/>${commonLabel}</g>`; break;
      case 'butter': body = `<g filter="url(#${id}s)" transform="rotate(-6 60 60)"><rect x="24" y="34" width="72" height="50" rx="9" fill="url(#${id}g)"/><path d="M24 42h72M30 34l10 50M90 34L78 84" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>${commonLabel}</g>`; break;
      case 'cheese': body = `<g filter="url(#${id}s)"><path d="M24 81L70 25l27 21-12 53H35z" fill="url(#${id}g)"/><circle cx="69" cy="52" r="5" fill="#f7cf55" fill-opacity=".85"/><circle cx="54" cy="72" r="4" fill="#f7cf55" fill-opacity=".85"/><circle cx="78" cy="79" r="6" fill="#f7cf55" fill-opacity=".85"/>${commonLabel}</g>`; break;
      case 'baguette': body = `<g filter="url(#${id}s)" transform="rotate(-14 60 60)"><rect x="13" y="47" width="94" height="30" rx="15" fill="#ca7a31"/><path d="M29 50l8 24M48 48l8 27M68 48l8 27M87 50l7 21" stroke="#f1c17a" stroke-width="4" stroke-linecap="round"/></g>`; break;
      case 'bread': body = `<g filter="url(#${id}s)"><path d="M23 43c0-14 12-24 29-24h17c17 0 28 10 28 24v49H23z" fill="#b66e35"/><path d="M29 44c0-10 9-18 24-18h15c13 0 22 7 22 18v39H29z" fill="#e2a968"/>${commonLabel}</g>`; break;
      case 'pastry': body = `<g filter="url(#${id}s)"><path d="M19 73c8-35 28-47 42-24 13-23 36-12 40 24-18-12-31-8-40 9-11-17-25-22-42-9z" fill="#d48a38"/><path d="M30 67c10-17 19-18 29 1M64 68c11-20 21-18 28-1" stroke="#f4c47b" stroke-width="6" fill="none" stroke-linecap="round"/></g>`; break;
      case 'wrap': body = `<g filter="url(#${id}s)"><circle cx="60" cy="61" r="41" fill="#e2c891"/><circle cx="60" cy="61" r="34" fill="#f1e0b5"/><path d="M39 43l43 37M35 67l36-36" stroke="${base}" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'meat': body = `<g filter="url(#${id}s)"><path d="M24 61c3-27 27-42 52-30 23 11 28 39 7 55-19 15-55 6-59-25z" fill="#b94752"/><path d="M37 58c7-15 24-22 39-14" stroke="#f2a5a7" stroke-width="7" stroke-linecap="round"/><circle cx="71" cy="68" r="9" fill="#f4d2bb"/></g>`; break;
      case 'poultry': body = `<g filter="url(#${id}s)"><ellipse cx="58" cy="64" rx="34" ry="25" fill="#d5a16d"/><path d="M82 57c10-2 19 2 21 10 2 7-4 13-14 13" stroke="#c38a52" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="31" cy="60" r="9" fill="#e8bf91"/></g>`; break;
      case 'slices': body = `<g filter="url(#${id}s)"><ellipse cx="50" cy="64" rx="29" ry="18" fill="#c84f59" transform="rotate(-16 50 64)"/><ellipse cx="70" cy="61" rx="29" ry="18" fill="#d76363" transform="rotate(12 70 61)"/><path d="M48 53l8 21M65 48l12 24" stroke="#f0a7a2" stroke-width="3"/></g>`; break;
      case 'fish': body = `<g filter="url(#${id}s)"><path d="M22 62c22-30 57-31 76-4-19 29-54 30-76 4z" fill="url(#${id}g)"/><path d="M97 58l16-14v30z" fill="${accent}"/><circle cx="42" cy="55" r="3" fill="#111d2b"/><path d="M54 53c11 6 20 7 30 3" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/></g>`; break;
      case 'shrimp': body = `<g filter="url(#${id}s)"><path d="M87 36c-32-13-58 7-57 33 1 23 23 34 44 23 14-7 19-24 8-35-9-9-26-7-32 3" fill="none" stroke="#ee7c62" stroke-width="14" stroke-linecap="round"/><path d="M87 36l16-9-4 17z" fill="#e95f50"/></g>`; break;
      case 'shell': body = `<g filter="url(#${id}s)"><path d="M28 79c0-28 13-48 32-48s32 20 32 48c-17 17-47 17-64 0z" fill="#393747"/><path d="M60 35v53M43 40l9 49M77 40l-9 49" stroke="#706b7e" stroke-width="4"/></g>`; break;
      case 'roundfood': body = `<g filter="url(#${id}s)"><circle cx="60" cy="61" r="42" fill="#d5a35e"/><circle cx="60" cy="61" r="35" fill="${base}"/><circle cx="45" cy="49" r="6" fill="${accent}"/><circle cx="72" cy="43" r="5" fill="#f4e09b"/><circle cx="70" cy="72" r="7" fill="#d84c43"/><path d="M60 27v68M27 61h66" stroke="#f6d59b" stroke-opacity=".45" stroke-width="3"/></g>`; break;
      case 'icecream': body = `<g filter="url(#${id}s)"><path d="M45 59h30L62 105z" fill="#d6a25e"/><circle cx="53" cy="51" r="18" fill="${base}"/><circle cx="70" cy="51" r="18" fill="${accent}"/><circle cx="61" cy="38" r="18" fill="#f2e3c5"/></g>`; break;
      case 'drink': body = `<g filter="url(#${id}s)"><path d="M47 13h26v15l7 10v53c0 9-7 15-20 15s-20-6-20-15V38l7-10z" fill="url(#${id}g)"/><rect x="47" y="8" width="26" height="9" rx="3" fill="#dae5ef"/>${commonLabel}</g>`; break;
      case 'wine': body = `<g filter="url(#${id}s)"><path d="M51 10h18v26l7 13v45c0 8-6 12-16 12s-16-4-16-12V49l7-13z" fill="url(#${id}g)"/><rect x="48" y="9" width="24" height="8" rx="2" fill="#c5b079"/>${commonLabel}</g>`; break;
      case 'can': body = `<g filter="url(#${id}s)"><ellipse cx="60" cy="24" rx="27" ry="8" fill="#dbe4e9"/><rect x="33" y="24" width="54" height="74" fill="url(#${id}g)"/><ellipse cx="60" cy="98" rx="27" ry="8" fill="#bac7ce"/>${commonLabel}</g>`; break;
      case 'condiment': body = `<g filter="url(#${id}s)"><path d="M48 20h24l5 18 4 7v50c0 8-8 12-21 12s-21-4-21-12V45l4-7z" fill="url(#${id}g)"/><rect x="46" y="14" width="28" height="10" rx="4" fill="#e6e9ec"/>${commonLabel}</g>`; break;
      case 'coffee': body = `<g filter="url(#${id}s)"><path d="M31 25h58l7 75H24z" fill="url(#${id}g)"/><path d="M34 25h52" stroke="#f0d9b5" stroke-width="6"/><circle cx="60" cy="59" r="14" fill="#5b3928"/><path d="M55 48c8 7 8 16 0 23" stroke="#c89d76" stroke-width="3" fill="none"/>${commonLabel}</g>`; break;
      case 'pods': body = `<g filter="url(#${id}s)"><ellipse cx="43" cy="58" rx="21" ry="15" fill="url(#${id}g)"/><ellipse cx="76" cy="61" rx="21" ry="15" fill="${accent}"/><ellipse cx="60" cy="43" rx="21" ry="15" fill="#d7b374"/><path d="M28 58h30M61 61h30M45 43h30" stroke="#fff" stroke-opacity=".4" stroke-width="3"/></g>`; break;
      case 'pouch': body = `<g filter="url(#${id}s)"><path d="M28 18h64l-5 88H33z" fill="url(#${id}g)"/><path d="M31 25h58" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><rect x="37" y="43" width="46" height="39" rx="7" fill="rgba(255,255,255,.88)"/>${commonLabel}</g>`; break;
      case 'bag': body = `<g filter="url(#${id}s)"><path d="M32 23h56l8 81H24z" fill="url(#${id}g)"/><path d="M35 23h50" stroke="#f1e4c9" stroke-width="6"/>${commonLabel}</g>`; break;
      case 'snack': body = `<g filter="url(#${id}s)"><path d="M28 16h64l-6 90H34z" fill="url(#${id}g)"/><path d="M31 23h58M34 96h52" stroke="#fff" stroke-opacity=".42" stroke-width="4"/><circle cx="60" cy="57" r="18" fill="#f1c86a"/>${commonLabel}</g>`; break;
      case 'treat': body = `<g filter="url(#${id}s)"><rect x="24" y="25" width="72" height="72" rx="12" fill="url(#${id}g)"/><circle cx="60" cy="58" r="18" fill="#9a5f37"/><circle cx="53" cy="52" r="3" fill="#5e3623"/><circle cx="68" cy="63" r="3" fill="#5e3623"/>${commonLabel}</g>`; break;
      case 'rolls': body = `<g filter="url(#${id}s)"><ellipse cx="40" cy="65" rx="22" ry="31" fill="#f8f9fa"/><ellipse cx="76" cy="65" rx="22" ry="31" fill="#eef1f4"/><circle cx="40" cy="65" r="8" fill="#c9d0d6"/><circle cx="76" cy="65" r="8" fill="#c9d0d6"/><path d="M28 46h24M64 46h24" stroke="#d8dee4" stroke-width="2"/></g>`; break;
      case 'pack': body = `<g filter="url(#${id}s)"><rect x="26" y="24" width="68" height="72" rx="12" fill="url(#${id}g)"/><rect x="34" y="34" width="52" height="48" rx="9" fill="rgba(255,255,255,.12)"/>${commonLabel}</g>`; break;
      case 'spray': body = `<g filter="url(#${id}s)"><path d="M46 39h32l5 12v44c0 8-8 12-21 12S41 103 41 95V51z" fill="url(#${id}g)"/><path d="M52 39V25h31l10 7-8 10H69" fill="#cbd7df"/><path d="M85 31h17" stroke="#e9eff3" stroke-width="6" stroke-linecap="round"/>${commonLabel}</g>`; break;
      case 'cleaner': body = `<g filter="url(#${id}s)"><path d="M46 14h28v17l8 12v51c0 9-8 13-22 13s-22-4-22-13V43l8-12z" fill="url(#${id}g)"/><rect x="47" y="10" width="26" height="9" rx="3" fill="#dae4e8"/>${commonLabel}</g>`; break;
      case 'tube': body = `<g filter="url(#${id}s)" transform="rotate(-9 60 60)"><path d="M35 23h50l-8 74H43z" fill="url(#${id}g)"/><rect x="42" y="94" width="36" height="10" rx="3" fill="#dce5eb"/>${commonLabel}</g>`; break;
      case 'brush': body = `<g filter="url(#${id}s)" transform="rotate(-18 60 60)"><rect x="53" y="28" width="14" height="76" rx="7" fill="url(#${id}g)"/><rect x="42" y="20" width="36" height="18" rx="7" fill="${accent}"/><path d="M46 18v-9M53 18v-9M60 18v-9M67 18v-9M74 18v-9" stroke="#e9f4f8" stroke-width="3"/></g>`; break;
      case 'sponge': body = `<g filter="url(#${id}s)"><rect x="24" y="39" width="72" height="43" rx="13" fill="url(#${id}g)"/><circle cx="39" cy="53" r="3" fill="#fff" fill-opacity=".42"/><circle cx="56" cy="66" r="4" fill="#fff" fill-opacity=".34"/><circle cx="78" cy="51" r="3" fill="#fff" fill-opacity=".38"/></g>`; break;
      case 'diaper': body = `<g filter="url(#${id}s)"><path d="M28 31h64l-7 67H35z" fill="#f5f7f9"/><path d="M28 31l18 20h28l18-20M35 98l16-22h18l16 22" fill="${base}" fill-opacity=".65"/>${commonLabel}</g>`; break;
      case 'petbag': body = `<g filter="url(#${id}s)"><path d="M29 19h62l5 87H24z" fill="url(#${id}g)"/><circle cx="60" cy="57" r="20" fill="rgba(255,255,255,.9)"/><circle cx="50" cy="51" r="6" fill="#26384a"/><circle cx="70" cy="51" r="6" fill="#26384a"/><path d="M51 69c6 5 12 5 18 0" stroke="#26384a" stroke-width="3" fill="none" stroke-linecap="round"/>${commonLabel}</g>`; break;
      case 'banana': body = `<g filter="url(#${id}s)"><path d="M24 45c8 33 37 48 69 29 10-6 17-14 20-24-23 23-51 29-71 10-8-8-11-14-18-15z" fill="${base}"/><path d="M28 45l-5-8M111 49l5-8" stroke="#7b6b27" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'longveg': body = `<g filter="url(#${id}s)" transform="rotate(-13 60 60)"><path d="M53 19h14l9 76c1 9-5 13-16 13s-17-4-16-13z" fill="${base}"/><path d="M54 20l-12-13M60 20V4M66 20L79 7" stroke="${accent}" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'cluster': body = `<g filter="url(#${id}s)"><path d="M61 19c-5 9-8 17-8 25" stroke="#5d7f39" stroke-width="5" fill="none"/><circle cx="50" cy="52" r="13" fill="${base}"/><circle cx="70" cy="52" r="13" fill="${base}"/><circle cx="41" cy="69" r="12" fill="${base}"/><circle cx="60" cy="69" r="13" fill="${base}"/><circle cx="79" cy="69" r="12" fill="${base}"/><circle cx="52" cy="85" r="11" fill="${base}"/><circle cx="69" cy="85" r="11" fill="${base}"/></g>`; break;
      case 'produce': body = `<g filter="url(#${id}s)"><path d="M60 24c-7-8-7-15-2-20" stroke="#5e7a34" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 18c10-7 19-6 26 1-10 4-18 5-26-1z" fill="#63a64b"/><path d="M27 61c0-25 14-39 33-39s33 14 33 39c0 27-16 43-33 43S27 88 27 61z" fill="${base}"/><ellipse cx="49" cy="43" rx="8" ry="12" fill="#fff" fill-opacity=".18"/></g>`; break;
      default: body = `<g filter="url(#${id}s)"><rect x="26" y="20" width="68" height="84" rx="12" fill="url(#${id}g)"/><path d="M34 30h52" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>${commonLabel}</g>`;
    }
    return `<svg class="product-svg ${compact ? 'is-compact' : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
  }

function sprite(product,compact=false){
  const fallback=premiumProductVisual(product,compact);
  const source=productImageSource(product?.name);
  const scaleStyle=window.COURSES_PRODUCT_IMAGES?.visualScaleStyle?.(source,compact)||'';
  return '<span class="sprite premium-sprite is-single-product-image '+(compact?'is-compact':'')+'" aria-hidden="true">'+
    '<img '+(scaleStyle?'style="'+scaleStyle+'" ':'')+'src="'+source+'" alt="" loading="eager" fetchpriority="'+(compact?'high':'auto')+'" decoding="sync" draggable="false" data-single-product-source="'+source+'">'+
    '<span class="sprite-fallback">'+fallback+'</span>'+
  '</span>';
}
function bindProductImageFallbacks(root){
  root?.querySelectorAll?.('.premium-sprite.is-single-product-image>img').forEach(image=>{
    if(image.dataset.productFallbackBound==='1')return;
    image.dataset.productFallbackBound='1';
    const fallback=()=>{
      image.hidden=true;
      image.parentElement?.classList.add('is-fallback');
    };
    image.addEventListener('error',fallback,{once:true});
    if(image.complete&&image.naturalWidth===0)fallback();
  });
}

function usageSave(){saveJson(STORAGE.usage,state.usage)}
function recordUsage(name){const key=norm(name);const old=state.usage[key]||{count:0,lastAt:0};const now=Date.now();state.usage[key]={...old,count:Number(old.count||0)+1,lastAt:now,manualCount:Number(old.manualCount||0)+1,manualLastAt:now};usageSave();requestFavoritesSync()}
// L'ancien compteur mélangeait les plats et les ajouts directs : ne pas le convertir en fréquence manuelle.
// Fréquence manuelle d'un produit : cet appareil + les autres appareils partagés via Home Assistant.
function manualUsage(name){
  const key=norm(name),own=state.usage[key];
  let count=Math.max(0,Number(own?.manualCount)||0),lastAt=count?Number(own?.manualLastAt)||0:0;
  if(!state.family&&!state.demo)Object.values(favoritesRemote()).forEach(device=>{
    const entry=device?.[key];
    if(!entry)return;
    count+=entry.n;lastAt=Math.max(lastAt,entry.at);
  });
  return {count,lastAt};
}
function hasManualUsage(name){return manualUsage(name).count>0}

/* Favoris partagés entre appareils (compte administrateur Home Assistant).
   Chaque appareil publie ses seuls ajouts manuels dans un article qui lui est propre de la liste
   auxiliaire `todo.courses_demandes` (comme l'historique d'achats) : aucun conflit d'écriture, et
   les compteurs se cumulent. Les compteurs locaux existants (manualCount) sont repris tels quels à
   la première synchronisation. Mise à jour par l'abonnement WebSocket, sans polling. Le mode famille
   garde son partage Supabase ; le mode test ne publie rien. */
const SHARED_TODO=window.COURSES_SHARED_TODO;
const FAVORITES_SHARED_PREFIX='courses-favorites-v1:';
const FAVORITES_DEVICE_KEY='courses-favorites-device-v1';
const FAVORITES_REMOTE_KEY='courses-favorites-remote-v1';
const FAVORITES_MAX_PRODUCTS=250;
const FAVORITES_DEVICE_RE=/^[0-9a-f]{24}$/;
let favoritesRemoteCache=null;
function favoritesDeviceId(){
  let id=String(localStorage.getItem(FAVORITES_DEVICE_KEY)||'');
  if(!FAVORITES_DEVICE_RE.test(id)){id=secureRandomToken(12);localStorage.setItem(FAVORITES_DEVICE_KEY,id)}
  return id;
}
function favoritesRemote(){
  if(!favoritesRemoteCache){
    const saved=loadJson(FAVORITES_REMOTE_KEY,{});
    favoritesRemoteCache=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
  }
  return favoritesRemoteCache;
}
// Contrôle strict des données relues : seuls des produits du catalogue et des compteurs bornés.
function favoritesCounts(raw){
  const out={};
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
  Object.entries(raw).slice(0,FAVORITES_MAX_PRODUCTS*2).forEach(([key,value])=>{
    const n=Math.floor(Number(value?.n)),at=Number(value?.at)||0;
    if(!BY_NAME.has(key)||!Number.isFinite(n)||n<1)return;
    out[key]={n:Math.min(n,100000),at:Math.max(0,Math.min(at,Date.now()+86400000))};
  });
  return out;
}
function ownFavoritesCounts(){
  const entries=Object.entries(state.usage||{})
    .filter(([key,value])=>BY_NAME.has(key)&&Number(value?.manualCount)>0)
    .map(([key,value])=>[key,{n:Math.floor(Number(value.manualCount)),at:Number(value.manualLastAt)||0}])
    .sort((a,b)=>b[1].n-a[1].n||b[1].at-a[1].at)
    .slice(0,FAVORITES_MAX_PRODUCTS);
  return Object.fromEntries(entries);
}
function decodeFavoritesRow(row){
  const payload=SHARED_TODO.payload(row,FAVORITES_SHARED_PREFIX);
  if(!payload||!FAVORITES_DEVICE_RE.test(String(payload.device||'')))return null;
  return {device:payload.device,counts:favoritesCounts(payload.counts),item:String(row.uid||row.summary||'')};
}
function favoritesDescription(device,counts){
  return FAVORITES_SHARED_PREFIX+JSON.stringify({v:1,device,counts});
}
function favoritesChanged(){
  if(state.category==='Favoris')renderProducts();
}
async function performFavoritesSync(){
  if(!SHARED_TODO.connected())return;
  const items=await SHARED_TODO.read();
  if(!SHARED_TODO.connected())return;
  await syncSharedPreferences(items).catch(error=>console.warn('courses-app: préférences Home Assistant',error));
  if(!SHARED_TODO.connected())return;
  const device=favoritesDeviceId();
  const rows=items.map(decodeFavoritesRow).filter(Boolean);
  const own=rows.filter(row=>row.device===device);
  // Reprise : un compteur de cet appareil déjà publié ne recule jamais.
  let localChanged=false;
  own.forEach(row=>Object.entries(row.counts).forEach(([key,entry])=>{
    const old=state.usage[key]||{count:0,lastAt:0};
    if(Number(old.manualCount||0)>=entry.n)return;
    state.usage[key]={...old,manualCount:entry.n,manualLastAt:Math.max(Number(old.manualLastAt)||0,entry.at)};
    localChanged=true;
  }));
  if(localChanged)usageSave();
  const remote={};
  rows.filter(row=>row.device!==device).forEach(row=>{
    const merged=remote[row.device]||{};
    Object.entries(row.counts).forEach(([key,entry])=>{
      const old=merged[key];
      merged[key]=old?{n:Math.max(old.n,entry.n),at:Math.max(old.at,entry.at)}:entry;
    });
    remote[row.device]=merged;
  });
  const remoteChanged=JSON.stringify(remote)!==JSON.stringify(favoritesRemote());
  if(remoteChanged){favoritesRemoteCache=remote;saveJson(FAVORITES_REMOTE_KEY,remote)}
  if(localChanged||remoteChanged)favoritesChanged();
  const counts=ownFavoritesCounts();
  if(!Object.keys(counts).length&&!own.length)return;
  const description=favoritesDescription(device,counts);
  const [primary,...duplicates]=own;
  for(const row of duplicates){
    if(!SHARED_TODO.connected())return;
    if(row.item)await SHARED_TODO.write('remove_item',{item:row.item});
  }
  if(!SHARED_TODO.connected())return;
  if(!primary){
    await SHARED_TODO.write('add_item',{item:'Favoris : '+device.slice(0,8),description});
  }else if(favoritesDescription(device,primary.counts)!==description){
    if(!primary.item)throw new Error('Identifiant favoris indisponible');
    await SHARED_TODO.write('update_item',{item:primary.item,description});
  }
}
// Connexion, abonnement et file d'attente communs aux modules de la liste auxiliaire : js/core/shared-todo.js.
const sharedFavorites=SHARED_TODO.createChannel({label:'favoris',sync:performFavoritesSync});
const requestFavoritesSync=()=>sharedFavorites.request();
const connectFavoritesShared=()=>sharedFavorites.connectQuietly();
/* Préférences du compte administrateur partagées entre ses appareils (Réglages › Préférences).
   Un seul article « Préférences » de `todo.courses_demandes` porte la dernière version enregistrée,
   horodatée : la plus récente l'emporte, sur cet appareil comme dans Home Assistant. Même passage que
   les favoris (abonnement WebSocket, sans polling). Une préférence jamais enregistrée sur un appareil
   (horodatage absent) ne remplace pas celle du compte. Le mode famille passe par Supabase. */
const PREFERENCES_SHARED_PREFIX='courses-account-preferences-v1:';
const PREFERENCES_SHARED_LABEL='Préférences';
function decodePreferencesRow(row){
  const payload=SHARED_TODO.payload(row,PREFERENCES_SHARED_PREFIX);
  const at=Math.floor(Number(payload?.at));
  if(!payload||!Number.isFinite(at)||at<=0||!payload.prefs||typeof payload.prefs!=='object'||Array.isArray(payload.prefs))return null;
  return {at:Math.min(at,Date.now()+86400000),prefs:PREFERENCES.normalize(payload.prefs),item:String(row.uid||row.summary||'')};
}
function preferencesDescription(prefs,at){
  return PREFERENCES_SHARED_PREFIX+JSON.stringify({v:1,at,prefs:PREFERENCES.normalize(prefs)});
}
async function syncSharedPreferences(items){
  const [latest,...duplicates]=items.map(decodePreferencesRow).filter(Boolean).sort((a,b)=>b.at-a.at);
  const localAt=PREFERENCES.updatedAt();
  if(latest&&latest.at>localAt)PREFERENCES.adopt(latest.prefs,latest.at);
  for(const row of duplicates){
    if(!SHARED_TODO.connected())return;
    if(row.item)await SHARED_TODO.write('remove_item',{item:row.item});
  }
  if(!SHARED_TODO.connected()||!localAt||(latest&&latest.at>=localAt))return;
  const description=preferencesDescription(PREFERENCES.read(),localAt);
  if(!latest){
    await SHARED_TODO.write('add_item',{item:PREFERENCES_SHARED_LABEL,description});
  }else{
    if(!latest.item)throw new Error('Identifiant préférences indisponible');
    await SHARED_TODO.write('update_item',{item:latest.item,description});
  }
}
/* « À racheter » (js/catalog/repurchase-soon.js) : produits dont le rythme d'achat réel est atteint à la
   prochaine course. Ils remontent en tête de Favoris avec la mention « À racheter ». */
let repurchaseDue=new Set();
function dueProducts(){
  const items=window.COURSES_REPURCHASE_SOON?.suggestions?.()||[];
  const products=unique(items.filter(item=>hasManualUsage(item.name)).map(item=>BY_NAME.get(norm(item.name))).filter(Boolean));
  repurchaseDue=new Set(products.map(product=>norm(product.name)));
  return products;
}
function favorites(){
  const due=dueProducts();
  const curated=FAVORITES.map(n=>BY_NAME.get(norm(n))).filter(Boolean);
  const ranked=state.preferences.smartFavorites
    ?[...new Set([...Object.keys(state.usage),...(!state.family&&!state.demo?Object.values(favoritesRemote()).flatMap(Object.keys):[])])]
      .filter(key=>BY_NAME.has(key)&&hasManualUsage(key)).map(key=>[key,manualUsage(key)])
      .sort((a,b)=>b[1].count-a[1].count||b[1].lastAt-a[1].lastAt).map(([key])=>BY_NAME.get(key))
    :[];
  const out=[],seen=new Set(repurchaseDue);
  [...ranked,...curated].forEach(p=>{const k=norm(p?.name);if(!p||!k||seen.has(k)||out.length>=12)return;seen.add(k);out.push(p)});
  return [...due,...out];
}
// Repère « À racheter » sur les cartes de Favoris (hors recherche). Le texte de la ligne sous le nom
// (« À racheter » ou la sous-catégorie) est écrit par js/catalog/catalog-quantities.js, propriétaire de cette ligne.
function syncDueMarks(){
  const active=state.category==='Favoris'&&!String(state.productQuery||'').trim();
  productCardCache.forEach((card,key)=>card.classList.toggle('is-due',active&&repurchaseDue.has(key)));
}
// Pastille du chip Favoris : nombre de produits à racheter.
function syncFavoritesBadge(){
  const chip=$('#categories .cat[data-category="Favoris"]');
  if(!chip)return;
  let badge=chip.querySelector('.cat-count');
  if(!badge){badge=document.createElement('i');badge.className='cat-count';badge.setAttribute('aria-hidden','true');chip.appendChild(badge)}
  const count=(window.COURSES_REPURCHASE_SOON?.suggestions?.()||[]).length;
  badge.textContent=count>99?'99+':String(count);
  badge.hidden=count===0;
  chip.setAttribute('aria-label',count?'Favoris, '+count+' à racheter':'Favoris');
}
document.addEventListener('courses:repurchase-changed',()=>{
  syncFavoritesBadge();
  if(state.category==='Favoris')renderProducts();
});
function unique(products){const seen=new Set();return products.filter(p=>{const k=norm(p.name);if(!k||seen.has(k))return false;seen.add(k);return true})}
const sortProductsAlpha=products=>[...products].sort((a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'}));
function visibleProducts(){
  const needle=norm(state.productQuery);
  let products;
  if(needle){
    const tokens=needle.split(' ').filter(Boolean);
    products=unique(ALL).map(product=>{
      const name=norm(product.name),category=norm(product.category),sub=norm(product.sub),hay=name+' '+category+' '+sub;
      if(!tokens.every(t=>hay.includes(t)))return null;
      let score=0;if(name===needle)score+=100;if(name.startsWith(needle))score+=60;if(name.includes(needle))score+=35;
      tokens.forEach(t=>{if(name.split(' ').some(w=>w.startsWith(t)))score+=14;else if(name.includes(t))score+=8;else if(sub.includes(t))score+=3});
      return {product,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score||a.product.name.localeCompare(b.product.name,'fr')).map(x=>x.product);
  }else if(state.category==='Favoris'){
    products=favorites();
  }else{
    const subs=GROUPS[state.category]||{};
    products=sortProductsAlpha(unique(Object.entries(subs).flatMap(([sub,names])=>names.map(name=>({name,category:state.category,sub})))));
  }
  if(state.preferences.hideAdded){
    const selected=selectedSet();
    products=products.filter(product=>!selected.has(norm(product.name)));
  }
  return products;
}
function itemSummary(item){return String(item?.summary??item?.name??item?.item??'').trim()}
function itemUid(item){return String(item?.uid??item?.id??item?.item_id??'').trim()}
function isPendingItem(item){return String(item?.status||'needs_action')!=='completed'}
function activeGroups(){
  const groups=new Map();
  state.items.filter(isPendingItem).forEach(item=>{
    const summary=itemSummary(item)||'Article';
    const key=norm(summary)||summary;
    if(!groups.has(key))groups.set(key,{summary,count:0,uids:[]});
    const group=groups.get(key);group.count++;
    const uid=itemUid(item);if(uid)group.uids.push(uid);
  });
  return [...groups.values()];
}
function sortedGroups(groups){
  const rows=[...groups];
  if(state.preferences.listSort==='alpha')return rows.sort((a,b)=>a.summary.localeCompare(b.summary,'fr',{sensitivity:'base'}));
  if(state.preferences.listSort==='category'){
    return rows.map((group,index)=>({group,index})).sort((a,b)=>{
      const productA=catalogProductFor(a.group.summary),productB=catalogProductFor(b.group.summary);
      const categoryA=CATALOG_CATEGORY_ORDER.indexOf(productA?.category),categoryB=CATALOG_CATEGORY_ORDER.indexOf(productB?.category);
      const rankA=categoryA>=0&&productA?.category!=='Favoris'?categoryA:999;
      const rankB=categoryB>=0&&productB?.category!=='Favoris'?categoryB:999;
      return rankA-rankB||a.index-b.index;
    }).map(entry=>entry.group);
  }
  return rows;
}
function visibleListGroups(groups=activeGroups()){
  const needle=norm(state.listQuery),category=state.listCategoryFilter;
  return groups.filter(group=>{
    if(needle&&!norm(group.summary).includes(needle))return false;
    if(category==='Toutes')return true;
    return catalogProductFor(group.summary)?.category===category;
  });
}
function selectedSet(){return new Set(activeGroups().map(g=>norm(g.summary)))}

function status(kind,title,detail=''){
  const el=$('#status');el.className='status '+kind;
  el.innerHTML='<span></span><div><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></div>';
  renderSettingsPage();
  document.dispatchEvent(new CustomEvent('courses:status-changed',{detail:{kind,title,detail}}));
}
function toast(message){window.CoursesHaptics?.forMessage(message);const el=$('#toast');el.textContent=message;el.classList.add('is-visible');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('is-visible'),1700)}
// Quantité affichée dans Ma liste au moment de l'achat (« 1,25 kg », « 40 cl », « 12 œufs »),
// lue avant le retrait de l'article : l'historique des courses la conserve telle quelle.
function purchaseAmountLabel(name){
  try{
    const text=String(window.COURSES_QUANTITIES?.getShoppingAmount?.(name)||'').trim();
    return text&&text!=='Quantité à vérifier'?text:'';
  }catch(_){return ''}
}
// Un achat porte un identifiant unique et l'heure du coché : l'historique des tickets et le service
// famille (achats du serveur, renvoyés après une coupure) le reconnaissent sans le compter deux fois.
function purchaseId(){
  if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
  const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
function publishPurchaseSettled(name,quantity,queued=false,amount='',uids=[]){
  const item=String(name||'').trim();
  if(!item)return;
  document.dispatchEvent(new CustomEvent('courses:purchase-settled',{detail:{
    id:purchaseId(),
    at:Date.now(),
    name:item,
    quantity:Math.max(1,Number(quantity)||1),
    queued:Boolean(queued),
    amount:String(amount||''),
    uids:(Array.isArray(uids)?uids:[]).map(String).filter(Boolean)
  }}));
}
function clearDialogFeedback(target){
  if(!target)return;
  clearTimeout(target._t);
  target.textContent='';
  target.classList.remove('is-visible','is-error');
}
function setDialogFeedback(target,message,kind='success'){
  if(!target)return;
  if(message)window.CoursesHaptics?.forMessage(message,kind==='error'?'error':'save');
  clearTimeout(target._t);
  target.textContent=String(message||'');
  target.classList.toggle('is-error',kind==='error');
  target.classList.add('is-visible');
  target._t=setTimeout(()=>clearDialogFeedback(target),3000);
}
function refreshVisualLock(){
  const blocked=UI.securityOverlay.classList.contains('is-visible');
  const app=$('#app'),changed=app.classList.contains('is-locked')!==blocked;
  app.classList.toggle('is-locked',blocked);
  if(changed)document.dispatchEvent(new CustomEvent('courses:lock-changed',{detail:{locked:blocked}}));
}
/* Compte mémorisé sur l'appareil après la première connexion (aucun secret). */
function rememberedAccount(){const value=loadJson(STORAGE.account,null);return value&&typeof value.id==='string'?value:null}
function rememberAccount(id,kind){saveJson(STORAGE.account,{id:String(id||''),kind})}
function forgetAccount(){deleteKey(STORAGE.account)}
function normalizeIdentifier(value){return String(value||'').trim().toLowerCase()}
async function sha256Hex(text){
  const digest=await crypto.subtle.digest('SHA-256',UTF8.encode(text));
  return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function isAdminIdentifier(value){
  const id=normalizeIdentifier(value);
  return !!id&&await sha256Hex(id)===ADMIN_IDENTIFIER_SHA256;
}
/* Page d'accueil unique : la tuile « Accès privé » avec Identifiant + Mot de passe. */
function showLogin(message=''){
  showSecurity('login');
  UI.securityError.textContent=message;
}

function syncCategorySelection(){
  const el=$('#categories');
  if(!el)return;
  // Une recherche couvre tout le catalogue : aucune catégorie n'apparaît sélectionnée pendant la recherche.
  const searching=!!String(state.productQuery||'').trim();
  el.querySelectorAll('.cat').forEach(button=>{
    button.classList.toggle('is-active',!searching&&(button.dataset.category||DEFAULT_CATALOG_CATEGORY)===state.category);
  });
}
function selectCategory(category){
  const next=category||DEFAULT_CATALOG_CATEGORY;
  if(state.category===next&&!state.productQuery)return;
  state.category=next;
  state.productQuery='';
  UI.productSearch.value='';
  syncCategorySelection();
  renderProducts();
}
function renderCategories(){
  const el=$('#categories');
  if(!el||!$('#catalogView')?.classList.contains('is-active'))return;
  if(el.childElementCount!==CATALOG_CATEGORY_ORDER.length){
    el.innerHTML=CATALOG_CATEGORY_ORDER.map(category=>'<button type="button" class="cat" data-category="'+esc(category)+'"><span class="cat-label">'+esc(CATEGORY_META[category].label)+'</span></button>').join('');
    el.querySelectorAll('.cat').forEach(button=>button.onclick=()=>selectCategory(button.dataset.category||DEFAULT_CATALOG_CATEGORY));
  }
  syncCategorySelection();
  syncFavoritesBadge();
}
const productCardCache=new Map();
let productGridReady=false;
let productEmptyState=null;
function updateProductCardQuantity(card,name,quantity){
  const value=Math.max(0,Number(quantity)||0),active=value>0;
  // Poids saisi au sélecteur : le badge affiche ce poids quand il est la seule quantité du produit.
  const measured=active?manualGramsState(name):{grams:0,items:0};
  const weighed=measured.grams>0&&measured.items===value;
  card.dataset.quantity=String(value);
  card.classList.toggle('is-selected',active);
  const badge=card.querySelector('.badge');
  if(badge){
    if(weighed){
      // Badge rond sur deux lignes : la valeur puis l'unité (« 1,25 » / « kg », « 350 » / « g »).
      const [amount,unit]=formatManualGrams(name,measured.grams).split(' ');
      // Mot long (« tranches », « galettes ») : resserré pour tenir dans le rond de 36 px.
      badge.innerHTML='<span class="badge-amount">'+esc(amount)+'</span><span class="badge-unit'+((unit||'').length>6?' is-long':'')+'">'+esc(unit||'g')+'</span>';
    }else badge.textContent=active?String(value):'+';
    badge.classList.toggle('is-measured',weighed);
    const noun=manualUnitConfig(name)?.noun;
    badge.setAttribute('aria-label',weighed?'Modifier '+noun+' de '+name+'. '+formatManualGrams(name,measured.grams):
      manualOpensOnTap(name)?'Choisir le nombre de '+name+'. Quantité '+value:
      'Ajouter une unité de '+name+'. Quantité '+value+(noun?'. Appui long pour choisir '+noun:''));
  }
  const media=card.querySelector('.media');
  if(media){
    media.disabled=!active;
    media.setAttribute('aria-label',active?'Retirer une unité de '+name+'. Quantité '+value:'Aucune unité de '+name+' à retirer');
  }
}
function productCard(product){
  const key=norm(product.name);
  let card=productCardCache.get(key);
  if(card)return card;
  card=document.createElement('div');
  card.className='product';
  card.dataset.name=product.name;
  card.innerHTML=
    '<button type="button" class="badge"></button>'+
    '<button type="button" class="media">'+sprite(product)+'</button>'+
    '<span class="product-copy"><span class="pname">'+esc(productDisplayName(product.name))+'</span><small class="pcat">'+esc(product.sub||product.category)+'</small></span>';
  bindProductImageFallbacks(card);
  const add=card.querySelector('.badge');if(add)bindProductQuantityBadge(card,add,product.name);
  const remove=card.querySelector('.media');if(remove)remove.onclick=()=>queueCatalogQuantityChange(product.name,-1);
  productCardCache.set(key,card);
  return card;
}
/* Sélecteur de quantité du Catalogue : un tap sur + ajoute une unité (compteur par défaut, pour tous les produits).
   Seuls les produits dont COURSES_QUANTITIES.getManualEntryUnit renvoie une unité de MANUAL_UNITS ouvrent, par appui long,
   un sélecteur − / + dans la carte : poids par 50 g (produits au poids), volume par 10 cl (crèmes),
   nombre par 1 (unité 'piece' : œufs, tranches, pains, wraps, galettes ; mot donné par getManualCountLabel).
   Œufs seulement (getManualOpensOnTap) : un tap ouvre le même sélecteur, au nombre d'œufs.
   La valeur se tape aussi au clavier (en g ou en cl) et s'enregistre par setManualGrams, dans l'unité de base (g ou ml).
   Départ : quantité déjà saisie, sinon unités ajoutées × référence, sinon référence (getManualStartGrams : 0 g pour le poids). */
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
let productQuantityEditor=null;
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
    if(manualEntryUnit(name)!=='unit'&&manualGramsState(name).grams>0){openProductQuantityEditor(card,name);return}
    void queueCatalogQuantityChange(name,1);
  };
}
// Étincelles de l'ouverture (effet 5B) : décor seul, ignoré par les lecteurs d'écran.
const PRODUCT_EDITOR_SPARKS=[[-70,6,0],[-52,-34,.04],[-18,-46,.02],[22,-30,.07],[30,12,.03],[-40,52,.06],[-88,70,.09],[6,60,.05]];
function productEditorSparks(){
  return '<span class="product-quantity-sparks" aria-hidden="true">'+PRODUCT_EDITOR_SPARKS.map(([x,y,delay],index)=>
    '<i style="--spark-x:'+x+'px;--spark-y:'+y+'px;--spark-delay:'+delay+'s'+(index%2?';font-size:9px':'')+'">✦</i>').join('')+'</span>';
}
function openProductQuantityEditor(card,name){
  const config=manualUnitConfig(name);
  if(state.locked||!card.isConnected||!config)return;
  closeProductQuantityEditor({commit:true});
  // L'appui long a pu laisser une sélection de texte iOS : le premier toucher du chiffre ne servait
  // alors qu'à l'effacer et il fallait toucher deux fois pour ouvrir le clavier.
  try{window.getSelection?.()?.removeAllRanges()}catch{}
  const grams=manualGramsState(name).grams;
  const count=catalogQuantityForDisplay(name);
  const reference=manualStartGrams(name);
  const editor=document.createElement('div');
  editor.className='product-quantity-editor';
  editor.setAttribute('role','group');
  const noun=config.noun.replace(/^l[ea] /,'');
  editor.setAttribute('aria-label',noun.charAt(0).toUpperCase()+noun.slice(1)+' de '+name);
  editor.innerHTML=productEditorSparks()+
    '<span class="product-quantity-name">'+esc(productDisplayName(name))+'</span>'+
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
  void setManualGrams(session.name,session.value);
}
function notifyProductsUpdated(){
  document.dispatchEvent(new CustomEvent('courses:products-updated'));
}
function ensureProductGrid(el,quantities){
  if(productGridReady)return;
  const fragment=document.createDocumentFragment();
  sortProductsAlpha(unique(ALL)).forEach(product=>{
    const card=productCard(product);
    updateProductCardQuantity(card,product.name,catalogQuantityForDisplay(product.name,quantities.get(norm(product.name))||0));
    fragment.appendChild(card);
  });
  productEmptyState=document.createElement('div');
  productEmptyState.className='empty is-wide catalog-search-empty';
  productEmptyState.hidden=true;
  fragment.appendChild(productEmptyState);
  el.replaceChildren(fragment);
  productGridReady=true;
}
/* Recherche sans résultat : raccourci vers Catalogue des produits › Ajout, nom déjà rempli
   (js/catalog/missing-products-dishes.js, COURSES_MISSING_ADD.openWith). Partagé avec les plats (js/catalog/dishes-ui.js). */
function renderCatalogRequestEmpty(target,type,query,fallback){
  const name=String(query||'').trim();
  if(!name||!window.COURSES_MISSING_ADD?.openWith){target.textContent=fallback;return}
  const label=type==='dishes'?'plat':'produit';
  target.innerHTML='<p class="catalog-request-empty-text">Aucun '+label+' « '+esc(name)+' »</p>'+
    '<button type="button" class="catalog-request-cta"><span aria-hidden="true">＋</span><span>Ajouter ce '+label+'</span></button>';
  target.querySelector('.catalog-request-cta').onclick=()=>{
    window.COURSES_MISSING_ADD.openWith({type,name});
    clearCatalogSearch();
  };
}
window.COURSES_CATALOG_REQUEST_EMPTY=renderCatalogRequestEmpty;
// Vide la recherche (après « Demander au catalogue »).
function clearCatalogSearch(){
  if(!UI.productSearch.value&&!state.productQuery)return;
  UI.productSearch.value='';
  UI.productSearch.dispatchEvent(new Event('input',{bubbles:true}));
}
function syncProductGrid(products,quantities){
  const ranks=new Map(products.map((product,index)=>[norm(product.name),index]));
  const ranked=new Array(products.length);
  productCardCache.forEach((card,key)=>{
    const rank=ranks.get(key),visible=rank!==undefined;
    card.hidden=!visible;
    card.style.order=visible?String(rank):'';
    if(!visible)return;
    ranked[rank]=card;
    const name=card.dataset.name||'';
    updateProductCardQuantity(card,name,catalogQuantityForDisplay(name,quantities.get(key)||0));
  });
  if(productEmptyState){
    productEmptyState.hidden=products.length!==0;
    productEmptyState.style.order=String(products.length);
    if(!products.length)renderCatalogRequestEmpty(productEmptyState,'products',state.productQuery,'Aucun produit ne correspond à cette recherche.');
  }
  catalogRankedCards=ranked.filter(Boolean);
  if(catalogTailDeferred)applyCatalogTailDeferral();
}
/* v592 — ouverture du Catalogue : à la sortie de l'onglet, seules les premières cartes restent
   posées dans la page. À l'ouverture, le navigateur ne met en page que ces cartes ; le reste de
   la grille est reposé par petits lots sous l'écran, une fois la pastille arrivée. Aucune carte
   visible ne change : l'ordre et le contenu sont ceux de la grille complète. */
const CATALOG_HEAD_CARDS=24;
const CATALOG_TAIL_CHUNK=24;
let catalogRankedCards=[];
let catalogTailDeferred=false;
let catalogTailCursor=CATALOG_HEAD_CARDS;
let catalogTailFrame=0;
let catalogLastView='';
function applyCatalogTailDeferral(){
  const tail=new Set(catalogRankedCards.slice(CATALOG_HEAD_CARDS));
  productCardCache.forEach(card=>{
    const defer=tail.has(card);
    if(card.classList.contains('is-deferred')!==defer)card.classList.toggle('is-deferred',defer);
  });
  catalogTailCursor=CATALOG_HEAD_CARDS;
}
function armCatalogTail(){
  if(!productGridReady||catalogRankedCards.length<=CATALOG_HEAD_CARDS)return;
  const scroller=document.getElementById('products');
  // Un défilement déjà avancé garde la grille entière : sa position ne doit pas bouger.
  if(!scroller||scroller.scrollTop>120)return;
  catalogTailDeferred=true;
  applyCatalogTailDeferral();
}
function revealCatalogTail(){
  if(!catalogTailDeferred)return;
  if(catalogTailFrame)cancelAnimationFrame(catalogTailFrame);
  const step=()=>{
    catalogTailFrame=0;
    if(!catalogTailDeferred||state.view!=='catalog')return;
    let revealed=0;
    while(catalogTailCursor<catalogRankedCards.length&&revealed<CATALOG_TAIL_CHUNK){
      catalogRankedCards[catalogTailCursor++].classList.remove('is-deferred');
      revealed+=1;
    }
    if(catalogTailCursor<catalogRankedCards.length){
      catalogTailFrame=requestAnimationFrame(step);
      return;
    }
    catalogTailDeferred=false;
    notifyProductsUpdated();
  };
  catalogTailFrame=requestAnimationFrame(step);
}
document.addEventListener('courses:view-changed',event=>{
  const view=event.detail?.view;
  const previous=catalogLastView;
  catalogLastView=view;
  if(view==='catalog'){
    if(catalogTailDeferred)afterNavSettle(revealCatalogTail);
  }else if(previous==='catalog'){
    // Après l'arrivée de la pastille : ne rien ajouter à sa course.
    afterNavSettle(()=>{if(catalogLastView!=='catalog')armCatalogTail()});
  }
});
function afterNavSettle(callback){
  const nav=window.COURSES_BOTTOM_NAV;
  if(typeof nav?.afterSettle==='function')nav.afterSettle(callback);
  else requestAnimationFrame(callback);
}
// Première ouverture : les cartes sont préparées au repos, par lots, bien avant le premier affichage.
let catalogWarmStarted=false;
function warmCatalogGrid(){
  if(catalogWarmStarted||productGridReady)return;
  catalogWarmStarted=true;
  const products=sortProductsAlpha(unique(ALL));
  let index=0;
  const finish=()=>{
    if(productGridReady)return;
    const el=document.getElementById('products');
    if(!el)return;
    const quantities=new Map(activeGroups().map(group=>[norm(group.summary),group.count]));
    ensureProductGrid(el,quantities);
    const warmProducts=visibleProducts();
    syncProductGrid(warmProducts,quantities);
    updateProductCount(warmProducts);
    notifyProductsUpdated();
    if(state.view!=='catalog')armCatalogTail();
  };
  const run=deadline=>{
    const started=performance.now();
    while(index<products.length&&(deadline?.timeRemaining?.()>6||performance.now()-started<8)){
      productCard(products[index++]);
    }
    if(index<products.length){schedule();return}
    // Le catalogue a pu être ouvert entre-temps : rien à refaire, la grille s'est construite seule.
    finish();
  };
  const schedule=()=>{
    if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:1500});
    else setTimeout(run,60);
  };
  schedule();
}
document.addEventListener('courses:catalog-products-ready',warmCatalogGrid);
if(window.COURSES_CATALOG_PRODUCTS_READY)warmCatalogGrid();
function updateProductCount(products=visibleProducts()){
  const count=$('#productCount');
  if(!count)return;
  const text=products.length+' produit'+(products.length>1?'s':'');
  if(count.textContent!==text)count.textContent=text;
}
function renderProducts(){
  const el=$('#products');
  if(!el||!$('#catalogView')?.classList.contains('is-active'))return;
  const products=visibleProducts();
  const quantities=new Map(activeGroups().map(group=>[norm(group.summary),group.count]));
  ensureProductGrid(el,quantities);
  syncProductGrid(products,quantities);
  syncDueMarks();
  updateProductCount(products);
  notifyProductsUpdated();
}
function setProductQuantity(name,quantity){
  const key=norm(name);
  const card=[...document.querySelectorAll('#products .product')].find(entry=>norm(entry.dataset.name)===key);
  if(!card)return;
  updateProductCardQuantity(card,name,quantity);
  notifyProductsUpdated();
}
const catalogQuantityQueue=new Map();
function catalogQuantityForDisplay(name,confirmed=productQuantity(name)){
  const task=catalogQuantityQueue.get(norm(name));
  return task?task.target:confirmed;
}
function queueCatalogQuantityChange(name,delta){
  const item=String(name||'').trim(),step=Math.sign(Number(delta)||0);
  if(!item||!step||state.locked)return Promise.resolve();
  const key=norm(item),existing=catalogQuantityQueue.get(key);
  const current=existing?existing.target:productQuantity(item);
  const target=Math.max(0,Math.min(100,current+step));
  if(target===current)return existing?.promise||Promise.resolve();
  clearTimeout(state.listRefreshTimer);
  state.listRefreshTimer=null;
  const task=existing||{name:item,target:current,processing:false,promise:null};
  task.target=target;
  catalogQuantityQueue.set(key,task);
  setProductQuantity(item,target);
  if(!task.processing)task.promise=flushCatalogQuantityQueue(key,task);
  return task.promise;
}
async function flushCatalogQuantityQueue(key,task){
  task.processing=true;
  try{
    while(catalogQuantityQueue.get(key)===task&&!state.locked){
      const confirmed=productQuantity(task.name),target=task.target;
      if(confirmed===target)break;
      if(confirmed<target)await incrementProduct(task.name,{deferRefresh:true});
      else await decrementProduct(task.name,{deferRefresh:true});
      const next=productQuantity(task.name);
      setProductQuantity(task.name,task.target);
      if(next===confirmed)break;
    }
  }finally{
    task.processing=false;
    if(catalogQuantityQueue.get(key)===task){
      catalogQuantityQueue.delete(key);
      setProductQuantity(task.name,productQuantity(task.name));
      if(!catalogQuantityQueue.size&&!state.locked)scheduleListRefresh();
    }
  }
}
let listChangeSignature=null;
function emitListChangedIfNeeded(groups=activeGroups()){
  const signature=groups.map(group=>norm(group.summary)+'\u0000'+group.count).sort().join('\u0001')+'\u0002'+JSON.stringify(state.items.filter(isPendingItem).map(item=>[itemUid(item),String(item.description||'')]).sort());
  if(signature===listChangeSignature)return;
  listChangeSignature=signature;
  document.dispatchEvent(new CustomEvent('courses:list-changed',{detail:{count:groups.length}}));
}
function notifyListRendered(){
  document.dispatchEvent(new CustomEvent('courses:list-rendered'));
}
let listRenderStructureSignature='';
function listStructureSignature(rows,showCategorySections){
  return (showCategorySections?'category':'flat')+'\u0002'+rows.map(group=>{
    const product=catalogProductFor(group.summary);
    return [
      norm(group.summary),
      group.summary,
      product?.category||'Autres',
      product?.sub||product?.category||'Article',
      product?sprite(product,true):'<span class="unknown">•</span>',
      group.count>1?'quantite':''
    ].join('\u0000');
  }).join('\u0001');
}
function patchListRowState(row,group){
  const key=norm(group.summary),busy=state.productBusy.has(key);
  let changed=false;
  if(row.classList.contains('is-busy')!==busy){row.classList.toggle('is-busy',busy);changed=true}
  const check=row.querySelector('.purchase-check');
  if(check&&check.disabled!==busy){check.disabled=busy;changed=true}
  // Le sélecteur n'existe que pour une quantité > 1 ; son apparition change la structure (rendu complet).
  const quantity=row.querySelector('.list-qty'),desiredQuantity=String(group.count);
  if(quantity&&quantity.textContent!==desiredQuantity){quantity.textContent=desiredQuantity;changed=true}
  return changed;
}
function patchRenderedListRows(root,rows,structureSignature){
  if(!root||!rows.length||structureSignature!==listRenderStructureSignature)return false;
  const rendered=[...root.querySelectorAll('.list-row')];
  if(rendered.length!==rows.length)return false;
  const compatible=rows.every((group,index)=>{
    const row=rendered[index],key=norm(group.summary);
    return row?.dataset?.key===key&&row.dataset.name===group.summary;
  });
  if(!compatible)return false;
  let changed=false;
  rows.forEach((group,index)=>{if(patchListRowState(rendered[index],group))changed=true});
  updateListReorderAvailability(root);
  if(changed)notifyListRendered();
  return true;
}
function syncProductSelection(){
  const groups=activeGroups();
  emitListChangedIfNeeded(groups);
  if(state.preferences.hideAdded){renderProducts();return}
  const quantities=new Map(groups.map(group=>[norm(group.summary),group.count]));
  document.querySelectorAll('#products .product').forEach(card=>{
    const name=card.dataset.name||'';
    updateProductCardQuantity(card,name,catalogQuantityForDisplay(name,quantities.get(norm(name))||0));
  });
  notifyProductsUpdated();
}
function renderSelectionAndList(){
  syncProductSelection();
  renderList();
}
/* Les articles achetés disparaissent de la liste HA. On conserve uniquement
   le nombre coché pendant cette session, sans mémoriser les noms des produits. */
let listProgressSession=null;
function updateListProgress(groups=activeGroups()){
  const el=$('#listProgress');
  if(!el)return;
  const scope=state.demo?'demo':state.entity||'';
  if(!scope||state.loading||state.error){el.hidden=true;return}
  const storageKey='courses-list-progress-v1:'+scope;
  if(!listProgressSession||listProgressSession.scope!==scope){
    let saved=null;
    try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch(_){}
    listProgressSession={scope,done:Math.max(0,Math.min(9999,Math.trunc(Number(saved?.done)||0))),remaining:Number.isInteger(saved?.remaining)?saved.remaining:null};
  }
  const remaining=groups.length;
  // Une nouvelle liste après la fin des courses démarre à zéro.
  if(listProgressSession.remaining===0&&remaining>0&&listProgressSession.done>0)listProgressSession.done=0;
  listProgressSession.remaining=remaining;
  const done=listProgressSession.done,total=done+remaining;
  el.hidden=total===0;
  if(!total)return;
  const fill=$('#listProgressFill'),label=$('#listProgressCount');
  if(fill)fill.style.width=(100*done/total)+'%';
  if(label)label.textContent=done+' / '+total;
  el.setAttribute('aria-valuemax',String(total));
  el.setAttribute('aria-valuenow',String(done));
  el.setAttribute('aria-valuetext',done+' article'+(done>1?'s':'')+' coché'+(done>1?'s':'')+' sur '+total);
  try{sessionStorage.setItem(storageKey,JSON.stringify({done,remaining}))}catch(_){}
}
document.addEventListener('courses:purchase-settled',()=>{
  const groups=activeGroups();
  updateListProgress(groups);
  if(!listProgressSession)return;
  listProgressSession.done+=1;
  updateListProgress(groups);
});
function renderList(){
  const groups=activeGroups(),needle=norm(state.listQuery);
  emitListChangedIfNeeded(groups);
  updateListProgress(groups);
  const rows=sortedGroups(visibleListGroups(groups));
  const canReorder=rows.length>1;
  const el=$('#listItems');
  if(!el)return;
  const count=$('#listCount');if(count)count.textContent=rows.length+' article'+(rows.length>1?'s':'');
  if(state.loading&&!groups.length){
    closeListRowMenu();
    listRenderStructureSignature='';
    el.innerHTML='<div class="empty"><span class="spinner"></span>Synchronisation…</div>';
    notifyListRendered();
    return;
  }
  if(!rows.length){
    closeListRowMenu();
    listRenderStructureSignature='';
    const message=needle?'Aucun article trouvé.':(state.listCategoryFilter!=='Toutes'?'Aucun article dans cette catégorie.':(state.error?'Liste indisponible.':'La liste est vide.'));
    el.innerHTML='<div class="empty">'+message+'</div>';
    notifyListRendered();
    return;
  }
  const showCategorySections=state.preferences.listSort==='category';
  const structureSignature=listStructureSignature(rows,showCategorySections);
  if(patchRenderedListRows(el,rows,structureSignature))return;
  closeListRowMenu();
  let previousCategory='';
  el.innerHTML=rows.map(group=>{
    const key=norm(group.summary),product=catalogProductFor(group.summary),busy=state.productBusy.has(key);
    const category=product?.category||'Autres';
    const categoryLabel=product?.sub||product?.category||'Article';
    const itemDetail=showCategorySections?'':'<small>'+esc(categoryLabel)+'</small>';
    const label=esc(group.summary);
    const quantity=group.count>1
      ?'<span class="list-qty-stepper"><button class="list-qty-step" type="button" data-name="'+label+'" data-step="-1" aria-label="Retirer un '+label+'">−</button><span class="list-qty" aria-live="polite">'+group.count+'</span><button class="list-qty-step" type="button" data-name="'+label+'" data-step="1" aria-label="Ajouter un '+label+'">+</button></span>'
      :'';
    const categoryHeading=showCategorySections&&category!==previousCategory
      ?'<div class="list-category-heading" role="heading" aria-level="2">'+esc(category)+'</div>'
      :'';
    previousCategory=category;
    return categoryHeading+'<div class="list-row'+(busy?' is-busy':'')+(group.count>1?' has-qty':'')+'" data-key="'+esc(key)+'" data-name="'+esc(group.summary)+'">'+
      '<button class="purchase-check" type="button" data-name="'+esc(group.summary)+'" aria-label="Marquer '+esc(group.summary)+' comme acheté" '+(busy?'disabled':'')+'><svg><use href="#i-check"></use></svg></button>'+
      '<span class="list-icon">'+(product?sprite(product,true):'<span class="unknown">•</span>')+'</span>'+
      '<span class="list-copy"><strong class="list-name">'+esc(catalogProductFor(group.summary)?.name||group.summary)+'</strong>'+itemDetail+'</span>'+
      quantity+
      '<button class="undo-purchase" type="button" data-name="'+esc(group.summary)+'" hidden>Annuler</button>'+
      '<button class="row-grip list-row-more" type="button" data-name="'+esc(group.summary)+'" aria-label="Afficher la suppression de '+esc(group.summary)+'" aria-expanded="false">•••</button>'+
       '<button class="list-row-delete" type="button" aria-label="Supprimer '+esc(group.summary)+' de Ma liste" aria-hidden="true" tabindex="-1" disabled><svg aria-hidden="true"><use href="#i-trash"></use></svg></button>'+
    '</div>';
  }).join('');
  listRenderStructureSignature=structureSignature;
  bindProductImageFallbacks(el);
  el.querySelectorAll('.purchase-check').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    const row=button.closest('.list-row');
    closeListRowMenu();
    removeGroup(button.dataset.name||'',row,'purchase');
  });
  el.querySelectorAll('.list-qty-step').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    const row=button.closest('.list-row'),name=button.dataset.name||'',step=Number(button.dataset.step)||0;
    if(!row||state.productBusy.has(norm(name)))return;
    closeListRowMenu();
    // Retour immédiat du chiffre ; la liste se recale au rafraîchissement Home Assistant.
    const value=row.querySelector('.list-qty'),target=Math.max(1,(Number(value?.textContent)||1)+step);
    if(value)value.textContent=String(target);
    queueCatalogQuantityChange(name,step);
  });
  el.querySelectorAll('.undo-purchase').forEach(button=>button.onclick=event=>{
    event.stopPropagation();
    undoPurchase(button.dataset.name||'',button.closest('.list-row'));
  });
  bindListReorder(el);
  notifyListRendered();
}
function updateListReorderAvailability(root){
  if(!root)return false;
  const rows=[...root.querySelectorAll('.list-row')];
  const canReorder=rows.length>1;
  rows.forEach(entry=>entry.classList.toggle('is-reorder-disabled',!canReorder));
  return canReorder;
}
function removeRenderedListRow(row){
  syncProductSelection();
  const root=$('#listItems');
  if(!row||!root||!root.contains(row)){renderList();return}
  listRenderStructureSignature='';
  row.remove();
  root.querySelectorAll('.list-category-heading').forEach(heading=>{
    if(!heading.nextElementSibling?.classList.contains('list-row'))heading.remove();
  });
  const rows=[...root.querySelectorAll('.list-row')];
  const count=$('#listCount');
  if(count)count.textContent=rows.length+' article'+(rows.length>1?'s':'');
  if(!rows.length){renderList();return}
  updateListReorderAvailability(root);
}
function listRowCategory(row){
  return catalogProductFor(row?.dataset?.name||'')?.category||'Autres';
}
function reorderableListRows(root,row=null){
  const rows=[...root.querySelectorAll('.list-row')];
  if(state.preferences.listSort!=='category'||!row)return rows;
  const category=listRowCategory(row);
  return rows.filter(entry=>listRowCategory(entry)===category);
}
function listReorderUnavailableMessage(root=null,row=null){
  if(root&&!updateListReorderAvailability(root))return 'La réorganisation nécessite au moins 2 articles';
  if(state.listReorderBusy)return 'Réorganisation en cours';
  if(norm(state.listQuery))return 'Efface la recherche pour réorganiser la liste';
  if(state.listCategoryFilter!=='Toutes')return 'Affiche toutes les catégories pour réorganiser la liste';
  if(state.preferences.listSort==='alpha')return 'Le tri A à Z ne permet pas la réorganisation';
  if(state.preferences.listSort==='category'&&root&&row&&reorderableListRows(root,row).length<2)return 'La réorganisation nécessite au moins 2 articles dans cette catégorie';
  if(state.preferences.listSort!=='added'&&state.preferences.listSort!=='category')return 'Réorganisation indisponible';
  return '';
}
function visibleListOrder(root){
  return [...root.querySelectorAll('.list-row')].map(row=>row.dataset.key||'').filter(Boolean);
}
function applyDemoListOrder(orderKeys){
  const buckets=new Map(orderKeys.map(key=>[key,[]]));
  const extras=[],completed=[];
  state.items.forEach(item=>{
    if(!isPendingItem(item)){completed.push(item);return}
    const key=norm(itemSummary(item));
    if(buckets.has(key))buckets.get(key).push(item);
    else extras.push(item);
  });
  state.items=[...orderKeys.flatMap(key=>buckets.get(key)||[]),...extras,...completed];
  saveLocalItems(state.items);
}
function applyLocalListMove(orderKeys,movedKey){
  const movedIndex=orderKeys.indexOf(movedKey);
  if(movedIndex<0)return;
  const previousKey=movedIndex>0?orderKeys[movedIndex-1]:'';
  const moved=[],remaining=[];
  state.items.forEach(item=>{
    if(isPendingItem(item)&&norm(itemSummary(item))===movedKey)moved.push(item);
    else remaining.push(item);
  });
  if(!moved.length)return;
  let insertAt=-1;
  if(previousKey){
    for(let index=remaining.length-1;index>=0;index--){
      if(isPendingItem(remaining[index])&&norm(itemSummary(remaining[index]))===previousKey){insertAt=index+1;break}
    }
  }
  if(insertAt<0){
    insertAt=remaining.findIndex(isPendingItem);
    if(insertAt<0)insertAt=remaining.length;
  }
  state.items=[...remaining.slice(0,insertAt),...moved,...remaining.slice(insertAt)];
}
async function persistListReorder(root,movedKey){
  if(state.listReorderBusy)return;
  const orderKeys=visibleListOrder(root);
  if(orderKeys.length<2){updateListReorderAvailability(root);return}
  const movedIndex=orderKeys.indexOf(movedKey);
  if(movedIndex<0)return;
  const groupsByKey=new Map(activeGroups().map(group=>[norm(group.summary),group]));
  const movedGroup=groupsByKey.get(movedKey);
  if(!movedGroup)return;
  state.listReorderBusy=true;
  let verifyAfterReorder=false;
  try{
    if(state.demo){
      applyDemoListOrder(orderKeys);
      window.CoursesHaptics?.play('tick');
      toast('Ordre enregistré');
      return;
    }
    if(!state.entity)throw new Error('Liste Home Assistant indisponible');
    const movedUids=movedGroup.uids.filter(Boolean);
    if(!movedUids.length)throw new Error('Identifiant de l’article indisponible');
    let previousUid='';
    for(let index=movedIndex-1;index>=0&&!previousUid;index--){
      const previousGroup=groupsByKey.get(orderKeys[index]);
      previousUid=previousGroup?.uids?.filter(Boolean).at(-1)||'';
    }
    for(const uid of movedUids){
      await todoMove(uid,previousUid);
      previousUid=uid;
    }
    applyLocalListMove(orderKeys,movedKey);
    verifyAfterReorder=true;
    window.CoursesHaptics?.play('tick');
    toast('Ordre enregistré');
  }catch(error){
    const message=String(error?.message||'').toLowerCase();
    toast(message.includes('support')||message.includes('reorder')?'Cette liste ne permet pas la réorganisation':'Réorganisation impossible');
    state.listReorderRefreshPending=false;
    if(!state.demo)await refreshItems();
    else renderList();
  }finally{
    state.listReorderBusy=false;
    if(!state.demo&&(verifyAfterReorder||state.listReorderRefreshPending)){
      state.listReorderRefreshPending=false;
      scheduleListRefresh();
    }
  }
}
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
let listRowMenu=null;
function closeListRowMenu(){
  if(!listRowMenu)return;
  const {row,anchor}=listRowMenu;
  row.classList.remove('is-actions-open');
  anchor?.setAttribute('aria-expanded','false');
  const remove=row.querySelector('.list-row-delete');
  if(remove){
    remove.disabled=true;
    remove.tabIndex=-1;
    remove.setAttribute('aria-hidden','true');
  }
  listRowMenu=null;
}
function openListRowMenu(row,anchor){
  if(!row||state.productBusy.has(norm(row.dataset.name||'')))return;
  if(listRowMenu?.row===row){closeListRowMenu();return}
  closeListRowMenu();
  const remove=row.querySelector('.list-row-delete');
  if(!remove)return;
  row.classList.add('is-actions-open');
  anchor?.setAttribute('aria-expanded','true');
  remove.disabled=false;
  remove.tabIndex=0;
  remove.removeAttribute('aria-hidden');
  listRowMenu={row,anchor};
}
const SWIPE_START=12,SWIPE_REVEAL=18;
function bindListReorder(root){
  root.querySelectorAll('.list-row').forEach(row=>{
    const action=row.querySelector('.row-grip');
    if(action){
      action.onclick=event=>{event.stopPropagation();openListRowMenu(row,action)};
      action.addEventListener('keydown',event=>{
        if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;
        event.preventDefault();
        const unavailable=listReorderUnavailableMessage(root,row);
        if(unavailable){toast(unavailable);return}
        const rows=reorderableListRows(root,row),index=rows.indexOf(row),nextIndex=event.key==='ArrowUp'?index-1:index+1;
        if(index<0||nextIndex<0||nextIndex>=rows.length)return;
        if(event.key==='ArrowUp')root.insertBefore(row,rows[nextIndex]);else rows[nextIndex].after(row);
        window.CoursesHaptics?.play('tick');persistListReorder(root,row.dataset.key||'');
      });
    }
    const remove=row.querySelector('.list-row-delete');
    if(remove)remove.onclick=event=>{
      event.stopPropagation();
      closeListRowMenu();
      // Les 3 points ne reviennent pas pendant la sortie.
      row.classList.add('is-actions-open');
      void removeGroup(row.dataset.name||'',row,'delete');
    };
    let swipe=null,swipeEndedAt=0;
    // Pendant le glissement, la page ne défile pas (iOS annulerait le geste) et le bouton de départ ne s'active pas.
    row.addEventListener('touchmove',event=>{if(swipe&&event.cancelable)event.preventDefault()},{passive:false});
    row.addEventListener('click',event=>{if(swipe||Date.now()-swipeEndedAt<300){event.preventDefault();event.stopPropagation()}},true);
    row.addEventListener('pointerdown',event=>{
      if(event.button!==undefined&&event.button!==0)return;
      if(event.isPrimary===false||swipe||event.target.closest('.list-row-delete'))return;
      if(state.productBusy.has(row.dataset.key||''))return;
      // Sur un bouton (rond, •••, − 2 +) : on peut glisser, mais pas déplacer la ligne.
      const unavailable=event.target.closest('button')||listReorderUnavailableMessage(root,row);
      const pointerId=event.pointerId,startX=event.clientX,startY=event.clientY;
      let timer=unavailable?null:setTimeout(()=>beginDrag(event),150);
      const preMove=moveEvent=>{
        if(moveEvent.pointerId!==pointerId)return;
        const dx=moveEvent.clientX-startX,dy=moveEvent.clientY-startY;
        if(Math.abs(dx)>SWIPE_START&&Math.abs(dx)>Math.abs(dy)*1.4){
          clearTimeout(timer);cleanupPre();
          const wasOpen=listRowMenu?.row===row;
          closeListRowMenu();
          if(dx<0)beginSwipe(wasOpen);
          return;
        }
        // Départ lent vers le côté : la ligne glisse, elle ne se soulève pas.
        if(Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy))clearTimeout(timer);
        if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){clearTimeout(timer);cleanupPre()}
      };
      const preEnd=endEvent=>{if(endEvent.pointerId!==pointerId)return;clearTimeout(timer);cleanupPre()};
      const cleanupPre=()=>{document.removeEventListener('pointermove',preMove,true);document.removeEventListener('pointerup',preEnd,true);document.removeEventListener('pointercancel',preEnd,true)};
      document.addEventListener('pointermove',preMove,{passive:true,capture:true});
      document.addEventListener('pointerup',preEnd,{capture:true});
      document.addEventListener('pointercancel',preEnd,{capture:true});
      // Le doigt emmène la ligne : petit geste lent, la corbeille reste ; au tiers ou d'un geste vif, lâcher supprime.
      function beginSwipe(wasOpen){
        const current=beginSwipeDelete(row);swipe=current;
        const move=moveEvent=>{if(moveEvent.pointerId===pointerId)current.move(moveEvent.clientX-startX+SWIPE_START)};
        const end=endEvent=>{
          if(endEvent.pointerId!==pointerId)return;
          document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',end,true);document.removeEventListener('pointercancel',end,true);
          swipe=null;swipeEndedAt=Date.now();
          const released=endEvent.type==='pointerup'&&row.isConnected;
          if(released&&current.armed()){
            void removeGroup(row.dataset.name||'',row,'delete',current);
            return;
          }
          const reveal=released&&!wasOpen&&current.shift()<-SWIPE_REVEAL;
          current.cancel();
          if(reveal)openListRowMenu(row,row.querySelector('.list-row-more'));
        };
        document.addEventListener('pointermove',move,{passive:true,capture:true});document.addEventListener('pointerup',end,{capture:true});document.addEventListener('pointercancel',end,{capture:true});
      }
      function beginDrag(startEvent){
        cleanupPre();closeListRowMenu();
        const originalOrder=visibleListOrder(root).join('\u0000'),startRect=row.getBoundingClientRect(),startClientY=startY;
        const preview=row.cloneNode(true);preview.classList.add('is-drag-preview');preview.setAttribute('aria-hidden','true');preview.querySelectorAll('button').forEach(button=>button.tabIndex=-1);
        const sourceIcon=row.querySelector('.list-icon'),previewIcon=preview.querySelector('.list-icon');let iconPlaceholder=null;
        if(sourceIcon&&previewIcon){iconPlaceholder=sourceIcon.cloneNode(false);sourceIcon.replaceWith(iconPlaceholder);previewIcon.replaceWith(sourceIcon)}
        preview.style.left=startRect.left+'px';preview.style.top=startRect.top+'px';preview.style.width=startRect.width+'px';preview.style.height=startRect.height+'px';
        // Aperçu placé dans Ma liste (position fixe) : il garde les styles de ligne de .list-view.
        (root.closest('.list-view')||document.body).appendChild(preview);row.classList.add('is-drag-origin','is-reorder-dragging');root.classList.add('is-reordering');window.CoursesHaptics?.play('tick');
        try{row.setPointerCapture(pointerId)}catch(_){}
        const grabOffsetY=startClientY-startRect.top;let lastClientY=startClientY;
        const movePreview=top=>{preview.style.transform='translate3d(0,'+(top-startRect.top)+'px,0) scale(1.015)'};
        const move=moveEvent=>{
          if(moveEvent.pointerId!==pointerId)return;moveEvent.preventDefault();
          const rows=reorderableListRows(root,row);if(rows.length<2)return;
          const rootRect=root.getBoundingClientRect();if(moveEvent.clientX<rootRect.left||moveEvent.clientX>rootRect.right)return;
          const movingUp=moveEvent.clientY<lastClientY;lastClientY=moveEvent.clientY;
          if(moveEvent.clientY<rootRect.top+48)root.scrollTop=Math.max(0,root.scrollTop-12);else if(moveEvent.clientY>rootRect.bottom-48)root.scrollTop+=12;
          const rowRects=rows.map(entry=>({entry,rect:entry.getBoundingClientRect()})),listTop=Math.min(...rowRects.map(item=>item.rect.top)),listBottom=Math.max(...rowRects.map(item=>item.rect.bottom)),maxTop=Math.max(listTop,listBottom-startRect.height),previewTop=Math.min(maxTop,Math.max(listTop,moveEvent.clientY-grabOffsetY));
          movePreview(previewTop);const previewCenter=previewTop+startRect.height/2,siblings=rowRects.filter(item=>item.entry!==row),before=siblings.find(item=>{const middle=item.rect.top+item.rect.height/2;return movingUp?previewCenter<=middle:previewCenter<middle}),previousNext=row.nextElementSibling;
          if(before)root.insertBefore(row,before.entry);else siblings.at(-1)?.entry.after(row);if(row.nextElementSibling!==previousNext)window.CoursesHaptics?.play('tick');
        };
        const stopTracking=()=>{row.classList.remove('is-reorder-dragging');root.classList.remove('is-reordering');document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',finish,true);document.removeEventListener('pointercancel',cancel,true);try{row.releasePointerCapture(pointerId)}catch(_){}};
        const revealRow=()=>{if(iconPlaceholder?.isConnected&&sourceIcon)iconPlaceholder.replaceWith(sourceIcon);preview.remove();row.classList.remove('is-drag-origin')};
        const finish=upEvent=>{if(upEvent.pointerId!==pointerId)return;upEvent.preventDefault();stopTracking();const changed=visibleListOrder(root).join('\u0000')!==originalOrder,targetRect=row.getBoundingClientRect();preview.classList.add('is-settling');requestAnimationFrame(()=>{preview.style.left=targetRect.left+'px';preview.style.top=targetRect.top+'px';preview.style.transform='translate3d(0,0,0) scale(1)';preview.style.opacity='1'});setTimeout(()=>{revealRow();if(changed)persistListReorder(root,row.dataset.key||'')},190)};
        const cancel=cancelEvent=>{if(cancelEvent.pointerId!==pointerId)return;stopTracking();revealRow();if(visibleListOrder(root).join('\u0000')!==originalOrder)renderList()};
        document.addEventListener('pointermove',move,{passive:false,capture:true});document.addEventListener('pointerup',finish,{capture:true});document.addEventListener('pointercancel',cancel,{capture:true});
      }
    });
  });
}
document.addEventListener('pointerdown',event=>{if(listRowMenu&&!listRowMenu.row.contains(event.target))closeListRowMenu()});

function undoPurchase(name,row){
  const key=norm(name),token=state.purchaseUndo.get(key);
  if(!token)return;
  token.cancelled=true;
  state.purchaseUndo.delete(key);
  state.productBusy.delete(key);
  if(row){
    row.classList.remove('is-purchased','is-removing','is-busy');
    const undo=row.querySelector('.undo-purchase');if(undo)undo.hidden=true;
    const check=row.querySelector('.purchase-check');if(check)check.disabled=false;
  }
  window.CoursesHaptics?.play('tick');
  toast('Article conservé');
}

const BOTTOM_NAV=window.COURSES_BOTTOM_NAV;
if(!BOTTOM_NAV)throw new Error('Navigation liquide indisponible');

let publishedView='';
let catalogRenderFrame=0;
let cancelCatalogRenderAfterNav=null;
function scheduleCatalogRender(){
  if(productGridReady){
    // Grille déjà affichée : laisser la pastille finir sa course avant la mise à jour.
    cancelCatalogRenderAfterNav=BOTTOM_NAV.afterSettle(()=>{
      cancelCatalogRenderAfterNav=null;
      if(state.view==='catalog')renderProducts();
    });
    return;
  }
  // Garder la première frame disponible pour l'animation iOS.
  catalogRenderFrame=requestAnimationFrame(()=>{
    catalogRenderFrame=requestAnimationFrame(()=>{
      catalogRenderFrame=0;
      if(state.view==='catalog')renderProducts();
    });
  });
}
function showView(){
  $('#catalogView').classList.toggle('is-active',state.view==='catalog');
  $('#listView').classList.toggle('is-active',state.view==='list');
  $('#settingsView').classList.toggle('is-active',state.view==='settings');
  document.querySelectorAll('.tab').forEach(button=>button.classList.toggle('is-active',button.dataset.view===state.view));
  const viewChanged=publishedView!==state.view;
  if(viewChanged){
    if(catalogRenderFrame)cancelAnimationFrame(catalogRenderFrame);
    catalogRenderFrame=0;
    cancelCatalogRenderAfterNav?.();
    cancelCatalogRenderAfterNav=null;
    publishedView=state.view;
  }
  BOTTOM_NAV.sync(true);
  if(viewChanged){
    if(state.view==='catalog'){
      renderCategories();
      if(productGridReady)updateProductCount();
      scheduleCatalogRender();
    }
    document.dispatchEvent(new CustomEvent('courses:view-changed',{detail:{view:state.view}}));
  }
}
function renderView(){
  showView();
  renderList();renderSettingsPage();
}
function renderMissingRequestsConnectionStatus(detail=MISSING_REQUESTS.getSharedStatus?.()){
  const label=document.getElementById('missingSyncStatus');
  if(!label)return;
  if(state.demo){label.dataset.state='waiting';label.textContent='Non connectée';return}
  label.dataset.state=detail?.state||'waiting';
  label.textContent=detail?.message||'En attente de Home Assistant';
}
window.addEventListener('courses:missing-ha-status',event=>{
  renderMissingRequestsConnectionStatus(event.detail);
});
function renderSettingsPage(){
  const connection=$('#settingsConnectionSummary');
  const connectionDot=$('#settingsConnectionDot');
  const connected=!state.locked&&state.ws?.readyState===WebSocket.OPEN;
  if(connection)connection.textContent=connected?'Connecté':state.demo?'Non connecté':(state.locked?'Verrouillé':'Connexion…');
  if(connection)connection.classList.toggle('is-connected',connected);
  if(connectionDot)connectionDot.classList.toggle('is-online',connected);
  const listSync=$('#connectionListSyncStatus');
  if(listSync){
    listSync.textContent=connected?'Connectée':state.demo?'Non connectée':state.locked?'Verrouillée':'Connexion…';
    listSync.dataset.state=connected?'synced':'waiting';
  }
  renderMissingRequestsConnectionStatus();
  if(state.family)void refreshFamilyDevices();
  const missingCount=$('#settingsMissingProductsCount');
  if(missingCount){
    const count=MISSING_REQUESTS.counts().total;
    missingCount.textContent=String(count);
    missingCount.hidden=count===0;
  }
}


function vaultRecord(){return loadJson(STORAGE.vault,null)}
function legacyAuthRecord(){return loadJson(STORAGE.auth,null)}
function bytesToBase64(bytes){
  let binary='';
  const array=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  for(let i=0;i<array.length;i++)binary+=String.fromCharCode(array[i]);
  return btoa(binary);
}
function base64ToBytes(value){
  const binary=atob(String(value||''));
  const out=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)out[i]=binary.charCodeAt(i);
  return out;
}

async function deriveVaultKey(password,salt,iterations=SECURITY.iterations){
  const material=await crypto.subtle.importKey('raw',UTF8.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2',hash:'SHA-256',salt,iterations},
    material,
    {name:'AES-GCM',length:256},
    false,
    ['encrypt','decrypt']
  );
}
function vaultAad(){return UTF8.encode('courses-secure-vault-v1|'+CLIENT_ID)}
async function encryptVault(payload,password){
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const key=await deriveVaultKey(password,salt,SECURITY.iterations);
  return sealVaultWithKey(payload,key,salt,SECURITY.iterations);
}
/* Chiffrement avec une clé déjà dérivée du mot de passe (même sel) : nouveau IV à chaque écriture. */
async function sealVaultWithKey(payload,key,salt,iterations){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const plain=UTF8.encode(JSON.stringify(payload));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:vaultAad()},key,plain);
  return {
    version:SECURITY.version,
    kdf:SECURITY.kdf,
    iterations,
    salt:bytesToBase64(salt),
    iv:bytesToBase64(iv),
    ciphertext:bytesToBase64(new Uint8Array(cipher))
  };
}
function vaultParts(record){
  if(!record||Number(record.version)!==SECURITY.version||record.kdf!==SECURITY.kdf)throw new Error('Coffre de sécurité incompatible');
  const iterations=Number(record.iterations);
  if(!Number.isInteger(iterations)||iterations<SECURITY.iterations||iterations>2000000)throw new Error('Paramètres du coffre invalides');
  const salt=base64ToBytes(record.salt),iv=base64ToBytes(record.iv),cipher=base64ToBytes(record.ciphertext);
  if(salt.length<16||iv.length!==12||cipher.length<16)throw new Error('Coffre de sécurité invalide');
  return {iterations,salt,iv,cipher};
}
async function decryptVault(record,password){
  const {iterations,salt}=vaultParts(record);
  return openVaultWithKey(record,await deriveVaultKey(password,salt,iterations));
}
async function openVaultWithKey(record,key){
  const {iv,cipher}=vaultParts(record);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:vaultAad()},key,cipher);
  const payload=JSON.parse(UTF8_DECODER.decode(plain));
  // Coffre admin complet (Home Assistant) ou coffre admin vide, créé avant la connexion HA.
  const connected=!!payload?.refresh_token&&!!normalizeHaUrl(payload?.ha_url);
  const empty=!!payload&&!payload.refresh_token&&!payload.ha_url;
  if(!connected&&!empty)throw new Error('Coffre invalide');
  return payload;
}
/* Contenu du coffre : autorisation Home Assistant, accès admin Supabase et indicateur
   « mot de passe du coffre distinct de Supabase » (vault_code). */
function vaultPayload(refreshToken,haUrl,familyAdmin,vaultCode){
  const payload={
    refresh_token:String(refreshToken||''),
    // Sans autorisation Home Assistant, le coffre reste vide (pas d'adresse seule).
    ha_url:refreshToken?normalizeHaUrl(haUrl):'',
    created_at:Date.now()
  };
  // Accès administrateur du service famille (écrans « Familles » et « Bureau ») : rangé dans le coffre.
  if(familyAdmin?.email&&familyAdmin?.password)payload.family_admin={email:String(familyAdmin.email),password:String(familyAdmin.password)};
  if(vaultCode)payload.vault_code=true;
  return payload;
}
/* Tant que l'admin est déverrouillé, le coffre peut être rescellé (ajout de l'accès « Familles »)
   sans redemander le mot de passe déjà saisi à l'ouverture. Effacé au verrouillage. */
let vaultSeal=null,vaultCarryKey=null;
function rememberVaultSeal(password){
  const secret=String(password||'');
  vaultSeal=familyAdmin=>storeSecureVault(state.refreshToken,state.haUrl,secret,familyAdmin);
  // Clé du coffre actuel (même sel), dérivée à la demande pour la connexion Home Assistant.
  vaultCarryKey=async()=>{const {salt,iterations}=vaultParts(vaultRecord());return deriveVaultKey(secret,salt,iterations)};
}
/* Déverrouillé par la clé transportée (retour OAuth) : rescellement avec cette même clé. */
function rememberVaultSealWithKey(key,salt,iterations){
  vaultSeal=async familyAdmin=>{
    saveJson(STORAGE.vault,await sealVaultWithKey(vaultPayload(state.refreshToken,state.haUrl,familyAdmin,state.vaultCode),key,salt,iterations));
  };
  vaultCarryKey=async()=>key;
}
async function storeSecureVault(refreshToken,haUrl,password,familyAdmin=state.familyAdmin){
  // Mot de passe du coffre distinct du mot de passe Supabase rangé dedans : le coffre ne dépend plus de Supabase.
  const vaultCode=!(familyAdmin?.password&&String(password)===String(familyAdmin.password));
  const secure=await encryptVault(vaultPayload(refreshToken,haUrl,familyAdmin,vaultCode),password);
  state.vaultCode=vaultCode;
  saveJson(STORAGE.vault,secure);
  // Remove every previous plaintext credential after a successful encrypted write.
  deleteKey(STORAGE.auth);
  deleteKey(STORAGE.haUrl);
}
function loadOAuthState(){
  let current=null;
  try{current=JSON.parse(sessionStorage.getItem(OAUTH_STATE_KEY)||'null')}catch(_){}
  if(!current)current=loadJson(OAUTH_TEMP_KEY,null);
  if(!current)current=loadJson(LEGACY_OAUTH_STATE_KEY,null);
  if(current?.createdAt&&Date.now()-Number(current.createdAt)>20*60*1000){
    clearOAuthState();return null;
  }
  return current;
}
function clearOAuthState(){
  void clearOAuthCarry();
  try{sessionStorage.removeItem(OAUTH_STATE_KEY)}catch(_){}
  deleteKey(OAUTH_TEMP_KEY);
  deleteKey(LEGACY_OAUTH_STATE_KEY);
}
function wipeMemoryCredentials(){
  state.accessToken='';
  state.accessTokenExpiresAt=0;
  state.refreshToken='';
  vaultSeal=null;vaultCarryKey=null;state.vaultCode=false;
  if(!state.demo||state.adminVault)state.familyAdmin=null;
  void window.COURSES_FAMILY?.adminSignOut?.();
}
function closeSocket(){
  state.intentionalClose=true;
  try{state.ws?.close()}catch(_){}
  state.ws=null;
  state.pending.forEach(p=>{clearTimeout(p.timer);p.reject(new Error('Connexion fermée'))});
  state.pending.clear();
}
function clearLockTimers(){
  clearTimeout(state.lockTimer);state.lockTimer=null;
  clearTimeout(state.backgroundLockTimer);state.backgroundLockTimer=null;
  clearTimeout(state.reconnectTimer);state.reconnectTimer=null;
  state.backgroundedAt=0;
}
/* Mode test sans coffre : jamais verrouillé. Coffre admin vide déverrouillé : verrouillé comme le coffre HA. */
function lockExempt(){return state.demo&&!state.adminVault}
function armBackgroundLock(){
  if(lockExempt()||state.locked||!vaultRecord())return;
  if(!state.backgroundedAt)state.backgroundedAt=Date.now();
  clearTimeout(state.backgroundLockTimer);
  const remaining=Math.max(0,autoLockDelayMs()-(Date.now()-state.backgroundedAt));
  state.backgroundLockTimer=setTimeout(()=>{
    state.backgroundLockTimer=null;
    if(state.locked||lockExempt()||!vaultRecord())return;
    lockApp('Verrouillage après passage en arrière-plan.');
  },remaining);
}
function armIdleLock(){
  clearTimeout(state.lockTimer);
  if(lockExempt()||state.locked||!vaultRecord())return;
  state.lockTimer=setTimeout(()=>lockApp('Verrouillage automatique après inactivité.'),autoLockDelayMs());
}
let unlockVersionChecked=false;
let unlockVersionCheckPromise=null;
function setSecurityPasswordVisible(visible){
  const input=UI.securityPassword;
  const focused=document.activeElement===input;
  const start=input.selectionStart,end=input.selectionEnd;
  input.type=visible?'text':'password';
  const toggle=document.getElementById('securityPasswordToggle');
  toggle.setAttribute('aria-pressed',String(visible));
  toggle.setAttribute('aria-label',visible?'Masquer le mot de passe':'Afficher le mot de passe');
  if(focused){
    input.focus({preventScroll:true});
    if(start!==null&&end!==null)input.setSelectionRange(start,end);
  }
}
function showSecurity(mode,message=''){
  const overlay=UI.securityOverlay;
  state.securityMode=mode;
  overlay.classList.add('is-visible');
  // Fin du chargement d'ouverture : le formulaire remplace l'animation.
  $('.security-modal').classList.remove('is-resuming');
  const login=mode==='login';
  // Ouverture de l'app (connexion ou déverrouillage du coffre) : identifiant + mot de passe.
  const withIdentifier=login||mode==='unlock';
  UI.securityIdentifierWrap.hidden=!withIdentifier;
  if(withIdentifier)UI.securityIdentifier.value=rememberedAccount()?.id||(mode==='unlock'?'admin':'');
  // Retour OAuth dans un coffre admin existant : son mot de passe, sans confirmation.
  const creating=mode==='migrate'||(mode==='oauth'&&!vaultRecord());
  $('.security-modal').classList.toggle('is-creating',mode==='oauth'||mode==='migrate');
  $('#securityTitle').textContent='Bonjour';
  setSecurityPasswordVisible(false);
  $('#securityText').textContent=message||(creating
    ?'Choisis un mot de passe local. Il chiffrera l’autorisation Home Assistant enregistrée sur cet appareil.'
    :'Déverrouillage sécurisé');
  $('#passwordPanel').hidden=false;
  $('#securityConfirmWrap').hidden=!creating;
  UI.securityPassword.autocomplete=creating?'new-password':'current-password';
  UI.securityPassword.value='';
  UI.securityConfirm.value='';
  UI.securitySubmit.textContent=creating?'Chiffrer et continuer':'Se connecter';
  // Écran de déverrouillage : effacer le coffre de cet appareil sans l'ouvrir (mot de passe oublié…).
  $('#securityLogout').hidden=mode!=='unlock';
  UI.securityError.textContent='';
  refreshVisualLock();
  // Déverrouillage : la version est vérifiée AVANT de donner le champ mot de passe (et donc la
  // fenêtre d'identifiants iOS), pour qu'un rechargement de mise à jour ne la ferme jamais.
  // Ouverture de l'app (connexion ou déverrouillage) : une version plus récente est installée et
  // affichée tout de suite, au lieu de garder l'ancienne page jusqu'à l'ouverture suivante.
  if(mode==='unlock'||mode==='login')void gateUnlockOnUpdate();
  else focusSecurityPassword();
}
let securitySubmitting=false;
function hideSecurity(){
  unlockVersionChecked=false;
  // Connexion ou déverrouillage réussi depuis la tuile : vibration de confirmation dès la fermeture.
  if(securitySubmitting){securitySubmitting=false;window.CoursesHaptics?.play('success')}
  UI.securityOverlay.classList.remove('is-visible');
  $('.security-modal').classList.remove('is-resuming');
  UI.securityPassword.value='';
  UI.securityConfirm.value='';
  UI.securityError.textContent='';
  setSecurityPasswordVisible(false);
  refreshVisualLock();
}
function lockApp(message='Application verrouillée.'){
  if(lockExempt()||!vaultRecord())return;
  if(UI.connectionDialog.open)UI.connectionDialog.close();
  if(UI.preferencesDialog.open)UI.preferencesDialog.close();
  if(UI.missingProductsDialog.open)UI.missingProductsDialog.close();
  if(UI.settingsDialog.open)UI.settingsDialog.close();
  clearLockTimers();
  closeSocket();
  wipeMemoryCredentials();
  // Verrouillé avant d'avoir quitté l'appli : la nouvelle version s'applique sur l'écran de connexion.
  adminUpdateReady=false;void clearUpdateCarry();
  state.locked=true;
  state.items=[];
  renderProducts();renderList();
  status('is-waiting',STATUS_TEXT.lockedTitle,STATUS_TEXT.passwordRequired);
  showSecurity('unlock',message);
}
function clearLocalConnectionData(){
  clearLockTimers();closeSocket();wipeMemoryCredentials();
  deleteKey(STORAGE.vault);deleteKey(LEGACY_UNLOCK_KEY);deleteKey(STORAGE.auth);deleteKey(STORAGE.haUrl);deleteKey(STORAGE.entity);deleteKey(STORAGE.entityPreference);
  // Les favoris des autres appareils appartiennent à ce Home Assistant : ne pas les garder après l'oubli.
  deleteKey(FAVORITES_REMOTE_KEY);favoritesRemoteCache=null;
  clearOAuthState();clearUpdateCarry();clearUnlockGuard();
  state.haUrl='';state.entity='';state.entities=[];state.items=[];state.locked=true;state.adminVault=false;
}
async function exchangeCodeRaw(code,returnedState){
  const authState=loadOAuthState();
  if(!authState||authState.nonce!==String(returnedState||''))throw new Error('Validation OAuth impossible');
  const haUrl=normalizeHaUrl(authState.haUrl);
  if(!haUrl)throw new Error('Adresse Home Assistant manquante');
  state.haUrl=haUrl;
  const body=new URLSearchParams({grant_type:'authorization_code',code,client_id:CLIENT_ID});
  const response=await fetch(haUrl+'/auth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
  if(!response.ok)throw new Error('Home Assistant a refusé la connexion');
  return response.json();
}
function authRejectedError(message){
  const error=new Error(message);
  error.authRejected=true;
  return error;
}
async function refreshAccessToken(){
  if(!state.refreshToken||!state.haUrl)throw new Error('Application verrouillée');
  const body=new URLSearchParams({grant_type:'refresh_token',refresh_token:state.refreshToken,client_id:CLIENT_ID});
  let response;
  try{
    response=await fetch(state.haUrl+'/auth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
  }catch(_){
    throw new Error('Home Assistant est momentanément inaccessible');
  }
  if(!response.ok){
    if([400,401,403].includes(response.status))throw authRejectedError('Session Home Assistant expirée ou révoquée');
    throw new Error('Home Assistant est momentanément indisponible');
  }
  const data=await response.json();
  state.accessToken=String(data.access_token||'');
  state.accessTokenExpiresAt=Date.now()+Number(data.expires_in||1800)*1000;
  if(!state.accessToken)throw new Error('Réponse Home Assistant incomplète');
  return state.accessToken;
}
function scheduleReconnect(){
  clearTimeout(state.reconnectTimer);state.reconnectTimer=null;
  if(state.locked||!state.refreshToken||document.visibilityState==='hidden')return;
  state.reconnectTimer=setTimeout(()=>{
    state.reconnectTimer=null;
    if(!state.locked&&state.refreshToken&&document.visibilityState!=='hidden')connectFromRefresh();
  },HA_TIMING.reconnectDelayMs);
}
async function connectAuthorized(token,reuseKnownEntity=false){
  state.accessToken=token;
  state.locked=false;
  hideSecurity();
  status('is-waiting','Connexion…','Home Assistant');
  await connectWs(token);
  clearTimeout(state.reconnectTimer);state.reconnectTimer=null;
  if(!(reuseKnownEntity&&state.entity&&state.entities.length))await discoverEntities();
  state.loading=true;
  renderList();
  status('is-waiting','Connexion…','Liste Home Assistant');
  await subscribe();
  await refreshItems();
  // Réutilise le socket authentifié; la liste partagée est indépendante de Ma liste.
  SHARED_TODO.newConnection();
  void MISSING_REQUESTS.connectShared().catch(error=>console.warn('courses-app: synchronisation demandes',error));
  void window.COURSES_PURCHASE_INTELLIGENCE?.connectShared?.();
  void window.COURSES_MEAL_PLANNING?.connectShared?.();
  void connectFavoritesShared();
  // L'inscription Push n'est automatique que si iOS l'a déjà autorisée.
  void window.COURSES_NOTIFICATIONS?.register().catch(()=>{});
  armIdleLock();
}
async function connectFromRefresh(){
  if(state.reconnectPromise)return state.reconnectPromise;
  const reconnect=(async()=>{
    try{
      const token=await refreshAccessToken();
      if(state.locked||!state.refreshToken)return;
      const reuseKnownEntity=!!state.entity&&state.entities.length>0;
      await connectAuthorized(token,reuseKnownEntity);
    }catch(error){
      if(state.locked)return;
      if(error?.authRejected){
        closeSocket();
        wipeMemoryCredentials();state.locked=true;
        status('is-error','Connexion refusée',error.message||'Session invalide');
        showSecurity('unlock','La connexion Home Assistant a été refusée. Déverrouille l’application pour réessayer.');
        return;
      }
      status('is-waiting','Reconnexion…',error.message||'Home Assistant momentanément indisponible');
      armIdleLock();
      scheduleReconnect();
    }
  })();
  state.reconnectPromise=reconnect;
  try{return await reconnect}
  finally{if(state.reconnectPromise===reconnect)state.reconnectPromise=null}
}
/* Validation de la tuile de connexion : vibration d'erreur si un message d'erreur s'affiche
   (mot de passe incorrect, identifiant inconnu…), vibration de succès à la fermeture de la tuile. */
async function submitSecurity(){
  if(securitySubmitting)return;
  securitySubmitting=true;
  try{await completeSecurityAction()}
  finally{
    if(securitySubmitting&&UI.securityError.textContent)window.CoursesHaptics?.play('error');
    securitySubmitting=false;
  }
}
async function completeSecurityAction(){
  const password=UI.securityPassword.value;
  const confirm=UI.securityConfirm.value;
  const error=UI.securityError,button=UI.securitySubmit;
  error.textContent='';
  if(state.securityMode==='login'){await completeLogin();return}
  if(state.securityMode==='unlock'){
    const retryMs=unlockRetryMs();
    if(retryMs>0){
      error.textContent='Trop de tentatives. Réessaie dans '+Math.ceil(retryMs/1000)+' s.';
      return;
    }
    // Le coffre de cet appareil appartient au compte administrateur.
    if(!await isAdminIdentifier(UI.securityIdentifier.value)){error.textContent='Identifiant incorrect.';UI.securityIdentifier.focus();return}
  }
  // Retour OAuth avec un coffre admin déjà créé : son mot de passe est vérifié, pas recréé.
  const oauthIntoVault=state.securityMode==='oauth'&&!!vaultRecord();
  if(oauthIntoVault){
    const retryMs=unlockRetryMs();
    if(retryMs>0){error.textContent='Trop de tentatives. Réessaie dans '+Math.ceil(retryMs/1000)+' s.';return}
  }
  if(!password){error.textContent='Entre le mot de passe local.';return}
  if((state.securityMode==='oauth'&&!oauthIntoVault)||state.securityMode==='migrate'){
    if(password.length<SECURITY.minPasswordLength){error.textContent='Choisis au moins '+SECURITY.minPasswordLength+' caractères.';return}
    if(password!==confirm){error.textContent='Les deux mots de passe ne correspondent pas.';return}
  }
  button.disabled=true;
  try{
    if(state.securityMode==='unlock'){
      if(await unlockVersionCheckPromise)return;
      const payload=await decryptVault(vaultRecord(),password);
      clearUnlockGuard();
      state.vaultCode=!!payload.vault_code;
      // Coffre admin vide (Home Assistant pas encore connecté) : liste locale, coffre ouvert.
      verifyAdminPasswordLater(payload.family_admin);
      if(!payload.refresh_token){enterAdminVaultMode(password,payload.family_admin);return}
      state.demo=false;state.adminVault=false;
      state.haUrl=normalizeHaUrl(payload.ha_url);
      state.refreshToken=String(payload.refresh_token||'');
      state.familyAdmin=payload.family_admin||null;
      rememberVaultSeal(password);
      state.locked=false;
      // La copie chiffrée de la liste est déchiffrée avant de quitter l'écran de connexion :
      // la liste s'affiche remplie, sans passer par « La liste est vide ».
      await restoreOfflineState();
      await listIconsReady();
      hideSecurity();
      await connectFromRefresh();
      return;
    }
    if(state.securityMode==='migrate'){
      const legacy=legacyAuthRecord();
      const haUrl=normalizeHaUrl(legacy?.ha_url||localStorage.getItem(STORAGE.haUrl)||state.haUrl);
      if(!legacy?.refresh_token||!haUrl)throw new Error('Ancienne connexion introuvable');
      await storeSecureVault(legacy.refresh_token,haUrl,password);
      rememberVaultSeal(password);
      state.haUrl=haUrl;state.refreshToken=String(legacy.refresh_token);state.locked=false;
      hideSecurity();
      await connectFromRefresh();
      return;
    }
    if(state.securityMode==='oauth'){
      const code=state.pendingOAuthCode;
      if(!code)throw new Error('Code OAuth manquant');
      let familyAdmin=null;
      if(oauthIntoVault){
        // Vérifié avant d'utiliser le code OAuth : l'accès administrateur du coffre est conservé.
        let previous;
        try{previous=await decryptVault(vaultRecord(),password)}
        catch(_){
          const delay=registerUnlockFailure();
          error.textContent=delay?'Mot de passe incorrect. Réessaie dans '+Math.ceil(delay/1000)+' s.':'Mot de passe incorrect.';
          return;
        }
        clearUnlockGuard();
        familyAdmin=previous.family_admin||null;
      }
      const data=await exchangeCodeRaw(code,state.pendingOAuthState);
      if(!data?.refresh_token||!data?.access_token)throw new Error('Réponse OAuth incomplète');
      await storeSecureVault(data.refresh_token,state.haUrl,password,familyAdmin);
      state.familyAdmin=familyAdmin;state.demo=false;state.adminVault=false;
      rememberVaultSeal(password);
      state.refreshToken=String(data.refresh_token);
      state.accessToken=String(data.access_token);
      state.accessTokenExpiresAt=Date.now()+Number(data.expires_in||1800)*1000;
      state.locked=false;
      clearOAuthState();state.pendingOAuthCode='';state.pendingOAuthState='';
      hideSecurity();
      await connectAuthorized(state.accessToken);
      openVaultCodeStepIfNeeded();
      return;
    }
  }catch(err){
    if(state.securityMode==='unlock'){
      const delay=registerUnlockFailure();
      error.textContent=delay
        ?'Mot de passe incorrect. Réessaie dans '+Math.ceil(delay/1000)+' s.'
        :'Mot de passe incorrect ou coffre illisible.';
    }else{
      error.textContent=err.message||'Sécurisation impossible';
    }
  }finally{button.disabled=false}
}
/* Connexion depuis la tuile « Accès privé » : tri local par identifiant. L'administrateur
   sans coffre sur cet appareil choisit son mot de passe (saisi deux fois) : un coffre vide est
   créé, puis il connecte Home Assistant depuis Réglages › Connexion Home Assistant (l'autorisation
   est rangée dans ce même coffre au retour OAuth). */
async function completeLogin(){
  const identifier=normalizeIdentifier(UI.securityIdentifier.value);
  const error=UI.securityError,button=UI.securitySubmit;
  if(!identifier){error.textContent='Entre ton identifiant.';UI.securityIdentifier.focus();return}
  button.disabled=true;
  try{
    if(await isAdminIdentifier(identifier)){
      const password=UI.securityPassword.value;
      if(vaultRecord()){showSecurity('unlock');return}
      if(!password){error.textContent='Entre ton mot de passe.';UI.securityPassword.focus();return}
      // Premier accès admin sur cet appareil : le mot de passe est celui du compte administrateur
      // Supabase, vérifié une seule fois ici ; ensuite le coffre se déverrouille hors ligne.
      if(!window.COURSES_FAMILY?.adminVerify){error.textContent='Service indisponible, réessaie plus tard.';return}
      const familyAdmin=await window.COURSES_FAMILY.adminVerify(password);
      await storeSecureVault('','',password,familyAdmin);
      rememberAccount(identifier,'admin');
      enterAdminVaultMode(password,familyAdmin);
      return;
    }
    if(!UI.securityPassword.value){error.textContent='Entre ton mot de passe.';return}
    if(!window.COURSES_FAMILY){error.textContent='Service famille indisponible.';return}
    const info=await window.COURSES_FAMILY.signIn(identifier,UI.securityPassword.value);
    rememberAccount(identifier,'family');
    if(await reloadOnUpdateAfterLogin(button))return;
    enterFamilyMode(info);
  }catch(err){
    error.textContent=err?.message||'Connexion impossible.';
  }finally{button.disabled=false}
}
/* Accès administrateur au service famille, détenu par le coffre (propriétaire : js/core/app.js).
   Disponible seulement pour l'administrateur déverrouillé. */
Object.defineProperty(window,'COURSES_ADMIN_ACCESS',{value:Object.freeze({
  available:()=>!state.family&&!state.locked&&(state.demo||!!vaultRecord()),
  credentials:()=>state.family||state.locked||!state.familyAdmin?null:{...state.familyAdmin},
  async save(credentials){
    const familyAdmin={email:String(credentials?.email||'').trim().toLowerCase(),password:String(credentials?.password||'')};
    if(!familyAdmin.email||!familyAdmin.password)throw new Error('Entre l’e-mail et le mot de passe du compte administrateur.');
    if(vaultRecord()){
      if(!vaultSeal)throw new Error('Déverrouille l’application puis réessaie.');
      await vaultSeal(familyAdmin);
    }
    state.familyAdmin=familyAdmin;
    return true;
  }
}),configurable:false,enumerable:false,writable:false});
/* Compte famille : liste partagée via le service famille, aucun coffre ni verrouillage. */
function enterFamilyMode(info,options={}){
  state.family=true;
  state.usage=loadJson(STORAGE.usage,{})||{};
  enterLocalMode(options);
  familyStatus();
  setAccountKind('family');
  if(info?.needsDeviceName)openFamilyDeviceDialog();
  void prepareFamilyUpdate();
}
/* Pastille du compte famille : hors ligne, la liste de l'appareil reste utilisable. */
function familyStatus(){
  if(navigator.onLine===false)status('is-waiting','Hors ligne','Liste famille enregistrée sur cet appareil');
  else status('','Synchronisé','Liste famille');
}
function leaveFamilyMode(){
  state.family=false;state.demo=false;state.items=[];state.usage={};
  setAccountKind('');
}
/* Variante d'interface du compte (famille ou administrateur) : les modules propriétaires
   des Réglages et du Catalogue s'y adaptent via l'événement courses:account-changed. */
function setAccountKind(kind){
  if(kind)document.documentElement.dataset.account=kind;
  else delete document.documentElement.dataset.account;
  document.dispatchEvent(new CustomEvent('courses:account-changed',{detail:{kind:kind||'admin'}}));
}
function relativeActivity(value){
  const time=Date.parse(value||'');
  if(!Number.isFinite(time))return '';
  const minutes=Math.max(0,Math.round((Date.now()-time)/60000));
  if(minutes<2)return 'À l’instant';
  if(minutes<60)return 'Il y a '+minutes+' min';
  const hours=Math.round(minutes/60);
  if(hours<24)return 'Il y a '+hours+' h';
  const days=Math.round(hours/24);
  return days<=1?'Hier':'Il y a '+days+' j';
}
async function refreshFamilyDevices(){
  if(!state.family||!window.COURSES_FAMILY)return [];
  const name=window.COURSES_FAMILY.currentName();
  const summary=$('#settingsFamilyDevicesSummary');
  let devices=[];
  try{devices=await window.COURSES_FAMILY.listDevices()}catch(_){}
  if(summary)summary.textContent='Famille '+name+(devices.length?' · '+devices.length+' appareil'+(devices.length>1?'s':''):'');
  return devices;
}
async function openFamilyDevices(){
  const list=UI.familyDevicesList;
  list.innerHTML='';
  showNeutralDialog(UI.familyDevicesDialog);
  const devices=await refreshFamilyDevices();
  list.innerHTML=devices.length?devices.map(device=>'<div class="connection-sync-line"><span>'+esc(device.nom)+'</span><span'+(device.current?' class="is-current"':'')+'>'+esc(device.current?'Cet appareil':relativeActivity(device.derniere_activite))+'</span></div>').join(''):'<div class="connection-sync-line"><span>Aucun appareil</span><span></span></div>';
}
/* Idées et corrections (compte famille) : envoyés à l'admin via la table « retours ». */
const FAMILY_FEEDBACK_TYPES=Object.freeze({
  idee:{label:'Idée',placeholder:'Votre idée pour améliorer l’application…'},
  correction:{label:'Correction',placeholder:'Ce qui ne marche pas ou est à corriger…'}
});
let familyFeedbackType='idee';
function selectFamilyFeedbackType(type){
  familyFeedbackType=FAMILY_FEEDBACK_TYPES[type]?type:'idee';
  UI.familyFeedbackDialog?.querySelectorAll('.family-feedback-type').forEach(button=>{
    const active=button.dataset.type===familyFeedbackType;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-checked',String(active));
  });
  if(UI.familyFeedbackMessage)UI.familyFeedbackMessage.placeholder=FAMILY_FEEDBACK_TYPES[familyFeedbackType].placeholder;
}
function setFamilyFeedbackStatus(message,error=false){
  const node=UI.familyFeedbackStatus;
  if(!node)return;
  node.textContent=message||'';
  node.classList.toggle('is-error',!!error);
  node.classList.toggle('is-visible',!!message);
}
async function renderFamilyFeedbackList(){
  const list=UI.familyFeedbackList;
  if(!list||!window.COURSES_FAMILY)return;
  let rows=[];
  try{rows=await window.COURSES_FAMILY.listFeedback()}catch(_){}
  list.innerHTML=rows.length?rows.map(row=>{
    const done=row.statut==='traite';
    return '<div class="connection-sync-line family-feedback-line"><span><b>'+esc(FAMILY_FEEDBACK_TYPES[row.type]?.label||'Idée')+'</b> '+esc(row.message)+'</span><span'+(done?' class="is-done"':'')+'>'+(done?'Traité':'Envoyé')+'</span></div>';
  }).join(''):'<div class="connection-sync-line"><span>Aucun envoi pour le moment</span><span></span></div>';
}
function openFamilyFeedback(){
  if(!UI.familyFeedbackDialog)return;
  selectFamilyFeedbackType('idee');
  UI.familyFeedbackMessage.value='';
  UI.familyFeedbackSend.disabled=false;
  setFamilyFeedbackStatus('');
  UI.familyFeedbackList.innerHTML='';
  showNeutralDialog(UI.familyFeedbackDialog);
  void renderFamilyFeedbackList();
}
async function sendFamilyFeedback(){
  const message=String(UI.familyFeedbackMessage.value||'').trim();
  if(message.length<3){setFamilyFeedbackStatus('Écrivez quelques mots.',true);return}
  UI.familyFeedbackSend.disabled=true;
  setFamilyFeedbackStatus('');
  try{
    const version=document.querySelector('.page-version')?.textContent?.trim()||'';
    await window.COURSES_FAMILY.sendFeedback({type:familyFeedbackType,message,contexte:{version}});
    UI.familyFeedbackMessage.value='';
    UI.familyFeedbackMessage.blur();
    setFamilyFeedbackStatus('Merci, c’est transmis à l’administrateur.');
    void renderFamilyFeedbackList();
  }catch(_){
    setFamilyFeedbackStatus('Envoi impossible, réessayez.',true);
  }finally{UI.familyFeedbackSend.disabled=false}
}
function openFamilyDeviceDialog(){
  const dialog=UI.familyDeviceDialog;
  if(!dialog)return;
  UI.familyDeviceName.value='';
  clearDialogFeedback(UI.familyDeviceFeedback);
  showNeutralDialog(dialog);
}
async function saveFamilyDeviceName(){
  const name=UI.familyDeviceName.value.trim();
  if(!name){setDialogFeedback(UI.familyDeviceFeedback,'Donne un nom à cet appareil.','error');return}
  UI.familyDeviceSave.disabled=true;
  try{
    await window.COURSES_FAMILY.registerDevice(name);
    UI.familyDeviceDialog.close();
    toast('Appareil enregistré');
  }catch(_){
    setDialogFeedback(UI.familyDeviceFeedback,'Enregistrement impossible. Réessaie.','error');
  }finally{UI.familyDeviceSave.disabled=false}
}
document.addEventListener('courses:family-list-updated',event=>{
  if(!state.family)return;
  state.items=Array.isArray(event.detail?.items)?event.detail.items:[];
  renderSelectionAndList();
});
document.addEventListener('courses:family-revoked',()=>{
  if(!state.family)return;
  leaveFamilyMode();forgetAccount();renderView();
  showLogin('Cet appareil a été déconnecté par l’administrateur.');
});
/* Mode local (sans Home Assistant) : liste conservée sur cet appareil. */
// keepStartScreen : ouverture d'un compte famille, l'écran Bonjour et sa barre restent jusqu'à la fin.
function enterLocalMode({keepStartScreen=false}={}){
  state.demo=true;state.locked=false;state.adminVault=false;clearLockTimers();wipeMemoryCredentials();
  state.loading=false;state.error='';
  state.items=loadJson(DEMO_KEY,[])||[];
  if(!keepStartScreen)hideSecurity();status('',STATUS_TEXT.demoTitle,STATUS_TEXT.demoDetail);renderView();
}
/* Admin dont le coffre est vide : liste locale comme le mode test, mais coffre déverrouillé
   (accès Supabase admin, rescellement) et verrouillage automatique actifs. */
function enterAdminVaultMode(password,familyAdmin){
  enterLocalMode();
  state.adminVault=true;
  state.familyAdmin=familyAdmin?.email&&familyAdmin?.password?{email:String(familyAdmin.email),password:String(familyAdmin.password)}:null;
  rememberVaultSeal(password);
  armIdleLock();
}
/* Connexion Home Assistant depuis l'admin déverrouillé : la clé du coffre (dérivée du mot de passe,
   NON exportable) traverse l'aller-retour OAuth dans IndexedDB, pour ranger l'autorisation au retour
   sans redemander le mot de passe. Jamais le mot de passe lui-même ; effacée au retour, à l'abandon
   (20 min, comme l'état OAuth) et à la déconnexion. */
const OAUTH_CARRY_DB='courses-oauth-carry',OAUTH_CARRY_MAX_MS=20*60*1000;
function oauthCarryStore(mode,run){
  return new Promise((resolve,reject)=>{
    let open;
    try{open=indexedDB.open(OAUTH_CARRY_DB,1)}catch(error){reject(error);return}
    open.onupgradeneeded=()=>open.result.createObjectStore('carry');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result,tx=db.transaction('carry',mode),request=run(tx.objectStore('carry'));
      tx.oncomplete=()=>{db.close();resolve(request?.result)};
      tx.onerror=tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
async function saveOAuthCarry(nonce){
  if(!vaultCarryKey||!vaultRecord()||!window.indexedDB)return;
  const key=await vaultCarryKey();
  await oauthCarryStore('readwrite',store=>store.put({key,nonce,createdAt:Date.now()},'vault'));
}
async function takeOAuthCarry(nonce){
  if(!window.indexedDB)return null;
  try{
    const carry=await oauthCarryStore('readonly',store=>store.get('vault'));
    await clearOAuthCarry();
    if(!carry?.key||carry.nonce!==nonce||Date.now()-Number(carry.createdAt||0)>OAUTH_CARRY_MAX_MS)return null;
    return carry.key;
  }catch(_){return null}
}
function clearOAuthCarry(){
  if(!window.indexedDB)return Promise.resolve();
  return oauthCarryStore('readwrite',store=>store.delete('vault')).catch(()=>{});
}
/* Mise à jour de l'admin, appliquée quand il quitte l'appli sans la fermer (flèche de Réglages, version
   déjà installée) : l'appli redémarre pendant qu'elle n'est pas visible et revient déverrouillée, sur la
   même page. La clé du coffre (NON exportable, jamais le mot de passe) traverse ce redémarrage comme pour
   l'aller-retour Home Assistant : usage unique, jeton lié à cette session de l'appli (sessionStorage, perdu
   si l'appli est fermée), valable au plus le délai de verrouillage automatique compté depuis le départ ;
   effacée dès sa lecture, au verrouillage et à la déconnexion. Au-delà du délai : mot de passe, comme avant. */
let adminUpdateReady=false;
const UPDATE_CARRY_NONCE_KEY='courses-update-carry-nonce',UPDATE_CARRY_VIEW_KEY='courses-update-carry-view';
async function saveUpdateCarry(backgroundedAt){
  if(state.locked||state.family||!vaultCarryKey||!vaultRecord()||!window.indexedDB)return false;
  const nonce=crypto.randomUUID?crypto.randomUUID():secureRandomToken();
  const key=await vaultCarryKey();
  await oauthCarryStore('readwrite',store=>store.put({key,nonce,backgroundedAt,lockAfterMs:autoLockDelayMs()},'update'));
  sessionStorage.setItem(UPDATE_CARRY_NONCE_KEY,nonce);
  sessionStorage.setItem(UPDATE_CARRY_VIEW_KEY,state.view);
  return true;
}
async function takeUpdateCarry(){
  let nonce='',view='';
  try{
    nonce=sessionStorage.getItem(UPDATE_CARRY_NONCE_KEY)||'';view=sessionStorage.getItem(UPDATE_CARRY_VIEW_KEY)||'';
    sessionStorage.removeItem(UPDATE_CARRY_NONCE_KEY);sessionStorage.removeItem(UPDATE_CARRY_VIEW_KEY);
  }catch(_){}
  if(!window.indexedDB)return null;
  try{
    const carry=await oauthCarryStore('readonly',store=>store.get('update'));
    await clearUpdateCarry();
    const backgroundedAt=Number(carry?.backgroundedAt||0),lockAfterMs=Number(carry?.lockAfterMs||0);
    if(!nonce||!carry?.key||carry.nonce!==nonce||!backgroundedAt||Date.now()-backgroundedAt>=lockAfterMs)return null;
    return {key:carry.key,backgroundedAt,view};
  }catch(_){return null}
}
function clearUpdateCarry(){
  try{sessionStorage.removeItem(UPDATE_CARRY_NONCE_KEY);sessionStorage.removeItem(UPDATE_CARRY_VIEW_KEY)}catch(_){}
  if(!window.indexedDB)return Promise.resolve();
  return oauthCarryStore('readwrite',store=>store.delete('update')).catch(()=>{});
}
// Départ de l'appli (non fermée) avec une nouvelle version prête : redémarrage hors de la vue.
// Rien en cours (popup, saisie) ; sinon la version s'appliquera au verrouillage suivant.
async function applyAdminUpdateInBackground(){
  if(!adminUpdateReady||state.locked||state.family||lockExempt()||!vaultRecord()||familyUpdateBusy())return false;
  adminUpdateReady=false;
  try{if(!await saveUpdateCarry(state.backgroundedAt||Date.now()))return false}
  catch(_){void clearUpdateCarry();return false}
  location.reload();
  return true;
}
/* Redémarrage sur la nouvelle version : le coffre s'ouvre avec la clé transportée, la page quittée est
   rétablie et le verrouillage en arrière-plan reprend depuis l'heure du départ. Sinon : mot de passe. */
async function resumeAfterUpdate(){
  const carried=await takeUpdateCarry();
  const record=vaultRecord();
  if(!carried||!record)return false;
  let payload;
  try{payload=await openVaultWithKey(record,carried.key)}catch(_){return false}
  if(!payload.refresh_token)return false;
  const {salt,iterations}=vaultParts(record);
  state.vaultCode=!!payload.vault_code;
  verifyAdminPasswordLater(payload.family_admin);
  state.demo=false;state.adminVault=false;
  state.haUrl=normalizeHaUrl(payload.ha_url);
  state.refreshToken=String(payload.refresh_token||'');
  state.familyAdmin=payload.family_admin||null;
  rememberVaultSealWithKey(carried.key,salt,iterations);
  state.locked=false;
  if(['list','catalog','settings'].includes(carried.view))state.view=carried.view;
  await restoreOfflineState();
  if(state.view==='list')await listIconsReady();
  renderView();
  hideSecurity();
  state.backgroundedAt=carried.backgroundedAt;
  if(document.visibilityState==='hidden')armBackgroundLock();
  await connectFromRefresh();
  return true;
}
/* Retour OAuth : l'autorisation est rangée dans le coffre existant avec la clé transportée.
   Échec (clé absente, expirée ou coffre modifié) : on revient à la saisie du mot de passe. */
async function completeOAuthWithCarry(key){
  const record=vaultRecord();
  let previous;
  try{previous=await openVaultWithKey(record,key)}catch(_){return false}
  const {salt,iterations}=vaultParts(record);
  const data=await exchangeCodeRaw(state.pendingOAuthCode,state.pendingOAuthState);
  if(!data?.refresh_token||!data?.access_token)throw new Error('Réponse OAuth incomplète');
  const familyAdmin=previous.family_admin||null;
  state.vaultCode=!!previous.vault_code;
  saveJson(STORAGE.vault,await sealVaultWithKey(vaultPayload(data.refresh_token,state.haUrl,familyAdmin,state.vaultCode),key,salt,iterations));
  deleteKey(STORAGE.auth);deleteKey(STORAGE.haUrl);
  state.familyAdmin=familyAdmin;state.demo=false;state.adminVault=false;
  rememberVaultSealWithKey(key,salt,iterations);
  state.refreshToken=String(data.refresh_token);
  state.accessToken=String(data.access_token);
  state.accessTokenExpiresAt=Date.now()+Number(data.expires_in||1800)*1000;
  state.locked=false;
  clearOAuthState();state.pendingOAuthCode='';state.pendingOAuthState='';
  hideSecurity();
  // Autorisation rangée : un Home Assistant momentanément injoignable se reconnecte comme d'habitude.
  try{await connectAuthorized(state.accessToken)}
  catch(error){status('is-waiting','Reconnexion…',error?.message||'Home Assistant momentanément indisponible');armIdleLock();scheduleReconnect()}
  openVaultCodeStepIfNeeded();
  return true;
}
async function beginOAuth(){
  const feedback=UI.connectionDialogFeedback;
  const value=normalizeHaUrl(UI.connectionHaUrl.value);
  if(!value){setDialogFeedback(feedback,'Entre une adresse HTTPS Home Assistant valide.','error');return}
  state.demo=false;
  state.haUrl=value;
  // Do not persist the HA URL in plaintext. It survives the OAuth round-trip only in this tab.
  deleteKey(STORAGE.haUrl);
  const nonce=crypto.randomUUID?crypto.randomUUID():secureRandomToken();
  const oauthState={nonce,haUrl:value,createdAt:Date.now()};
  try{
    sessionStorage.setItem(OAUTH_STATE_KEY,JSON.stringify(oauthState));
    // Temporary fallback for iOS/PWA OAuth navigation. Contains no credential and is deleted after the callback.
    saveJson(OAUTH_TEMP_KEY,oauthState);
  }catch(_){
    setDialogFeedback(feedback,'Le stockage temporaire du navigateur est indisponible.','error');return;
  }
  // Sans clé transportée (stockage refusé), le retour redemandera simplement le mot de passe.
  try{await saveOAuthCarry(nonce)}catch(_){}
  const authorize=value+'/auth/authorize?client_id='+encodeURIComponent(CLIENT_ID)+'&redirect_uri='+encodeURIComponent(REDIRECT_URI)+'&state='+encodeURIComponent(nonce);
  location.assign(authorize);
}
/* Bouton « Déconnecter cet appareil » de l'écran de déverrouillage : le coffre (verrouillé) est
   effacé sans être ouvert ; il faudra se reconnecter (Supabase puis Home Assistant). */
function signOutFromLockScreen(){
  if(!vaultRecord())return;
  if(!confirm('Déconnecter cet appareil ?\n\nLe coffre sera effacé. Pour revenir, il faudra ton mot de passe puis la connexion Home Assistant.'))return;
  clearLocalConnectionData();
  forgetAccount();
  renderProducts();renderList();
  showLogin('Appareil déconnecté.');
}
/* À chaque déverrouillage, en ligne : le mot de passe admin rangé dans le coffre est revérifié
   auprès de Supabase, en arrière-plan. Refusé (changé dans Supabase) → appareil déconnecté si le coffre
   s'ouvre encore avec ce mot de passe ; sinon (mot de passe du coffre propre) seul l'accès Supabase est oublié.
   Service injoignable, hors ligne ou trop d'essais → rien ne change (le coffre reste local). */
function verifyAdminPasswordLater(familyAdmin){
  if(!familyAdmin?.email||!familyAdmin?.password||navigator.onLine===false)return;
  const service=window.COURSES_FAMILY;
  if(!service?.adminVerify)return;
  const vault=localStorage.getItem(STORAGE.vault);
  service.adminVerify(familyAdmin.password,familyAdmin.email).catch(async error=>{
    // Seul un refus net du mot de passe déconnecte, et seulement si le même coffre est toujours là.
    if(error?.code!=='wrong'||state.family||localStorage.getItem(STORAGE.vault)!==vault)return;
    // Coffre à mot de passe propre : l'appareil reste connecté, seul l'accès Supabase rangé est oublié
    // (Familles et Bureau le redemanderont).
    if(state.vaultCode){state.familyAdmin=null;try{await vaultSeal?.(null)}catch(_){}return}
    await revoke();
    UI.securityError.textContent='Ton mot de passe a changé : reconnecte-toi avec le nouveau.';
  });
}
async function revoke(){
  if(state.family){
    // Page de connexion affichée tout de suite (pas de passage par Ma liste),
    // la déconnexion du service famille se termine derrière.
    forgetAccount();
    showLogin();
    // Les popups (au-dessus de tout) ne se ferment qu'une fois l'écran de connexion peint :
    // aucune image de l'app (Ma liste, Réglages) n'apparaît entre les deux.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    UI.settingsDialog.close();
    UI.familyDeviceDialog?.close();
    await window.COURSES_FAMILY?.signOut();
    leaveFamilyMode();
    renderView();
    return;
  }
  state.demo=false;
  if(state.refreshToken&&state.haUrl){
    try{await fetch(state.haUrl+'/auth/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:state.refreshToken})})}catch(_){}
  }
  clearLocalConnectionData();
  forgetAccount();
  UI.settingsDialog.close();
  showLogin();
}

function websocketUrl(){const u=new URL(state.haUrl);u.protocol=u.protocol==='https:'?'wss:':'ws:';u.pathname=(u.pathname.replace(/\/$/,'')+'/api/websocket');u.search='';u.hash='';return u.toString()}
function request(payload){
  return new Promise((resolve,reject)=>{
    if(!state.ws||state.ws.readyState!==WebSocket.OPEN){reject(new Error('Connexion interrompue'));return}
    const id=state.seq++,timer=setTimeout(()=>{state.pending.delete(id);reject(new Error('Home Assistant ne répond pas'))},HA_TIMING.requestTimeoutMs);
    state.pending.set(id,{resolve,reject,timer});
    state.ws.send(JSON.stringify({id,...payload}));
  });
}
function haClientIsConnected(){
  return !state.locked&&!state.demo&&state.ws?.readyState===WebSocket.OPEN;
}
function validateHaClientPayload(payload){
  if(!payload||typeof payload!=='object'||Array.isArray(payload)||payload.type==='auth'){
    throw new Error('Requête Home Assistant invalide');
  }
}
async function haClientRequest(payload){
  validateHaClientPayload(payload);
  if(state.demo)throw new Error('Home Assistant indisponible en mode test.');
  if(state.locked)throw new Error(STATUS_TEXT.unlockRequired);
  if(!haClientIsConnected()){
    UI.refreshBtn?.click();
    const started=Date.now();
    while(Date.now()-started<1800){
      if(state.locked)throw new Error(STATUS_TEXT.unlockRequired);
      if(state.demo)throw new Error('Home Assistant indisponible en mode test.');
      if(haClientIsConnected())break;
      await new Promise(resolve=>setTimeout(resolve,60));
    }
  }
  if(!haClientIsConnected())throw new Error('Connexion Home Assistant indisponible.');
  return request(payload);
}
const haTodoSubscriptions=new Map();
function subscribeMissingTodo(entityId,onUpdate){
  if(entityId!=='todo.courses_demandes'||typeof onUpdate!=='function')throw new Error('Abonnement demandes invalide');
  if(!haClientIsConnected())throw new Error('Home Assistant indisponible');
  return new Promise((resolve,reject)=>{
    const id=state.seq++;
    const timer=setTimeout(()=>{
      state.pending.delete(id);haTodoSubscriptions.delete(id);
      reject(new Error('Abonnement demandes expiré'));
    },HA_TIMING.requestTimeoutMs);
    state.pending.set(id,{resolve,reject,timer});
    haTodoSubscriptions.set(id,onUpdate);
    state.ws.send(JSON.stringify({id,type:'todo/item/subscribe',entity_id:entityId}));
  });
}
const COURSES_HA_CLIENT=Object.freeze({
  request:payload=>haClientRequest(payload),
  callService:(domain,service,serviceData={})=>haClientRequest({type:'call_service',domain,service,service_data:serviceData}),
  getStates:()=>haClientRequest({type:'get_states'}),
  isConnected:haClientIsConnected,
  subscribeMissingTodo
});
Object.defineProperty(window,'COURSES_HA_CLIENT',{
  value:COURSES_HA_CLIENT,
  configurable:false,
  enumerable:false,
  writable:false
});
function todoList(){
  return request({type:'todo/item/list',entity_id:state.entity});
}
function todoService(service,serviceData){
  return request({
    type:'call_service',
    domain:'todo',
    service,
    service_data:serviceData,
    target:{entity_id:state.entity}
  });
}
function todoMove(uid,previousUid=''){
  const payload={type:'todo/item/move',entity_id:state.entity,uid};
  if(previousUid)payload.previous_uid=previousUid;
  return request(payload);
}
function scheduleListRefresh(delay=HA_TIMING.eventRefreshDelayMs){
  if(state.listReorderBusy){
    state.listReorderRefreshPending=true;
    return;
  }
  if(catalogQuantityQueue.size){
    clearTimeout(state.listRefreshTimer);
    state.listRefreshTimer=null;
    return;
  }
  clearTimeout(state.listRefreshTimer);
  state.listRefreshTimer=setTimeout(()=>{
    state.listRefreshTimer=null;
    if(catalogQuantityQueue.size)return;
    refreshItems();
  },delay);
}
function connectWs(token){
  return new Promise((resolve,reject)=>{
    state.intentionalClose=false;
    const ws=new WebSocket(websocketUrl());state.ws=ws;
    let authed=false;
    const timeout=setTimeout(()=>{try{ws.close()}catch(_){}reject(new Error('Connexion distante impossible'))},HA_TIMING.requestTimeoutMs);
    ws.onmessage=event=>{
      let msg;try{msg=JSON.parse(event.data)}catch(_){return}
      if(msg.type==='auth_required'){ws.send(JSON.stringify({type:'auth',access_token:token}));return}
      if(msg.type==='auth_invalid'){clearTimeout(timeout);reject(authRejectedError('Autorisation Home Assistant invalide'));return}
      if(msg.type==='auth_ok'){authed=true;clearTimeout(timeout);resolve();return}
      if(msg.type==='result'&&state.pending.has(msg.id)){const p=state.pending.get(msg.id);state.pending.delete(msg.id);clearTimeout(p.timer);if(!msg.success)haTodoSubscriptions.delete(msg.id);msg.success?p.resolve(msg.result):p.reject(new Error(msg.error?.message||'Erreur Home Assistant'));return}
      if(msg.type==='event'&&haTodoSubscriptions.has(msg.id)){
        try{haTodoSubscriptions.get(msg.id)(msg.event)}catch(error){console.warn('courses-app: événement demandes',error)}
      }
      if(msg.type==='event'&&msg.event?.variables?.trigger?.entity_id===state.entity)scheduleListRefresh();
    };
    ws.onerror=()=>{if(!authed){clearTimeout(timeout);reject(new Error('WebSocket Home Assistant indisponible'))}};
    ws.onclose=()=>{
      state.pending.forEach(p=>{clearTimeout(p.timer);p.reject(new Error('Connexion interrompue'))});state.pending.clear();
      haTodoSubscriptions.clear();
      if(authed&&!state.intentionalClose&&!state.locked&&state.refreshToken){status('is-waiting','Reconnexion…','Home Assistant');scheduleReconnect()}
    };
  });
}
async function discoverEntities(){
  const saved=String(localStorage.getItem(STORAGE.entity)||'').trim();
  state.entity=URL_ENTITY||saved||COURSES_ENTITY;
  try{
    const states=await request({type:'get_states'});
    state.entities=states.filter(s=>String(s.entity_id||'').startsWith('todo.')&&s.entity_id!=='todo.courses_demandes'&&s.entity_id!=='todo.courses_notifications').map(s=>({id:s.entity_id,name:s.attributes?.friendly_name||s.entity_id}));
    const preferred=preferredTodoEntity(state.entities);
    if(preferred){
      state.entity=preferred.id;
      localStorage.setItem(STORAGE.entity,state.entity);
    }
  }catch(error){
    state.entities=[];
    console.warn('courses-app: get_states',error);
  }
  return state.entity;
}
async function subscribe(){try{await request({type:'subscribe_trigger',trigger:{platform:'state',entity_id:state.entity}})}catch(_){}
}
async function refreshItems(){
  if(state.demo){
    state.items=loadJson(DEMO_KEY,[])||[];
    state.loading=false;state.error='';
    renderSelectionAndList();
    status('',STATUS_TEXT.demoTitle,STATUS_TEXT.demoDetail);
    return;
  }
  if(!state.entity)return;
  try{
    const result=await todoList();
    const incoming=Array.isArray(result?.items)?result.items:[];
    state.items=incoming.filter(item=>!state.pendingRemoval.has(norm(itemSummary(item))));
    state.loading=false;state.error='';syncProductSelection();
    renderList();
    status('', 'Synchronisé',state.entities.find(e=>e.id===state.entity)?.name||state.entity);
  }catch(error){
    state.loading=false;
    state.error=error.message||'Liste Courses indisponible';
    renderList();
    status('is-error','Courses indisponible',state.error);
  }
}
function productQuantity(name){
  return activeGroups().find(group=>norm(group.summary)===norm(name))?.count||0;
}
async function ensureProductQuantity(name,target,recipe=null){
  const product=BY_NAME.get(norm(name));
  const goal=Number(target);
  const failed=(added=0)=>({added,failed:1,present:0});
  if(!product||!Number.isSafeInteger(goal)||goal<1||goal>100)return failed();
  const item=product.name,key=norm(item),entity=state.entity,demo=state.demo;
  if(state.locked||state.productBusy.has(key))return failed();
  let quantity=productQuantity(item),added=0;
  if(quantity>=goal)return {added:0,failed:0,present:1};
  state.productBusy.add(key);
  try{
    while(quantity<goal){
      if(state.locked||state.demo!==demo||state.entity!==entity)return failed(added);
      const description=recipe?.dish?writeDishNote('',[],recipe.dish):'';
      if(!await addItem(item,{source:'dish',description}))return failed(added);
      added+=1;
      const next=productQuantity(item);
      // Stop after an unconfirmed refresh rather than retrying an accepted write.
      if(next<=quantity)return failed(added);
      quantity=next;
    }
    return {added,failed:0,present:0};
  }catch(error){
    return failed(added);
  }finally{
    state.productBusy.delete(key);
    renderSelectionAndList();
  }
}
// Plats ajoutés partagés entre appareils : chaque article concerné porte dans Home Assistant une
// note « Plat : Carbonara (4) » (ou « Plats : Carbonara (4), Bolognaise (5) » ; le nombre est le
// nombre d'ingrédients du plat). Une unité ajoutée à la liste à cause d'un plat porte en plus
// « Ajouté pour : Carbonara » : c'est la seule que l'annulation du plat retire.
// La liste reste la seule source : un article acheté emporte sa note.
const DISH_NOTE_LINE=/^Plats? : (.*)$/m;
const DISH_OWNER_LINE=/^Ajouté pour : (.*)$/m;
const DISH_NEEDS_LINE=/^Besoins recettes v1 : (.*)$/m;
const MANUAL_ORIGIN_LINE=/^Origine : manuelle$/m;
// Quantité saisie au sélecteur du Catalogue (produits au poids ou au volume) : un seul article porte
// « Quantité manuelle v1 : 1250 g », « Quantité manuelle v1 : 400 ml » ou « Quantité manuelle v1 : 12 pièces »
// (unité de base du produit ; œufs au nombre). Le compteur d'unités reste le comportement par défaut.
const MANUAL_GRAMS_LINE=/^Quantité manuelle v1 : (\d{1,5}) (?:g|ml|pièces)$/m;
const MANUAL_GRAMS_MAX=10000;
// Unités du sélecteur du Catalogue (voir openProductQuantityEditor). factor : unité affichée et tapée → unité enregistrée (1 cl = 10 ml).
const MANUAL_UNITS=Object.freeze({
  g:Object.freeze({step:50,max:MANUAL_GRAMS_MAX,factor:1,label:'g',noun:'le poids',field:'en grammes',error:'Poids non enregistré'}),
  ml:Object.freeze({step:100,max:3000,factor:10,label:'cl',noun:'la quantité',field:'en centilitres',error:'Quantité non enregistrée'}),
  // token : mot écrit dans la note (« 12 pièces ») quand il diffère de la clé de l'unité.
  // label : mot par défaut ; chaque produit au nombre a le sien (manualUnitLabel).
  piece:Object.freeze({step:1,max:99,factor:1,label:'œufs',noun:'le nombre',field:'en nombre',error:'Nombre non enregistré',token:'pièces'})
});
// Mot affiché après la valeur : g, cl, ou le mot du produit au nombre (« œufs », « tranches »…).
function manualUnitLabel(name){
  const unit=manualEntryUnit(name);
  if(unit!=='piece')return MANUAL_UNITS[unit]?.label||'';
  return window.COURSES_QUANTITIES?.getManualCountLabel?.(name)||MANUAL_UNITS.piece.label;
}
function manualGramsOf(description){
  const value=Number(String(description||'').match(MANUAL_GRAMS_LINE)?.[1]);
  return Number.isSafeInteger(value)&&value>0&&value<=MANUAL_GRAMS_MAX?value:0;
}
function manualGramsState(name){
  const key=norm(name);
  let grams=0,items=0;
  state.items.forEach(item=>{
    if(!isPendingItem(item)||norm(itemSummary(item))!==key)return;
    const value=manualGramsOf(item.description);
    if(value){grams+=value;items++}
  });
  return {grams,items};
}
function formatManualGrams(name,grams){
  // Produits au nombre : « 12 œufs », « 8 tranches » (badge sur deux lignes « 12 » / « œufs »).
  if(manualEntryUnit(name)==='piece')return grams+' '+manualUnitLabel(name);
  const format=window.COURSES_QUANTITIES?.formatNeed;
  if(typeof format==='function')return format(name,grams);
  return grams>=1000?String(Math.round(grams/10)/100).replace('.',',')+' kg':grams+' g';
}
// Remplace les unités manuelles du produit par un poids ou un volume (0 = retire la quantité).
// Les articles liés à un plat ne sont jamais retirés : ils perdent seulement la ligne de quantité.
async function setManualGrams(name,grams){
  const product=BY_NAME.get(norm(name));
  const value=Math.round(Number(grams));
  const config=product?MANUAL_UNITS[manualEntryUnit(product.name)]:null;
  if(!config||!Number.isSafeInteger(value)||value<0||value>config.max)return false;
  const item=product.name,key=norm(item);
  if(state.locked||state.productBusy.has(key))return false;
  await catalogQuantityQueue.get(key)?.promise;
  const line=value?'Quantité manuelle v1 : '+value+' '+(config.token||manualEntryUnit(product.name)):'';
  const concerned=entry=>isPendingItem(entry)&&norm(itemSummary(entry))===key;
  const linked=entry=>Boolean(dishNoteOwner(entry.description)||parseDishNote(entry.description).length);
  // Plan commun aux trois modes : article conservé (poids mis à jour), articles retirés, notes nettoyées.
  const plan=items=>{
    const measured=items.filter(entry=>concerned(entry)&&manualGramsOf(entry.description));
    const keep=value?measured[0]||null:null;
    const drop=[],strip=[];
    measured.filter(entry=>entry!==keep).forEach(entry=>(linked(entry)?strip:drop).push(entry));
    // Produits au nombre : 0 retire aussi les paquets du compteur (jamais les pièces des plats).
    if(value||config===MANUAL_UNITS.piece)items.filter(entry=>concerned(entry)&&!manualGramsOf(entry.description)&&!linked(entry)).forEach(entry=>drop.push(entry));
    return {keep,drop,strip};
  };
  const message=value?item+' · '+formatManualGrams(item,value):item+' retiré';
  state.productBusy.add(key);
  try{
    if(state.demo){
      let items=loadJson(DEMO_KEY,[])||[];
      const {keep,drop,strip}=plan(items);
      items=items.filter(entry=>!drop.includes(entry)).map(entry=>{
        if(entry===keep||strip.includes(entry))return {...entry,description:setNoteLine(String(entry.description||''),MANUAL_GRAMS_LINE,entry===keep?line:'')};
        return entry;
      });
      if(value&&!keep)items.push({uid:'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2),summary:item,status:'needs_action',description:line});
      saveLocalItems(items);state.items=items;
      if(value)recordUsage(item);
      window.CoursesHaptics?.play('add');toast(message);renderSelectionAndList();
      return true;
    }
    if(!state.entity)throw new Error('Liste Home Assistant indisponible');
    const {keep,drop,strip}=plan(state.items);
    // Hors ligne, seul un premier poids peut être mis en file : modifier un article existant demande Home Assistant.
    if(!socketReady()&&!keep&&!drop.length&&!strip.length&&value){
      return await addItem(item,{description:line});
    }
    if(!socketReady())throw new Error('Connexion à Home Assistant nécessaire pour modifier '+config.noun);
    if([keep,...drop,...strip].some(entry=>entry&&!itemUid(entry)))throw new Error('Liste en cours de synchronisation, réessayez');
    if(keep)await todoService('update_item',{item:itemUid(keep),description:setNoteLine(String(keep.description||''),MANUAL_GRAMS_LINE,line)});
    else if(value)await todoService('add_item',{item,description:line});
    for(const entry of strip)await todoService('update_item',{item:itemUid(entry),description:setNoteLine(String(entry.description||''),MANUAL_GRAMS_LINE,'')});
    for(const entry of drop)await completeTodoItem(itemUid(entry));
    if(value)recordUsage(item);
    window.CoursesHaptics?.play('add');toast(message);
    await refreshItems();
    return true;
  }catch(error){
    toast(config.error);
    status('is-error','Erreur',error.message||config.error);
    return false;
  }finally{
    state.productBusy.delete(key);
    renderSelectionAndList();
  }
}
function parseDishNeeds(description){
  const match=String(description||'').match(DISH_NEEDS_LINE);
  if(!match)return [];
  try{
    const rows=JSON.parse(match[1]);
    return Array.isArray(rows)?rows.filter(row=>Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&row[0].length<=100&&Number.isFinite(row[1])&&row[1]>0&&row[1]<=100000&&['g','ml','piece'].includes(row[2])):[];
  }catch(_){return []}
}
function withDishNeed(description,dish,need){
  if(!Array.isArray(need)||!Number.isFinite(need[0])||need[0]<=0||need[0]>100000||!['g','ml','piece'].includes(need[1]))return String(description||'');
  const rows=parseDishNeeds(description).filter(row=>row[0]!==dish);
  rows.push([dish,need[0],need[1]]);
  const next=setNoteLine(String(description||''),DISH_NEEDS_LINE,'Besoins recettes v1 : '+JSON.stringify(rows));
  if(next.length>2000)throw new Error('Description de recette trop longue');
  return next;
}
function parseDishNote(description){
  const match=String(description||'').match(DISH_NOTE_LINE);
  if(!match)return [];
  return match[1].split(', ').map(part=>{
    const entry=part.trim().match(/^(.*\S) \((\d+)\)$/);
    return entry?{name:entry[1],total:Number(entry[2])}:null;
  }).filter(Boolean);
}
function dishNoteOwner(description){
  return String(description||'').match(DISH_OWNER_LINE)?.[1]?.trim()||'';
}
function setNoteLine(text,pattern,line){
  if(pattern.test(text))return line?text.replace(pattern,()=>line):text.replace(pattern,'').replace(/\n{2,}/g,'\n').trim();
  if(!line)return text;
  return text.trim()?text.trimEnd()+'\n'+line:line;
}
function writeDishNote(description,dishes,owner){
  let text=String(description||'');
  const line=dishes.length?(dishes.length>1?'Plats : ':'Plat : ')+dishes.map(entry=>entry.name+' ('+entry.total+')').join(', '):'';
  text=setNoteLine(text,DISH_NOTE_LINE,line);
  text=setNoteLine(text,DISH_OWNER_LINE,owner?'Ajouté pour : '+owner:'');
  return text;
}
function withDishNote(description,name,total,{owner=false,need=null,manual=false}={}){
  const dishes=parseDishNote(description).filter(entry=>entry.name!==name);
  dishes.push({name,total});
  let text=writeDishNote(description,dishes,dishNoteOwner(description)||(owner?name:''));
  if(manual&&!dishNoteOwner(text))text=setNoteLine(text,MANUAL_ORIGIN_LINE,'Origine : manuelle');
  return withDishNeed(text,name,need);
}
function withoutDishNote(description,name){
  const dishes=parseDishNote(description).filter(entry=>entry.name!==name);
  const owner=dishNoteOwner(description);
  const text=writeDishNote(description,dishes,owner===name?(dishes[0]?.name||''):owner);
  const rows=parseDishNeeds(text).filter(row=>row[0]!==name);
  return setNoteLine(text,DISH_NEEDS_LINE,rows.length?'Besoins recettes v1 : '+JSON.stringify(rows):'');
}
function listDishNotes(){
  const dishes=new Map();
  state.items.filter(isPendingItem).forEach(item=>{
    const summary=itemSummary(item);
    parseDishNote(item?.description).forEach(({name,total})=>{
      if(!dishes.has(name))dishes.set(name,{name,total:0,ingredients:new Set()});
      const entry=dishes.get(name);
      entry.total=Math.max(entry.total,total);
      if(summary)entry.ingredients.add(summary);
    });
  });
  return [...dishes.values()].map(entry=>({name:entry.name,total:entry.total,ingredients:[...entry.ingredients]}));
}
// Lecture des articles actifs uniquement. Une quantité répétée sur plusieurs unités est
// comptée une seule fois ; un désaccord entre appareils reste indéterminé.
function listRecipeState(name){
  if(state.locked||state.loading||state.error)return null;
  const items=state.items.filter(item=>isPendingItem(item)&&norm(itemSummary(item))===norm(name));
  const links=new Set(),ownedLinks=new Set(),amounts=new Map();
  items.forEach(item=>{
    const notes=parseDishNote(item.description);
    const names=new Set(notes.map(note=>note.name));
    names.forEach(dish=>{links.add(dish);if(dishNoteOwner(item.description))ownedLinks.add(dish)});
    parseDishNeeds(item.description).forEach(([dish,amount,unit])=>{
      if(!names.has(dish))return;
      const previous=amounts.get(dish);
      if(!amounts.has(dish))amounts.set(dish,[amount,unit]);
      else if(!previous||previous[0]!==amount||previous[1]!==unit)amounts.set(dish,null);
    });
  });
  let manual=0,owned=0,unknown=0,measured=0,measuredItems=0;
  const pendingOwners=new Map();
  items.forEach(item=>{
    // Un poids saisi au Catalogue est une quantité manuelle exacte, comptée à part des unités.
    const grams=manualGramsOf(item.description);
    if(grams){measured+=grams;measuredItems++;return}
    const notes=parseDishNote(item.description);
    const owner=dishNoteOwner(item.description);
    if(owner){owned++;if(!notes.length)pendingOwners.set(owner,(pendingOwners.get(owner)||0)+1);return}
    if(MANUAL_ORIGIN_LINE.test(String(item.description||''))||!notes.length||notes.some(note=>ownedLinks.has(note.name)))manual++;
    else unknown++;
  });
  return {count:items.length,manual,owned,unknown,measured,measuredItems,links:[...links],needs:Object.fromEntries(amounts),pendingOwners:Object.fromEntries(pendingOwners),
    signature:JSON.stringify(items.map(item=>[itemUid(item),String(item.description||'')]).sort())};
}
function listItemUids(){
  return state.items.filter(isPendingItem).map(itemUid).filter(Boolean);
}
// Recalcul explicite après l'enregistrement d'un besoin : ne retirer que des occurrences
// de recette dont toutes les origines et quantités sont attestées. Les unités manuelles,
// notes historiques ambiguës et écritures encore partielles restent intactes.
function recipeExcessUids(keys){
  const api=typeof window!=='undefined'?window.COURSES_QUANTITIES:null;
  if(!api?.getPurchaseQuantity)return new Set();
  const excess=new Set();
  for(const key of keys){
    const items=state.items.filter(item=>isPendingItem(item)&&norm(itemSummary(item))===key);
    if(!items.length)continue;
    const name=itemSummary(items[0]),info=listRecipeState(name);
    if(!info||info.unknown||!info.links.length||Object.keys(info.pendingOwners).length)continue;
    if(info.links.some(dish=>!info.needs[dish]||info.needs[dish][1]!==api.getRecipeUnit(name)))continue;
    const owned=items.filter(item=>dishNoteOwner(item.description));
    if(owned.some(item=>!info.links.includes(dishNoteOwner(item.description))))continue;
    const total=info.links.reduce((amount,dish)=>amount+info.needs[dish][0],0);
    const target=api.getPurchaseQuantity(name,total);
    // Ordre stable partagé : deux appareils choisissent les mêmes occurrences excédentaires.
    owned.sort((a,b)=>String(itemUid(a)).localeCompare(String(itemUid(b))));
    const candidates=owned.slice(target).filter(item=>!String(item.description||'').replace(DISH_NOTE_LINE,'').replace(DISH_OWNER_LINE,'').replace(DISH_NEEDS_LINE,'').trim());
    const candidateUids=new Set(candidates.map(itemUid));
    const kept=items.filter(item=>!candidateUids.has(itemUid(item)));
    // Chaque contribution doit rester attestée sur au moins un article conservé.
    // Deux recettes concurrentes portées par des articles distincts ne sont pas des doublons.
    if(info.links.some(dish=>!kept.some(item=>parseDishNote(item.description).some(note=>note.name===dish)&&parseDishNeeds(item.description).some(row=>row[0]===dish&&row[1]===info.needs[dish][0]&&row[2]===info.needs[dish][1]))))continue;
    candidates.forEach(item=>{const uid=itemUid(item);if(uid)excess.add(uid)});
  }
  return excess;
}
// Ajoute la note du plat à toutes les unités des ingrédients présents dans la liste.
// before : identifiants présents avant l'ajout du plat ; les autres unités sont « Ajouté pour » ce plat.
// Renvoie false si la note n'a pas pu être écrite (hors ligne, liste verrouillée, erreur HA).
async function tagDishItems(dish,ingredients,{before=null,needs=null,restoreOnly=false}={}){
  const name=String(dish||'').trim().slice(0,100);
  const keys=new Set((Array.isArray(ingredients)?ingredients:[]).map(value=>norm(value)).filter(Boolean));
  if(!name||!keys.size||state.locked)return false;
  const total=keys.size;
  const previous=Array.isArray(before)?new Set(before.map(String)):null;
  const concerned=item=>isPendingItem(item)&&keys.has(norm(itemSummary(item)))&&(!restoreOnly||parseDishNote(item.description).some(note=>note.name===name));
  const noteFor=item=>{
    const need=needs?.[itemSummary(item)]||null;
    if(restoreOnly){
      // La reprise ne modifie ni le nombre d'articles, ni l'origine, ni les notes existantes.
      const current=listRecipeState(itemSummary(item));
      if(!current||Object.prototype.hasOwnProperty.call(current.needs,name))return String(item.description||'');
      return withDishNeed(item.description,name,need);
    }
    const owner=Boolean(previous&&itemUid(item)&&!previous.has(itemUid(item))&&!MANUAL_ORIGIN_LINE.test(String(item.description||'')));
    const manual=Boolean(needs&&!owner&&!dishNoteOwner(item.description)&&!parseDishNote(item.description).length);
    return withDishNote(item.description,name,total,{owner,need,manual});
  };
  if(state.demo){
    try{
      let items=(loadJson(DEMO_KEY,[])||[]).map(item=>concerned(item)?{...item,description:noteFor(item)}:item);
      const previousItems=state.items;
      state.items=items;
      const excess=restoreOnly?new Set():recipeExcessUids(keys);
      if(excess.size)items=items.filter(item=>!excess.has(itemUid(item)));
      if(!excess.size&&!items.some((item,index)=>item.description!==previousItems[index]?.description))return true;
      saveLocalItems(items);
      state.items=items;
      renderSelectionAndList();
      if(state.family&&!restoreOnly){
        // Attendre la confirmation et la vue commune avant de traiter les doublons
        // créés simultanément sur deux appareils du même foyer.
        const family=window.COURSES_FAMILY;
        if(!await family?.pushList?.()||!await family?.refreshList?.())return false;
        // Deux ajouts concurrents peuvent porter chacun une contribution unique.
        // Les réunir et confirmer leur sauvegarde avant toute déduplication.
        let consolidated=false;
        for(const key of keys){
          const shared=state.items.filter(item=>isPendingItem(item)&&norm(itemSummary(item))===key);
          if(!shared.length)continue;
          const info=listRecipeState(itemSummary(shared[0]));
          if(!info||info.unknown||Object.keys(info.pendingOwners).length||info.links.some(dish=>!info.needs[dish]))continue;
          const totals=new Map(shared.flatMap(item=>parseDishNote(item.description)).map(note=>[note.name,note.total]));
          state.items=state.items.map(item=>{
            if(!shared.includes(item))return item;
            let description=String(item.description||'');
            for(const dish of info.links)description=withDishNote(description,dish,totals.get(dish),{need:info.needs[dish]});
            if(description===String(item.description||''))return item;
            consolidated=true;return {...item,description};
          });
        }
        if(consolidated){
          saveLocalItems(state.items);renderSelectionAndList();
          if(!await family.pushList()||!await family.refreshList())return false;
        }
        const sharedExcess=recipeExcessUids(keys);
        if(sharedExcess.size){
          state.items=state.items.filter(item=>!sharedExcess.has(itemUid(item)));
          saveLocalItems(state.items);
          renderSelectionAndList();
          if(!await family.pushList())return false;
        }
      }
      return true;
    }catch(error){console.warn('courses-app: note du plat',error);return false}
  }
  if(!state.entity||!socketReady()||state.loading||state.error)return false;
  const entity=state.entity;
  let changed=false;
  try{
    for(const item of state.items.filter(concerned)){
      if(state.locked||state.entity!==entity||state.demo)return false;
      // Une autre session doit pouvoir terminer sa propre contribution avant
      // que nous réécrivions la description complète de son article.
      if(!restoreOnly&&dishNoteOwner(item.description)&&dishNoteOwner(item.description)!==name&&!parseDishNote(item.description).length)continue;
      const uid=itemUid(item);
      if(!uid)continue;
      const description=noteFor(item);
      if(description===String(item.description||''))continue;
      await todoService('update_item',{item:uid,description});
      changed=true;
    }
    if(!restoreOnly){
      await refreshItems();
      if(state.locked||state.entity!==entity||state.demo)return false;
      // Réunir les contributions attestées avant de retirer un conditionnement
      // excédentaire. Ne jamais consolider une écriture encore partielle ou ambiguë.
      for(const key of keys){
        const items=state.items.filter(item=>isPendingItem(item)&&norm(itemSummary(item))===key);
        if(!items.length)continue;
        const info=listRecipeState(itemSummary(items[0]));
        if(!info||info.unknown||Object.keys(info.pendingOwners).length||info.links.some(dish=>!info.needs[dish]))continue;
        const totals=new Map(items.flatMap(item=>parseDishNote(item.description)).map(note=>[note.name,note.total]));
        for(const item of items){
          let description=String(item.description||'');
          for(const dish of info.links)description=withDishNote(description,dish,totals.get(dish),{need:info.needs[dish]});
          if(description===String(item.description||''))continue;
          if(state.locked||state.entity!==entity||state.demo)return false;
          await todoService('update_item',{item:itemUid(item),description});
          changed=true;
        }
      }
      await refreshItems();
      if(state.locked||state.entity!==entity||state.demo)return false;
      for(const uid of recipeExcessUids(keys)){
        await completeTodoItem(uid);
        changed=true;
      }
    }
    return true;
  }catch(error){
    console.warn('courses-app: note du plat',error);
    return false;
  }finally{
    if(changed)await refreshItems();
  }
}
// Annule un plat : retire de la liste les unités « Ajouté pour » ce plat qu'aucun autre plat
// n'utilise ; les autres articles perdent seulement la mention du plat.
async function cancelDishItems(dish){
  const name=String(dish||'').trim();
  const result={removed:0,kept:0,failed:0};
  if(!name||state.locked)return {...result,failed:1};
  const concerned=item=>isPendingItem(item)&&parseDishNote(item?.description).some(entry=>entry.name===name);
  const excess=new Set();
  const api=typeof window!=='undefined'?window.COURSES_QUANTITIES:null;
  if(api?.getPurchaseQuantity&&typeof norm==='function'){
    const groups=new Map();
    state.items.filter(concerned).forEach(item=>{
      const key=norm(itemSummary(item));
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(item);
    });
    groups.forEach(items=>{
      const info=listRecipeState(itemSummary(items[0]));
      if(!info||info.unknown)return;
      const remaining=info.links.filter(dish=>dish!==name);
      if(!remaining.length||remaining.some(dish=>!info.needs[dish]||info.needs[dish][1]!==api.getRecipeUnit(itemSummary(items[0]))))return;
      const need=remaining.reduce((total,dish)=>total+info.needs[dish][0],0);
      const target=api.getPurchaseQuantity(itemSummary(items[0]),need);
      const candidates=items.filter(item=>dishNoteOwner(item.description));
      const extra=Math.max(0,info.owned-target);
      candidates.sort((a,b)=>Number(dishNoteOwner(b.description)===name)-Number(dishNoteOwner(a.description)===name));
      candidates.slice(0,extra).forEach(item=>excess.add(itemUid(item)));
    });
  }
  const removable=item=>excess.has(itemUid(item))||(dishNoteOwner(item.description)===name&&parseDishNote(item.description).every(entry=>entry.name===name));
  if(state.demo){
    const items=[];
    (loadJson(DEMO_KEY,[])||[]).forEach(item=>{
      if(!concerned(item)){items.push(item);return}
      if(removable(item)){result.removed+=1;return}
      result.kept+=1;
      items.push({...item,description:withoutDishNote(item.description,name)});
    });
    saveLocalItems(items);
    state.items=items;
    renderSelectionAndList();
    return result;
  }
  if(!state.entity||!socketReady())return {...result,failed:1};
  let changed=false;
  try{
    for(const item of state.items.filter(concerned)){
      const uid=itemUid(item);
      if(!uid){result.failed+=1;continue}
      if(removable(item)){
        await completeTodoItem(uid);
        result.removed+=1;
      }else{
        await todoService('update_item',{item:uid,description:withoutDishNote(item.description,name)});
        result.kept+=1;
      }
      changed=true;
    }
  }catch(error){
    console.warn('courses-app: annulation du plat',error);
    result.failed+=1;
  }finally{
    if(changed)await refreshItems();
  }
  return result;
}
window.COURSES_LIST=Object.freeze({getQuantity:productQuantity,ensureQuantity:ensureProductQuantity,dishNotes:listDishNotes,listUids:listItemUids,tagDish:tagDishItems,cancelDish:cancelDishItems,recipeState:listRecipeState,setManualGrams});
/* État des mises à jour pour la carte Nouveautés (js/ui/app-ui.js) : true si une version plus
   récente est installée ou en passe de l'être, pour ne présenter qu'une seule carte regroupée. */
Object.defineProperty(window,'COURSES_APP_UPDATE',{value:Object.freeze({
  newerVersionReady:()=>appUpdateCheck||Promise.resolve(appUpdateReady)
}),configurable:false,enumerable:false,writable:false});

async function incrementProduct(name,{deferRefresh=false}={}){
  const item=String(name||'').trim();
  if(!item)return;
  const key=norm(item);
  if(state.productBusy.has(key))return;
  const current=activeGroups().find(group=>norm(group.summary)===key)?.count||0;
  state.productBusy.add(key);
  setProductQuantity(item,current+1);
  try{
    await addItem(item,{deferRefresh});
  }finally{
    state.productBusy.delete(key);
    if(deferRefresh)syncProductSelection();
    else renderSelectionAndList();
  }
}
async function decrementProduct(name,{deferRefresh=false}={}){
  const item=String(name||'').trim();
  if(!item)return;
  const key=norm(item);
  if(state.productBusy.has(key))return;
  const group=activeGroups().find(entry=>norm(entry.summary)===key);
  if(!group||group.count<1)return;
  state.productBusy.add(key);
  setProductQuantity(item,group.count-1);
  try{
    await removeOneItem(item,group,{deferRefresh});
  }finally{
    state.productBusy.delete(key);
    if(deferRefresh)syncProductSelection();
    else renderSelectionAndList();
  }
}

async function addItem(name,{deferRefresh=false,source='manual',description=''}={}){
  const item=String(name||'').trim();
  if(!item)return;
  window.CoursesHaptics?.play('add');
  if(state.demo){
    const items=loadJson(DEMO_KEY,[])||[];
    items.push({uid:'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2),summary:item,status:'needs_action',...(description?{description}:{})});
    saveLocalItems(items);state.items=items;if(source==='manual')recordUsage(item);
    toast(item+' ajouté');renderSelectionAndList();return true;
  }
  if(!state.entity)return;
  const queueLocal=async()=>{
    await (description?queueOfflineAdd(item,description):queueOfflineAdd(item));
    if(source==='manual')recordUsage(item);toast(item+' ajouté');
    if(deferRefresh)syncProductSelection();
    else renderSelectionAndList();
    return true;
  };
  if(!socketReady()){
    try{return await queueLocal()}
    catch(error){
      toast('Ajout impossible');
      status('is-error','Erreur',error.message||'Ajout impossible');
      return false;
    }
  }
  try{
    await todoService('add_item',description?{item,description}:{item});
    if(source==='manual')recordUsage(item);toast(item+' ajouté');
    if(deferRefresh){
      state.items=[...state.items,description?{uid:'',summary:item,status:'needs_action',description}:{uid:'',summary:item,status:'needs_action'}];
      await persistOfflineState();
      return true;
    }
    await refreshItems();return true;
  }catch(error){
    if(isTransientHaError(error)){
      try{return await queueLocal()}
      catch(queueError){error=queueError}
    }
    toast('Ajout impossible');
    status('is-error','Erreur',error.message||'Ajout impossible');
    return false;
  }
}
async function completeTodoItem(uid){
  const uidValue=String(uid||'').trim();
  if(!uidValue)throw new Error('Identifiant de l’article indisponible');
  return todoService('update_item',{item:uidValue,status:'completed'});
}
async function removeOneItem(name,groupHint=null,{deferRefresh=false}={}){
  const item=String(name||'').trim();
  if(!item)return;
  const key=norm(item);
  let group=groupHint||activeGroups().find(entry=>norm(entry.summary)===key);
  if(!group||group.count<1)return;
  try{
    if(state.demo){
      const items=loadJson(DEMO_KEY,[])||[];
      let removeIndex=-1;
      for(let i=items.length-1;i>=0;i--){
        const entry=items[i];
        if(!isPendingItem(entry)||norm(itemSummary(entry))!==key)continue;
        if(removeIndex<0)removeIndex=i;
        if(!dishNoteOwner(entry.description)){removeIndex=i;break}
      }
      if(removeIndex<0)return;
      items.splice(removeIndex,1);
      saveLocalItems(items);state.items=items;
      toast(item+' -1');renderSelectionAndList();return true;
    }
    if(!state.entity)throw new Error('Liste Home Assistant indisponible');
    if(state.offlinePending.some(action=>action.entity===state.entity&&action.type==='add'&&norm(action.name)===key)){
      await cancelQueuedOfflineAdd(item);
      toast(item+' -1');
      return true;
    }
    if(deferRefresh&&group.uids.filter(Boolean).length<group.count){
      await refreshItems();
      group=activeGroups().find(entry=>norm(entry.summary)===key);
      if(!group||group.count<1)return;
    }
    const manual=state.items.filter(entry=>isPendingItem(entry)&&norm(itemSummary(entry))===key&&!dishNoteOwner(entry.description)).map(itemUid).filter(Boolean).at(-1);
    const uid=manual||group.uids.filter(Boolean).at(-1);
    await completeTodoItem(uid);
    toast(item+' -1');
    if(deferRefresh){
      let removed=false;
      state.items=state.items.filter(entry=>{
        if(removed||!isPendingItem(entry)||norm(itemSummary(entry))!==key)return true;
        if(itemUid(entry)!==uid)return true;
        removed=true;return false;
      });
      return true;
    }
    await refreshItems();return true;
  }catch(error){
    toast('Retrait impossible');
    status('is-error','Erreur',error.message||'Retrait impossible');
  }
}

// Une seule implémentation de l'achat / suppression d'un article (mode test, Home Assistant
// connecté ou hors ligne) : l'ancienne version « en ligne » n'est plus surchargée par la couche hors ligne.
// tile : ligne déjà emmenée par le doigt (beginSwipeDelete) ; elle revient à sa place si rien n'est supprimé.
async function removeGroup(name,row=null,intent='purchase',tile=null){
  const item=String(name||'').trim();
  if(!item)return;
  const key=norm(item);
  const isPurchase=intent!=='delete';
  if(state.productBusy.has(key)){tile?.cancel();return}
  const group=activeGroups().find(entry=>norm(entry.summary)===key);
  if(!group){tile?.cancel();return}

  state.productBusy.add(key);
  let undoToken=null;
  if(row&&isPurchase){
    undoToken={cancelled:false};
    state.purchaseUndo.set(key,undoToken);
    row.classList.add('is-purchased','is-busy');
    const check=row.querySelector('.purchase-check');if(check)check.disabled=true;
    const undo=row.querySelector('.undo-purchase');if(undo)undo.hidden=false;
    window.CoursesHaptics?.play('tick');
    await new Promise(resolve=>setTimeout(resolve,PURCHASE_HOLD_MS));
    if(undoToken.cancelled)return;
    row.classList.add('is-removing');
    await new Promise(resolve=>setTimeout(resolve,PURCHASE_EXIT_MS));
    if(undoToken.cancelled)return;
    state.purchaseUndo.delete(key);
  }else if(row){
    // Corbeille touchée ou ligne glissée : même sortie sur fond rouge (beginSwipeDelete).
    window.CoursesHaptics?.play('tick');
    await (tile||beginSwipeDelete(row)).leave();
  }

  state.pendingRemoval.add(key);
  const purchaseAmount=isPurchase?purchaseAmountLabel(item):'';
  const keepOtherItems=entry=>!isPendingItem(entry)||norm(itemSummary(entry))!==key;
  const previousItems=state.items;
  state.items=state.items.filter(keepOtherItems);
  removeRenderedListRow(row);
  let queuedOffline=false;
  const successMessage=isPurchase?item+' acheté':item+' supprimé de Ma liste';

  try{
    if(state.demo){
      const items=(loadJson(DEMO_KEY,[])||[]).filter(keepOtherItems);
      // Compte famille : l'achat est confié au service famille avant l'écriture de la liste. Un stockage
      // plein ne le perd plus en silence : l'article quitte l'écran et l'achat part au serveur, qui
      // retire ensuite l'article de la liste du foyer.
      const familyPurchase=state.family&&isPurchase;
      if(familyPurchase)publishPurchaseSettled(item,group.count,false,purchaseAmount,group.uids);
      try{saveLocalItems(items)}
      catch(error){if(!familyPurchase)throw error;console.warn('courses-app: liste famille non enregistrée sur l’appareil',error)}
      state.items=items;
      if(isPurchase&&!familyPurchase)publishPurchaseSettled(item,group.count,false,purchaseAmount);
      toast(successMessage);
      return;
    }
    if(!state.entity)throw new Error('Liste Home Assistant indisponible');
    const uids=group.uids.filter(Boolean);
    const hasQueuedAdds=state.offlinePending.some(action=>action.entity===state.entity&&action.type==='add'&&norm(action.name)===key);
    if(!uids.length&&!hasQueuedAdds)throw new Error('Identifiant de l’article indisponible');
    if(!socketReady()){
      await queueOfflineCompletion(item,uids);
      queuedOffline=true;
      if(isPurchase)publishPurchaseSettled(item,group.count,true,purchaseAmount);
      toast(successMessage);
      return;
    }
    if(hasQueuedAdds)await queueOfflineCompletion(item,[]);
    try{
      if(uids.length)await Promise.all(uids.map(completeTodoItem));
      if(isPurchase)publishPurchaseSettled(item,group.count,false,purchaseAmount);
      toast(successMessage);
    }catch(error){
      if(!isTransientHaError(error))throw error;
      await queueOfflineCompletion(item,uids);
      queuedOffline=true;
      if(isPurchase)publishPurchaseSettled(item,group.count,true,purchaseAmount);
      toast(successMessage);
    }
  }catch(error){
    if(!state.demo&&!queuedOffline&&!socketReady()){
      state.items=previousItems;
      renderSelectionAndList();
    }
    // Le rond (achat) et la corbeille (suppression) partagent ce chemin : le message dit lequel a échoué.
    const failure=isPurchase?'Achat non enregistré, réessaie':'Suppression impossible';
    toast(failure);
    status('is-error','Erreur',error.message||failure);
  }finally{
    state.purchaseUndo.delete(key);
    state.pendingRemoval.delete(key);
    state.productBusy.delete(key);
    if(state.demo){
      syncProductSelection();
    }else if(queuedOffline){
      syncProductSelection();
      showOfflineStatus();
    }else if(socketReady()){
      await refreshItems();
    }else if(state.offlineLoaded){
      showOfflineStatus();
    }
  }
}
function showNeutralDialog(dialog){
  if(!dialog)return;
  dialog.showModal();
  document.dispatchEvent(new CustomEvent('courses:dialog-opened',{detail:{id:dialog.id||''}}));
  requestAnimationFrame(()=>{
    const active=document.activeElement;
    if(active&&active!==dialog&&dialog.contains(active))active.blur?.();
    try{dialog.focus({preventScroll:true})}catch(_){dialog.focus()}
  });
}
function bindDialogBackdropClose(dialog,beforeClose){
  if(!dialog)return;
  dialog.addEventListener('click',event=>{
    const rect=dialog.getBoundingClientRect();
    const outside=event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom;
    if(!outside)return;
    beforeClose?.();
    dialog.close();
  });
}
function clearPasswordChangeForm(){
  UI.currentLocalPassword.value='';
  UI.newLocalPassword.value='';
  UI.confirmNewLocalPassword.value='';
  UI.changePasswordError.textContent='';
  UI.changePasswordPanel.hidden=true;
  $('#changePasswordBtn').hidden=false;
}
/* Étape « mot de passe du coffre » du popup Connexion Home Assistant : Home Assistant connecté
   mais coffre encore ouvert par le mot de passe Supabase. Le nouveau mot de passe remplace
   celui de Supabase à l'ouverture de l'appli ; il ne quitte jamais l'appareil. */
const CONNECTION_INTRO='Synchronisation sécurisée de vos courses.';
const CONNECTION_OAUTH_HINT='Connexion OAuth sécurisée. L’autorisation reste chiffrée sur cet appareil.';
function needsVaultCode(){return !state.family&&!state.demo&&!state.locked&&!!state.refreshToken&&!!vaultRecord()&&!state.vaultCode}
function setConnectionVaultStep(on){
  const dialog=UI.connectionDialog;
  dialog.querySelector('.dialog-intro').textContent=on?'Home Assistant autorisé. Dernière étape.':CONNECTION_INTRO;
  for(const node of dialog.querySelectorAll('.connection-vault-step'))node.hidden=!on;
  for(const node of dialog.querySelectorAll('.connection-main-step'))node.hidden=on;
  UI.connectionVaultPassword.value='';UI.connectionVaultConfirm.value='';
}
function openVaultCodeStepIfNeeded(){if(needsVaultCode())openConnectionSettings()}
async function saveVaultCode(){
  const next=UI.connectionVaultPassword.value,confirm=UI.connectionVaultConfirm.value;
  const feedback=UI.connectionDialogFeedback,button=UI.connectionVaultBtn;
  if(!needsVaultCode()){openConnectionSettings();return}
  if(next.length<SECURITY.minPasswordLength){setDialogFeedback(feedback,'Choisis au moins '+SECURITY.minPasswordLength+' caractères.','error');return}
  if(next!==confirm){setDialogFeedback(feedback,'Les deux mots de passe ne correspondent pas.','error');return}
  if(state.familyAdmin?.password&&next===state.familyAdmin.password){setDialogFeedback(feedback,'Choisis un mot de passe différent de celui de Supabase.','error');return}
  button.disabled=true;
  try{
    await storeSecureVault(state.refreshToken,state.haUrl,next,state.familyAdmin);
    rememberVaultSeal(next);
    clearUnlockGuard();
    armIdleLock();
    openConnectionSettings();
    setDialogFeedback(UI.connectionDialogFeedback,'Connexion protégée');
  }catch(_){
    setDialogFeedback(feedback,'Enregistrement impossible, réessaie.','error');
  }finally{button.disabled=false}
}
function openConnectionSettings(){
  const notConnected=state.demo;
  const urlInput=UI.connectionHaUrl;
  if(urlInput)urlInput.value=state.haUrl||'';
  setConnectionVaultStep(needsVaultCode());
  UI.connectionConnectBtn.hidden=!notConnected;
  UI.connectionOAuthHint.hidden=!notConnected;
  // Coffre encore ouvert par le mot de passe Supabase : le mot de passe du coffre suivra la connexion.
  UI.connectionOAuthHint.textContent=state.vaultCode?CONNECTION_OAUTH_HINT:'Tu choisiras ensuite le mot de passe du coffre.';
  const choices=state.entities.length?state.entities:(state.entity?[{id:state.entity,name:state.entity}]:[]);
  const select=UI.connectionEntitySelect;
  if(select){
    select.innerHTML='<option value="">Choisir une liste</option>'+choices.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.name)+' — '+esc(e.id)+'</option>').join('');
    select.value=state.entity||'';
  }
  renderSettingsPage();
  clearDialogFeedback(UI.connectionDialogFeedback);
  const dialog=UI.connectionDialog;
  select?.blur();
  urlInput?.blur();
  // Déjà ouvert (étape du coffre validée) : contenu mis à jour sans rouvrir.
  if(!dialog.open)showNeutralDialog(dialog);
}
async function saveConnectionSettings(){
  if(state.demo)return;
  const nextUrl=normalizeHaUrl(UI.connectionHaUrl.value);
  const chosenEntity=UI.connectionEntitySelect.value;
  const nextEntity=chosenEntity||state.entity;
  if(!nextUrl){setDialogFeedback(UI.connectionDialogFeedback,'Entre une adresse HTTPS Home Assistant valide.','error');return}
  clearDialogFeedback(UI.connectionDialogFeedback);
  const changedUrl=nextUrl!==state.haUrl;
  const changedEntity=!!chosenEntity&&chosenEntity!==state.entity;
  if(chosenEntity){
    state.entity=chosenEntity;
    localStorage.setItem(STORAGE.entity,chosenEntity);
    localStorage.setItem(STORAGE.entityPreference,chosenEntity);
  }
  if(changedUrl){
    UI.connectionDialog.close();
    await revoke();
    state.haUrl=nextUrl;
    UI.securityError.textContent='Adresse modifiée : reconnecte Home Assistant depuis Réglages.';
  }else{
    if(changedEntity)await subscribe();
    await refreshItems();armIdleLock();
    if(changedEntity)toast('Liste enregistrée');
  }
}

function missingCategoryLabel(category){
  return CATEGORY_META[category]?.label||category;
}
function renderMissingCategorySelection(){
  if(!UI.missingCategoryGrid)return;
  UI.missingCategoryGrid.querySelectorAll('[data-missing-category]').forEach(button=>{
    const active=(button.dataset.missingCategory||'')===state.missingProductCategory;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-pressed',String(active));
  });
}
function renderMissingProducts(){
  renderMissingCategorySelection();
  const list=UI.missingProductsList;
  const count=state.missingProducts.length;
  // Le nombre « À intégrer » est tenu par js/catalog/missing-products-dishes.js (onglet Produits ou Plats).
  if(!list)return;
  if(!count){
    list.innerHTML='<div class="missing-products-empty">Aucun produit noté pour le moment.</div>';
    return;
  }
  list.innerHTML=state.missingProducts.map(item=>{
    const category=item.category?'<small>'+esc(missingCategoryLabel(item.category))+'</small>':'';
    return '<div class="missing-product-row">'+
      '<span class="missing-product-mark" aria-hidden="true"><svg><use href="#i-cart"></use></svg></span>'+
      '<span class="missing-product-copy"><strong>'+esc(item.name)+'</strong>'+category+'</span>'+
      '<button class="missing-product-remove" type="button" data-remove-missing="'+esc(item.id)+'" aria-label="Supprimer '+esc(item.name)+'"><svg><use href="#i-trash"></use></svg></button>'+
    '</div>';
  }).join('');
}
function openMissingProducts(){
  if(!state.locked&&!state.demo)void MISSING_REQUESTS.connectShared().catch(()=>{});
  state.missingProductCategory='';
  UI.missingProductName.value='';
  clearDialogFeedback(UI.missingProductsFeedback);
  renderMissingProducts();
  showNeutralDialog(UI.missingProductsDialog);
}
function setMissingProductCategory(category){
  const next=String(category||'');
  if(!MISSING_PRODUCT_CATEGORIES.includes(next))return;
  state.missingProductCategory=next;
  document.dispatchEvent(new CustomEvent('courses:missing-product-category-changed',{detail:{category:next}}));
  renderMissingCategorySelection();
  window.CoursesHaptics?.play('tick');
}
function addMissingProduct(){
  // Mode Plats et préparation du mode Produits : js/catalog/missing-products-dishes.js (s'il est chargé).
  if(window.COURSES_MISSING_ADD?.handle?.())return;
  const name=String(UI.missingProductName.value||'').trim().replace(/\s+/g,' ').slice(0,80);
  if(!name){
    UI.missingProductName.focus();
    setDialogFeedback(UI.missingProductsFeedback,'Indique le nom du produit','error');
    return;
  }
  const result=MISSING_REQUESTS.addProduct({name,category:state.missingProductCategory});
  if(!result.ok){
    if(result.reason==='duplicate')setDialogFeedback(UI.missingProductsFeedback,'Ce produit est déjà noté','error');
    return;
  }
  state.missingProducts=result.items;
  UI.missingProductName.value='';
  state.missingProductCategory='';
  renderMissingProducts();
  renderSettingsPage();
  window.CoursesHaptics?.play('tick');
  setDialogFeedback(UI.missingProductsFeedback,'Produit ajouté');
}
function removeMissingProduct(id){
  const result=MISSING_REQUESTS.removeProduct(id);
  if(!result.ok)return;
  state.missingProducts=result.items;
  renderMissingProducts();
  renderSettingsPage();
  window.CoursesHaptics?.play('tick');
}

function fillPreferencesForm(){
  UI.preferencesListSort.value=state.preferences.listSort;
  UI.preferencesStartView.value=state.preferences.startView;
  UI.preferencesHideAdded.checked=state.preferences.hideAdded;
  UI.preferencesSmartFavorites.checked=state.preferences.smartFavorites;
}
function openPreferences(){
  fillPreferencesForm();
  showNeutralDialog(UI.preferencesDialog);
}
/* Préférences reçues d'un autre appareil du compte (Supabase ou Home Assistant). L'ouverture
   choisie s'applique au lancement suivant ; le reste s'affiche tout de suite. */
window.addEventListener(PREFERENCES.changedEvent,()=>{
  state.preferences=PREFERENCES.read();
  if(UI.preferencesDialog?.open)fillPreferencesForm();
  renderProducts();
  renderList();
  renderSettingsPage();
});
function savePreferencesSettings(){
  const nextSort=UI.preferencesListSort.value;
  const nextStartView=UI.preferencesStartView.value;
  state.preferences=PREFERENCES.normalize({
  listSort:nextSort,
  startView:nextStartView,
  hideAdded:UI.preferencesHideAdded.checked,
  smartFavorites:UI.preferencesSmartFavorites.checked
});
  persistPreferences();
  void requestFavoritesSync()?.catch(()=>{});
  renderProducts();
  renderList();
  renderSettingsPage();
  toast('Préférences enregistrées');
}

function openSettings(){
  if(state.demo){openConnectionSettings();return}
  clearPasswordChangeForm();
  clearDialogFeedback(UI.settingsDialogFeedback);
  if(UI.autoLockSelect)UI.autoLockSelect.value=String(state.autoLockMinutes);
  showNeutralDialog(UI.settingsDialog);
}
function setAutoLockMinutes(value){
  const next=Number(value);
  if(!AUTO_LOCK_MINUTES.includes(next))return;
  state.autoLockMinutes=next;
  localStorage.setItem(STORAGE.autoLockMinutes,String(next));
  armIdleLock();
  setDialogFeedback(UI.settingsDialogFeedback,'Verrouillage après '+next+' min');
}
async function changeLocalPassword(){
  const current=UI.currentLocalPassword.value;
  const next=UI.newLocalPassword.value;
  const confirm=UI.confirmNewLocalPassword.value;
  const error=UI.changePasswordError;
  const button=UI.savePasswordChange;
  clearDialogFeedback(UI.settingsDialogFeedback);
  error.textContent='';
  if(!current){error.textContent='Entre le mot de passe actuel.';return}
  if(next.length<SECURITY.minPasswordLength){error.textContent='Choisis au moins '+SECURITY.minPasswordLength+' caractères.';return}
  if(next!==confirm){error.textContent='Les deux nouveaux mots de passe ne correspondent pas.';return}
  button.disabled=true;
  try{
    const payload=await decryptVault(vaultRecord(),current);
    await storeSecureVault(payload.refresh_token,payload.ha_url,next,payload.family_admin||null);
    rememberVaultSeal(next);
    clearUnlockGuard();
    clearPasswordChangeForm();
    armIdleLock();
    setDialogFeedback(UI.settingsDialogFeedback,'Mot de passe modifié');
  }catch(_){
    error.textContent='Mot de passe actuel incorrect ou coffre illisible.';
  }finally{
    button.disabled=false;
  }
}

const OFFLINE_STORAGE_VERSION=1;
STORAGE.offline='courses-offline-v1';
Object.assign(state,{
  offlineKey:null,
  offlineSalt:null,
  offlinePending:[],
  offlineLoaded:false,
  offlineSyncing:null
});
function offlineRecord(){return loadJson(STORAGE.offline,null)}
function offlineAad(){return UTF8.encode('courses-offline-v1|'+CLIENT_ID+'|'+normalizeHaUrl(state.haUrl))}
function socketReady(){return !!state.ws&&state.ws.readyState===WebSocket.OPEN}
function showOfflineStatus(){
  const pending=state.offlinePending.length;
  if(socketReady()&&!pending){
    status('','Synchronisé',state.entities.find(e=>e.id===state.entity)?.name||state.entity);
    return;
  }
  const title=socketReady()&&pending?'Synchronisation en attente':'Hors ligne';
  const detail=pending
    ?pending+' modification'+(pending>1?'s':'')+' à synchroniser'
    :(state.offlineLoaded?'Dernière liste enregistrée':'Aucune liste enregistrée');
  status('is-waiting',title,detail);
}
async function deriveOfflineKey(salt){
  if(!state.refreshToken)throw new Error('Application verrouillée');
  return deriveVaultKey(state.refreshToken,salt,SECURITY.iterations);
}
async function ensureOfflineKey(record=null){
  if(state.offlineKey&&state.offlineSalt)return state.offlineKey;
  let salt;
  if(record?.salt){
    if(Number(record.version)!==OFFLINE_STORAGE_VERSION||record.kdf!==SECURITY.kdf||Number(record.iterations)!==SECURITY.iterations)throw new Error('Cache hors ligne incompatible');
    salt=base64ToBytes(record.salt);
    if(salt.length<16)throw new Error('Cache hors ligne invalide');
  }else{
    salt=crypto.getRandomValues(new Uint8Array(16));
  }
  state.offlineKey=await deriveOfflineKey(salt);
  state.offlineSalt=salt;
  return state.offlineKey;
}
async function encryptOfflinePayload(payload){
  const key=await ensureOfflineKey(offlineRecord());
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const plain=UTF8.encode(JSON.stringify(payload));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:offlineAad()},key,plain);
  return {
    version:OFFLINE_STORAGE_VERSION,
    kdf:SECURITY.kdf,
    iterations:SECURITY.iterations,
    salt:bytesToBase64(state.offlineSalt),
    iv:bytesToBase64(iv),
    ciphertext:bytesToBase64(new Uint8Array(cipher))
  };
}
async function decryptOfflinePayload(record){
  if(!record||Number(record.version)!==OFFLINE_STORAGE_VERSION||record.kdf!==SECURITY.kdf||Number(record.iterations)!==SECURITY.iterations)throw new Error('Cache hors ligne incompatible');
  const salt=base64ToBytes(record.salt),iv=base64ToBytes(record.iv),cipher=base64ToBytes(record.ciphertext);
  if(salt.length<16||iv.length!==12||cipher.length<16)throw new Error('Cache hors ligne invalide');
  const key=await deriveOfflineKey(salt);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:offlineAad()},key,cipher);
  const payload=JSON.parse(UTF8_DECODER.decode(plain));
  if(!payload||!Array.isArray(payload.items)||!Array.isArray(payload.pending))throw new Error('Cache hors ligne invalide');
  state.offlineKey=key;
  state.offlineSalt=salt;
  return payload;
}
function sanitizeOfflinePending(actions){
  if(!Array.isArray(actions))return [];
  return actions.slice(-500).map(action=>{
    const entity=String(action?.entity||'').trim();
    if(!entity.startsWith('todo.'))return null;
    if(action?.type==='add'){
      const name=String(action.name||'').trim().slice(0,80);
      if(!name)return null;
      return {
        id:String(action.id||secureRandomToken(8)),
        type:'add',
        entity,
        name,
        target:Math.max(1,Math.min(100,Number(action.target)||1)),
        ...(typeof action.description==='string'&&action.description.length<=2000?{description:action.description}:{}),
        createdAt:Number(action.createdAt)||Date.now()
      };
    }
    const uids=Array.isArray(action?.uids)?[...new Set(action.uids.map(uid=>String(uid||'').trim()).filter(Boolean))]:[];
    if(action?.type!=='complete'||!uids.length)return null;
    return {
      id:String(action.id||secureRandomToken(8)),
      type:'complete',
      entity,
      uids,
      name:String(action.name||'').trim().slice(0,80),
      createdAt:Number(action.createdAt)||Date.now()
    };
  }).filter(Boolean);
}
async function persistOfflineState(){
  if(state.demo||state.locked||!state.refreshToken||!state.entity)return false;
  try{
    const secure=await encryptOfflinePayload({
      entity:state.entity,
      items:state.items,
      pending:state.offlinePending,
      updated_at:Date.now()
    });
    saveJson(STORAGE.offline,secure);
    state.offlineLoaded=true;
    return true;
  }catch(error){
    console.warn('courses-app: offline cache write',error);
    return false;
  }
}
/* Icônes de Ma liste décodées derrière la tuile de connexion avant de la retirer : la liste apparaît
   complète, sans icônes qui arrivent après. Attente bornée : un visuel lent n'empêche jamais l'ouverture. */
const LIST_ICONS_WAIT_MS=700,LIST_ICONS_FIRST_ROWS=14;
function listIconsReady(){
  const images=[...document.querySelectorAll('#listItems .premium-sprite>img')].filter(image=>!image.hidden).slice(0,LIST_ICONS_FIRST_ROWS);
  if(!images.length)return Promise.resolve();
  let timer=null;
  const decoded=Promise.all(images.map(image=>{
    try{return (typeof image.decode==='function'?image.decode():Promise.resolve()).catch(()=>{})}
    catch(_){return Promise.resolve()}
  }));
  return Promise.race([decoded,new Promise(resolve=>{timer=setTimeout(resolve,LIST_ICONS_WAIT_MS)})]).finally(()=>clearTimeout(timer));
}
/* Icônes de l'Historique (js/catalog/purchase-intelligence.js, propriétaire) chargées pendant la même
   attente bornée : la première ouverture de l'Historique ne montre pas d'icônes qui arrivent après.
   Module pas encore chargé : il les charge lui-même à son démarrage, sans retenir l'ouverture. */
function historyIconsReady(){
  let warmed;
  try{warmed=window.COURSES_PURCHASE_INTELLIGENCE?.warmTripIcons?.()}catch(_){warmed=null}
  if(!warmed||typeof warmed.then!=='function')return Promise.resolve();
  let timer=null;
  return Promise.race([warmed.catch(()=>{}),new Promise(resolve=>{timer=setTimeout(resolve,LIST_ICONS_WAIT_MS)})]).finally(()=>clearTimeout(timer));
}
async function restoreOfflineState(){
  if(state.demo||state.locked||!state.refreshToken)return false;
  const record=offlineRecord();
  if(!record)return false;
  try{
    const payload=await decryptOfflinePayload(record);
    const entity=String(payload.entity||'').trim();
    if(!entity.startsWith('todo.')||(state.entity&&state.entity!==entity))return false;
    if(!state.entity){
      state.entity=entity;
      localStorage.setItem(STORAGE.entity,entity);
    }
    state.items=payload.items.filter(item=>item&&typeof item==='object');
    state.offlinePending=sanitizeOfflinePending(payload.pending).filter(action=>action.entity===entity);
    state.offlineLoaded=true;
    state.loading=false;
    state.error='';
    renderSelectionAndList();
    showOfflineStatus();
    return true;
  }catch(error){
    state.offlineKey=null;
    state.offlineSalt=null;
    console.warn('courses-app: offline cache read',error);
    return false;
  }
}
function isTransientHaError(error){
  const message=String(error?.message||'').toLowerCase();
  return navigator.onLine===false||!socketReady()||/connexion|websocket|ne répond pas|momentanément|inaccessible|interrompue|distante impossible/.test(message);
}
async function queueOfflineAdd(name,description=''){
  const item=String(name||'').trim();
  if(!item||!state.entity)throw new Error('Liste Home Assistant indisponible');
  const action={
    id:secureRandomToken(8),
    type:'add',
    entity:state.entity,
    name:item.slice(0,80),
    target:Math.max(1,Math.min(100,productQuantity(item)+1)),
    ...(description?{description:String(description).slice(0,2000)}:{}),
    createdAt:Date.now()
  };
  const placeholder={uid:'',summary:item,status:'needs_action',offlineActionId:action.id,...(action.description?{description:action.description}:{})};
  state.offlinePending.push(action);
  state.items=[...state.items,placeholder];
  const saved=await persistOfflineState();
  if(!saved){
    state.offlinePending=state.offlinePending.filter(entry=>entry.id!==action.id);
    state.items=state.items.filter(entry=>entry.offlineActionId!==action.id);
    throw new Error('Stockage hors ligne indisponible');
  }
  showOfflineStatus();
  return action;
}
async function cancelQueuedOfflineAdd(name,all=false){
  const key=norm(name);
  const matching=state.offlinePending.filter(action=>action.entity===state.entity&&action.type==='add'&&norm(action.name)===key);
  if(!matching.length)return 0;
  const selected=all?matching:[matching.at(-1)];
  const ids=new Set(selected.map(action=>action.id));
  const previousPending=state.offlinePending;
  const previousItems=state.items;
  state.offlinePending=previousPending.filter(action=>!ids.has(action.id));
  state.items=previousItems.filter(item=>!ids.has(item.offlineActionId));
  const saved=await persistOfflineState();
  if(!saved){
    state.offlinePending=previousPending;
    state.items=previousItems;
    throw new Error('Stockage hors ligne indisponible');
  }
  showOfflineStatus();
  return ids.size;
}
async function queueOfflineCompletion(name,uids){
  const item=String(name||'').trim();
  const key=norm(item);
  const clean=[...new Set((Array.isArray(uids)?uids:[]).map(uid=>String(uid||'').trim()).filter(Boolean))];
  const previousPending=state.offlinePending;
  const previousItems=state.items;
  const cancelledAdds=new Set(previousPending
    .filter(action=>action.entity===state.entity&&action.type==='add'&&norm(action.name)===key)
    .map(action=>action.id));
  state.offlinePending=previousPending.filter(action=>!cancelledAdds.has(action.id));
  state.items=previousItems.filter(item=>!cancelledAdds.has(item.offlineActionId));
  const queued=new Set(state.offlinePending.filter(action=>action.entity===state.entity&&action.type==='complete').flatMap(action=>action.uids));
  const remaining=clean.filter(uid=>!queued.has(uid));
  if(!remaining.length&&!cancelledAdds.size){
    state.offlinePending=previousPending;
    state.items=previousItems;
    throw new Error('Identifiant de l’article indisponible');
  }
  const action=remaining.length?{
    id:secureRandomToken(8),
    type:'complete',
    entity:state.entity,
    uids:remaining,
    name:item.slice(0,80),
    createdAt:Date.now()
  }:null;
  if(action)state.offlinePending.push(action);
  const saved=await persistOfflineState();
  if(!saved){
    state.offlinePending=previousPending;
    state.items=previousItems;
    throw new Error('Stockage hors ligne indisponible');
  }
  showOfflineStatus();
}
async function syncOfflinePending(){
  if(!state.offlinePending.some(action=>action.entity===state.entity)||!state.entity||!socketReady())return;
  if(state.offlineSyncing)return state.offlineSyncing;
  const syncing=(async()=>{
    const result=await todoList();
    const remoteItems=Array.isArray(result?.items)?result.items:[];
    const pendingItems=remoteItems.filter(isPendingItem);
    const remotePending=new Set(pendingItems.map(itemUid).filter(Boolean));
    const remoteNames=new Map(pendingItems.map(item=>[itemUid(item),itemSummary(item)]).filter(([uid])=>uid));
    const remoteCounts=new Map();
    pendingItems.forEach(item=>{
      const key=norm(itemSummary(item));
      if(key)remoteCounts.set(key,(remoteCounts.get(key)||0)+1);
    });
    while(socketReady()){
      const action=state.offlinePending.find(entry=>entry.entity===state.entity);
      if(!action)break;
      if(action.type==='add'){
        const key=norm(action.name),current=remoteCounts.get(key)||0;
        if(current<action.target){
          await todoService('add_item',action.description?{item:action.name,description:action.description}:{item:action.name});
          remoteCounts.set(key,current+1);
        }
        state.items=state.items.filter(entry=>entry.offlineActionId!==action.id);
      }else{
        for(const uid of action.uids){
          if(!remotePending.has(uid))continue;
          const key=norm(remoteNames.get(uid)||action.name);
          await completeTodoItem(uid);
          remotePending.delete(uid);
          if(key)remoteCounts.set(key,Math.max(0,(remoteCounts.get(key)||0)-1));
        }
      }
      state.offlinePending=state.offlinePending.filter(entry=>entry.id!==action.id);
      await persistOfflineState();
    }
  })();
  state.offlineSyncing=syncing;
  try{return await syncing}
  finally{if(state.offlineSyncing===syncing)state.offlineSyncing=null}
}


const onlineScheduleReconnect=scheduleReconnect;
scheduleReconnect=function(){
  if(navigator.onLine===false){
    clearTimeout(state.reconnectTimer);state.reconnectTimer=null;
    if(state.offlineLoaded)showOfflineStatus();
    return;
  }
  return onlineScheduleReconnect();
};
const onlineConnectFromRefresh=connectFromRefresh;
connectFromRefresh=async function(){
  if(!state.demo&&!state.locked&&state.refreshToken&&!state.offlineLoaded)await restoreOfflineState();
  if(!state.demo&&!state.locked&&state.refreshToken&&navigator.onLine===false){
    state.loading=false;
    renderSelectionAndList();
    showOfflineStatus();
    armIdleLock();
    return;
  }
  const result=await onlineConnectFromRefresh();
  if(!state.demo&&!state.locked&&state.offlineLoaded&&!socketReady())showOfflineStatus();
  return result;
};
const onlineRefreshItems=refreshItems;
refreshItems=async function(){
  if(state.demo)return onlineRefreshItems();
  if(!state.entity){
    const restored=state.offlineLoaded||await restoreOfflineState();
    if(restored)return;
    return onlineRefreshItems();
  }
  if(!socketReady()){
    state.loading=false;
    const restored=state.offlineLoaded||await restoreOfflineState();
    if(restored){
      state.error='';
      renderSelectionAndList();
      showOfflineStatus();
      return;
    }
    return onlineRefreshItems();
  }
  try{
    if(state.offlinePending.some(action=>action.entity===state.entity))await syncOfflinePending();
    const result=await todoList();
    const incoming=Array.isArray(result?.items)?result.items:[];
    state.items=incoming.filter(item=>!state.pendingRemoval.has(norm(itemSummary(item))));
    state.loading=false;
    state.error='';
    await persistOfflineState();
    syncProductSelection();
    renderList();
    status('','Synchronisé',state.entities.find(e=>e.id===state.entity)?.name||state.entity);
  }catch(error){
    state.loading=false;
    const restored=state.offlineLoaded||await restoreOfflineState();
    if(restored){
      state.error='';
      renderSelectionAndList();
      showOfflineStatus();
      return;
    }
    state.error=error.message||'Liste Courses indisponible';
    renderList();
    status('is-error','Courses indisponible',state.error);
  }
};
const onlineWipeMemoryCredentials=wipeMemoryCredentials;
wipeMemoryCredentials=function(){
  onlineWipeMemoryCredentials();
  state.offlineKey=null;
  state.offlineSalt=null;
  state.offlinePending=[];
  state.offlineLoaded=false;
  state.offlineSyncing=null;
};
const onlineClearLocalConnectionData=clearLocalConnectionData;
clearLocalConnectionData=function(){
  onlineClearLocalConnectionData();
  deleteKey(STORAGE.offline);
};
const onlineRenderSettingsPage=renderSettingsPage;
renderSettingsPage=function(){
  onlineRenderSettingsPage();
  if(state.locked||socketReady()||!state.offlineLoaded)return;
  const connection=$('#settingsConnectionSummary');
  const connectionDot=$('#settingsConnectionDot');
  if(connection){
    connection.textContent='Hors ligne';
    connection.classList.remove('is-connected');
  }
  if(connectionDot)connectionDot.classList.remove('is-online');
};

/* Ouverture d'un compte famille : barre de l'écran Bonjour. Elle avance avec les vraies étapes
   (session, liste, icônes) et reste au moins FAMILY_START_MIN_MS à l'écran ; jamais au-delà du
   chargement réel. Le délai final passe par setTimeout : une page lancée en arrière-plan (sans
   images d'animation) va quand même au bout. Barre pleine : éclat doré du glisser d'une course
   (Historique) : la barre se resserre en pastille cochée entourée d'éclats dorés, puis Ma liste. */
const FAMILY_START_MIN_MS=2000,FAMILY_START_HOLD_MS=150,FAMILY_START_DONE_MS=1150;
// Fin de la barre : la classe is-done lance l'animation (styles.css) ; décor seul, absent si les
// animations sont réduites, et alors Ma liste s'ouvre sans attente supplémentaire.
function familyStartDone(track){
  const host=track?.parentElement;
  if(!host||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
  host.classList?.add('is-done');
  return true;
}
function familyStartProgress(){
  const track=document.querySelector('.security-loading-track');
  // Page rechargée sur une nouvelle version : la barre reprend où elle s'était arrêtée (déjà peint, voir le script de tête d'index.html).
  const from=Number(document.documentElement?.dataset?.familyUpdated)||0;
  const started=performance.now()-FAMILY_START_MIN_MS*from/100;
  // Page et scripts déjà chargés : premier palier, la barre ne reste pas figée à 0 % pendant la reprise.
  let target=Math.max(30,from),frame=0;
  const paint=value=>{
    if(!track)return;
    const percent=Math.round(Math.max(0,Math.min(100,value)));
    track.style.setProperty('--security-progress',percent+'%');
    track.setAttribute('aria-valuenow',String(percent));
  };
  const shown=()=>Math.min(target,(performance.now()-started)/FAMILY_START_MIN_MS*100);
  const step=()=>{frame=0;paint(shown());if(shown()<100)frame=requestAnimationFrame(step)};
  const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0};
  paint(from);frame=requestAnimationFrame(step);
  return {
    reach(value){target=Math.max(target,value)},
    remaining:()=>Math.max(0,FAMILY_START_MIN_MS-(performance.now()-started)),
    finish(){
      target=100;
      const wait=Math.max(0,FAMILY_START_MIN_MS-(performance.now()-started));
      return new Promise(resolve=>setTimeout(()=>{stop();paint(100);setTimeout(resolve,familyStartDone(track)?FAMILY_START_DONE_MS:FAMILY_START_HOLD_MS)},wait));
    },
    stop
  };
}

async function init(){
  renderView();
  if(!window.crypto?.subtle){
    state.loading=false;renderList();
    showLogin('Ce navigateur ne prend pas en charge le chiffrement Web Crypto requis.');
    status('is-error','Navigateur incompatible','Web Crypto indisponible');
    return;
  }
  deleteKey(LEGACY_UNLOCK_KEY);
  const params=new URLSearchParams(location.search);
  const code=params.get('code');
  if(code){
    const oauth=loadOAuthState();
    const returnedState=params.get('state')||'';
    if(!oauth||oauth.nonce!==returnedState||!normalizeHaUrl(oauth.haUrl)){
      history.replaceState({},'',REDIRECT_URI);
      showLogin('Retour OAuth invalide ou expiré. Recommence la connexion depuis Réglages.');
      return;
    }
    state.haUrl=normalizeHaUrl(oauth.haUrl);
    state.pendingOAuthCode=code;
    state.pendingOAuthState=returnedState;
    history.replaceState({},'',REDIRECT_URI);
    state.loading=false;renderList();
    // Admin déverrouillé au départ : la clé du coffre a traversé l'aller-retour, pas de deuxième saisie.
    const carried=vaultRecord()?await takeOAuthCarry(returnedState):null;
    if(carried){
      try{if(await completeOAuthWithCarry(carried))return}
      catch(error){
        clearOAuthState();state.pendingOAuthCode='';state.pendingOAuthState='';
        showSecurity('unlock','Connexion Home Assistant impossible : '+(error?.message||'réessaie')+'. Déverrouille puis recommence depuis Réglages.');
        return;
      }
    }
    showSecurity('oauth',vaultRecord()
      ?'Entre le mot de passe de ton coffre pour y ranger la connexion Home Assistant.'
      :'Crée maintenant le mot de passe local qui protégera l’autorisation Home Assistant sur cet appareil.');
    status('is-waiting','Sécurisation requise','Créer le mot de passe local');
    return;
  }
  const legacy=legacyAuthRecord();
  if(legacy?.refresh_token){
    state.haUrl=normalizeHaUrl(legacy.ha_url||localStorage.getItem(STORAGE.haUrl)||'');
    state.loading=false;renderList();
    showSecurity('migrate','Une ancienne connexion non chiffrée a été détectée. Crée un mot de passe local pour la chiffrer immédiatement.');
    status('is-waiting','Migration sécurité','Chiffrement de la connexion');
    return;
  }
  if(vaultRecord()){
    // Redémarré en arrière-plan sur une nouvelle version : retour déverrouillé, sur la même page.
    if(await resumeAfterUpdate())return;
    state.loading=false;renderList();
    showSecurity('unlock');
    status('is-waiting',STATUS_TEXT.lockedTitle,STATUS_TEXT.passwordRequired);
    return;
  }
  state.haUrl=normalizeHaUrl(localStorage.getItem(STORAGE.haUrl)||'');
  if(rememberedAccount()?.kind==='family'&&window.COURSES_FAMILY){
    // Compte famille : la session reste ouverte, sans redemander le mot de passe. L'écran Bonjour
    // montre la barre d'ouverture, puis Ma liste ; le formulaire ne revient que si la reprise échoue.
    const progress=familyStartProgress();
    try{
      const info=await window.COURSES_FAMILY.resume();
      if(info){
        progress.reach(50);
        enterFamilyMode(info,{keepStartScreen:true});
        progress.reach(80);
        await Promise.all([listIconsReady(),historyIconsReady()]);
        // Nouvelle version prête pendant la barre : rechargement tout de suite, Ma liste s'ouvre à jour.
        if(await applyFamilyUpdateAtStart(progress.remaining()))return;
        await progress.finish();
        hideSecurity();
        return;
      }
    }catch(_){}
    progress.stop();
  }
  state.loading=false;renderView();showLogin();status('is-waiting','Connexion requise','Identifiant et mot de passe');
}

function currentAppVersion(){
  const badge=document.querySelector('.page-version')?.textContent||'';
  const match=String(badge).match(/v(\d+)/i);
  return match?Number(match[1]):0;
}
async function deployedAppVersion(){
  if(navigator.onLine===false)return 0;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),4000);
  try{
    const response=await fetch('./index.html?courses-version-check='+Date.now(),{cache:'no-store',signal:controller.signal});
    if(!response.ok)return 0;
    return htmlAppVersion(await response.text());
  }catch(_){return 0}
  finally{clearTimeout(timeout)}
}
function htmlAppVersion(html){
  const versions=[...String(html||'').matchAll(/class=\"page-version\">v(\d+)/g)].map(match=>Number(match[1]));
  return versions.length?Math.max(...versions):0;
}
// Le worker est l'unique propriétaire du shell ; la page ne répare jamais son cache. Toute version complète
// plus récente que la page convient : quand deux versions sortent coup sur coup, le worker installé peut
// avoir une version d'écart avec la dernière page publiée, et l'ancienne page restait affichée.
function ensureCachedShellVersion(worker){
  if(!worker||worker.state!=='activated')return Promise.resolve(false);
  return new Promise(resolve=>{
    const channel=new MessageChannel();let settled=false;
    const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();channel.port2.close();resolve(value)};
    const timer=setTimeout(()=>finish(false),3000);
    channel.port1.onmessage=event=>finish(event.data?.complete===true&&Number(event.data.version)>currentAppVersion());
    try{worker.postMessage({type:'courses-shell-status',pageVersion:currentAppVersion()},[channel.port2])}catch(_){finish(false)}
  });
}
// Chaque écran borne sa propre attente (connexion 20 s, flèche 20 s) : ici, une borne large, pour qu'une
// installation lente soit encore reconnue comme prête au lieu d'être abandonnée avant sa fin.
function waitForServiceWorkerActivation(worker,timeoutMs=90000){
  if(!worker||worker.state==='activated')return Promise.resolve(true);
  return new Promise(resolve=>{
    let settled=false;
    const finish=value=>{
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      worker.removeEventListener('statechange',onStateChange);
      resolve(value);
    };
    const onStateChange=()=>{
      if(worker.state==='activated')finish(true);
      else if(worker.state==='redundant')finish(false);
    };
    const timer=setTimeout(()=>finish(false),timeoutMs);
    worker.addEventListener('statechange',onStateChange);
    onStateChange();
  });
}
// 'none' : pas de version plus récente publiée ; 'ready' : nouvelle version installée, rechargement possible ;
// 'pending' : une version plus récente existe mais n'a pas pu être installée maintenant.
// onNewer : appelé dès qu'une version plus récente est publiée, avant son téléchargement.
async function latestAppVersionStatus(onNewer){
  if(!('serviceWorker' in navigator)||navigator.onLine===false)return 'none';
  const current=currentAppVersion(),latest=await deployedAppVersion();
  if(!latest||latest<=current)return 'none';
  try{onNewer?.()}catch(_){}
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration)return 'pending';
  for(const retryDelay of [...UPDATE_RETRY_DELAYS_MS,0]){
    if(await newerWorkerReady(registration))return 'ready';
    if(!retryDelay||navigator.onLine===false)break;
    await new Promise(resolve=>setTimeout(resolve,retryDelay));
  }
  return 'pending';
}
// Juste après une publication, GitHub Pages peut servir pendant quelques secondes un mélange d'ancienne et de
// nouvelle version : le worker refuse alors de s'installer. Quatre nouveaux essais, puis on s'arrête.
const UPDATE_RETRY_DELAYS_MS=[2000,3000,4000,5000];
async function newerWorkerReady(registration){
  try{
    await registration.update();
    // La nouvelle version peut déjà être en cours d'activation (installation lancée au chargement par le
    // script de tête d'index.html) : attendre la fin de son activation au lieu d'abandonner (« pending »).
    const active=registration.active;
    const worker=registration.installing||registration.waiting||(active?.state==='activating'?active:null);
    if(worker&&!await waitForServiceWorkerActivation(worker))return false;
    return await ensureCachedShellVersion(registration.active);
  }catch(_){return false}
}
async function installLatestAppVersion(onNewer){
  return await latestAppVersionStatus(onNewer)==='ready';
}
// Le contrôle de version au déverrouillage ne doit jamais bloquer la connexion :
// durée bornée, et un seul rechargement par version (sinon une page encore périmée
// rechargeait en boucle avec le bouton Connexion désactivé).
const UNLOCK_UPDATE_TIMEOUT_MS=4000;
// Nouvelle version publiée : l'écran de connexion attend son installation (« Mise à jour… »), au plus 20 s.
const UNLOCK_UPDATE_INSTALL_MAX_MS=20000;
const UNLOCK_UPDATE_RELOAD_KEY='courses-unlock-update-reloaded-from';
function unlockUpdateAlreadyTried(version){
  try{return sessionStorage.getItem(UNLOCK_UPDATE_RELOAD_KEY)===String(version)}catch(_){return false}
}
function rememberUnlockUpdateReload(version){
  try{sessionStorage.setItem(UNLOCK_UPDATE_RELOAD_KEY,String(version))}catch(_){}
}
// Page rechargée juste après une mise à jour : la version vient d'être installée, pas de nouvelle attente.
function unlockJustUpdated(version){
  try{
    const from=sessionStorage.getItem(UNLOCK_UPDATE_RELOAD_KEY);
    if(!from||from===String(version))return false;
    sessionStorage.removeItem(UNLOCK_UPDATE_RELOAD_KEY);
    return true;
  }catch(_){return false}
}
// Pendant la vérification, le champ mot de passe reste verrouillé (pas de curseur, donc pas de
// fenêtre d'identifiants iOS) et le bouton indique « Vérification… ».
let unlockGateLabel='';
function setUnlockGate(locked){
  const input=UI.securityPassword,button=UI.securitySubmit;
  if(input){input.readOnly=locked;if(locked)input.setAttribute?.('aria-busy','true');else input.removeAttribute?.('aria-busy')}
  if(button){
    // Libellé d'origine conservé (« Connexion », « Chiffrer et continuer »…).
    if(locked&&!unlockGateLabel)unlockGateLabel=button.textContent||'';
    button.disabled=locked;
    button.textContent=locked?'Vérification…':(unlockGateLabel||'Se connecter');
    if(!locked)unlockGateLabel='';
  }
}
// Remplissage automatique : champ vide qui reçoit plusieurs caractères d'un coup, hors frappe,
// seulement à la connexion ou au déverrouillage (pas à la création du mot de passe).
function securityPasswordFilledAtOnce(before,after,inputType,mode){
  if(mode!=='unlock'&&mode!=='login')return false;
  return !before&&String(after||'').length>1&&inputType!=='insertText';
}
function focusSecurityPassword(){
  setTimeout(()=>{
    if(!UI.securityOverlay?.classList?.contains('is-visible'))return;
    // Connexion : l'identifiant d'abord s'il n'est pas encore mémorisé.
    // Sans défilement automatique d'iOS : la carte ne saute plus à l'ouverture du clavier.
    if(!UI.securityIdentifierWrap?.hidden&&!UI.securityIdentifier?.value)UI.securityIdentifier?.focus?.({preventScroll:true});
    else UI.securityPassword?.focus?.({preventScroll:true});
  },80);
}
async function gateUnlockOnUpdate(){
  // Écran réaffiché pendant une vérification déjà en cours : le champ reste verrouillé jusqu'à sa fin.
  if(unlockVersionCheckPromise)setUnlockGate(true);
  const reloading=await checkForUpdateBeforeUnlock();
  if(!reloading&&(state.securityMode==='unlock'||state.securityMode==='login'))focusSecurityPassword();
}
// Écran de connexion affiché, sans saisie commencée : un rechargement n'y fait rien perdre.
function unlockScreenIdle(){
  try{
    if(state.securityMode!=='unlock'&&state.securityMode!=='login')return false;
    if(!UI.securityOverlay?.classList?.contains('is-visible'))return false;
    const fields=[UI.securityPassword,UI.securityIdentifier,UI.securityConfirm].filter(Boolean);
    if(fields.some(field=>document.activeElement===field))return false;
    return ![UI.securityPassword,UI.securityConfirm].some(field=>field?.value);
  }catch(_){return false}
}
async function checkForUpdateBeforeUnlock(){
  if(unlockVersionCheckPromise)return unlockVersionCheckPromise;
  if(unlockVersionChecked||navigator.onLine===false)return false;
  unlockVersionChecked=true;
  const fromVersion=currentAppVersion();
  if(unlockUpdateAlreadyTried(fromVersion)||unlockJustUpdated(fromVersion))return false;
  setUnlockGate(true);
  let reloading=false,timer=null,timedOut=false,finishWait=null;
  const timeout=new Promise(resolve=>{finishWait=resolve});
  const waitAtMost=ms=>{clearTimeout(timer);timer=setTimeout(()=>{timedOut=true;finishWait(false)},ms)};
  waitAtMost(UNLOCK_UPDATE_TIMEOUT_MS);
  const newerPublished=()=>{
    if(timedOut)return;
    waitAtMost(UNLOCK_UPDATE_INSTALL_MAX_MS);
    if(UI.securitySubmit)UI.securitySubmit.textContent='Mise à jour…';
  };
  const install=(async()=>{
    try{return await installLatestAppVersion(newerPublished)}
    catch(error){
      console.warn('courses-app: mise à jour automatique',error);
      return false;
    }
  })();
  trackAppUpdate(install);
  // Installation plus longue que le délai : si elle aboutit alors que l'écran de connexion est
  // toujours affiché et que la saisie n'a pas commencé, la nouvelle version s'affiche aussitôt.
  install.then(ready=>{
    if(!ready||!timedOut||reloading||unlockUpdateAlreadyTried(fromVersion))return;
    // Saisie commencée ou appli déjà déverrouillée : la version installée s'appliquera en quittant l'appli.
    if(!unlockScreenIdle()){adminUpdateReady=true;return}
    reloading=true;
    rememberUnlockUpdateReload(fromVersion);
    location.reload();
  }).catch(()=>{});
  const check=Promise.race([install,timeout]).then(ready=>{
    clearTimeout(timer);
    if(!ready)return false;
    reloading=true;
    rememberUnlockUpdateReload(fromVersion);
    location.reload();
    return true;
  });
  unlockVersionCheckPromise=check;
  try{return await check}
  finally{
    unlockVersionCheckPromise=null;
    if(!reloading&&(state.securityMode==='unlock'||state.securityMode==='login'))setUnlockGate(false);
  }
}
/* Connexion d'un compte famille pendant qu'une nouvelle version finit de s'installer (délai de l'écran de
   connexion dépassé) : la session est déjà enregistrée, l'appli redémarre dessus et ouvre Ma liste à jour,
   sans redemander le mot de passe. Attente bornée ; au-delà, la version s'applique au retour suivant. */
const LOGIN_UPDATE_WAIT_MS=10000;
async function reloadOnUpdateAfterLogin(button){
  const fromVersion=currentAppVersion();
  if(unlockUpdateAlreadyTried(fromVersion))return false;
  if(!appUpdateReady&&appUpdateCheck){
    const label=button.textContent;
    button.textContent='Mise à jour…';
    let timer=null;
    await Promise.race([appUpdateCheck,new Promise(resolve=>{timer=setTimeout(resolve,LOGIN_UPDATE_WAIT_MS)})]);
    clearTimeout(timer);
    button.textContent=label;
  }
  if(!appUpdateReady)return false;
  rememberUnlockUpdateReload(fromVersion);
  location.reload();
  return true;
}
/* Mise à jour des comptes famille (jamais d'écran de connexion chez eux). À l'ouverture, la version est
   vérifiée pendant la barre de l'écran Bonjour : sans nouveauté, aucune attente ajoutée ; sinon la barre
   patiente le temps de l'installation (attente bornée), puis l'appli se recharge avant d'afficher Ma liste.
   Au-delà, et à chaque retour sur l'appli, l'installation continue en arrière-plan et s'applique au retour
   suivant, seulement si rien n'est en cours (popup ouverte, saisie). Un seul rechargement par version :
   jamais de boucle. */
const FAMILY_UPDATE_RELOAD_KEY='courses-family-update-reloaded-from';
// Contrôle de version encore en cours (déverrouillage au-delà du délai, ou compte famille) : la carte
// Nouveautés l'attend pour ne pas présenter une version sur le point d'être remplacée.
let appUpdateCheck=null,appUpdateReady=false;
function trackAppUpdate(promise){
  const tracked=Promise.resolve(promise)
    .then(ready=>{if(ready)appUpdateReady=true;return !!ready},()=>false)
    .finally(()=>{if(appUpdateCheck===tracked)appUpdateCheck=null});
  appUpdateCheck=tracked;
  return tracked;
}
// Nouvelle version publiée, trouvée pendant la barre : attente maximale de son installation.
const FAMILY_START_UPDATE_MAX_MS=8000;
// Fondu du bas de la photo (styles.css, classe is-updating) terminé avant le rechargement.
const FAMILY_UPDATE_FADE_MS=270;
const FAMILY_START_PROGRESS_KEY='courses-family-start-progress';
let familyUpdateReady=false,familyUpdateCheck=null,familyNewerPublished=false,onFamilyNewerPublished=null;
function prepareFamilyUpdate(){
  if(!state.family||familyUpdateReady||familyUpdateCheck)return familyUpdateCheck;
  const status=latestAppVersionStatus(()=>{familyNewerPublished=true;onFamilyNewerPublished?.()});
  trackAppUpdate(status.then(value=>value==='ready'));
  familyUpdateCheck=status
    .then(value=>{familyUpdateReady=value==='ready'})
    .catch(error=>console.warn('courses-app: mise à jour famille',error))
    .finally(()=>{familyUpdateCheck=null});
  return familyUpdateCheck;
}
function familyUpdateBusy(){
  if(document.querySelector('dialog[open],.overlay.is-visible'))return true;
  const active=document.activeElement;
  return !!active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName||'');
}
function familyUpdateAlreadyTried(){
  try{return sessionStorage.getItem(FAMILY_UPDATE_RELOAD_KEY)===String(currentAppVersion())}catch(_){return false}
}
function reloadOnFamilyUpdate(){
  try{sessionStorage.setItem(FAMILY_UPDATE_RELOAD_KEY,String(currentAppVersion()))}catch(_){}
  location.reload();
  return true;
}
/* Ouverture, barre encore affichée. checkMs : temps que la barre doit encore durer, seul délai laissé à la
   vérification ; il n'est prolongé que si une version plus récente est réellement publiée. */
async function applyFamilyUpdateAtStart(checkMs){
  // Nom de l'appareil demandé (fenêtre ouverte) : pas de rechargement pendant la saisie.
  const blocked=()=>!state.family||familyUpdateAlreadyTried()||!!document.querySelector('dialog[open]');
  if(blocked())return false;
  if(!familyUpdateReady&&familyUpdateCheck){
    let timer=null;
    await new Promise(resolve=>{
      const waitAtMost=ms=>{clearTimeout(timer);timer=setTimeout(resolve,ms)};
      onFamilyNewerPublished=()=>waitAtMost(FAMILY_START_UPDATE_MAX_MS);
      waitAtMost(familyNewerPublished?FAMILY_START_UPDATE_MAX_MS:checkMs);
      familyUpdateCheck.then(resolve);
    });
    clearTimeout(timer);
    onFamilyNewerPublished=null;
  }
  if(!familyUpdateReady||blocked())return false;
  document.querySelector('.security-foot')?.classList.add('is-updating');
  await new Promise(resolve=>setTimeout(resolve,FAMILY_UPDATE_FADE_MS));
  // Avancement de la barre, lu et effacé par la page rechargée : elle continue sans saut.
  try{sessionStorage.setItem(FAMILY_START_PROGRESS_KEY,document.querySelector('.security-loading-track')?.getAttribute?.('aria-valuenow')||'')}catch(_){}
  return reloadOnFamilyUpdate();
}
// Retour sur l'appli : redémarre sur la version déjà installée, sinon prépare la suivante.
function applyFamilyUpdateOnResume(){
  if(!state.family)return false;
  if(familyUpdateReady&&!familyUpdateAlreadyTried()&&!familyUpdateBusy())return reloadOnFamilyUpdate();
  void prepareFamilyUpdate();
  return false;
}
/* Mise à jour depuis l'en-tête : l'étape en cours s'écrit sous le titre de Réglages, dans le style du sous-titre ;
   le résultat s'efface ensuite en fondu et le sous-titre d'origine revient. */
const HEADER_STATUS_HOLD_MS={ok:3500,new:3500,error:6000};
let headerStatusTimer=null;
function setHeaderRefreshStatus(text,kind=''){
  const status=document.getElementById('settingsHeaderStatus');
  if(!status)return;
  if(!status.dataset.defaultText)status.dataset.defaultText=status.textContent;
  clearTimeout(headerStatusTimer);
  delete status.dataset.fading;
  status.textContent=text;
  status.dataset.state=kind;
  const hold=HEADER_STATUS_HOLD_MS[kind];
  if(!hold)return;
  headerStatusTimer=setTimeout(()=>{
    status.dataset.fading='true';
    headerStatusTimer=setTimeout(()=>{
      status.textContent=status.dataset.defaultText;
      status.dataset.state='';
      delete status.dataset.fading;
    },260);
  },hold);
}
function headerRefreshTime(){
  try{return new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit'}).format(new Date())}catch(_){return ''}
}
// La flèche ne doit jamais tourner indéfiniment : au-delà, la mise à jour est signalée comme non terminée.
const HEADER_UPDATE_TIMEOUT_MS=20000;
function headerUpdateStatus(){
  let timer=null;
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve('pending'),HEADER_UPDATE_TIMEOUT_MS)});
  const check=latestAppVersionStatus().catch(error=>{
    console.warn('courses-app: mise à jour',error);
    return 'pending';
  });
  return Promise.race([check,timeout]).finally(()=>clearTimeout(timer));
}
async function refreshFromHeader(button,checkUpdate=false){
  if(button?.classList.contains('is-refreshing'))return;
  clearTimeout(button?._doneTimer);
  button?.classList.remove('is-done');
  button?.classList.add('is-refreshing');
  if(button)button.disabled=true;
  let succeeded=false,updatePending=false,deferredUpdateText='';
  try{
    if(checkUpdate){
      setHeaderRefreshStatus('Vérification de la mise à jour…','busy');
      const update=await headerUpdateStatus();
      if(update==='ready'){
        // Jamais de redémarrage sous les yeux : la nouvelle version (déjà installée par le worker)
        // s'ouvre au prochain verrouillage pour l'admin (contrôle de version de l'écran de connexion),
        // au prochain retour sur l'appli pour une famille. Mode test : redémarrage immédiat, comme avant.
        if(state.family){familyUpdateReady=true;deferredUpdateText='Nouvelle version · au prochain retour'}
        else if(vaultRecord()&&!lockExempt()){adminUpdateReady=true;deferredUpdateText='Nouvelle version · en quittant l’appli'}
        else{
          setHeaderRefreshStatus('Nouvelle version · redémarrage…','new');
          location.reload();
          return;
        }
      }
      updatePending=update==='pending';
    }
    setHeaderRefreshStatus('Synchronisation de la liste…','busy');
    await refreshItems();
    succeeded=true;
    if(updatePending)setHeaderRefreshStatus('Mise à jour non terminée · réessayez','error');
    else if(deferredUpdateText)setHeaderRefreshStatus(deferredUpdateText,'new');
    else setHeaderRefreshStatus('À jour · vérifié à '+headerRefreshTime(),'ok');
  }catch(error){
    setHeaderRefreshStatus('Mise à jour impossible · réessayez','error');
    console.warn('courses-app: rafraîchissement',error);
  }finally{
    button?.classList.remove('is-refreshing');
    if(button)button.disabled=false;
    if(button&&succeeded){
      button.classList.add('is-done');
      button._doneTimer=setTimeout(()=>button.classList.remove('is-done'),1500);
    }
  }
}

function bindUiEvents(){
  UI.connectionConnectBtn.onclick=beginOAuth;
  UI.connectionVaultBtn.onclick=saveVaultCode;
  UI.connectionVaultConfirm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();void saveVaultCode()}};
  UI.familyDeviceSave.onclick=saveFamilyDeviceName;
  // Mauvais identifiant ou téléphone prêté : retour à la page de connexion sans nommer l'appareil.
  UI.familyDeviceSignOut.onclick=()=>{void revoke()};
  $('#settingsFamilyDevicesBtn').onclick=openFamilyDevices;
  bindDialogBackdropClose(UI.familyDevicesDialog);
  $('#settingsFamilyFeedbackBtn').onclick=openFamilyFeedback;
  bindDialogBackdropClose(UI.familyFeedbackDialog);
  UI.familyFeedbackSend.onclick=()=>{void sendFamilyFeedback()};
  UI.familyFeedbackDialog.querySelectorAll('.family-feedback-type').forEach(button=>{button.onclick=()=>selectFamilyFeedbackType(button.dataset.type)});
  UI.familyDeviceName.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();saveFamilyDeviceName()}};
  UI.securitySubmit.onclick=submitSecurity;
  $('#securityLogout').onclick=signOutFromLockScreen;
  const passwordToggle=document.getElementById('securityPasswordToggle');
  passwordToggle.addEventListener('pointerdown',event=>{
    if(document.activeElement===UI.securityPassword)event.preventDefault();
  });
  passwordToggle.onclick=()=>setSecurityPasswordVisible(UI.securityPassword.type==='password');
  UI.securityPassword.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submitSecurity()}};
  // Mot de passe rempli d'un coup (Face ID, trousseau) : le clavier ne s'ouvre pas pour rien,
  // il reste à toucher « Se connecter ».
  let securityPasswordBefore='';
  UI.securityPassword.addEventListener('focus',()=>{securityPasswordBefore=UI.securityPassword.value});
  UI.securityPassword.addEventListener('input',event=>{
    if(securityPasswordFilledAtOnce(securityPasswordBefore,UI.securityPassword.value,event.inputType,state.securityMode))
      requestAnimationFrame(()=>UI.securityPassword.blur());
    securityPasswordBefore=UI.securityPassword.value;
  });
  UI.securityIdentifier.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();UI.securityPassword.focus({preventScroll:true})}};
  UI.securityConfirm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submitSecurity()}};
  UI.refreshBtn.onclick=event=>refreshFromHeader(UI.refreshBtn,event.isTrusted);
  $('#settingsConnectionBtn').onclick=openConnectionSettings;
  $('#settingsSecurityBtn').onclick=openSettings;
  if(UI.autoLockSelect)UI.autoLockSelect.onchange=()=>setAutoLockMinutes(UI.autoLockSelect.value);
  $('#settingsListBtn').onclick=openPreferences;
  $('#settingsMissingProductsBtn').onclick=openMissingProducts;
  bindDialogBackdropClose(UI.connectionDialog);
  bindDialogBackdropClose(UI.preferencesDialog);
  bindDialogBackdropClose(UI.missingProductsDialog);
  bindDialogBackdropClose(UI.settingsDialog,clearPasswordChangeForm);
  $('#settingsLockBtn').onclick=()=>lockApp(STATUS_TEXT.manualLockReason);
  $('#settingsLogoutBtn').onclick=revoke;
  /* Enregistrement immédiat : plus de bouton Enregistrer dans les popups Connexion et Préférences. */
  UI.connectionHaUrl.onchange=saveConnectionSettings;
  UI.connectionEntitySelect.onchange=saveConnectionSettings;
  [UI.preferencesListSort,UI.preferencesStartView,UI.preferencesHideAdded,UI.preferencesSmartFavorites].forEach(control=>{control.onchange=savePreferencesSettings});
  $('#addMissingProduct').onclick=addMissingProduct;
  UI.missingProductName.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addMissingProduct()}};
  UI.missingCategoryGrid.querySelectorAll('[data-missing-category]').forEach(button=>button.onclick=()=>setMissingProductCategory(button.dataset.missingCategory||''));
  UI.missingProductsList.onclick=event=>{
    const button=event.target.closest('[data-remove-missing]');
    if(!button)return;
    event.stopPropagation();
    removeMissingProduct(button.dataset.removeMissing||'');
  };
  $('#changePasswordBtn').onclick=()=>{
    const panel=UI.changePasswordPanel;
    const opening=panel.hidden;
    if(!opening){clearPasswordChangeForm();return}
    panel.hidden=false;
    $('#changePasswordBtn').hidden=true;
    clearDialogFeedback(UI.settingsDialogFeedback);
    UI.changePasswordError.textContent='';
  };
  UI.savePasswordChange.onclick=changeLocalPassword;
  UI.confirmNewLocalPassword.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();changeLocalPassword()}};
  UI.productSearch.oninput=e=>{state.productQuery=e.target.value||'';syncCategorySelection();clearTimeout(UI.productSearch._searchTimer);UI.productSearch._searchTimer=setTimeout(renderProducts,80)};
  $('#listSearch').oninput=e=>{state.listQuery=e.target.value||'';renderList()};
  document.querySelectorAll('.tab').forEach(button=>button.onclick=()=>{
    if(BOTTOM_NAV.shouldIgnoreClick())return;
    const next=button.dataset.view||'list';
    if(next===state.view){BOTTOM_NAV.sync(false);return}
    closeListRowMenu();
    state.view=next;
    window.CoursesHaptics?.play('tick');
    showView();
  });
  BOTTOM_NAV.bind(next=>{
    closeListRowMenu();
    state.view=next;
    window.CoursesHaptics?.play('tick');
    showView();
  });
}
['pointerdown','touchstart','keydown'].forEach(name=>document.addEventListener(name,()=>{if(!state.locked&&!lockExempt())armIdleLock()},{passive:true}));
function resumeForegroundSession(){
  const backgroundedAt=state.backgroundedAt;
  clearTimeout(state.backgroundLockTimer);state.backgroundLockTimer=null;
  state.backgroundedAt=0;
  if(backgroundedAt&&!state.locked&&!lockExempt()&&vaultRecord()&&Date.now()-backgroundedAt>=autoLockDelayMs()){
    lockApp('Verrouillage après passage en arrière-plan.');
    return;
  }
  if(state.resumeToList){
    state.resumeToList=false;
    state.view='list';
    renderView();
  }
  if(applyFamilyUpdateOnResume())return;
  if(lockExempt()){
    refreshItems();
    return;
  }
  if(!vaultRecord())return;
  if(state.locked){
    status('is-waiting',STATUS_TEXT.lockedTitle,STATUS_TEXT.unlockRequired);
    // Écran de connexion déjà affiché : ne pas le réinitialiser. La fenêtre d'identifiants iOS
    // (trousseau, Face ID) fait passer l'app un instant en arrière-plan ; la réafficher vidait le
    // champ et replaçait le curseur, ce qui rouvrait la fenêtre iOS en boucle.
    // Retour OAuth dans un coffre existant : l'écran « ranger la connexion » reste affiché.
    if(UI.securityOverlay.classList.contains('is-visible')&&(state.securityMode==='unlock'||state.securityMode==='oauth'))return;
    showSecurity('unlock');
    return;
  }
  if(state.adminVault){
    refreshItems();
    armIdleLock();
    return;
  }
  if(state.ws?.readyState===WebSocket.OPEN){
    refreshItems();
    armIdleLock();
    return;
  }
  if(state.ws?.readyState===WebSocket.CONNECTING){
    armIdleLock();
    return;
  }
  if(state.refreshToken){
    connectFromRefresh();
    return;
  }
  state.locked=true;
  status('is-waiting',STATUS_TEXT.lockedTitle,STATUS_TEXT.unlockRequired);
  showSecurity('unlock');
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden'){
    armBackgroundLock();
    void applyAdminUpdateInBackground();
    return;
  }
  resumeForegroundSession();
});
window.addEventListener('offline',()=>{if(state.family)familyStatus()});
window.addEventListener('online',()=>{
  if(state.family){familyStatus();return}
  if(lockExempt())return;
  if(state.locked&&state.securityMode==='unlock'){
    // Retour du réseau : pas de vérification si la saisie du mot de passe a commencé.
    if(document.activeElement!==UI.securityPassword&&!UI.securityPassword.value)void gateUnlockOnUpdate();
    return;
  }
  if(!state.locked&&state.refreshToken&&state.ws?.readyState!==WebSocket.OPEN&&state.ws?.readyState!==WebSocket.CONNECTING)connectFromRefresh();
});
window.addEventListener('pagehide',()=>{
  state.resumeToList=true;
  if(document.visibilityState==='hidden')armBackgroundLock();
});
window.addEventListener('pageshow',()=>{
  resumeForegroundSession();
});

['gesturestart','gesturechange','gestureend'].forEach(name=>document.addEventListener(name,event=>event.preventDefault(),{passive:false}));
window.COURSES_APP_READY=true;
// Demande au navigateur de ne pas purger le cache des visuels (accordé d'office à l'app installée sur iPhone).
if(navigator.storage?.persist)window.addEventListener('load',()=>{navigator.storage.persisted?.().then(done=>done||navigator.storage.persist()).catch(()=>{})},{once:true});
bindUiEvents();
renderView();init();
})();
