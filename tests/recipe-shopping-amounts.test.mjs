import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
function model(info,legacy={}){
  const storage=new Map([['courses-dish-contributions-v1',JSON.stringify(legacy)]]);
  const context={window:{COURSES_LIST:{recipeState:()=>info}},document:{readyState:'loading',addEventListener(){}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}};
  const catalog=read('js/catalog/catalog.js');vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
  vm.runInNewContext(read('js/catalog/catalog-quantities.js'),context);
  return context.window.COURSES_QUANTITIES;
}
const row=(manual,needs,links=Object.keys(needs),unknown=0)=>({count:manual+3,manual,owned:3,unknown,needs,links});
test('un ajout manuel seul reste sans grammage ; une recette conserve ses 300 g',()=>{
  assert.equal(model(row(1,{})).getShoppingAmount('Carottes'),'');
  assert.equal(model(row(0,{Curry:[300,'g']})).getShoppingAmount('Carottes'),'300 g');
  assert.equal(model(row(1,{Curry:[300,'g']})).getShoppingAmount('Carottes'),'425 g');
});
test('plusieurs plats sont cumulés avant arrondi, y compris les pots partagés',()=>{
  assert.equal(model(row(1,{A:[300,'g'],B:[150,'g']})).getShoppingAmount('Carottes'),'575 g');
  assert.equal(model(row(0,{A:[200,'g'],B:[80,'g']})).getShoppingAmount('Sauce tomate'),'400 g');
  assert.equal(model(row(1,{A:[200,'g'],B:[80,'g']})).getShoppingAmount('Sauce tomate'),'800 g');
  assert.equal(model(row(0,{A:[200,'g'],B:[280,'g']})).getShoppingAmount('Sauce tomate'),'800 g');
  assert.equal(model(row(0,{A:[1.5,'piece']})).getShoppingAmount('Pommes'),'1,5 pièces');
});
test('la reprise historique demande une note correspondante et ne remplace jamais une quantité partagée',()=>{
  const old={Curry:{Carottes:300}};
  assert.equal(model(row(1,{},['Curry']),old).getShoppingAmount('Carottes'),'425 g');
  assert.equal(model(row(1,{},[]),old).getShoppingAmount('Carottes'),'');
  assert.equal(model(row(1,{Curry:[250,'g']}),old).getShoppingAmount('Carottes'),'375 g');
  assert.equal(model(row(1,{Curry:null}),old).getShoppingAmount('Carottes'),'Quantité à vérifier');
  assert.equal(model(row(0,{},['Curry'])).getShoppingAmount('Carottes'),'Quantité à vérifier');
  assert.equal(model(row(0,{Curry:[300,'g']},['Curry'],1)).getShoppingAmount('Carottes'),'Quantité à vérifier');
  assert.equal(model(row(1,{Curry:[300,'g']})).getShoppingAmount('Bœuf'),'300 g + 1 unité');
});

test('les quantités à la pièce ne prennent pas le pas technique de 100 g',()=>{
  assert.equal(model(row(0,{})).getPurchaseQuantity('Saucisses',3),3);
  assert.equal(model(row(0,{})).getPurchaseQuantity('Pommes',2),2);
});

test('formats sourcés : le besoin des recettes est arrondi au paquet après cumul',()=>{
  const packs=[["Champignons",250,"g"],["Épinards",300,"g"],["Gésiers",300,"g"],["Raclette",400,"g"],["Sauce César",200,"ml"],["Curcuma",40,"g"],["Chili",40,"g"],["Chorizo",200,"g"],["Reblochon",450,"g"],["Chèvre",200,"g"],["Basilic",20,"g"],["Ciboulette",20,"g"],["Persil",20,"g"],["Romarin frais",20,"g"],["Jambon cru",100,"g"],["Rosette",100,"g"],["Gélatine",9,"piece"],["Vin blanc",750,"ml"]];
  for(const [name,amount,unit] of packs){
    const api=model(row(0,{Curry:[amount/2,unit]}));
    assert.equal(api.getPurchaseQuantity(name,amount/2),1,name);
    assert.equal(api.getShoppingAmount(name),api.formatNeed(name,amount),name);
    assert.equal(model(row(1,{Curry:[amount/2,unit]})).getShoppingAmount(name),api.formatNeed(name,amount*2),name+' manuel + plat');
    assert.equal(model(row(1,{})).getShoppingAmount(name),'',name+' manuel seul');
  }
});
test('poids brut individuel sourcé, distinct d un conditionnement',()=>{
  assert.equal(model(row(1,{Curry:[300,'g']})).getShoppingAmount('Brocoli'),'800 g');
  assert.equal(model(row(1,{Curry:[100,'g']})).getShoppingAmount('Tomates'),'230 g');
});
test('reprise des deux plats qui partagent un produit, sans boucle ni écriture de quantité inconnue',async()=>{
  const source=read('js/catalog/catalog-quantities.js');
  const start=source.indexOf('function migrateLegacyQuantities(){');
  const end=source.indexOf('function shoppingAmount(',start);
  assert.ok(start>=0&&end>start);
  const needs={},calls=[];
  let refreshes=0;
  const info=()=>({links:['A','B'],needs:{...needs},signature:JSON.stringify(needs)});
  const context={pending:false,migrationRunning:false,migrationSignature:'',migrationGeneration:0,
    shoppingList:{querySelector:()=>null},readDishContributions:()=>({A:{Carottes:300},B:{Carottes:150},C:{Carottes:900}}),
    recipeUnitFor:()=> 'g',console,
    scheduleShoppingListRefresh(){refreshes++},
    window:{COURSES_LIST:{recipeState:info,async tagDish(dish,names,options){
      assert.deepEqual(Array.from(names),['Carottes']);
      assert.equal(options.restoreOnly,true);
      calls.push(dish);needs[dish]=options.needs.Carottes;return true;
    }}}
  };
  vm.runInNewContext(source.slice(start,end)+';this.migrate=migrateLegacyQuantities;',context);
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(calls,['A']);assert.equal(refreshes,1);
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(calls,['A','B']);assert.equal(refreshes,2);
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(calls,['A','B']);assert.equal(refreshes,2);
  assert.deepEqual(JSON.parse(JSON.stringify(needs)),{A:[300,'g'],B:[150,'g']});
});

test('la reprise réessaie après un échec temporaire sans boucle de tentatives',async()=>{
  const source=read('js/catalog/catalog-quantities.js');
  const start=source.indexOf('function migrateLegacyQuantities(){');
  const end=source.indexOf('function shoppingAmount(',start);
  let attempts=0,refreshes=0;
  const needs={};
  const context={pending:false,migrationRunning:false,migrationSignature:'',migrationGeneration:0,
    shoppingList:{querySelector:()=>null},readDishContributions:()=>({A:{Carottes:300}}),
    recipeUnitFor:()=> 'g',console,scheduleShoppingListRefresh(){refreshes++},
    window:{COURSES_LIST:{recipeState:()=>({links:['A'],needs:{...needs},signature:JSON.stringify(needs)}),
      async tagDish(){attempts++;if(attempts===1)return false;needs.A=[300,'g'];return true}}}};
  vm.runInNewContext(source.slice(start,end)+';this.migrate=migrateLegacyQuantities;',context);
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(attempts,1);assert.equal(refreshes,0,'aucune boucle automatique sur erreur');
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(attempts,2,'un nouvel événement liste permet la reprise');
  assert.deepEqual(needs,{A:[300,'g']});
  context.migrate();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(attempts,2,'reprise idempotente après succès');
});
