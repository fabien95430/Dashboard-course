import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Œufs (v946) : un tap sur + ouvre le sélecteur du Catalogue au nombre d'œufs (pas de 1, 1 à 99).
// Le nombre est un seul article portant « Quantité manuelle v1 : 12 pièces », additionné aux plats à la pièce près.
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js');
// Unités et sélecteur : module réel js/catalog/quantity-editor.js.
const editor=read('js/catalog/quantity-editor.js');
function editorUnits(quantities){
  const context={window:{COURSES_TEXT:{escape:String},COURSES_QUANTITIES:quantities}};
  vm.runInNewContext(editor,context);
  const {MANUAL_UNITS,MANUAL_GRAMS_MAX,unitLabel}=context.window.COURSES_QUANTITY_EDITOR;
  return {MANUAL_UNITS,MANUAL_GRAMS_MAX,manualUnitLabel:unitLabel};
}

function quantities(info){
  const context={window:{COURSES_LIST:{recipeState:()=>info}},document:{readyState:'loading',addEventListener(){}},
    localStorage:{getItem:()=>null,setItem(){}}};
  const catalog=read('js/catalog/catalog.js');vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
  vm.runInNewContext(read('js/catalog/catalog-quantities.js'),context);
  return context.window.COURSES_QUANTITIES;
}
const row=({manual=0,measured=0,needs={},owned=0})=>({count:manual+(measured?1:0)+owned,manual,owned,unknown:0,measured,measuredItems:measured?1:0,needs,links:Object.keys(needs),pendingOwners:{}});

test('seuls les œufs se choisissent au nombre, en démarrant à une boîte de 6',()=>{
  const api=quantities(null);
  assert.equal(api.getManualEntryUnit('Œufs'),'piece');
  assert.equal(api.getManualStartGrams('Œufs'),6);
  // v948 : seuls les œufs s'ouvrent d'un tap ; tranches, pains, wraps et galettes passent au nombre par appui long.
  assert.equal(api.getManualOpensOnTap('Œufs'),true);
  assert.equal(api.getManualCountLabel('Œufs'),'œufs');
  for(const name of ['Avocat','Citrons','Lait'])assert.equal(api.getManualEntryUnit(name),'unit',name);
  assert.equal(api.getManualEntryUnit('Carottes'),'g');
});

test('Ma liste : nombre d\'œufs seul, puis ajouté aux plats sans arrondi à la boîte',()=>{
  assert.equal(quantities(row({measured:12})).getShoppingAmount('Œufs'),'12 pièces');
  assert.equal(quantities(row({measured:12,needs:{'Spaghetti carbonara':[2,'piece']},owned:1})).getShoppingAmount('Œufs'),'14 pièces');
  // Sans nombre choisi, les plats gardent l'arrondi à la boîte de 6.
  assert.equal(quantities(row({needs:{'Spaghetti carbonara':[2,'piece']},owned:1})).getShoppingAmount('Œufs'),'6 pièces');
});

// Service de liste réel avec adaptateurs déterministes (même découpage que catalog-manual-grams).
const start=app.indexOf('const DISH_NOTE_LINE='),end=app.indexOf('function listItemUids(',start);
function list({items=[],online=true}={}){
  const calls=[];
  const state={entity:'todo.courses',demo:false,locked:false,loading:false,error:false,productBusy:new Set(),items,usage:{}};
  const norm=value=>String(value||'').toLowerCase();
  const context={
    window:{},state,norm,console,
    BY_NAME:new Map(['Œufs','Carottes'].map(name=>[norm(name),{name}])),
    manualEntryUnit:name=>name==='Œufs'?'piece':'g',
    ...editorUnits({getManualEntryUnit:name=>name==='Œufs'?'piece':'g'}),
    catalogQuantityQueue:new Map(),
    itemSummary:item=>String(item?.summary||''),itemUid:item=>String(item?.uid||''),
    isPendingItem:item=>String(item?.status||'needs_action')!=='completed',
    recordUsage(){},toast(message){calls.push(['toast',message])},status(){},renderSelectionAndList(){},
    socketReady:()=>online,
    async todoService(service,data){calls.push([service,data]);
      if(service==='add_item')state.items=[...state.items,{uid:'new',summary:data.item,status:'needs_action',description:data.description}];
      if(service==='update_item')state.items=state.items.map(item=>item.uid===data.item?{...item,description:data.description}:item);
    },
    async completeTodoItem(uid){calls.push(['complete',uid]);state.items=state.items.filter(item=>item.uid!==uid)},
    async refreshItems(){},
    async addItem(name,options){calls.push(['offline-add',name,options.description]);return true}
  };
  vm.runInNewContext(app.slice(start,end)+';this.api={setManualGrams,listRecipeState,manualGramsState,formatManualGrams};',context);
  return {api:context.api,state,calls};
}
const egg=(uid,description)=>({uid,summary:'Œufs',status:'needs_action',...(description?{description}:{})});
const plain=value=>JSON.parse(JSON.stringify(value));

test('le nombre d\'œufs remplace les boîtes du compteur et garde les œufs des plats',async()=>{
  const DISH='Plat : Carbonara (2)\nBesoins recettes v1 : [["Carbonara",2,"piece"]]\nAjouté pour : Carbonara';
  const s=list({items:[egg('a'),egg('b'),egg('c',DISH)]});
  assert.equal(await s.api.setManualGrams('Œufs',12),true);
  assert.deepEqual(plain(s.calls.filter(call=>call[0]!=='toast')),[
    ['add_item',{item:'Œufs',description:'Quantité manuelle v1 : 12 pièces'}],
    ['complete','a'],['complete','b']
  ]);
  assert.deepEqual(plain(s.api.manualGramsState('Œufs')),{grams:12,items:1});
  assert.equal(s.api.listRecipeState('Œufs').measured,12);
  assert.equal(s.api.formatManualGrams('Œufs',12),'12 œufs');
  assert.ok(s.calls.some(call=>call[0]==='toast'&&call[1]==='Œufs · 12 œufs'));
});

test('0 retire le nombre choisi et les boîtes, jamais les œufs des plats ; plus de 99 est refusé',async()=>{
  const s=list({items:[egg('a','Quantité manuelle v1 : 12 pièces'),egg('b'),egg('c','Plat : Carbonara (2)\nAjouté pour : Carbonara')]});
  assert.equal(await s.api.setManualGrams('Œufs',100),false);
  assert.equal(await s.api.setManualGrams('Œufs',0),true);
  assert.deepEqual(s.state.items.map(item=>item.uid),['c']);
});

test('Catalogue : un tap sur + ouvre le sélecteur des œufs, l\'appui long reste réservé au poids',()=>{
  assert.match(editor,/if\(manualOpensOnTap\(name\)\)\{openProductQuantityEditor\(card,name\);return\}/);
  assert.match(editor,/getManualOpensOnTap\?\.\(name\)/);
  assert.match(editor,/if\(manualEntryUnit\(name\)==='unit'\)return;\s*pointerId=/);
  assert.match(editor,/piece:Object\.freeze\(\{step:1,max:99,factor:1,label:'œufs'/);
});

// v948 : jambon, blanc de poulet, pains, wraps et galettes au nombre, par appui long, avec leur mot.
test('produits au nombre : appui long, départ au paquet, mot propre au produit',()=>{
  const api=quantities(null);
  const expected={'Jambon blanc':[4,'tranches'],'Blanc de poulet':[4,'tranches'],'Pains burger':[4,'pains'],
    'Pains hot-dog':[4,'pains'],'Wraps':[6,'wraps'],'Galettes de blé':[8,'galettes']};
  for(const [name,[start,label]] of Object.entries(expected)){
    assert.equal(api.getManualEntryUnit(name),'piece',name);
    assert.equal(api.getManualStartGrams(name),start,name);
    assert.equal(api.getManualCountLabel(name),label,name);
    assert.equal(api.getManualOpensOnTap(name),false,name);
  }
  assert.equal(api.getManualCountLabel('Carottes'),'');
  assert.equal(quantities(row({measured:8})).getShoppingAmount('Jambon blanc'),'8 pièces');
  assert.equal(quantities(row({measured:8,needs:{'Croque-monsieur':[2,'piece']},owned:1})).getShoppingAmount('Jambon blanc'),'10 pièces');
});

test('le badge et le sélecteur affichent le mot du produit au nombre',()=>{
  const {manualUnitLabel}=editorUnits({getManualEntryUnit:()=>'piece',getManualCountLabel:name=>name==='Jambon blanc'?'tranches':''});
  assert.equal(manualUnitLabel('Jambon blanc'),'tranches');
  assert.equal(manualUnitLabel('Œufs'),'œufs');
});
