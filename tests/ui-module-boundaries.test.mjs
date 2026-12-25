import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');

test('dish-local-images reste limité aux visuels des plats',()=>{
  const source=read('js/catalog/dish-local-images.js');
  assert.match(source,/function localDishImage\(name\)/);
  assert.match(source,/function warmDishImages\(\)/);
  assert.match(source,/function retryLocalImages\(\)/);
  // Source unique des noms de fichiers : les tables des plats vivent dans js/catalog/dishes-ui.js seulement.
  assert.doesNotMatch(source,/CHILD_DISHES|SPECIAL_SLUGS|DISH_PLACEHOLDER/);
  const dishes=read('js/catalog/dishes-ui.js');
  assert.match(dishes,/const CHILD_DISHES=new Set/);
  assert.match(dishes,/window\.COURSES_DISH_FILES=Object\.freeze\(\{fileName:dishFileName,photo:dishPhotoUrl,sheet:dishSheetPhotoUrl,card:dishCardPhotoUrl\}\)/);
  assert.match(dishes,/const dishSheetPhotoUrl=name=>'\.\/www\/Plats\/fiches\/'\+dishFileName\(name\)\+'\.webp';/);
  for(const forbidden of ['syncPageVersions','securityViewportHeight','syncListEmptyState','installMissingProductsFixes','installProductItemImages','installPurchaseIntelligence'])assert.equal(source.includes(forbidden),false,forbidden+' ne doit plus appartenir aux images de plats');
});

test('settings-tab-badge reste limité au badge Réglages',()=>{
  const source=read('js/ui/settings-tab-badge.js');
  assert.match(source,/badge\.className='settings-tab-badge'/);
  assert.match(source,/navigator\.setAppBadge/);
  for(const forbidden of ['STORAGE_PREFERRED_SERVINGS','PREFERENCE_DIALOG_SELECTOR','initApplicationManagement','initAdministratorSettings','js/catalog/missing-products-dishes.js'])assert.equal(source.includes(forbidden),false,forbidden+' ne doit plus appartenir au badge');
});

test('les responsabilités extraites ont des propriétaires explicites',()=>{
  const appUi=read('js/ui/app-ui.js');
  const settingsUi=read('js/ui/settings-ui.js');
  const runtime=read('js/core/runtime-features.js');
  assert.match(appUi,/function syncPageVersions\(\)/);
  assert.match(appUi,/function bindSecurityKeyboardViewport\(\)/);
  assert.match(appUi,/function syncListEmptyState\(root\)/);
  assert.match(settingsUi,/const STORAGE_PREFERRED_SERVINGS=/);
  assert.match(settingsUi,/const PREFERENCE_DIALOG_SELECTOR=/);
  assert.match(settingsUi,/function initSettingsNavigation\(\)/);
  assert.match(settingsUi,/function initAccountSections\(\)/);
  const missingFixesAsset=runtime.match(/\.\/js\/catalog\/missing-products-openai\.js\?v=\d+/)?.[0]||'';
  const missingPopupAsset=runtime.match(/\.\/js\/catalog\/missing-products-popup-ui\.js\?v=\d+/)?.[0]||'';
  const productImagesAsset=runtime.match(/\.\/js\/catalog\/product-item-images\.js\?v=\d+/)?.[0]||'';
  const purchaseIntelligenceAsset=runtime.match(/\.\/js\/catalog\/purchase-intelligence\.js\?v=\d+/)?.[0]||'';
  for(const [asset,label] of [[missingFixesAsset,'missing-products-openai'],[missingPopupAsset,'missing-products-popup-ui'],[productImagesAsset,'product-item-images'],[purchaseIntelligenceAsset,'purchase-intelligence']])assert.ok(asset,'asset '+label+' introuvable');
});


test('P4 conserve un démarrage déterministe puis prépare Produits avant les fonctions secondaires des Plats',()=>{
  const catalog=read('js/catalog/catalog.js');
  const index=read('index.html');
  const sw=read('sw.js');
  const appUiAsset=catalog.match(/\.\/js\/ui\/app-ui\.js\?v=\d+/)?.[0]||'';
  const runtimeAsset=catalog.match(/\.\/js\/core\/runtime-features\.js\?v=\d+/)?.[0]||'';
  const dishImagesAsset=catalog.match(/\.\/js\/catalog\/dish-local-images\.js\?v=\d+/)?.[0]||'';
  const repurchaseAsset=catalog.match(/\.\/js\/catalog\/repurchase-soon\.js\?v=\d+/)?.[0]||'';
  const quantitiesAsset=catalog.match(/\.\/js\/catalog\/catalog-quantities\.js\?v=\d+/)?.[0]||'';
  const dishesAsset=catalog.match(/\.\/js\/catalog\/dishes-ui\.js\?v=\d+/)?.[0]||'';
  const liquidAsset=catalog.match(/\.\/js\/catalog\/catalog-liquid\.js\?v=\d+/)?.[0]||'';
  const settingsUiAsset=index.match(/\.\/js\/ui\/settings-ui\.js\?v=\d+/)?.[0]||'';
  const settingsBadgeAsset=index.match(/\.\/js\/ui\/settings-tab-badge\.js\?v=\d+/)?.[0]||'';
  for(const [asset,label] of [[appUiAsset,'app-ui'],[runtimeAsset,'runtime-features'],[dishImagesAsset,'dish-local-images'],[repurchaseAsset,'repurchase-soon'],[quantitiesAsset,'catalog-quantities'],[dishesAsset,'dishes-ui'],[liquidAsset,'catalog-liquid'],[settingsUiAsset,'settings-ui'],[settingsBadgeAsset,'settings-tab-badge']])assert.ok(asset,'asset '+label+' introuvable');
  assert.match(catalog,/script\.addEventListener\('load',loadRuntimeFeatures,\{once:true\}\)/);
  assert.match(catalog,/document\.addEventListener\('courses:status-changed',event=>\{/);
  assert.match(catalog,/if\(title==='Synchronisé'\|\|title==='Mode test'\)\{[\s\S]*startProductCatalog\(\);[\s\S]*scheduleDishFeaturesWarmup\(\);[\s\S]*\}/);
  assert.match(catalog,/if\(productCatalogStarted\|\|!runtimeReady\)return;/);
  assert.match(catalog,/quantities\.addEventListener\('load',loadDishes,\{once:true\}\)/);
  assert.match(catalog,/script\.addEventListener\('load',loadLiquid,\{once:true\}\)/);
  assert.match(catalog,/liquid\.addEventListener\('load',loadDishLocalImages,\{once:true\}\)/);
  assert.match(catalog,/document\.addEventListener\('courses:view-changed',event=>\{/);
  assert.match(catalog,/if\(event\.detail\?\.view!=='catalog'\)return;/);
  assert.match(catalog,/const startCatalogView=\(\)=>\{[\s\S]*startProductCatalog\(\);[\s\S]*loadRepurchaseSoon\(\);[\s\S]*startDishFeatures\(\);/);
  assert.match(catalog,/if\(dishFeaturesStarted\|\|!productCatalogReady\)return;/);
  assert.match(catalog,/images\.addEventListener\('load',onDishLocalImagesReady,\{once:true\}\)/);
  assert.match(catalog,/const onDishLocalImagesReady=\(\)=>\{[\s\S]*loadDishAddedMarker\(\);[\s\S]*warmDishImages\(\);/);
  assert.doesNotMatch(catalog,/new MutationObserver/);
  assert.doesNotMatch(catalog,/setInterval\(/);
  assert.ok(index.indexOf(settingsBadgeAsset)<index.indexOf(settingsUiAsset));
  for(const asset of [appUiAsset,runtimeAsset,dishImagesAsset,repurchaseAsset,quantitiesAsset,dishesAsset,liquidAsset,settingsUiAsset,settingsBadgeAsset])assert.ok(sw.includes(asset),asset+' absent du précache');
});

test('le suivi « en cours » des demandes ChatGPT suit un événement du module propriétaire, sans intercepter son clic',()=>{
  const owner=read('js/catalog/missing-products-dishes.js'),tracker=read('js/catalog/missing-products-openai.js');
  assert.match(owner,/new CustomEvent\('courses:chatgpt-integration-requested',\{detail:\{type,id:String\(id\|\|''\)\}\}\)/);
  assert.match(owner,/launchChatGpt\(buildDishPrompt\(item\)\);\s*publishChatGptIntegration\('dish',item\.id\);/);
  assert.match(owner,/launchChatGpt\(buildProductPrompt\(item\)\);\s*publishChatGptIntegration\('product',item\.id\);/);
  assert.match(tracker,/document\.addEventListener\('courses:chatgpt-integration-requested',event=>\{[\s\S]*?setRunning\(type,id,true\);/);
  assert.doesNotMatch(tracker,/closest\?\.\('\[data-integrate-missing/,'js/catalog/missing-products-openai.js ne doit plus intercepter les boutons ChatGPT');
});
