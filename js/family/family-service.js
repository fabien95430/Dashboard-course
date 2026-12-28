(()=>{
'use strict';
/* Service famille (Supabase) : comptes famille, liste partagée en temps réel, préférences,
   personnalisation des recettes, demandes d'ajout, historique de courses et appareils.
   Source unique pour tout ce qui touche au service famille. Le mode administrateur
   (coffre local + Home Assistant) n'en dépend jamais : la bibliothèque n'est chargée
   qu'à la connexion d'un compte famille ou à l'ouverture de l'écran admin « Familles ». */

const CONFIG=Object.freeze({
  url:'https://tbzcvyxvoxburuuoodvh.supabase.co',
  // Clé publishable : publique par conception, l'accès aux données est protégé par RLS.
  key:'sb_publishable_OCoP4SmvfqxVPKdJbhdHsA_BFraB-fh',
  emailDomain:'@famille.invalid',
  // Compte administrateur Supabase : son mot de passe est aussi celui de l'accès « admin » de l'app.
  adminEmail:'admin.maison@gmail.com',
  // Clé publique Web Push réservée aux téléphones famille (la clé privée est un secret Supabase).
  vapidPublicKey:'BPONs8dXD96tiHA8HA5LjIb17wPp4Roa8OhK0Jpyhx-8R-TUV00HN1jP3893gsU6JpexdFa0gOLfxDf8cf7ORZg',
  library:'./vendor/supabase.min.js?v=2119'
});
const KEYS=Object.freeze({
  auth:'courses-family-auth-v1',
  adminAuth:'courses-family-admin-auth-v1',
  device:'courses-family-device-v1',
  list:'courses-external-demo-items-v2',
  listSync:'courses-family-list-sync-v1',
  customizations:'courses-dish-customizations-v1',
  needs:'courses-dish-need-overrides-v2',
  recipesSync:'courses-family-recipes-sync-v1'
});
// Données locales de la famille reflétées dans `preferences.donnees` (aucune donnée secrète).
const PREFERENCE_KEYS=Object.freeze([
  'courses-preferences-v1',
  'courses-dish-favorites-v1',
  'courses-dish-servings-v1',
  'courses-dish-preferred-servings-v1',
  'courses-dish-need-overrides-v2',
  'courses-dish-collective-overrides-v1',
  'courses-dish-contributions-v1',
  'courses-external-usage-v1',
  'courses-purchase-intelligence-enabled-v1',
  'courses-purchase-intelligence-v1',
  // Planning des plats (js/catalog/meal-planning.js) : partagé par les téléphones du foyer.
  'courses-meal-planning-v1'
]);
const MISSING_KEYS=Object.freeze({product:'courses-missing-products-v1',dish:'courses-missing-dishes-v1'});
const LIST_EVENT='courses:family-list-updated';
const REVOKED_EVENT='courses:family-revoked';
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_SYNC_DELAY_MS=15000;

let libraryPromise=null,client=null,adminClient=null;
let session=null,device=null,listChannel=null,deviceChannel=null,preferencesChannel=null;
let serverRows=new Map(),pushTimer=0,pushing=null,pushAgain=false,localTimer=0;
let listRevision=0,listGeneration=0;
let preferenceSnapshot='',customizationSnapshot='';
// Données locales effacées (connexion, déconnexion) : rien ne part avant d'avoir relu celles du foyer.
let localDataCleared=false;

function readJson(key,fallback=null){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v??fallback}catch(_){return fallback}}
function writeJson(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){return false}}
function removeKey(key){try{localStorage.removeItem(key)}catch(_){}}
function uuid(){
  if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
  const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
/* « camille » → camille@famille.invalid ; une adresse complète est utilisée telle quelle. */
function emailFor(identifier){
  const id=String(identifier||'').trim().toLowerCase();
  if(!id)return '';
  return id.includes('@')?id:id+CONFIG.emailDomain;
}
/* Nom du foyer = premier mot de l'identifiant : « stephany.maison@hotmail.fr » → « Stephany ».
   Seule implémentation : l'écran admin « Familles » s'en sert aussi. */
function displayName(identifier){
  const words=String(identifier||'').split('@')[0].split(/[._\-\s\d]+/).filter(Boolean);
  const first=(/^famille$/i.test(words[0]||'')?words[1]:words[0])||'';
  return first?first.charAt(0).toUpperCase()+first.slice(1).toLowerCase():'';
}
function loadLibrary(){
  if(window.supabase?.createClient)return Promise.resolve(window.supabase);
  if(libraryPromise)return libraryPromise;
  libraryPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=CONFIG.library;script.async=true;
    script.onload=()=>window.supabase?.createClient?resolve(window.supabase):reject(new Error('Service famille indisponible'));
    script.onerror=()=>{libraryPromise=null;reject(new Error('Service famille indisponible'))};
    document.head.appendChild(script);
  });
  return libraryPromise;
}
async function familyClient(){
  if(client)return client;
  const lib=await loadLibrary();
  client=lib.createClient(CONFIG.url,CONFIG.key,{auth:{storageKey:KEYS.auth,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  return client;
}

/* ---------- Liste (table articles) ---------- */
function rowToItem(row){
  const item={uid:row.id,summary:row.nom,status:row.coche?'completed':'needs_action'};
  if(row.description)item.description=row.description;
  return item;
}
function itemToRow(item,index){
  return {
    id:item.uid,
    nom:String(item.summary||'').slice(0,120),
    coche:item.status==='completed',
    description:item.description?String(item.description).slice(0,2000):null,
    ordre:index
  };
}
function sameRow(a,b){return !!a&&!!b&&a.nom===b.nom&&!!a.coche===!!b.coche&&(a.description||null)===(b.description||null)&&Number(a.ordre)===Number(b.ordre)}
/* Même article changé sur deux téléphones : seuls les champs modifiés ici remplacent ceux du serveur. */
function mergeItem(item,base,remote){
  const row=itemToRow(item,0);
  if(base.nom===row.nom)row.nom=remote.nom;
  if(!!base.coche===row.coche)row.coche=!!remote.coche;
  if((base.description||null)===row.description)row.description=remote.description||null;
  return sameRow(row,itemToRow(item,0))?item:rowToItem(row);
}
/* Les nouveaux articles reçoivent un identifiant UUID (clé de la table). */
function ensureUuids(items){
  let changed=false;
  const out=items.map(item=>{
    if(UUID_RE.test(String(item?.uid||'')))return item;
    changed=true;return {...item,uid:uuid()};
  });
  return {items:out,changed};
}
async function fetchList(){
  const db=await familyClient();
  const {data,error}=await db.from('articles').select('id,nom,coche,description,ordre,cree_le').order('ordre',{ascending:true,nullsFirst:false}).order('cree_le',{ascending:true});
  if(error)throw error;
  return data||[];
}
function publishList(items){
  writeJson(KEYS.list,items);
  document.dispatchEvent(new CustomEvent(LIST_EVENT,{detail:{items}}));
}
function saveListBaseline(){
  if(session)writeJson(KEYS.listSync,{userId:session.user.id,rows:[...serverRows.values()]});
}
function hasLocalListChanges(){
  const rows=(readJson(KEYS.list,[])||[]).map(itemToRow);
  return rows.length!==serverRows.size||rows.some(row=>!sameRow(row,serverRows.get(row.id)));
}
async function pullList(){
  const generation=listGeneration;
  // Ne jamais remplacer une modification locale non confirmée par une ancienne copie distante.
  if(pushing)await pushing;
  if(generation!==listGeneration)return false;
  if(hasLocalListChanges()&&!await pushList())return false;
  if(generation!==listGeneration||hasLocalListChanges())return false;
  const revision=listRevision;
  const rows=await fetchList();
  if(generation!==listGeneration||revision!==listRevision||hasLocalListChanges())return false;
  serverRows=new Map(rows.map(row=>[row.id,row]));
  saveListBaseline();
  publishList(rows.map(rowToItem));
  return true;
}
/* Appelé par js/core/app.js après chaque écriture locale de la liste en mode famille. */
function listChanged(){
  if(!session)return;
  listRevision++;
  clearTimeout(pushTimer);
  pushTimer=setTimeout(()=>{void pushList()},250);
}
async function pushList(){
  if(!session)return false;
  if(pushing){pushAgain=true;return pushing}
  const generation=listGeneration;
  pushing=(async()=>{
    try{
      const db=await familyClient();
      if(generation!==listGeneration)return false;
      const local=ensureUuids(readJson(KEYS.list,[])||[]);
      if(local.changed)publishList(local.items);
      let rows=local.items.map(itemToRow);
      let changed=rows.filter(row=>!sameRow(row,serverRows.get(row.id)));
      // Article modifié ici mais supprimé ailleurs pendant une coupure : la suppression l'emporte,
      // l'article n'est pas recréé. Modifié ailleurs : ses changements sont repris avant l'envoi.
      // Toute la liste est relue : un retrait décale l'ordre des articles suivants, renvoyés eux aussi.
      if(changed.some(row=>serverRows.has(row.id))){
        const remote=new Map((await fetchList()).map(row=>[row.id,row]));
        if(generation!==listGeneration)return false;
        const gone=new Set([...serverRows.keys()].filter(id=>!remote.has(id)));
        const before=ensureUuids((readJson(KEYS.list,[])||[]).filter(item=>!gone.has(item.uid))).items;
        const kept=before.map(item=>serverRows.has(item.uid)?mergeItem(item,serverRows.get(item.uid),remote.get(item.uid)):item);
        gone.forEach(id=>serverRows.delete(id));
        // Les ajouts faits ailleurs restent hors de cette base : absents d'ici, ils seraient pris pour des retraits.
        for(const id of serverRows.keys())serverRows.set(id,remote.get(id));
        saveListBaseline();
        if(gone.size||kept.some((item,index)=>item!==before[index]))publishList(kept);
        rows=kept.map(itemToRow);
        changed=rows.filter(row=>!sameRow(row,serverRows.get(row.id)));
      }
      const keep=new Set(rows.map(row=>row.id));
      // Un article coché attend son achat : flushPurchases l'efface du serveur une fois l'achat confirmé.
      const waiting=pendingPurchaseUids();
      const removed=[...serverRows.keys()].filter(id=>!keep.has(id)&&!waiting.has(id));
      if(changed.length){
        // Un nouvel article porte le téléphone qui l'ajoute : la notification va aux autres téléphones du foyer.
        const payload=changed.map(row=>serverRows.has(row.id)||!device?.id?row:{...row,appareil:device.id});
        const {error}=await db.from('articles').upsert(payload,{onConflict:'id'});
        if(error)throw error;
        if(generation!==listGeneration)return false;
        changed.forEach(row=>serverRows.set(row.id,{...serverRows.get(row.id),...row}));
        saveListBaseline();
      }
      if(removed.length){
        const {error}=await db.from('articles').delete().in('id',removed);
        if(error)throw error;
        if(generation!==listGeneration)return false;
        removed.forEach(id=>serverRows.delete(id));
        saveListBaseline();
      }
      return true;
    }catch(error){console.warn('courses-family: synchronisation liste',error);return false}
    finally{
      if(generation===listGeneration){
        pushing=null;
        if(pushAgain){pushAgain=false;void pushList()}
      }
    }
  })();
  return pushing;
}
/* ---------- Historique de courses (achats) ---------- */
/* Chaque coché devient un achat en attente, gardé sur l'appareil (et en mémoire si le stockage est plein)
   jusqu'à sa confirmation par le serveur. L'identifiant vient du téléphone : un renvoi après une coupure
   est ignoré par le serveur (achats.id), jamais compté deux fois. L'article coché n'est effacé du serveur
   qu'après son achat (pushList écarte ses identifiants tant que l'achat attend).
   Une attente de réseau n'est pas une erreur ; un stockage plein ou un refus du serveur est noté dans
   erreurs_achats (supabase/12-achats-fiables.sql), visible dans l'écran admin « Familles › Erreurs ». */
const PURCHASE_QUEUE_PREFIX='courses-family-purchase-queue-v1:';
const PURCHASE_HISTORY_DAYS=400;
let purchaseQueue=[],purchaseQueueUser='',purchaseFlushing=null,purchaseFlushAgain=false;
function purchaseQueueKey(userId){return PURCHASE_QUEUE_PREFIX+userId}
function cleanPurchaseEntry(raw){
  if(!raw||typeof raw!=='object'||!UUID_RE.test(String(raw.id||''))||!String(raw.nom||'').trim())return null;
  const at=Date.parse(raw.coche_le);
  if(!Number.isFinite(at))return null;
  return {
    id:String(raw.id),nom:String(raw.nom).slice(0,120),quantite:String(raw.quantite||1).slice(0,20),
    montant:raw.montant?String(raw.montant).slice(0,60):null,coche_le:new Date(at).toISOString(),
    uids:(Array.isArray(raw.uids)?raw.uids:[]).map(String).filter(uid=>UUID_RE.test(uid)),
    appareil:UUID_RE.test(String(raw.appareil||''))?String(raw.appareil):null,
    raison:raw.raison==='memoire'||raw.raison==='serveur'?raw.raison:'',
    detail:raw.detail?String(raw.detail).slice(0,300):'',essais:Math.max(0,Math.round(Number(raw.essais)||0)),
    signale:raw.signale===true
  };
}
function loadPurchaseQueue(userId){
  // Les achats en mémoire d'une famille (stockage plein) ne passent jamais à une autre.
  if(purchaseQueueUser!==userId)purchaseQueue=[];
  purchaseQueueUser=userId;
  const stored=readJson(purchaseQueueKey(userId),[]);
  const known=new Set(purchaseQueue.map(entry=>entry.id));
  (Array.isArray(stored)?stored:[]).map(cleanPurchaseEntry).filter(Boolean).forEach(entry=>{if(!known.has(entry.id))purchaseQueue.push(entry)});
}
function savePurchaseQueue(){
  if(!purchaseQueueUser)return false;
  if(!purchaseQueue.length){removeKey(purchaseQueueKey(purchaseQueueUser));return true}
  return writeJson(purchaseQueueKey(purchaseQueueUser),purchaseQueue);
}
// Après 3 refus du serveur, l'article n'attend plus : l'achat reste en attente et signalé à l'admin.
function pendingPurchaseUids(){return new Set(purchaseQueue.filter(entry=>!(entry.raison==='serveur'&&entry.essais>=3)).flatMap(entry=>entry.uids))}
function recordPurchase(detail){
  if(!session||!detail?.name)return;
  if(purchaseQueueUser!==session.user.id)loadPurchaseQueue(session.user.id);
  const at=Math.min(Date.now(),Number(detail.at)||Date.now());
  const entry=cleanPurchaseEntry({
    id:UUID_RE.test(String(detail.id||''))?detail.id:uuid(),nom:String(detail.name).trim(),quantite:String(detail.quantity||1),
    montant:detail.amount||null,coche_le:new Date(at).toISOString(),uids:detail.uids,appareil:device?.id||null
  });
  if(!entry||purchaseQueue.some(item=>item.id===entry.id))return;
  purchaseQueue.push(entry);
  // Stockage plein : l'achat reste en mémoire et part dès que possible ; la raison est notée pour l'admin.
  if(!savePurchaseQueue()){entry.raison='memoire';entry.detail='Mémoire de l’appareil pleine';entry.essais=Math.max(1,entry.essais)}
  void flushPurchases();
}
function offlineError(error){
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return true;
  const text=String(error?.message||error||'');
  return error?.name==='TypeError'||/failed to fetch|network|load failed|fetch failed|timeout|aborted/i.test(text);
}
async function reportPurchaseError(db,entry,resolved){
  const row={id:entry.id,nom:entry.nom,raison:entry.raison,detail:entry.detail||null,coche_le:entry.coche_le,
    essais:Math.max(1,entry.essais),appareil:entry.appareil,resolu_le:resolved?new Date().toISOString():null};
  try{const {error}=await db.from('erreurs_achats').upsert(row,{onConflict:'id'});return !error}catch(_){return false}
}
async function flushPurchases(){
  if(!session)return false;
  if(purchaseFlushing){purchaseFlushAgain=true;return purchaseFlushing}
  const owner=session;
  purchaseFlushing=(async()=>{
    try{
      if(purchaseQueueUser!==owner.user.id)loadPurchaseQueue(owner.user.id);
      const db=await familyClient();
      for(const entry of [...purchaseQueue]){
        if(session!==owner)return false;
        const {error}=await db.from('achats').upsert({id:entry.id,nom:entry.nom,quantite:entry.quantite,montant:entry.montant,coche_le:entry.coche_le},{onConflict:'id',ignoreDuplicates:true});
        if(session!==owner)return false;
        if(error){
          if(offlineError(error))return false;
          entry.essais++;
          if(entry.raison!=='memoire'){entry.raison='serveur';entry.detail=String(error.message||'Refus du serveur').slice(0,300)}
          savePurchaseQueue();
          if(!entry.signale)entry.signale=await reportPurchaseError(db,entry,false);
          continue;
        }
        // Achat confirmé : l'article coché peut quitter la liste du serveur (déjà absent si supprimé ailleurs).
        if(entry.uids.length){
          const {error:deleteError}=await db.from('articles').delete().in('id',entry.uids);
          if(deleteError&&offlineError(deleteError))return false;
        }
        if(entry.raison)await reportPurchaseError(db,entry,true);
        purchaseQueue=purchaseQueue.filter(item=>item.id!==entry.id);
        savePurchaseQueue();
      }
      return !purchaseQueue.length;
    }catch(error){console.warn('courses-family: achats',error);return false}
    finally{
      purchaseFlushing=null;
      if(purchaseFlushAgain&&session===owner){purchaseFlushAgain=false;void flushPurchases()}
    }
  })();
  return purchaseFlushing;
}
/* Achats du foyer enregistrés sur le serveur : ils complètent l'historique des tickets de chaque
   téléphone (js/catalog/purchase-intelligence.js), sans doublon. Ce module, chargé après l'ouverture,
   les demande lui-même dès qu'il écoute ; une lecture déjà en cours est partagée. */
let purchasesPulling=null;
function pullPurchases(){
  const owner=session;
  if(!owner)return Promise.resolve(false);
  if(purchasesPulling?.owner===owner)return purchasesPulling.done;
  const pulling={owner,done:null};
  purchasesPulling=pulling;
  pulling.done=readPurchases(owner).finally(()=>{if(purchasesPulling===pulling)purchasesPulling=null});
  return pulling.done;
}
async function readPurchases(owner){
  try{
    const db=await familyClient();
    const since=new Date(Date.now()-PURCHASE_HISTORY_DAYS*864e5).toISOString();
    const {data,error}=await db.from('achats').select('id,nom,quantite,montant,coche_le').gte('coche_le',since).order('coche_le',{ascending:true}).limit(5000);
    if(session!==owner||error)return false;
    document.dispatchEvent(new CustomEvent('courses:family-purchase-history-pulled',{detail:{purchases:data||[]}}));
    return true;
  }catch(_){return false}
}

function subscribeList(){
  if(!client||!session||listChannel)return;
  let timer=0;
  const refresh=()=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{if(!pushing)void pullList().catch(()=>{})},300);
  };
  const filter='famille=eq.'+session.user.id;
  listChannel=client.channel('famille-articles')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'articles',filter},refresh)
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'articles',filter},refresh)
    // Une suppression n'annonce que l'identifiant : filtrée par famille, elle n'arriverait jamais.
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'articles'},payload=>{if(serverRows.has(payload?.old?.id))refresh()})
    .subscribe();
}

/* ---------- Préférences et personnalisation des recettes ---------- */
/* JSON à clés triées : jsonb renvoie les clés dans son propre ordre, la comparaison n'en dépend pas. */
function stableJson(value){
  if(Array.isArray(value))return '['+value.map(stableJson).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+stableJson(value[key])).join(',')+'}';
  return JSON.stringify(value);
}
function cleanQuantities(raw){
  const out={};
  if(raw&&typeof raw==='object'&&!Array.isArray(raw))Object.entries(raw).forEach(([name,value])=>{
    const amount=Number(value);
    if(name&&Number.isFinite(amount)&&amount>0)out[name]=amount;
  });
  return out;
}
/* Un plat personnalisé dans `personnalisations.donnees` : la liste des ingrédients seule (format
   historique) ou, dès qu'une quantité a changé, {ingredients?, quantites?, collectif?} : `quantites`
   pour 2 personnes, `collectif` pour la préparation entière (quiches, tarte, terrine). `collectif` est
   une copie pour l'administrateur : les téléphones reprennent ces quantités de leur propre journal.
   L'écran admin « Familles › Modifs » lit cette table ; le plat de base n'est jamais modifié. */
function customizationPayload(custom,needs,collective){
  const out={};
  const dishes=new Set([...Object.keys(custom||{}),...Object.keys(needs||{}),...Object.keys(collective||{})]);
  dishes.forEach(dish=>{
    const ingredients=Array.isArray(custom?.[dish])?custom[dish].map(String):null;
    const quantites=cleanQuantities(needs?.[dish]);
    const collectif=cleanQuantities(collective?.[dish]);
    const data={};
    if(Object.keys(quantites).length)data.quantites=quantites;
    if(Object.keys(collectif).length)data.collectif=collectif;
    if(Object.keys(data).length)out[dish]=ingredients?{ingredients,...data}:data;
    else if(ingredients)out[dish]=ingredients;
  });
  return out;
}
function splitCustomizations(rows){
  const custom={},needs={};
  (rows||[]).forEach(row=>{
    const dish=String(row?.recette_id||''),data=row?.donnees;
    if(!dish||!data||typeof data!=='object')return;
    if(Array.isArray(data)){custom[dish]=data.map(String);return}
    if(Array.isArray(data.ingredients))custom[dish]=data.ingredients.map(String);
    const quantites=cleanQuantities(data.quantites);
    if(Object.keys(quantites).length)needs[dish]=quantites;
  });
  return {custom,needs};
}
function localCustomizationPayload(){
  return customizationPayload(readJson(KEYS.customizations,{})||{},readJson(KEYS.needs,{})||{},readJson(COLLECTIVE_KEY,{})||{});
}
/* Préférences d'affichage du foyer : passées par COURSES_PREFERENCES pour que l'écran se mette à jour
   sans attendre le lancement suivant. */
function applyDisplayPreferences(raw){
  const service=window.COURSES_PREFERENCES;
  if(!service)return;
  let value={};
  if(typeof raw==='string')try{value=JSON.parse(raw)||{}}catch(_){value={}}
  service.adopt(value);
}
/* Historique des achats : les calculs de suggestions (`products`) sont refaits par chaque appareil
   à l'ouverture, ils ne voyagent pas. Deux copies se complètent achat par achat (identifiant) :
   aucune n'efface l'autre ; pour une course fusionnée, le choix le plus récent (`tripAt`) l'emporte. */
const PURCHASE_HISTORY_KEY='courses-purchase-intelligence-v1';
const PURCHASE_HISTORY_TYPES=['purchases','feedback','consumptions'];
function purchaseEventId(event){
  return event.id!=null&&event.id!==''?'id:'+event.id:'at:'+[event.at,event.firstAt,event.cycleAt,event.dish].join('|');
}
function mergePurchaseHistory(...raws){
  const out={version:3,purchases:{},feedback:{},consumptions:{},products:{},household:0,updatedAt:0};
  let valid=false;
  for(const raw of raws){
    let value=null;
    try{value=typeof raw==='string'?JSON.parse(raw):raw}catch(_){value=null}
    if(!value||typeof value!=='object'||!value.purchases||typeof value.purchases!=='object')continue;
    valid=true;
    out.updatedAt=Math.max(out.updatedAt,Number(value.updatedAt)||0);
    for(const type of PURCHASE_HISTORY_TYPES){
      const source=value[type];
      if(!source||typeof source!=='object'||Array.isArray(source))continue;
      for(const [key,events] of Object.entries(source)){
        if(!Array.isArray(events))continue;
        const list=out[type][key]||(out[type][key]=[]);
        for(const event of events){
          if(!event||typeof event!=='object')continue;
          const id=purchaseEventId(event),index=list.findIndex(item=>purchaseEventId(item)===id);
          if(index<0)list.push(event);
          else if((Number(event.tripAt)||0)>(Number(list[index].tripAt)||0))list[index]=event;
        }
      }
    }
  }
  if(!valid)return null;
  for(const type of PURCHASE_HISTORY_TYPES)for(const list of Object.values(out[type]))list.sort((a,b)=>(Number(a.at)||0)-(Number(b.at)||0));
  return JSON.stringify(out);
}
function preferencePayload(){
  const out={};
  PREFERENCE_KEYS.forEach(key=>{
    let raw=localStorage.getItem(key);
    if(raw!==null&&key===PURCHASE_HISTORY_KEY)raw=mergePurchaseHistory(raw)??raw;
    if(raw!==null)out[key]=raw;
  });
  return out;
}
// Point de synchronisation durable, propre à chaque famille ; jamais envoyé au serveur.
const COLLECTIVE_KEY='courses-dish-collective-overrides-v1';
const COLLECTIVE_SYNC_PREFIX='courses-family-collective-sync-v1:';
let collectiveSync=null,preferencesInFlight=null;
function collectiveMap(raw){
  const value=typeof raw==='string'?JSON.parse(raw):raw??{};
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Préférences collectives invalides : copie conservée.');
  return {...value};
}
function entry(map,name){return Object.hasOwn(map,name)?map[name]:undefined}
function copyEntry(target,name,source){
  if(Object.hasOwn(source,name))Object.defineProperty(target,name,{value:source[name],enumerable:true,writable:true,configurable:true});
  else delete target[name];
}
function sameEntry(a,b,name){return stableJson(entry(a,name))===stableJson(entry(b,name))}
function mergeCollective(base,local,remote,unverified=[]){
  const value={...remote},conflicts=[];
  for(const name of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
    if(sameEntry(local,remote,name))continue;
    if(unverified.includes(name)){conflicts.push(name);continue}
    if(sameEntry(local,base,name))continue;
    if(sameEntry(remote,base,name))copyEntry(value,name,local);
    else conflicts.push(name);
  }
  return {value,conflicts};
}
function saveCollectiveSync(value){
  if(!writeJson(COLLECTIVE_SYNC_PREFIX+value.userId,value))throw new Error('Sauvegarde locale des personnalisations impossible.');
  collectiveSync=value;
}
function captureCollective(owner=session){
  if(!owner||collectiveSync?.userId!==owner.user.id)return;
  const raw=localStorage.getItem(COLLECTIVE_KEY);
  if(raw===null)return; // absence n'est jamais un reset explicite
  saveCollectiveSync({...collectiveSync,local:collectiveMap(raw)});
}
function collectiveSyncNotice(conflicts=[]){
  const key='family:collective-preferences';
  if(!conflicts.length){window.CoursesErrors?.resolve(key);return}
  window.CoursesErrors?.report({key,severity:'error',source:'Service famille',title:'Recettes en conflit',
    message:'Copie locale conservée pour : '+conflicts.join(', ')+'. Vérifiez les quantités puis enregistrez la recette pour confirmer votre choix.'});
  document.dispatchEvent(new CustomEvent('courses:family-preferences-conflict',{detail:{recipes:conflicts}}));
}
function receiveCollective(owner,remote,previousRaw){
  const saved=collectiveSync?.userId===owner.user.id?collectiveSync:readJson(COLLECTIVE_SYNC_PREFIX+owner.user.id);
  let base={...remote},local={...remote},unverified=[];
  if(saved?.userId===owner.user.id){
    base=collectiveMap(saved.base);local=collectiveMap(saved.local);unverified=saved.unverified||[];
  }else if(previousRaw!==null){
    // Une préversion n'a pas de base attestée : conserver sa copie, ne pas deviner son intention.
    const previous=collectiveMap(previousRaw);
    for(const name of new Set([...Object.keys(previous),...Object.keys(remote)]))if(!sameEntry(previous,remote,name)){
      copyEntry(local,name,previous);unverified.push(name);
    }
  }
  const nextBase={...remote},nextLocal={...remote};
  for(const name of new Set([...Object.keys(base),...Object.keys(local)])){
    if(!sameEntry(local,base,name)||unverified.includes(name)){
      copyEntry(nextBase,name,base);copyEntry(nextLocal,name,local);
    }
  }
  const {conflicts}=mergeCollective(nextBase,nextLocal,remote,unverified);
  saveCollectiveSync({userId:owner.user.id,base:nextBase,local:nextLocal,remote,unverified,conflicts});
  return nextLocal;
}
function collectiveNeedsChanged(dish){
  try{
    if(!session||collectiveSync?.userId!==session.user.id)return;
    const next={...collectiveSync,base:{...collectiveSync.base}};
    // Enregistrer de nouveau une recette en conflit constitue une confirmation explicite.
    if(next.conflicts?.includes(dish)||next.unverified?.includes(dish)){
      copyEntry(next.base,dish,next.remote);
      next.unverified=(next.unverified||[]).filter(name=>name!==dish);
      next.conflicts=(next.conflicts||[]).filter(name=>name!==dish);
    }
    saveCollectiveSync({...next,local:collectiveMap(localStorage.getItem(COLLECTIVE_KEY))});
    collectiveSyncNotice(next.conflicts);
  }catch(error){console.warn('courses-family: sauvegarde personnalisations',error);window.CoursesErrors?.report({key:'family:collective-storage',severity:'error',source:'Service famille',title:'Sauvegarde impossible',message:error.message})}
}
function acceptCollective(owner,written,start,conflicts){
  captureCollective(owner);
  const latest=collectiveSync.local,base={...written},local={...written};
  for(const name of conflicts){copyEntry(base,name,start.base);copyEntry(local,name,start.local)}
  // Une édition survenue pendant la requête reste à envoyer, y compris un reset.
  for(const name of new Set([...Object.keys(start.local),...Object.keys(latest)])){
    if(!sameEntry(latest,start.local,name))copyEntry(local,name,latest);
  }
  const unverified=(collectiveSync.unverified||[]).filter(name=>conflicts.includes(name));
  saveCollectiveSync({userId:owner.user.id,base,local,remote:written,unverified,conflicts});
  localStorage.setItem(COLLECTIVE_KEY,JSON.stringify(local));
  document.dispatchEvent(new CustomEvent('courses:collective-needs-updated'));
  collectiveSyncNotice(conflicts);
}
/* Dernier état des recettes partagé avec le serveur, gardé sur l'appareil : une recette modifiée puis
   l'appli fermée avant l'envoi (ou hors ligne) est reconnue à l'ouverture suivante et part, au lieu
   d'être remplacée par la copie du serveur. */
function localRecipes(){return {custom:readJson(KEYS.customizations,{})||{},needs:readJson(KEYS.needs,{})||{}}}
function rememberRecipes(owner,recipes){writeJson(KEYS.recipesSync,{userId:owner.user.id,...recipes})}
function keepUnsent(base,local,server){
  const out={...server};
  for(const dish of new Set([...Object.keys(base||{}),...Object.keys(local)]))if(!sameEntry(local,base||{},dish))copyEntry(out,dish,local);
  return out;
}
async function pullPreferences(){
  const owner=session;
  captureCollective(owner);
  const previousRaw=localStorage.getItem(COLLECTIVE_KEY);
  const db=await familyClient();
  const [{data:prefs,error:prefsError},{data:custom,error:customError}]=await Promise.all([
    db.from('preferences').select('donnees').maybeSingle(),
    db.from('personnalisations').select('recette_id,donnees')
  ]);
  if(session!==owner)return;
  if(prefsError||customError)throw prefsError||customError;
  captureCollective(owner);
  const collective=receiveCollective(owner,collectiveMap(prefs?.donnees?.[COLLECTIVE_KEY]),previousRaw);
  // Les préférences d'affichage passent par COURSES_PREFERENCES (mise à jour immédiate de l'écran).
  const displayKey=window.COURSES_PREFERENCES?.storageKey;
  // Achats de cet appareil pas encore envoyés : complétés par ceux du foyer, jamais remplacés.
  const localHistory=localStorage.getItem(PURCHASE_HISTORY_KEY);
  const unsent=localRecipes(),known=readJson(KEYS.recipesSync);
  PREFERENCE_KEYS.forEach(key=>{if(key!==displayKey)removeKey(key)});
  Object.entries(prefs?.donnees||{}).forEach(([key,raw])=>{if(key!==displayKey&&PREFERENCE_KEYS.includes(key)&&typeof raw==='string')try{localStorage.setItem(key,raw)}catch(_){}});
  const history=mergePurchaseHistory(prefs?.donnees?.[PURCHASE_HISTORY_KEY],localHistory);
  if(history!==null)try{localStorage.setItem(PURCHASE_HISTORY_KEY,history)}catch(_){}
  document.dispatchEvent(new CustomEvent('courses:family-purchase-history-pulled'));
  if(displayKey)applyDisplayPreferences(prefs?.donnees?.[displayKey]);
  localStorage.setItem(COLLECTIVE_KEY,JSON.stringify(collective));
  collectiveSyncNotice(collectiveSync.conflicts);
  const {custom:customizations,needs}=splitCustomizations(custom);
  if(Object.keys(customizations).length)writeJson(KEYS.customizations,customizations);else removeKey(KEYS.customizations);
  // Les quantités voyagent aussi dans les préférences (copie complète) ; à défaut, celles des plats modifiés.
  if(!Object.prototype.hasOwnProperty.call(prefs?.donnees||{},KEYS.needs)&&Object.keys(needs).length)writeJson(KEYS.needs,needs);
  const shared=localRecipes();
  if(known?.userId===owner.user.id){
    const kept={custom:keepUnsent(known.custom,unsent.custom,shared.custom),needs:keepUnsent(known.needs,unsent.needs,shared.needs)};
    if(stableJson(kept.custom)!==stableJson(shared.custom))writeJson(KEYS.customizations,kept.custom);
    if(stableJson(kept.needs)!==stableJson(shared.needs))writeJson(KEYS.needs,kept.needs);
  }
  rememberRecipes(owner,shared);
  // Les écrans Plats relisent les recettes : une copie d'avant la récupération effacerait celles du foyer.
  document.dispatchEvent(new CustomEvent('courses:family-recipes-pulled'));
  const baseline={};
  // Référence des préférences d'affichage : la valeur adoptée (normalisée) ; une simple normalisation n'est pas une modification locale.
  PREFERENCE_KEYS.forEach(key=>{const raw=key===displayKey?localStorage.getItem(key):prefs?.donnees?.[key];if(typeof raw==='string')baseline[key]=raw});
  preferenceSnapshot=JSON.stringify(baseline);
  // Référence = ce que le serveur connaît : des quantités encore jamais envoyées partent au prochain envoi.
  const server={};
  (custom||[]).forEach(row=>{if(row?.recette_id)server[row.recette_id]=row.donnees});
  customizationSnapshot=stableJson(server);
  localDataCleared=false;
}
async function pushPreferences(){
  const owner=session;
  if(!owner||localDataCleared)return false;
  // Sérialiser les envois d'un appareil ; les autres appareils sont protégés par le CAS SQL.
  if(preferencesInFlight){await preferencesInFlight;if(session!==owner)return false;return pushPreferences()}
  let release;
  preferencesInFlight=new Promise(resolve=>{release=resolve});
  try{
    const saved=await pushPreferenceSnapshot(owner);
    if(saved&&session===owner)window.CoursesErrors?.resolve('family:preferences-sync');
    return saved;
  }catch(error){
    console.warn('courses-family: synchronisation préférences',error);
    if(session===owner)window.CoursesErrors?.report({key:'family:preferences-sync',severity:'error',source:'Service famille',title:'Préférences non envoyées',message:(error.message||'Service indisponible.')+' Les modifications locales sont conservées.'});
    return false;
  }
  finally{preferencesInFlight=null;release()}
}
async function pushPreferenceSnapshot(owner){
  captureCollective(owner);
  const prefs=preferencePayload(),prefsText=JSON.stringify(prefs);
  const custom=localCustomizationPayload(),customText=stableJson(custom);
  const recipes=localRecipes();
  const start=collectiveSync?.userId===owner.user.id?readJson(COLLECTIVE_SYNC_PREFIX+owner.user.id):null;
  const pending=start&&stableJson(start.base)!==stableJson(start.local);
  if(prefsText===preferenceSnapshot&&customText===customizationSnapshot&&!pending)return true;
  const db=await familyClient();
  let conflicts=[];
  if(prefsText!==preferenceSnapshot||pending){
    const before=JSON.parse(preferenceSnapshot||'{}');
    let confirmed=null;
    // Reprises bornées après collision, sans attente ni polling.
    for(let attempt=0;attempt<4;attempt++){
      const {data:remote,error:readError}=await db.from('preferences').select('donnees,maj_le').eq('famille',owner.user.id).maybeSingle();
      if(session!==owner)return false;
      if(readError)throw readError;
      const remoteData=remote?.donnees||{},merged={...remoteData};
      for(const key of PREFERENCE_KEYS){
        if(key===COLLECTIVE_KEY||prefs[key]===before[key])continue;
        if(key===PURCHASE_HISTORY_KEY&&Object.hasOwn(prefs,key))merged[key]=mergePurchaseHistory(remoteData[key],prefs[key])??prefs[key];
        else if(key===MEAL_PLANNING_KEY&&Object.hasOwn(prefs,key))merged[key]=window.COURSES_MEAL_PLANNING?.merge?.(before[key],prefs[key],remoteData[key])??prefs[key];
        else if(Object.hasOwn(prefs,key))merged[key]=prefs[key];else delete merged[key];
      }
      if(start){
        const result=mergeCollective(start.base,start.local,collectiveMap(remoteData[COLLECTIVE_KEY]),start.unverified);
        merged[COLLECTIVE_KEY]=JSON.stringify(result.value);conflicts=result.conflicts;
      }
      if(stableJson(merged)===stableJson(remoteData)){confirmed=remoteData;break}
      let outcome;
      if(remote){
        // Le prédicat porte sur la date de modification lue (maj_le, mise à jour par le serveur à chaque
        // écriture, v976 comprise) : la recopie du JSON complet dans l'adresse dépassait la taille admise.
        outcome=await db.from('preferences').update({donnees:merged})
          .eq('famille',owner.user.id).eq('maj_le',remote.maj_le).select('donnees').maybeSingle();
      }else{
        outcome=await db.from('preferences').insert({famille:owner.user.id,donnees:merged}).select('donnees').maybeSingle();
      }
      if(session!==owner)return false;
      if(outcome.error){if(outcome.error.code==='23505')continue;throw outcome.error}
      if(outcome.data){confirmed=outcome.data.donnees;break}
    }
    if(!confirmed)throw new Error('Préférences modifiées simultanément : modifications locales conservées pour le prochain envoi.');
    if(start)acceptCollective(owner,collectiveMap(confirmed[COLLECTIVE_KEY]),start,conflicts);
    const sent=start?{...prefs,[COLLECTIVE_KEY]:confirmed[COLLECTIVE_KEY]}:prefs;
    preferenceSnapshot=JSON.stringify(sent);
    // Planning complété par un autre téléphone pendant l'envoi : repris ici, sauf nouvelle modification locale.
    receiveMealPlanning(confirmed);
  }
  if(session!==owner)return false;
  if(customText!==customizationSnapshot){
    const before=JSON.parse(customizationSnapshot||'{}');
    const rows=Object.entries(custom).filter(([id,value])=>stableJson(value)!==stableJson(before[id])).map(([recette_id,donnees])=>({famille:owner.user.id,recette_id,donnees}));
    const gone=Object.keys(before).filter(id=>!(id in custom));
    if(rows.length){const {error}=await db.from('personnalisations').upsert(rows,{onConflict:'famille,recette_id'});if(error)throw error}
    if(session!==owner)return false;
    if(gone.length){const {error}=await db.from('personnalisations').delete().in('recette_id',gone);if(error)throw error}
    if(session!==owner)return false;
    customizationSnapshot=customText;
  }
  rememberRecipes(owner,recipes);
  return !conflicts.length;
}
/* Préférences changées sur un autre téléphone du foyer (temps réel, ou retour au premier plan).
   Seules les préférences d'affichage sont reprises en direct : les autres données gardent leur
   chargement à l'ouverture. Une modification locale pas encore envoyée l'emporte (elle part juste après). */
/* Les personnalisations collectives ont leur propre journal de fusion plat par plat : leur copie locale
   peut légitimement différer du serveur sans être une préférence d'affichage en attente. */
function pendingComparable(raw){
  let value={};
  try{value=typeof raw==='string'?JSON.parse(raw||'{}')||{}:{...(raw||{})}}catch(_){value={}}
  delete value[COLLECTIVE_KEY];
  return JSON.stringify(value);
}
function receivePreferences(donnees,owner=session){
  const displayKey=window.COURSES_PREFERENCES?.storageKey;
  // Un événement ou une relecture d'une autre famille (changement de compte) est ignoré.
  if(!session||session!==owner||!displayKey||!donnees||typeof donnees!=='object'||Array.isArray(donnees))return;
  receiveMealPlanning(donnees);
  if(!Object.prototype.hasOwnProperty.call(donnees,displayKey))return;
  if(pendingComparable(preferencePayload())!==pendingComparable(preferenceSnapshot))return;
  applyDisplayPreferences(donnees[displayKey]);
  // Seule la clé d'affichage est réputée synchronisée ; la référence des recettes collectives reste celle du dernier échange.
  const before=JSON.parse(preferenceSnapshot||'{}'),local=preferencePayload(),next={};
  PREFERENCE_KEYS.forEach(key=>{
    const value=key===displayKey?local[key]:before[key];
    if(typeof value==='string')next[key]=value;
  });
  preferenceSnapshot=JSON.stringify(next);
}
/* Planning des plats changé sur un autre téléphone du foyer : repris en direct, sauf si une modification
   locale n'est pas encore partie (elle l'emporte et part au prochain envoi). */
function receiveMealPlanning(donnees){
  const raw=donnees[MEAL_PLANNING_KEY];
  if(typeof raw!=='string')return;
  const before=JSON.parse(preferenceSnapshot||'{}'),local=localStorage.getItem(MEAL_PLANNING_KEY);
  if((local??undefined)!==before[MEAL_PLANNING_KEY]||raw===local)return;
  try{localStorage.setItem(MEAL_PLANNING_KEY,raw)}catch(_){return}
  before[MEAL_PLANNING_KEY]=raw;preferenceSnapshot=JSON.stringify(before);
  document.dispatchEvent(new CustomEvent('courses:meal-planning-changed',{detail:{shared:true}}));
}
const MEAL_PLANNING_KEY='courses-meal-planning-v1';
async function refreshPreferences(){
  const owner=session;
  if(!owner)return;
  try{
    const db=await familyClient();
    const {data,error}=await db.from('preferences').select('donnees').maybeSingle();
    if(!error&&data)receivePreferences(data.donnees,owner);
  }catch(_){}
}
let preferencesChannelUser='';
function subscribePreferences(){
  if(!client||!session)return;
  if(preferencesChannel&&preferencesChannelUser===session.user.id)return;
  // Changement de famille sans déconnexion préalable : l'abonnement de l'ancienne famille est retiré.
  if(preferencesChannel){const old=preferencesChannel;preferencesChannel=null;void Promise.resolve().then(()=>client.removeChannel(old)).catch(()=>{})}
  const owner=session;
  preferencesChannelUser=owner.user.id;
  preferencesChannel=client.channel('famille-preferences')
    .on('postgres_changes',{event:'*',schema:'public',table:'preferences',filter:'famille=eq.'+session.user.id},payload=>receivePreferences(payload?.new?.donnees,owner))
    .subscribe();
}
function scheduleLocalSync(){
  clearTimeout(localTimer);
  if(!session)return;
  localTimer=setTimeout(async()=>{await pushPreferences();scheduleLocalSync()},LOCAL_SYNC_DELAY_MS);
}

/* ---------- Demandes d'ajout (catalogue_perso) ---------- */
async function pushRequests(){
  if(!session)return;
  try{
    const db=await familyClient();
    const {data,error}=await db.from('catalogue_perso').select('id,type,nom,statut,donnees');
    if(error)throw error;
    const known=new Map((data||[]).map(row=>[String(row.donnees?.localId||''),row]));
    const inserts=[];
    Object.entries(MISSING_KEYS).forEach(([type,key])=>{
      const local=readJson(key,[])||[];
      const kept=local.filter(item=>{
        const row=known.get(String(item?.id||''));
        // Demande traitée par l'admin (intégrée ou refusée) : elle quitte « À intégrer ».
        return !row||row.statut==='en_attente';
      });
      if(kept.length!==local.length)writeJson(key,kept);
      kept.forEach(item=>{
        if(item?.id&&item?.name&&!known.has(String(item.id)))inserts.push({type:type==='dish'?'plat':'produit',nom:String(item.name).slice(0,80),categorie:item.category||null,donnees:{localId:String(item.id)},appareil:device?.id||null});
      });
    });
    if(inserts.length){const {error:insertError}=await db.from('catalogue_perso').insert(inserts);if(insertError)throw insertError}
  }catch(error){console.warn('courses-family: demandes',error)}
}

/* ---------- Idées et corrections (table retours) ---------- */
const FEEDBACK_TYPES=Object.freeze(['idee','correction']);
async function sendFeedback({type,message,contexte}={}){
  if(!session)throw new Error('Compte famille non connecté');
  const kind=FEEDBACK_TYPES.includes(type)?type:'idee';
  const text=String(message||'').trim().slice(0,1000);
  if(text.length<3)throw new Error('Message trop court');
  const db=await familyClient();
  const extra={...(contexte&&typeof contexte==='object'?contexte:{})};
  if(device?.nom)extra.appareil=String(device.nom).slice(0,60);
  const {error}=await db.from('retours').insert({type:kind,message:text,contexte:extra,appareil:device?.id||null});
  if(error)throw error;
}
async function listFeedback(){
  if(!session)return [];
  const db=await familyClient();
  const {data,error}=await db.from('retours').select('id,type,message,statut,cree_le').order('cree_le',{ascending:false}).limit(10);
  if(error)throw error;
  return data||[];
}

/* ---------- Appareils ---------- */
function storedDevice(){const d=readJson(KEYS.device,null);return d&&d.userId===session?.user?.id&&UUID_RE.test(String(d.id||''))?d:null}
async function registerDevice(name){
  const db=await familyClient();
  const clean=String(name||'').trim().slice(0,60)||'Appareil';
  const {data,error}=await db.from('appareils').insert({nom:clean}).select('id,nom').single();
  if(error)throw error;
  device={id:data.id,nom:data.nom,userId:session.user.id};
  writeJson(KEYS.device,device);
  subscribeDevice();
  return device;
}
async function touchDevice(){
  if(!session||!device)return;
  try{
    const db=await familyClient();
    const {data,error}=await db.from('appareils').select('revoque').eq('id',device.id).maybeSingle();
    // Hors ligne, la lecture échoue : ce n'est pas une révocation, la liste de l'appareil est conservée.
    if(error)return;
    if(!data||data.revoque){await revoked();return}
    await db.from('appareils').update({derniere_activite:new Date().toISOString()}).eq('id',device.id);
  }catch(_){}
}
function subscribeDevice(){
  if(!client||!device||deviceChannel)return;
  deviceChannel=client.channel('famille-appareil')
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'appareils',filter:'id=eq.'+device.id},payload=>{if(payload?.new?.revoque)void revoked()})
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'appareils'},payload=>{if(device?.id&&payload?.old?.id===device.id)void revoked()})
    .subscribe();
}
async function listDevices(){
  const db=await familyClient();
  const {data,error}=await db.from('appareils').select('id,nom,derniere_activite,revoque').eq('revoque',false).order('derniere_activite',{ascending:false});
  if(error)throw error;
  return (data||[]).map(row=>({...row,current:row.id===device?.id}));
}
async function revoked(){
  await signOut();
  document.dispatchEvent(new CustomEvent(REVOKED_EVENT));
}

/* ---------- Session ---------- */
function clearFamilyLocalData(){
  captureCollective();collectiveSync=null;
  // Références de l'ancienne session : comparées à un appareil vidé, elles feraient effacer les données du foyer.
  preferenceSnapshot='';customizationSnapshot='';localDataCleared=true;
  [KEYS.list,KEYS.listSync,KEYS.customizations,KEYS.recipesSync,'courses-added-dishes-v1',...PREFERENCE_KEYS,...Object.values(MISSING_KEYS)].forEach(removeKey);
}
async function startSession(current){
  prepareSession(current);
  await Promise.all([pullPreferences(),pullList()]);
  startRealtime();
  return sessionInfo(current);
}
/* Ouverture locale de la session : rien ici ne dépend du réseau. */
function prepareSession(current){
  listGeneration++;listRevision=0;pushing=null;pushAgain=false;
  session=current;
  const saved=readJson(KEYS.listSync);
  // Une ancienne installation n'a pas encore de point de synchronisation attesté.
  // Sa copie locale n'est pas réinterprétée comme une série de nouveaux ajouts.
  serverRows=new Map((saved?.userId===current.user.id&&Array.isArray(saved.rows)?saved.rows:(readJson(KEYS.list,[])||[]).map(itemToRow)).map(row=>[row.id,row]));
  device=storedDevice();
  loadPurchaseQueue(current.user.id);
  scheduleLocalSync();
}
function sessionInfo(current){
  return {identifier:current.user.email,name:displayName(current.user.email),needsDeviceName:!device};
}
/* Temps réel et tâches de fond, une fois le service famille joignable. */
function startRealtime(){
  subscribeList();
  subscribePreferences();
  if(device){subscribeDevice();void touchDevice()}
  void pushRequests();
  void flushPurchases();void pullPurchases();
}
/* Synchronisation d'une session reprise sans réseau : vérifie la session Supabase,
   envoie les changements faits sur l'appareil, récupère la liste du foyer, puis ouvre le temps réel.
   Relancée au démarrage, au retour du réseau et au retour au premier plan, jamais en boucle. */
let syncing=null;
function syncSession(){
  if(!session)return Promise.resolve(false);
  if(syncing)return syncing;
  const owner=session;
  syncing=(async()=>{
    try{
      const db=await familyClient();
      const {data,error}=await db.auth.getSession();
      if(session!==owner)return false;
      if(!data?.session){
        // Réseau absent ou serveur injoignable : la session et la liste de l'appareil sont conservées.
        if(navigator.onLine===false||error?.name==='AuthRetryableFetchError')return false;
        // Session refusée par Supabase (appareil retiré, compte supprimé) : retour à la connexion.
        await revoked();return false;
      }
      await Promise.all([pullPreferences(),pullList()]);
      if(session!==owner)return false;
      startRealtime();
      return true;
    }catch(error){console.warn('courses-family: synchronisation hors ligne',error);return false}
    finally{syncing=null}
  })();
  return syncing;
}
/* Retour du réseau ou de l'appli au premier plan : session reprise hors ligne d'abord synchronisée. */
function refreshFromNetwork(){
  if(!session)return;
  if(!listChannel){void syncSession();return}
  void touchDevice();void pullList().catch(()=>{});void refreshPreferences();void pushRequests();
  void flushPurchases();void pullPurchases();
}
async function signIn(identifier,password){
  const db=await familyClient();
  const {data,error}=await db.auth.signInWithPassword({email:emailFor(identifier),password:String(password||'')});
  if(error||!data?.session){
    const message=/invalid/i.test(error?.message||'')?'Identifiant ou mot de passe incorrect.':'Connexion au service famille impossible.';
    throw new Error(message);
  }
  clearFamilyLocalData();
  return startSession(data.session);
}
/* Reprise sans mot de passe : la session famille reste ouverte une fois pour toutes. */
/* La liste enregistrée sur l'appareil s'affiche tout de suite, même hors ligne ;
   la session Supabase est vérifiée ensuite, sans bloquer l'ouverture. */
async function resume(){
  const current=storedSession();
  if(!current)return null;
  prepareSession(current);
  void syncSession();
  return sessionInfo(current);
}
/* Utilisateur de la session enregistrée par Supabase (clé KEYS.auth), lu sans réseau. */
function storedSession(){
  const saved=readJson(KEYS.auth,null);
  const user=saved?.user||readJson(KEYS.auth+'-user',null)?.user;
  return saved?.refresh_token&&user?.id?{user}:null;
}
/* ---------- Notifications (abonnements Web Push du foyer) ---------- */
async function saveSubscription(push){
  if(!session)throw new Error('Compte famille non connecté');
  const db=await familyClient();
  const row={endpoint:String(push.endpoint),p256dh:String(push.p256dh),auth:String(push.auth),appareil:device?.id||null};
  const {error}=await db.from('abonnements').upsert(row,{onConflict:'endpoint'});
  if(error)throw new Error('Enregistrement des notifications impossible');
  return true;
}
async function removeSubscription(endpoint){
  if(!session||!endpoint)return false;
  const db=await familyClient();
  const {error}=await db.from('abonnements').delete().eq('endpoint',String(endpoint));
  return !error;
}
/* Appareils abonnés du foyer, avec le nom donné à l'appareil à la connexion. */
async function listSubscriptions(){
  if(!session)return [];
  const db=await familyClient();
  const {data,error}=await db.from('abonnements').select('endpoint,cree_le,appareils(nom)').order('cree_le',{ascending:true});
  if(error)throw new Error('Liste des appareils indisponible');
  return (data||[]).map(row=>({endpoint:String(row.endpoint||''),nom:String(row.appareils?.nom||''),cree_le:row.cree_le||''}));
}
async function countSubscriptions(){
  if(!session)return 0;
  const db=await familyClient();
  const {data,error}=await db.from('abonnements').select('id');
  return error?0:(data||[]).length;
}
async function signOut(){
  listGeneration++;pushing=null;pushAgain=false;
  clearTimeout(localTimer);clearTimeout(pushTimer);
  try{
    const registration=await navigator.serviceWorker?.getRegistration?.();
    const subscription=await registration?.pushManager?.getSubscription?.();
    if(subscription){await removeSubscription(subscription.endpoint);await subscription.unsubscribe()}
  }catch(_){}
  try{if(listChannel)await client?.removeChannel(listChannel)}catch(_){}
  try{if(deviceChannel)await client?.removeChannel(deviceChannel)}catch(_){}
  try{if(preferencesChannel)await client?.removeChannel(preferencesChannel)}catch(_){}
  listChannel=null;deviceChannel=null;preferencesChannel=null;preferencesChannelUser='';
  // Tout le foyer partage ce compte : seule la session de ce téléphone se ferme.
  try{await client?.auth.signOut({scope:'local'})}catch(_){}
  removeKey(KEYS.auth);removeKey(KEYS.device);
  clearFamilyLocalData();
  session=null;device=null;serverRows=new Map();
  purchaseQueue=[];purchaseQueueUser='';
}

document.addEventListener('courses:purchase-settled',event=>{void recordPurchase(event.detail)});
window.addEventListener('courses-missing-requests-change',()=>{void pushRequests()});
document.addEventListener('visibilitychange',()=>{
  if(!session)return;
  if(document.visibilityState==='hidden'){void pushPreferences();void pushList();void flushPurchases()}
  else refreshFromNetwork();
});
window.addEventListener('online',refreshFromNetwork);
window.addEventListener('pagehide',()=>{if(session)void pushPreferences()});

/* ---------- Accès administrateur (écran « Familles ») ---------- */
async function admin(credentials){
  const lib=await loadLibrary();
  if(!adminClient)adminClient=lib.createClient(CONFIG.url,CONFIG.key,{auth:{storageKey:KEYS.adminAuth,persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}});
  const {data:current}=await adminClient.auth.getSession();
  if(!current?.session){
    const {error}=await adminClient.auth.signInWithPassword({email:String(credentials?.email||'').trim().toLowerCase(),password:String(credentials?.password||'')});
    if(error)throw new Error('Compte administrateur du service famille refusé.');
  }
  return adminClient;
}
/* Premier accès « admin » sur un appareil : le mot de passe est vérifié une fois par le compte
   administrateur Supabase, puis ne sert plus qu'au coffre local (le déverrouillage reste hors ligne).
   Erreurs : code 'wrong' (mot de passe refusé), 'busy' (trop d'essais), 'unavailable' (service injoignable). */
async function adminVerify(password,email=CONFIG.adminEmail){
  const fail=(code,message)=>Object.assign(new Error(message),{code});
  let lib;
  try{lib=await loadLibrary()}catch(_){throw fail('unavailable','Service indisponible, réessaie plus tard.')}
  const probe=lib.createClient(CONFIG.url,CONFIG.key,{auth:{storageKey:KEYS.adminAuth+'-verify',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  let result;
  const account=String(email||CONFIG.adminEmail).trim().toLowerCase();
  try{result=await probe.auth.signInWithPassword({email:account,password:String(password||'')})}
  catch(_){throw fail('unavailable','Service indisponible, réessaie plus tard.')}
  const status=Number(result?.error?.status||0);
  if(result?.error){
    if(status===400||status===401||status===403)throw fail('wrong','Mot de passe incorrect.');
    if(status===429)throw fail('busy','Trop de tentatives. Réessaie dans quelques minutes.');
    throw fail('unavailable','Service indisponible, réessaie plus tard.');
  }
  try{await probe.auth.signOut({scope:'local'})}catch(_){}
  return {email:account,password:String(password||'')};
}
async function adminOverview(credentials){
  const db=await admin(credentials);
  const since=new Date(Date.now()-31*864e5).toISOString();
  const [devices,requests,custom,purchases,feedback,errors]=await Promise.all([
    db.from('appareils').select('id,famille,nom,derniere_activite,revoque').eq('revoque',false).order('derniere_activite',{ascending:false}),
    db.from('catalogue_perso').select('id,famille,type,nom,categorie,statut,cree_le').eq('statut','en_attente').order('cree_le',{ascending:false}),
    db.from('personnalisations').select('famille,recette_id,donnees,maj_le'),
    db.from('achats').select('famille,nom,quantite,categorie,coche_le').gte('coche_le',since).order('coche_le',{ascending:false}).limit(2000),
    // Retours (supabase/06-famille.sql) : table absente → aucun retour, le reste de l'écran fonctionne.
    Promise.resolve(db.from('retours').select('id,famille,type,message,contexte,statut,cree_le').eq('statut','nouveau').order('cree_le',{ascending:false}).limit(200)).then(result=>result?.error?{data:[]}:result,()=>({data:[]})),
    // Achats non enregistrés (supabase/12-achats-fiables.sql) : table absente → aucune erreur affichée.
    Promise.resolve(db.from('erreurs_achats').select('id,famille,appareil,nom,raison,detail,coche_le,essais,resolu_le').gte('coche_le',since).order('coche_le',{ascending:false}).limit(500)).then(result=>result?.error?{data:[]}:result,()=>({data:[]}))
  ]);
  const failed=[devices,requests,custom,purchases].find(result=>result.error);
  if(failed)throw failed.error;
  // Liste des foyers (fonction SQL familles(), réservée à l'admin) ; absente → foyers déduits de l'activité.
  const families=await db.rpc('familles').then(result=>result.error?[]:(result.data||[]),()=>[]);
  return {families,devices:devices.data||[],requests:requests.data||[],customizations:custom.data||[],purchases:purchases.data||[],feedback:feedback.data||[],errors:errors.data||[]};
}
async function adminSetRequestStatus(credentials,id,statut){
  const db=await admin(credentials);
  const {error}=await db.from('catalogue_perso').update({statut}).eq('id',id);
  if(error)throw error;
}
async function adminSetFeedbackStatus(credentials,id,statut){
  const db=await admin(credentials);
  const {error}=await db.from('retours').update({statut}).eq('id',id);
  if(error)throw error;
}
/* Décisions du Bureau : autoriser une idée (ou relancer), valider ou refuser un dossier prêt.
   Supabase prévient alors GitHub (supabase/07-bureau.sql). */
const BUREAU_DECISIONS=Object.freeze(['autorise','valide','refuse']);
async function adminSetFeedbackStage(credentials,id,etape){
  if(!BUREAU_DECISIONS.includes(etape))throw new Error('Étape non autorisée');
  const db=await admin(credentials);
  const {error}=await db.from('retours').update({etape}).eq('id',id);
  if(error)throw error;
}
async function adminRevokeDevice(credentials,id){
  const db=await admin(credentials);
  const {error}=await db.from('appareils').update({revoque:true}).eq('id',id);
  if(error)throw error;
}
/* Comptes famille (créer, changer le mot de passe, supprimer) : fonction Edge « familles-admin »,
   seule détentrice de la clé secrète Supabase ; elle vérifie que l'appelant est administrateur. */
async function adminManageFamily(credentials,payload){
  const db=await admin(credentials);
  const {data,error}=await db.functions.invoke('familles-admin',{body:payload});
  if(error){
    let message='Service famille indisponible';
    try{message=(await error.context?.json?.())?.error||message}catch(_){}
    throw new Error(message);
  }
  if(data?.error)throw new Error(data.error);
  return data||{};
}
/* Bureau (Réglages › Administrateur › Bureau) : tous les retours récents, nouveaux et traités, avec la liste des foyers. */
async function adminBureau(credentials){
  const db=await admin(credentials);
  const [feedback,families]=await Promise.all([
    db.from('retours').select('id,famille,type,message,contexte,statut,cree_le,traite_le,etape,agent,etape_le').order('cree_le',{ascending:false}).limit(100),
    db.rpc('familles').then(result=>result.error?[]:(result.data||[]),()=>[])
  ]);
  if(feedback.error)throw feedback.error;
  return {feedback:feedback.data||[],families};
}
/* Nouvelles demandes et retours en direct (temps réel sur catalogue_perso et retours, lisibles par l'admin).
   Un seul canal, partagé par les écrans admin (Familles, Bureau). */
let adminRequestsChannel=null;
const adminRequestListeners=new Set();
function notifyAdminRequests(){adminRequestListeners.forEach(listener=>{try{listener()}catch(_){}})}
async function adminWatchRequests(credentials,onChange){
  const db=await admin(credentials);
  if(typeof onChange==='function')adminRequestListeners.add(onChange);
  if(adminRequestsChannel)return;
  void adminSyncSubscription(db);
  adminRequestsChannel=db.channel('admin-demandes')
    .on('postgres_changes',{event:'*',schema:'public',table:'catalogue_perso'},notifyAdminRequests)
    .on('postgres_changes',{event:'*',schema:'public',table:'retours'},notifyAdminRequests)
    .on('postgres_changes',{event:'*',schema:'public',table:'erreurs_achats'},notifyAdminRequests)
    .subscribe();
}
/* Notifications admin des nouvelles demandes (supabase/08-notifications.sql) : l'abonnement Web Push
   de cet iPhone (clé admin, enregistrée dans Home Assistant) est recopié dans abonnements_admin,
   lisible par le seul serveur ; la clé privée reste dans les secrets GitHub. */
function base64Url(buffer){
  if(!buffer)return '';
  const bytes=new Uint8Array(buffer);let text='';
  bytes.forEach(byte=>{text+=String.fromCharCode(byte)});
  return btoa(text).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function adminSyncSubscription(db){
  try{
    const registration=await navigator.serviceWorker?.getRegistration?.();
    const subscription=await registration?.pushManager?.getSubscription?.();
    if(!subscription)return false;
    const keys=subscription.toJSON()?.keys||{};
    const row={endpoint:String(subscription.endpoint||''),p256dh:String(keys.p256dh||''),auth:String(keys.auth||''),
      public_key:base64Url(subscription.options?.applicationServerKey)};
    if(!row.endpoint||!row.p256dh||!row.auth||row.public_key.length<80)return false;
    const {error}=await db.from('abonnements_admin').upsert(row,{onConflict:'endpoint'});
    return !error;
  }catch(_){return false}
}
async function adminForgetSubscription(endpoint){
  try{
    if(!adminClient||!endpoint)return false;
    const {data}=await adminClient.auth.getSession();
    if(!data?.session)return false;
    const {error}=await adminClient.from('abonnements_admin').delete().eq('endpoint',String(endpoint));
    return !error;
  }catch(_){return false}
}
async function adminSignOut(){
  try{if(adminRequestsChannel)await adminClient?.removeChannel(adminRequestsChannel)}catch(_){}
  adminRequestsChannel=null;
  adminRequestListeners.clear();
  try{await adminClient?.auth.signOut({scope:'local'})}catch(_){}
}

const api=Object.freeze({
  config:CONFIG,
  events:Object.freeze({list:LIST_EVENT,revoked:REVOKED_EVENT}),
  emailFor,displayName,ensureUuids,rowToItem,itemToRow,customizationPayload,splitCustomizations,
  signIn,resume,signOut,listChanged,pushList,refreshList:pullList,refreshPurchases:pullPurchases,collectiveNeedsChanged,
  registerDevice,listDevices,touchDevice,
  saveSubscription,removeSubscription,countSubscriptions,listSubscriptions,
  sendFeedback,listFeedback,
  isActive:()=>!!session,
  currentName:()=>displayName(session?.user?.email||''),
  adminVerify,adminOverview,adminBureau,adminSetRequestStatus,adminSetFeedbackStatus,adminSetFeedbackStage,adminRevokeDevice,adminManageFamily,adminWatchRequests,adminForgetSubscription,adminSignOut
});
Object.defineProperty(window,'COURSES_FAMILY',{value:api,configurable:false,enumerable:false,writable:false});
})();
