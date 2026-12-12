import {readFileSync} from 'node:fs';
import vm from 'node:vm';
export const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const copy=value=>structuredClone(value);
export function serverFixture(){return {families:new Map(),preserveMissing:false,error:null,beforeWrite:null,beforeRead:null,writes:0,collisions:0}}
export function family(source=read('js/family/family-service.js'),shared=serverFixture(),id='qa',store=new Map()){
  const events={},windowEvents={};let activeId=id;
  if(!shared.families.has(id))shared.families.set(id,{donnees:{},custom:[]});
  const current=()=>shared.families.get(activeId);
  const db={from(table){let payload,deleted,op='select';const filters={};const b={
    select:()=>b,maybeSingle:()=>b,eq:(k,v)=>{filters[k]=v;return b},
    upsert:p=>{payload=p;op='upsert';return b},update:p=>{payload=p;op='update';return b},insert:p=>{payload=p;op='insert';return b},
    delete:()=>b,in:(_,ids)=>{deleted=ids;return b},
    then(resolve,reject){return (async()=>{
      const actor=activeId,row=current();
      if(shared.error)return {error:shared.error};
      if(table==='preferences'&&op==='select'){
        const snapshot=row.exists===false?null:{donnees:copy(row.donnees),maj_le:'t'+(row.maj||0)};
        shared.onRead?.();if(shared.beforeRead)await shared.beforeRead(actor);
        return {data:snapshot,error:null};
      }
      if(table==='preferences'&&payload){
        if(shared.beforeWrite)await shared.beforeWrite(actor,payload);
        if(actor!==activeId||filters.famille&&filters.famille!==actor||payload.famille&&payload.famille!==actor)return {error:{message:'RLS'}};
        // maj_le : date mise à jour par le serveur à chaque écriture (déclencheur touch_maj_le).
        if(op==='update'&&(Object.hasOwn(filters,'maj_le')?filters.maj_le!=='t'+(row.maj||0):filters.donnees!==JSON.stringify(row.donnees))){shared.collisions++;return {data:null,error:null}}
        if(op==='insert'&&row.exists!==false)return {error:{code:'23505'}};
        const value=copy(payload.donnees),key='courses-dish-collective-overrides-v1';
        if(shared.preserveMissing&&Object.hasOwn(row.donnees,key)&&!Object.hasOwn(value,key))value[key]=row.donnees[key];
        row.donnees=value;row.maj=(row.maj||0)+1;row.exists=true;shared.writes++;
        return {data:{donnees:copy(value)},error:null};
      }
      if(table==='personnalisations'&&payload)row.custom=copy(payload);
      if(deleted)row.custom=row.custom.filter(x=>!deleted.includes(x.recette_id));
      return {data:copy(row.custom),error:null};
    })().then(resolve,reject)}
  };return b}};
  const c={console:{warn(){}},crypto:globalThis.crypto,setTimeout:()=>0,clearTimeout(){},
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
    document:{addEventListener:(n,f)=>{events[n]=f},dispatchEvent(){},visibilityState:'visible'},
    CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail}}};
  c.window=c;c.addEventListener=(n,f)=>{windowEvents[n]=f};c.mockDb=db;
  c.CoursesErrors={report(){},resolve(){}};
  c.switchAccount=next=>{activeId=next;if(!shared.families.has(next))shared.families.set(next,{donnees:{},custom:[]})};
  source=source.replace('const api=Object.freeze({',"client=mockDb;session={user:{id:"+JSON.stringify(id)+"}};window.qa={pullPreferences,pushPreferences,clearFamilyLocalData,collectiveNeedsChanged,setAccount:id=>{switchAccount(id);session={user:{id}}}};\nconst api=Object.freeze({");
  vm.runInNewContext(source,c);
  const server=new Proxy({}, {get:(_,key)=>key==='donnees'||key==='custom'?current()[key]:shared[key],set:(_,key,value)=>{if(key==='donnees'||key==='custom'){current()[key]=value;if(key==='donnees')current().maj=(current().maj||0)+1}else shared[key]=value;return true}});
  return {store,server,shared,api:c.qa,writes:()=>shared.writes,events,windowEvents};
}
