import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {installSharedTodo} from './shared-todo-harness.mjs';

/* Préférences d'affichage liées au compte : Home Assistant pour l'administrateur, Supabase pour les foyers. */
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const service=read('js/core/preferences-service.js');
const app=read('js/core/app.js');
const family=read('js/family/family-service.js');
const PREFIX='courses-account-preferences-v1:';
const KEY='courses-preferences-v1';
const AT_KEY='courses-preferences-updated-at-v1';
const plain=value=>JSON.parse(JSON.stringify(value));

function memoryStorage(initial={}){
  const values=new Map(Object.entries(initial));
  return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function withService(context){
  const events=[];
  class CustomEvent{constructor(type,init){this.type=type;this.detail=init?.detail}}
  context.window={...(context.window||{}),dispatchEvent:event=>events.push(event)};
  context.CustomEvent=CustomEvent;
  vm.createContext(context);
  vm.runInContext(service,context);
  return events;
}

test('service : un enregistrement local est horodaté, une version reçue garde le sien et prévient l’app',()=>{
  const localStorage=memoryStorage();
  const context={localStorage};
  const events=withService(context);
  const prefs=context.window.COURSES_PREFERENCES;
  assert.equal(prefs.updatedAt(),0);
  prefs.write({listSort:'category'});
  assert.ok(prefs.updatedAt()>0);
  assert.equal(events.length,0,'un enregistrement local ne relance pas l’affichage');
  prefs.adopt({listSort:'alpha',hideAdded:true},1234);
  assert.equal(prefs.updatedAt(),1234);
  assert.deepEqual(plain(prefs.read()),{listSort:'alpha',startView:'list',hideAdded:true,smartFavorites:true});
  assert.equal(events.length,1);
  assert.equal(events[0].type,'courses:preferences-changed');
  prefs.adopt({listSort:'alpha',hideAdded:true});
  assert.equal(events.length,1,'version identique : aucun nouvel affichage');
  assert.equal(prefs.updatedAt(),1234,'sans horodatage, le précédent est conservé');
});

function haHarness({items=[],stored={},connected=true}={}){
  const a=app.indexOf('function usageSave()');
  const b=app.indexOf('// Repère « À racheter »',a);
  const rows=items.map(row=>({...row}));
  const calls=[];
  const client={
    isConnected:()=>connected,
    getStates:async()=>[{entity_id:'todo.courses_demandes',state:String(rows.length)}],
    subscribeMissingTodo:async(entity,cb)=>{client.onEvent=cb},
    request:async()=>({items:rows.map(row=>({...row}))}),
    callService:async(domain,service,data)=>{
      calls.push([service,data]);
      if(service==='add_item')rows.push({uid:'new-'+rows.length,summary:data.item,status:'needs_action',description:data.description});
      if(service==='update_item'){rows.find(r=>r.uid===data.item).description=data.description}
      if(service==='remove_item')rows.splice(rows.findIndex(r=>r.uid===data.item),1);
    }
  };
  const localStorage=memoryStorage(stored);
  const context={localStorage,window:{COURSES_HA_CLIENT:client,COURSES_REPURCHASE_SOON:{suggestions:()=>[]}}};
  const events=withService(context);
  context.window.COURSES_HA_CLIENT=client;
  Object.assign(context,{state:{usage:{},preferences:{smartFavorites:true},category:'Ma liste'},norm:String,unique:list=>[...new Set(list)],FAVORITES:[],
    BY_NAME:new Map(),STORAGE:{usage:'courses-external-usage-v1'},
    loadJson:(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch(_){return fallback}},
    saveJson:(key,value)=>localStorage.setItem(key,JSON.stringify(value)),
    secureRandomToken:length=>'ab'.repeat(length),renderProducts(){},console});
  installSharedTodo(context.window);
  vm.runInContext('const PREFERENCES=window.COURSES_PREFERENCES;'+app.slice(a,b)+';this.api={connectFavoritesShared,requestFavoritesSync};',context);
  return {api:context.api,prefs:context.window.COURSES_PREFERENCES,rows,calls,events,client,localStorage};
}
const prefsRow=(uid,at,prefs)=>({uid,summary:'Préférences',status:'needs_action',description:PREFIX+JSON.stringify({v:1,at,prefs})});
const tick=()=>new Promise(r=>setTimeout(r,0));

test('admin : des préférences enregistrées sont publiées une fois dans Home Assistant, sans écho',async()=>{
  const h=haHarness({stored:{[KEY]:JSON.stringify({listSort:'category',startView:'catalog',hideAdded:false,smartFavorites:true}),[AT_KEY]:'500'}});
  assert.equal(await h.api.connectFavoritesShared({newConnection:true}),true);
  const adds=h.calls.filter(c=>c[0]==='add_item');
  assert.equal(adds.length,1);
  assert.equal(adds[0][1].entity_id,'todo.courses_demandes');
  assert.equal(adds[0][1].item,'Préférences');
  assert.deepEqual(JSON.parse(adds[0][1].description.slice(PREFIX.length)),{v:1,at:500,prefs:{listSort:'category',startView:'catalog',hideAdded:false,smartFavorites:true}});
  await h.client.onEvent({});await tick();
  assert.equal(h.calls.filter(c=>c[0]==='add_item'||c[0]==='update_item').length,1);
});

test('admin : un appareil qui n’a jamais enregistré ses préférences ne publie rien et reprend celles du compte',async()=>{
  const empty=haHarness({stored:{[KEY]:JSON.stringify({listSort:'alpha'})}});
  await empty.api.connectFavoritesShared({newConnection:true});
  assert.equal(empty.calls.length,0);
  const h=haHarness({items:[prefsRow('p1',900,{listSort:'category',hideAdded:true})]});
  await h.api.connectFavoritesShared({newConnection:true});
  assert.deepEqual(plain(h.prefs.read()),{listSort:'category',startView:'list',hideAdded:true,smartFavorites:true});
  assert.equal(h.prefs.updatedAt(),900);
  assert.equal(h.events.length,1);
  assert.equal(h.calls.length,0,'la version reçue n’est pas renvoyée');
});

test('admin : la version la plus récente l’emporte et les doublons sont retirés',async()=>{
  const newer=haHarness({items:[prefsRow('p1',100,{listSort:'alpha'})],stored:{[KEY]:JSON.stringify({listSort:'category'}),[AT_KEY]:'200'}});
  await newer.api.connectFavoritesShared({newConnection:true});
  const updates=newer.calls.filter(c=>c[0]==='update_item');
  assert.equal(updates.length,1);
  assert.equal(updates[0][1].item,'p1');
  assert.equal(JSON.parse(updates[0][1].description.slice(PREFIX.length)).prefs.listSort,'category');
  assert.equal(newer.events.length,0);

  const older=haHarness({items:[prefsRow('p1',300,{listSort:'alpha'}),prefsRow('p2',100,{listSort:'added'})],stored:{[KEY]:JSON.stringify({listSort:'category'}),[AT_KEY]:'200'}});
  await older.api.connectFavoritesShared({newConnection:true});
  assert.equal(older.prefs.read().listSort,'alpha');
  assert.deepEqual(older.calls.map(c=>[c[0],c[1].item]),[['remove_item','p2']]);
});

test('admin : une donnée invalide de Home Assistant est ignorée',async()=>{
  const h=haHarness({items:[{uid:'x',summary:'Préférences',status:'needs_action',description:PREFIX+'{casse'},{uid:'y',summary:'Préférences',status:'needs_action',description:PREFIX+JSON.stringify({v:2,at:9,prefs:{}})}]});
  await h.api.connectFavoritesShared({newConnection:true});
  assert.deepEqual(plain(h.prefs.read()),{listSort:'added',startView:'list',hideAdded:false,smartFavorites:true});
  assert.equal(h.calls.length,0);
});

test('admin : enregistrer les préférences relance la synchronisation partagée',()=>{
  const start=app.indexOf('function savePreferencesSettings()');
  const end=app.indexOf('function openSettings()',start);
  assert.match(app.slice(start,end),/persistPreferences\(\);\s*void requestFavoritesSync\(\)/);
  assert.match(app,/window\.addEventListener\(PREFERENCES\.changedEvent,/);
});

function familyHarness({local={},server={}}={}){
  const block=family.slice(family.indexOf('function applyDisplayPreferences('),family.indexOf('function scheduleLocalSync(){'));
  const localStorage=memoryStorage(local);
  let row={donnees:plain(server),maj_le:'t0'},maj=0;
  const context={localStorage};
  const events=withService(context);
  // v1007 : l'envoi passe par l'écriture conditionnelle sur la date lue (update … eq('maj_le', lue)), d'où update/eq/insert.
  const db={from(table){
    if(table==='preferences'){
      let op='select',payload=null;const filters={};
      const q={
        select(){return q},eq(k,v){filters[k]=v;return q},
        update(value){op='update';payload=value;return q},insert(value){op='insert';payload=value;return q},
        async maybeSingle(){
          if(op==='update'){if(filters.maj_le!==row.maj_le)return {data:null,error:null};row={donnees:plain(payload.donnees),maj_le:'t'+(++maj)}}
          if(op==='insert')row={donnees:plain(payload.donnees),maj_le:'t'+(++maj)};
          return {data:plain(row),error:null};
        },
        async upsert(value){row={donnees:plain(value.donnees),maj_le:'t'+(++maj)};return {}}
      };
      return q;
    }
    return {select:async()=>({data:[]})};
  }};
  Object.assign(context,{console:{warn(){}},document:{dispatchEvent(){}},session:{user:{id:'foyer'}},client:null,preferencesChannel:null,
    PREFERENCE_KEYS:[KEY,'courses-dish-favorites-v1'],KEYS:{customizations:'custom',needs:'needs'},
    preferenceSnapshot:'',customizationSnapshot:'',familyClient:async()=>db,
    readJson:(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch(_){return fallback}},
    writeJson:(key,value)=>{localStorage.setItem(key,JSON.stringify(value));return true},removeKey:key=>localStorage.removeItem(key)});
  vm.runInContext('function stableJson(v){return JSON.stringify(v)}function splitCustomizations(){return {custom:{},needs:{}}}function localCustomizationPayload(){return {}}'+block+';this.api={pullPreferences,pushPreferences,receivePreferences,refreshPreferences};',context);
  return {api:context.api,prefs:context.window.COURSES_PREFERENCES,events,localStorage,server:()=>row.donnees,context};
}

test('famille : les préférences du foyer s’appliquent dès leur téléchargement, sans attendre un relancement',async()=>{
  const h=familyHarness({server:{[KEY]:JSON.stringify({listSort:'category'}),'courses-dish-favorites-v1':'["Ratatouille"]'}});
  await h.api.pullPreferences();
  assert.equal(h.prefs.read().listSort,'category');
  assert.equal(h.events.length,1);
  assert.equal(h.localStorage.getItem('courses-dish-favorites-v1'),'["Ratatouille"]');
});

test('famille : un changement d’un autre téléphone s’applique en direct, sauf modification locale en attente',async()=>{
  const h=familyHarness({server:{[KEY]:JSON.stringify({listSort:'added'})}});
  await h.api.pullPreferences();
  h.api.receivePreferences({[KEY]:JSON.stringify({listSort:'alpha',hideAdded:true})});
  assert.equal(h.prefs.read().listSort,'alpha');
  await h.api.pushPreferences();
  assert.equal(JSON.parse(h.server()[KEY]).listSort,'added','la version reçue n’est pas renvoyée');
  h.prefs.write({listSort:'category'});
  h.api.receivePreferences({[KEY]:JSON.stringify({listSort:'added'})});
  assert.equal(h.prefs.read().listSort,'category','la modification locale part juste après');
  await h.api.pushPreferences();
  assert.equal(JSON.parse(h.server()[KEY]).listSort,'category');
});

test('famille : abonnement temps réel limité au foyer, relecture au retour au premier plan, fermeture à la déconnexion',()=>{
  assert.match(family,/channel\('famille-preferences'\)[\s\S]*?table:'preferences',filter:'famille=eq\.'\+session\.user\.id/);
  assert.match(family,/subscribeList\(\);\s*subscribePreferences\(\);/);
  assert.match(family,/void refreshPreferences\(\)/);
  assert.match(family,/removeChannel\(preferencesChannel\)/);
  const sql=read('supabase/09-preferences.sql');
  assert.match(sql,/alter publication supabase_realtime add table public\.preferences/);
  assert.doesNotMatch(family,/setInterval/);
});
