import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const catalog=read('js/catalog/catalog.js'),source=read('js/catalog/dishes-ui.js');
const context={};context.window=context;
vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
const between=(start,end)=>{
  const from=source.indexOf(start),to=source.indexOf(end,from);
  assert.ok(from>=0&&to>from,start+' introuvable');
  return source.slice(from,to);
};
vm.runInNewContext('const CATALOG=window.COURSES_CATALOG;'+
  between('const DISHES=Object.freeze([',']);')+']);'+
  between('const NON_FOOD_CATEGORIES=','function readRecipeCustomizations')+
  'window.result={names:[...RECIPE_NAMES],excluded:[...NON_FOOD_PRODUCTS],categories:[...NON_FOOD_CATEGORIES],dishes:DISHES};',context);
const {names,excluded,categories,dishes}=context.result;
const groups=context.COURSES_CATALOG.groups;
const all=Object.values(groups).flatMap(group=>Object.values(group).flat());

test('aucun produit hors alimentaire n est proposé comme ingrédient',()=>{
  const proposed=new Set(names);
  for(const category of categories){
    assert.ok(groups[category],category+' absente du catalogue');
    for(const name of Object.values(groups[category]).flat())assert.ok(!proposed.has(name),name);
  }
  for(const name of excluded)assert.ok(!proposed.has(name),name);
  for(const name of ['Shampoing','Javel','Couches','Filtres à café'])assert.ok(!proposed.has(name),name);
});

test('tous les produits alimentaires restent proposés',()=>{
  const removed=new Set([...excluded,...categories.flatMap(category=>Object.values(groups[category]).flat())]);
  assert.deepEqual([...names].sort(),all.filter(name=>!removed.has(name)).sort());
  for(const name of ['Riz à sushi','Poulet','Tomates','Lait infantile'])assert.ok(names.includes(name),name);
});

test('les recettes du catalogue ne contiennent que des produits alimentaires',()=>{
  const proposed=new Set(names);
  for(const dish of dishes)for(const name of dish.ingredients)assert.ok(proposed.has(name),dish.name+' : '+name);
});

test('la recherche et l ajout d un ingrédient utilisent la même liste',()=>{
  assert.match(source,/const matches=\[\.\.\.RECIPE_NAMES\]/);
  assert.match(source,/if\(!recipeCustomizationDish\|\|!RECIPE_NAMES\.has\(name\)\)return;/);
});
