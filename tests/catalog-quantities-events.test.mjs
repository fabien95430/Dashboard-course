import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('les quantités écoutent des événements propriétaires sans observer le DOM',()=>{
  const quantities=read('js/catalog/catalog-quantities.js');
  assert.doesNotMatch(quantities,/new MutationObserver/);
  assert.match(quantities,/document\.addEventListener\('courses:products-updated',scheduleProductRefresh\)/);
  assert.match(quantities,/document\.addEventListener\('courses:list-rendered',scheduleShoppingListRefresh\)/);
  assert.match(quantities,/document\.addEventListener\('courses:list-changed',[\s\S]*?scheduleShoppingListRefresh\(\);[\s\S]*?scheduleDishRefresh\(\)/);
  assert.match(quantities,/document\.addEventListener\('courses:dish-ingredients-rendered',\(\)=>\{\s*if\(dialog\?\.open\)decorateDishRows\(\);else scheduleDishRefresh\(\);/);
  assert.match(quantities,/if\(eventsBound\)return;[\s\S]*?eventsBound=true;/);
});

test('les propriétaires publient les changements après leurs rendus',()=>{
  const app=read('js/core/app.js');
  const dishes=read('js/catalog/dishes-ui.js');
  const grid=read('js/catalog/product-grid.js'),list=read('js/core/list-view.js');
  assert.match(grid,/function notifyProductsUpdated\(\)[\s\S]*?new CustomEvent\('courses:products-updated'\)/);
  assert.match(list,/function notifyListRendered\(\)[\s\S]*?new CustomEvent\('courses:list-rendered'\)/);
  const productRender=grid.slice(grid.indexOf('function renderProducts(){'),grid.indexOf('function setProductQuantity(',grid.indexOf('function renderProducts(){')));
  assert.match(productRender,/ensureProductGrid\(el,quantities\);/);
  assert.match(productRender,/syncProductGrid\(products,quantities\);/);
  assert.match(productRender,/notifyProductsUpdated\(\);/);
  assert.doesNotMatch(productRender,/replaceChildren\(/);
  assert.match(list,/function renderList\(\)[\s\S]*?bindListReorder\(el\);\s*notifyListRendered\(\)/);
  assert.match(dishes,/function publishDishSheetIngredients\(\)[\s\S]*?new CustomEvent\('courses:dish-ingredients-rendered',\{detail:\{dish:currentDish\.name\}\}\)/);
  // v1056 : au retour de « Modifier », les lignes de la fiche sont gardées ; les reconstruire faisait clignoter les coches.
  const update=dishes.slice(dishes.indexOf('function updateDishSheetIngredients(){'),dishes.indexOf('function syncDishSheetSummary(){'));
  assert.match(update,/rows\.get\(name\)\|\|dishIngredientRow\(name\)/);
  assert.match(update,/publishDishSheetIngredients\(\)/);
  assert.doesNotMatch(update,/innerHTML|replaceChildren/);
});

test('la synchronisation globale du catalogue ne publie qu après la mise à jour des cartes',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/function syncProductSelection\(\)\{[\s\S]*?productGrid\.syncSelection\(state\.preferences\.hideAdded\);\s*\}/);
  const grid=read('js/catalog/product-grid.js');
  const start=grid.indexOf('function syncSelection(');
  const end=grid.indexOf('window.COURSES_CATALOG_REQUEST_EMPTY=',start);
  assert.ok(start>=0&&end>start,'syncSelection introuvable');
  const sync=grid.slice(start,end);
  assert.match(sync,/updateProductCardQuantity\(card,name,/);
  assert.match(sync,/notifyProductsUpdated\(\);/);
  assert.doesNotMatch(sync,/setProductQuantity\(/);
});

test('un appui sur un ingrédient met à jour sa seule ligne sans reconstruire la fiche',()=>{
  const dishes=readFileSync(new URL('../js/catalog/dishes-ui.js',import.meta.url),'utf8');
  const start=dishes.indexOf('function syncDishSheetSummary(){'),end=dishes.indexOf('// Validation de la fiche plat',start);
  assert.ok(start>0&&end>start,'mise à jour de la sélection introuvable');
  const events=[];
  const label={textContent:''},check={textContent:'✓'};
  const row={dataset:{ingredient:'Lait'},classes:new Set(['is-selected']),attrs:{'aria-pressed':'true'},
    classList:{toggle(name,on){on?row.classes.add(name):row.classes.delete(name)}},
    setAttribute(name,value){row.attrs[name]=value},querySelector:()=>check};
  const context={
    currentDish:{name:'Hachis parmentier'},busyDish:null,selectedIngredients:new Set(['Lait','Beurre']),
    dishSheetCount:{textContent:''},dishConfirmButton:{disabled:false,querySelector:()=>label},
    CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail}},
    document:{dispatchEvent:event=>events.push(event)},
    renderDishSheetIngredients(){throw new Error('la fiche ne doit pas être reconstruite')}
  };
  vm.runInNewContext(dishes.slice(start,end)+';globalThis.toggleDishIngredient=toggleDishIngredient;',context);
  context.toggleDishIngredient(row);
  assert.equal(row.classes.has('is-selected'),false);
  assert.equal(row.attrs['aria-pressed'],'false');
  assert.equal(check.textContent,'');
  assert.equal(context.dishSheetCount.textContent,'1 ingrédient');
  assert.deepEqual(events.map(event=>[event.type,event.detail.ingredient,event.detail.selected]),[['courses:dish-selection-changed','Lait',false]]);
  // Une fois la quantité posée par js/catalog/catalog-quantities.js, la pastille « ×N » n'est plus touchée.
  row.dataset.dishQuantity='2';check.textContent='×2';
  context.toggleDishIngredient(row);
  assert.equal(check.textContent,'×2');
  assert.equal(context.dishSheetCount.textContent,'2 ingrédients');
  assert.equal(label.textContent,'Ajouter à ma liste');
  // Une quantité technique au poids reste interne et la coche suit la sélection.
  row.dataset.dishSelectionBadge='true';check.textContent='✓';
  context.toggleDishIngredient(row);
  assert.equal(check.textContent,'');
  assert.equal(row.dataset.dishQuantity,'2');
  context.toggleDishIngredient(row);
  assert.equal(check.textContent,'✓');
  assert.equal(row.dataset.dishQuantity,'2');
  const marker=readFileSync(new URL('../js/catalog/dish-added-marker.js',import.meta.url),'utf8');
  assert.match(marker,/document\.addEventListener\('courses:dish-selection-changed',syncDialogGuard\)/);
});
