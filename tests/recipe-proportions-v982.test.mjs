import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('js/catalog/catalog-quantities.js'),catalog=read('js/catalog/catalog.js');
const corrections=[
  [
    "Lasagnes bolognaise",
    "Lasagnes",
    200,
    125
  ],
  [
    "Gratin de courgettes",
    "Œufs",
    2,
    1
  ],
  [
    "Gratin de courgettes",
    "Fromage râpé",
    80,
    50
  ],
  [
    "Poulet paprika crème",
    "Crème fraîche",
    80,
    100
  ],
  [
    "Gratin pommes de terre",
    "Crème fraîche",
    100,
    150
  ],
  [
    "Tartiflette",
    "Reblochon",
    200,
    225
  ],
  [
    "Salade thon riz maïs",
    "Riz long",
    140,
    120
  ],
  [
    "Salade gésiers",
    "Gésiers",
    200,
    150
  ],
  [
    "Salade chèvre noix",
    "Noix",
    50,
    20
  ],
  [
    "Tacos bœuf",
    "Galettes de blé",
    2,
    4
  ],
  [
    "Boulettes sauce tomate",
    "Chapelure",
    40,
    25
  ],
  [
    "Boulettes riz",
    "Chapelure",
    40,
    25
  ],
  [
    "Gratin pommes de terre jambon",
    "Fromage râpé",
    100,
    60
  ],
  [
    "Gratin brocoli poulet",
    "Fromage râpé",
    80,
    50
  ],
  [
    "Pâtes pesto poulet",
    "Pesto",
    30,
    50
  ],
  [
    "Poulet parmesan tomate",
    "Mozzarella",
    125,
    75
  ],
  [
    "Poulet parmesan tomate",
    "Chapelure",
    50,
    35
  ],
  [
    "Velouté carottes",
    "Carottes",
    500,
    300
  ],
  [
    "Velouté carottes",
    "Pommes de terre",
    200,
    150
  ]
];
const legacy='courses-dish-need-overrides-v2',history='courses-dish-contributions-v1';
function load(store=new Map(),service){
  const c={window:{COURSES_LIST:service},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}};
  vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),c);
  vm.runInNewContext(source,c);
  return c.window.COURSES_QUANTITIES;
}
test('proportions sourcées : neuf corrections, de 1 à 12 personnes',()=>{
  const a=load();
  for(const [dish,name,,amount] of corrections){
    for(let n=1;n<=12;n++){
      const expected=name==='Œufs'?Math.ceil(amount*n/2):amount*n/2;
      assert.equal(a.getNeed(dish,name,n),expected,dish+' / '+name+' / '+n);
      assert.equal(a.getQuantity(dish,name,n),a.getPurchaseQuantity(name,expected));
    }
  }
});
test('les anciennes quantités personnalisées et contributions restent intactes, reset explicite',()=>{
  for(const [dish,name,before,after] of corrections){
    const recorded=JSON.stringify({[dish]:{[name]:before}});
    const store=new Map([[legacy,recorded],[history,recorded]]),a=load(store);
    assert.equal(a.getNeed(dish,name,2),before);
    assert.equal(a.getNeed(dish,name,4),2*before);
    assert.equal(store.get(history),recorded);
    a.resetRecipeNeeds(dish);
    assert.equal(a.getNeed(dish,name,2),after);
    assert.equal(store.get(history),recorded);
  }
});
test('les notes partagées historiques prévalent sur une recette dont la base a changé',()=>{
  const a=load();
  // Les formats d'achat restent dans le moteur, pas dans les données du test.
  const context={window:{},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}}};
  vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
  vm.runInNewContext(source,context);
  const windowlessPack=name=>context.window.COURSES_PRODUCT_PACKS[name];
  for(const [dish,name,before] of corrections){
    const unit=a.getRecipeUnit(name),owned=a.getPurchaseQuantity(name,before);
    const info={count:owned,owned,manual:0,unknown:0,measured:0,measuredItems:0,links:[dish],needs:{[dish]:[before,unit]},pendingOwners:{}};
    const service={recipeState:()=>info},b=load(new Map(),service);
    const reference=windowlessPack(name);
    const expected=reference&&reference.unit===unit?a.formatNeed(name,owned*reference.amount):a.formatNeed(name,before);
    assert.equal(b.getShoppingAmount(name),expected,dish+' / '+name);
    assert.equal(b.getCumulativeQuantity(dish,name,2),a.getQuantity(dish,name,2));
    // Une ancienne note conserve sa quantité brute : elle ne doit pas être remplacée à la lecture.
    assert.deepEqual(info.needs[dish],[before,unit]);
  }
});
test('cumul de crème de deux plats et annulation via les notes partagées',()=>{
  const first='Gratin pommes de terre',second='Poulet paprika crème';
  const base=load(),needs={[first]:[base.getNeed(first,'Crème fraîche',2),'ml'],[second]:[base.getNeed(second,'Crème fraîche',2),'ml']};
  let links=[first,second];
  let manual=0;
  const service={recipeState:()=>({count:2+manual,manual,owned:2,unknown:0,measured:0,measuredItems:0,links,needs,pendingOwners:{}})};
  const a=load(new Map(),service);
  assert.equal(base.getPurchaseQuantity('Crème fraîche',250),2);
  assert.equal(a.getShoppingAmount('Crème fraîche'),'40 cl');
  manual=1;
  assert.equal(a.getShoppingAmount('Crème fraîche'),'60 cl');
  links=[first];
  assert.equal(base.getPurchaseQuantity('Crème fraîche',150),1);
  assert.equal(a.getShoppingAmount('Crème fraîche'),'40 cl');
  manual=0;
  assert.equal(a.getShoppingAmount('Crème fraîche'),'20 cl');
});

test('v985 : ingrédients de base ajoutés, calculs et anciennes personnalisations conservés',()=>{
  const additions=[["Poulet parmesan tomate",{"Farine":25,"Œufs":1}],["Riz poulet curry coco",{"Oignons jaunes":100}],["Crevettes curry coco",{"Oignons jaunes":50}],["Curry pois chiches",{"Oignons jaunes":80,"Ail":0.1}],["Couscous merguez",{"Bouillon cubes":10}],["Couscous poulet légumes",{"Oignons jaunes":100,"Bouillon cubes":10}],["Crème brûlée",{"Sucre roux":20}]];
  const dishes=read('js/catalog/dishes-ui.js');
  const a=load();
  for(const [dish,entries] of additions){
    const row=dishes.split('\n').find(line=>line.includes("{name:'"+dish+"',photoId:"));
    assert.ok(row,dish);
    for(const [name,amount] of Object.entries(entries)){
      assert.ok(row.includes("'"+name+"'"),dish+' / '+name);
      for(let n=1;n<=12;n++){
        const expected=name==='Œufs'?Math.ceil(amount*n/2):amount*n/2;
        assert.ok(Math.abs(a.getNeed(dish,name,n)-expected)<1e-8);
        assert.equal(a.getQuantity(dish,name,n),a.getPurchaseQuantity(name,expected));
      }
      const recorded=JSON.stringify({[dish]:{[name]:amount*2}});
      const store=new Map([[legacy,recorded],[history,recorded]]),custom=load(store);
      assert.equal(custom.getNeed(dish,name,2),amount*2);
      assert.equal(store.get(history),recorded);
    }
  }
});
test('v985 : une ancienne sélection de recette reste inchangée, nouvelle sélection complète',()=>{
  const dishes=read('js/catalog/dishes-ui.js'),marker='recipeCustomizations=readRecipeCustomizations();';
  assert.ok(dishes.includes(marker));
  const prefix=dishes.slice(0,dishes.indexOf(marker)+marker.length)+'\nwindow.testSelect=name=>selectedDefaultsForDish(DISHES.find(d=>d.name===name));})();';
  const base={"Poulet parmesan tomate":["Escalopes de poulet","Sauce tomate","Parmesan","Mozzarella","Chapelure"],"Riz poulet curry coco":["Poulet","Riz basmati","Lait de coco","Curry"],"Crevettes curry coco":["Crevettes","Riz basmati","Lait de coco","Curry"],"Curry pois chiches":["Pois chiches","Lait de coco","Tomates pelées","Épinards","Riz basmati","Curry"],"Couscous merguez":["Couscous","Merguez","Carottes","Courgettes","Pois chiches","Tomates"],"Couscous poulet légumes":["Couscous","Poulet","Carottes","Courgettes"],"Crème brûlée":["Crème liquide","Œufs","Sucre","Vanille"]};
  for(const custom of [false,true]){
    const context={window:{COURSES_TEXT:{key:s=>s,slug:s=>s}},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:k=>custom&&k==='courses-dish-customizations-v1'?JSON.stringify(base):null,setItem(){throw Error('écriture inattendue')}}};
    vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
    vm.runInNewContext(prefix,context);
    for(const [dish,previous] of Object.entries(base)){
      const expected=custom?previous:[...previous,...Object.keys(Object.fromEntries([["Poulet parmesan tomate",{"Farine":25,"Œufs":1}],["Riz poulet curry coco",{"Oignons jaunes":100}],["Crevettes curry coco",{"Oignons jaunes":50}],["Curry pois chiches",{"Oignons jaunes":80,"Ail":0.1}],["Couscous merguez",{"Bouillon cubes":10}],["Couscous poulet légumes",{"Oignons jaunes":100,"Bouillon cubes":10}],["Crème brûlée",{"Sucre roux":20}]])[dish])];
      assert.deepEqual(Array.from(context.window.testSelect(dish)),expected);
    }
  }
});
