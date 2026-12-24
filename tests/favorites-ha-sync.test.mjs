import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {installSharedTodo} from './shared-todo-harness.mjs';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const PREFIX='courses-favorites-v1:';

function harness({usage={},items=[],remote={},family=false,demo=false,connected=true}={}){
  const a=app.indexOf('function usageSave()');
  const b=app.indexOf('// Repère « À racheter »',a);
  const storage=new Map([['courses-favorites-remote-v1',JSON.stringify(remote)]]);
  const calls=[];
  const rows=items.map(row=>({...row}));
  const client={
    isConnected:()=>connected,
    getStates:async()=>[{entity_id:'todo.courses_demandes',state:String(rows.length)}],
    subscribeMissingTodo:async(entity,cb)=>{calls.push(['subscribe',entity]);client.onEvent=cb},
    request:async payload=>{calls.push(['list',payload.entity_id]);return {items:rows.map(row=>({...row}))}},
    callService:async(domain,service,data)=>{
      calls.push([service,data]);
      if(service==='add_item')rows.push({uid:'new-'+rows.length,summary:data.item,status:'needs_action',description:data.description});
      if(service==='update_item'){const row=rows.find(r=>r.uid===data.item);row.description=data.description}
      if(service==='remove_item')rows.splice(rows.findIndex(r=>r.uid===data.item),1);
    }
  };
  const products=['Carottes','Riz','Pain','Lait'].map(name=>({name}));
  const state={usage,preferences:{smartFavorites:true},family,demo,category:'Favoris'};
  let renders=0;
  const context={state,norm:String,unique:list=>[...new Set(list)],FAVORITES:['Pain'],
    BY_NAME:new Map(products.map(p=>[p.name,p])),
    STORAGE:{usage:'courses-external-usage-v1'},
    localStorage:{getItem:key=>storage.has(key)?storage.get(key):null,setItem:(key,value)=>storage.set(key,String(value))},
    loadJson:(key,fallback)=>{try{return JSON.parse(storage.get(key)||'null')??fallback}catch(_){return fallback}},
    saveJson:(key,value)=>storage.set(key,JSON.stringify(value)),
    secureRandomToken:length=>'ab'.repeat(length),
    renderProducts:()=>{renders++},
    // Préférences du compte (même passage Home Assistant) : jamais enregistrées ici, rien à publier.
    PREFERENCES:{updatedAt:()=>0,read:()=>({}),normalize:value=>value,adopt(){}},
    console,JSON,Object,Math,Number,String,Array,Date,Set,Map,Error,
    window:{COURSES_HA_CLIENT:client,COURSES_REPURCHASE_SOON:{suggestions:()=>[]}}};
  installSharedTodo(context.window);
  vm.runInNewContext(app.slice(a,b)+';this.api={recordUsage,favorites,connectFavoritesShared,favoritesDeviceId};',context);
  return {api:context.api,state,rows,calls,storage,client,renders:()=>renders};
}
const own='ab'.repeat(12);
const other='cd'.repeat(12);
const row=(uid,device,counts)=>({uid,summary:'Favoris : '+device.slice(0,8),status:'needs_action',description:PREFIX+JSON.stringify({v:1,device,counts})});

test('migration : les favoris manuels locaux sont publiés une seule fois dans Home Assistant',async()=>{
  const h=harness({usage:{Riz:{count:5,lastAt:1,manualCount:3,manualLastAt:10},Carottes:{count:12,lastAt:2}}});
  assert.equal(await h.api.connectFavoritesShared({newConnection:true}),true);
  const adds=h.calls.filter(c=>c[0]==='add_item');
  assert.equal(adds.length,1);
  const payload=JSON.parse(adds[0][1].description.slice(PREFIX.length));
  // Les anciens compteurs sans origine manuelle ne sont jamais publiés.
  assert.deepEqual(payload,{v:1,device:own,counts:{Riz:{n:3,at:10}}});
  assert.equal(adds[0][1].entity_id,'todo.courses_demandes');
  await h.client.onEvent({});
  await new Promise(r=>setTimeout(r,0));
  assert.equal(h.calls.filter(c=>c[0]==='add_item'||c[0]==='update_item').length,1);
});

test('changement d’appareil : les favoris des autres appareils sont cumulés',async()=>{
  const h=harness({usage:{Pain:{manualCount:1,manualLastAt:5}},items:[row('o1',other,{Riz:{n:4,at:20},Lait:{n:1,at:3},Inconnu:{n:9,at:1}})]});
  await h.api.connectFavoritesShared({newConnection:true});
  assert.deepEqual(Array.from(h.api.favorites(),p=>p.name),['Riz','Pain','Lait']);
  assert.ok(h.renders()>0);
  // Cache hors ligne : seuls les produits du catalogue sont conservés.
  assert.deepEqual(JSON.parse(h.storage.get('courses-favorites-remote-v1')),{[other]:{Riz:{n:4,at:20},Lait:{n:1,at:3}}});
});

test('un ajout manuel met à jour l’article de cet appareil, sans toucher aux autres',async()=>{
  const h=harness({items:[row('mine',own,{Riz:{n:1,at:1}}),row('o1',other,{Riz:{n:2,at:2}})],usage:{Riz:{manualCount:1,manualLastAt:1}}});
  await h.api.connectFavoritesShared({newConnection:true});
  h.api.recordUsage('Pain');
  await new Promise(r=>setTimeout(r,0));await new Promise(r=>setTimeout(r,0));
  const updates=h.calls.filter(c=>c[0]==='update_item');
  assert.equal(updates.length,1);
  assert.equal(updates[0][1].item,'mine');
  assert.deepEqual(Object.keys(JSON.parse(updates[0][1].description.slice(PREFIX.length)).counts).sort(),['Pain','Riz']);
  assert.equal(h.rows.find(r=>r.uid==='o1').description,row('o1',other,{Riz:{n:2,at:2}}).description);
});

test('reprise : un compteur déjà publié par cet appareil ne recule pas',async()=>{
  const h=harness({items:[row('mine',own,{Riz:{n:6,at:30}})]});
  await h.api.connectFavoritesShared({newConnection:true});
  assert.equal(h.state.usage.Riz.manualCount,6);
  assert.equal(h.calls.filter(c=>c[0]==='update_item'||c[0]==='add_item').length,0);
});

test('mode famille, mode test et hors ligne : rien n’est lu ni écrit dans Home Assistant',async()=>{
  for(const options of [{family:true,connected:false},{demo:true,connected:false},{connected:false}]){
    const h=harness({...options,usage:{Riz:{manualCount:2,manualLastAt:1}},remote:{[other]:{Lait:{n:9,at:1}}}});
    assert.equal(await h.api.connectFavoritesShared({newConnection:true}),false);
    h.api.recordUsage('Pain');
    assert.equal(h.calls.length,0);
    const names=Array.from(h.api.favorites(),p=>p.name);
    // Le cache HA n'est jamais mélangé aux favoris famille ou test.
    assert.equal(names.includes('Lait'),!options.family&&!options.demo);
  }
});

test('la synchro est branchée sur la connexion WebSocket et le cache est oublié avec le compte',()=>{
  assert.match(app,/SHARED_TODO\.newConnection\(\);[\s\S]*?void connectFavoritesShared\(\);/);
  assert.match(app,/deleteKey\(FAVORITES_REMOTE_KEY\)/);
  assert.equal(/setInterval\([^)]*Favorites/i.test(app),false);
});
