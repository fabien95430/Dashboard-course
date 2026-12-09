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
// Fusions de courses (glisser-déposer dans l'Historique) : type partagé 'merges', liens « course from → course into ».
// Les achats ne sont jamais modifiés ; une fusion annulée garde sa ligne avec off:true.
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
function canonicalMerge(raw){
  if(!raw||typeof raw!=='object')return null;
  const at=Number(raw.at);
  if(!Number.isFinite(at)||at<Date.now()-HISTORY_DAYS*DAY||at>Date.now()+DAY)return null;
  const id=String(raw.id||''),from=String(raw.from||''),into=String(raw.into||'');
  if(![id,from,into].every(value=>/^[a-z0-9-]{3,90}$/i.test(value))||from===into)return null;
  return {id,at,from,into,off:raw.off===true};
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
        merges:Array.isArray(value.merges)?value.merges:[],
        products:{},
        household:0,
        updatedAt:Number(value.updatedAt)||0
      };
    }
  }catch(_){}
  return {version:3,purchases:{},feedback:{},consumptions:{},merges:[],products:{},household:0,updatedAt:0};
}
function prune(){
  const cutoff=Date.now()-HISTORY_DAYS*DAY;
  Object.keys(state.purchases).forEach(key=>{
    const events=(Array.isArray(state.purchases[key])?state.purchases[key]:[])
      .filter(event=>Number(event?.at)>=cutoff)
      .map(event=>{
        const at=Number(event.at);
        const firstAt=Math.min(at,Number(event.firstAt)||at);
        return withAmount({id:String(event.id||sharedEventId('purchases',key,event)),at,firstAt,qty:Math.max(1,Number(event.qty)||1),household:Math.max(1,Math.min(12,Math.round(Number(event.household)||readHousehold())))},event.amount);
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
  state.merges=(Array.isArray(state.merges)?state.merges:[]).map(canonicalMerge).filter(Boolean).sort((a,b)=>a.at-b.at);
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
function record(name,qty=1,at=Date.now(),amount=''){
  if(!isEnabled())return null;
  const meta=META.get(norm(name));if(!meta)return null;
  const key=norm(meta.name),events=Array.isArray(state.purchases[key])?state.purchases[key]:[];
  events.push(withAmount({id:newSharedEventId(),at,firstAt:at,qty:Math.max(1,Number(qty)||1),household:readHousehold()},amount));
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
  record(name,Math.max(1,Number(detail.quantity)||1),Date.now(),detail.amount);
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
    return withAmount({id,at,firstAt,qty:Math.max(1,Math.min(1000,Number(raw.qty)||1)),household},raw.amount);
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
  (state.merges||[]).forEach(raw=>{
    const event=canonicalMerge(raw);
    if(event)map.set('merges||'+event.id,{type:'merges',key:'',event});
  });
  return map;
}
function decodeSharedHistory(row){
  if(row?.status==='completed'||typeof row?.description!=='string'||!row.description.startsWith(SHARED_PREFIX))return null;
  let payload;
  try{payload=JSON.parse(row.description.slice(SHARED_PREFIX.length))}catch(_){return null}
  // Les appareils antérieurs ignorent ces lignes (clé vide hors catalogue) : leurs courses restent séparées.
  if(payload?.v===1&&payload.type==='merges'){
    const merge=canonicalMerge(payload.event);
    return merge?{type:'merges',key:'',event:merge,uid:String(row.uid||''),summary:String(row.summary||'')}:null;
  }
  if(payload?.v!==1||typeof payload.key!=='string'||!META.has(payload.key))return null;
  const event=sharedCanonicalEvent(payload.type,payload.key,payload.event);
  if(!event)return null;
  return {type:payload.type,key:payload.key,event,uid:String(row.uid||''),summary:String(row.summary||'')};
}
function preferredSharedEvent(type,left,right){
  if(type==='merges')return {...left,off:left.off===true||right.off===true};
  if(type!=='purchases')return left;
  return withAmount({
    id:left.id,
    at:Math.max(left.at,right.at),
    firstAt:Math.min(left.firstAt,right.firstAt),
    qty:Math.max(left.qty,right.qty),
    household:left.at>=right.at?left.household:right.household
  },left.amount||right.amount);
}
function mergeSharedRows(rows){
  const local=sharedSnapshot();
  let changed=false;
  rows.forEach(row=>{
    const id=row.type+'|'+row.key+'|'+row.event.id;
    const existing=local.get(id);
    const preferred=existing?preferredSharedEvent(row.type,existing.event,row.event):row.event;
    if(existing&&JSON.stringify(preferred)===JSON.stringify(existing.event))return;
    const items=row.type==='merges'?state.merges:(state[row.type][row.key]||[]);
    const index=items.findIndex(item=>item.id===row.event.id);
    if(index>=0)items[index]=preferred;else items.push(preferred);
    if(row.type!=='merges')state[row.type][row.key]=items;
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
  return payload?.v===1&&(SHARED_TYPES.includes(payload.type)&&META.has(payload.key)||payload.type==='merges')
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
function purchaseTrips(now=Date.now()){
  const events=[];
  Object.entries(state.purchases).forEach(([key,rows])=>{
    const meta=META.get(key);if(!meta||!Array.isArray(rows))return;
    rows.forEach(event=>{const at=Number(event?.at);if(Number.isFinite(at)&&at>0)events.push({id:String(event.id||''),at,meta,qty:Math.max(1,Number(event.qty)||1),amount:cleanAmount(event.amount)})});
  });
  events.sort((a,b)=>a.at-b.at);
  const groups=[];
  events.forEach(event=>{
    const last=groups.at(-1);
    if(last&&event.at-last.at<=TRIP_GAP){last.at=event.at;last.events.push(event)}
    else groups.push({firstAt:event.at,at:event.at,events:[event],anchor:event.id});
  });
  // Fusions (glisser-déposer) : la course « from » rejoint la course « into », qui garde sa date.
  // Chaque côté est retrouvé par l'identifiant d'un de ses achats ; un lien orphelin est ignoré.
  const owner=new Map();
  groups.forEach(group=>group.events.forEach(event=>{if(event.id)owner.set(event.id,group)}));
  (Array.isArray(state.merges)?state.merges:[]).filter(merge=>merge&&merge.off!==true&&merge.from&&merge.into)
    .slice().sort((a,b)=>Number(a.at)-Number(b.at)).forEach(merge=>{
      const from=owner.get(merge.from),into=owner.get(merge.into);
      if(!from||!into||from===into)return;
      from.events.forEach(event=>{into.events.push(event);if(event.id)owner.set(event.id,into)});
      into.at=Math.max(into.at,from.at);from.events=[];
    });
  return groups.filter(group=>group.events.length).map(group=>{
    group.events.sort((a,b)=>a.at-b.at);
    const items=new Map();
    group.events.forEach(event=>{
      const item=items.get(event.meta.name)||{name:event.meta.name,sub:event.meta.sub,qty:0,amounts:[],at:event.at};
      item.qty+=event.qty;if(event.amount)item.amounts.push(event.amount);
      items.set(event.meta.name,item);
    });
    const list=[...items.values()].map(item=>({name:item.name,sub:item.sub,qty:item.qty,amount:item.amounts.join(' + '),at:item.at}));
    return {anchor:group.anchor,firstAt:group.firstAt,lastAt:group.at,live:now-group.at<=TRIP_GAP&&group.at<=now+DAY,items:list};
  }).filter(trip=>trip.items.length>=TRIP_MIN_PRODUCTS).reverse();
}
const TRIP_DAYS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const TRIP_MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const TRIP_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 3.2 7.6 4.4 9.7 3.2 11.8 4.4 13.9 3.2 16 4.4 18.5 3.2V20.8L16.4 19.6 14.3 20.8 12.2 19.6 10.1 20.8 8 19.6 5.5 20.8Z"/><path d="M8.6 8.4h4.2M15 8.4h.6M8.6 11.6h4.2M15 11.6h.6"/><path d="M8.6 15.2h7" stroke-width="2.2"/></svg>';
const tripEsc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const tripImage=name=>'./www/Items/'+window.COURSES_TEXT.slug(name)+'.webp';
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
let tripsToast=null,tripsToastTimer=0,tripsLastMerge=null,tripDrag=null,tripsSuppressClick=false,tripsRenderPending=false;
const TRIP_LONG_PRESS=450,TRIP_MOVE_CANCEL=8,TRIP_TOAST_MS=5000;
function tripsStyles(){
  if(document.getElementById('courses-purchase-trips-style'))return;
  const style=document.createElement('style');style.id='courses-purchase-trips-style';
  style.textContent=`
    .catalog-view .purchase-trips-button svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .purchase-trips-dialog .purchase-trips-icon svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .purchase-trips-dialog[data-step="detail"] h3{display:flex!important;align-items:center;justify-content:center;min-height:44px!important;margin-bottom:18px!important;padding:0 58px!important}
    .purchase-trips-dialog[data-step="detail"] .settings-sheet-title{text-align:center;width:100%}
    .purchase-trips-dialog[data-step="detail"] .dialog-intro{padding-left:0!important;text-align:center;margin-top:8px!important}
    .purchase-trips-section{margin:18px 2px 8px;color:#9a8656;font-size:var(--fs-label);font-weight:700;letter-spacing:1.4px;text-transform:uppercase}
    .purchase-trip{position:relative;display:flex;align-items:center;gap:12px;width:100%;margin:0 0 9px;padding:14px 12px;border:1px solid rgba(20,45,31,.07);border-radius:20px;background:rgba(255,255,255,.78);box-shadow:0 6px 18px rgba(43,61,50,.06);color:inherit;text-align:left;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .15s ease,background .15s ease,box-shadow .15s ease}
    .purchase-trip:focus,.purchase-trip:focus-visible{outline:none}
    .purchase-trip img{-webkit-user-drag:none;pointer-events:none}
    .purchase-trip:active{transform:scale(.985)}
    .purchase-trip.is-drag-source{opacity:.28;border-style:dashed;box-shadow:none;transform:none}
    .purchase-trip.is-drop-target{background:linear-gradient(135deg,rgba(226,241,230,.98),rgba(255,255,255,.95));box-shadow:0 10px 24px rgba(43,61,50,.12);transform:scale(1.03)}
    .purchase-trip.is-drop-target::after{content:'Lâcher pour fusionner';position:absolute;right:46px;top:-11px;padding:3px 10px;border-radius:10px;background:#2f7a4d;color:#fff;font-size:12px;font-weight:600;white-space:nowrap}
    .purchase-trip-ghost{position:absolute;z-index:5;margin:0;opacity:.62;pointer-events:none;background:#fff;box-shadow:0 18px 38px rgba(25,45,32,.24);transform:scale(1.03);transition:none}
    .purchase-trip-ghost.is-dropping{transition:top .26s ease,transform .26s ease,opacity .26s ease;transform:scale(.6);opacity:0}
    .purchase-trip-ghost.is-returning{transition:top .22s ease,transform .22s ease,opacity .22s ease;transform:none;opacity:1}
    .purchase-trips-dialog.is-dragging{overscroll-behavior:none}
    .purchase-trip.is-merged{animation:purchaseTripMerge .6s ease}
    @keyframes purchaseTripMerge{0%,100%{transform:scale(1)}40%{transform:scale(1.06)}}
    .purchase-trip-added{position:absolute;right:44px;top:-11px;padding:2px 8px;border:1px solid rgba(47,122,77,.3);border-radius:9px;background:#fff;color:#2f7a4d;font-size:12px;font-weight:700;white-space:nowrap;animation:purchaseTripAdded 2.4s ease forwards}
    @keyframes purchaseTripAdded{0%{opacity:0;transform:translateY(4px)}12%,75%{opacity:1;transform:translateY(-4px)}100%{opacity:0;transform:translateY(-4px)}}
    .purchase-trip-spark{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#d6b45a;box-shadow:0 0 8px #e8cc7a;pointer-events:none;animation:purchaseTripSpark .9s ease-out forwards}
    @keyframes purchaseTripSpark{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.5)}}
    .purchase-trips-toast-wrap{position:sticky;bottom:12px;z-index:6;display:none;justify-content:center;margin-top:12px;pointer-events:none}
    .purchase-trips-toast-wrap.is-visible{display:flex}
    .purchase-trips-toast{display:flex;align-items:center;gap:12px;padding:9px 10px 9px 18px;border-radius:999px;background:#1f3628;color:#fff;box-shadow:0 10px 24px rgba(0,0,0,.2);font-size:var(--fs-text);pointer-events:auto}
    .purchase-trips-toast button{padding:4px 10px;border:0;border-radius:14px;background:transparent;color:#9fe0b4;font-size:var(--fs-text);font-weight:700}
    @media (prefers-reduced-motion:reduce){.purchase-trip.is-merged,.purchase-trip-added{animation:none}.purchase-trip-spark{display:none}.purchase-trip-ghost.is-dropping,.purchase-trip-ghost.is-returning{transition:none}}
    .purchase-trip.is-live{background:linear-gradient(135deg,rgba(234,244,236,.95),rgba(255,255,255,.9));border-color:rgba(47,122,77,.28)}
    .purchase-trip-thumbs{display:flex;flex:0 0 auto;width:86px}
    .purchase-trip-thumbs>span{width:38px;height:38px;margin-left:-14px;display:grid;place-items:center;overflow:hidden;border:2px solid #fff;border-radius:50%;background:#fbfaf6;box-shadow:0 2px 6px rgba(43,61,50,.12);color:#3d5a47;font-size:var(--fs-label);font-weight:700}
    .purchase-trip-thumbs>span:first-child{margin-left:0}
    .purchase-trip-thumbs img,.purchase-trip-item-image img{width:30px;height:30px;object-fit:contain}
    .purchase-trip-copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
    .purchase-trip-copy strong{overflow:hidden;color:#1d3a2a;font-size:16px;font-weight:600;white-space:nowrap;text-overflow:ellipsis}
    .purchase-trip-copy small{color:var(--sheet-muted);font-size:var(--fs-note)}
    .purchase-trip-live{display:inline-flex;align-items:center;gap:6px;color:#2f7a4d;font-size:var(--fs-label);font-weight:700;letter-spacing:.6px;text-transform:uppercase}
    .purchase-trip-live i{width:7px;height:7px;border-radius:50%;background:#2f7a4d;animation:purchaseTripBlink 1.3s ease-in-out infinite}
    @keyframes purchaseTripBlink{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(47,122,77,.45)}50%{opacity:.35;box-shadow:0 0 0 6px rgba(47,122,77,0)}}
    @media (prefers-reduced-motion:reduce){.purchase-trip-live i{animation:none}}
    .purchase-trip-count{flex:0 0 auto;min-width:30px;height:30px;padding:0 9px;display:grid;place-items:center;border-radius:15px;background:#eef2ec;color:#2b4a37;font-size:var(--fs-text);font-weight:700}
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
    .purchase-trips-note{margin:14px 2px 0;color:var(--sheet-muted);font-size:var(--fs-note);text-align:center}`;
  document.head.appendChild(style);
}
function tripThumbs(trip){
  const shown=trip.items.slice(0,2).map(item=>'<span><img src="'+tripEsc(tripImage(item.name))+'" alt="" loading="lazy" decoding="async"></span>').join('');
  const rest=trip.items.length-2;
  return '<span class="purchase-trip-thumbs" aria-hidden="true">'+shown+(rest>0?'<span>+'+rest+'</span>':'')+'</span>';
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
    html+='<button type="button" class="purchase-trip'+(trip.live?' is-live':'')+'" data-trip="'+index+'"'+(trip.anchor?' data-anchor="'+tripEsc(trip.anchor)+'"':'')+'>'+tripThumbs(trip)+
      '<span class="purchase-trip-copy">'+(trip.live?'<span class="purchase-trip-live"><i aria-hidden="true"></i>En cours</span><strong>Course en cours</strong><small>depuis '+tripEsc(tripTime(trip.firstAt))+'</small>':'<strong>'+tripEsc(tripDay(trip.firstAt))+'</strong>')+'</span>'+
      '<span class="purchase-trip-count" aria-label="'+trip.items.length+' produits">'+trip.items.length+'</span><svg class="purchase-trip-chevron" aria-hidden="true"><use href="#i-chevron"></use></svg></button>';
  });
  html+='<p class="purchase-trips-note">Une course regroupe les produits cochés à moins de 2 h d’intervalle.</p>';
  tripsBody.innerHTML=html;
}
function renderTripDetail(index){
  const trip=tripsList[index];if(!trip){renderTripsList();return}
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
  if(tripDrag?.active){tripsRenderPending=true;return}
  if(tripsOpenIndex>=0){
    const current=tripsList[tripsOpenIndex];
    tripsList=purchaseTrips();
    const index=current?tripsList.findIndex(trip=>trip.firstAt===current.firstAt):-1;
    if(index>=0){renderTripDetail(index);return}
  }
  renderTripsList();
}
function scheduleTripsRender(){
  if(tripsFrame||!tripsDialog?.open)return;
  tripsFrame=requestAnimationFrame(()=>{tripsFrame=0;renderTrips()});
}
// Glisser-déposer : appui long sur une course passée, puis lâcher sur une autre pour les fusionner.
const tripsReducedMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
const tripRowFor=anchor=>[...tripsBody.querySelectorAll('.purchase-trip[data-anchor]')].find(row=>row.dataset.anchor===anchor)||null;
function tripRelativeTop(clientTop){
  const box=tripsDialog.getBoundingClientRect();
  return clientTop-box.top-tripsDialog.clientTop+tripsDialog.scrollTop;
}
function tripPointerDown(event){
  if(tripsOpenIndex>=0||tripDrag||event.button>0)return;
  const row=event.target.closest?.('.purchase-trip[data-anchor]');
  if(!row||row.classList.contains('is-live')||!tripsBody.contains(row))return;
  const drag={row,pointerId:event.pointerId,x:event.clientX,y:event.clientY,active:false,target:null,timer:0,frame:0};
  drag.timer=setTimeout(()=>startTripDrag(drag),TRIP_LONG_PRESS);
  tripDrag=drag;
}
function startTripDrag(drag){
  if(tripDrag!==drag||!tripsDialog.open)return;
  const rect=drag.row.getBoundingClientRect(),box=tripsDialog.getBoundingClientRect();
  const ghost=drag.row.cloneNode(true);
  ghost.classList.add('purchase-trip-ghost');ghost.removeAttribute('data-trip');ghost.removeAttribute('data-anchor');
  ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
  ghost.style.width=rect.width+'px';ghost.style.left=(rect.left-box.left-tripsDialog.clientLeft)+'px';
  drag.offsetY=drag.y-rect.top;drag.ghost=ghost;drag.active=true;
  tripsBody.appendChild(ghost);
  drag.row.classList.add('is-drag-source');tripsDialog.classList.add('is-dragging');
  window.CoursesHaptics?.vibrate?.(12);
  moveTripDrag(drag,drag.y);
  const step=()=>{
    if(tripDrag!==drag||!drag.active)return;
    const view=tripsDialog.getBoundingClientRect(),edge=70;
    let speed=0;
    if(drag.lastY<view.top+edge)speed=-Math.ceil((view.top+edge-drag.lastY)/7);
    else if(drag.lastY>view.bottom-edge)speed=Math.ceil((drag.lastY-view.bottom+edge)/7);
    if(speed){const before=tripsDialog.scrollTop;tripsDialog.scrollTop+=speed;if(tripsDialog.scrollTop!==before)moveTripDrag(drag,drag.lastY)}
    drag.frame=requestAnimationFrame(step);
  };
  drag.frame=requestAnimationFrame(step);
}
function moveTripDrag(drag,clientY){
  drag.lastY=clientY;
  drag.ghost.style.top=tripRelativeTop(clientY-drag.offsetY)+'px';
  const box=tripsDialog.getBoundingClientRect();
  const hit=document.elementFromPoint(box.left+box.width/2,clientY)?.closest?.('.purchase-trip[data-anchor]');
  const target=hit&&hit!==drag.row&&tripsBody.contains(hit)?hit:null;
  if(target===drag.target)return;
  drag.target?.classList.remove('is-drop-target');
  target?.classList.add('is-drop-target');
  if(target)window.CoursesHaptics?.vibrate?.(8);
  drag.target=target;
}
function cancelTripPress(){
  if(!tripDrag||tripDrag.active)return;
  clearTimeout(tripDrag.timer);tripDrag=null;
}
function endTripDrag(drag,target){
  cancelAnimationFrame(drag.frame);
  const ghost=drag.ghost,from=drag.row.dataset.anchor,into=target?.dataset.anchor;
  const instant=tripsReducedMotion();
  const cleanup=()=>{
    ghost.remove();
    drag.row.classList.remove('is-drag-source');drag.target?.classList.remove('is-drop-target');
    tripsDialog.classList.remove('is-dragging');
    if(tripDrag===drag)tripDrag=null;
    if(into)applyTripMerge(from,into);
    else if(tripsRenderPending){tripsRenderPending=false;renderTrips()}
  };
  if(target){
    ghost.classList.add('is-dropping');
    ghost.style.top=tripRelativeTop(target.getBoundingClientRect().top)+'px';
  }else{
    ghost.classList.add('is-returning');
    ghost.style.top=tripRelativeTop(drag.row.getBoundingClientRect().top)+'px';
  }
  drag.active=false;
  if(instant)cleanup();else setTimeout(cleanup,target?260:220);
}
function tripPointerMove(event){
  const drag=tripDrag;
  if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.active){
    if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>TRIP_MOVE_CANCEL)cancelTripPress();
    return;
  }
  event.preventDefault();
  moveTripDrag(drag,event.clientY);
}
function tripPointerUp(event){
  const drag=tripDrag;
  if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.active){cancelTripPress();return}
  event.preventDefault();
  tripsSuppressClick=true;setTimeout(()=>{tripsSuppressClick=false},400);
  endTripDrag(drag,event.type==='pointercancel'?null:drag.target);
}
function celebrateTripMerge(row,added){
  if(!row)return;
  row.classList.remove('is-merged');void row.offsetWidth;row.classList.add('is-merged');
  setTimeout(()=>row.classList.remove('is-merged'),700);
  if(added>0){
    const pill=document.createElement('span');
    pill.className='purchase-trip-added';pill.setAttribute('aria-hidden','true');
    pill.textContent='+'+added+' produit'+(added>1?'s':'');
    row.appendChild(pill);setTimeout(()=>pill.remove(),2500);
  }
  if(tripsReducedMotion())return;
  for(let i=0;i<12;i++){
    const angle=i/12*Math.PI*2,spark=document.createElement('i');
    spark.className='purchase-trip-spark';spark.setAttribute('aria-hidden','true');
    spark.style.setProperty('--dx',Math.round(Math.cos(angle)*(150+(i%3)*20))+'px');
    spark.style.setProperty('--dy',Math.round(Math.sin(angle)*(46+(i%2)*12))+'px');
    row.appendChild(spark);setTimeout(()=>spark.remove(),950);
  }
}
function hideTripsToast(){
  clearTimeout(tripsToastTimer);tripsToastTimer=0;tripsLastMerge=null;
  tripsToast?.classList.remove('is-visible');
}
function showTripsToast(merge){
  tripsLastMerge=merge;
  tripsToast.classList.add('is-visible');
  clearTimeout(tripsToastTimer);
  tripsToastTimer=setTimeout(hideTripsToast,TRIP_TOAST_MS);
}
function applyTripMerge(from,into){
  const before=tripsList.find(trip=>trip.anchor===into)?.items.length||0;
  const merge={id:'m'+newSharedEventId().slice(1),at:Date.now(),from,into,off:false};
  state.merges.push(merge);
  persist();
  tripsRenderPending=false;renderTripsList();
  const after=tripsList.find(trip=>trip.anchor===into)?.items.length||before;
  window.CoursesHaptics?.play?.('success');
  celebrateTripMerge(tripRowFor(into),after-before);
  showTripsToast(merge);
}
function undoTripMerge(){
  const merge=tripsLastMerge&&state.merges.find(item=>item.id===tripsLastMerge.id);
  hideTripsToast();
  if(!merge)return;
  merge.off=true;
  persist();renderTrips();
  window.CoursesHaptics?.play?.('remove');
}
function openTrips(){
  if(!tripsDialog)return;
  renderTripsList();
  if(!tripsDialog.open)tripsDialog.showModal();
  tripsDialog.scrollTop=0;
}
function installTrips(){
  const actions=document.querySelector('#catalogView .page-header-actions');
  if(!actions||document.getElementById('purchaseTripsButton'))return;
  tripsStyles();
  const button=document.createElement('button');
  button.id='purchaseTripsButton';button.type='button';button.className='icon-btn purchase-trips-button';
  button.setAttribute('aria-label','Historique des courses');button.innerHTML=TRIP_ICON;
  actions.appendChild(button);
  tripsDialog=document.createElement('dialog');
  tripsDialog.id='purchaseTripsDialog';tripsDialog.className='dialog purchase-trips-dialog settings-sheet';tripsDialog.tabIndex=-1;
  tripsDialog.innerHTML='<h3><button class="settings-sheet-back" type="button" aria-label="Retour à l’historique" hidden><svg aria-hidden="true"><use href="#i-chevron"></use></svg></button><span class="settings-sheet-icon purchase-trips-icon" aria-hidden="true">'+TRIP_ICON+'</span><span class="settings-sheet-title">Historique</span></h3>'+
    '<p class="dialog-intro"></p><div class="purchase-trips-body"></div>'+
    '<div class="purchase-trips-toast-wrap"><div class="purchase-trips-toast" role="status"><span>Courses fusionnées</span><button type="button">Annuler</button></div></div>';
  document.body.appendChild(tripsDialog);
  tripsBody=tripsDialog.querySelector('.purchase-trips-body');tripsBack=tripsDialog.querySelector('.settings-sheet-back');
  tripsTitle=tripsDialog.querySelector('.settings-sheet-title');tripsIntro=tripsDialog.querySelector('.dialog-intro');
  tripsToast=tripsDialog.querySelector('.purchase-trips-toast-wrap');
  button.addEventListener('click',openTrips);
  tripsBack.addEventListener('click',()=>{hideTripsToast();renderTripsList()});
  tripsToast.querySelector('button').addEventListener('click',undoTripMerge);
  tripsDialog.addEventListener('pointerdown',tripPointerDown);
  tripsDialog.addEventListener('pointermove',tripPointerMove);
  tripsDialog.addEventListener('pointerup',tripPointerUp);
  tripsDialog.addEventListener('pointercancel',tripPointerUp);
  // Pendant le déplacement, le doigt ne fait plus défiler la fenêtre (le défilement près des bords est automatique).
  tripsDialog.addEventListener('touchmove',event=>{if(tripDrag?.active)event.preventDefault()},{passive:false});
  tripsDialog.addEventListener('contextmenu',event=>{if(event.target.closest?.('.purchase-trip'))event.preventDefault()});
  tripsDialog.addEventListener('close',()=>{
    if(tripDrag?.active)endTripDrag(tripDrag,null);else cancelTripPress();
    hideTripsToast();
  });
  tripsDialog.addEventListener('click',event=>{
    if(tripsSuppressClick){tripsSuppressClick=false;event.preventDefault();return}
    if(event.target===tripsDialog){tripsDialog.close();return}
    const row=event.target.closest?.('[data-trip]');
    if(row){hideTripsToast();renderTripDetail(Number(row.dataset.trip))}
  });
  tripsDialog.addEventListener('cancel',event=>{
    if(tripsOpenIndex<0)return;
    event.preventDefault();renderTripsList();
  });
  document.addEventListener('courses:purchase-history-changed',scheduleTripsRender);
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
    connectShared,
    isEnabled,setEnabled
  });
  if(sharedConnected())void connectShared().catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();