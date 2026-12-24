// Téléphones simulés reliés à la même liste Home Assistant `todo.courses_demandes`, avec les vrais modules.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {COURSES_TEXT} from './courses-text.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
export const ENTITY='todo.courses_demandes';
const loadShared=context=>vm.runInContext(read('js/core/shared-todo.js'),context,{filename:'shared-todo.js'});
// Installe le mécanisme partagé dans un contexte de test qui n'exécute qu'un module.
export function installSharedTodo(window){
  const context=vm.createContext({window,console});
  loadShared(context);
  return window.COURSES_SHARED_TODO;
}
export const settle=async()=>{for(let i=0;i<40;i++)await new Promise(resolve=>setTimeout(resolve,0))};

export function homeAssistant(){
  const rows=[],listeners=new Set();let uid=1;
  const notify=()=>setTimeout(()=>[...listeners].forEach(entry=>entry.callback({items:structuredClone(rows)})),0);
  return {
    rows,listeners,notify,available:true,
    client(){
      const calls={list:0,states:0,subscribe:0,writes:[]};let connected=true;const own=new Set();
      const guard=()=>{if(!connected)throw new Error('Connexion interrompue')};
      const ha=this;
      return {calls,
        drop(){connected=false;own.forEach(entry=>listeners.delete(entry));own.clear()},
        restore(){connected=true},
        isConnected:()=>connected,
        async getStates(){guard();calls.states++;return ha.available?[{entity_id:ENTITY,state:'0'}]:[]},
        async subscribeMissingTodo(entity,callback){
          guard();calls.subscribe++;
          const entry={callback};listeners.add(entry);own.add(entry);
          // Home Assistant envoie la liste courante juste après l'abonnement.
          setTimeout(()=>{if(listeners.has(entry))callback({items:structuredClone(rows)})},0);
        },
        async request(payload){guard();if(payload.type!=='todo/item/list')throw new Error(payload.type);calls.list++;const items=structuredClone(rows);await null;return {items}},
        async callService(domain,service,data){
          guard();calls.writes.push([service,data]);
          if(service==='add_item')rows.push({uid:String(uid++),summary:data.item,description:data.description,status:'needs_action'});
          else{
            const index=rows.findIndex(row=>row.uid===data.item||row.summary===data.item);
            if(index<0)throw new Error('Article introuvable');
            if(service==='remove_item')rows.splice(index,1);else rows[index].description=data.description;
          }
          notify();
        }
      };
    }
  };
}

export function phone(ha,{stored={},device='ab'}={}){
  const storage=new Map(Object.entries(stored).map(([key,value])=>[key,typeof value==='string'?value:JSON.stringify(value)]));
  const client=ha.client(),warnings=[];
  const target=()=>{const map=new Map();return {
    addEventListener(type,fn){if(!map.has(type))map.set(type,[]);map.get(type).push(fn)},
    dispatchEvent(event){(map.get(event.type)||[]).forEach(fn=>fn(event));return true}}};
  const element=()=>({dataset:{},style:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},append(){},appendChild(){},setAttribute(){},addEventListener(){},after(){}});
  const document={...target(),readyState:'complete',documentElement:{dataset:{}},head:element(),body:element(),
    getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:element};
  const catalog={Frais:{Laitages:['Lait','Beurre']},Maison:{Divers:['Piles AA']}};
  class CustomEvent{constructor(type,init){this.type=type;this.detail=init?.detail}}
  const window={...target(),COURSES_TEXT,COURSES_CATALOG:{groups:catalog,favorites:[]},COURSES_HA_CLIENT:client};
  const localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value)),removeItem:key=>storage.delete(key)};
  let byte=parseInt(device,16);
  const context=vm.createContext({window,document,localStorage,CustomEvent,setTimeout,clearTimeout,structuredClone,
    requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,MutationObserver:class{observe(){}disconnect(){}},
    crypto:{getRandomValues(array){for(let i=0;i<array.length;i++)array[i]=byte=(byte*7+13)%251;return array}},
    console:{...console,warn:(...args)=>warnings.push(args)}});
  loadShared(context);
  for(const file of ['js/core/preferences-service.js','js/core/missing-requests-store.js'])vm.runInContext(read(file),context,{filename:file});
  const app=read('js/core/app.js'),start=app.indexOf('function usageSave()'),end=app.indexOf('// Repère « À racheter »',start);
  Object.assign(context,{state:{usage:JSON.parse(storage.get('courses-external-usage-v1')||'{}'),preferences:{smartFavorites:true},category:'Ma liste'},
    norm:COURSES_TEXT.key,unique:list=>[...new Set(list)],FAVORITES:[],BY_NAME:new Map(['Lait','Beurre','Piles AA'].map(name=>[COURSES_TEXT.key(name),{name}])),
    STORAGE:{usage:'courses-external-usage-v1'},loadJson:(key,fallback)=>JSON.parse(storage.get(key)||'null')??fallback,
    saveJson:(key,value)=>storage.set(key,JSON.stringify(value)),secureRandomToken:length=>device.repeat(length),renderProducts(){}});
  vm.runInContext('(()=>{const PREFERENCES=window.COURSES_PREFERENCES;'+app.slice(start,end)+';window.FAVORITES_API={connectFavoritesShared,requestFavoritesSync,recordUsage,favoritesRemote};})()',context);
  // Au démarrage réel, Historique et Planning se chargent avant ou après la connexion.
  client.drop();
  for(const file of ['js/catalog/purchase-intelligence.js','js/catalog/meal-planning.js'])vm.runInContext(read(file),context,{filename:file});
  client.restore();
  const self={window,document,storage,client,warnings,CustomEvent,
    json:key=>JSON.parse(storage.get(key)||'null'),
    // Même suite d'appels que connectAuthorized() dans js/core/app.js.
    async connect(){
      window.COURSES_SHARED_TODO.newConnection();
      return Promise.all([window.COURSES_MISSING_REQUESTS.connectShared().catch(()=>false),window.COURSES_PURCHASE_INTELLIGENCE.connectShared(),
        window.COURSES_MEAL_PLANNING.connectShared(),window.FAVORITES_API.connectFavoritesShared()]);
    },
    async reconnect(){client.drop();client.restore();return self.connect()},
    resetCalls(){Object.assign(client.calls,{list:0,states:0,subscribe:0,writes:[]})}};
  return self;
}
