import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('les images produit suivent les rendus propriétaires sans observer le DOM',()=>{
  const source=read('js/catalog/product-item-images.js');
  assert.doesNotMatch(source,/new MutationObserver/);
  assert.match(source,/document\.addEventListener\('courses:products-updated',scheduleDecorateProducts\)/);
  assert.match(source,/document\.addEventListener\('courses:list-rendered',scheduleDecorateList\)/);
  assert.match(source,/function scheduleDecorateProducts\(\)[\s\S]*decorateProducts\(\)/);
  assert.match(source,/function scheduleDecorateList\(\)[\s\S]*decorateList\(\)/);
  assert.doesNotMatch(source,/scheduleDecorateAll/);
});

test('le marqueur des plats suit les événements métier sans observer le DOM',()=>{
  const marker=read('js/catalog/dish-added-marker.js');
  assert.doesNotMatch(marker,/new MutationObserver/);
  for(const event of ['courses:dishes-rendered','courses:list-rendered','courses:list-changed','courses:dish-quantities-updated','courses:dish-sheet-opened']){
    assert.ok(marker.includes("document.addEventListener('"+event+"'"),event+' absent du marqueur');
  }
  assert.match(marker,/new CustomEvent\('courses:dish-availability-updated'/);
  // Le bouton « Ajouter » appartient à js/catalog/dishes-ui.js : le marqueur suit l'événement de demande d'ajout, sans intercepter le clic.
  assert.match(marker,/document\.addEventListener\('courses:dish-add-requested'/);
  assert.doesNotMatch(marker,/stopImmediatePropagation|document\.addEventListener\('click'/);
  const dishes=read('js/catalog/dishes-ui.js');
  assert.match(dishes,/dishConfirmButton\.addEventListener\('click',confirmDishAdd\)/);
  assert.match(dishes,/new CustomEvent\('courses:dish-add-requested'/);
  assert.match(dishes,/new CustomEvent\('courses:dish-add-settled'/);
});

test('les propriétaires publient les rendus de plats et les quantités décorées',()=>{
  const dishes=read('js/catalog/dishes-ui.js');
  const quantities=read('js/catalog/catalog-quantities.js');
  assert.match(dishes,/new CustomEvent\('courses:dishes-rendered',\{detail:\{count\}\}\)/);
  assert.match(dishes,/new CustomEvent\('courses:dish-sheet-opened',\{detail:\{dish:dish\.name\}\}\)/);
  assert.match(quantities,/new CustomEvent\('courses:dish-quantities-updated',\{detail:\{dish:currentDish\(\)\}\}\)/);
});

test('l historique des achats consomme les événements métier sans observer le DOM ni lire les toasts',()=>{
  const history=read('js/catalog/purchase-intelligence.js');
  assert.doesNotMatch(history,/new MutationObserver/);
  assert.doesNotMatch(history,/consumeToast|toastObserver|dishObserver|const WATCH_TTL=|undoRecords|undoRecorded|watchPurchase|cancelPurchase/);
  assert.match(history,/document\.addEventListener\('courses:purchase-settled',consumePurchaseSettled\)/);
  assert.match(history,/document\.addEventListener\('courses:dish-add-settled',consumeDishAddSettled\)/);
  for(const event of ['courses:dish-ingredients-rendered','courses:dish-quantities-updated','courses:dish-availability-updated','courses:dish-sheet-opened','courses:quantities-ready']){
    assert.ok(history.includes("document.addEventListener('"+event+"',scheduleDish)"),event+' absent de l historique');
  }
});

test('Ma liste publie l achat accepté avec sa quantité et l état hors ligne',()=>{
  const app=read('js/core/app.js');
  // v949 : l'achat publie aussi la quantité affichée dans Ma liste (g, cl, pièces) pour l'historique des courses.
  // v1029 : l'achat porte aussi son identifiant, l'heure du coché et les articles cochés (service famille).
  assert.match(app,/function publishPurchaseSettled\(name,quantity,queued=false,amount='',uids=\[\]\)/);
  assert.match(app,/id:purchaseId\(\),\s*at:Date\.now\(\),/);
  assert.match(app,/new CustomEvent\('courses:purchase-settled',\{detail:\{/);
  assert.match(app,/quantity:Math\.max\(1,Number\(quantity\)\|\|1\)/);
  assert.match(app,/queued:Boolean\(queued\)/);
  assert.match(app,/amount:String\(amount\|\|''\)/);
  assert.match(app,/publishPurchaseSettled\(item,group\.count,false,purchaseAmount\)/);
  assert.match(app,/publishPurchaseSettled\(item,group\.count,true,purchaseAmount\)/);
});

test('P1 termine le découplage des états globaux et demandes manquantes',()=>{
  const app=read('js/core/app.js');
  const missing=read('js/catalog/missing-products-dishes.js');
  const fixes=read('js/catalog/missing-products-openai.js');
  assert.match(app,/new CustomEvent\('courses:status-changed'/);
  assert.match(app,/new CustomEvent\('courses:lock-changed'/);
  assert.match(app,/new CustomEvent\('courses:dialog-opened'/);
  assert.doesNotMatch(missing,/new MutationObserver/);
  assert.match(missing,/window\.addEventListener\(REQUESTS\.eventName/);
  assert.match(missing,/document\.addEventListener\('courses:products-updated',reconcileProducts\)/);
  assert.match(missing,/document\.addEventListener\('courses:dishes-rendered'/);
  assert.doesNotMatch(fixes,/new MutationObserver/);
});

