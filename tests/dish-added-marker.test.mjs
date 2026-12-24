import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/catalog/dish-added-marker.js',import.meta.url),'utf8');
const normalize=value=>String(value||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const plain=value=>JSON.parse(JSON.stringify(value));

const markerStart=source.indexOf('function markerState(name){');
const markerEnd=source.indexOf('function syncCard(card){',markerStart);
assert.ok(markerStart>=0&&markerEnd>markerStart,'markerState introuvable');

function stateFor({ingredients,listed,recipe=null,total}){
  const context={
    window:recipe?{COURSES_DISH_SHEET:{ingredients:()=>recipe}}:{},
    entries:{Plat:{ingredients,...(total?{total}:{})}},
    trustedListNames:listed===null?null:new Set(listed.map(normalize)),
    normalize,
    result:null
  };
  vm.runInNewContext(source.slice(markerStart,markerEnd)+'\nresult=markerState("Plat");',context);
  return plain(context.result);
}

test('un état de liste inconnu ne marque jamais un plat comme complet',()=>{
  assert.deepEqual(stateFor({ingredients:['Tagliatelles','Saumon'],listed:null}),{state:'none',present:0,total:2});
});

test('le vert et le partiel dépendent uniquement de la liste réellement connue',()=>{
  assert.deepEqual(stateFor({ingredients:['Tagliatelles','Saumon','Crème fraîche','Citron'],listed:['Tagliatelles','Saumon','Crème fraîche','Citron']}),{state:'complete',present:4,total:4});
  assert.deepEqual(stateFor({ingredients:['Tagliatelles','Saumon','Crème fraîche','Citron'],listed:['Crème fraîche','Citron']}),{state:'partial',present:2,total:4});
});

test('un plat est complet seulement si toute sa recette actuelle est dans la liste (v1072)',()=>{
  const recipe=['Tagliatelles','Saumon','Crème fraîche','Citron'];
  // Un seul ingrédient coché dans la fiche : la note vaut (1), le plat reste partiel.
  assert.deepEqual(stateFor({ingredients:['Saumon'],total:1,listed:['Saumon'],recipe}),{state:'partial',present:1,total:4});
  assert.deepEqual(stateFor({ingredients:recipe,total:4,listed:recipe,recipe}),{state:'complete',present:4,total:4});
  // Recette du foyer sans citron : complète sans lui, même avec une ancienne note à 4.
  assert.deepEqual(stateFor({ingredients:recipe,total:4,listed:recipe.slice(0,3),recipe:recipe.slice(0,3)}),{state:'complete',present:3,total:3});
  // Le produit est dans la liste mais n'a pas été ajouté pour ce plat.
  assert.deepEqual(stateFor({ingredients:['Saumon'],listed:recipe,recipe}),{state:'partial',present:1,total:4});
});

const settleStart=source.indexOf('function commitDishEntry(name,ingredients,before=null,needs=null){');
const settleEnd=source.indexOf('function scheduleCards(){',settleStart);
assert.ok(settleStart>=0&&settleEnd>settleStart,'confirmation directe introuvable');

function settle(detail){
  const context={
    entries:{},
    localEntries:{},
    trustedListNames:new Set(['ancien']),
    trustedListQuantities:new Map([['ancien',1]]),
    pending:null,
    cleanIngredients:values=>[...new Set((Array.isArray(values)?values:[]).map(item=>String(item||'').trim()).filter(Boolean))].slice(0,20),
    saveLocalEntries(){context.saved=(context.saved||0)+1;},
    syncCards(){context.synced=(context.synced||0)+1;},
    clearPending(){context.pending=null;},
    requestAnimationFrame(fn){fn();return 1;},
    reconcileList(){context.reconciled=(context.reconciled||0)+1;},
    event:{detail},
    result:null
  };
  vm.runInNewContext(source.slice(settleStart,settleEnd)+'\nresult=consumeDishAddSettled(event);',context);
  return context;
}

test('la confirmation du plat enregistre immédiatement ses ingrédients puis force la réconciliation',()=>{
  const context=settle({
    name:'Tagliatelles au saumon',
    ingredients:['Tagliatelles','Saumon','Crème fraîche','Citron'],
    result:{added:1,failed:0,present:3}
  });
  assert.deepEqual(plain(context.entries['Tagliatelles au saumon'].ingredients),['Tagliatelles','Saumon','Crème fraîche','Citron']);
  // En attente de partage : la note « Plat : … » est écrite dans Home Assistant à la réconciliation suivante.
  assert.deepEqual(plain(context.localEntries['Tagliatelles au saumon'].ingredients),['Tagliatelles','Saumon','Crème fraîche','Citron']);
  assert.equal(context.saved,1);
  assert.equal(context.synced,1);
  assert.equal(context.reconciled,1);
  assert.equal(context.trustedListNames,null);
  assert.equal(context.trustedListQuantities,null);
});

test('une confirmation en erreur ne crée pas de faux état local',()=>{
  const context=settle({name:'Tagliatelles au saumon',ingredients:['Citron'],result:null});
  assert.equal(context.entries['Tagliatelles au saumon'],undefined);
  assert.equal(context.saved,undefined);
});

test('l état « Déjà dans Ma liste » est appliqué dans la même image que les quantités du plat',()=>{
  const start=source.indexOf('function scheduleCards(){'),end=source.indexOf('function bindMarkerEvents(){',start);
  const bindEnd=source.indexOf('\n}\n',end)+2;
  assert.ok(start>0&&end>start&&bindEnd>end,'liaisons du marqueur introuvables');
  const listeners=new Map(),frames=[];let guards=0;
  const context={
    cardFrame:0,reconcileFrame:0,guardFrame:0,
    ensureStyle(){},syncCards(){},reconcileList(){},syncDialogGuard(){guards+=1},
    requestAnimationFrame:fn=>{frames.push(fn);return frames.length},
    document:{addEventListener:(type,fn)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn)}}
  };
  vm.runInNewContext(source.slice(start,bindEnd)+';bindMarkerEvents();',context);
  frames.splice(0).forEach(fn=>fn());
  guards=0;
  // js/catalog/catalog-quantities.js publie l'événement depuis son image d'animation : un nouvel appel à
  // requestAnimationFrame repousserait la garde à l'image suivante (ligne active affichée une image).
  listeners.get('courses:dish-quantities-updated').forEach(fn=>fn());
  assert.equal(guards,1);
  assert.equal(frames.length,0);
});

test('un échec partiel ne valide que les ingrédients dont le besoin est confirmé',()=>{
  const context=settle({name:'Curry',ingredients:['Carottes','Riz'],result:{added:1,failed:1,present:0,needs:{Carottes:[300,'g']}}});
  assert.deepEqual(plain(context.entries.Curry.ingredients),['Carottes']);
  assert.deepEqual(plain(context.localEntries.Curry.needs),{Carottes:[300,'g']});
});
test('un plat dont tous les besoins échouent ne crée pas de marqueur',()=>{
  const context=settle({name:'Curry',ingredients:['Carottes'],result:{added:0,failed:1,present:0,needs:{}}});
  assert.equal(context.entries.Curry,undefined);
});

test('retrait d’un plat : Garder, la croix et un toucher en dehors ferment sans rien retirer (v1067)',()=>{
  const start=source.indexOf('function requestCancelDish(event){');
  const end=source.indexOf("document.addEventListener('courses:dish-cancel-requested'",start);
  assert.ok(start>=0&&end>start,'requestCancelDish introuvable');
  const element=()=>({handlers:{},addEventListener(type,handler){this.handlers[type]=handler}});
  const buttons={keep:element(),close:element(),confirm:element()};
  const dialog={...element(),dataset:{},open:false,setAttribute(){},
    querySelector:selector=>buttons[selector.match(/data-dish-cancel="(\w+)"/)?.[1]]||null,
    getBoundingClientRect:()=>({left:50,right:340,top:250,bottom:590}),
    showModal(){this.open=true},close(){this.open=false}};
  const context={cancelDish:'',window:{},document:{getElementById:()=>dialog},confirmCancelDish(){}};
  vm.createContext(context);
  vm.runInContext(source.slice(start,end),context);
  const open=()=>context.requestCancelDish({detail:{dish:'Burger maison'}});
  const closed=()=>!dialog.open&&context.cancelDish==='';
  open();buttons.keep.handlers.click();assert.ok(closed(),'Garder');
  open();buttons.close.handlers.click();assert.ok(closed(),'croix');
  open();dialog.handlers.click({target:dialog,clientX:10,clientY:100});assert.ok(closed(),'toucher en dehors');
  open();dialog.handlers.click({target:dialog,clientX:60,clientY:260});assert.ok(dialog.open,'marge de la carte');
  dialog.handlers.click({target:{},clientX:10,clientY:100});assert.ok(dialog.open,'contenu de la carte');
  assert.equal(context.cancelDish,'Burger maison');
});

test('retrait d’un plat confirmé : il quitte aussi le Planning, sauf si le retrait a échoué (v1074)',async()=>{
  const start=source.indexOf('async function confirmCancelDish(){');
  const end=source.indexOf('function requestCancelDish(event){',start);
  assert.ok(start>=0&&end>start,'confirmCancelDish introuvable');
  const run=async cancel=>{
    const removed=[];
    const context={cancelDish:'Raclette',localEntries:{},entries:{},saveLocalEntries(){},syncCards(){},scheduleReconcileList(){},
      showCancelToast(){},cancelResultMessage:()=>'',document:{getElementById:()=>null},
      window:{COURSES_LIST:{cancelDish:cancel},COURSES_MEAL_PLANNING:{removeDish:dish=>removed.push(dish)}}};
    vm.createContext(context);
    vm.runInContext(source.slice(start,end),context);
    await context.confirmCancelDish();
    return removed;
  };
  assert.deepEqual(await run(async()=>({removed:3,kept:0,failed:0})),['Raclette']);
  assert.deepEqual(await run(async()=>({removed:0,kept:0,failed:1})),[],'hors ligne : Ma liste et Planning restent d’accord');
  assert.deepEqual(await run(async()=>{throw new Error('réseau')}),[]);
});
