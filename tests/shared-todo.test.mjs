import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import test from 'node:test';
import {ENTITY,homeAssistant,installSharedTodo,phone,settle} from './shared-todo-harness.mjs';

/* Synchronisation de Demandes, Historique, Planning, Favoris et Préférences avec la liste auxiliaire
   Home Assistant : comportement fixé avant le regroupement (v1076), puis vérifié avec le mécanisme partagé. */
const day=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const filled=()=>{
  const now=Date.now();
  return {
    'courses-missing-products-v1':[{id:'p1',name:'Jus de pomme',category:'Boissons'}],
    'courses-meal-planning-v1':{v:1,at:now-1000,items:[{id:'plan-1',dish:'Raclette',day,meal:'soir'}]},
    'courses-external-usage-v1':{lait:{count:3,lastAt:now-5000,manualCount:3,manualLastAt:now-5000}},
    'courses-preferences-v1':{listSort:'alpha',startView:'catalog',hideAdded:true,smartFavorites:true},
    'courses-preferences-updated-at-v1':String(now-2000)
  };
};
const buy=(target,name)=>target.document.dispatchEvent(new target.CustomEvent('courses:purchase-settled',{detail:{name,quantity:1,at:Date.now()-60000,id:'achat-0001'}}));
const checkShared=(target,message)=>{
  assert.deepEqual(Array.from(target.window.COURSES_MISSING_REQUESTS.readProducts(),item=>item.name),['Jus de pomme'],message+' : demandes');
  assert.deepEqual(target.json('courses-meal-planning-v1').items.map(item=>item.dish),['Raclette'],message+' : planning');
  assert.equal(target.json('courses-preferences-v1').listSort,'alpha',message+' : préférences');
  assert.deepEqual(Object.values(target.json('courses-favorites-remote-v1')).map(counts=>counts.lait?.n),[3],message+' : favoris');
};
const historyRows=ha=>ha.rows.filter(row=>row.description.startsWith('courses-history-v1:'));

test('première connexion : chaque module publie ses données une seule fois, un second téléphone les reprend toutes',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'}),B=phone(ha,{device:'cd'});
  buy(A,'Beurre');
  assert.deepEqual(await A.connect(),[true,true,true,true]);await settle();
  assert.equal(ha.rows.length,5,ha.rows.map(row=>row.summary).join(' | '));
  assert.equal(historyRows(ha).length,1);
  await B.connect();await settle();
  checkShared(B,'second téléphone');
  assert.match(JSON.stringify([...B.storage]),/achat-0001/);
  assert.equal(ha.rows.length,5,'aucun doublon');
  assert.deepEqual(A.warnings.concat(B.warnings),[]);
});

test('une modification sur un téléphone arrive sur l’autre par l’abonnement, sans polling',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'}),B=phone(ha,{device:'cd'});
  await A.connect();await settle();await B.connect();await settle();
  B.window.COURSES_MEAL_PLANNING.removeDish('Raclette');
  B.window.COURSES_MISSING_REQUESTS.addDish({name:'Riz aux légumes',category:'Famille'});
  buy(B,'Lait');
  await new Promise(resolve=>setTimeout(resolve,450));await settle();
  assert.deepEqual(A.json('courses-meal-planning-v1').items,[]);
  assert.deepEqual(Array.from(A.window.COURSES_MISSING_REQUESTS.readDishes(),item=>item.name),['Riz aux légumes']);
  assert.equal(historyRows(ha).length,1);
  assert.match(JSON.stringify([...A.storage]),/achat-0001/);
  const idle=[A,B].map(target=>target.client.calls.list);
  await new Promise(resolve=>setTimeout(resolve,120));
  assert.deepEqual([A,B].map(target=>target.client.calls.list),idle,'au repos, aucune lecture');
});

test('coupure : les modifications faites hors connexion partent à la reconnexion, l’ancien abonnement est oublié',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'}),B=phone(ha,{device:'cd'});
  await A.connect();await settle();await B.connect();await settle();
  B.client.drop();
  B.window.COURSES_MISSING_REQUESTS.addProduct({name:'Piles AA',category:'Maison'});
  B.window.COURSES_MEAL_PLANNING.removeDish('Raclette');
  A.window.COURSES_MISSING_REQUESTS.addProduct({name:'Beurre salé',category:'Frais'});
  await new Promise(resolve=>setTimeout(resolve,450));await settle();
  assert.equal(ha.rows.some(row=>row.summary.includes('Piles AA')),false);
  B.client.restore();await B.connect();await settle();
  const names=target=>Array.from(target.window.COURSES_MISSING_REQUESTS.readProducts(),item=>item.name).sort();
  assert.deepEqual(names(A),['Beurre salé','Jus de pomme','Piles AA']);
  assert.deepEqual(names(B),names(A));
  assert.deepEqual(A.json('courses-meal-planning-v1').items,[]);
});

test('liste absente : rien n’est écrit ni perdu, puis elle est redétectée',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'});ha.available=false;
  assert.deepEqual(await A.connect(),[false,false,false,false]);await settle();
  assert.equal(ha.rows.length,0);assert.equal(A.client.calls.writes.length,0);
  assert.equal(A.window.COURSES_MISSING_REQUESTS.getSharedStatus().state,'missing');
  ha.available=true;
  assert.deepEqual(await A.connect(),[true,true,true,true]);await settle();
  assert.equal(ha.rows.length,4);
  assert.equal(A.window.COURSES_MISSING_REQUESTS.getSharedStatus().state,'synced');
});

test('un module en échec n’empêche pas les autres de se synchroniser',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'}),call=A.client.callService;
  A.client.callService=async(domain,service,data)=>{if(String(data.item).startsWith('Produit'))throw new Error('refus');return call(domain,service,data)};
  assert.deepEqual(await A.connect(),[false,true,true,true]);await settle();
  assert.equal(ha.rows.length,3);
  assert.equal(A.window.COURSES_MISSING_REQUESTS.getSharedStatus().state,'error');
  assert.equal(A.window.COURSES_MISSING_REQUESTS.readProducts().length,1,'demande locale conservée');
});

test('une seule disponibilité, un seul abonnement et une seule lecture par événement pour les quatre modules (v1076)',async()=>{
  const ha=homeAssistant(),A=phone(ha,{stored:filled(),device:'ab'});
  await A.connect();await settle();
  A.resetCalls();await A.reconnect();await settle();
  assert.equal(A.client.calls.states,1);assert.equal(A.client.calls.subscribe,1);
  assert.ok(A.client.calls.list<=2,'connexion puis liste envoyée à l’abonnement : '+A.client.calls.list);
  assert.equal(ha.listeners.size,1);
  A.resetCalls();ha.notify();await settle();
  assert.equal(A.client.calls.list,1);
  assert.deepEqual(A.client.calls.writes,[]);
});

function bare(overrides={}){
  let listener=null,lists=0;const items=[];
  const client={isConnected:()=>true,getStates:async()=>[{entity_id:ENTITY,state:'0'}],subscribeMissingTodo:async(_,fn)=>{listener=fn},
    request:async()=>{lists++;return {items:[...items]}},callService:async()=>{},...overrides};
  const window={COURSES_HA_CLIENT:client};
  return {shared:installSharedTodo(window),client,items,event:()=>listener(),lists:()=>lists};
}

test('lecture partagée : jamais réutilisée après une écriture, un événement ou une modification locale (v1076)',async()=>{
  const h=bare(),seen=[];
  const channel=h.shared.createChannel({label:'essai',sync:async()=>{seen.push((await h.shared.read()).length)}});
  await channel.connect();
  assert.equal(h.shared.read(),h.shared.read(),'même moment : même lecture');
  h.items.push({});h.event();await settle();
  h.items.push({});await channel.request();
  assert.deepEqual(seen,[0,1,2]);
  const before=h.lists();
  await h.shared.write('add_item',{item:'x'});await h.shared.read();await h.shared.read({fresh:true});
  assert.equal(h.lists(),before+2);
});

test('nouvelle connexion : les événements de l’ancien abonnement sont ignorés, une modification pendant une synchro relance un passage (v1076)',async()=>{
  let release=null,passes=0;const h=bare();const listeners=[];
  h.client.subscribeMissingTodo=async(_,fn)=>{listeners.push(fn)};
  const channel=h.shared.createChannel({label:'essai',sync:async()=>{passes++;if(release===null)await new Promise(resolve=>{release=resolve})}});
  const connecting=channel.connect();await settle();
  channel.request();channel.request();release();await connecting;
  assert.equal(passes,2,'deux demandes pendant la synchro : un seul passage de plus');
  h.shared.newConnection();assert.equal(channel.isReady(),false);
  listeners[0]();await settle();assert.equal(passes,2);
  await channel.connect();assert.equal(passes,3);assert.equal(listeners.length,2);
});

test('contenu d’un article : préfixe, version et état contrôlés au même endroit (v1076)',()=>{
  const {shared}=bare(),row=(description,status='needs_action')=>({description,status});
  assert.equal(shared.payload(row('p:{"v":1,"a":2}'),'p:').a,2);
  for(const bad of [null,row('q:{"v":1}'),row('p:{"v":2}'),row('p:{'),row('p:null'),row('p:{"v":1}','completed')])assert.equal(shared.payload(bad,'p:'),null);
  assert.equal(shared.payload(row('p:{"v":1}','completed'),'p:',{completed:true}).v,1);
});

test('aucun module ne garde son propre mécanisme de synchronisation avec la liste auxiliaire (v1076)',()=>{
  const root=new URL('../js/',import.meta.url),files=readdirSync(root,{recursive:true}).map(String).filter(file=>file.endsWith('.js'));
  const using=pattern=>files.filter(file=>pattern.test(readFileSync(new URL(file,root),'utf8'))).map(file=>file.replaceAll('\\','/')).sort();
  assert.deepEqual(using(/COURSES_SHARED_TODO\.createChannel|SHARED_TODO\.createChannel/),['catalog/meal-planning.js','catalog/purchase-intelligence.js','core/app.js','core/missing-requests-store.js']);
  assert.deepEqual(using(/\.subscribeMissingTodo\(/),['core/shared-todo.js']);
  const app=readFileSync(new URL('core/app.js',root),'utf8');
  assert.ok(app.indexOf('SHARED_TODO.newConnection()')<app.indexOf('void MISSING_REQUESTS.connectShared()'));
});
