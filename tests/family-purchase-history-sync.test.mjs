import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {family,serverFixture,read} from './fixtures/family-preferences-harness.mjs';

// Historique des courses d'un compte famille : il voyage dans les préférences (clé ci-dessous).
const KEY='courses-purchase-intelligence-v1';
const purchase=(id,at,extra={})=>({id,at,firstAt:at,qty:1,household:2,...extra});
const history=(purchases,products={})=>JSON.stringify({version:3,purchases,feedback:{},consumptions:{},products,household:2,updatedAt:1});
const names=raw=>Object.values(JSON.parse(raw).purchases).flat().map(event=>event.id).sort();
const bulky=()=>Object.fromEntries(Array.from({length:400},(_,i)=>['produit '+i,{days:12,factor:.8,lastAt:1,notes:'x'.repeat(300)}]));

test('famille : les achats d un appareil partent sans les calculs de suggestions, refaits localement',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);
  a.server.donnees={[KEY]:history({beurre:[purchase('p-1',1000)]})};
  await a.api.pullPreferences();
  a.store.set(KEY,history({beurre:[purchase('p-1',1000)],sucre:[purchase('p-2',2000)],lait:[purchase('p-3',2100)]},bulky()));
  assert.equal(await a.api.pushPreferences(),true);
  const sent=JSON.parse(a.server.donnees[KEY]);
  assert.deepEqual(sent.products,{});
  assert.deepEqual(names(a.server.donnees[KEY]),['p-1','p-2','p-3']);
  assert.ok(a.server.donnees[KEY].length<2000,'préférences allégées');
});

test('famille : deux téléphones du foyer cumulent leurs achats au lieu de s écraser',async()=>{
  const shared=serverFixture(),a=family(undefined,shared),b=family(undefined,shared);
  a.server.donnees={[KEY]:history({beurre:[purchase('p-1',1000)]})};
  await a.api.pullPreferences();await b.api.pullPreferences();
  a.store.set(KEY,history({beurre:[purchase('p-1',1000)],sucre:[purchase('p-2',2000)]}));
  b.store.set(KEY,history({beurre:[purchase('p-1',1000)],lait:[purchase('p-3',3000)]}));
  assert.equal(await a.api.pushPreferences(),true);
  assert.equal(await b.api.pushPreferences(),true);
  assert.deepEqual(names(a.server.donnees[KEY]),['p-1','p-2','p-3']);
});

test('famille : à l ouverture, les achats pas encore envoyés restent sur l appareil et rejoignent ceux du foyer',async()=>{
  const shared=serverFixture(),store=new Map();
  store.set(KEY,history({sucre:[purchase('p-2',2000)],lait:[purchase('p-3',2100)]}));
  const a=family(undefined,shared,'qa',store);
  a.server.donnees={[KEY]:history({beurre:[purchase('p-1',1000)]})};
  await a.api.pullPreferences();
  assert.deepEqual(names(store.get(KEY)),['p-1','p-2','p-3']);
  assert.equal(await a.api.pushPreferences(),true);
  assert.deepEqual(names(a.server.donnees[KEY]),['p-1','p-2','p-3']);
});

test('famille : une course fusionnée garde le choix le plus récent entre appareils',async()=>{
  const shared=serverFixture(),store=new Map();
  store.set(KEY,history({sucre:[purchase('p-2',2000,{trip:1000,tripAt:9000})]}));
  const a=family(undefined,shared,'qa',store);
  a.server.donnees={[KEY]:history({sucre:[purchase('p-2',2000,{trip:0,tripAt:5000})]})};
  await a.api.pullPreferences();
  assert.equal(JSON.parse(store.get(KEY)).purchases.sucre[0].tripAt,9000);
});

test('famille : le module d historique se recharge quand les achats du foyer arrivent',()=>{
  const intelligence=read('js/catalog/purchase-intelligence.js'),service=read('js/family/family-service.js');
  assert.match(service,/dispatchEvent\(new CustomEvent\('courses:family-purchase-history-pulled'\)\)/);
  // v1029 : l'écouteur reçoit aussi les achats du serveur (event.detail.purchases) après le rechargement.
  assert.match(intelligence,/addEventListener\('courses:family-purchase-history-pulled',event=>\{\s*state=readState\(\)/);
});

test('famille : à l ouverture, l historique demande les achats du serveur une fois à l écoute',()=>{
  const source=read('js/catalog/purchase-intelligence.js');
  const init=source.slice(source.indexOf('function init(){'),source.indexOf("if(document.readyState==='loading')"));
  const steps=[],step=name=>()=>{steps.push(name)};
  const context={navigator:{},HISTORY_DAYS:400,SHARED_TODO:{connected:()=>false},warmTripIcons:step('icones'),connectShared:step('partage'),isEnabled(){},setEnabled(){},
    bindHistoryEvents:step('ecoute'),window:{COURSES_FAMILY:{refreshPurchases:step('achats')}}};
  for(const name of ['prune','rebuild','writeState','styles','installPreferenceToggle','installTrips','bindDishEvents','bindHousehold'])context[name]=()=>{};
  vm.runInNewContext(init+'\ninit();',context);
  assert.ok(steps.includes('ecoute')&&steps.includes('achats'));
  assert.ok(steps.indexOf('ecoute')<steps.indexOf('achats'),'une demande avant l écoute serait perdue');
});

test('famille : une seule lecture des achats à la fois, reçue par l historique',async()=>{
  const source=read('js/family/family-service.js');
  const block=source.slice(source.indexOf('let purchasesPulling=null;'),source.indexOf('function subscribeList(){'));
  let reads=0;const events=[],rows=[{id:'a',nom:'Lait'}];
  const query={select:()=>query,gte:()=>query,order:()=>query,limit:async()=>{reads++;return {data:rows,error:null}}};
  const context={session:{user:{id:'qa'}},PURCHASE_HISTORY_DAYS:400,familyClient:async()=>({from:()=>query}),
    document:{dispatchEvent:event=>events.push(event)},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail}}};
  vm.runInNewContext(block+';this.pull=pullPurchases;',context);
  assert.deepEqual(await Promise.all([context.pull(),context.pull()]),[true,true]);
  assert.equal(reads,1);
  assert.equal(events.length,1);
  assert.equal(events[0].detail.purchases,rows);
  await context.pull();
  assert.equal(reads,2,'une nouvelle lecture reste possible ensuite');
  context.session=null;
  assert.equal(await context.pull(),false);
});

test('famille : reconnexion pendant une coupure, le journal du foyer reste sur le serveur',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);
  a.server.donnees={[KEY]:history({beurre:[purchase('p-1',1000)]}),'courses-dish-favorites-v1':'["Tarte"]'};
  await a.api.pullPreferences();
  a.api.clearFamilyLocalData();
  shared.error={message:'coupure'};
  await assert.rejects(async()=>{await a.api.pullPreferences()});
  shared.error=null;
  assert.equal(await a.api.pushPreferences(),false,'rien ne part avant la relecture du foyer');
  assert.deepEqual(names(a.server.donnees[KEY]),['p-1']);
  assert.equal(a.server.donnees['courses-dish-favorites-v1'],'["Tarte"]');
  await a.api.pullPreferences();
  assert.deepEqual(names(a.store.get(KEY)),['p-1']);
  a.store.set(KEY,history({beurre:[purchase('p-1',1000)],lait:[purchase('p-2',2000)]}));
  assert.equal(await a.api.pushPreferences(),true,'les envois reprennent');
  assert.deepEqual(names(a.server.donnees[KEY]),['p-1','p-2']);
});
