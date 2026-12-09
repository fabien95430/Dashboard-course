import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import test from 'node:test';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const collective='courses-dish-collective-overrides-v1',legacy='courses-dish-need-overrides-v2',Q='Quiche lorraine';
function quantities(store=new Map(),service){
  const listeners={},doc={readyState:'loading',addEventListener:(name,fn)=>{listeners[name]=fn}};
  const c={window:{COURSES_LIST:service},document:doc,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},setTimeout:()=>0,clearTimeout(){},queueMicrotask:()=>{},requestAnimationFrame:()=>0};
  const catalog=read('js/catalog/catalog.js');vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),c);
  let src=read('js/catalog/catalog-quantities.js');
  src=src.replace('bindShoppingList();\n})();','bindUiEvents();\n})();');
  vm.runInNewContext(src,c);
  return {api:c.window.COURSES_QUANTITIES,change:()=>listeners['courses:account-changed']()};
}
function family(source=read('js/family/family-service.js')){
  const store=new Map(),server={donnees:{},custom:[],error:null},events={};let writes=0;
  const db={from(table){let payload,deleted;const b={select:()=>b,maybeSingle:()=>b,upsert:p=>{payload=p;return b},delete:()=>b,in:(_,ids)=>{deleted=ids;return b},then(resolve,reject){
    if(table==='preferences'&&!payload)server.onRead?.();
    if(server.error)return Promise.resolve({error:server.error}).then(resolve,reject);
    if(table==='preferences'&&payload){server.donnees=structuredClone(payload.donnees);writes++}
    if(table==='personnalisations'&&payload)server.custom=payload;
    if(deleted)server.custom=server.custom.filter(x=>!deleted.includes(x.recette_id));
    return Promise.resolve({data:table==='preferences'?{donnees:structuredClone(server.donnees)}:structuredClone(server.custom),error:null}).then(resolve,reject);
  }};return b}};
  const c={console:{warn(){}},crypto:globalThis.crypto,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},document:{addEventListener:(n,f)=>{events[n]=f},dispatchEvent(){},visibilityState:'visible'},CustomEvent:class{}};
  c.window=c;c.addEventListener=()=>{};c.mockDb=db;
  source=source.replace('const api=Object.freeze({',"client=mockDb;session={user:{id:'qa'}};window.qa={pullPreferences,pushPreferences,clearFamilyLocalData,setAccount:id=>{session={user:{id}}}};\nconst api=Object.freeze({");
  vm.runInNewContext(source,c);
  return {store,server,api:c.qa,writes:()=>writes};
}
test('A1 : sauvegarde, récupération, reset collectif et changement de famille rechargent le moteur',async()=>{
  const f=family();await f.api.pullPreferences();const q=quantities(f.store);
  q.api.setRecipeNeeds(Q,{Lardons:300});await f.api.pushPreferences();
  assert.equal(JSON.parse(f.server.donnees[collective])[Q].Lardons,300);
  f.store.clear();await f.api.pullPreferences();q.change();assert.equal(q.api.getNeed(Q,'Lardons',7),600);
  q.api.resetRecipeNeeds(Q);await f.api.pushPreferences();assert.deepEqual(JSON.parse(f.server.donnees[collective]),{});
  f.api.clearFamilyLocalData();f.server.donnees={[collective]:JSON.stringify({[Q]:{Lardons:450}})};
  await f.api.pullPreferences();q.change();assert.equal(q.api.getNeed(Q,'Lardons',6),450);
  f.api.clearFamilyLocalData();f.server.donnees={};await f.api.pullPreferences();q.change();assert.equal(q.api.getNeed(Q,'Lardons',6),200);
});
test('A1/A5 : le nouveau client conserve les clés inconnues et les changements distants non modifiés',async()=>{
  const f=family();f.server.donnees={[legacy]:'{}',future:'opaque'};await f.api.pullPreferences();
  f.server.donnees[legacy]=JSON.stringify({Autre:{Ail:0.2}});
  f.store.set(collective,JSON.stringify({[Q]:{Lardons:300}}));await f.api.pushPreferences();
  assert.equal(f.server.donnees.future,'opaque');assert.equal(JSON.parse(f.server.donnees[legacy]).Autre.Ail,0.2);
});
test('A1 : une récupération en échec ne supprime pas les personnalisations locales',async()=>{
  const f=family();f.store.set(collective,'{"Quiche lorraine":{"Lardons":300}}');f.server.error={message:'offline'};
  await assert.rejects(f.api.pullPreferences());assert.equal(JSON.parse(f.store.get(collective))[Q].Lardons,300);
});
test('A1 : un changement de famille pendant la lecture interrompt un envoi ou une récupération tardive',async()=>{
  const f=family();await f.api.pullPreferences();f.store.set(collective,JSON.stringify({[Q]:{Lardons:300}}));
  f.server.onRead=()=>f.api.setAccount('other');await f.api.pushPreferences();assert.equal(f.writes(),0);
  f.server.donnees={[collective]:JSON.stringify({[Q]:{Lardons:450}})};
  f.server.onRead=()=>f.api.setAccount('third');await f.api.pullPreferences();assert.equal(JSON.parse(f.store.get(collective))[Q].Lardons,300);
});
test('A5 risque reproduit : v976 remplace le JSON complet et perd une clé qu elle ignore',async()=>{
  const fixture=JSON.parse(read('tests/fixtures/family-preferences-v976.json'));
  const old=read('js/family/family-service.js').replace(/const PREFERENCE_KEYS=[\s\S]*?(?=const MISSING_KEYS=)/,fixture.keys).replace(/async function pushPreferences\(\)\{[\s\S]*?(?=function scheduleLocalSync\(\)\{)/,fixture.push);
  const f=family(old);f.server.donnees={[collective]:JSON.stringify({[Q]:{Lardons:300}})};
  await f.api.pullPreferences();f.store.set('courses-dish-servings-v1','4');await f.api.pushPreferences();
  assert.equal(f.server.donnees[collective],undefined,'reproduction documentée, pas une garantie de compatibilité');
});
test('A2 : ail ajouté à une recette proportionnelle et collective ; anciennes notes inchangées',()=>{
  const history=JSON.stringify({[Q]:{Ail:3}}),s=new Map([['courses-dish-contributions-v1',history]]),{api:a}=quantities(s);
  assert.equal(a.getNeed('Penne poulet crème','Ail',2),0.1);assert.ok(Math.abs(a.getNeed(Q,'Ail',6)-0.3)<1e-10);
  assert.equal(a.getPurchaseQuantity('Ail',a.getNeed(Q,'Ail',7)),1);
  a.setRecipeNeeds(Q,{Ail:0.2});assert.equal(a.getNeed(Q,'Ail',7),0.4);assert.equal(s.get('courses-dish-contributions-v1'),history);
});
test('A3 : conserves ajoutées et personnalisées sont nettes dans les deux modes, sans reconversion',()=>{
  const {api:a}=quantities();
  for(const [product,perPerson] of [['Pois chiches',100],['Haricots rouges',100],['Maïs en boîte',60]]){
    assert.equal(a.getNeed('Penne poulet crème',product,2),perPerson*2);
    assert.equal(a.getNeed(Q,product,6),perPerson*6);
    a.setRecipeNeeds(Q,{[product]:200});assert.equal(a.getNeed(Q,product,7),400);a.resetRecipeNeeds(Q);
    a.setRecipeNeeds('Penne poulet crème',{[product]:200});assert.equal(a.getNeed('Penne poulet crème',product,4),400);
    assert.doesNotMatch(a.formatDishNeed(Q,product,a.getNeed(Q,product,6)),/égoutté/);
  }
  assert.equal(a.getNeed('Curry pois chiches','Pois chiches',2),333.33);
  a.setRecipeNeeds('Curry pois chiches',{'Pois chiches':200});assert.equal(a.getNeed('Curry pois chiches','Pois chiches',2),200);
});
test('A7 : indisponibilité et conflit riz ont des codes et messages distincts',()=>{
  const service={recipeState:()=>null},a=quantities(new Map(),service).api;
  const unavailable=a.getRecipeIngredientIssue('Risotto poulet',['Riz arborio']);assert.equal(unavailable.code,'list-unavailable');
  service.recipeState=()=>({links:['Risotto poulet'],pendingOwners:{}});
  const conflict=a.getRecipeIngredientIssue('Risotto poulet',['Riz arborio']);assert.equal(conflict.code,'rice-conflict');assert.notEqual(conflict.message,unavailable.message);
  service.recipeState=()=>({links:['Autre plat'],manual:1,pendingOwners:{}});assert.equal(a.getRecipeIngredientIssue('Risotto poulet',['Riz arborio']),null);
});
test('A6 : unités explicites et nombres finis sans plafond culinaire arbitraire, génération simulée',()=>{
 const py=String.raw`
import sys,json,math
sys.path.insert(0,'scripts')
import integrate_dish as mod
sample={'tags':['Viandes'],'ingredients':['Ail','Pois chiches'],'description':'Test','needs':{'Ail':0.2,'Pois chiches':200},'need_units':{'Ail':'tête','Pois chiches':'g égoutté'}}
mod.api_json=lambda *a,**k:sample
mod.response_text=lambda p:json.dumps(p)
mod.parse_json_object=json.loads
for product in ['Ail','Pois chiches']:
    for value in [True,float('nan'),float('inf'),0,-1,0.001]:
        base=sample['needs'][product];sample['needs'][product]=value
        try: mod.infer_metadata('Test','Viandes',sample['ingredients'],'mock')
        except RuntimeError: pass
        else: raise AssertionError((product,value))
        sample['needs'][product]=base
for units in [{},{'Ail':'gousse','Pois chiches':'g égoutté'},{'Ail':'tête','Pois chiches':'g net'}]:
    base=sample['need_units'];sample['need_units']=units
    try: mod.infer_metadata('Test','Viandes',sample['ingredients'],'mock')
    except RuntimeError: pass
    else: raise AssertionError(units)
    sample['need_units']=base
assert mod.infer_metadata('Test','Viandes',sample['ingredients'],'mock')['needs']['Ail']==0.2
sample['needs']['Ail']=12
sample['needs']['Pois chiches']=6000
assert mod.infer_metadata('Grande préparation','Viandes',sample['ingredients'],'mock')['needs']['Pois chiches']==6000
`;
 const r=spawnSync('python3',['-c',py],{cwd:new URL('../',import.meta.url),encoding:'utf8'});assert.equal(r.status,0,r.stderr);
});
