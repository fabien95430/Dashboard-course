import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import {installSharedTodo} from './shared-todo-harness.mjs';
import {COURSES_TEXT} from './courses-text.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js'),planning=read('js/catalog/meal-planning.js'),family=read('js/family/family-service.js');
const between=(source,from,to)=>{const i=source.indexOf(from),j=source.indexOf(to,i);assert.ok(i>=0&&j>i,from);return source.slice(i,j)};
const plain=value=>JSON.parse(JSON.stringify(value));
const KEY='courses-meal-planning-v1',BASE='courses-meal-planning-base-v1',PREFIX='courses-meal-planning-v1:';
const iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const day=iso(Date.now());
const meal=(id,dish,slot='soir')=>({id,dish,day,meal:slot});

function phone(rows,initial={}){
  const values=new Map(Object.entries(initial).map(([key,value])=>[key,JSON.stringify(value)]));
  const client={isConnected:()=>true,async getStates(){return [{entity_id:'todo.courses_demandes',state:'0'}]},async subscribeMissingTodo(){},
    async request(){return {items:plain(rows)}},
    async callService(_domain,service,data){if(service==='update_item')rows.find(row=>row.uid===data.item).description=data.description;else if(service==='add_item')rows.push({uid:'u'+rows.length,summary:data.item,description:data.description})}};
  const window={COURSES_TEXT,COURSES_HA_CLIENT:client,addEventListener(){}};
  installSharedTodo(window);
  const context={window,localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)},
    document:{readyState:'complete',getElementById:()=>null,querySelector:()=>null,addEventListener(){},dispatchEvent(){},createElement:()=>({dataset:{}}),head:{appendChild(){}}},
    CustomEvent:class{},setTimeout,clearTimeout,console};
  vm.createContext(context);vm.runInContext(planning,context);
  return {api:window.COURSES_MEAL_PLANNING,values};
}
const dishes=list=>plain(list).map(item=>item.dish).sort();

test('planning administrateur : deux ajouts faits en même temps sur deux appareils sont gardés',async()=>{
  const base={v:1,at:1000,items:[meal('aaaa-0','Raclette')]};
  const rows=[{uid:'u1',summary:'Planning des plats',description:PREFIX+JSON.stringify({v:1,at:3000,items:[...base.items,meal('aaaa-1','Lasagnes')]})}];
  const second=phone(rows,{[BASE]:base,[KEY]:{v:1,at:2000,items:[...base.items,meal('aaaa-2','Quiche','midi')]}});
  await second.api.connectShared();
  assert.deepEqual(dishes(second.api.items()),['Lasagnes','Quiche','Raclette']);
  const shared=JSON.parse(rows[0].description.slice(PREFIX.length));
  assert.deepEqual(dishes(shared.items),['Lasagnes','Quiche','Raclette']);
  assert.ok(shared.at>3000,'visible aussi par un appareil pas encore à jour');
});
test('planning administrateur : un retrait ici reste un retrait, un appareil vidé n efface rien',async()=>{
  const base={v:1,at:1000,items:[meal('aaaa-0','Raclette'),meal('aaaa-1','Lasagnes','midi')]};
  const rows=[{uid:'u1',summary:'Planning des plats',description:PREFIX+JSON.stringify(base)}];
  const first=phone(rows,{[BASE]:base,[KEY]:{v:1,at:2000,items:[base.items[1]]}});
  await first.api.connectShared();
  assert.deepEqual(dishes(JSON.parse(rows[0].description.slice(PREFIX.length)).items),['Lasagnes']);
  const cleared=phone(rows,{[BASE]:base});
  await cleared.api.connectShared();
  assert.deepEqual(dishes(cleared.api.items()),['Lasagnes']);
});
test('planning famille : fusion repas par repas avec la version du foyer',()=>{
  const {merge}=phone([]).api,text=(at,...items)=>JSON.stringify({v:1,at,items});
  const a=meal('aaaa-0','Raclette'),b=meal('aaaa-1','Lasagnes'),c=meal('aaaa-2','Quiche');
  assert.deepEqual(dishes(JSON.parse(merge(text(1,a),text(3,a,c),text(2,a,b))).items),['Lasagnes','Quiche','Raclette']);
  assert.deepEqual(dishes(JSON.parse(merge(text(1,a),text(3),text(2,a,b))).items),['Lasagnes']);
  assert.equal(merge(text(1,a),text(3,a),undefined),null,'rien sur le serveur : la version locale part telle quelle');
  assert.match(family,/COURSES_MEAL_PLANNING\?\.merge\?\.\(before\[key\],prefs\[key\],remoteData\[key\]\)\?\?prefs\[key\]/);
  assert.match(family,/preferenceSnapshot=JSON\.stringify\(sent\);[\s\S]{0,140}receiveMealPlanning\(confirmed\);/);
});
test('planning : chaque jour apparaît une seule fois aux deux changements d heure',()=>{
  const previous=process.env.TZ;process.env.TZ='Europe/Paris';
  try{
    const context={};vm.createContext(context);
    vm.runInContext(planning.match(/const startOfDay=.*\n/)[0]+between(planning,'const addDays=','const fromIso=')+';this.h={startOfDay,addDays,weekStart,iso};',context);
    const {startOfDay,addDays,weekStart,iso:key}=context.h;
    for(const date of ['2026-10-20T12:00','2026-10-27T12:00','2027-03-24T12:00','2027-03-30T12:00']){
      const now=new Date(date).getTime(),first=addDays(weekStart(now),-14);
      const days=Array.from({length:98},(_,i)=>addDays(first,i));
      assert.equal(new Set(days.map(key)).size,98,date);
      assert.equal(new Date(first).getDay(),1,'commence un lundi');
      assert.equal(days.filter(t=>t===startOfDay(now)).length,1,'aujourd’hui reconnu');
    }
  }finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous}
  assert.doesNotMatch(planning,/\+\s*\w+\*DAY/);
});

test('Home Assistant : une ancienne connexion fermée en retard ne touche pas à la nouvelle',async()=>{
  const sockets=[];let reconnects=0,rejected=0;
  class WebSocket{constructor(){sockets.push(this)}send(){}close(){}}
  const context={state:{pending:new Map(),refreshToken:'r',locked:false},haTodoSubscriptions:new Map(),WebSocket,websocketUrl:()=>'',HA_TIMING:{requestTimeoutMs:5},
    setTimeout,clearTimeout,status(){},scheduleReconnect(){reconnects++},scheduleListRefresh(){},authRejectedError:message=>new Error(message),console};
  vm.createContext(context);vm.runInContext(between(app,'function connectWs(token){','async function discoverEntities(){'),context);
  const open=async()=>{const ready=context.connectWs('t');sockets.at(-1).onmessage({data:'{"type":"auth_ok"}'});await ready};
  await open();await open();
  context.state.pending.set(1,{timer:0,reject(){rejected++}});context.haTodoSubscriptions.set(1,()=>{});
  sockets[0].onclose();
  assert.deepEqual([rejected,reconnects,context.state.pending.size,context.haTodoSubscriptions.size],[0,0,1,1]);
  sockets[1].onclose();
  assert.deepEqual([rejected,reconnects,context.state.pending.size,context.haTodoSubscriptions.size],[1,1,0,0],'la connexion active garde son comportement');
});
test('Home Assistant : la liste choisie dans Réglages l emporte, sinon todo.url',()=>{
  const store=new Map(),context={STORAGE:{entity:'e',entityPreference:'p'},localStorage:{getItem:key=>store.get(key)??null}};
  vm.createContext(context);vm.runInContext(between(app,"const COURSES_ENTITY='todo.courses';",'const ALL=[];')+';this.pick=preferredTodoEntity;',context);
  const lists=['todo.maison','todo.courses','todo.url'].map(id=>({id}));
  store.set('e','todo.maison');
  assert.equal(context.pick(lists).id,'todo.url','sans choix explicite');
  store.set('p','todo.courses');
  assert.equal(context.pick(lists).id,'todo.courses');
  store.set('p','todo.supprimee');
  assert.equal(context.pick(lists).id,'todo.url','liste choisie disparue');
});
test('hors ligne : retirer une unité est mis en attente et disparaît tout de suite',async()=>{
  const queued=[],items=[{uid:'a',summary:'Lait'},{uid:'b',summary:'Lait'}];
  const context={state:{entity:'todo.url',offlinePending:[],items},norm:value=>value.toLowerCase(),activeGroups:()=>[],isPendingItem:()=>true,itemSummary:item=>item.summary,itemUid:item=>item.uid,
    dishNoteOwner:()=>'',socketReady:()=>false,queueOfflineCompletion:async(name,uids)=>{queued.push([name,plain(uids)])},persistOfflineState:async()=>true,
    completeTodoItem(){throw new Error('réseau')},toast(){},status(){},renderSelectionAndList(){},syncProductSelection(){},refreshItems(){}};
  vm.createContext(context);vm.runInContext(between(app,'async function removeOneItem(','// Une seule implémentation de l'),context);
  assert.equal(await context.removeOneItem('Lait',{summary:'Lait',count:2,uids:['a','b']}),true);
  assert.deepEqual(queued,[['Lait',['b']]]);
  assert.deepEqual(plain(context.state.items),[items[0]]);
});

test('famille : les suppressions arrivent en direct, sans réagir à celles des autres foyers',()=>{
  const handlers=[],channel={on(_type,filter,fn){handlers.push({filter,fn});return channel},subscribe(){return channel}};
  let timers=0;
  const context={client:{channel:()=>channel},session:{user:{id:'f'}},listChannel:null,serverRows:new Map([['mien',{}]]),pushing:null,setTimeout(){timers++;return timers},clearTimeout(){}};
  vm.createContext(context);vm.runInContext(between(family,'function subscribeList(){','/* ---------- Préférences et personnalisation')+';subscribeList();',context);
  const removed=handlers.find(handler=>handler.filter.event==='DELETE');
  assert.equal(removed.filter.filter,undefined,'Supabase ne transmet pas une suppression filtrée');
  removed.fn({old:{id:'autre'}});assert.equal(timers,0);
  removed.fn({old:{id:'mien'}});assert.equal(timers,1);
  assert.ok(handlers.filter(handler=>handler.filter.event!=='DELETE').every(handler=>handler.filter.filter==='famille=eq.f'));
});
test('famille : déconnexion d un téléphone et statut des demandes garantis par le serveur',()=>{
  const sql=read('supabase/13-revocation-et-statut.sql');
  assert.match(sql,/delete from auth\.sessions where id = old\.session_id and user_id = old\.famille;/);
  assert.match(sql,/security definer set search_path = ''/);
  assert.match(sql,/before insert on public\.catalogue_perso/);
  assert.match(sql,/new\.statut := 'en_attente';/);
});
