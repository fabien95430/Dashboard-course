import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {COURSES_TEXT} from './courses-text.mjs';
import test from 'node:test';

// v1029 : un article coché d'un compte famille ne quitte plus la liste du serveur sans son achat.
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=read('js/family/family-service.js');
const block=source.slice(source.indexOf('function rowToItem('),source.indexOf('function subscribeList(){'));
const plain=value=>JSON.parse(JSON.stringify(value));
const milk={id:'11111111-1111-4111-8111-111111111111',nom:'Lait',coche:false,description:null,ordre:0};
const bread={id:'22222222-2222-4222-8222-222222222222',nom:'Pain',coche:false,description:null,ordre:1};
const BUY='33333333-3333-4333-8333-333333333333';

function family({initial=[milk,bread],storageFull=false}={}){
  let remote=plain(initial),online=true,refuse=0;
  const achats=[],erreurs=new Map(),calls=[];
  const store=new Map([['list',initial.map(row=>({uid:row.id,summary:row.nom,status:'needs_action'}))]]);
  const offline=()=>({error:Object.assign(new Error('Failed to fetch'),{name:'TypeError'})});
  const db={from(table){return {
    select(){return {order(){return {async order(){if(!online)return offline();return {data:plain(remote)}}}},async in(key,ids){if(!online)return offline();return {data:plain(remote.filter(row=>ids.includes(row[key])).map(row=>({id:row.id})))}}}},
    async upsert(rows,options){
      if(!online)return offline();
      calls.push([table,options]);
      if(table==='achats'){
        if(refuse>0){refuse--;return {error:{message:'refus de test',code:'42501'}}}
        for(const row of [].concat(plain(rows)))if(!achats.some(item=>item.id===row.id))achats.push(row);
        return {};
      }
      if(table==='erreurs_achats'){const row=plain(rows);erreurs.set(row.id,{...erreurs.get(row.id),...row});return {}}
      for(const row of plain(rows)){const index=remote.findIndex(item=>item.id===row.id);if(index<0)remote.push(row);else remote[index]=row}
      return {};
    },
    delete(){return {async in(key,ids){if(!online)return offline();remote=remote.filter(row=>!ids.includes(row.id));return {}}}}
  }}};
  const context={console:{warn(){}},navigator:{onLine:true},session:{user:{id:'qa-a'}},device:{id:'44444444-4444-4444-8444-444444444444'},
    KEYS:{list:'list',listSync:'sync'},LIST_EVENT:'list-updated',
    serverRows:new Map(initial.map(row=>[row.id,plain(row)])),listRevision:0,listGeneration:1,pushing:null,pushAgain:false,pushTimer:0,
    UUID_RE:/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,uuid:()=>crypto.randomUUID(),familyClient:async()=>db,
    readJson:(key,fallback=null)=>store.has(key)?plain(store.get(key)):fallback,
    writeJson:(key,value)=>{if(storageFull&&key.startsWith('courses-family-purchase-queue'))return false;store.set(key,plain(value));return true},
    removeKey:key=>store.delete(key),
    document:{dispatchEvent(){}},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail}},setTimeout:()=>0,clearTimeout(){}};
  vm.createContext(context);
  vm.runInContext(block+';this.api={pullList,pushList,recordPurchase,flushPurchases,pendingPurchaseUids,queue:()=>purchaseQueue};',context);
  // Coché dans Ma liste (js/core/app.js) : achat publié, puis article retiré de la liste de l'appareil.
  const check=(row,id=BUY)=>{
    context.api.recordPurchase({id,name:row.nom,quantity:1,amount:'',at:Date.now()-1000,uids:[row.id]});
    store.set('list',store.get('list').filter(item=>item.uid!==row.id));
  };
  return {context,store,api:context.api,achats,erreurs,calls,check,remote:()=>plain(remote),
    setOnline(value){online=value;context.navigator.onLine=value},refuse(n){refuse=n},setRemote(rows){remote=plain(rows)}};
}

test('famille : coché hors ligne, l article reste sur le serveur tant que son achat n est pas arrivé',async()=>{
  const f=family();f.setOnline(false);
  f.check(milk);
  assert.equal(await f.api.flushPurchases(),false,'hors ligne : l achat attend');
  assert.equal(f.api.queue().length,1);
  assert.equal(f.api.queue()[0].raison,'','une simple attente de réseau n est pas une erreur');
  f.setOnline(true);
  // Une synchronisation de la liste avant l achat ne doit pas effacer l article coché.
  await f.api.pushList();
  assert.deepEqual(f.remote().map(row=>row.nom),['Lait','Pain'],'l article coché attend son achat');
  assert.equal(await f.api.flushPurchases(),true);
  assert.deepEqual(f.achats.map(row=>[row.id,row.nom]),[[BUY,'Lait']],'achat enregistré avec l identifiant du coché');
  assert.deepEqual(f.remote().map(row=>row.nom),['Pain'],'puis l article quitte la liste du foyer');
  assert.equal(f.api.queue().length,0);
  assert.equal(f.erreurs.size,0);
  assert.equal(f.store.has('courses-family-purchase-queue-v1:qa-a'),false);
});

test('famille : un renvoi après une coupure ne crée jamais deux achats',async()=>{
  const f=family();
  f.check(milk);
  await f.api.flushPurchases();
  f.api.recordPurchase({id:BUY,name:'Lait',quantity:1,at:Date.now(),uids:[milk.id]});
  await f.api.flushPurchases();
  assert.equal(f.achats.length,1);
  const call=f.calls.find(([table])=>table==='achats');
  assert.deepEqual(plain(call[1]),{onConflict:'id',ignoreDuplicates:true});
});

test('famille : mémoire pleine, l achat part quand même et l erreur résolue est signalée à l admin',async()=>{
  const f=family({storageFull:true});f.setOnline(false);
  f.check(milk);
  assert.equal(f.api.queue()[0].raison,'memoire','l achat reste en mémoire de l appli');
  f.setOnline(true);
  assert.equal(await f.api.flushPurchases(),true);
  assert.equal(f.achats.length,1);
  const error=f.erreurs.get(BUY);
  assert.equal(error.raison,'memoire');
  assert.equal(error.nom,'Lait');
  assert.ok(error.resolu_le,'achat finalement arrivé : erreur résolue');
});

test('famille : un refus du serveur est signalé, puis l article n attend plus après 3 refus',async()=>{
  const f=family();f.refuse(3);
  f.check(milk);
  await f.api.flushPurchases();
  const first=f.erreurs.get(BUY);
  assert.equal(first.raison,'serveur');
  assert.equal(first.resolu_le,null,'achat non enregistré : erreur ouverte');
  assert.ok(f.api.pendingPurchaseUids().has(milk.id));
  await f.api.flushPurchases();await f.api.flushPurchases();
  assert.equal(f.api.pendingPurchaseUids().has(milk.id),false,'la liste du foyer n est pas bloquée indéfiniment');
  assert.equal(f.api.queue().length,1,'l achat reste en attente');
  await f.api.flushPurchases();
  assert.equal(f.achats.length,1);
  assert.ok(f.erreurs.get(BUY).resolu_le);
});

test('famille : un article coché ici mais supprimé ailleurs garde son achat',async()=>{
  const f=family();f.setOnline(false);
  f.check(milk);
  f.setRemote([bread]);f.setOnline(true);
  assert.equal(await f.api.flushPurchases(),true);
  assert.deepEqual(f.achats.map(row=>row.nom),['Lait']);
});

test('famille : l achat garde la quantité affichée, l heure du coché et l appareil',async()=>{
  const f=family();
  const at=Date.UTC(2026,11,19,13,34);
  f.api.recordPurchase({id:BUY,name:'Crème liquide',quantity:2,amount:'40 cl',at,uids:[milk.id]});
  await f.api.flushPurchases();
  assert.deepEqual(plain(f.achats[0]),{id:BUY,nom:'Crème liquide',quantite:'2',montant:'40 cl',coche_le:new Date(at).toISOString()});
});

test('Ma liste : en compte famille, l achat est publié avant l écriture de la liste, qui ne peut plus le perdre',()=>{
  const app=read('js/core/app.js');
  const start=app.indexOf('    if(state.demo){\n      const items=(loadJson(DEMO_KEY,[])||[]).filter(keepOtherItems);');
  const demo=app.slice(start,app.indexOf("    if(!state.entity)throw new Error('Liste Home Assistant indisponible');",start));
  assert.ok(start>0&&demo.length>0);
  assert.ok(demo.indexOf('if(familyPurchase)publishPurchaseSettled(')<demo.indexOf('try{saveLocalItems(items)}'));
  assert.match(demo,/catch\(error\)\{if\(!familyPurchase\)throw error;/);
  assert.match(app,/const failure=isPurchase\?'Achat non enregistré, réessaie':'Suppression impossible';/);
  assert.equal(read('js/ui/app-ui.js').includes('non enregistr|'),true,'retour haptique d erreur pour un achat non enregistré');
});

test('historique : les achats du serveur complètent les tickets sans doublon',()=>{
  const intelligence=read('js/catalog/purchase-intelligence.js');
  const slice=(from,to)=>{const start=intelligence.indexOf(from),end=intelligence.indexOf(to,start);assert.ok(start>=0&&end>start,from);return intelligence.slice(start,end)};
  const t=Date.UTC(2026,11,19,13,34);
  const META=new Map([['lait',{name:'Lait'}],['lardons',{name:'Lardons'}],['beurre',{name:'Beurre'}]]);
  const ctx={state:{purchases:{lait:[{id:'e-ancien',at:t,firstAt:t,qty:1,household:2}],beurre:[{id:BUY,at:t+60000,firstAt:t+60000,qty:1,household:2}]}},
    META,HISTORY_DAYS:400,DAY:86400000,isEnabled:()=>true,readHousehold:()=>2,norm:v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),
    scheduleDish(){}};
  let persisted=0;ctx.persist=()=>{persisted++};
  vm.runInNewContext(slice('function cleanAmount(','function newSharedEventId(')+slice('const PURCHASE_ID_RE=','function record(')+slice('const SERVER_MATCH_MS=','function consumeDishAddSettled(')+';globalThis.merge=mergeServerPurchases;',ctx);
  const changed=ctx.merge([
    {id:'55555555-5555-4555-8555-555555555555',nom:'Lait',quantite:'1',coche_le:new Date(t+2000).toISOString()},
    {id:BUY,nom:'Beurre',quantite:'1',coche_le:new Date(t+60000).toISOString()},
    {id:'66666666-6666-4666-8666-666666666666',nom:'Lardons',quantite:'2',montant:'200 g',coche_le:new Date(t+120000).toISOString()},
    {id:'77777777-7777-4777-8777-777777777777',nom:'Produit inconnu',quantite:'1',coche_le:new Date(t).toISOString()}
  ]);
  assert.equal(changed,true);
  assert.equal(ctx.state.purchases.lait.length,1,'achat d avant v1029 reconnu à 5 s près');
  assert.equal(ctx.state.purchases.beurre.length,1,'même identifiant : déjà connu');
  assert.deepEqual(plain(ctx.state.purchases.lardons),[{id:'66666666-6666-4666-8666-666666666666',at:t+120000,firstAt:t+120000,qty:2,household:2,amount:'200 g'}]);
  assert.equal(persisted,1);
  assert.equal(ctx.merge([{id:BUY,nom:'Beurre',quantite:'1',coche_le:new Date(t+60000).toISOString()}]),false);
});

test('admin : onglets Retours, Catalogue, Stats, Appareils et achats non enregistrés par foyer',()=>{
  const sandbox={console,document:{readyState:'complete',addEventListener(){},querySelector:()=>null,getElementById:()=>null,documentElement:{dataset:{}}},
    CustomEvent:class{},COURSES_TEXT,COURSES_CATALOG:{groups:{}},COURSES_DISH_BASE:{},COURSES_FAMILY:{displayName:()=>'Karina'}};
  sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(read('js/admin/family-admin.js'),sandbox);
  const admin=sandbox.COURSES_FAMILY_ADMIN;
  const ui=read('js/admin/family-admin.js');
  assert.match(ui,/const TABS=Object\.freeze\(\[\['retours','Retours'\],\['catalogue','Catalogue'\],\['stats','Stats'\],\['appareils','Appareils'\]\]\);/);
  const [family]=admin.buildFamilies({families:[{id:'a',email:'karina@famille.invalid'}],devices:[{id:'d1',famille:'a',nom:'Karina'}],
    errors:[{id:BUY,famille:'a',appareil:'d1',nom:'Lardons',raison:'memoire',coche_le:'2026-12-19T13:34:00Z',essais:1,resolu_le:null},
      {id:'x',famille:'a',appareil:'d1',nom:'Saumon',raison:'serveur',coche_le:'2026-12-19T13:41:00Z',essais:1,resolu_le:'2026-12-19T13:45:00Z'}]});
  assert.equal(family.errors.length,2);
  assert.match(admin.errorDetail(family.errors[0],family.devices),/^Mémoire pleine · Karina · 19\/12 \d+ h 34$/);
  assert.match(admin.errorDetail(family.errors[1],family.devices),/^Arrivé au 2e essai · Karina/);
  const body=admin.tabBody(family,'appareils');
  assert.ok(body.indexOf('Achats non enregistrés')<body.indexOf('Lardons')&&body.indexOf('Lardons')<body.indexOf('Achats retrouvés')&&body.indexOf('Achats retrouvés')<body.indexOf('Saumon'));
  assert.match(body,/Karina[\s\S]*Changer le mot de passe/);
  assert.doesNotMatch(admin.tabBody({...family,errors:[]},'appareils'),/Achats|erreur/i,'sans erreur, l’onglet n’en parle pas');
  assert.match(admin.tabBody(family,'retours'),/Aucun retour pour le moment/);
  const service=read('js/family/family-service.js'),sql=read('supabase/12-achats-fiables.sql');
  assert.match(service,/from\('erreurs_achats'\)\.select\(/);
  assert.match(sql,/alter table public\.achats add column if not exists montant text;/);
  assert.match(sql,/create table if not exists public\.erreurs_achats/);
  assert.match(sql,/for select to authenticated using \(famille = auth\.uid\(\) or public\.is_admin\(\)\)/);
  assert.doesNotMatch(sql,/service_role|sb_secret_/);
});
