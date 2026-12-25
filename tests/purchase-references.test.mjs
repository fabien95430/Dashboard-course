import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const context={window:{},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}}};
const catalog=read('js/catalog/catalog.js');
vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
const source=read('js/catalog/catalog-quantities.js');
vm.runInNewContext(source,context);
const api=context.window.COURSES_QUANTITIES;
const names=new Set(Object.values(context.window.COURSES_CATALOG.groups).flatMap(subs=>Object.values(subs).flat()));

test('chaque format d’achat vise un produit du catalogue et une quantité positive',()=>{
  const block=source.slice(source.indexOf('const PURCHASE_REFERENCES='),source.indexOf('const PRODUCT_META='));
  const entries=[...block.matchAll(/^\s*(?:'([^']+)'|"([^"]+)"):\{amount:(\d+),unit:'(g|ml|piece)'\}/gm)];
  assert.ok(entries.length>120);
  const seen=new Set();
  for(const [,a,b,amount] of entries){
    const name=a||b;
    assert.ok(names.has(name),name);
    assert.ok(!seen.has(name),'doublon : '+name);
    assert.ok(Number(amount)>0,name);
    seen.add(name);
  }
});

test('un ingrédient emballé est arrondi au paquet supérieur, sans changer d’unité',()=>{
  for(const [name,need,packs] of [['Feta',150,1],['Feta',201,2],['Fusilli',800,2],['Sucre roux',20,1],['Tofu',300,2],['Thym frais',2,1],['Haricots verts surgelés',1200,2]]){
    assert.equal(api.getRecipeUnit(name),'g',name);
    assert.equal(api.getPurchaseQuantity(name,need),packs,name);
  }
});

test('les produits vendus au poids gardent leur besoin exact',()=>{
  for(const name of ['Emmental','Comté','Viande hachée','Gingembre','Noix'])assert.equal(api.getManualEntryUnit(name),'g',name);
});

test('aucun plat ne demande quelques grammes de carottes ou d’oignons',()=>{
  for(const dish of ['Bœuf bourguignon','Blanquette de veau']){
    assert.equal(api.getNeed(dish,'Carottes',2),250);
    assert.equal(api.getNeed(dish,'Carottes',6),750);
    assert.equal(api.getNeed(dish,'Oignons jaunes',2),100);
  }
  const needs=source.slice(source.indexOf('const DISH_NEEDS_FOR_TWO='),source.indexOf('const COLLECTIVE_RECIPES='));
  for(const [,name,amount] of needs.matchAll(/'(Carottes|Oignons jaunes|Oignons rouges|Tomates|Pommes de terre|Courgettes|Poivrons|Aubergines)':([\d.]+)/g))assert.ok(Number(amount)>=50,name+' '+amount);
});
