(() => {
'use strict';

const CATALOG=window.COURSES_CATALOG;
if(!CATALOG?.groups)return;

const STORAGE_KEY='courses-purchase-intelligence-v1';
const ENABLED_KEY='courses-purchase-intelligence-enabled-v1';
const HOUSEHOLD_KEYS=['courses-dish-preferred-servings-v1','courses-dish-servings-v1'];
const HISTORY_DAYS=400;
const DAY=86400000;
const SAME_TRIP=18*60*60*1000;
// Historique des courses : un produit coché moins de 2 h après le précédent rejoint la même course.
const TRIP_GAP=2*60*60*1000;
const TRIP_MIN_PRODUCTS=2;
const DISH_WATCH_TTL=90000;
const LABEL='Acheté récemment';
const SHARED_ENTITY='todo.courses_demandes';
const SHARED_PREFIX='courses-history-v1:';
const SHARED_TYPES=['purchases','feedback','consumptions'];
let sharedReady=false,sharedSubscribed=false,sharedConnecting=null,sharedSyncing=null,sharedDirty=false;

// Fenêtres de disponibilité probables. Elles évitent les doublons mais ne remplacent jamais une DLC.
// Les plafonds `shelf` restent absolus, même lorsque l'historique apprend une durée plus longue.
const CATEGORY=Object.freeze({
  'Boissons':{days:14,factor:.8},
  'Épicerie':{days:30,factor:.8},
  'Frais':{days:7,factor:.6,shelf:12},
  'Fruits & Légumes':{days:7,factor:.62,shelf:14},
  'Enfant':{days:45,factor:.86},
  'Hygiène & soins':{days:45,factor:.86},
  'Maison':{days:45,factor:.86},
  'Petit-déj & snacks':{days:30,factor:.82},
  'Viandes & poissons':{days:3,factor:.5,shelf:5}
});
const SUB=Object.freeze({
  'Laits & crèmes':{days:7,factor:.6,shelf:10},'Yaourts & desserts':{days:8,factor:.6,shelf:12},
  'Fromages':{days:14,factor:.7,shelf:21},'Charcuterie':{days:5,factor:.55,shelf:7},
  'Viandes':{days:2,factor:.5,shelf:3},'Poissons & traiteur':{days:2,factor:.5,shelf:3},'Poissons en conserve':{days:4,factor:.25},'Traiteur frais':{days:4,factor:.55,shelf:7},
  'Surgelés':{days:35,factor:.82},'Boulangerie':{days:4,factor:.55,shelf:7},
  'Fruits classiques':{days:8,factor:.65,shelf:18},'Fruits rouges & exotiques':{days:5,factor:.6,shelf:10},
  'Légumes du quotidien':{days:7,factor:.65,shelf:14},'Légumes variés':{days:9,factor:.65,shelf:18},
  'Salades & herbes':{days:5,factor:.55,shelf:8},'Pommes de terre & aromates':{days:18,factor:.72,shelf:35},
  'Pâtes, riz & céréales':{days:50,factor:.85},'Conserves':{days:5,factor:.3},
  'Sauces & condiments':{days:75,factor:.85},'Petit-déjeuner':{days:35,factor:.82},
  'Biscuits & goûters':{days:14,factor:.72},'Pâtisserie & cuisine':{days:75,factor:.86},
  'Apéritif':{days:18,factor:.7},'Monde & pratique':{days:30,factor:.75},
  'Eaux & jus':{days:7,factor:.75},'Sodas & sirops':{days:14,factor:.8},
  'Café & thé':{days:35,factor:.85},'Bières & vins':{days:30,factor:.82},
  'Entretien':{days:60,factor:.88},'Lessive':{days:45,factor:.88},'Vaisselle':{days:45,factor:.88},
  'Papier & sacs':{days:35,factor:.86},'Hygiène':{days:35,factor:.86},
  'Salle de bain & soins':{days:60,factor:.88},'Enfant':{days:21,factor:.82},
  // Profils des anciens rayons conservés pour les sous-catégories déplacées par la fusion.
  'Pâtes à tarte':{days:4,factor:.55,shelf:7},'Produits laitiers':{days:14,factor:.78}
});
const PRODUCT=Object.freeze({
  'Lait':{days:6,shelf:7},'Lait entier':{days:6,shelf:7},'Lait demi-écrémé':{days:6,shelf:7},
  'Lait écrémé':{days:6,shelf:7},'Lait sans lactose':{days:7,shelf:8},'Lait d\'amande':{days:7,shelf:10},
  'Lait d\'avoine':{days:7,shelf:10},'Crème fraîche':{days:7,shelf:10},'Crème liquide':{days:6,shelf:7},
  'Crème épaisse':{days:7,shelf:10},'Œufs':{days:21,factor:.78,shelf:28},'Mascarpone':{days:5,shelf:7},
  'Beurre':{days:30,factor:.82,shelf:45},'Emmental':{days:21,factor:.78,shelf:28},'Comté':{days:28,factor:.8,shelf:35},
  'Gruyère':{days:28,factor:.8,shelf:35},'Parmesan':{days:28,factor:.82,shelf:35},'Fromage râpé':{days:10,shelf:14},
  'Camembert':{days:7,shelf:10},'Brie':{days:7,shelf:10},'Chèvre':{days:7,shelf:10},
  'Mozzarella':{days:4,shelf:5},'Roquefort':{days:14,shelf:21},'Raclette':{days:7,shelf:10},'Reblochon':{days:7,shelf:10},
  'Jambon blanc':{days:4,shelf:5},'Lardons':{days:4,shelf:5},'Pâté':{days:5,shelf:7},'Rillettes':{days:5,shelf:7},
  'Blanc de poulet':{days:4,shelf:5},'Rosette':{days:21,shelf:30},'Saucisson':{days:30,shelf:45},'Chorizo':{days:30,shelf:45},
  'Steaks hachés':{days:2,shelf:2},'Viande hachée':{days:2,shelf:2},'Poulet':{days:2,shelf:2},
  'Escalopes de poulet':{days:2,shelf:2},'Dinde':{days:2,shelf:2},'Saucisses':{days:2,shelf:2},'Merguez':{days:2,shelf:2},
  'Bœuf':{days:3,shelf:5},'Porc':{days:3,shelf:5},'Côtes de porc':{days:3,shelf:5},'Veau':{days:3,shelf:5},'Agneau':{days:3,shelf:5},
  'Saumon':{days:2,shelf:2},'Cabillaud':{days:2,shelf:2},'Thon frais':{days:2,shelf:2},'Truite':{days:2,shelf:2},
  'Crevettes':{days:2,shelf:2},'Moules':{days:2,shelf:2},'Saumon fumé':{days:5,shelf:7},
  'Pain':{days:3,shelf:5},'Baguette':{days:2,shelf:3},'Pain de mie':{days:7,shelf:10},
  'Wraps':{days:12,shelf:18},'Pains burger':{days:7,shelf:10},'Pains hot-dog':{days:7,shelf:10},'Galettes de blé':{days:12,shelf:18},
  'Pommes':{days:14,shelf:30},'Bananes':{days:5,shelf:7},'Oranges':{days:14,shelf:21},'Citrons':{days:18,shelf:30},
  'Fraises':{days:3,shelf:5},'Framboises':{days:3,shelf:4},'Avocat':{days:5,shelf:8},
  'Tomates':{days:7,shelf:12},'Carottes':{days:14,shelf:28},'Courgettes':{days:7,shelf:10},'Champignons':{days:5,shelf:7},
  'Brocoli':{days:5,shelf:7},'Épinards':{days:4,shelf:6},'Salade verte':{days:4,shelf:6},
  'Pommes de terre':{days:21,shelf:35},'Oignons jaunes':{days:30,shelf:45},'Oignons rouges':{days:21,shelf:35},
  'Échalotes':{days:30,shelf:45},'Ail':{days:45,shelf:60},'Gingembre':{days:21,shelf:30},'Noix':{days:60},'Noisettes':{days:60},
  'Spaghetti':{days:45},'Penne':{days:45},'Coquillettes':{days:45},'Tagliatelles':{days:45},'Lasagnes':{days:60},
  'Riz basmati':{days:60},'Riz long':{days:60},'Riz complet':{days:60},'Semoule':{days:60},'Quinoa':{days:60},
  'Thon en boîte':{days:4,factor:.25},'Sardines':{days:4,factor:.25},'Maquereaux':{days:4,factor:.25},
  'Tomates pelées':{days:4,factor:.25},'Haricots rouges':{days:4,factor:.25},'Pois chiches':{days:4,factor:.25},'Maïs en boîte':{days:4,factor:.25},
  'Ketchup':{days:60},'Mayonnaise':{days:30,shelf:60},'Moutarde':{days:90},'Sauce barbecue':{days:60},
  'Sauce soja':{days:90},'Pesto':{days:5,shelf:7},'Tabasco':{days:180},'Vinaigre balsamique':{days:180},'Vinaigre de vin':{days:180},
  'Huile d\'olive':{days:120,factor:.88},'Huile de tournesol':{days:120,factor:.88},'Cornichons':{days:75,factor:.85},
  'Café moulu':{days:21},'Café en grains':{days:30},'Café soluble':{days:60},'Thé noir':{days:75},'Thé vert':{days:75},
  'Farine':{days:90},'Sucre':{days:120},'Sucre roux':{days:120},'Sucre glace':{days:120},'Maïzena':{days:120},
  'Miel':{days:120},'Pâte à tartiner':{days:60},'Curry':{days:120},'Bouillon cubes':{days:120},
  'Papier toilette':{days:28},'Essuie-tout':{days:28},'Sacs poubelle 30L':{days:45},'Sacs poubelle 50L':{days:45},
  'Lessive liquide':{days:45},'Lessive capsules':{days:45},'Lessive poudre':{days:60},'Adoucissant':{days:50},
  'Liquide vaisselle':{days:45},'Tablettes lave-vaisselle':{days:45},'Shampoing':{days:45},'Après-shampoing':{days:55},
  'Gel douche':{days:35},'Dentifrice':{days:45},'Déodorant':{days:45},'Brosses à dents':{days:90},
  'Croquettes chat':{days:21},'Croquettes chien':{days:21},'Litière chat':{days:21}
});

const norm=window.COURSES_TEXT.key;
const META=new Map();
Object.entries(CATALOG.groups).forEach(([category,subs])=>Object.entries(subs||{}).forEach(([sub,names])=>{
  (Array.isArray(names)?names:[]).forEach(name=>META.set(norm(name),{name,category,sub}));
}));
const PRODUCT_RULES=new Map(Object.entries(PRODUCT).map(([name,rule])=>[norm(name),rule]));
let state=readState();
let refreshFrame=0;
let dishPending=null;
let dishPendingTimer=0;

function clamp(value,min,max){return Math.max(min,Math.min(max,value))}
function quantile(values,q=.5){
  const sorted=values.filter(Number.isFinite).slice().sort((a,b)=>a-b);
  if(!sorted.length)return null;
  const index=(sorted.length-1)*clamp(q,0,1),lo=Math.floor(index),hi=Math.ceil(index);
  return lo===hi?sorted[lo]:sorted[lo]+(sorted[hi]-sorted[lo])*(index-lo);
}
function median(values){return quantile(values,.5)}

function sharedEventId(type,key,event){
  const at=Number(type==='purchases'?(event.firstAt||event.at):event.at)||0;
  const seed=type+'|'+key+'|'+at+'|'+(type==='consumptions'?(event.cycleAt||'')+'|'+(event.dish||''):'');
  let hash=2166136261;
  for(let i=0;i<seed.length;i++){hash^=seed.charCodeAt(i);hash=Math.imul(hash,16777619)}
  return type[0]+'-'+Math.max(0,Math.floor(at)).toString(36)+'-'+(hash>>>0).toString(36);
}
// Quantité affichée dans Ma liste lors de l'achat (g, cl, pièces…). Absente des anciens achats.
function cleanAmount(value){
  const text=String(value||'').replace(/\s+/g,' ').trim();
  return text&&text.length<=40&&text!=='Quantité à vérifier'?text:'';
}
function withAmount(event,amount){
  const text=cleanAmount(amount);
  return text?{...event,amount:text}:event;
}
// Courses fusionnées depuis l'Historique : `trip` = début de la course cible (0 = course d'origine),
// `tripAt` = date du choix ; le choix le plus récent l'emporte entre appareils. Absents des autres achats.
function withTrip(event,raw){
  const tripAt=Number(raw?.tripAt);
  if(!Number.isFinite(tripAt)||tripAt<=0)return event;
  const trip=Number(raw.trip);
  return {...event,trip:Number.isFinite(trip)&&trip>0?trip:0,tripAt};
}
function newSharedEventId(){
  const bytes=new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return 'e-'+Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}

function readHousehold(){
  try{
    for(const key of HOUSEHOLD_KEYS){
      const value=Math.round(Number(localStorage.getItem(key))||0);
      if(value>=1&&value<=12)return value;
    }
  }catch(_){}
  return 4;
}
function isEnabled(){
  try{return localStorage.getItem(ENABLED_KEY)!=='0'}catch(_){return true}
}
function clearDishPending(){
  dishPending=null;
  if(dishPendingTimer)clearTimeout(dishPendingTimer);
  dishPendingTimer=0;
}
function setEnabled(value){
  const enabled=value!==false;
  try{localStorage.setItem(ENABLED_KEY,enabled?'1':'0')}catch(_){}
  if(!enabled)clearDishPending();
  syncPreferenceToggle();scheduleDish();
  document.dispatchEvent(new CustomEvent('courses:purchase-history-changed',{detail:{enabled}}));
  return enabled;
}
function syncPreferenceToggle(){
  const input=document.getElementById('preferencesPurchaseHistory');
  if(input)input.checked=isEnabled();
}
function installPreferenceToggle(){
  const options=document.getElementById('preferencesDialog')?.querySelector('.preference-options');
  if(!options)return false;
  let input=document.getElementById('preferencesPurchaseHistory');
  if(!input){
    const row=document.createElement('label');
    row.className='preference-toggle';row.dataset.purchaseHistoryToggle='1';
    row.innerHTML='<span class="preference-toggle-copy"><strong>Historique des achats</strong><small>Adapte les suggestions à vos achats.</small></span><span class="preference-switch"><input id="preferencesPurchaseHistory" type="checkbox" aria-label="Historique des achats"><span aria-hidden="true"></span></span>';
    options.appendChild(row);input=row.querySelector('input');
    input?.addEventListener('change',()=>setEnabled(input.checked));
  }
  syncPreferenceToggle();return true;
}
function readState(){
  try{
    const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
    if(value?.purchases&&typeof value.purchases==='object'){
      return {
        version:3,
        purchases:value.purchases,
        feedback:value.feedback&&typeof value.feedback==='object'?value.feedback:{},
        consumptions:value.consumptions&&typeof value.consumptions==='object'?value.consumptions:{},
        products:{},
        household:0,
        updatedAt:Number(value.updatedAt)||0
      };
    }
  }catch(_){}
  return {version:3,purchases:{},feedback:{},consumptions:{},products:{},household:0,updatedAt:0};
}
function prune(){
  const cutoff=Date.now()-HISTORY_DAYS*DAY;
  Object.keys(state.purchases).forEach(key=>{
    const events=(Array.isArray(state.purchases[key])?state.purchases[key]:[])
      .filter(event=>Number(event?.at)>=cutoff)
      .map(event=>{
        const at=Number(event.at);
        const firstAt=Math.min(at,Number(event.firstAt)||at);
        return withTrip(withAmount({id:String(event.id||sharedEventId('purchases',key,event)),at,firstAt,qty:Math.max(1,Number(event.qty)||1),household:Math.max(1,Math.min(12,Math.round(Number(event.household)||readHousehold())))},event.amount),event);
      }).sort((a,b)=>a.at-b.at);
    if(events.length)state.purchases[key]=events;else delete state.purchases[key];
  });
  Object.keys(state.feedback).forEach(key=>{
    const events=(Array.isArray(state.feedback[key])?state.feedback[key]:[])
      .filter(event=>Number(event?.at)>=cutoff&&Number(event?.days)>.1)
      .map(event=>({id:String(event.id||sharedEventId('feedback',key,event)),at:Number(event.at),days:Number(event.days),household:Math.max(1,Math.min(12,Math.round(Number(event.household)||readHousehold())))})).sort((a,b)=>a.at-b.at).slice(-12);
    if(events.length)state.feedback[key]=events;else delete state.feedback[key];
  });
  Object.keys(state.consumptions).forEach(key=>{
    const events=(Array.isArray(state.consumptions[key])?state.consumptions[key]:[])
      .filter(event=>Number(event?.at)>=cutoff&&Number(event?.qty)>0&&Number(event?.cycleAt)>0)
      .map(event=>({
        id:String(event.id||sharedEventId('consumptions',key,event)),
        at:Number(event.at),
        cycleAt:Number(event.cycleAt),
        qty:Math.max(1,Math.ceil(Number(event.qty)||1)),
        dish:String(event.dish||'').trim().slice(0,100),
        household:Math.max(1,Math.min(12,Math.round(Number(event.household)||readHousehold())))
      })).sort((a,b)=>a.at-b.at).slice(-120);
    if(events.length)state.consumptions[key]=events;else delete state.consumptions[key];
  });
}
function baseRule(meta){
  const category=CATEGORY[meta?.category]||{days:30,factor:.8};
  const sub=SUB[meta?.sub]||category;
  const product=PRODUCT_RULES.get(norm(meta?.name))||{};
  return {days:Math.max(1,Number(product.days??sub.days??category.days??30)),factor:clamp(Number(product.factor??sub.factor??category.factor??.8),.15,.95),shelf:Number(product.shelf??sub.shelf??category.shelf)||0};
}
// Journal append-only : les achats proches restent distincts et sont regroupés seulement au calcul.
function eventsFor(name){
  const rows=(state.purchases[norm(name)]||[]).slice().sort((a,b)=>a.at-b.at);
  const cycles=[];
  for(const item of rows){
    const last=cycles.at(-1);
    if(last&&item.at-last.at<=SAME_TRIP){
      last.qty+=Math.max(1,Number(item.qty)||1);
      last.at=Math.max(last.at,item.at);
      last.firstAt=Math.min(last.firstAt,Number(item.firstAt)||item.at);
    }else cycles.push({...item,firstAt:Number(item.firstAt)||item.at,qty:Math.max(1,Number(item.qty)||1)});
  }
  return cycles;
}
function feedbackFor(name){return state.feedback[norm(name)]||[]}
function consumptionsFor(name){return state.consumptions[norm(name)]||[]}
function consumedForCycle(name,cycleAt){
  const cycle=Number(cycleAt)||0;
  if(!cycle)return 0;
  const aliases=new Set([cycle]);
  const grouped=eventsFor(name).find(item=>Number(item.firstAt)===cycle);
  if(grouped)(state.purchases[norm(name)]||[]).forEach(item=>{
    if(item.at>=grouped.firstAt&&item.at<=grouped.at)aliases.add(Number(item.firstAt)||Number(item.at));
  });
  return consumptionsFor(name).reduce((total,event)=>total+(aliases.has(Number(event.cycleAt))?Math.max(1,Number(event.qty)||1):0),0);
}
function adaptiveProfile(meta,household=readHousehold()){
  const base=baseRule(meta),events=eventsFor(meta.name),intervals=[],rawIntervals=[];
  const householdFactor=clamp(Math.pow(2/Math.max(1,household),.42),.62,1.18);
  for(let i=1;i<events.length;i++){
    const days=(events[i].at-events[i-1].at)/DAY;
    if(days<.75)continue;
    rawIntervals.push(days);
    const sampleHousehold=(Math.max(1,events[i-1].household||household)+Math.max(1,events[i].household||household))/2;
    const normalized=days/clamp(Math.pow(2/sampleHousehold,.42),.62,1.18);
    intervals.push(normalized*householdFactor);
  }
  const feedback=feedbackFor(meta.name).map(item=>{
    const sampleFactor=clamp(Math.pow(2/Math.max(1,item.household||household),.42),.62,1.18);
    return item.days/sampleFactor*householdFactor;
  }).filter(days=>days>=.15);
  const purchaseSamples=intervals.slice(-12),directSamples=feedback.slice(-12);
  const learned=[...purchaseSamples,...directSamples,...directSamples];
  const prior=base.days*householdFactor;
  let days=prior;
  if(learned.length>=2){
    const center=median(learned)||prior;
    const targetBase=quantile(learned,.4)||center;
    const mad=median(learned.map(value=>Math.abs(value-center)))||0;
    const stability=clamp(1-(mad/Math.max(1,center))*.55,.62,1);
    const target=targetBase*base.factor*stability;
    const evidence=purchaseSamples.length+directSamples.length*1.8;
    const confidence=clamp(.22+evidence*.11,.22,.9);
    days=prior*(1-confidence)+target*confidence;
    days=clamp(days,Math.max(1,prior*.32),Math.min(365,prior*3));
  }
  const quantities=events.slice(-10).map(event=>Math.max(1,Number(event.qty)||1));
  const typicalQty=median(quantities)||1,last=events.at(-1),lastQty=Math.max(1,Number(last?.qty)||1);
  if(last&&quantities.length>=2)days*=clamp(Math.sqrt(lastQty/Math.max(1,typicalQty)),.75,1.65);
  if(base.shelf>0)days=Math.min(days,base.shelf);
  const cycleAt=Number(last?.firstAt||last?.at)||0;
  const consumedQty=last?consumedForCycle(meta.name,cycleAt):0;
  // Rythme réel des achats (suggestions « À racheter ») : durée typique entre deux courses et sa régularité,
  // sans durée par défaut ni coefficient de prudence.
  const recentRaw=rawIntervals.slice(-8),medianDays=median(recentRaw)||0;
  const intervalSpread=medianDays?median(recentRaw.map(value=>Math.abs(value-medianDays)))/medianDays:0;
  return {
    days:Math.max(1,Math.round(days)),base,typicalQty,lastQty,cycleAt,consumedQty,
    purchaseSamples:purchaseSamples.length,feedbackSamples:directSamples.length,
    intervalSamples:rawIntervals.length,medianDays,intervalSpread
  };
}
function rebuild(household=readHousehold()){
  const products={};
  META.forEach((meta,key)=>{
    const events=eventsFor(meta.name),model=adaptiveProfile(meta,household);
    products[key]={
      name:meta.name,category:meta.category,sub:meta.sub,baseDays:model.base.days,recentDays:model.days,
      samples:model.purchaseSamples,feedbackSamples:model.feedbackSamples,lastAt:Number(events.at(-1)?.at)||0,
      intervalSamples:model.intervalSamples,medianDays:model.medianDays,intervalSpread:model.intervalSpread,
      cycleAt:model.cycleAt,lastQty:model.lastQty,consumedQty:model.consumedQty,
      stockQty:Math.max(0,model.lastQty-model.consumedQty),typicalQty:model.typicalQty,household
    };
  });
  state.products=products;state.household=household;state.updatedAt=Date.now();
}
function writeState(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(_){}
}
function persist(){prune();rebuild();writeState();void requestSharedSync()?.catch(()=>{})}
function ensureModel(){
  const household=readHousehold();
  if(state.household!==household){rebuild(household);writeState()}
}
const PURCHASE_ID_RE=/^[a-z0-9-]{3,90}$/i;
function record(name,qty=1,at=Date.now(),amount='',id=''){
  if(!isEnabled())return null;
  const meta=META.get(norm(name));if(!meta)return null;
  const key=norm(meta.name),events=Array.isArray(state.purchases[key])?state.purchases[key]:[];
  // L'identifiant du coché (js/core/app.js) est aussi celui de l'achat du serveur en compte famille.
  const eventId=PURCHASE_ID_RE.test(String(id||''))?String(id):newSharedEventId();
  if(events.some(event=>event?.id===eventId))return true;
  events.push(withAmount({id:eventId,at,firstAt:at,qty:Math.max(1,Number(qty)||1),household:readHousehold()},amount));
  state.purchases[key]=events;persist();scheduleDish();scheduleTripsRender();return true;
}
function recordFeedback(name,at=Date.now()){
  if(!isEnabled())return;
  const meta=META.get(norm(name)),last=meta?eventsFor(meta.name).at(-1):null;if(!meta||!last)return;
  const days=(at-last.at)/DAY;if(days<.15)return;
  const key=norm(meta.name),events=Array.isArray(state.feedback[key])?state.feedback[key]:[],previous=events.at(-1);
  if(previous&&at-previous.at<6*60*60*1000)return;
  events.push({id:newSharedEventId(),at,days,household:readHousehold()});state.feedback[key]=events.slice(-12);persist();
}
function profile(name){ensureModel();return state.products[norm(name)]||null}
function stockEstimate(name,at=Date.now()){
  const p=profile(name);if(!p?.lastAt)return null;
  const age=Math.max(0,(at-p.lastAt)/DAY);
  const consumedQty=consumedForCycle(name,p.cycleAt||p.lastAt);
  const afterExplicit=Math.max(0,Math.max(1,Number(p.lastQty)||1)-consumedQty);
  const ratio=age>=p.recentDays?0:Math.max(0,1-age/Math.max(1,p.recentDays));
  const estimatedQty=Math.max(0,Math.ceil(afterExplicit*ratio-1e-6));
  return {
    profile:p,ageDays:age,purchasedQty:p.lastQty,consumedQty,afterExplicitQty:afterExplicit,
    estimatedQty,cycleAt:p.cycleAt||p.lastAt
  };
}
function recent(name,at=Date.now(),requiredQty=1){
  if(!isEnabled())return null;
  const stock=stockEstimate(name,at);if(!stock)return null;
  const needed=Math.max(1,Math.ceil(Number(requiredQty)||1));
  if(stock.ageDays>=stock.profile.recentDays||stock.estimatedQty<needed)return null;
  return {...stock,requiredQty:needed};
}
function rowRequiredQty(row){
  const value=Number(row?.dataset?.recipeQuantity);
  return Number.isFinite(value)&&value>0?Math.ceil(value):1;
}
function watchDishConsumption(button){
  if(!isEnabled()){clearDishPending();return}
  const dialog=button?.closest?.('#dishDialog');
  if(!dialog||button.disabled){clearDishPending();return}
  const dish=dialog.querySelector('.dish-sheet-head h2')?.textContent?.trim()||'';
  if(!dish){clearDishPending();return}
  const now=Date.now();
  const items=[...dialog.querySelectorAll('.dish-ingredient[data-ingredient]')].map(row=>{
    if(row.dataset.recentPurchaseDefault!=='1'||row.dataset.recentPurchaseOverride==='1'||row.getAttribute('aria-pressed')!=='false')return null;
    if(!row.classList.contains('is-recent-purchase'))return null;
    const name=String(row.dataset.ingredient||'').trim(),qty=rowRequiredQty(row);
    const match=name?recent(name,now,qty):null;
    if(!match)return null;
    return {name,qty,cycleAt:Number(match.cycleAt)||Number(match.profile?.lastAt)||0};
  }).filter(Boolean);
  clearDishPending();
  if(!items.length)return;
  dishPending={dish,items,at:now};
  dishPendingTimer=setTimeout(clearDishPending,DISH_WATCH_TTL);
}
function recordDishConsumptions(token,at=Date.now()){
  if(!isEnabled()||!token?.items?.length)return false;
  let changed=false;
  token.items.forEach(item=>{
    const meta=META.get(norm(item.name));if(!meta)return;
    const p=profile(meta.name);if(!p?.lastAt)return;
    const cycleAt=Number(item.cycleAt)||0;
    if(!cycleAt||Number(p.cycleAt||p.lastAt)!==cycleAt)return;
    const stock=stockEstimate(meta.name,at);if(!stock?.estimatedQty)return;
    const qty=Math.min(Math.max(1,Math.ceil(Number(item.qty)||1)),stock.estimatedQty);
    if(qty<=0)return;
    const key=norm(meta.name),events=Array.isArray(state.consumptions[key])?state.consumptions[key]:[];
    events.push({id:newSharedEventId(),at,cycleAt,qty,dish:String(token.dish||'').trim().slice(0,100),household:readHousehold()});
    state.consumptions[key]=events.slice(-120);changed=true;
  });
  if(changed){persist();scheduleDish()}
  return changed;
}
function consumePurchaseSettled(event){
  if(!isEnabled())return;
  const detail=event?.detail||{};
  const name=String(detail.name||'').trim();
  if(!name)return;
  const at=Number(detail.at);
  record(name,Math.max(1,Number(detail.quantity)||1),Number.isFinite(at)&&at>0?Math.min(at,Date.now()):Date.now(),detail.amount,detail.id);
}
// Compte famille : achats du foyer enregistrés sur le serveur (js/family/family-service.js). Ils complètent
// l'historique des tickets : même identifiant, ou même produit coché à 5 s près (achats d'avant v1029,
// dont l'identifiant local différait), et l'achat est déjà connu.
const SERVER_MATCH_MS=5000;
function mergeServerPurchases(rows){
  if(!isEnabled()||!Array.isArray(rows)||!rows.length)return false;
  const cutoff=Date.now()-HISTORY_DAYS*DAY;
  let changed=false;
  rows.forEach(row=>{
    const meta=META.get(norm(row?.nom));if(!meta)return;
    const id=String(row?.id||''),at=Date.parse(row?.coche_le);
    if(!PURCHASE_ID_RE.test(id)||!Number.isFinite(at)||at<cutoff||at>Date.now()+DAY)return;
    const key=norm(meta.name),events=Array.isArray(state.purchases[key])?state.purchases[key]:[];
    if(events.some(event=>event?.id===id||Math.abs((Number(event?.at)||0)-at)<=SERVER_MATCH_MS))return;
    events.push(withAmount({id,at,firstAt:at,qty:Math.max(1,Math.min(1000,Number(row.quantite)||1)),household:readHousehold()},row.montant));
    state.purchases[key]=events;changed=true;
  });
  if(changed){persist();scheduleDish()}
  return changed;
}
function consumeDishAddSettled(event){
  if(!dishPending)return;
  const detail=event?.detail||{};
  const name=String(detail.name||'').trim();
  if(name&&norm(name)!==norm(dishPending.dish))return;
  const result=detail.result;
  if(!result||Number(result.failed)>0){clearDishPending();return}
  const token=dishPending;clearDishPending();recordDishConsumptions(token);
}
// Résumé de l'historique local : nombre d'achats enregistrés et derniers produits, du plus récent au plus ancien.
function historySummary(limit=3){
  const rows=Object.entries(state.purchases).map(([key,events])=>({
    name:META.get(key)?.name||'',
    count:Array.isArray(events)?events.length:0,
    lastAt:Array.isArray(events)?Math.max(0,...events.map(event=>Number(event?.at)||0)):0
  })).filter(row=>row.name&&row.count>0).sort((a,b)=>b.lastAt-a.lastAt);
  return {
    purchases:rows.reduce((total,row)=>total+row.count,0),
    products:rows.length,
    recent:rows.slice(0,Math.max(0,limit)).map(row=>row.name)
  };
}
function styles(){
  if(document.getElementById('courses-purchase-intelligence-style'))return;
  const style=document.createElement('style');style.id='courses-purchase-intelligence-style';
  style.textContent=`
    #dishDialog .dish-ingredient.is-recent-purchase{background:rgba(239,242,238,.7)!important;border-color:rgba(87,103,94,.08)!important;box-shadow:none!important}
    #dishDialog .dish-ingredient.is-recent-purchase .dish-ingredient-thumb,#dishDialog .dish-ingredient.is-recent-purchase .dish-ingredient-check{opacity:.42!important;filter:saturate(.55)!important}
    #dishDialog .dish-ingredient.is-recent-purchase .dish-ingredient-name{color:#87918b!important}
    #dishDialog .dish-ingredient-recent{display:block!important;margin-top:1px!important;color:#8b958f!important;font-size:9.8px!important;line-height:1.05!important;font-weight:720!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}`;
  document.head.appendChild(style);
}
// js/catalog/dishes-ui.js ne construit les lignes qu'à l'ouverture de la fiche : les marques posées ici
// (décoché automatiquement, recoché par l'utilisateur) durent donc jusqu'à sa fermeture.
function clearRecent(row,restoreSelection=false){
  const autoDeselected=row.dataset.recentPurchaseDefault==='1',overridden=row.dataset.recentPurchaseOverride==='1';
  row.classList.remove('is-recent-purchase');delete row.dataset.recentPurchase;row.querySelector('.dish-ingredient-recent')?.remove();
  if(restoreSelection&&autoDeselected&&!overridden&&row.getAttribute('aria-pressed')==='false'&&!row.disabled){
    delete row.dataset.recentPurchaseDefault;row.click();
  }
}
function decorateDish(){
  const dialog=document.getElementById('dishDialog');if(!dialog?.open)return;
  const rows=[...dialog.querySelectorAll('.dish-ingredient[data-ingredient]')];
  if(!isEnabled()){rows.forEach(row=>clearRecent(row,true));return}
  rows.forEach(row=>{
    const name=String(row.dataset.ingredient||'');
    if(row.dataset.recentPurchaseOverride==='1'){clearRecent(row);return}
    const match=name&&!row.disabled&&!row.hasAttribute('disabled')&&recent(name,Date.now(),rowRequiredQty(row));
    if(!match){clearRecent(row,true);return}
    row.classList.add('is-recent-purchase');row.dataset.recentPurchase='1';
    const label=row.querySelector('.dish-ingredient-name');
    if(label&&!label.querySelector('.dish-ingredient-recent')){const note=document.createElement('small');note.className='dish-ingredient-recent';note.textContent=LABEL;label.appendChild(note)}
    if(row.getAttribute('aria-pressed')==='true'&&row.dataset.recentPurchaseDefault!=='1'){row.dataset.recentPurchaseDefault='1';row.click()}
  });
}
function scheduleDish(){
  if(refreshFrame)return;
  refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;decorateDish()});
}
function consumeRecentDishClick(event){
  if(!event.isTrusted)return;
  const row=event.target?.closest?.('#dishDialog .dish-ingredient.is-recent-purchase');if(!row)return;
  // Écoute en capture : la ligne n'est pas encore cochée par js/catalog/dishes-ui.js.
  if(row.disabled||row.getAttribute('aria-pressed')!=='false')return;
  const name=String(row.dataset.ingredient||'');if(!name)return;
  row.dataset.recentPurchaseOverride='1';clearRecent(row);
  setTimeout(()=>recordFeedback(name),0);
}
function bindHistoryEvents(){
  // Demande d'ajout publiée par js/catalog/dishes-ui.js (propriétaire du bouton « Ajouter ») : pas d'interception du clic.
  document.addEventListener('courses:dish-add-requested',event=>watchDishConsumption(event.detail?.button));
  document.addEventListener('courses:purchase-settled',consumePurchaseSettled);
  document.addEventListener('courses:dish-add-settled',consumeDishAddSettled);
  // Compte famille : l'historique du foyer vient d'être complété sur l'appareil (js/family/family-service.js).
  document.addEventListener('courses:family-purchase-history-pulled',event=>{
    state=readState();prune();rebuild();scheduleDish();
    mergeServerPurchases(event?.detail?.purchases);
    document.dispatchEvent(new CustomEvent('courses:purchase-history-changed',{detail:{enabled:isEnabled(),shared:true}}));
  });
}
function bindDishEvents(){
  document.addEventListener('courses:dish-ingredients-rendered',scheduleDish);
  document.addEventListener('courses:dish-quantities-updated',scheduleDish);
  document.addEventListener('courses:dish-availability-updated',scheduleDish);
  document.addEventListener('courses:dish-sheet-opened',scheduleDish);
  document.addEventListener('courses:quantities-ready',scheduleDish);
  document.addEventListener('click',consumeRecentDishClick,true);
  scheduleDish();
}
function bindHousehold(){
  document.addEventListener('change',event=>{
    if(!event.target?.closest?.('#preferencesServings'))return;
    setTimeout(()=>{ensureModel();scheduleDish()},0);
  },true);
  window.addEventListener('storage',event=>{
    if(!HOUSEHOLD_KEYS.includes(event.key))return;
    ensureModel();scheduleDish();
  });
}

// Le journal Home Assistant partage l'historique sans modifier Ma liste ni les demandes manquantes.
const sharedClient=()=>window.COURSES_HA_CLIENT;
const sharedConnected=()=>sharedClient()?.isConnected?.()===true;
function sharedCanonicalEvent(type,key,raw){
  if(!SHARED_TYPES.includes(type)||!META.has(key)||!raw||typeof raw!=='object')return null;
  const at=Number(raw.at),cutoff=Date.now()-HISTORY_DAYS*DAY;
  if(!Number.isFinite(at)||at<cutoff||at>Date.now()+DAY)return null;
  const id=String(raw.id||sharedEventId(type,key,raw));
  if(!/^[a-z0-9-]{3,90}$/i.test(id))return null;
  const household=Math.max(1,Math.min(12,Math.round(Number(raw.household)||readHousehold())));
  if(type==='purchases'){
    const firstAt=Math.min(at,Number(raw.firstAt)||at);
    return withTrip(withAmount({id,at,firstAt,qty:Math.max(1,Math.min(1000,Number(raw.qty)||1)),household},raw.amount),raw);
  }
  if(type==='feedback'){
    const days=Number(raw.days);
    return Number.isFinite(days)&&days>.1&&days<=400?{id,at,days,household}:null;
  }
  const cycleAt=Number(raw.cycleAt),qty=Number(raw.qty);
  if(!Number.isFinite(cycleAt)||cycleAt<=0||!Number.isFinite(qty)||qty<=0)return null;
  return {id,at,cycleAt,qty:Math.max(1,Math.min(1000,Math.ceil(qty))),dish:String(raw.dish||'').trim().slice(0,100),household};
}
function sharedSnapshot(){
  const map=new Map();
  SHARED_TYPES.forEach(type=>Object.entries(state[type]).forEach(([key,events])=>{
    if(!META.has(key)||!Array.isArray(events))return;
    events.forEach(event=>{
      const data=sharedCanonicalEvent(type,key,event);
      if(data)map.set(type+'|'+key+'|'+data.id,{type,key,event:data});
    });
  }));
  return map;
}
function decodeSharedHistory(row){
  if(row?.status==='completed'||typeof row?.description!=='string'||!row.description.startsWith(SHARED_PREFIX))return null;
  let payload;
  try{payload=JSON.parse(row.description.slice(SHARED_PREFIX.length))}catch(_){return null}
  if(payload?.v!==1||typeof payload.key!=='string'||!META.has(payload.key))return null;
  const event=sharedCanonicalEvent(payload.type,payload.key,payload.event);
  if(!event)return null;
  return {type:payload.type,key:payload.key,event,uid:String(row.uid||''),summary:String(row.summary||'')};
}
function preferredSharedEvent(type,left,right){
  if(type!=='purchases')return left;
  return withTrip(withAmount({
    id:left.id,
    at:Math.max(left.at,right.at),
    firstAt:Math.min(left.firstAt,right.firstAt),
    qty:Math.max(left.qty,right.qty),
    household:left.at>=right.at?left.household:right.household
  },left.amount||right.amount),(Number(right.tripAt)||0)>(Number(left.tripAt)||0)?right:left);
}
function mergeSharedRows(rows){
  const local=sharedSnapshot();
  let changed=false;
  rows.forEach(row=>{
    const id=row.type+'|'+row.key+'|'+row.event.id;
    const existing=local.get(id);
    const preferred=existing?preferredSharedEvent(row.type,existing.event,row.event):row.event;
    if(existing&&JSON.stringify(preferred)===JSON.stringify(existing.event))return;
    const items=state[row.type][row.key]||[];
    const index=items.findIndex(item=>item.id===row.event.id);
    if(index>=0)items[index]=preferred;else items.push(preferred);
    state[row.type][row.key]=items;
    local.set(id,{type:row.type,key:row.key,event:preferred});
    changed=true;
  });
  if(changed){
    prune();rebuild();writeState();scheduleDish();
    document.dispatchEvent(new CustomEvent('courses:purchase-history-changed',{detail:{enabled:isEnabled(),shared:true}}));
  }
}
function sharedDescription(entry){
  return SHARED_PREFIX+JSON.stringify({v:1,type:entry.type,key:entry.key,event:entry.event});
}
function expiredSharedHistory(row){
  if(typeof row?.description!=='string'||!row.description.startsWith(SHARED_PREFIX))return false;
  let payload;
  try{payload=JSON.parse(row.description.slice(SHARED_PREFIX.length))}catch(_){return false}
  return payload?.v===1&&SHARED_TYPES.includes(payload.type)&&META.has(payload.key)
    &&Number.isFinite(Number(payload.event?.at))
    &&Number(payload.event.at)<Date.now()-HISTORY_DAYS*DAY
    &&Boolean(row.uid||row.summary);
}
async function getSharedHistory(){
  const result=await sharedClient().request({type:'todo/item/list',entity_id:SHARED_ENTITY});
  if(!Array.isArray(result?.items))throw new Error('Historique Home Assistant illisible');
  for(const row of result.items){
    if(!sharedConnected())return [];
    if(expiredSharedHistory(row)){
      await sharedClient().callService('todo','remove_item',{
        entity_id:SHARED_ENTITY,item:row.uid||row.summary
      });
    }
  }
  return result.items.map(decodeSharedHistory).filter(Boolean);
}
async function performSharedSync(){
  if(!sharedConnected())return;
  const remote=await getSharedHistory();
  if(!sharedConnected())return;
  mergeSharedRows(remote);
  const entries=sharedSnapshot();
  const known=new Map(remote.map(row=>[row.type+'|'+row.key+'|'+row.event.id,row]));
  for(const [id,entry] of entries){
    if(!sharedConnected())return;
    const previous=known.get(id);
    if(!previous){
      await sharedClient().callService('todo','add_item',{
        entity_id:SHARED_ENTITY,item:'Historique : '+entry.event.id,description:sharedDescription(entry)
      });
    }else{
      const preferred=preferredSharedEvent(entry.type,entry.event,previous.event);
      if(JSON.stringify(preferred)!==JSON.stringify(previous.event)){
        if(!previous.uid&&!previous.summary)throw new Error('Identifiant historique indisponible');
        await sharedClient().callService('todo','update_item',{
          entity_id:SHARED_ENTITY,item:previous.uid||previous.summary,description:sharedDescription({...entry,event:preferred})
        });
      }
    }
  }
  // Les notifications WebSocket relancent une fusion, sans polling.
}
function requestSharedSync(){
  sharedDirty=true;
  if(!sharedReady||!sharedConnected()||sharedSyncing)return sharedSyncing;
  const job=(async()=>{
    while(sharedDirty&&sharedConnected()){
      sharedDirty=false;
      await performSharedSync();
    }
  })();
  sharedSyncing=job;
  job.catch(error=>console.warn('courses-app: historique Home Assistant',error)).finally(()=>{
    if(sharedSyncing===job)sharedSyncing=null;
  });
  return job;
}
async function connectShared({newConnection=false}={}){
  if(!sharedConnected())return false;
  if(newConnection){sharedReady=false;sharedSubscribed=false}
  if(sharedConnecting)return sharedConnecting;
  const job=(async()=>{
    if(!sharedSubscribed){
      const states=await sharedClient().getStates();
      if(!sharedConnected())return false;
      if(!states.some(row=>row.entity_id===SHARED_ENTITY&&row.state!=='unavailable'))return false;
      await sharedClient().subscribeMissingTodo(SHARED_ENTITY,()=>{
        if(sharedConnected())void requestSharedSync()?.catch(()=>{});
      });
      sharedSubscribed=true;
    }
    sharedReady=true;
    await requestSharedSync();
    return true;
  })();
  sharedConnecting=job;
  try{return await job}
  catch(error){console.warn('courses-app: connexion historique Home Assistant',error);return false}
  finally{if(sharedConnecting===job)sharedConnecting=null}
}

// Historique des courses (Catalogue, bouton ticket) : les achats du journal partagé, regroupés par passage.
// Une course = au moins deux produits cochés, chacun à moins de TRIP_GAP du précédent.
// Un achat fusionné (`trip`) rejoint la course qui commence à `trip` ; si elle n'existe plus, il reprend sa place.
function purchaseTrips(now=Date.now()){
  const natural=[];let merged=[];
  Object.entries(state.purchases).forEach(([key,rows])=>{
    const meta=META.get(key);if(!meta||!Array.isArray(rows))return;
    rows.forEach(event=>{
      const at=Number(event?.at);if(!Number.isFinite(at)||at<=0)return;
      const trip=Number(event.trip)>0?Number(event.trip):0;
      (trip?merged:natural).push({at,meta,key,id:event.id,trip,qty:Math.max(1,Number(event.qty)||1),amount:cleanAmount(event.amount)});
    });
  });
  let groups=[];
  for(;;){
    natural.sort((a,b)=>a.at-b.at);
    groups=[];
    natural.forEach(event=>{
      const last=groups.at(-1);
      if(last&&event.at-last.at<=TRIP_GAP){last.at=event.at;last.events.push(event)}
      else groups.push({firstAt:event.at,at:event.at,events:[event]});
    });
    const keys=new Set(groups.map(group=>group.firstAt));
    const orphans=merged.filter(event=>!keys.has(event.trip));
    if(!orphans.length)break;
    natural.push(...orphans);merged=merged.filter(event=>keys.has(event.trip));
  }
  const byKey=new Map(groups.map(group=>[group.firstAt,group]));
  merged.forEach(event=>byKey.get(event.trip).events.push(event));
  return groups.map(group=>{
    const items=new Map();
    group.events.forEach(event=>{
      const item=items.get(event.meta.name)||{name:event.meta.name,sub:event.meta.sub,qty:0,amounts:[],at:event.at};
      item.qty+=event.qty;if(event.amount)item.amounts.push(event.amount);
      items.set(event.meta.name,item);
    });
    const list=[...items.values()].map(item=>({name:item.name,sub:item.sub,qty:item.qty,amount:item.amounts.join(' + '),at:item.at}));
    const lastAt=Math.max(...group.events.map(event=>event.at));
    return {key:group.firstAt,firstAt:group.firstAt,lastAt,live:now-group.at<=TRIP_GAP&&group.at<=now+DAY,items:list,refs:group.events.map(event=>({key:event.key,id:event.id}))};
  }).filter(trip=>trip.items.length>=TRIP_MIN_PRODUCTS).reverse();
}
// Fusion par glisser-déposer : les achats de la course glissée rejoignent la course cible, qui garde sa date.
// Une course en cours n'est ni glissée ni cible (ses prochains produits s'y ajoutent encore).
function mergePurchaseTrips(fromKey,toKey,now=Date.now()){
  if(!isEnabled()||!fromKey||fromKey===toKey)return null;
  const trips=purchaseTrips(now),from=trips.find(trip=>trip.key===fromKey),to=trips.find(trip=>trip.key===toKey);
  if(!from||!to||from.live||to.live)return null;
  const changes=[];
  from.refs.forEach(ref=>{
    const event=(state.purchases[ref.key]||[]).find(row=>row.id===ref.id);if(!event)return;
    changes.push({key:ref.key,id:ref.id,trip:Number(event.trip)>0?Number(event.trip):0});
    event.trip=toKey;event.tripAt=now;
  });
  if(!changes.length)return null;
  persist();
  const after=purchaseTrips(now).find(trip=>trip.key===toKey);
  return {from:fromKey,to:toKey,changes,added:Math.max(0,(after?.items.length||0)-to.items.length)};
}
// « Annuler » : chaque achat retrouve sa course d'avant, avec une date de choix plus récente pour la synchronisation.
function undoMergePurchaseTrips(merge,now=Date.now()){
  if(!merge?.changes?.length)return false;
  let changed=false;
  merge.changes.forEach(change=>{
    const event=(state.purchases[change.key]||[]).find(row=>row.id===change.id);if(!event)return;
    event.trip=change.trip;event.tripAt=Math.max(now,(Number(event.tripAt)||0)+1);changed=true;
  });
  if(changed)persist();
  return changed;
}
const TRIP_DAYS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const TRIP_MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
// Icône de l'Historique (bouton du Catalogue et en-tête de la fenêtre) : un sac de courses et une horloge.
const TRIP_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.6 20.6H7.6a2 2 0 0 1-2-1.8L4.8 10.6a1 1 0 0 1 1-1.1h12.4a1 1 0 0 1 1 1.1l-.15 1.4"/><path d="M8.8 9.5V7.6a3.2 3.2 0 0 1 6.4 0v1.9"/><circle cx="17.2" cy="17.2" r="4"/><path d="M17.2 15.5v1.7l1.2.8"/></svg>';
const tripEsc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const tripImage=name=>'./www/Items/'+window.COURSES_TEXT.slug(name)+'.webp';
// Icônes de l'Historique chargées d'avance (barre d'ouverture, puis à chaque historique complété) :
// le Service Worker les garde, la première ouverture de l'Historique les affiche avec le texte.
// Chaque visuel n'est demandé qu'une fois par lancement ; les courses récentes passent en premier.
const tripIconsWarmed=new Map();
function warmTripIcons(){
  if(!isEnabled())return Promise.resolve();
  const pending=[];
  purchaseTrips().forEach(trip=>trip.items.forEach(item=>{
    const src=tripImage(item.name);
    if(tripIconsWarmed.has(src))return;
    const image=new Image();
    image.decoding='async';image.src=src;
    const ready=(typeof image.decode==='function'?image.decode():Promise.resolve()).catch(()=>{});
    tripIconsWarmed.set(src,ready);pending.push(ready);
  }));
  return Promise.all(pending).then(()=>{});
}
function tripDay(at){const date=new Date(at);return TRIP_DAYS[date.getDay()]+' '+(date.getDate()===1?'1er':date.getDate())+' '+TRIP_MONTHS[date.getMonth()]}
function tripTime(at){const date=new Date(at);return date.getHours()+' h '+String(date.getMinutes()).padStart(2,'0')}
function tripSection(trip,now){
  if(trip.live)return 'Aujourd’hui';
  const today=new Date(now);today.setHours(0,0,0,0);
  if(trip.firstAt>=today.getTime()-6*DAY)return 'Cette semaine';
  const date=new Date(trip.firstAt),month=TRIP_MONTHS[date.getMonth()];
  return month[0].toUpperCase()+month.slice(1)+(date.getFullYear()!==today.getFullYear()?' '+date.getFullYear():'');
}
let tripsDialog=null,tripsBody=null,tripsBack=null,tripsTitle=null,tripsIntro=null,tripsList=[],tripsOpenIndex=-1,tripsFrame=0;
// Glisser-déposer (appui long) et bandeau « Annuler » de la fusion.
const TRIP_HOLD=420,TRIP_SLOP=8,TRIP_UNDO=5000;
let tripsDrag=null,tripsDeferred=false,tripsNoClickUntil=0,tripsUndo=null,tripsUndoTimer=0,tripsUndoEl=null;
function tripsStyles(){
  if(document.getElementById('courses-purchase-trips-style'))return;
  const style=document.createElement('style');style.id='courses-purchase-trips-style';
  style.textContent=`
    .purchase-trips-dialog{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
    .catalog-view .page-header-actions .purchase-trips-button svg{width:30px!important;height:30px!important}
    .purchase-trips-dialog:focus{outline:none}
    .catalog-view .purchase-trips-button svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .purchase-trips-dialog .purchase-trips-icon svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .purchase-trips-dialog[data-step="detail"] h3{display:flex!important;align-items:center;justify-content:center;min-height:44px!important;margin-bottom:18px!important;padding:0 58px!important}
    .purchase-trips-dialog[data-step="detail"] .settings-sheet-title{text-align:center;width:100%}
    .purchase-trips-dialog[data-step="detail"] .dialog-intro{padding-left:0!important;text-align:center;margin-top:8px!important}
    .purchase-trips-section{margin:18px 2px 8px;color:#9a8656;font-size:var(--fs-label);font-weight:700;letter-spacing:1.4px;text-transform:uppercase}
    .purchase-trip{position:relative;display:flex;align-items:center;gap:10px;width:100%;margin:0 0 9px;padding:14px 12px;border:1px solid rgba(20,45,31,.07);border-radius:20px;background:rgba(255,255,255,.78);box-shadow:0 6px 18px rgba(43,61,50,.06);color:inherit;text-align:left}
    .purchase-trip:active{transform:scale(.985)}
    .purchase-trip.is-live{background:linear-gradient(135deg,rgba(234,244,236,.95),rgba(255,255,255,.9));border-color:rgba(47,122,77,.28)}
    .purchase-trip-thumbs{display:flex;flex:0 0 auto;width:102px}
    .purchase-trip-thumbs>span{width:36px;height:36px;margin-left:-3px;display:grid;place-items:center;overflow:hidden;border:2px solid #fff;border-radius:50%;background:#fbfaf6;box-shadow:0 2px 6px rgba(43,61,50,.12);color:#3d5a47;font-size:var(--fs-label);font-weight:700}
    .purchase-trip-thumbs>span:first-child{margin-left:0}
    .purchase-trip-thumbs img{width:28px;height:28px;object-fit:contain}
    .purchase-trip-item-image img{width:30px;height:30px;object-fit:contain}
    .purchase-trip-copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
    .purchase-trip>.purchase-trip-copy{align-items:center;text-align:center}
    .purchase-trip>.purchase-trip-copy strong{max-width:100%}
    .purchase-trip-copy strong{overflow:hidden;color:#1d3a2a;font-size:16px;font-weight:600;white-space:nowrap;text-overflow:ellipsis}
    .purchase-trip-copy small{color:var(--sheet-muted);font-size:var(--fs-note)}
    .purchase-trip-live{display:inline-flex;align-items:center;gap:6px;color:#2f7a4d;font-size:var(--fs-label);font-weight:700;letter-spacing:.6px;text-transform:uppercase}
    .purchase-trip-live i{width:7px;height:7px;border-radius:50%;background:#2f7a4d;animation:purchaseTripBlink 1.3s ease-in-out infinite}
    @keyframes purchaseTripBlink{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(47,122,77,.45)}50%{opacity:.35;box-shadow:0 0 0 6px rgba(47,122,77,0)}}
    @media (prefers-reduced-motion:reduce){.purchase-trip-live i{animation:none}}
    .purchase-trip-chevron{flex:0 0 auto;width:16px;height:16px;color:#a3aaa5;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
    .purchase-trips-summary{display:flex;gap:8px;margin:4px 0}
    .purchase-trips-summary>div{flex:1;padding:10px 12px;border:1px solid rgba(20,45,31,.07);border-radius:16px;background:rgba(255,255,255,.75)}
    .purchase-trips-summary b{display:block;color:#1d3a2a;font-size:20px}
    .purchase-trips-summary small{color:var(--sheet-muted);font-size:var(--fs-note)}
    .purchase-trip-item{display:flex;align-items:center;gap:12px;padding:9px 4px;border-bottom:1px solid rgba(20,45,31,.07)}
    .purchase-trip-item:last-child{border-bottom:0}
    .purchase-trip-item-image{flex:0 0 auto;width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:#fbfaf6}
    .purchase-trip-item-image img{width:36px;height:36px}
    .purchase-trip-qty{flex:0 0 auto;padding:4px 10px;border-radius:12px;background:#eef2ec;color:#2b4a37;font-size:var(--fs-text);font-weight:700;white-space:nowrap}
    .purchase-trip-time{flex:0 0 auto;min-width:44px;color:#8c948f;font-size:var(--fs-note);text-align:right}
    .purchase-trips-empty{margin:26px 4px;color:var(--sheet-muted);font-size:var(--fs-text);text-align:center}
    .purchase-trips-note{margin:14px 2px 0;color:var(--sheet-muted);font-size:var(--fs-note);text-align:center}
    .purchase-trips-body{position:relative}
    /* Transition douce (v1030, comme le Planning) : la course se soulève progressivement, la cible
       s'éclaire en fondu, puis la course se pose exactement sur elle et s'y fond. Aucun rebond. */
    .purchase-trip.is-drag-source{opacity:.35;transition:opacity .2s ease}
    .purchase-trip-drag{position:absolute;z-index:3;margin:0;pointer-events:none;box-shadow:0 0 0 rgba(43,61,50,0);will-change:transform;scale:1;transition:scale .22s cubic-bezier(.25,.1,.25,1),box-shadow .22s ease,opacity .3s ease}
    .purchase-trip-drag{background:#fcfbf8}
    .purchase-trip-drag.is-lifted{scale:1.02;box-shadow:0 14px 30px rgba(43,61,50,.18)}
    .purchase-trip-drag.is-returning{transition:transform .2s cubic-bezier(.25,.1,.25,1),scale .22s ease,box-shadow .22s ease}
    .purchase-trip-drag.is-snapped{scale:1;box-shadow:none;transition:transform .26s cubic-bezier(.25,.1,.25,1),scale .26s cubic-bezier(.25,.1,.25,1),box-shadow .26s ease}
    .purchase-trip-drag.is-landing{scale:1;box-shadow:none;opacity:0;transition:transform .34s cubic-bezier(.25,.1,.25,1),scale .34s ease,box-shadow .34s ease,opacity .3s ease .08s}
    .purchase-trip::before{content:'Lâcher pour fusionner';position:absolute;z-index:5;top:-10px;left:50%;transform:translate(-50%,3px);padding:2px 10px;border-radius:10px;background:#dcebdf;color:#2f7a4d;font-size:var(--fs-label);font-weight:700;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
    .purchase-trip.is-merge-target{border-color:#2f7a4d}
    .purchase-trip.is-merge-target::before{opacity:1;transform:translate(-50%,0)}
    .purchase-trip.is-live::before,.purchase-trip-drag::before{display:none}
    .purchase-trip::after{content:'';position:absolute;inset:-1px;z-index:4;border:2.5px solid #2f7a4d;border-radius:20px;pointer-events:none;opacity:0;transition:opacity .2s ease}
    .purchase-trip.is-merge-target::after{opacity:1}
    .purchase-trip.is-merged{animation:purchaseTripMerged .6s ease both}
    .purchase-trip-merged{position:absolute;top:-9px;right:34px;padding:2px 9px;border-radius:10px;background:#e3efe5;color:#2f7a4d;font-size:var(--fs-label);font-weight:700;white-space:nowrap;animation:purchaseTripBadge .3s ease both}
    .purchase-trip-spark{position:absolute;width:5px;height:5px;border-radius:50%;background:#e2b54a;pointer-events:none;opacity:0;animation:purchaseTripSpark .7s ease-out both}
    @keyframes purchaseTripMerged{0%{background-color:rgba(234,244,236,.95)}100%{background-color:rgba(255,255,255,.78)}}
    @keyframes purchaseTripBadge{0%{opacity:0;transform:translateY(3px)}100%{opacity:1;transform:none}}
    @keyframes purchaseTripSpark{0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
    @media (prefers-reduced-motion:reduce){.purchase-trip.is-merged,.purchase-trip-merged{animation:none}.purchase-trip-spark{display:none}.purchase-trip-drag,.purchase-trip-drag.is-snapped,.purchase-trip-drag.is-landing{transition:none}}
    .purchase-trips-dialog.has-undo .purchase-trips-body{min-height:calc(100% - 128px)}
    .purchase-trips-undo{position:sticky;bottom:max(12px,env(safe-area-inset-bottom));z-index:4;display:flex;justify-content:center;padding-top:14px;pointer-events:none}
    .purchase-trips-undo[hidden]{display:none}
    /* Même aspect que le message de confirmation de l'app (#toast, css/styles.css) : pastille de verre, texte sombre. */
    .purchase-trips-undo-pill{display:flex;align-items:center;gap:6px;padding:2px 4px 2px 14px;border:1px solid rgba(255,255,255,.7);border-radius:999px;background:rgba(255,255,255,.34);-webkit-backdrop-filter:blur(28px) saturate(190%);backdrop-filter:blur(28px) saturate(190%);box-shadow:0 10px 30px rgba(20,40,28,.14),inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(255,255,255,.25);color:#12261a;font-size:12px;font-weight:600;pointer-events:auto;opacity:0;transform:translateY(8px);transition:opacity .18s,transform .18s}
    .purchase-trips-undo-pill,.purchase-trips-undo-pill :is(span,button){font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display",Roboto,Arial,sans-serif}
    .purchase-trips-undo.is-visible .purchase-trips-undo-pill{opacity:1;transform:none}
    .purchase-trips-undo-pill button{min-height:32px;padding:0 10px;border:0;background:none;color:#2f7a4d;font-size:12px;font-weight:700}`;
  document.head.appendChild(style);
}
// Vignettes de la liste décodées tout de suite : la copie soulevée à l'appui long s'affiche sans clignoter.
function tripThumbs(trip){
  const shown=trip.items.slice(0,2).map(item=>'<span><img src="'+tripEsc(tripImage(item.name))+'" alt="" decoding="sync"></span>').join('');
  const rest=trip.items.length-2;
  return '<span class="purchase-trip-thumbs" aria-hidden="true">'+shown+(rest>0?'<span>+'+rest+'</span>':'')+'</span>';
}
// Les vignettes déjà affichées sont réutilisées : un nouveau rendu (fusion, Annuler, synchro) ne les fait pas clignoter.
function setTripsBody(html){
  const kept=new Map();
  tripsBody.querySelectorAll('img').forEach(img=>{const src=img.getAttribute('src'),list=kept.get(src)||[];list.push(img);kept.set(src,list)});
  tripsBody.innerHTML=html;
  tripsBody.querySelectorAll('img').forEach(img=>{const old=kept.get(img.getAttribute('src'))?.shift();if(old)img.replaceWith(old)});
}
function renderTripsList(){
  const now=Date.now();
  tripsList=purchaseTrips(now);tripsOpenIndex=-1;
  tripsDialog.dataset.step='list';
  tripsDialog.querySelector('h3').classList.remove('has-back');tripsBack.hidden=true;
  tripsTitle.textContent='Historique';
  tripsIntro.textContent='Vos courses validées, regroupées par passage.';tripsIntro.hidden=false;
  if(!tripsList.length){
    tripsBody.innerHTML='<p class="purchase-trips-empty">'+(isEnabled()?'Aucune course pour l’instant.':'L’historique des achats est désactivé dans Réglages.')+'</p>';
    return;
  }
  let section='',html='';
  tripsList.forEach((trip,index)=>{
    const next=tripSection(trip,now);
    if(next!==section){section=next;html+='<h4 class="purchase-trips-section">'+tripEsc(section)+'</h4>'}
    html+='<button type="button" class="purchase-trip'+(trip.live?' is-live':'')+'" data-trip="'+index+'" data-trip-key="'+trip.key+'">'+tripThumbs(trip)+
      '<span class="purchase-trip-copy">'+(trip.live?'<span class="purchase-trip-live"><i aria-hidden="true"></i>En cours</span><strong>Course en cours</strong><small>depuis '+tripEsc(tripTime(trip.firstAt))+'</small>':'<strong>'+tripEsc(tripDay(trip.firstAt))+'</strong>')+'</span>'+
      '<svg class="purchase-trip-chevron" aria-hidden="true"><use href="#i-chevron"></use></svg></button>';
  });
  html+='<p class="purchase-trips-note">Une course regroupe les produits cochés à moins de 2 h d’intervalle.</p>';
  setTripsBody(html);
}
function renderTripDetail(index){
  const trip=tripsList[index];if(!trip){renderTripsList();return}
  hideTripsUndo();
  tripsOpenIndex=index;
  tripsDialog.dataset.step='detail';
  tripsDialog.querySelector('h3').classList.add('has-back');tripsBack.hidden=false;
  tripsTitle.textContent=trip.live?'Course en cours':tripDay(trip.firstAt);
  if(trip.live){tripsIntro.innerHTML='<span class="purchase-trip-live"><i aria-hidden="true"></i>En cours</span> · depuis '+tripEsc(tripTime(trip.firstAt));tripsIntro.hidden=false}
  else{tripsIntro.textContent='';tripsIntro.hidden=true}
  const aisles=new Set(trip.items.map(item=>item.sub)).size;
  tripsBody.innerHTML='<div class="purchase-trips-summary"><div><b>'+trip.items.length+'</b><small>produits</small></div><div><b>'+aisles+'</b><small>rayon'+(aisles>1?'s':'')+'</small></div></div>'+
    '<h4 class="purchase-trips-section">Produits</h4>'+
    trip.items.map(item=>'<div class="purchase-trip-item"><span class="purchase-trip-item-image" aria-hidden="true"><img src="'+tripEsc(tripImage(item.name))+'" alt="" loading="lazy" decoding="async"></span>'+
      '<span class="purchase-trip-copy"><strong>'+tripEsc(item.name)+'</strong><small>'+tripEsc(item.sub)+'</small></span>'+
      '<span class="purchase-trip-qty">'+tripEsc(item.amount||'×'+item.qty)+'</span>'+(trip.live?'<span class="purchase-trip-time">'+tripEsc(tripTime(item.at))+'</span>':'')+'</div>').join('');
  tripsDialog.scrollTop=0;
}
function renderTrips(){
  if(!tripsDialog?.open)return;
  if(tripsDrag){tripsDeferred=true;return}
  if(tripsOpenIndex>=0){
    const current=tripsList[tripsOpenIndex];
    tripsList=purchaseTrips();
    const index=current?tripsList.findIndex(trip=>trip.key===current.key):-1;
    if(index>=0){renderTripDetail(index);return}
  }
  renderTripsList();
}
function scheduleTripsRender(){
  if(tripsFrame||!tripsDialog?.open)return;
  tripsFrame=requestAnimationFrame(()=>{tripsFrame=0;renderTrips()});
}
// Appui long sur une course passée : elle se soulève, reste droite et suit le doigt ;
// lâchée sur une autre course passée, les deux fusionnent.
function tripPress(event){
  if(tripsDrag||event.button>0||event.isPrimary===false||tripsDialog.dataset.step!=='list')return;
  const card=event.target.closest?.('.purchase-trip[data-trip-key]');
  if(!card||card.classList.contains('is-live')||!tripsBody.contains(card))return;
  tripsDrag={card,pointerId:event.pointerId,touch:event.pointerType==='touch',startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,active:false,target:null,frame:0};
  tripsDrag.timer=setTimeout(startTripDrag,TRIP_HOLD);
}
function startTripDrag(){
  const drag=tripsDrag;if(!drag||drag.active)return;
  drag.timer=0;
  if(!tripsDialog.open||!tripsBody.contains(drag.card)){tripsDrag=null;return}
  hideTripsUndo();
  const bodyRect=tripsBody.getBoundingClientRect(),rect=drag.card.getBoundingClientRect();
  const ghost=drag.card.cloneNode(true);
  ghost.classList.add('purchase-trip-drag');ghost.removeAttribute('data-trip');ghost.removeAttribute('data-trip-key');
  ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
  ghost.style.top=(rect.top-bodyRect.top)+'px';ghost.style.left=(rect.left-bodyRect.left)+'px';ghost.style.width=rect.width+'px';
  tripsBody.appendChild(ghost);
  drag.card.classList.add('is-drag-source');
  Object.assign(drag,{active:true,ghost,scroll:tripsDialog.scrollTop,maxScroll:Math.max(0,tripsDialog.scrollHeight-tripsDialog.clientHeight)});
  try{drag.card.setPointerCapture?.(drag.pointerId)}catch(_){}
  window.CoursesHaptics?.vibrate(10);
  requestAnimationFrame(()=>{if(tripsDrag===drag)ghost.classList.add('is-lifted')});
  moveTripDrag();
  drag.frame=requestAnimationFrame(autoScrollTrips);
}
function moveTripDrag(){
  const drag=tripsDrag;if(!drag?.active)return;
  const under=document.elementFromPoint(drag.x,drag.y)?.closest?.('.purchase-trip[data-trip-key]');
  const target=under&&under!==drag.card&&!under.classList.contains('is-live')&&tripsBody.contains(under)?under:null;
  if(target!==drag.target){
    drag.target?.classList.remove('is-merge-target');target?.classList.add('is-merge-target');
    drag.target=target;
    if(target)window.CoursesHaptics?.vibrate(6);
  }
  // Au-dessus d'une course, la course glissée se pose exactement sur elle (même taille) : le contour vert
  // l'entoure sans qu'elle dépasse. Ailleurs, elle suit le doigt, légèrement soulevée.
  if(target){
    const from=drag.card.getBoundingClientRect(),to=target.getBoundingClientRect();
    drag.ghost.classList.add('is-snapped');drag.ghost.classList.remove('is-lifted');
    drag.ghost.style.transform='translate3d('+(to.left-from.left)+'px,'+(to.top-from.top)+'px,0)';
  }else{
    const dx=drag.x-drag.startX,dy=drag.y-drag.startY+tripsDialog.scrollTop-drag.scroll;
    if(drag.ghost.classList.contains('is-snapped')){
      // En quittant une course, la copie rejoint le doigt en douceur au lieu de sauter.
      drag.ghost.classList.remove('is-snapped');drag.ghost.classList.add('is-lifted','is-returning');
      clearTimeout(drag.returnTimer);drag.returnTimer=setTimeout(()=>drag.ghost.classList.remove('is-returning'),200);
    }
    drag.ghost.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
  }
}
// Près du haut ou du bas de la fenêtre, la liste défile pour atteindre une course éloignée.
function autoScrollTrips(){
  const drag=tripsDrag;if(!drag?.active)return;
  const rect=tripsDialog.getBoundingClientRect(),edge=64;
  const speed=drag.y<rect.top+edge?-Math.ceil((rect.top+edge-drag.y)/6):drag.y>rect.bottom-edge?Math.ceil((drag.y-rect.bottom+edge)/6):0;
  if(speed){
    const before=tripsDialog.scrollTop;
    tripsDialog.scrollTop=Math.max(0,Math.min(drag.maxScroll,before+speed));
    if(tripsDialog.scrollTop!==before)moveTripDrag();
  }
  drag.frame=requestAnimationFrame(autoScrollTrips);
}
function tripPointerMove(event){
  const drag=tripsDrag;if(!drag||event.pointerId!==drag.pointerId||drag.active&&drag.touch)return;
  drag.x=event.clientX;drag.y=event.clientY;
  if(!drag.active){if(Math.hypot(drag.x-drag.startX,drag.y-drag.startY)>TRIP_SLOP)endTripDrag();return}
  event.preventDefault();moveTripDrag();
}
function tripPointerEnd(event){
  const drag=tripsDrag;if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.active){endTripDrag();return}
  // Au doigt, la fin vient de touchend : iOS peut envoyer pointercancel en bas d'une liste qui défile.
  if(drag.touch)return;
  finishTripDrag(event.type==='pointerup');
}
function tripTouchMove(event){
  const drag=tripsDrag;if(!drag?.active)return;
  if(event.cancelable)event.preventDefault();
  const touch=drag.touch&&event.touches[0];if(!touch)return;
  drag.x=touch.clientX;drag.y=touch.clientY;moveTripDrag();
}
function tripTouchEnd(event){
  const drag=tripsDrag;if(!drag?.active||!drag.touch||event.touches.length)return;
  finishTripDrag(event.type==='touchend');
}
function finishTripDrag(drop){
  const drag=tripsDrag;if(!drag)return;
  const target=drop?drag.target:null;
  const fromKey=Number(drag.card.dataset.tripKey),toKey=Number(target?.dataset.tripKey);
  // Lâchée sur une course : la copie reste posée sur elle et s'y fond après la fusion (dropTrip).
  const ghost=target?drag.ghost:null;
  if(ghost)drag.ghost=null;
  endTripDrag();
  tripsNoClickUntil=Date.now()+400;
  if(target)dropTrip(fromKey,toKey,ghost);
}
// Positions des courses avant un nouveau rendu : les autres courses glissent ensuite vers leur nouvelle place.
function tripPositions(){
  const map=new Map();
  tripsBody.querySelectorAll('.purchase-trip[data-trip-key],.purchase-trips-section,.purchase-trips-note').forEach((el,index)=>{
    map.set(el.dataset.tripKey||el.className+index+el.textContent,el.getBoundingClientRect().top);
  });
  return map;
}
function slideTrips(before){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  tripsBody.querySelectorAll('.purchase-trip[data-trip-key],.purchase-trips-section,.purchase-trips-note').forEach((el,index)=>{
    const top=before.get(el.dataset.tripKey||el.className+index+el.textContent);
    if(top===undefined)return;
    const delta=top-el.getBoundingClientRect().top;if(Math.abs(delta)<1)return;
    el.animate([{transform:'translateY('+delta+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.78,.18,1)'});
  });
}
function endTripDrag(){
  const drag=tripsDrag;tripsDrag=null;if(!drag)return;
  if(drag.timer)clearTimeout(drag.timer);
  if(drag.frame)cancelAnimationFrame(drag.frame);
  drag.ghost?.remove();drag.card.classList.remove('is-drag-source');drag.target?.classList.remove('is-merge-target');
  if(tripsDeferred){tripsDeferred=false;scheduleTripsRender()}
}
// Étincelles autour de toute la date (titre de la course), réparties sur une ellipse qui l'entoure.
function tripSparkles(card){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const title=card.querySelector('.purchase-trip-copy strong');if(!title)return;
  const box=card.getBoundingClientRect(),text=title.getBoundingClientRect();
  const cx=text.left+text.width/2-box.left,cy=text.top+text.height/2-box.top,rx=text.width/2+12,ry=text.height/2+10;
  const count=14;
  for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2,x=Math.cos(angle)*rx,y=Math.sin(angle)*ry,spark=document.createElement('i');
    spark.className='purchase-trip-spark';spark.setAttribute('aria-hidden','true');
    // Départ à mi-chemin du bord de l'ellipse, arrivée sur le bord : l'éclat s'ouvre autour du texte.
    spark.style.cssText='left:'+Math.round(cx+x*.6-2.5)+'px;top:'+Math.round(cy+y*.6-2.5)+'px;--dx:'+Math.round(x*.4)+'px;--dy:'+Math.round(y*.4)+'px;animation-delay:'+(i%3)*40+'ms';
    card.appendChild(spark);
  }
}
function dropTrip(fromKey,toKey,ghost=null){
  const before=tripPositions(),scroll=tripsDialog.scrollTop,from=ghost?.getBoundingClientRect();
  const merge=mergePurchaseTrips(fromKey,toKey);
  renderTripsList();
  tripsDialog.scrollTop=scroll;
  const card=merge?tripsBody.querySelector('.purchase-trip[data-trip-key="'+toKey+'"]'):null;
  slideTrips(before);
  if(ghost){
    // La copie glisse jusqu'à la place finale de la course fusionnée, puis s'efface : la course reste seule.
    tripsBody.appendChild(ghost);
    const to=card?.getBoundingClientRect();
    const current=/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(ghost.style.transform)||[0,0,0];
    const dx=Number(current[1])+(to?to.left-from.left:0),dy=Number(current[2])+(to?to.top-from.top:0);
    ghost.getBoundingClientRect();
    ghost.classList.remove('is-snapped','is-lifted');ghost.classList.add('is-landing');
    ghost.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
    setTimeout(()=>ghost.remove(),400);
  }
  if(!merge)return;
  if(card){
    card.classList.add('is-merged');
    if(merge.added>0){
      const badge=document.createElement('span');badge.className='purchase-trip-merged';
      badge.textContent='+'+merge.added+' produit'+(merge.added>1?'s':'');card.appendChild(badge);
    }
    tripSparkles(card);
  }
  window.CoursesHaptics?.play('success');
  showTripsUndo(merge);
}
function showTripsUndo(merge){
  clearTimeout(tripsUndoTimer);
  tripsUndo=merge;tripsUndoEl.hidden=false;tripsDialog.classList.add('has-undo');
  requestAnimationFrame(()=>{if(tripsUndo===merge)tripsUndoEl.classList.add('is-visible')});
  tripsUndoTimer=setTimeout(hideTripsUndo,TRIP_UNDO);
}
function hideTripsUndo(){
  clearTimeout(tripsUndoTimer);tripsUndoTimer=0;tripsUndo=null;
  if(!tripsUndoEl||tripsUndoEl.hidden)return;
  tripsUndoEl.classList.remove('is-visible');
  tripsUndoTimer=setTimeout(()=>{tripsUndoTimer=0;tripsUndoEl.hidden=true;tripsDialog.classList.remove('has-undo')},200);
}
function undoTripMerge(){
  const merge=tripsUndo;hideTripsUndo();
  if(merge&&undoMergePurchaseTrips(merge)){renderTripsList();window.CoursesHaptics?.play('remove')}
}
function openTrips(){
  if(!tripsDialog)return;
  renderTripsList();
  if(!tripsDialog.open)tripsDialog.showModal();
  // showModal place le focus sur la première course (contour bleu) : il revient à la fenêtre elle-même.
  tripsDialog.focus({preventScroll:true});
  tripsDialog.scrollTop=0;
}
function installTrips(){
  // Le bouton se range dans la tuile « ••• » du Catalogue (index.html, ouverte par js/catalog/meal-planning.js).
  const actions=document.getElementById('catalogActions')||document.querySelector('#catalogView .page-header-actions');
  if(!actions||document.getElementById('purchaseTripsButton'))return;
  tripsStyles();
  const button=document.createElement('button');
  button.id='purchaseTripsButton';button.type='button';button.className='icon-btn purchase-trips-button catalog-actions-item catalog-actions-history';
  button.setAttribute('aria-label','Historique des courses');button.innerHTML=TRIP_ICON;
  actions.appendChild(button);
  tripsDialog=document.createElement('dialog');
  tripsDialog.id='purchaseTripsDialog';tripsDialog.className='dialog purchase-trips-dialog settings-sheet';tripsDialog.tabIndex=-1;
  tripsDialog.innerHTML='<h3><button class="settings-sheet-back" type="button" aria-label="Retour à l’historique" hidden><svg aria-hidden="true"><use href="#i-chevron"></use></svg></button><span class="settings-sheet-icon purchase-trips-icon" aria-hidden="true">'+TRIP_ICON+'</span><span class="settings-sheet-title">Historique</span></h3>'+
    '<p class="dialog-intro"></p><div class="purchase-trips-body"></div>'+
    '<div class="purchase-trips-undo" hidden><div class="purchase-trips-undo-pill" role="status"><span>Courses fusionnées</span><button type="button">Annuler</button></div></div>';
  document.body.appendChild(tripsDialog);
  tripsBody=tripsDialog.querySelector('.purchase-trips-body');tripsBack=tripsDialog.querySelector('.settings-sheet-back');
  tripsTitle=tripsDialog.querySelector('.settings-sheet-title');tripsIntro=tripsDialog.querySelector('.dialog-intro');
  tripsUndoEl=tripsDialog.querySelector('.purchase-trips-undo');
  tripsUndoEl.querySelector('button').addEventListener('click',undoTripMerge);
  tripsDialog.addEventListener('pointerdown',tripPress);
  tripsDialog.addEventListener('pointermove',tripPointerMove);
  tripsDialog.addEventListener('pointerup',tripPointerEnd);
  tripsDialog.addEventListener('pointercancel',tripPointerEnd);
  // Pendant le glissement, le doigt déplace la course au lieu de faire défiler la fenêtre.
  tripsDialog.addEventListener('touchmove',tripTouchMove,{passive:false});
  tripsDialog.addEventListener('touchend',tripTouchEnd);
  tripsDialog.addEventListener('touchcancel',tripTouchEnd);
  tripsDialog.addEventListener('contextmenu',event=>{if(event.target.closest?.('.purchase-trip'))event.preventDefault()});
  tripsDialog.addEventListener('close',()=>{endTripDrag();hideTripsUndo()});
  button.addEventListener('click',openTrips);
  tripsBack.addEventListener('click',renderTripsList);
  tripsDialog.addEventListener('click',event=>{
    if(Date.now()<tripsNoClickUntil)return;
    if(event.target===tripsDialog){tripsDialog.close();return}
    const row=event.target.closest?.('[data-trip]');
    if(row)renderTripDetail(Number(row.dataset.trip));
  });
  tripsDialog.addEventListener('cancel',event=>{
    if(tripsOpenIndex<0)return;
    event.preventDefault();renderTripsList();
  });
  document.addEventListener('courses:purchase-history-changed',scheduleTripsRender);
  document.addEventListener('courses:purchase-history-changed',()=>{void warmTripIcons()});
}

function init(){
  try{const p=navigator.storage?.persist?.();if(p&&typeof p.catch==='function')p.catch(()=>{})}catch(_){}
  prune();rebuild();writeState();styles();installPreferenceToggle();installTrips();bindHistoryEvents();bindDishEvents();bindHousehold();
  window.COURSES_PURCHASE_INTELLIGENCE=Object.freeze({
    retentionDays:HISTORY_DAYS,
    profileFor:name=>profile(name),
    stockFor:(name,at=Date.now())=>stockEstimate(name,at),
    isRecent:(name,qty=1)=>Boolean(recent(name,Date.now(),qty)),
    explain:(name,qty=1)=>recent(name,Date.now(),qty)||stockEstimate(name)||profile(name),
    summary:(limit=3)=>historySummary(limit),
    trips:(now=Date.now())=>purchaseTrips(now),
    warmTripIcons,
    connectShared,
    isEnabled,setEnabled
  });
  void warmTripIcons();
  if(sharedConnected())void connectShared().catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();