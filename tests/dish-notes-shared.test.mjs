import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const marker=readFileSync(new URL('../js/catalog/dish-added-marker.js',import.meta.url),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const norm=value=>String(value||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();

const start=app.indexOf('const DISH_NOTE_LINE=');
const end=app.indexOf('// Ajoute la note du plat',start);
assert.ok(start>=0&&end>start,'notes de plats introuvables dans js/core/app.js');
function notes(items){
  const context={state:{items},norm,itemUid:item=>String(item?.uid||''),isPendingItem:item=>String(item?.status||'needs_action')!=='completed',itemSummary:item=>String(item?.summary||'').trim(),result:null,input:null};
  vm.runInNewContext(app.slice(start,end)+'\nthis.parseDishNote=parseDishNote;this.withDishNote=withDishNote;this.withoutDishNote=withoutDishNote;this.dishNoteOwner=dishNoteOwner;this.listDishNotes=listDishNotes;this.listRecipeState=listRecipeState;this.recipeExcessUids=recipeExcessUids;',context);
  return context;
}

test('la note « Plat : … » s ajoute sans écraser le texte existant et cumule plusieurs plats',()=>{
  const {withDishNote,parseDishNote}=notes([]);
  assert.equal(withDishNote('','Spaghetti carbonara',4),'Plat : Spaghetti carbonara (4)');
  assert.equal(withDishNote('Bio de préférence','Spaghetti carbonara',4),'Bio de préférence\nPlat : Spaghetti carbonara (4)');
  const two=withDishNote('Plat : Spaghetti carbonara (4)','Spaghetti bolognaise',6);
  assert.equal(two,'Plats : Spaghetti carbonara (4), Spaghetti bolognaise (6)');
  assert.equal(withDishNote(two,'Spaghetti carbonara',5),'Plats : Spaghetti bolognaise (6), Spaghetti carbonara (5)');
  assert.deepEqual(plain(parseDishNote('Bio\nPlats : A (2), B (3)')),[{name:'A',total:2},{name:'B',total:3}]);
  assert.deepEqual(plain(parseDishNote('note libre sans plat')),[]);
});

test('les plats partagés se lisent depuis les articles encore à acheter',()=>{
  const {listDishNotes}=notes([
    {uid:'1',summary:'Pâtes',status:'needs_action',description:'Plats : Carbonara (3), Bolognaise (2)'},
    {uid:'2',summary:'Pâtes',status:'needs_action',description:'Plat : Carbonara (3)'},
    {uid:'3',summary:'Lardons',status:'needs_action',description:'Plat : Carbonara (3)'},
    {uid:'4',summary:'Crème',status:'completed',description:'Plat : Carbonara (3)'},
    {uid:'5',summary:'Lait',status:'needs_action'}
  ]);
  const dishes=Object.fromEntries(listDishNotes().map(entry=>[entry.name,entry]));
  assert.deepEqual(plain(dishes.Carbonara),{name:'Carbonara',total:3,ingredients:['Pâtes','Lardons']});
  assert.deepEqual(plain(dishes.Bolognaise),{name:'Bolognaise',total:2,ingredients:['Pâtes']});
});

test('le marqueur lit la liste partagée : un ingrédient acheté rend le plat partiel sur tous les appareils',()=>{
  const ms=marker.indexOf('function markerState(name){');
  const me=marker.indexOf('function syncCard(card){',ms);
  const context={entries:{Carbonara:{ingredients:['Pâtes','Lardons'],total:3}},trustedListNames:new Set(['pates','lardons']),normalize:norm,result:null};
  vm.runInNewContext(marker.slice(ms,me)+'\nresult=markerState("Carbonara");',context);
  assert.deepEqual(plain(context.result),{state:'partial',present:2,total:3});
});

test('js/core/app.js écrit la note dans Home Assistant et le marqueur ne garde plus les plats seulement en local',()=>{
  assert.match(app,/window\.COURSES_LIST=Object\.freeze\(\{getQuantity:productQuantity,ensureQuantity:ensureProductQuantity,dishNotes:listDishNotes,listUids:listItemUids,tagDish:tagDishItems,cancelDish:cancelDishItems,recipeState:listRecipeState,setManualGrams\}\)/);
  assert.match(app,/await todoService\('update_item',\{item:uid,description\}\)/);
  assert.match(marker,/window\.COURSES_LIST\?\.dishNotes\?\.\(\)/);
  assert.match(marker,/await tagDish\(dish,entry\.ingredients,entry\.needs\?\{needs:entry\.needs\}:\{before:entry\.before\|\|null\}\)/);
  assert.match(marker,/function reconcileList\(\)\{\s*rebuildEntries\(\);/);
});

test('« Ajouté pour » marque seulement les unités ajoutées par le plat et passe au plat suivant à l annulation',()=>{
  const {withDishNote,withoutDishNote,dishNoteOwner}=notes([]);
  const added=withDishNote('','Carbonara',4,{owner:true});
  assert.equal(added,'Plat : Carbonara (4)\nAjouté pour : Carbonara');
  const existing=withDishNote('Bio','Carbonara',4);
  assert.equal(existing,'Bio\nPlat : Carbonara (4)');
  // Une unité déjà « Ajouté pour » un plat garde ce plat quand un autre l utilise aussi.
  const shared=withDishNote(added,'Bolognaise',6,{owner:true});
  assert.equal(shared,'Plats : Carbonara (4), Bolognaise (6)\nAjouté pour : Carbonara');
  // Annuler Carbonara : l unité reste pour la Bolognaise, qui en devient responsable.
  assert.equal(withoutDishNote(shared,'Carbonara'),'Plat : Bolognaise (6)\nAjouté pour : Bolognaise');
  // Annuler le seul plat d une unité déjà présente : la note du plat disparaît, le texte reste.
  assert.equal(withoutDishNote(existing,'Carbonara'),'Bio');
  assert.equal(dishNoteOwner(withoutDishNote(added,'Carbonara')),'');
});

test('annuler un plat retire seulement ses unités ajoutées que rien d autre n utilise',()=>{
  const cs=app.indexOf('async function cancelDishItems(dish){');
  const ce=app.indexOf('window.COURSES_LIST=Object.freeze(',cs);
  const items=[
    {uid:'1',summary:'Spaghetti',status:'needs_action',description:'Plat : Carbonara (3)\nAjouté pour : Carbonara'},
    {uid:'2',summary:'Lardons',status:'needs_action',description:'Plats : Carbonara (3), Quiche (4)\nAjouté pour : Carbonara'},
    {uid:'3',summary:'Lait',status:'needs_action',description:'Plat : Carbonara (3)'},
    {uid:'4',summary:'Pain',status:'needs_action'}
  ];
  let saved=null;
  const context={state:{items,demo:true,locked:false},DEMO_KEY:'demo',loadJson:()=>items,saveJson:(key,value)=>{saved=value},saveLocalItems:value=>{saved=value},renderSelectionAndList(){},
    isPendingItem:item=>String(item?.status||'needs_action')!=='completed',itemSummary:item=>String(item?.summary||'').trim(),itemUid:item=>String(item?.uid||''),console,result:null};
  vm.runInNewContext(app.slice(start,end)+app.slice(cs,ce)+'\ncancelDishItems("Carbonara").then(value=>{result=value});',context);
  return new Promise(resolve=>setImmediate(resolve)).then(()=>{
    assert.deepEqual(plain(context.result),{removed:1,kept:2,failed:0});
    assert.deepEqual(plain(saved.map(item=>item.summary+' | '+(item.description||''))),['Lardons | Plat : Quiche (4)\nAjouté pour : Quiche','Lait | ','Pain | ']);
  });
});

test('le ✓ d un plat ajouté demande une annulation confirmée',()=>{
  const dishes=readFileSync(new URL('../js/catalog/dishes-ui.js',import.meta.url),'utf8');
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(dishes,/event\.target\.closest\('\.dish-add'\)&&\(card\.classList\.contains\('is-added'\)\|\|card\.classList\.contains\('is-partial'\)\)/);
  assert.match(dishes,/new CustomEvent\('courses:dish-cancel-requested'/);
  assert.match(marker,/document\.addEventListener\('courses:dish-cancel-requested',requestCancelDish\)/);
  assert.match(index,/<dialog id="dishCancelDialog"/);
  assert.match(marker,/window\.COURSES_LIST\.cancelDish\(dish\)/);
});

test('les besoins partagés conservent les notes libres, dédupliquent les occurrences et distinguent les achats manuels',()=>{
  const {withDishNote}=notes([]);
  const dish=withDishNote('Bio','Curry',2,{owner:true,need:[300,'g']});
  const manual=withDishNote('','Curry',2,{manual:true,need:[300,'g']});
  assert.match(dish,/Bio/);
  const {listRecipeState,withoutDishNote}=notes([
    {uid:'1',summary:'Carottes',description:dish},
    {uid:'2',summary:'Carottes',description:dish},
    {uid:'3',summary:'Carottes',description:manual},
    {uid:'4',summary:'Carottes',status:'completed',description:dish}
  ]);
  const info=plain(listRecipeState('Carottes'));
  assert.equal(info.manual,1);assert.equal(info.owned,2);
  assert.deepEqual(info.needs,{Curry:[300,'g']});
  assert.doesNotMatch(withoutDishNote(dish,'Curry'),/Besoins recettes/);
});
test('une divergence entre appareils ou une ancienne origine non attestée ne fabrique pas un poids',()=>{
  const {withDishNote}=notes([]);
  const {listRecipeState}=notes([
    {uid:'1',summary:'Carottes',description:withDishNote('','Curry',2,{owner:true,need:[300,'g']})},
    {uid:'2',summary:'Carottes',description:withDishNote('','Curry',2,{owner:true,need:[400,'g']})},
    {uid:'3',summary:'Poires',description:'Plat : Salade (2)'}
  ]);
  assert.equal(listRecipeState('Carottes').needs.Curry,null);
  assert.equal(listRecipeState('Poires').unknown,1);
});

test('la reprise historique conserve tous les identifiants, les notes et les articles manuels et est idempotente',async()=>{
  const begin=app.indexOf('async function tagDishItems(');
  const end=app.indexOf('// Annule un plat',begin);
  const items=[
    {uid:'1',summary:'Carottes',status:'needs_action',description:'Bio\nPlat : Curry (3)\nAjouté pour : Curry'},
    {uid:'2',summary:'Carottes',status:'needs_action',description:'Plat : Curry (3)'},
    {uid:'3',summary:'Pain',status:'needs_action',description:'Note libre'}
  ];
  let saved=items,writes=0;
  const context={state:{items,demo:true,locked:false,loading:false,error:''},norm,DEMO_KEY:'demo',
    loadJson:()=>saved,saveLocalItems:value=>{writes++;saved=value},renderSelectionAndList(){},
    isPendingItem:item=>item.status!=='completed',itemSummary:item=>item.summary,itemUid:item=>item.uid,console};
  vm.runInNewContext(app.slice(start,end)+';this.tag=tagDishItems;this.recipeState=listRecipeState;',context);
  assert.equal(await context.tag('Curry',['Carottes'],{needs:{Carottes:[300,'g']},restoreOnly:true}),true);
  assert.deepEqual(Array.from(saved,item=>item.uid),['1','2','3']);
  assert.match(saved[0].description,/Bio/);
  assert.match(saved[0].description,/Plat : Curry \(3\)/);
  assert.equal(saved[2].description,'Note libre');
  assert.deepEqual(plain(context.recipeState('Carottes').needs),{Curry:[300,'g']});
  assert.equal(context.recipeState('Carottes').manual,1);
  assert.equal(await context.tag('Curry',['Carottes'],{needs:{Carottes:[500,'g']},restoreOnly:true}),true);
  assert.equal(writes,1);
  assert.deepEqual(plain(context.recipeState('Carottes').needs),{Curry:[300,'g']});
});

test('une unité de recette non confirmée n est pas une recette validée',()=>{
  const {listRecipeState,listDishNotes}=notes([{uid:'1',summary:'Carottes',description:'Ajouté pour : Curry'}]);
  const info=listRecipeState('Carottes');
  assert.equal(info.owned,1);
  assert.deepEqual(plain(info.pendingOwners),{Curry:1});
  assert.deepEqual(plain(listDishNotes()),[]);
});

test('réduire les portions retire les seules unités de recette excédentaires, dans un ordre stable',()=>{
  const {withDishNote}=notes([]);
  const description=withDishNote('','A',1,{owner:true,need:[200,'g']});
  const items=[{uid:'z',summary:'Sauce tomate',description},{uid:'a',summary:'Sauce tomate',description},
    {uid:'manuel',summary:'Sauce tomate',description:'Note libre'},
    {uid:'acheté',summary:'Sauce tomate',status:'completed',description}];
  for(const order of [items,[...items].reverse()]){
    const c=notes(order);c.window={COURSES_QUANTITIES:{getPurchaseQuantity:(name,need)=>Math.ceil(need/400),getRecipeUnit:()=> 'g'}};
    assert.deepEqual([...c.recipeExcessUids(new Set([norm('Sauce tomate')]))],['z']);
  }
});

test('le recalcul ne retire rien en présence de besoins contradictoires ou d une écriture partielle',()=>{
  const {withDishNote}=notes([]);
  for(const description of [withDishNote('','A',1,{owner:true,need:[500,'g']}),'Ajouté pour : B','Plat : Héritage (1)']){
    const c=notes([{uid:'a',summary:'Sauce tomate',description:withDishNote('','A',1,{owner:true,need:[200,'g']})},{uid:'b',summary:'Sauce tomate',description}]);
    c.window={COURSES_QUANTITIES:{getPurchaseQuantity:()=>1,getRecipeUnit:()=> 'g'}};
    assert.deepEqual([...c.recipeExcessUids(new Set([norm('Sauce tomate')]))],[]);
  }
});

test('le recalcul conserve une contribution unique et les notes libres des occurrences excédentaires',()=>{
  const {withDishNote}=notes([]);
  for(const description of [withDishNote('','B',1,{owner:true,need:[80,'g']}),withDishNote('Note à préserver','A',1,{owner:true,need:[200,'g']})]){
    const c=notes([{uid:'a',summary:'Sauce tomate',description:withDishNote('','A',1,{owner:true,need:[200,'g']})},{uid:'z',summary:'Sauce tomate',description}]);
    c.window={COURSES_QUANTITIES:{getPurchaseQuantity:()=>1,getRecipeUnit:()=> 'g'}};
    assert.deepEqual([...c.recipeExcessUids(new Set([norm('Sauce tomate')]))],[]);
  }
});
