import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('js/catalog/catalog.js');
const index=read('index.html');
const runtime=read('js/core/runtime-features.js');
const sw=read('sw.js');
const assetRef=(text,path)=>{
  const marker='./'+path+'?v=';
  const start=text.indexOf(marker);
  if(start<0)return '';
  return text.slice(start).match(/^\.\/[^"'\s]+/)?.[0]||'';
};

test('le démarrage critique reste centré sur Ma liste',()=>{
  const bootstrapStart=source.indexOf('const bootstrap=()=>{');
  const bootstrapEnd=source.indexOf("if(document.readyState==='loading')",bootstrapStart);
  assert.ok(bootstrapStart>=0&&bootstrapEnd>bootstrapStart);
  const bootstrap=source.slice(bootstrapStart,bootstrapEnd);
  assert.ok(bootstrap.includes('loadAppUi();'));
  for(const heavy of ['loadQuantities();','loadDishes();','loadLiquid();','loadDishLocalImages();','loadRepurchaseSoon();'])assert.equal(bootstrap.includes(heavy),false,heavy+' ne doit pas faire partie du démarrage critique');
});

test('le Catalogue Produits devient prêt sans charger synchroniquement la branche Plats',()=>{
  assert.ok(source.includes("document.addEventListener('courses:status-changed',event=>{"));
  const start=source.indexOf('const startProductCatalog=()=>{');
  const end=source.indexOf('const startCatalogView=()=>{',start);
  const block=source.slice(start,end);
  assert.ok(block.includes('if(productCatalogStarted||!runtimeReady)return;'));
  assert.ok(block.includes('productCatalogStarted=true;'));
  assert.ok(block.includes('markProductCatalogReady();'));
  assert.equal(block.includes('loadQuantities();'),false);
  assert.equal(block.includes('loadDishes();'),false);
  assert.ok(source.includes("new CustomEvent('courses:catalog-products-ready')"));
});

test('les fonctions Plats sont préparées en idle après synchronisation et restent disponibles à l entrée Catalogue',()=>{
  const start=source.indexOf('const startCatalogView=()=>{');
  const end=source.indexOf("document.addEventListener('courses:status-changed'",start);
  const block=source.slice(start,end);
  assert.ok(block.includes('startProductCatalog();'));
  assert.ok(block.includes('loadRepurchaseSoon();'));
  assert.ok(block.includes('startDishFeatures();'));
  assert.ok(source.includes('if(dishFeaturesStarted||!productCatalogReady)return;'));
  assert.ok(source.includes('dishFeaturesStarted=true;'));
  assert.ok(source.includes('loadQuantities();'));
  assert.ok(source.includes('const scheduleDishFeaturesWarmup=()=>{'));
  assert.match(source,/if\(title==='Synchronisé'\|\|title==='Mode test'\)\{[\s\S]*scheduleDishFeaturesWarmup\(\);/);
  assert.ok(source.includes("quantities.addEventListener('load',loadDishes,{once:true});"));
  assert.ok(source.includes("script.addEventListener('load',loadLiquid,{once:true});"));
  assert.ok(source.includes("liquid.addEventListener('load',loadDishLocalImages,{once:true});"));
  assert.ok(source.includes("images.addEventListener('load',onDishLocalImagesReady,{once:true});"));
  assert.match(source,/const onDishLocalImagesReady=\(\)=>\{[\s\S]*loadDishAddedMarker\(\);[\s\S]*warmDishImages\(\);/);
  assert.equal(source.includes('new MutationObserver'),false);
  assert.equal(source.includes('setInterval('),false);
});

test('le précache hors ligne conserve les URL réellement chargées pour les fonctions différées',()=>{
  const shell=sw.match(/const SHELL=(\[[^\n]+\]);/)?.[1]||'';
  assert.ok(shell);
  const deferred=[
    assetRef(source,'js/catalog/dishes-ui.js'),
    assetRef(source,'js/catalog/catalog-quantities.js'),
    assetRef(source,'js/catalog/catalog-liquid.js'),
    assetRef(source,'js/catalog/dish-local-images.js'),
    assetRef(source,'js/catalog/dish-added-marker.js'),
    assetRef(source,'js/catalog/repurchase-soon.js'),
    assetRef(source,'js/admin/catalog-product-admin.js'),
  ];
  const startup=[
    assetRef(index,'js/catalog/catalog.js'),
    assetRef(index,'js/core/app.js'),
    assetRef(index,'js/ui/settings-ui.js'),
    assetRef(source,'js/core/runtime-features.js'),
    assetRef(runtime,'js/catalog/product-item-images.js'),
  ];
  for(const ref of [...deferred,...startup]){
    assert.ok(ref,'URL active introuvable');
    assert.ok(shell.includes(ref),ref+' absent du précache hors ligne');
  }
});

test('le runtime de Ma liste reste prioritaire avant la préparation du Catalogue',()=>{
  assert.ok(source.includes('runtimeReady=true;'));
  assert.ok(source.includes('if(productCatalogRequested)startProductCatalog();'));
  const productStart=source.indexOf('const startProductCatalog=()=>{');
  const runtimeStart=source.indexOf('const loadRuntimeFeatures=()=>{');
  assert.ok(productStart>=0&&runtimeStart>productStart);
});
test('aucune préparation du catalogue ne tourne pendant la saisie sur l écran de connexion',()=>{
  assert.match(source,/const whenUnlocked=run=>\{[\s\S]*securityOverlay[\s\S]*is-visible[\s\S]*locked!==false[\s\S]*courses:lock-changed/);
  assert.match(source,/const idle=\(\)=>whenUnlocked\(\(\)=>\{/);
  assert.match(source,/title==='Mode test'\)\{\s*whenUnlocked\(\(\)=>\{\s*startProductCatalog\(\);/);
});

test('le fond de Ma liste est une image déjà calculée, préchargée et décodée avant le déverrouillage',()=>{
  const css=read('css/styles.css');
  const html=read('index.html');
  assert.match(css,/body\{[^}]*url\("\.\.\/marble-ivory-sage-v852\.jpg"\)/);
  assert.doesNotMatch(css,/marble-ivory-sage-v517\.svg/);
  assert.match(html,/rel="preload" as="image" href="\.\/marble-ivory-sage-v852\.jpg"/);
  assert.match(source,/listBackground\.src='\.\/marble-ivory-sage-v852\.jpg';\s*listBackground\.decode/);
});


test('l icône de l écran d accueil iPhone est un PNG 180 × 180 valide déclaré dans la page',()=>{
  const html=read('index.html');
  assert.match(html,/<link rel="apple-touch-icon" href="\.\/apple-touch-icon\.png\?v=\d+">/);
  const png=fs.readFileSync(new URL('../apple-touch-icon.png',import.meta.url));
  assert.equal(png.subarray(1,4).toString('latin1'),'PNG');
  assert.equal(png.readUInt32BE(16),180);
  assert.equal(png.readUInt32BE(20),180);
});
