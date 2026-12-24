/* js/core/shared-todo.js — propriétaire de la synchronisation avec la liste auxiliaire `todo.courses_demandes`.
   Demandes, Historique, Planning, Favoris et Préférences y rangent chacun leurs articles, reconnus par le
   préfixe de leur description. Ce module porte le mécanisme commun : disponibilité de la liste, abonnement
   WebSocket unique, lecture partagée, file « une synchronisation à la fois ». Chaque module garde ses
   données et ses règles de fusion. Aucun polling : tout part de la connexion, d'un événement ou d'une
   modification locale. Ma liste (js/core/app.js) n'est pas concernée. */
(() => {
'use strict';

const ENTITY='todo.courses_demandes';
// Une lecture ne sert à plusieurs modules que s'ils la demandent au même moment (même événement).
const READ_SHARE_MS=1000;
const channels=new Set();
let epoch=0,opening=null,reading=null,readingAt=0;

const client=()=>window.COURSES_HA_CLIENT;
const connected=()=>client()?.isConnected?.()===true;

// Nouveau WebSocket (js/core/app.js) : l'ancien abonnement et les lectures en cours ne comptent plus.
function newConnection(){
  epoch+=1;opening=null;reading=null;
  channels.forEach(channel=>channel.reset());
}
function onEvent(at){
  if(at!==epoch||!connected())return;
  reading=null;
  channels.forEach(channel=>{void channel.run()?.catch(()=>{})});
}
// true : liste disponible et abonnement actif, partagés par tous les modules jusqu'à la prochaine connexion.
function open(){
  if(opening)return opening;
  const at=epoch;
  const job=(async()=>{
    const states=await client().getStates();
    if(at!==epoch||!connected())return false;
    if(!states.some(row=>row.entity_id===ENTITY&&row.state!=='unavailable'))return false;
    await client().subscribeMissingTodo(ENTITY,()=>onEvent(at));
    return at===epoch;
  })();
  opening=job;
  const forget=()=>{if(opening===job)opening=null};
  job.then(ok=>{if(!ok)forget()},forget);
  return job;
}
// Articles de la liste. Toute écriture, tout événement et toute modification locale imposent une nouvelle lecture.
function read({fresh=false}={}){
  if(!fresh&&reading&&Date.now()-readingAt<READ_SHARE_MS)return reading;
  const job=client().request({type:'todo/item/list',entity_id:ENTITY}).then(result=>{
    if(!Array.isArray(result?.items))throw new Error('Liste partagée Home Assistant illisible');
    return result.items;
  });
  reading=job;readingAt=Date.now();
  job.catch(()=>{if(reading===job)reading=null});
  return job;
}
async function write(service,data){
  reading=null;
  try{return await client().callService('todo',service,{entity_id:ENTITY,...data})}
  finally{reading=null}
}
// Contenu d'un article d'un module (version 1), ou null s'il appartient à un autre ou s'il est illisible.
function payload(row,prefix,{completed=false}={}){
  if(!completed&&row?.status==='completed')return null;
  if(typeof row?.description!=='string'||!row.description.startsWith(prefix))return null;
  try{
    const data=JSON.parse(row.description.slice(prefix.length));
    return data?.v===1?data:null;
  }catch(_){return null}
}
/* Un module = un canal. `sync` lit, fusionne et écrit ; une demande arrivée pendant ce temps relance un passage.
   - request() : après une modification locale ; sans effet avant la connexion.
   - connect() : après une connexion ou au chargement tardif du module. false si la liste est absente.
   `label` nomme le module dans la console ; `onSyncError` complète ce message si besoin. */
function createChannel({label,sync,onSyncError}){
  let ready=false,connecting=null,syncing=null,dirty=false;
  function run(){
    dirty=true;
    if(!ready||!connected()||syncing)return syncing;
    const job=(async()=>{
      while(dirty&&connected()){
        dirty=false;
        await sync();
      }
    })();
    syncing=job;
    job.catch(error=>{
      console.warn('courses-app: '+label+' Home Assistant',error);
      onSyncError?.(error);
    }).finally(()=>{if(syncing===job)syncing=null});
    return job;
  }
  function request(){
    reading=null;
    return run();
  }
  async function connect(){
    if(!connected())return false;
    if(connecting)return connecting;
    const at=epoch;
    const job=(async()=>{
      if(ready){await request();return true}
      if(!await open()||at!==epoch)return false;
      ready=true;
      await run();
      return true;
    })();
    connecting=job;
    try{return await job}
    finally{if(connecting===job)connecting=null}
  }
  // Variante pour les modules sans état affiché : l'échec est signalé en console seulement.
  async function connectQuietly(){
    try{return await connect()}
    catch(error){console.warn('courses-app: connexion '+label+' Home Assistant',error);return false}
  }
  const isReady=()=>ready&&connected();
  channels.add({run,reset(){ready=false;connecting=null}});
  return Object.freeze({request,connect,connectQuietly,isReady});
}

Object.defineProperty(window,'COURSES_SHARED_TODO',{value:Object.freeze({
  entity:ENTITY,connected,newConnection,read,write,payload,createChannel
}),configurable:false,enumerable:false,writable:false});
})();
