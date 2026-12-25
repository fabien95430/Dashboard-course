import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import test from 'node:test';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');

const formerObserverModules=[
  'js/catalog/dish-local-images.js','js/ui/settings-tab-badge.js','js/ui/app-ui.js','js/ui/error-center.js','js/catalog/repurchase-soon.js',
  'js/catalog/missing-products-dishes.js','js/catalog/missing-products-openai.js','js/admin/catalog-product-admin.js','js/catalog/missing-products-popup-ui.js',
  'js/catalog/product-item-images.js','js/catalog/catalog-quantities.js','js/catalog/dish-added-marker.js','js/catalog/purchase-intelligence.js','js/ui/settings-ui.js'
];

test('P1 ne conserve plus de MutationObserver dans les modules applicatifs concernés',()=>{
  for(const file of formerObserverModules)assert.doesNotMatch(read(file),/new MutationObserver/,file+' conserve un MutationObserver');
  assert.equal(existsSync(new URL('../error-feedback-bridge.js',import.meta.url)),false,'le bridge de lecture des toasts doit être supprimé');
});

test('les propriétaires publient les cycles transverses restants',()=>{
  const app=read('js/core/app.js'),settings=read('js/ui/settings-ui.js'),missing=read('js/catalog/missing-products-dishes.js');
  for(const event of ['courses:status-changed','courses:lock-changed','courses:dialog-opened','courses:missing-product-category-changed'])assert.ok(app.includes("new CustomEvent('"+event),event+' absent de js/core/app.js');
  assert.match(settings,/new CustomEvent\('courses:settings-management-ready'\)/);
  assert.match(missing,/new CustomEvent\('courses:missing-requests-rendered',\{detail:\{mode\}\}\)/);
});

test('les consommateurs P1 écoutent les événements propriétaires au lieu du DOM',()=>{
  const images=read('js/catalog/dish-local-images.js'),appUi=read('js/ui/app-ui.js'),errors=read('js/ui/error-center.js'),repurchase=read('js/catalog/repurchase-soon.js');
  const fixes=read('js/catalog/missing-products-openai.js'),popup=read('js/catalog/missing-products-popup-ui.js'),admin=read('js/admin/catalog-product-admin.js');
  // Les adresses et la chaîne de secours des visuels de plats appartiennent à js/catalog/dishes-ui.js ;
  // js/catalog/dish-local-images.js ne réécrit plus les images après leur rendu.
  assert.doesNotMatch(images,/courses:dishes-rendered|courses:dish-sheet-opened/);
  assert.match(images,/window\.COURSES_DISH_FILES/);
  assert.match(appUi,/document\.addEventListener\('courses:list-rendered'/);
  assert.match(errors,/document\.addEventListener\('courses:status-changed',sync\)/);
  assert.match(errors,/document\.addEventListener\('courses:settings-management-ready',bindUi/);
  assert.match(repurchase,/document\.addEventListener\('courses:lock-changed'/);
  assert.match(fixes,/document\.addEventListener\('courses:missing-requests-rendered',decorateOpenAiButtons\)/);
  assert.match(popup,/document\.addEventListener\('courses:missing-requests-rendered',decorateRendered\)/);
  assert.match(admin,/document\.addEventListener\('courses:catalog-view-changed',event=>followCatalogView\(event\.detail\)\)/);
});

test('Ma liste attend la confirmation Home Assistant avant le panier premium',()=>{
  const app=read('js/core/app.js'),appUi=read('js/ui/app-ui.js');
  assert.match(read('js/core/list-view.js'),/view\.failed\?'Liste indisponible\.':'La liste est vide\.'/);
  assert.match(appUi,/let listEmptyStateConfirmed=false;/);
  assert.match(appUi,/if\(!listEmptyStateConfirmed\)\{/);
  assert.match(appUi,/const nativeEmpty=Boolean\(empty&&empty\.children\.length===0&&empty\.textContent\.trim\(\)==='La liste est vide\.'\)/);
  assert.match(appUi,/const shouldEnhance=Boolean\(empty&&\(nativeEmpty\|\|empty\.classList\.contains\('list-empty-state'\)\)\)/);
  assert.match(appUi,/listEmptyStateConfirmed=title==='Synchronisé'\|\|title==='Mode test'/);
  assert.match(appUi,/document\.addEventListener\('courses:status-changed',syncListConfirmation\)/);
});

test('Ma liste réutilise le même panier premium entre vrais rendus vides',()=>{
  const appUi=read('js/ui/app-ui.js');
  assert.match(appUi,/let retainedListEmptyState=null;/);
  assert.match(appUi,/if\(nativeEmpty&&retainedListEmptyState\)\{\s*root\.replaceChildren\(retainedListEmptyState\);\s*root\.classList\.add\('is-list-home-empty'\);\s*return;\s*\}/);
  assert.match(appUi,/retainedListEmptyState=empty;/);
});

test('Ma liste conserve Synchronisation tant que Home Assistant na pas confirmé son contenu',()=>{
  const app=read('js/core/app.js'),appUi=read('js/ui/app-ui.js');
  assert.match(read('js/core/list-view.js'),/Synchronisation…/);
  assert.doesNotMatch(appUi,/syncingEmpty/);
  assert.doesNotMatch(appUi,/Synchronisation…/);
});
