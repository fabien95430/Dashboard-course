import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Sélecteur de quantité du Catalogue : poids libre saisi par appui long sur +.
// Le compteur d'unités reste le comportement par défaut ; un poids est un seul article
// portant « Quantité manuelle v1 : 1250 g », lu par Ma liste et par le calcul des plats.
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));

function quantities(info){
  const context={window:{COURSES_LIST:{recipeState:()=>info}},document:{readyState:'loading',addEventListener(){}},
    localStorage:{getItem:()=>null,setItem(){}}};
  const catalog=read('js/catalog/catalog.js');vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
  vm.runInNewContext(read('js/catalog/catalog-quantities.js'),context);
  return context.window.COURSES_QUANTITIES;
}
const row=({manual=0,measured=0,measuredItems=measured?1:0,needs={},owned=0})=>({count:manual+measuredItems+owned,manual,owned,unknown:0,measured,measuredItems,needs,links:Object.keys(needs),pendingOwners:{}});

test('seuls les produits affichés « Poids » et comptés en grammes ouvrent la saisie en grammes',()=>{
  const api=quantities(null);
  for(const name of ['Carottes','Aubergines','Bœuf','Viande hachée','Comté','Pommes de terre'])assert.equal(api.getManualEntryUnit(name),'g',name);
  // v948 : le raisin (affiché « Poids ») passe en grammes ; les autres fruits à la pièce gardent le compteur.
  assert.equal(api.getManualEntryUnit('Raisin'),'g');
  for(const name of ['Pommes','Bananes','Basilic','Asperges','Avocat','Lait'])assert.equal(api.getManualEntryUnit(name),'unit',name);
});

// v948 : poissons et viandes affichés « Pièce » mais comptés en grammes, liste fermée.
test('poissons et viandes à la pièce : appui long en grammes, départ à 0 g',()=>{
  const api=quantities(null);
  for(const name of ['Saumon','Filets de poulet','Escalopes de poulet','Cabillaud','Truite','Thon frais','Côtes de porc']){
    assert.equal(api.getManualEntryUnit(name),'g',name);
    assert.equal(api.getManualStartGrams(name),0,name);
    assert.equal(api.getManualOpensOnTap(name),false,name);
  }
  // Les autres produits « Pièce » gardent le compteur.
  for(const name of ['Steaks hachés','Saucisses','Merguez','Camembert'])assert.equal(api.getManualEntryUnit(name),'unit',name);
  assert.equal(api.getManualStartGrams('Raisin'),0);
  assert.equal(quantities(row({measured:600})).getShoppingAmount('Cabillaud'),'600 g');
  assert.equal(quantities(row({measured:500})).getShoppingAmount('Raisin'),'500 g');
});

// v998 (demande de Fabien) : le sélecteur de poids démarre toujours à 0 g ; l'utilisateur ajoute le poids voulu.
// Un nouveau produit au poids n'a donc plus besoin d'un poids de départ sourcé pour être publié.
test('le sélecteur de poids démarre toujours à 0 g, volume et nombre gardent leur format',()=>{
  const api=quantities(null);
  const catalog=read('js/catalog/catalog.js');
  const names=[...new Set([...catalog.matchAll(/"([^"]+)"/g)].map(match=>match[1]))];
  const weighed=names.filter(name=>api.getManualEntryUnit(name)==='g');
  assert.ok(weighed.length>=30,'produits au poids introuvables');
  for(const name of weighed)assert.equal(api.getManualStartGrams(name),0,name);
  // Les produits sans sélecteur n'ont pas de départ ; crèmes (20 cl) et œufs (6) inchangés.
  for(const name of ['Bananes','Lait'])assert.equal(api.getManualStartGrams(name),0,name);
  assert.equal(api.getManualStartGrams('Crème fraîche'),200);
  assert.equal(api.getManualStartGrams('Œufs'),6);
  // Le poids unitaire documenté sert toujours à convertir une unité manuelle restante dans Ma liste.
  assert.equal(quantities(row({measured:1000,manual:1})).getShoppingAmount('Carottes'),'1,13 kg');
});

test('un format moyen de départ ne convertit jamais une unité manuelle dans Ma liste',()=>{
  assert.equal(quantities(row({measured:1000,manual:1})).getShoppingAmount('Bœuf'),'1 kg + 1 unité');
});

test('Ma liste affiche le poids saisi, seul ou cumulé avec les plats',()=>{
  assert.equal(quantities(row({measured:1250})).getShoppingAmount('Carottes'),'1,25 kg');
  assert.equal(quantities(row({measured:350})).getShoppingAmount('Bœuf'),'350 g');
  assert.equal(quantities(row({measured:1250,needs:{Curry:[300,'g']},owned:3})).getShoppingAmount('Carottes'),'1,55 kg');
  // Une unité manuelle restante n'est convertie qu'avec une référence documentée (carotte 125 g).
  assert.equal(quantities(row({measured:1000,manual:1})).getShoppingAmount('Carottes'),'1,13 kg');
  assert.equal(quantities(row({measured:1000,manual:1})).getShoppingAmount('Bœuf'),'1 kg + 1 unité');
});

test('le compteur reste le comportement par défaut : un ajout manuel seul reste sans grammage',()=>{
  assert.equal(quantities(row({manual:2})).getShoppingAmount('Carottes'),'');
  assert.equal(quantities(row({manual:1,needs:{Curry:[300,'g']},owned:3})).getShoppingAmount('Carottes'),'425 g');
});

test('un poids sur un produit compté à la pièce reste à vérifier',()=>{
  assert.equal(quantities(row({measured:500})).getShoppingAmount('Pommes'),'Quantité à vérifier');
});

test('les kilogrammes gardent la précision de la saisie',()=>{
  const api=quantities(null);
  assert.equal(api.formatNeed('Carottes',1250),'1,25 kg');
  assert.equal(api.formatNeed('Carottes',1500),'1,5 kg');
  assert.equal(api.formatNeed('Carottes',2000),'2 kg');
  assert.equal(api.formatNeed('Carottes',950),'950 g');
});

// Service de liste réel (js/core/app.js) avec des adaptateurs déterministes.
const app=read('js/core/app.js');
// Unités et sélecteur : module réel js/catalog/quantity-editor.js.
const editor=read('js/catalog/quantity-editor.js');
function editorUnits(quantities){
  const context={window:{COURSES_TEXT:{escape:String},COURSES_QUANTITIES:quantities}};
  vm.runInNewContext(editor,context);
  const {MANUAL_UNITS,MANUAL_GRAMS_MAX,unitLabel}=context.window.COURSES_QUANTITY_EDITOR;
  return {MANUAL_UNITS,MANUAL_GRAMS_MAX,manualUnitLabel:unitLabel};
}
const start=app.indexOf('const DISH_NOTE_LINE=');
const end=app.indexOf('function listItemUids(',start);
assert.ok(start>=0&&end>start,'service des notes introuvable');

function list({items=[],demo=false,family=false,online=true,unit='g'}={}){
  const calls=[],saved=[];
  let stored=items;
  const state={entity:'todo.courses',demo,family,locked:false,loading:false,error:false,productBusy:new Set(),items:stored,usage:{}};
  const norm=value=>String(value||'').toLowerCase();
  const context={
    window:{},state,norm,console,
    BY_NAME:new Map(['Carottes','Pommes'].map(name=>[norm(name),{name}])),
    manualEntryUnit:name=>name==='Pommes'?'unit':unit,
    ...editorUnits({getManualEntryUnit:name=>name==='Pommes'?'unit':unit}),
    catalogQuantityQueue:new Map(),
    DEMO_KEY:'demo',loadJson:()=>JSON.parse(JSON.stringify(stored)),
    saveLocalItems(next){stored=next;saved.push(next)},
    itemSummary:item=>String(item?.summary||''),itemUid:item=>String(item?.uid||''),
    isPendingItem:item=>String(item?.status||'needs_action')!=='completed',
    recordUsage(name){calls.push(['usage',name])},toast(){},status(){},renderSelectionAndList(){},
    socketReady:()=>online,
    async todoService(service,data){calls.push([service,data]);
      if(service==='add_item')state.items=[...state.items,{uid:'new',summary:data.item,status:'needs_action',description:data.description}];
      if(service==='update_item')state.items=state.items.map(item=>item.uid===data.item?{...item,description:data.description}:item);
    },
    async completeTodoItem(uid){calls.push(['complete',uid]);state.items=state.items.filter(item=>item.uid!==uid)},
    async refreshItems(){calls.push(['refresh'])},
    async addItem(name,options){calls.push(['offline-add',name,options.description]);return true}
  };
  vm.runInNewContext(app.slice(start,end)+';this.api={setManualGrams,listRecipeState,manualGramsState};',context);
  return {api:context.api,state,calls,saved,stored:()=>stored};
}
const carrot=(uid,description)=>({uid,summary:'Carottes',status:'needs_action',...(description?{description}:{})});
const DISH='Plat : Curry (2)\nBesoins recettes v1 : [["Curry",300,"g"]]';

test('mode test : le poids remplace les unités manuelles et conserve les articles du plat',async()=>{
  const s=list({demo:true,items:[carrot('a'),carrot('b'),carrot('c',DISH+'\nAjouté pour : Curry')]});
  assert.equal(await s.api.setManualGrams('Carottes',1250),true);
  const items=s.stored();
  assert.deepEqual(items.map(item=>item.uid).slice(0,1),['c']);
  assert.equal(items.length,2);
  assert.equal(items[1].description,'Quantité manuelle v1 : 1250 g');
  const info=s.api.listRecipeState('Carottes');
  assert.equal(info.measured,1250);assert.equal(info.measuredItems,1);assert.equal(info.manual,0);
  assert.deepEqual(plain(info.links),['Curry']);
  assert.equal(s.state.productBusy.size,0);
  // Modifier le poids réécrit le même article ; 0 le retire.
  const uid=items[1].uid;
  assert.equal(await s.api.setManualGrams('Carottes',800),true);
  assert.equal(s.stored().length,2);
  assert.equal(s.stored()[1].uid,uid);
  assert.equal(s.api.manualGramsState('Carottes').grams,800);
  assert.equal(await s.api.setManualGrams('Carottes',0),true);
  assert.deepEqual(s.stored().map(item=>item.uid),['c']);
});

test('mode famille : même liste locale, enregistrée pour la synchronisation du foyer',async()=>{
  const s=list({demo:true,family:true,items:[carrot('a')]});
  assert.equal(await s.api.setManualGrams('Carottes',500),true);
  assert.equal(s.saved.length,1);
  assert.deepEqual(s.saved[0].map(item=>item.description||''),['Quantité manuelle v1 : 500 g']);
});

test('Home Assistant : un article avec sa note, les unités manuelles terminées, puis mise à jour du même article',async()=>{
  const s=list({items:[carrot('a'),carrot('b',DISH)]});
  assert.equal(await s.api.setManualGrams('Carottes',1250),true);
  assert.deepEqual(plain(s.calls.filter(call=>call[0]!=='usage'&&call[0]!=='refresh')),[
    ['add_item',{item:'Carottes',description:'Quantité manuelle v1 : 1250 g'}],
    ['complete','a']
  ]);
  s.calls.length=0;
  assert.equal(await s.api.setManualGrams('Carottes',2000),true);
  assert.deepEqual(plain(s.calls.filter(call=>call[0]==='update_item'||call[0]==='add_item'||call[0]==='complete')),[
    ['update_item',{item:'new',description:'Quantité manuelle v1 : 2000 g'}]
  ]);
});

test('retirer un poids porté aussi par un plat enlève seulement la ligne de poids',async()=>{
  const s=list({items:[carrot('a',DISH+'\nQuantité manuelle v1 : 400 g')]});
  assert.equal(await s.api.setManualGrams('Carottes',0),true);
  assert.deepEqual(plain(s.calls.filter(call=>call[0]==='update_item'||call[0]==='complete')),[
    ['update_item',{item:'a',description:DISH}]
  ]);
});

test('hors ligne : un premier poids est mis en file, une modification attend Home Assistant',async()=>{
  const first=list({online:false});
  assert.equal(await first.api.setManualGrams('Carottes',300),true);
  assert.deepEqual(plain(first.calls),[['offline-add','Carottes','Quantité manuelle v1 : 300 g']]);
  const later=list({online:false,items:[carrot('a','Quantité manuelle v1 : 300 g')]});
  assert.equal(await later.api.setManualGrams('Carottes',500),false);
  assert.deepEqual(plain(later.calls),[]);
  assert.equal(later.state.productBusy.size,0);
});

test('un produit compté à la pièce ou une valeur hors limites est refusé',async()=>{
  const s=list({demo:true,items:[]});
  assert.equal(await s.api.setManualGrams('Pommes',300),false);
  assert.equal(await s.api.setManualGrams('Carottes',10001),false);
  assert.equal(await s.api.setManualGrams('Carottes',-1),false);
  assert.equal(s.saved.length,0);
});

test('une note de poids invalide est ignorée',()=>{
  const s=list({items:[carrot('a','Quantité manuelle v1 : 0 g'),carrot('b','Quantité manuelle v1 : 99999 g')]});
  const info=s.api.listRecipeState('Carottes');
  assert.equal(info.measured,0);assert.equal(info.manual,2);
});

test('Catalogue : appui long sur + réservé aux produits au poids, sélecteur − / + dans la carte, styles du thème',()=>{
  assert.match(editor,/function bindProductQuantityBadge\(card,badge,name\)/);
  assert.match(editor,/const PRODUCT_LONG_PRESS_MS=450;/);
  assert.match(read('js/catalog/product-grid.js'),/if\(add\)bindProductQuantityBadge\(card,add,product\.name\)/);
  // Pas d'appui long ni de sélecteur pour un produit compté à l'unité (v945 : poids ou volume).
  assert.match(editor,/if\(manualEntryUnit\(name\)==='unit'\)return;\s*pointerId=/);
  assert.match(editor,/const config=manualUnitConfig\(name\);\s*if\(isLocked\(\)\|\|!card\.isConnected\|\|!config\)return;/);
  assert.doesNotMatch(app,/queueCatalogQuantityTarget/);
  assert.match(editor,/class="product-quantity-step" data-step="-1"/);
  assert.match(editor,/class="product-quantity-step is-plus" data-step="1"/);
  // Départ : poids saisi, sinon unités × référence, sinon référence.
  assert.match(editor,/const start=grams\|\|Math\.min\(config\.max,count&&reference\?count\*reference:reference\);/);
  // Le tap court garde le compteur : +1 unité.
  assert.match(editor,/void addUnit\(name\);/);
  assert.match(app,/isLocked:\(\)=>state\.locked,/);
  assert.match(app,/addUnit:name=>queueCatalogQuantityChange\(name,1\),/);
  assert.match(app,/save:\(name,value\)=>setManualGrams\(name,value\)/);
  // Clavier : la carte remonte au-dessus de la zone visible (visualViewport).
  assert.match(editor,/function keepProductEditorAboveKeyboard\(\)/);
  assert.match(editor,/viewport\.offsetTop\+viewport\.height/);
  // Seule la grille défile : focus sans glissement iOS de toute la page, glissement éventuel annulé.
  // Un seul toucher ouvre le clavier : focus sans défilement, toucher natif conservé (pas de preventDefault).
  // Sans glissement de page (v935, retenu en v943) : toucher natif annulé, focus sans défilement.
  assert.match(editor,/querySelector\('\.product-quantity-value'\)\.addEventListener\('touchend',event=>\{[\s\S]*?event\.preventDefault\(\);\s*input\.focus\(\{preventScroll:true\}\);\s*\},\{passive:false\}\);/);
  // Un seul toucher : aucune sélection iOS laissée par l'appui long.
  assert.match(editor,/window\.getSelection\?\.\(\)\?\.removeAllRanges\(\)/);
  // Un seul toucher, sans surlignage : champ texte à pavé numérique, curseur en fin, 1er chiffre remplace.
  assert.match(editor,/<input type="text" inputmode="numeric" pattern="\[0-9\]\*"/);
  assert.doesNotMatch(editor,/input\.select\(\)/);
  assert.match(editor,/const typed=session\.fresh&&event\.inputType==='insertText'/);
  assert.match(editor,/window\.visualViewport\?\.addEventListener\('scroll',session\.viewport,\{passive:true\}\);/);
  // Ouverture fluide : la page est maintenue à l'origine image par image pendant l'animation du clavier.
  assert.match(editor,/function holdProductPageDuringKeyboard\(session\)/);
  assert.match(editor,/holdProductPageDuringKeyboard\(session\);\s*keepProductEditorAboveKeyboard\(\);/);
  assert.match(editor,/cancelAnimationFrame\(session\.holdFrame\);\s*document\.removeEventListener/);
  assert.match(editor,/if\(window\.scrollX\|\|window\.scrollY\)window\.scrollTo\(0,0\);\s*const overflow=/);
  // Carte toujours remontée : seconde mesure clavier ouvert, place ajoutée aux dernières rangées, repli si la zone ne rétrécit pas.
  assert.match(editor,/session\.settleTimer=setTimeout\(\(\)=>alignProductEditorAboveKeyboard\(session,true\),480\);/);
  assert.match(editor,/scroller\.style\.setProperty\('padding-bottom',/);
  assert.match(editor,/session\.paddedScroller\?\.style\.removeProperty\('padding-bottom'\);/);
  assert.match(editor,/height\*PRODUCT_EDITOR_KEYBOARD_RATIO/);
  // ✓ du clavier iOS : la sortie du champ valide, sauf juste après un toucher dans le sélecteur.
  assert.match(editor,/input\.addEventListener\('blur',\(\)=>setTimeout\(\(\)=>\{[\s\S]*?PRODUCT_EDITOR_BLUR_GRACE_MS[\s\S]*?closeProductQuantityEditor\(\{commit:true\}\);/);
  // Validation : le sélecteur s'efface en douceur, sauf si le téléphone réduit les animations.
  assert.match(editor,/session\.editor\.classList\.add\('is-closing'\);[\s\S]*?setTimeout\(\(\)=>session\.editor\.remove\(\),PRODUCT_EDITOR_CLOSE_MS\);/);
  // Badge C : poids sur deux lignes dans le rond.
  assert.match(read('js/catalog/product-grid.js'),/<span class="badge-amount">/);
  const css=read('css/styles.css');
  assert.match(css,/\.product-quantity-editor\{/);
  assert.match(css,/\.product,\s*\.product \.badge\{[^}]*-webkit-user-select:none;/);
  assert.match(css,/\.product-quantity-editor input\{-webkit-user-select:text;user-select:text\}/);
  // Un seul contour : la bordure de la carte, pas de second trait intérieur dans le sélecteur.
  assert.match(css,/\.product\.is-editing-quantity\{[^}]*border:2px solid #2c563c;/);
  assert.doesNotMatch(css,/\.product-quantity-editor\{[^}]*inset 0 0 0/);
  assert.match(css,/\.product-quantity-step\{[^}]*width:44px;[^}]*height:44px;/);
  assert.match(css,/\.product \.badge\.is-measured\{[^}]*width:36px;[^}]*height:36px;[^}]*border-radius:50%;/);
  // Effet 5B, coupé si le téléphone réduit les animations.
  assert.match(css,/@keyframes productEditorSpark/);
  assert.match(css,/@keyframes productEditorPop/);
  // Fermeture : effet 5B à l'envers.
  assert.match(css,/\.product-quantity-editor\.is-closing\{[^}]*animation:productEditorOut /);
  assert.match(css,/@keyframes productEditorPopOut/);
  // Option A : le contenu de la carte revient avec le rebond de l'ouverture.
  assert.match(css,/\.product\.is-returning>\.badge\{animation:productEditorPop/);
  assert.match(editor,/session\.card\.classList\.add\('is-returning'\);/);
  assert.match(css,/\.is-closing \.product-quantity-sparks\{display:none\}/);
  assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{\s*\.product-quantity-editor,/);
});

// v945 : crème fraîche au volume (ml enregistrés, saisis en cl), même sélecteur que le poids.
test('crèmes : sélecteur en volume, démarre au pot ou à la brique de 20 cl ; les autres liquides gardent le compteur',()=>{
  const api=quantities(null);
  // v948 : crème liquide et crème épaisse rejoignent la crème fraîche.
  for(const name of ['Crème fraîche','Crème liquide','Crème épaisse']){
    assert.equal(api.getManualEntryUnit(name),'ml',name);
    assert.equal(api.getManualStartGrams(name),200,name);
  }
  for(const name of ['Lait','Sauce soja'])assert.equal(api.getManualEntryUnit(name),'unit',name);
});

test('Ma liste : volume de crème fraîche saisi, seul ou cumulé avec un plat arrondi au pot',()=>{
  assert.equal(quantities(row({measured:400})).getShoppingAmount('Crème fraîche'),'40 cl');
  assert.equal(quantities(row({measured:1200})).getShoppingAmount('Crème fraîche'),'1,2 L');
  // Besoin du plat arrondi au pot de 20 cl (règle des conditionnements), puis volume saisi ajouté.
  assert.equal(quantities(row({measured:400,needs:{Lasagnes:[100,'ml']},owned:1})).getShoppingAmount('Crème fraîche'),'60 cl');
  assert.equal(quantities(row({measured:400})).getShoppingAmount('Crème liquide'),'40 cl');
  // Un volume sur un produit sans sélecteur reste à vérifier.
  assert.equal(quantities(row({measured:400})).getShoppingAmount('Lait'),'Quantité à vérifier');
});

test('crème fraîche : note « Quantité manuelle v1 : 400 ml », relue par Ma liste, bornée à 300 cl',async()=>{
  const s=list({demo:true,unit:'ml',items:[carrot('a')]});
  assert.equal(await s.api.setManualGrams('Carottes',400),true);
  assert.deepEqual(s.stored().map(item=>item.description||''),['Quantité manuelle v1 : 400 ml']);
  assert.equal(s.api.listRecipeState('Carottes').measured,400);
  assert.equal(await s.api.setManualGrams('Carottes',3001),false);
});

test('Catalogue : le sélecteur affiche et lit les cl, enregistre des ml',()=>{
  assert.match(editor,/ml:Object\.freeze\(\{step:100,max:3000,factor:10,label:'cl'/);
  assert.match(editor,/session\.value=Math\.min\(config\.max,\(Number\(digits\)\|\|0\)\*config\.factor\);/);
  assert.match(editor,/const shown=Math\.round\(session\.value\/config\.factor\);/);
  assert.match(app,/'Quantité manuelle v1 : '\+value\+' '\+\(config\.token\|\|manualEntryUnit\(product\.name\)\)/);
});
