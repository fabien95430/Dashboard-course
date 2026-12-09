import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const source=readFileSync(new URL('../js/family/family-service.js',import.meta.url),'utf8');
const block=source.slice(source.indexOf('function rowToItem('),source.indexOf('function subscribeList(){'));
const plain=value=>JSON.parse(JSON.stringify(value));
const milk={id:'11111111-1111-4111-8111-111111111111',nom:'Lait',coche:false,description:null,ordre:0};
const bread={id:'22222222-2222-4222-8222-222222222222',nom:'Pain',coche:false,description:'Note libre',ordre:1};
function client(initial=[milk]){
  let remote=plain(initial),online=true,beforeRead=null;
  const store=new Map([['list',initial.map(row=>({uid:row.id,summary:row.nom,status:row.coche?'completed':'needs_action',...(row.description?{description:row.description}:{})}))]]);
  const timers=[];
  const db={from(){return {
    select(){return {order(){return {async order(){if(beforeRead)await beforeRead();if(!online)return {error:new Error('hors ligne')};return {data:plain(remote)}}}}}},
    async upsert(rows){if(!online)return {error:new Error('hors ligne')};for(const row of plain(rows)){const index=remote.findIndex(item=>item.id===row.id);if(index<0)remote.push(row);else remote[index]=row}return {}},
    delete(){return {async in(key,ids){if(!online)return {error:new Error('hors ligne')};remote=remote.filter(row=>!ids.includes(row.id));return {}}}}
  }}};
  const context={console:{warn(){}},session:{user:{id:'qa-a'}},device:null,KEYS:{list:'list',listSync:'sync'},LIST_EVENT:'list-updated',
    serverRows:new Map(initial.map(row=>[row.id,plain(row)])),listRevision:0,listGeneration:1,pushing:null,pushAgain:false,pushTimer:0,
    UUID_RE:/^[0-9a-f-]{36}$/,uuid:()=>crypto.randomUUID(),familyClient:async()=>db,
    readJson:(key,fallback=null)=>store.has(key)?plain(store.get(key)):fallback,writeJson:(key,value)=>{store.set(key,plain(value));return true},
    document:{dispatchEvent(){}},CustomEvent:class{},setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){}};
  vm.createContext(context);vm.runInContext(block+';this.api={pullList,pushList,listChanged,hasLocalListChanges};',context);
  return {context,store,api:context.api,remote:()=>plain(remote),setOnline:value=>{online=value},beforeRead:fn=>{beforeRead=fn},
    add(row){const items=store.get('list');items.push({uid:row.id,summary:row.nom,status:'needs_action',description:row.description});context.api.listChanged()},
    edit(fn){fn(store.get('list'));context.api.listChanged()},setRemote:rows=>{remote=plain(rows)}};
}
test('famille : un échec réseau conserve les ajouts jusqu à leur confirmation, puis accepte les ajouts distants',async()=>{
  const c=client();c.add(bread);c.setOnline(false);
  assert.equal(await c.api.pushList(),false);
  assert.equal(await c.api.pullList(),false);
  assert.equal(c.store.get('list').length,2);
  c.setRemote([milk,{...bread,id:'33333333-3333-4333-8333-333333333333',nom:'Pomme',ordre:2}]);
  c.setOnline(true);assert.equal(await c.api.pullList(),true);
  assert.deepEqual(c.remote().map(row=>row.nom).sort(),['Lait','Pain','Pomme']);
  assert.equal(c.store.get('list').length,3);
  assert.equal(c.store.get('sync').userId,'qa-a');
  assert.equal(await c.api.pullList(),true);assert.equal(c.remote().length,3,'reprise idempotente');
});
test('famille : une modification pendant la lecture réseau ne disparaît pas à son retour',async()=>{
  const c=client();c.beforeRead(async()=>{c.beforeRead(null);c.add(bread)});
  assert.equal(await c.api.pullList(),false);
  assert.equal(c.store.get('list').length,2);
  assert.equal(await c.api.pullList(),true);
  assert.equal(c.remote().length,2);
});
test('famille : suppression locale en attente et note libre survivent à la coupure',async()=>{
  const c=client([milk,bread]);c.edit(items=>{items.splice(0,1);items[0].description='Bio et sans sel'});c.setOnline(false);
  assert.equal(await c.api.pullList(),false);assert.equal(c.store.get('list').length,1);
  c.setOnline(true);assert.equal(await c.api.pullList(),true);
  assert.deepEqual(c.remote().map(row=>[row.id,row.description]),[[bread.id,'Bio et sans sel']]);
});
test('famille : un retour réseau de l ancien compte ne publie rien dans le nouveau compte',async()=>{
  const c=client();c.beforeRead(async()=>{c.context.listGeneration++;c.context.session={user:{id:'qa-b'}};c.store.set('list',[]);c.context.serverRows=new Map()});
  assert.equal(await c.api.pullList(),false);assert.deepEqual(c.store.get('list'),[]);assert.equal(c.store.has('sync'),false);
});

test('famille : le point de synchronisation conservé permet de reprendre un ajout après rechargement',async()=>{
  const c=client();c.store.set('sync',{userId:'qa-a',rows:[milk]});c.add(bread);
  Object.assign(c.context,{storedDevice:()=>null,pullPreferences:async()=>{},subscribeList(){},subscribePreferences(){},touchDevice(){},subscribeDevice(){},pushRequests(){},scheduleLocalSync(){}});
  const begin=source.indexOf('async function startSession(current){'),end=source.indexOf('async function signIn(',begin);
  c.context.displayName=value=>value;
  vm.runInContext(source.slice(begin,end)+';this.restart=startSession;',c.context);
  await c.context.restart({user:{id:'qa-a',email:'qa-a@famille.invalid'}});
  assert.deepEqual(c.remote().map(row=>row.nom).sort(),['Lait','Pain']);
  assert.equal(c.store.get('list').length,2);
  assert.equal(c.store.get('sync').rows.length,2);
});
