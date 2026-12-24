(() => {
'use strict';

const CATALOG=window.COURSES_CATALOG;
if(!CATALOG)return;

const DISHES=Object.freeze([
  {name:'Spaghetti carbonara',photoId:'12116165',tags:['Pâtes','Rapides'],ingredients:['Spaghetti','Lardons','Œufs','Parmesan']},
  {name:'Spaghetti bolognaise',photoId:'15500451',tags:['Pâtes','Viandes'],ingredients:['Spaghetti','Viande hachée','Sauce tomate','Oignons jaunes','Carottes','Ail']},
  {name:'Penne poulet crème',photoId:'4730661',tags:['Pâtes','Poulet'],ingredients:['Penne','Poulet','Crème fraîche','Champignons','Parmesan']},
  {name:'Pâtes tomate mozzarella',photoId:'19217442',tags:['Pâtes','Végé','Rapides'],ingredients:['Penne','Sauce tomate','Mozzarella','Basilic']},
  {name:'Lasagnes bolognaise',photoId:'18273993',tags:['Pâtes','Viandes'],ingredients:['Lasagnes','Viande hachée','Sauce tomate','Fromage râpé','Crème fraîche']},
  {name:'Tagliatelles au saumon',photoId:'15529617',tags:['Pâtes','Poissons'],ingredients:['Tagliatelles','Saumon','Crème fraîche','Citrons']},
  {name:'Pâtes pesto poulet',photoId:'4730680',tags:['Pâtes','Poulet','Rapides'],ingredients:['Penne','Poulet','Pesto','Parmesan']},
  {name:'Penne chorizo poivrons',photoId:'3851029',tags:['Pâtes','Viandes'],ingredients:['Penne','Chorizo','Sauce tomate','Poivrons']},
  {name:'Burger maison',photoId:'2089717',tags:['Viandes','Rapides'],ingredients:['Pains burger','Steaks hachés','Emmental','Tomates','Salade verte','Oignons rouges']},
  {name:'Tacos bœuf',photoId:'38948386',tags:['Viandes','Rapides'],ingredients:['Galettes de blé','Viande hachée','Fromage râpé','Tomates','Salade verte','Avocat']},
  {name:'Chili con carne',photoId:'14866629',tags:['Viandes'],ingredients:['Viande hachée','Haricots rouges','Tomates pelées','Oignons jaunes','Riz basmati','Chili']},
  {name:'Couscous merguez',photoId:'36916123',tags:['Viandes'],ingredients:['Couscous','Merguez','Carottes','Courgettes','Pois chiches','Tomates','Bouillon cubes']},
  {name:'Steak pommes de terre',photoId:'19503815',tags:['Viandes'],ingredients:['Steaks hachés','Pommes de terre','Salade verte']},
  {name:'Saucisses pommes de terre',photoId:'19503824',tags:['Viandes'],ingredients:['Saucisses','Pommes de terre','Oignons jaunes']},
  {name:'Tartiflette',photoId:'20426624',tags:['Viandes'],ingredients:['Pommes de terre','Reblochon','Lardons','Oignons jaunes','Crème fraîche','Vin blanc']},
  {name:'Raclette',photoId:'14269237',tags:['Viandes'],ingredients:['Raclette','Pommes de terre','Jambon blanc','Jambon cru','Rosette']},
  {name:'Poulet curry',photoId:'27352275',tags:['Poulet'],ingredients:['Poulet','Riz basmati','Lait de coco','Oignons jaunes','Curry']},
  {name:'Poulet riz légumes',photoId:'20258760',tags:['Poulet'],ingredients:['Poulet','Riz basmati','Poivrons','Courgettes','Carottes']},
  {name:'Wrap poulet crudités',photoId:'29535635',tags:['Poulet','Rapides'],ingredients:['Wraps','Poulet','Salade verte','Tomates','Avocat']},
  {name:'Poulet crème champignons',photoId:'5713768',tags:['Poulet'],ingredients:['Poulet','Crème fraîche','Champignons','Riz basmati']},
  {name:'Salade César',photoId:'8251537',tags:['Poulet','Rapides','Salades'],ingredients:['Salade verte','Filets de poulet','Parmesan','Croûtons','Sauce César']},
  {name:'Poulet tomate mozzarella',photoId:'33158330',tags:['Poulet'],ingredients:['Escalopes de poulet','Mozzarella','Tomates','Sauce tomate']},
  {name:'Poulet brocoli riz',photoId:'21822134',tags:['Poulet'],ingredients:['Poulet','Brocoli','Riz basmati','Crème fraîche']},
  {name:'Fajitas poulet',photoId:'32371281',tags:['Poulet','Rapides'],ingredients:['Galettes de blé','Poulet','Poivrons','Oignons rouges','Avocat']},
  {name:'Saumon riz brocoli',photoId:'10156758',tags:['Poissons'],ingredients:['Saumon','Riz basmati','Brocoli','Citrons']},
  {name:'Cabillaud pommes de terre',photoId:'32645261',tags:['Poissons'],ingredients:['Cabillaud','Pommes de terre','Haricots verts','Citrons']},
  {name:'Crevettes nouilles asiatiques',photoId:'17952224',tags:['Poissons'],ingredients:['Crevettes','Nouilles chinoises','Poivrons','Carottes','Sauce soja']},
  {name:'Salade saumon avocat',photoId:'9001197',tags:['Poissons','Rapides','Salades'],ingredients:['Saumon fumé','Avocat','Salade verte','Tomates','Citrons']},
  {name:'Salade thon riz maïs',photoId:'9218773',tags:['Poissons','Rapides','Salades'],ingredients:['Thon en boîte','Riz long','Maïs en boîte','Tomates','Concombres']},
  {name:'Moules frites',photoId:'10432619',tags:['Poissons','Rapides'],ingredients:['Moules','Frites surgelées']},
  {name:'Hot-dog',photoId:'4113456',tags:['Viandes','Rapides'],ingredients:['Pains hot-dog','Saucisses','Oignons jaunes']},
  {name:'Omelette jambon fromage',photoId:'12310569',tags:['Viandes','Rapides'],ingredients:['Œufs','Jambon blanc','Fromage râpé','Champignons']},
  {name:'Croque-monsieur',photoId:'1391301',tags:['Viandes','Rapides'],ingredients:['Pain de mie','Jambon blanc','Emmental','Crème fraîche']},
  {name:'Pizza wrap',photoId:'16423835',tags:['Viandes','Rapides'],ingredients:['Wraps','Sauce tomate','Mozzarella','Jambon blanc']},
  {name:'Bruschetta tomate mozzarella',photoId:'4409496',tags:['Végé','Rapides'],ingredients:['Baguette','Tomates','Mozzarella','Basilic']},
  {name:'Sandwich poulet',photoId:'9211149',tags:['Poulet','Rapides'],ingredients:['Pain','Blanc de poulet','Salade verte','Tomates']},
  {name:'Curry pois chiches',photoId:'6544375',tags:['Végé'],ingredients:['Pois chiches','Lait de coco','Tomates pelées','Épinards','Riz basmati','Curry','Oignons jaunes','Ail']},
  {name:'Buddha bowl quinoa',photoId:'8286776',tags:['Végé'],ingredients:['Quinoa','Avocat','Pois chiches','Carottes','Concombres']},
  {name:'Gratin de courgettes',photoId:'16824040',tags:['Végé'],ingredients:['Courgettes','Crème fraîche','Fromage râpé','Œufs']},
  {name:'Ratatouille',photoId:'36863876',tags:['Végé'],ingredients:['Tomates','Courgettes','Aubergines','Poivrons','Oignons jaunes','Ail']},
  {name:'Salade chèvre noix',photoId:'25524078',tags:['Végé','Rapides','Salades'],ingredients:['Salade verte','Chèvre','Noix','Tomates']},
  {name:'Pâtes pesto mozzarella',photoId:'18171195',tags:['Pâtes','Végé','Rapides'],ingredients:['Penne','Pesto','Mozzarella','Tomates']},
  {name:'Chili sin carne',photoId:'36040965',tags:['Végé'],ingredients:['Haricots rouges','Maïs en boîte','Tomates pelées','Poivrons','Oignons jaunes','Riz basmati','Carottes','Chili']},
  {name:'Riz champignons parmesan',photoId:'31779539',tags:['Végé'],ingredients:['Riz long','Champignons','Parmesan','Crème fraîche']},
  {name:'Poulet parmesan tomate',photoId:'',tags:['Poulet'],ingredients:['Escalopes de poulet','Sauce tomate','Parmesan','Mozzarella','Chapelure','Farine','Œufs']},
  {name:'Poulet miel moutarde',photoId:'',tags:['Poulet'],ingredients:['Poulet','Miel','Moutarde','Crème fraîche','Oignons rouges']},
  {name:'Poulet teriyaki riz',photoId:'',tags:['Poulet'],ingredients:['Poulet','Riz basmati','Sauce soja','Miel','Gingembre']},
  {name:'Poulet paprika crème',photoId:'',tags:['Poulet'],ingredients:['Poulet','Crème fraîche','Riz basmati','Oignons jaunes','Paprika']},
  {name:'Poulet pommes de terre au four',photoId:'',tags:['Poulet'],ingredients:['Poulet','Pommes de terre','Oignons jaunes','Romarin frais']},
  {name:'Riz poulet curry coco',photoId:'',tags:['Poulet'],ingredients:['Poulet','Riz basmati','Lait de coco','Curry','Oignons jaunes']},
  {name:'Riz sauté poulet légumes',photoId:'',tags:['Poulet'],ingredients:['Poulet','Riz basmati','Poivrons','Carottes','Œufs','Sauce soja']},
  {name:'Riz crevettes légumes',photoId:'',tags:['Poissons'],ingredients:['Crevettes','Riz basmati','Poivrons','Carottes','Œufs','Sauce soja']},
  {name:'Bœuf riz poivrons',photoId:'',tags:['Viandes'],ingredients:['Bœuf','Riz basmati','Poivrons','Oignons jaunes','Sauce soja']},
  {name:'Bœuf sauce tomate pommes de terre',photoId:'',tags:['Viandes'],ingredients:['Bœuf','Pommes de terre','Sauce tomate','Oignons jaunes','Carottes']},
  {name:'Hachis parmentier',photoId:'',tags:['Viandes'],ingredients:['Viande hachée','Pommes de terre','Lait','Beurre','Oignons jaunes','Fromage râpé']},
  {name:'Boulettes sauce tomate',photoId:'',tags:['Viandes'],ingredients:['Viande hachée','Sauce tomate','Œufs','Chapelure','Oignons jaunes']},
  {name:'Gratin pommes de terre jambon',photoId:'',tags:['Viandes'],ingredients:['Pommes de terre','Jambon blanc','Crème fraîche','Fromage râpé']},
  {name:'Gratin brocoli poulet',photoId:'',tags:['Poulet'],ingredients:['Brocoli','Poulet','Crème fraîche','Fromage râpé']},
  {name:'Quiche lorraine',photoId:'',tags:['Viandes'],ingredients:['Pâte brisée','Œufs','Lardons','Crème fraîche','Lait']},
  {name:'Quiche poireaux chèvre',photoId:'',tags:['Végé'],ingredients:['Pâte brisée','Poireaux','Chèvre','Œufs','Crème fraîche']},
  {name:'Tarte tomate mozzarella',photoId:'',tags:['Végé'],ingredients:['Pâte brisée','Tomates','Mozzarella','Moutarde','Basilic']},
  {name:'Salade poulet avocat',photoId:'',tags:['Poulet','Rapides','Salades'],ingredients:['Poulet','Avocat','Salade verte','Tomates']},
  {name:'Salade César saumon',photoId:'',tags:['Poissons','Rapides','Salades'],ingredients:['Salade verte','Saumon','Parmesan','Croûtons','Sauce César','Citrons']},
  {name:'Salade mozzarella avocat',photoId:'',tags:['Végé','Rapides','Salades'],ingredients:['Mozzarella','Avocat','Tomates','Salade verte']},
  {name:'Saumon pommes de terre',photoId:'',tags:['Poissons'],ingredients:['Saumon','Pommes de terre','Citrons']},
  {name:'Saumon crème épinards',photoId:'',tags:['Poissons'],ingredients:['Saumon','Crème fraîche','Épinards','Riz basmati']},
  {name:'Cabillaud riz légumes',photoId:'',tags:['Poissons'],ingredients:['Cabillaud','Riz basmati','Poivrons','Courgettes','Carottes']},
  {name:'Crevettes curry coco',photoId:'',tags:['Poissons'],ingredients:['Crevettes','Riz basmati','Lait de coco','Curry','Oignons jaunes']},
  {name:'Poêlée pommes de terre saucisses',photoId:'',tags:['Viandes'],ingredients:['Saucisses','Pommes de terre','Oignons jaunes']},
  {name:'Poêlée poulet courgettes',photoId:'',tags:['Poulet'],ingredients:['Poulet','Courgettes','Oignons jaunes','Ail']},
  {name:'Croque poulet fromage',photoId:'',tags:['Poulet','Rapides'],ingredients:['Pain de mie','Blanc de poulet','Emmental','Crème fraîche']},
  {name:'Boulettes riz',photoId:'',tags:['Enfants'],ingredients:['Viande hachée','Riz basmati','Sauce tomate','Œufs','Chapelure']},
  {name:'Coquillettes jambon',photoId:'',tags:['Enfants'],ingredients:['Coquillettes','Jambon blanc','Crème fraîche','Fromage râpé']},
  {name:'Couscous poulet légumes',photoId:'',tags:['Enfants'],ingredients:['Couscous','Poulet','Carottes','Courgettes','Oignons jaunes','Bouillon cubes']},
  {name:'Gratin pommes de terre',photoId:'',tags:['Enfants'],ingredients:['Pommes de terre','Crème fraîche','Fromage râpé']},
  {name:'Pâtes jambon',photoId:'',tags:['Enfants'],ingredients:['Penne','Jambon blanc','Crème fraîche']},
  {name:'Purée carotte poulet',photoId:'',tags:['Enfants'],ingredients:['Pommes de terre','Carottes','Poulet','Lait','Beurre']},
  {name:'Risotto poulet',photoId:'',tags:['Enfants'],ingredients:['Riz long','Poulet','Parmesan','Crème fraîche','Bouillon cubes','Oignons jaunes']},
  {name:'Saumon brocoli',photoId:'',tags:['Enfants'],ingredients:['Saumon','Brocoli','Riz basmati']},
  {name:'Steak frites',photoId:'',tags:['Enfants'],ingredients:['Steaks hachés','Frites surgelées']},
  {name:'Velouté carottes',photoId:'',tags:['Enfants'],ingredients:['Carottes','Pommes de terre','Crème fraîche','Oignons jaunes']},
  {name:'Sushis',photoId:'',tags:['Poissons'],ingredients:['Saumon','Riz long','Avocat','Concombres']},
  {name:'Crème brûlée',photoId:'',tags:['Végé','Dessert'],ingredients:['Crème liquide','Œufs','Sucre','Vanille','Sucre roux']},
  {name:'Riz au lait',photoId:'',tags:['Dessert'],ingredients:['Lait entier','Riz long','Sucre','Vanille']},
  {name:'Rougail saucisse',photoId:'',tags:['Viandes'],ingredients:['Saucisses','Tomates pelées','Oignons jaunes','Ail','Piments','Riz long','Gingembre','Curcuma']},
  {name:'Steak tartare',photoId:'',tags:['Viandes','Rapides'],ingredients:['Bœuf','Cornichon','Échalotes','Moutarde','Œufs','Persil']},
  {name:'Salade gésiers',photoId:'',tags:['Viandes','Rapides','Salades'],ingredients:['Salade verte','Gésiers','Bacon','Croûtons','Noix']},
  {name:'Terrine de saumon',photoId:'',tags:['Poissons'],ingredients:['Saumon','Œufs','Crème fraîche','Ciboulette','Citrons']},
  {name:'Blanquette de veau',photoId:'',tags:['Viandes'],ingredients:['Veau','Carottes','Champignons','Oignons jaunes','Crème fraîche','Farine','Bouillon cubes','Beurre']},
  {name:'Bœuf bourguignon',photoId:'',tags:['Viandes'],ingredients:['Bœuf','Vin rouge','Carottes','Oignons jaunes','Champignons','Thym frais']},
  {name:'Veau aux carottes',photoId:'',tags:['Viandes'],ingredients:['Veau','Carottes','Oignons jaunes','Bouillon cubes','Feuilles de laurier']},
]);
window.COURSES_DISH_NAMES=Object.freeze(DISHES.map(dish=>dish.name));
// Ingrédients de base de chaque plat : référence pour les modifications des familles (écran « Familles »).
window.COURSES_DISH_BASE=Object.freeze(Object.fromEntries(DISHES.map(dish=>[dish.name,Object.freeze([...dish.ingredients])])));

const FILTERS=['Tous','Favoris','Dessert','Enfants','Pâtes','Poissons','Poulet','Rapides','Salades','Végé','Viandes'];
const STORAGE_FAVORITES='courses-dish-favorites-v1';
const STORAGE_CUSTOMIZATIONS='courses-dish-customizations-v1';
const RECIPE_CUSTOMIZATION_SERVINGS=2;
const normalize=window.COURSES_TEXT.key;
const escapeHtml=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const DISH_PLACEHOLDER='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 650"><rect width="900" height="650" fill="#eef1eb"/><ellipse cx="450" cy="330" rx="250" ry="170" fill="#f8f7f2" stroke="#cbd2c8" stroke-width="12"/><text x="450" y="350" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Arial" font-size="30" font-weight="700" fill="#708076">Photo indisponible</text></svg>');
const DISH_SPECIAL_SLUGS=Object.freeze({
  'Tagliatelles au saumon':'tagliatelles-saumon',
  'Gratin de courgettes':'gratin-courgettes',
  'Poulet pommes de terre au four':'poulet-pommes-de-terre-four'
});
const CHILD_DISHES=new Set(['Boulettes riz','Coquillettes jambon','Couscous poulet légumes','Gratin pommes de terre','Pâtes jambon','Purée carotte poulet','Risotto poulet','Saumon brocoli','Steak frites','Velouté carottes','Crème brûlée','Riz au lait']);
const dishSlug=window.COURSES_TEXT.slug;
const ingredientImageSource=name=>'./www/Items/'+dishSlug(name)+'.webp';
const dishFileName=name=>(CHILD_DISHES.has(name)?'enfant-':'')+(DISH_SPECIAL_SLUGS[name]||dishSlug(name));
// Photo d'origine (PNG lourd) : seulement en secours si la copie WebP de la fiche manque.
const dishPhotoUrl=name=>'./www/Plats/'+dishFileName(name)+'.png';
// Photo de la fiche (1200 px WebP, ~180 Ko) : affichée à l'ouverture sans attendre un PNG de 2 Mo.
const dishSheetPhotoUrl=name=>'./www/Plats/fiches/'+dishFileName(name)+'.webp';
// Vignette légère des cartes (720 px WebP) : prête à s'afficher sans décodage lourd.
const dishCardPhotoUrl=name=>'./www/Plats/cartes/'+dishFileName(name)+'.webp';
// Source unique des adresses de visuels de plats (js/catalog/dish-local-images.js les réutilise).
window.COURSES_DISH_FILES=Object.freeze({fileName:dishFileName,photo:dishPhotoUrl,sheet:dishSheetPhotoUrl,card:dishCardPhotoUrl});

let mode='products';
let filter='Tous';
let favorites=readFavorites();
let recipeCustomizations={};
let drivingCatalog=false;
let busyDish='';
// Carte du jour ouverte : toucher en dehors l'annule et revient à la fiche du plat.
let cancelPlanChoice=null;
let controls;
let modeSwitch;
let dishFilters;
let dishesGrid;
let dishCount;
let searchInput;
let productCount;
let productCategories;
let productsGrid;
let catalogView;
let catalogSubtitle;
let dishDialog;
let dishSheetPhoto;
let dishSheetTitle;
let dishSheetList;
let dishSheetCount;
let dishSheetTags;
let dishSheetFavorite;
let dishConfirmButton;
let currentDish=null;
let selectedIngredients=new Set();
let recipeCustomizationDialog;
let recipeCustomizationSearch;
let recipeCustomizationStatus;
let recipeCustomizationFilters;
let recipeCustomizationPicker;
let recipeCustomizationUndo;
let recipeCustomizationBack;
let recipeCustomizationStep='';
let recipeCustomizationCategory='Tous';
let recipeCustomizationListTop=0;
let recipeCustomizationFromSheet=false;
let recipeCustomizationChanged=false;
let dishSheetDefaults=new Set();
let recipeCustomizationDish=null;
let recipeCustomizationSelection=new Set();
let recipeCustomizationNeeds={};
// Lignes conservées d'une saisie à l'autre : une image recréée clignote sur l'iPhone.
const recipeCustomizationLists={};
const recipeCustomizationItems=new Map();
let lensTimer=0;
let dishGridWarmupScheduled=false;
let dishGridState='';
const dishCardCache=new Map();

function readFavorites(){
  try{return new Set(JSON.parse(localStorage.getItem(STORAGE_FAVORITES)||'[]').map(String))}catch(_){return new Set()}
}
function saveFavorites(){localStorage.setItem(STORAGE_FAVORITES,JSON.stringify([...favorites]))}
function allCatalogNames(){
  const names=new Set();
  Object.values(CATALOG.groups||{}).forEach(group=>Object.values(group||{}).forEach(items=>(items||[]).forEach(name=>names.add(name))));
  return names;
}
const CATALOG_NAMES=allCatalogNames();
// Produits qui ne se cuisinent pas : jamais proposés comme ingrédient d'une recette.
const NON_FOOD_CATEGORIES=new Set(['Hygiène & soins','Maison']);
const NON_FOOD_PRODUCTS=new Set(['Couches','Lingettes bébé','Sacs à couches','Filtres à café']);
function recipeCatalogNames(){
  const names=new Set();
  Object.entries(CATALOG.groups||{}).forEach(([category,group])=>{
    if(NON_FOOD_CATEGORIES.has(category))return;
    Object.values(group||{}).forEach(items=>(items||[]).forEach(name=>{if(!NON_FOOD_PRODUCTS.has(name))names.add(name)}));
  });
  return names;
}
const RECIPE_NAMES=recipeCatalogNames();
function readRecipeCustomizations(){
  try{
    const raw=JSON.parse(localStorage.getItem(STORAGE_CUSTOMIZATIONS)||'{}');
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
    const clean={};
    DISHES.forEach(dish=>{
      const saved=raw[dish.name];
      if(!Array.isArray(saved))return;
      const savedNames=[...new Set(saved.map(name=>({'Speculos':'Spéculoos','Sirot d’érable':'Sirop d’érable'}[String(name)]||String(name))).filter(name=>CATALOG_NAMES.has(name)))];
      const selected=new Set(savedNames);
      const extras=savedNames.filter(name=>!dish.ingredients.includes(name));
      clean[dish.name]=[...dish.ingredients.filter(name=>selected.has(name)),...extras];
    });
    return clean;
  }catch(_){return {}}
}
function persistRecipeCustomizations(){
  try{localStorage.setItem(STORAGE_CUSTOMIZATIONS,JSON.stringify(recipeCustomizations))}catch(_){}
}
function selectedDefaultsForDish(dish){
  if(!dish)return [];
  if(Object.prototype.hasOwnProperty.call(recipeCustomizations,dish.name))return recipeCustomizations[dish.name];
  return dish.ingredients;
}
function recipeIngredientsForDish(dish,selection=selectedDefaultsForDish(dish)){
  if(!dish)return [];
  const names=[...dish.ingredients];
  const seen=new Set(names);
  for(const value of selection||[]){
    const name=String(value||'');
    if(!name||seen.has(name)||!CATALOG_NAMES.has(name))continue;
    seen.add(name);
    names.push(name);
  }
  return names;
}
function selectionMatchesBase(dish,selection){
  return Boolean(dish)&&selection.size===dish.ingredients.length&&dish.ingredients.every(name=>selection.has(name));
}
recipeCustomizations=readRecipeCustomizations();
// Recettes du foyer récupérées après l'ouverture (js/family/family-service.js).
document.addEventListener('courses:family-recipes-pulled',()=>{recipeCustomizations=readRecipeCustomizations();queueMicrotask(syncCustomizedDishes)});
document.addEventListener('courses:collective-needs-updated',()=>queueMicrotask(syncCustomizedDishes));
// Plats de base disponibles : l'écran « Familles » (js/admin/family-admin.js) peut comparer.
document.dispatchEvent(new CustomEvent('courses:dish-base-ready'));

function showToast(message){
  const toast=document.getElementById('toast');
  if(!toast)return;
  window.CoursesHaptics?.forMessage(message);
  // Minuteur partagé sur l'élément (#toast._t), comme js/core/app.js : un message plus ancien ne masque plus le nouveau.
  clearTimeout(toast._t);
  toast.textContent=message;
  toast.classList.add('is-visible');
  toast._t=setTimeout(()=>toast.classList.remove('is-visible'),2200);
}
function makeButton(label,value,className){
  const button=document.createElement('button');
  button.type='button';
  button.className=className;
  button.dataset.value=value;
  button.textContent=label;
  return button;
}
let openingDish=false;
function useDishImage(image,name){
  if(!image)return;
  image.dataset.dishImage=name;
  delete image.dataset.dishPhotoFallback;
  image.src=dishSheetPhotoUrl(name);
}
function bindDishImageFallback(image,name=''){
  if(!image||image.dataset.dishImageFallbackBound==='1')return;
  image.dataset.dishImageFallbackBound='1';
  image.addEventListener('error',()=>{
    const current=image.getAttribute('src')||'';
    if(current===DISH_PLACEHOLDER)return;
    // Vignette absente (plat ajouté sans vignette) : photo d'origine, puis visuel de secours.
    if(name&&current===dishCardPhotoUrl(name)){
      image.dataset.dishCardFallback='1';
      image.src=dishPhotoUrl(name);
      return;
    }
    // Copie WebP de la fiche absente (plat ajouté sans copie) : photo d'origine, puis visuel de secours.
    const sheetName=image.dataset.dishImage||'';
    if(sheetName&&current===dishSheetPhotoUrl(sheetName)){
      image.dataset.dishPhotoFallback='1';
      image.src=dishPhotoUrl(sheetName);
      return;
    }
    image.src=DISH_PLACEHOLDER;
  });
}
function buildUi(){
  catalogView=document.getElementById('catalogView');
  searchInput=document.getElementById('productSearch');
  productCount=document.getElementById('productCount');
  productCategories=document.getElementById('categories');
  productsGrid=document.getElementById('products');
  if(!catalogView||!searchInput||!productCount||!productCategories||!productsGrid)return false;

  catalogSubtitle=catalogView.querySelector('.page-header p');
  controls=catalogView.querySelector(':scope > .catalog-controls');
  if(!controls){
    controls=document.createElement('div');
    controls.className='catalog-controls';
    productCategories.before(controls);
  }

  modeSwitch=controls.querySelector('.catalog-mode-switch');
  if(!modeSwitch){
    modeSwitch=document.createElement('div');
    modeSwitch.className='catalog-mode-switch';
    controls.prepend(modeSwitch);
  }
  modeSwitch.setAttribute('role','tablist');
  modeSwitch.setAttribute('aria-label','Type de catalogue');
  if(!modeSwitch.querySelector('.catalog-mode[data-mode="products"]')||!modeSwitch.querySelector('.catalog-mode[data-mode="dishes"]')){
    modeSwitch.innerHTML=
      '<span class="catalog-mode-lens" aria-hidden="true"></span>'+ 
      '<button type="button" class="catalog-mode is-active" data-mode="products" role="tab" aria-selected="true"><svg><use href="#i-grid"></use></svg><span>Produits</span></button>'+ 
      '<button type="button" class="catalog-mode" data-mode="dishes" role="tab" aria-selected="false"><span class="catalog-mode-fork" aria-hidden="true">🍴</span><span>Plats</span></button>';
  }

  dishFilters=controls.querySelector('.dish-filters');
  if(!dishFilters){
    dishFilters=document.createElement('div');
    dishFilters.className='dish-filters';
    controls.appendChild(dishFilters);
  }
  dishFilters.setAttribute('aria-label','Catégories de plats');
  if(!dishFilters.querySelector('.dish-filter')){
    FILTERS.forEach(item=>{
      const button=makeButton(item,item,'dish-filter');
      button.addEventListener('click',()=>{filter=item;renderDishFilters();renderDishes()});
      dishFilters.appendChild(button);
    });
  }

  dishesGrid=document.getElementById('dishes');
  if(!dishesGrid){
    dishesGrid=document.createElement('div');
    dishesGrid.id='dishes';
    dishesGrid.className='dishes-grid';
    productsGrid.insertAdjacentElement('afterend',dishesGrid);
  }

  dishCount=document.getElementById('dishCount');
  if(!dishCount){
    dishCount=document.createElement('small');
    dishCount.id='dishCount';
    productCount.insertAdjacentElement('afterend',dishCount);
  }
  dishCount.hidden=true;

  if(productCategories.parentElement!==controls)controls.appendChild(productCategories);
  if(dishFilters.parentElement!==controls)controls.appendChild(dishFilters);
  if(dishesGrid.parentElement!==catalogView)productsGrid.insertAdjacentElement('afterend',dishesGrid);
  buildDishDialog();
  buildRecipeCustomizationDialog();

  modeSwitch.querySelectorAll('.catalog-mode').forEach(button=>button.addEventListener('click',()=>setMode(button.dataset.mode)));
  searchInput.addEventListener('input',()=>{renderDishFilters();if(mode==='dishes'&&!drivingCatalog)renderDishes()});
  window.addEventListener('resize',()=>requestAnimationFrame(()=>syncModeLens(false)),{passive:true});
  document.querySelector('.tab[data-view="catalog"]')?.addEventListener('click',()=>requestAnimationFrame(()=>syncModeLens(false)));
  document.addEventListener('courses:view-changed',event=>{
    if(event.detail?.view==='catalog'&&mode!=='products')setMode('products');
  });

  validateDishes();
  setMode('products',true);
  scheduleDishGridWarmup();
  document.dispatchEvent(new CustomEvent('courses:catalog-mode-ready',{detail:{mode}}));
  return true;
}
function buildDishDialog(){
  dishDialog=document.createElement('dialog');
  dishDialog.className='dish-dialog';
  dishDialog.id='dishDialog';
  dishDialog.innerHTML=
    '<div class="dish-sheet-photo-wrap">'+
      '<img class="dish-sheet-photo" alt="" decoding="async" referrerpolicy="no-referrer">'+
      '<button type="button" class="dish-sheet-close" aria-label="Fermer">‹</button>'+ 
      '<button type="button" class="dish-sheet-favorite" aria-label="Ajouter aux favoris">♡</button>'+ 
    '</div>'+ 
    '<div class="dish-sheet-head">'+
      '<h2></h2>'+ 
      '<div class="dish-sheet-meta">'+
        '<p><svg><use href="#i-cart"></use></svg><strong class="dish-sheet-count">0 ingrédient</strong></p>'+ 
        '<button type="button" class="dish-sheet-edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l.9-4.1L16.2 4.6a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.1 19.1z"/></svg><span>Modifier</span></button>'+
        '<div class="dish-sheet-tags" aria-hidden="true"></div>'+ 
      '</div>'+ 
    '</div>'+ 
    '<div class="dish-sheet-list" aria-label="Ingrédients à ajouter"></div>'+ 
    '<div class="dish-sheet-footer">'+
      '<div class="dish-sheet-note"><span aria-hidden="true">ⓘ</span><strong>Sel, huile, poivre non inclus</strong></div>'+ 
      '<button type="button" class="dish-sheet-add"><svg><use href="#i-cart"></use></svg><span>Ajouter à ma liste</span></button>'+ 
    '</div>';
  document.body.appendChild(dishDialog);
  dishSheetPhoto=dishDialog.querySelector('.dish-sheet-photo');
  bindDishImageFallback(dishSheetPhoto);
  dishSheetTitle=dishDialog.querySelector('h2');
  dishSheetList=dishDialog.querySelector('.dish-sheet-list');
  dishSheetCount=dishDialog.querySelector('.dish-sheet-count');
  dishSheetTags=dishDialog.querySelector('.dish-sheet-tags');
  dishSheetFavorite=dishDialog.querySelector('.dish-sheet-favorite');
  dishConfirmButton=dishDialog.querySelector('.dish-sheet-add');
  dishDialog.querySelector('.dish-sheet-close').addEventListener('click',closeDishSheet);
  dishSheetFavorite.addEventListener('click',()=>{if(currentDish)toggleFavorite(currentDish.name,true)});
  dishConfirmButton.addEventListener('click',confirmDishAdd);
  dishDialog.querySelector('.dish-sheet-edit').addEventListener('click',()=>{if(currentDish&&!busyDish)openRecipeCustomization(currentDish.name)});
  dishDialog.addEventListener('click',event=>{
    if(cancelPlanChoice){if(!event.target.closest('.dish-plan-layer'))cancelPlanChoice();return}
    if(event.target===dishDialog)closeDishSheet();
  });
  dishDialog.addEventListener('cancel',event=>{event.preventDefault();if(cancelPlanChoice)cancelPlanChoice();else closeDishSheet()});
  window.COURSES_QUANTITIES.bind();
}
function buildRecipeCustomizationDialog(){
  const settingsButton=document.getElementById('settingsRecipeCustomizationBtn');
  if(!settingsButton||recipeCustomizationDialog)return;
  if(!document.getElementById('recipe-customization-style')){
    const style=document.createElement('style');
    style.id='recipe-customization-style';
    style.textContent=`
      .recipe-customization-dialog{overflow:hidden;background:#fbf9f3!important}
      .recipe-customization-dialog>h3,.recipe-customization-dialog>.dialog-intro{flex-shrink:0}
      .recipe-customization-dialog .dialog-intro.is-visible{color:#157545!important}
      .recipe-customization-dialog .recipe-customization-search{flex:0 0 46px;box-sizing:border-box;padding:0 14px;display:flex;align-items:center;gap:10px;color:#718078}
      .recipe-customization-search svg{width:18px;height:18px;flex:0 0 18px;fill:none;stroke:currentColor;stroke-width:1.9}
      .recipe-customization-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#1d2821;font-size:16px}
      .recipe-customization-search input::placeholder{color:#8a958d}
      .recipe-customization-search input::-webkit-search-cancel-button{-webkit-appearance:none}
      .recipe-customization-dialog[data-step="edit"] :is(.recipe-customization-search,.recipe-cat-filters),.recipe-customization-dialog[data-step="add"] .recipe-cat-filters{display:none!important}
      .recipe-customization-dialog .recipe-cat-filters{flex:0 0 auto;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:12px -21px 0!important;width:calc(100% + 42px)!important;max-width:none!important;padding:0 21px}
      .recipe-cat-filters button{flex:0 0 auto;height:38px;padding:0 16px;border:1px solid rgba(40,70,49,.10);border-radius:19px;background:#fffefb;color:#2c4334;font-size:15px;-webkit-appearance:none;appearance:none}
      .recipe-cat-filters button.is-active{border-color:transparent;background:var(--dish-filter-active) border-box;color:#fff;font-weight:600}
      .recipe-customization-dialog .recipe-dish-picker{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;box-sizing:border-box;margin-top:12px!important;margin-inline:-21px!important;width:calc(100% + 42px)!important;max-width:none!important;padding-inline:21px}
      .recipe-customization-dialog[data-step="edit"] .recipe-dish-picker{margin-top:0!important;padding-top:2px}
      .recipe-dish-row{width:100%;min-height:68px;padding:7px 0;display:grid;grid-template-columns:72px minmax(0,1fr) 17px;align-items:center;gap:14px;border:0;border-bottom:1px solid rgba(39,66,47,.09);background:transparent;color:#1b2d21;text-align:left;-webkit-appearance:none;appearance:none}
      .recipe-rows{display:flex;flex-direction:column}
      .recipe-rows>*{flex:0 0 auto}
      .recipe-rows>[hidden]{display:none}
      .recipe-dish-row:active{background:rgba(51,106,66,.07)}
      .recipe-dish-row img{width:72px;height:54px;object-fit:cover;border-radius:11px;background:#eef1ea}
      .recipe-dish-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px;font-weight:600;line-height:1.4}
      .recipe-dish-row small{display:block;color:#157545;font-size:13.5px;font-weight:400;line-height:1.3}
      .recipe-dish-row small:empty{display:none}
      .recipe-customization-dialog .chevron{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
      .recipe-dish-row.is-ingredient{min-height:60px;grid-template-columns:44px minmax(0,1fr) 32px}
      .recipe-dish-row.is-ingredient span{font-weight:400}
      .recipe-dish-row.is-ingredient img,.recipe-customization-item img{width:44px;height:44px;object-fit:contain;border-radius:0;background:transparent}
      .recipe-customization-dialog .recipe-plus{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(currentColor,currentColor) center/10px 2px no-repeat,linear-gradient(currentColor,currentColor) center/2px 10px no-repeat,#e4efe1;color:#157545;font-size:0}
      .recipe-customization-list{border:1px solid var(--tile-line);border-radius:18px;background:var(--tile-bg);box-shadow:var(--tile-shadow);overflow:hidden}
      .recipe-customization-item{min-height:68px;padding:0 4px 0 10px;display:grid;grid-template-columns:44px minmax(0,1fr) 124px 34px;align-items:center;column-gap:8px;border-bottom:1px solid rgba(39,66,47,.09)}
      .recipe-customization-servings{min-height:52px;padding:0 47px 10px 2px;display:grid;grid-template-columns:minmax(0,1fr) 124px;align-items:center;gap:8px;color:#1b2d21;font-size:16px;font-weight:600;white-space:nowrap}
      .recipe-customization-servings[hidden]{display:none}
      .recipe-customization-servings output{text-align:center;color:#1d2821}
      .recipe-customization-servings button:disabled{opacity:.3}
      .recipe-customization-name{min-width:0;color:#1b2d21;font-size:16px;line-height:1.2}
      .recipe-customization-name small{display:block;margin-top:2px;color:#637068;font-size:13.5px}
      .recipe-customization-quantity{box-sizing:border-box;height:40px;display:grid;grid-template-columns:36px minmax(0,1fr) 36px;align-items:center;border:1px solid rgba(40,70,49,.10);border-radius:20px;background:#fff}
      .recipe-customization-dialog .recipe-customization-quantity button{height:38px;padding:0;border:0;background:transparent;color:#157545;font:500 21px/1 -apple-system,BlinkMacSystemFont,sans-serif;touch-action:manipulation;-webkit-appearance:none;appearance:none}
      .recipe-customization-quantity label{min-width:0;height:38px;display:flex;align-items:center;justify-content:center;gap:2px}
      .recipe-customization-quantity input{min-width:0;padding:0;border:0;outline:0;background:transparent;color:#1d2821;font-size:16px;font-weight:600;text-align:center}
      .recipe-customization-quantity em{color:#637068;font-size:13.5px;font-style:normal}
      .recipe-customization-remove{width:34px;height:44px;padding:0;border:0;display:grid;place-items:center;background:transparent;color:#8e9990;-webkit-appearance:none;appearance:none}
      .recipe-customization-remove:disabled{opacity:.3}
      .recipe-customization-remove svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
      .recipe-customization-add-button{width:100%;min-height:60px;padding:0 10px;display:grid;grid-template-columns:44px minmax(0,1fr);align-items:center;gap:8px;border:0;background:transparent;color:#157545;font-size:16px;text-align:left;-webkit-appearance:none;appearance:none}
      .recipe-customization-add-button .recipe-plus{justify-self:center}
      .recipe-customization-reset{display:block;margin:18px auto 0;padding:10px 16px;border:0;background:transparent;color:#4c6152;font-size:15px;text-decoration:underline;text-decoration-color:rgba(76,97,82,.35);text-underline-offset:4px;-webkit-appearance:none;appearance:none}
      .recipe-customization-reset[hidden]{display:none}
      .recipe-customization-empty{padding:40px 0;color:#637068;text-align:center;font-size:15px}
      .recipe-customization-dialog>.recipe-customization-undo{position:absolute;left:21px;right:21px;bottom:calc(var(--sheet-bottom-inset) + 6px);width:auto!important;height:50px;padding:0 8px 0 18px;display:flex;align-items:center;justify-content:space-between;border:1px solid var(--toast-line);border-radius:999px;background:var(--toast-bg);-webkit-backdrop-filter:blur(28px) saturate(160%);backdrop-filter:blur(28px) saturate(160%);box-shadow:var(--toast-shadow);color:var(--toast-text);font-size:15px;font-weight:600;opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s}
      .recipe-customization-dialog>.recipe-customization-undo.is-visible{opacity:1;visibility:visible}
      .recipe-customization-undo button{height:44px;padding:0 12px;border:0;background:transparent;color:var(--green);font-size:15px;font-weight:600;-webkit-appearance:none;appearance:none}
    `;
    document.head.appendChild(style);
  }
  recipeCustomizationDialog=document.createElement('dialog');
  recipeCustomizationDialog.id='recipeCustomizationDialog';
  recipeCustomizationDialog.className='dialog recipe-customization-dialog settings-sheet';
  recipeCustomizationDialog.tabIndex=-1;
  recipeCustomizationDialog.autofocus=true;
  recipeCustomizationDialog.innerHTML=
    '<h3><button type="button" class="settings-sheet-back"><svg aria-hidden="true"><use href="#i-chevron"></use></svg></button><span class="settings-sheet-title"></span></h3>'+
    '<p class="dialog-intro" aria-live="polite"></p>'+
    '<label class="recipe-customization-search"><svg aria-hidden="true"><use href="#i-search"></use></svg><input type="search" autocomplete="off"></label>'+
    '<div class="recipe-cat-filters" aria-label="Catégories de plats"></div>'+
    '<div class="recipe-dish-picker"></div>'+
    '<div class="recipe-customization-undo" role="status"><span></span><button type="button">Annuler</button></div>';
  document.body.appendChild(recipeCustomizationDialog);
  recipeCustomizationSearch=recipeCustomizationDialog.querySelector('.recipe-customization-search input');
  recipeCustomizationStatus=recipeCustomizationDialog.querySelector('.dialog-intro');
  recipeCustomizationFilters=recipeCustomizationDialog.querySelector('.recipe-cat-filters');
  recipeCustomizationPicker=recipeCustomizationDialog.querySelector('.recipe-dish-picker');
  recipeCustomizationUndo=recipeCustomizationDialog.querySelector('.recipe-customization-undo');
  recipeCustomizationBack=recipeCustomizationDialog.querySelector('.settings-sheet-back');
  recipeCustomizationBack.addEventListener('click',goBackInRecipeCustomization);
  recipeCustomizationDialog.addEventListener('cancel',event=>{event.preventDefault();goBackInRecipeCustomization()});
  recipeCustomizationDialog.addEventListener('close',()=>{hideRecipeCustomizationUndo();applyRecipeCustomizationChanges()});
  recipeCustomizationSearch.addEventListener('input',()=>{renderRecipeCustomizationStep();recipeCustomizationPicker.scrollTop=0});
  // Faire défiler les résultats referme le clavier, qui en cache la moitié basse.
  recipeCustomizationPicker.addEventListener('touchmove',()=>{if(document.activeElement===recipeCustomizationSearch)recipeCustomizationSearch.blur()},{passive:true});
  recipeCustomizationFilters.addEventListener('click',event=>{
    const button=event.target.closest('[data-recipe-category]');
    if(!button)return;
    recipeCustomizationCategory=button.dataset.recipeCategory;
    recipeCustomizationSearch.value='';
    renderRecipeCustomizationPicker();
    recipeCustomizationPicker.scrollTop=0;
  });
  recipeCustomizationPicker.addEventListener('click',handleRecipeCustomizationClick);
  recipeCustomizationPicker.addEventListener('change',event=>{
    const input=event.target.closest('[data-recipe-quantity]');
    if(input)commitRecipeCustomizationQuantity(input);
  });
  recipeCustomizationPicker.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches('[data-recipe-quantity]'))event.target.blur()});
  recipeCustomizationUndo.querySelector('button').addEventListener('click',()=>{
    const undo=recipeCustomizationUndo._undo;
    hideRecipeCustomizationUndo();
    undo?.();
  });
  settingsButton.addEventListener('click',()=>openRecipeCustomization());
}
function recipeQuantities(){return window.COURSES_QUANTITIES||null}
function recipeEditServings(dish){return recipeQuantities()?.getRecipeEditServings?.(dish?.name)||RECIPE_CUSTOMIZATION_SERVINGS}
const REFERENCE_NET_PRODUCTS=new Set(['Haricots rouges','Pois chiches','Maïs en boîte']);
function recipeCustomizationNeed(dish,name){
  const amount=Number(recipeQuantities()?.getRecipeEditNeed?.(dish.name,name));
  return Number.isFinite(amount)&&amount>0?amount:defaultRecipeNeed(name);
}
// Quantité de départ d'un ingrédient ajouté sans référence : 1 pièce, sinon 100 g / 100 ml.
function defaultRecipeNeed(name){
  return recipeUnit(name)==='piece'?1:100;
}
function recipeUnit(name){return recipeQuantities()?.getRecipeUnit?.(name)||'g'}
// Les recettes proportionnelles se règlent pour le nombre de personnes de la fiche et restent enregistrées pour deux ;
// une préparation entière (quiche, tarte, terrine) garde son rendement.
function recipeServingsAdjustable(dish){return recipeEditServings(dish)===RECIPE_CUSTOMIZATION_SERVINGS&&!recipeQuantities()?.isLegacyRecipeCustomization?.(dish.name)}
function recipeShownServings(dish){return recipeServingsAdjustable(dish)?recipeQuantities()?.getServings?.()||RECIPE_CUSTOMIZATION_SERVINGS:recipeEditServings(dish)}
function recipeServingsFactor(dish){return recipeShownServings(dish)/recipeEditServings(dish)}
function shownRecipeNeed(name){
  const value=Math.round(recipeCustomizationNeeds[name]*recipeServingsFactor(recipeCustomizationDish)*100)/100;
  return name==='Pâte brisée'?Math.ceil(value):value;
}
function setShownRecipeNeed(name,value){recipeCustomizationNeeds[name]=value/recipeServingsFactor(recipeCustomizationDish)}
function formatRecipeNeed(name,value){
  const digits=recipeUnit(name)==='piece'||value<10?100:1;
  return String(Math.round(value*digits)/digits).replace('.',',');
}
// Pas de − / + : large pour les grandes quantités, fin pour les petites ; la valeur retombe sur un multiple du pas.
function nextRecipeNeed(name,value,direction){
  const below=limit=>direction<0?value<=limit:value<limit;
  let step;
  if(name==='Ail')step=.05;
  else if(name==='Pâte brisée')step=1;
  else if(recipeUnit(name)==='piece')step=below(.5)?.25:below(2)?.5:1;
  else step=below(5)?1:below(20)?5:below(100)?10:50;
  const next=direction>0?(Math.floor(value/step+1e-6)+1)*step:(Math.ceil(value/step-1e-6)-1)*step;
  return Math.round(Math.max(step,next)*100)/100;
}
function recipeIsCustomized(dish){
  if(!selectionMatchesBase(dish,new Set(selectedDefaultsForDish(dish))))return true;
  const api=recipeQuantities();
  if(api?.isLegacyRecipeCustomization?.(dish.name))return true;
  return dish.ingredients.some(name=>Math.abs((Number(api?.getRecipeEditNeed?.(dish.name,name))||0)-(Number(api?.getRecipeEditBaseNeed?.(dish.name,name))||0))>.01);
}
function clearRecipeCustomizationFeedback(){
  clearTimeout(recipeCustomizationStatus._t);
  recipeCustomizationStatus.classList.remove('is-visible');
  const dish=recipeCustomizationDish;
  recipeCustomizationStatus.textContent=recipeCustomizationStep==='choose'?'Touchez un plat pour le modifier.'
    :recipeCustomizationStep==='add'?dish.name
    :'Quantités pour '+recipeShownServings(dish)+' personne'+(recipeShownServings(dish)>1?'s':'')+(recipeQuantities()?.isLegacyRecipeCustomization?.(dish.name)?' (ancienne base)':'');
}
// La confirmation prend un instant la place du sous-titre : rien ne bouge dans l'écran.
function showRecipeCustomizationFeedback(message){
  clearTimeout(recipeCustomizationStatus._t);
  recipeCustomizationStatus.textContent=message;
  recipeCustomizationStatus.classList.add('is-visible');
  recipeCustomizationStatus._t=setTimeout(clearRecipeCustomizationFeedback,1600);
}
function hideRecipeCustomizationUndo(){
  clearTimeout(recipeCustomizationUndo._t);
  recipeCustomizationUndo._undo=null;
  recipeCustomizationUndo.classList.remove('is-visible');
}
function offerRecipeCustomizationUndo(message,undo){
  hideRecipeCustomizationUndo();
  recipeCustomizationUndo.querySelector('span').textContent=message;
  recipeCustomizationUndo._undo=undo;
  recipeCustomizationUndo.classList.add('is-visible');
  recipeCustomizationUndo._t=setTimeout(hideRecipeCustomizationUndo,5000);
}
/* Trois écrans dans la même feuille : choix du plat (choose), recette (edit), ajout d'un ingrédient (add). */
function setRecipeCustomizationStep(step){
  if(recipeCustomizationStep==='choose')recipeCustomizationListTop=recipeCustomizationPicker.scrollTop;
  recipeCustomizationStep=step;
  recipeCustomizationDialog.dataset.step=step;
  recipeCustomizationSearch.value='';
  recipeCustomizationSearch.placeholder=step==='add'?'Rechercher un ingrédient…':'Rechercher un plat…';
  recipeCustomizationSearch.setAttribute('aria-label',step==='add'?'Rechercher un ingrédient':'Rechercher un plat');
  recipeCustomizationBack.setAttribute('aria-label',step==='add'?'Retour à la recette':step==='choose'?'Retour aux réglages':recipeCustomizationFromSheet?'Retour au plat':'Retour aux plats');
  recipeCustomizationDialog.querySelector('.settings-sheet-title').textContent=step==='choose'?'Personnalisation des recettes':step==='add'?'Ajouter un ingrédient':recipeCustomizationDish.name;
  hideRecipeCustomizationUndo();
  clearRecipeCustomizationFeedback();
  renderRecipeCustomizationStep();
  recipeCustomizationPicker.scrollTop=step==='choose'?recipeCustomizationListTop:0;
}
function goBackInRecipeCustomization(){
  if(recipeCustomizationStep==='add')setRecipeCustomizationStep('edit');
  else if(recipeCustomizationStep==='edit'&&!recipeCustomizationFromSheet)setRecipeCustomizationStep('choose');
  else{
    // La fiche est à jour avant de réapparaître : aucune image avec l'ancienne recette.
    applyRecipeCustomizationChanges();
    recipeCustomizationDialog.close();
  }
}
function renderRecipeCustomizationStep(){
  if(recipeCustomizationStep==='choose')renderRecipeCustomizationPicker();
  else if(recipeCustomizationStep==='add')renderRecipeCustomizationIngredientOptions();
  else renderRecipeCustomizationIngredients();
}
// Toutes les lignes sont créées une seule fois ; chercher ou filtrer ne fait que les masquer et les ordonner.
function showRecipeRows(kind,names,visible,build,emptyText){
  let list=recipeCustomizationLists[kind];
  if(!list){
    const element=document.createElement('div');
    element.className='recipe-rows';
    element.innerHTML=names.map(build).join('')+'<p class="recipe-customization-empty">'+emptyText+'</p>';
    list=recipeCustomizationLists[kind]={element,rows:new Map(names.map((name,index)=>[name,element.children[index]])),empty:element.lastElementChild};
  }
  const order=new Map(visible.map((name,index)=>[name,index]));
  list.rows.forEach((row,name)=>{row.hidden=!order.has(name);row.style.order=order.get(name)??''});
  list.empty.hidden=visible.length>0;
  if(recipeCustomizationPicker.firstChild!==list.element)recipeCustomizationPicker.replaceChildren(list.element);
  return list;
}
function renderRecipeCustomizationPicker(){
  const category=dish=>dish.tags?.[0]||'Autres';
  const customized=new Set(DISHES.filter(recipeIsCustomized));
  const categories=['Tous',...(customized.size?['Personnalisés']:[]),...new Set(DISHES.map(category))];
  if(!categories.includes(recipeCustomizationCategory))recipeCustomizationCategory='Tous';
  const current=recipeCustomizationCategory;
  const needle=normalize(recipeCustomizationSearch.value);
  const left=recipeCustomizationFilters.scrollLeft;
  recipeCustomizationFilters.innerHTML=categories.map(name=>{
    // Recherche en cours : elle couvre tous les plats, comme dans le Catalogue.
    const active=!needle&&name===current;
    return '<button type="button" data-recipe-category="'+escapeHtml(name)+'" class="'+(active?'is-active':'')+'" aria-pressed="'+active+'">'+escapeHtml(name)+'</button>';
  }).join('');
  recipeCustomizationFilters.scrollLeft=left;
  const dishes=DISHES.filter(dish=>needle?normalize(dish.name).includes(needle):current==='Tous'||(current==='Personnalisés'?customized.has(dish):category(dish)===current));
  const created=!recipeCustomizationLists.choose;
  const list=showRecipeRows('choose',DISHES.map(dish=>dish.name),dishes.map(dish=>dish.name),name=>
    '<button type="button" class="recipe-dish-row" data-recipe-dish="'+escapeHtml(name)+'"><img src="'+dishCardPhotoUrl(name)+'" alt="" loading="eager" decoding="sync"><span>'+escapeHtml(name)+'<small></small></span><svg class="chevron" aria-hidden="true"><use href="#i-chevron"></use></svg></button>',
    'Aucun plat trouvé.');
  if(created)list.rows.forEach((row,name)=>bindDishImageFallback(row.querySelector('img'),name));
  DISHES.forEach(dish=>{list.rows.get(dish.name).querySelector('small').textContent=customized.has(dish)?'Personnalisé':''});
}
function renderRecipeCustomizationIngredientOptions(){
  const needle=normalize(recipeCustomizationSearch.value);
  const starts=name=>needle&&normalize(name).startsWith(needle)?0:1;
  const matches=[...RECIPE_NAMES]
    .filter(name=>!recipeCustomizationSelection.has(name)&&(!needle||normalize(name).includes(needle)))
    .sort((a,b)=>starts(a)-starts(b)||a.localeCompare(b,'fr'));
  showRecipeRows('add',[...RECIPE_NAMES].sort((a,b)=>a.localeCompare(b,'fr')),matches,name=>
    '<button type="button" class="recipe-dish-row is-ingredient" data-recipe-ingredient="'+escapeHtml(name)+'"><img src="'+escapeHtml(ingredientImageSource(name))+'" alt="" loading="eager" decoding="sync"><span>'+escapeHtml(name)+'</span><b class="recipe-plus" aria-hidden="true">+</b></button>',
    'Aucun ingrédient trouvé.');
}
function buildRecipeCustomizationItem(name){
  const label=escapeHtml(name),unit=recipeUnit(name);
  const note=REFERENCE_NET_PRODUCTS.has(name)?'Poids net':name==='Ail'?'En têtes':'';
  const row=document.createElement('div');
  row.className='recipe-customization-item';
  row.dataset.ingredient=name;
  row.innerHTML='<img src="'+escapeHtml(ingredientImageSource(name))+'" alt="" loading="eager" decoding="sync">'+
    '<span class="recipe-customization-name">'+label+(note?'<small>'+note+'</small>':'')+'</span>'+
    '<div class="recipe-customization-quantity"><button type="button" data-recipe-step="-1" aria-label="Diminuer '+label+'">−</button>'+
    '<label><input type="text" inputmode="decimal" autocomplete="off" data-recipe-quantity="'+label+'">'+(unit==='piece'?'':'<em>'+escapeHtml(unit)+'</em>')+'</label>'+
    '<button type="button" data-recipe-step="1" aria-label="Augmenter '+label+'">+</button></div>'+
    '<button type="button" class="recipe-customization-remove" aria-label="Retirer '+label+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>';
  return row;
}
// Met à jour la recette sur place : seules les lignes ajoutées ou retirées changent dans la page.
function renderRecipeCustomizationIngredients(){
  const dish=recipeCustomizationDish;
  const names=recipeIngredientsForDish(dish,recipeCustomizationSelection).filter(name=>recipeCustomizationSelection.has(name));
  let list=recipeCustomizationLists.edit;
  if(!list){
    const element=document.createElement('div');
    element.innerHTML='<div class="recipe-customization-servings"><span>Nombre de personnes</span><div class="recipe-customization-quantity"><button type="button" data-recipe-servings="-1" aria-label="Retirer une personne">−</button><output></output><button type="button" data-recipe-servings="1" aria-label="Ajouter une personne">+</button></div></div>'+
      '<div class="recipe-customization-list"><button type="button" class="recipe-customization-add-button"><b class="recipe-plus" aria-hidden="true">+</b><span>Ajouter un ingrédient</span></button></div>'+
      '<button type="button" class="recipe-customization-reset">Revenir à la recette d’origine</button>';
    list=recipeCustomizationLists.edit={element,servings:element.firstElementChild,items:element.children[1],reset:element.lastElementChild};
  }
  recipeCustomizationItems.forEach((row,name)=>{if(!recipeCustomizationSelection.has(name))row.remove()});
  names.forEach((name,index)=>{
    let row=recipeCustomizationItems.get(name);
    if(!row)recipeCustomizationItems.set(name,row=buildRecipeCustomizationItem(name));
    const input=row.querySelector('input'),value=formatRecipeNeed(name,shownRecipeNeed(name));
    if(input.value!==value)input.value=value;
    input.style.width=(value.length+.4)+'ch';
    input.setAttribute('aria-label','Quantité de '+name+' pour '+recipeShownServings(dish)+' personnes');
    row.querySelector('.recipe-customization-remove').disabled=names.length<2;
    if(list.items.children[index]!==row)list.items.insertBefore(row,list.items.children[index]);
  });
  const count=recipeShownServings(dish);
  list.servings.hidden=!recipeServingsAdjustable(dish);
  list.servings.querySelector('output').textContent=count;
  list.servings.querySelector('[data-recipe-servings="-1"]').disabled=count<=1;
  list.servings.querySelector('[data-recipe-servings="1"]').disabled=count>=12;
  list.reset.hidden=!recipeIsCustomized(dish);
  if(recipeCustomizationPicker.firstChild!==list.element)recipeCustomizationPicker.replaceChildren(list.element);
}
function loadRecipeCustomizationDish(name){
  const dish=DISHES.find(item=>item.name===name);
  if(!dish)return;
  if(recipeCustomizationDish!==dish){
    recipeCustomizationItems.forEach(row=>row.remove());
    recipeCustomizationItems.clear();
  }
  recipeCustomizationDish=dish;
  recipeCustomizationSelection=new Set(selectedDefaultsForDish(dish));
  recipeCustomizationNeeds={};
  recipeIngredientsForDish(dish,recipeCustomizationSelection).forEach(ingredient=>{recipeCustomizationNeeds[ingredient]=recipeCustomizationNeed(dish,ingredient)});
  setRecipeCustomizationStep('edit');
}
function handleRecipeCustomizationClick(event){
  const dishRow=event.target.closest('[data-recipe-dish]');
  if(dishRow){loadRecipeCustomizationDish(dishRow.dataset.recipeDish);return}
  const option=event.target.closest('[data-recipe-ingredient]');
  if(option){addRecipeCustomizationIngredient(option.dataset.recipeIngredient);return}
  if(event.target.closest('.recipe-customization-add-button')){setRecipeCustomizationStep('add');return}
  if(event.target.closest('.recipe-customization-reset')){resetRecipeCustomizationDraft();return}
  const servings=event.target.closest('[data-recipe-servings]');
  if(servings){
    // Même nombre que dans la fiche du plat : seul l'affichage change, la recette reste la même.
    recipeQuantities()?.setServings?.(recipeShownServings(recipeCustomizationDish)+Number(servings.dataset.recipeServings));
    renderRecipeCustomizationIngredients();
    clearRecipeCustomizationFeedback();
    return;
  }
  const name=event.target.closest('.recipe-customization-item')?.dataset.ingredient;
  if(!name)return;
  if(event.target.closest('.recipe-customization-remove')){removeRecipeCustomizationIngredient(name);return}
  const step=event.target.closest('[data-recipe-step]');
  if(!step)return;
  setShownRecipeNeed(name,nextRecipeNeed(name,shownRecipeNeed(name),Number(step.dataset.recipeStep)));
  saveRecipeCustomization();
}
function commitRecipeCustomizationQuantity(input){
  const name=input.dataset.recipeQuantity;
  let value=Math.round(Number(input.value.trim().replace(',','.'))*100)/100;
  if(name==='Pâte brisée')value=Math.ceil(value);
  // Saisie vide ou invalide : la quantité précédente revient, rien n'est enregistré.
  if(!Number.isFinite(value)||value<=0){renderRecipeCustomizationIngredients();return}
  setShownRecipeNeed(name,value);
  saveRecipeCustomization();
}
function addRecipeCustomizationIngredient(name){
  if(!recipeCustomizationDish||!RECIPE_NAMES.has(name))return;
  recipeCustomizationSelection.add(name);
  recipeCustomizationNeeds[name]=recipeCustomizationNeed(recipeCustomizationDish,name);
  setRecipeCustomizationStep('edit');
  saveRecipeCustomization();
  [...recipeCustomizationPicker.querySelectorAll('.recipe-customization-item')].find(row=>row.dataset.ingredient===name)?.scrollIntoView({block:'nearest'});
}
function restoreRecipeCustomization(selection,needs){
  recipeCustomizationSelection=selection;
  recipeCustomizationNeeds=needs;
  saveRecipeCustomization();
}
function removeRecipeCustomizationIngredient(name){
  if(recipeCustomizationSelection.size<2)return;
  const before=new Set(recipeCustomizationSelection),needs={...recipeCustomizationNeeds};
  recipeCustomizationSelection.delete(name);
  saveRecipeCustomization();
  offerRecipeCustomizationUndo('Retiré : '+name,()=>restoreRecipeCustomization(before,needs));
}
function resetRecipeCustomizationDraft(){
  const dish=recipeCustomizationDish;
  if(!dish)return;
  // Une ancienne base (deux personnes) ne se reconstitue pas dans le nouveau rendement : pas d'annulation proposée.
  const legacy=recipeQuantities()?.isLegacyRecipeCustomization?.(dish.name);
  const before=new Set(recipeCustomizationSelection),needs={...recipeCustomizationNeeds};
  delete recipeCustomizations[dish.name];
  persistRecipeCustomizations();
  recipeQuantities()?.resetRecipeNeeds?.(dish.name);
  recipeCustomizationChanged=true;
  loadRecipeCustomizationDish(dish.name);
  showRecipeCustomizationFeedback('Recette d’origine rétablie');
  if(!legacy)offerRecipeCustomizationUndo('Recette d’origine',()=>restoreRecipeCustomization(before,needs));
}
// « Modifier » de la fiche d'un plat ouvre directement sa recette ; Réglages ouvre la liste des plats.
function openRecipeCustomization(name=''){
  if(!recipeCustomizationDialog||recipeCustomizationDialog.open)return;
  recipeCustomizationFromSheet=Boolean(name);
  recipeCustomizationChanged=false;
  recipeCustomizationDialog.showModal();
  recipeCustomizationDialog.focus({preventScroll:true});
  if(name){loadRecipeCustomizationDish(name);return}
  recipeCustomizationCategory='Tous';
  recipeCustomizationFilters.scrollLeft=0;
  setRecipeCustomizationStep('choose');
  recipeCustomizationPicker.scrollTop=0;
}
// Enregistrement immédiat à chaque changement : pas de bouton à penser à toucher.
function saveRecipeCustomization(){
  const dish=recipeCustomizationDish;
  if(!dish||!recipeCustomizationSelection.size)return;
  const selected=recipeIngredientsForDish(dish,recipeCustomizationSelection).filter(name=>recipeCustomizationSelection.has(name));
  if(selectionMatchesBase(dish,recipeCustomizationSelection))delete recipeCustomizations[dish.name];
  else recipeCustomizations[dish.name]=selected;
  persistRecipeCustomizations();
  recipeQuantities()?.setRecipeNeeds?.(dish.name,recipeCustomizationNeeds);
  recipeCustomizationChanged=true;
  hideRecipeCustomizationUndo();
  renderRecipeCustomizationIngredients();
  showRecipeCustomizationFeedback('Enregistré ✓');
}
function applyRecipeCustomizationChanges(){
  if(!recipeCustomizationChanged)return;
  recipeCustomizationChanged=false;
  syncCustomizedDishes();
  if(recipeCustomizationFromSheet&&currentDish)updateDishSheetIngredients();
}
function validateDishes(){
  const missing=[];
  DISHES.forEach(dish=>dish.ingredients.forEach(name=>{if(!CATALOG_NAMES.has(name))missing.push(dish.name+': '+name)}));
  if(missing.length)console.warn('Plats: produits introuvables dans js/catalog/catalog.js',missing);
}
function setMode(next,initial=false){
  if(next!=='products'&&next!=='dishes')return;
  mode=next;
  filter='Tous';
  if(!initial&&searchInput.value){
    drivingCatalog=true;
    searchInput.value='';
    searchInput.dispatchEvent(new Event('input',{bubbles:true}));
    drivingCatalog=false;
  }
  const dishes=mode==='dishes';
  catalogView.classList.toggle('is-dishes-mode',dishes);
  productCategories.hidden=dishes;
  productsGrid.classList.toggle('is-catalog-mode-hidden',dishes);
  productsGrid.setAttribute('aria-hidden',String(dishes));
  productsGrid.inert=dishes;
  dishFilters.hidden=!dishes;
  dishesGrid.hidden=!dishes;
  productCount.hidden=dishes;
  dishCount.hidden=!dishes;
  searchInput.placeholder=dishes?'Rechercher un plat…':'Rechercher un produit…';
  if(catalogSubtitle){
    catalogSubtitle.firstChild.textContent=dishes?'Choisissez un plat à cuisiner ':'Ajouter vos produits ';
  }
  modeSwitch.querySelectorAll('.catalog-mode').forEach(button=>{
    const active=button.dataset.mode===mode;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-selected',active?'true':'false');
  });
  syncModeLens(!initial);
  renderDishFilters();
  if(dishes)renderDishes();
}
function syncModeLens(animate=true){
  if(!modeSwitch)return;
  if(modeSwitch.dataset.catalogLiquidBound==='1'){
    window.COURSES_SEGMENTED_LIQUID?.syncCatalog(animate);
    return;
  }
  const active=modeSwitch.querySelector('.catalog-mode.is-active');
  if(!active||!active.offsetWidth)return;
  const width=Math.max(48,Math.min(active.offsetWidth*.5,108));
  const x=active.offsetLeft+(active.offsetWidth-width)/2;
  clearTimeout(lensTimer);
  modeSwitch.classList.toggle('is-switching',animate);
  modeSwitch.style.setProperty('--catalog-lens-x',x+'px');
  modeSwitch.style.setProperty('--catalog-lens-w',width+'px');
  if(animate)lensTimer=setTimeout(()=>modeSwitch.classList.remove('is-switching'),430);
}
function renderDishFilters(){
  if(!dishFilters)return;
  // Recherche en cours : elle couvre tous les plats, aucun filtre n'apparaît sélectionné.
  const searching=!!normalize(searchInput?.value||'');
  dishFilters.querySelectorAll('.dish-filter').forEach(button=>button.classList.toggle('is-active',!searching&&button.dataset.value===filter));
}
function visibleDishes(){
  const needle=normalize(searchInput?.value||'');
  const dishes=DISHES.filter(dish=>{
    if(!needle){
      if(filter==='Favoris'&&!favorites.has(dish.name))return false;
      if(filter!=='Tous'&&filter!=='Favoris'&&!dish.tags.includes(filter))return false;
      return true;
    }
    const hay=normalize([dish.name,...dish.tags,...dish.ingredients].join(' '));
    return needle.split(' ').filter(Boolean).every(token=>hay.includes(token));
  });
  // Favoris : ordre alphabétique, pas l'ordre d'ajout des plats.
  if(!needle&&filter==='Favoris')dishes.sort((a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'}));
  return dishes;
}
function syncDishFavorite(card,name){
  const button=card?.querySelector('.dish-favorite');
  if(!button)return;
  const favorite=favorites.has(name);
  button.classList.toggle('is-active',favorite);
  button.setAttribute('aria-label',favorite?'Retirer des favoris':'Ajouter aux favoris');
  button.setAttribute('aria-pressed',favorite?'true':'false');
  button.textContent=favorite?'♥':'♡';
}
// Un plat personnalisé se reconnaît sur sa carte et dans sa fiche.
function syncDishCustomized(card,dish){
  const small=card?.querySelector('.dish-copy small');
  if(!small)return;
  const customized=recipeIsCustomized(dish),text=customized?'Personnalisé':dish.ingredients.length+' ingrédients';
  small.classList.toggle('is-customized',customized);
  if(small.textContent!==text)small.textContent=text;
}
function syncCustomizedDishes(){DISHES.forEach(dish=>syncDishCustomized(dishCardCache.get(dish.name),dish));renderDishSheetCustomized();notifyDishesRendered(DISHES.length)}
function renderDishSheetCustomized(){
  if(!currentDish)return;
  const customized=recipeIsCustomized(currentDish),button=dishDialog.querySelector('.dish-sheet-edit');
  button.classList.toggle('is-customized',customized);
  button.querySelector('span').textContent=customized?'Personnalisé':'Modifier';
  button.setAttribute('aria-label',customized?'Recette personnalisée, modifier':'Modifier la recette');
}
function dishCard(dish){
  let card=dishCardCache.get(dish.name);
  if(card){
    syncDishFavorite(card,dish.name);
    syncDishCustomized(card,dish);
    return card;
  }
  card=document.createElement('article');
  card.className='dish-card';
  card.dataset.dish=dish.name;
  card.tabIndex=0;
  card.setAttribute('role','button');
  card.setAttribute('aria-label','Voir les ingrédients de '+dish.name);
  card.innerHTML=
    '<div class="dish-visual"><img src="'+dishCardPhotoUrl(dish.name)+'" alt="" loading="eager" decoding="sync" referrerpolicy="no-referrer"></div>'+ 
    '<button type="button" class="dish-favorite" aria-label="Ajouter aux favoris" aria-pressed="false">♡</button>'+ 
    '<div class="dish-copy"><strong>'+escapeHtml(dish.name)+'</strong><small>'+dish.ingredients.length+' ingrédients</small></div>'+ 
    '<span class="dish-add" aria-hidden="true">+</span>';
  const cardImage=card.querySelector('.dish-visual img');
  bindDishImageFallback(cardImage,dish.name);
  const favoriteButton=card.querySelector('.dish-favorite');
  favoriteButton.addEventListener('click',event=>{event.stopPropagation();toggleFavorite(dish.name)});
  card.addEventListener('click',event=>{
    if(event.target.closest('.dish-favorite'))return;
    // Plat complet (✓ vert) : le bouton demande l'annulation. Un plat partiel ouvre sa fiche.
    if(event.target.closest('.dish-add')&&card.classList.contains('is-added')){
      document.dispatchEvent(new CustomEvent('courses:dish-cancel-requested',{detail:{dish:dish.name}}));
      return;
    }
    // Un clic tactile/souris ne doit pas laisser de focus vert après fermeture de la fiche.
    // Les activations clavier (detail === 0) conservent le repère :focus-visible.
    if(event.detail>0)card.blur();
    openDishSheet(dish);
  });
  card.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&!event.target.closest('.dish-favorite')){event.preventDefault();if(!busyDish)openDishSheet(dish)}});
  dishCardCache.set(dish.name,card);
  syncDishFavorite(card,dish.name);
  syncDishCustomized(card,dish);
  return card;
}
function notifyDishesRendered(count){
  document.dispatchEvent(new CustomEvent('courses:dishes-rendered',{detail:{count}}));
}
function prepareDishGrid(){
  dishGridWarmupScheduled=false;
  if(!dishesGrid||dishGridState==='default'||mode==='dishes')return;
  const fragment=document.createDocumentFragment();
  DISHES.forEach(dish=>fragment.appendChild(dishCard(dish)));
  dishesGrid.replaceChildren(fragment);
  dishGridState='default';
  dishCount.textContent=DISHES.length+' plat'+(DISHES.length>1?'s':'');
  notifyDishesRendered(DISHES.length);
}
function scheduleDishGridWarmup(){
  if(dishGridWarmupScheduled||dishGridState==='default')return;
  dishGridWarmupScheduled=true;
  const run=()=>prepareDishGrid();
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:1200});
  else setTimeout(run,0);
}
function renderDishes(){
  if(!dishesGrid||mode!=='dishes')return;
  const defaultView=filter==='Tous'&&!normalize(searchInput?.value||'');
  if(defaultView&&dishGridState==='default'){
    DISHES.forEach(dish=>{const card=dishCardCache.get(dish.name);syncDishFavorite(card,dish.name);syncDishCustomized(card,dish)});
    dishCount.textContent=DISHES.length+' plat'+(DISHES.length>1?'s':'');
    notifyDishesRendered(DISHES.length);
    return;
  }
  const dishes=visibleDishes();
  dishCount.textContent=dishes.length+' plat'+(dishes.length>1?'s':'');
  if(!dishes.length){
    const empty=document.createElement('div');
    const query=String(searchInput?.value||'').trim();
    // Recherche sans résultat : même bloc que les produits (js/core/app.js, productEmptyState).
    empty.className=query?'empty is-wide catalog-search-empty':'dish-empty';
    if(query&&window.COURSES_CATALOG_REQUEST_EMPTY)window.COURSES_CATALOG_REQUEST_EMPTY(empty,'dishes',query,'Aucun plat trouvé.');
    else empty.textContent=filter==='Favoris'?'Aucun plat favori pour le moment.':'Aucun plat trouvé.';
    dishesGrid.replaceChildren(empty);
    dishGridState='custom';
    notifyDishesRendered(0);
    return;
  }
  const fragment=document.createDocumentFragment();
  dishes.forEach(dish=>fragment.appendChild(dishCard(dish)));
  dishesGrid.replaceChildren(fragment);
  dishGridState=defaultView&&dishes.length===DISHES.length?'default':'custom';
  notifyDishesRendered(dishes.length);
}
function toggleFavorite(name,fromSheet=false){
  if(favorites.has(name))favorites.delete(name);else favorites.add(name);
  saveFavorites();
  renderDishes();
  if(fromSheet&&currentDish)renderDishSheetFavorite();
}
function openDishSheet(dish){
  if(busyDish||openingDish)return;
  currentDish=dish;
  selectedIngredients=new Set(selectedDefaultsForDish(dish));
  useDishImage(dishSheetPhoto,dish.name);
  dishSheetPhoto.alt=dish.name;
  // La fiche ne s'ouvre qu'une fois sa photo prête (au plus 350 ms) : avant, elle s'affichait vide
  // ou avec la photo du plat précédent, puis la bonne arrivait d'un coup (flash).
  if(!dishSheetPhoto.complete&&typeof dishSheetPhoto.decode==='function'){
    openingDish=true;
    Promise.race([dishSheetPhoto.decode().catch(()=>{}),new Promise(done=>setTimeout(done,350))])
      .then(()=>{openingDish=false;if(currentDish===dish)showDishSheet(dish)});
    return;
  }
  showDishSheet(dish);
}
function showDishSheet(dish){
  dishSheetTitle.textContent=dish.name;
  dishSheetTags.innerHTML=dish.tags.slice(0,2).map(tag=>'<span>'+escapeHtml(tag)+'</span>').join('');
  renderDishSheetFavorite();
  renderDishSheetCustomized();
  renderDishSheetIngredients();
  if(typeof dishDialog.showModal==='function')dishDialog.showModal();
  else dishDialog.setAttribute('open','');
  document.documentElement.classList.add('dish-sheet-open');
  document.dispatchEvent(new CustomEvent('courses:dish-sheet-opened',{detail:{dish:dish.name}}));
}
function closeDishSheet(){
  if(!dishDialog||busyDish)return;
  hideDishSheet();
}
function hideDishSheet(){
  if(dishDialog.open)dishDialog.close();else dishDialog.removeAttribute('open');
  document.documentElement.classList.remove('dish-sheet-open');
  currentDish=null;
  selectedIngredients.clear();
}
function renderDishSheetFavorite(){
  if(!currentDish)return;
  const favorite=favorites.has(currentDish.name);
  dishSheetFavorite.textContent=favorite?'♥':'♡';
  dishSheetFavorite.classList.toggle('is-active',favorite);
  dishSheetFavorite.setAttribute('aria-pressed',favorite?'true':'false');
  dishSheetFavorite.setAttribute('aria-label',favorite?'Retirer des favoris':'Ajouter aux favoris');
}
function dishIngredientRow(name){
  const selected=selectedIngredients.has(name);
  const row=document.createElement('button');
  row.type='button';
  row.className='dish-ingredient'+(selected?' is-selected':'');
  row.dataset.ingredient=name;
  row.setAttribute('aria-pressed',selected?'true':'false');
  row.innerHTML='<span class="dish-ingredient-thumb" aria-hidden="true"><img src="'+escapeHtml(ingredientImageSource(name))+'" alt="" loading="eager" fetchpriority="high" decoding="async"></span>'+
    '<span class="dish-ingredient-name">'+escapeHtml(name)+'</span>'+
    '<span class="dish-ingredient-check" aria-hidden="true">'+(selected?'✓':'')+'</span>';
  row.addEventListener('click',()=>toggleDishIngredient(row));
  return row;
}
function publishDishSheetIngredients(){
  syncDishSheetSummary();
  document.dispatchEvent(new CustomEvent('courses:dish-ingredients-rendered',{detail:{dish:currentDish.name}}));
}
function renderDishSheetIngredients(){
  if(!currentDish)return;
  dishSheetDefaults=new Set(selectedDefaultsForDish(currentDish));
  dishSheetList.replaceChildren(...recipeIngredientsForDish(currentDish).map(dishIngredientRow));
  publishDishSheetIngredients();
}
// Retour de « Modifier » : la fiche est restée ouverte dessous. Les lignes présentes sont gardées avec leur état
// (coche, « Déjà dans Ma liste ») et leur vignette ; les reconstruire faisait clignoter les coches.
function updateDishSheetIngredients(){
  const names=recipeIngredientsForDish(currentDish),defaults=new Set(selectedDefaultsForDish(currentDish));
  const rows=new Map([...dishSheetList.querySelectorAll('.dish-ingredient')].map(row=>[row.dataset.ingredient,row]));
  // Un ingrédient déjà dans la recette garde le choix fait sur la fiche ; un ingrédient qui vient d'y entrer est coché.
  selectedIngredients=new Set([...defaults].filter(name=>!dishSheetDefaults.has(name)||selectedIngredients.has(name)));
  dishSheetDefaults=defaults;
  rows.forEach((row,name)=>{if(!names.includes(name))row.remove()});
  names.forEach((name,index)=>{
    const row=rows.get(name)||dishIngredientRow(name),place=dishSheetList.children[index]||null;
    const selected=selectedIngredients.has(name);
    row.classList.toggle('is-selected',selected);
    row.setAttribute('aria-pressed',selected?'true':'false');
    if(row!==place)dishSheetList.insertBefore(row,place);
  });
  publishDishSheetIngredients();
}
function syncDishSheetSummary(){
  const count=selectedIngredients.size;
  dishSheetCount.textContent=count+' ingrédient'+(count>1?'s':'');
  dishConfirmButton.disabled=count===0||Boolean(busyDish);
  dishConfirmButton.querySelector('span').textContent=count?'Ajouter à ma liste':'Sélectionnez un ingrédient';
}
// Un appui ne modifie que sa ligne : les lignes ne sont construites qu'à l'ouverture de la fiche, ce qui conserve
// ce que les autres modules y ont posé (quantités, « Déjà dans Ma liste », « Acheté récemment ») et les vignettes.
function toggleDishIngredient(row){
  if(!currentDish)return;
  const name=row.dataset.ingredient||'';
  const selected=!selectedIngredients.has(name);
  if(selected)selectedIngredients.add(name);else selectedIngredients.delete(name);
  row.classList.toggle('is-selected',selected);
  row.setAttribute('aria-pressed',selected?'true':'false');
  // Les produits au poids gardent la coche, sans exposer leurs unités techniques.
  const check=row.querySelector('.dish-ingredient-check');
  if(check&&(!row.dataset.dishQuantity||row.dataset.dishSelectionBadge==='true'))check.textContent=selected?'✓':'';
  syncDishSheetSummary();
  document.dispatchEvent(new CustomEvent('courses:dish-selection-changed',{detail:{dish:currentDish.name,ingredient:name,selected}}));
}
// Validation de la fiche plat : ce module est le seul à gérer le bouton « Ajouter ».
// Les autres modules se branchent sur des événements au lieu d'intercepter le clic :
// - courses:dish-add-requested (synchrone, avant l'ajout) : préparation de la sélection ;
//   un abonné qui modifie la sélection pose detail.retry=true et l'ajout repart à l'image suivante ;
// - courses:dish-add-settled (après l'ajout) : résultat, pour le marqueur de plat et l'historique d'achats.
const DISH_CONFIRM_FEEDBACK_MS=1350;
const waitMs=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function selectedDishIngredients(){
  return [...dishDialog.querySelectorAll('.dish-ingredient[data-ingredient]')]
    .filter(row=>row.classList.contains('is-selected')||row.classList.contains('is-already-listed'))
    .map(row=>String(row.dataset.ingredient||'').trim())
    .filter(Boolean);
}
function publishDishAddResult(name,ingredients,result){
  document.dispatchEvent(new CustomEvent('courses:dish-add-settled',{detail:{name,ingredients,result}}));
}
function dishAddResultMessage(name,result){
  if(result.failed)return 'Ajout partiel · '+result.added+' unité'+(result.added>1?'s':'')+' ajoutée'+(result.added>1?'s':'')+' · '+result.failed+' erreur'+(result.failed>1?'s':'');
  if(!result.added)return 'Les quantités nécessaires sont déjà dans Ma liste';
  // Message court (Fabien, v1033) : le popup vient déjà de nommer le plat, la notification ne garde que les comptes.
  return result.added+' article'+(result.added>1?'s':'')+' ajouté'+(result.added>1?'s':'')+(result.present?' · '+result.present+' déjà présent'+(result.present>1?'s':''):'');
}
function confirmationLayer(){
  let layer=dishDialog.querySelector('.dish-confirm-feedback-layer');
  if(layer)return layer;
  layer=document.createElement('div');
  layer.className='dish-confirm-feedback-layer';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<span class="dish-confirm-feedback-mark"><svg><use href="#i-check"></use></svg></span><strong>Sélection validée</strong><div class="whats-new-rule" aria-hidden="true"><span></span><b></b><span></span></div><small hidden></small>';
  dishDialog.appendChild(layer);
  return layer;
}
function startConfirmationFeedback(note=''){
  const small=confirmationLayer().querySelector('small');
  small.textContent=note;small.hidden=!note;
  dishDialog.classList.add('is-confirm-feedback');
  dishConfirmButton.classList.add('is-busy');
  dishConfirmButton.disabled=true;
  const label=dishConfirmButton.querySelector('span');
  if(label)label.textContent='Sélection validée';
  dishConfirmButton.querySelector('svg use')?.setAttribute('href','#i-check');
  window.CoursesHaptics?.vibrate([8,24,8]);
}
// Premier temps : carte du jour (Planning des plats, js/catalog/meal-planning.js), même gabarit que
// « Sélection validée ». Rien n'est encore ajouté : la carte attend « Sans jour », « Valider » ou son annulation
// (croix, toucher en dehors), rendue par {cancelled:true}.
const PLAN_CANCEL_ARM_MS=350;
async function planningChoice(dish){
  const pickDay=window.COURSES_MEAL_PLANNING?.pickDay;
  if(typeof pickDay!=='function')return null;
  const layer=document.createElement('div');
  layer.className='dish-confirm-feedback-layer dish-plan-layer';
  layer.setAttribute('role','dialog');layer.setAttribute('aria-label','Prévoir ce plat');
  dishDialog.appendChild(layer);
  dishDialog.classList.add('is-plan-choice');
  const outside=new Promise(resolve=>{
    // Armé après l'entrée de la carte : le toucher (ou le double toucher) d'« Ajouter » ne la referme pas.
    setTimeout(()=>{if(layer.isConnected&&!layer.classList.contains('is-leaving'))cancelPlanChoice=()=>resolve({cancelled:true})},PLAN_CANCEL_ARM_MS);
  });
  const choice=await Promise.race([Promise.resolve(pickDay(layer,{dish:dish.name})).catch(()=>null),outside]);
  cancelPlanChoice=null;
  layer.classList.add('is-leaving');
  await waitMs(160);
  layer.remove();
  // is-plan-choice reste posée jusqu'à « Sélection validée » : le flou du fond ne s'interrompt pas.
  return choice;
}
function endConfirmationFeedback(){
  dishDialog.classList.remove('is-confirm-feedback');
  dishDialog.querySelector('.dish-confirm-feedback-layer')?.remove();
  dishConfirmButton.classList.remove('is-busy');
  const label=dishConfirmButton.querySelector('span');
  if(label)label.textContent='Ajouter à ma liste';
  dishConfirmButton.querySelector('svg use')?.setAttribute('href','#i-cart');
}
async function confirmDishAdd(){
  if(!currentDish||busyDish||dishConfirmButton.disabled)return;
  const dish=currentDish;
  const request={dish:dish.name,button:dishConfirmButton,retry:false};
  document.dispatchEvent(new CustomEvent('courses:dish-add-requested',{detail:request}));
  if(request.retry){
    requestAnimationFrame(()=>{if(currentDish===dish&&!dishConfirmButton.disabled)confirmDishAdd()});
    return;
  }
  if(dishConfirmButton.disabled)return;
  const addSelected=window.COURSES_QUANTITIES?.addSelected;
  if(typeof addSelected!=='function')return;
  window.CoursesHaptics?.vibrate([10,28,10]);
  busyDish=dish.name;
  const plan=await planningChoice(dish);
  // Annulé (croix ou toucher en dehors) : retour à la fiche, ni Ma liste ni Planning modifiés.
  if(plan?.cancelled){
    busyDish='';
    dishDialog.classList.remove('is-plan-choice');
    publishDishAddResult(dish.name,[],null);
    syncDishSheetSummary();
    document.dispatchEvent(new CustomEvent('courses:dish-selection-changed',{detail:{dish:dish.name}}));
    return;
  }
  const ingredients=selectedDishIngredients();
  let operation;
  try{
    operation=Promise.resolve(addSelected()).then(result=>({result}),error=>({error}));
  }catch(error){
    busyDish='';
    dishDialog.classList.remove('is-plan-choice');
    publishDishAddResult(dish.name,ingredients,null);
    showToast('Ajout impossible');
    return;
  }
  document.documentElement.classList.add('is-dish-background-sync');
  // Second temps : la carte « Sélection validée » habituelle, avec le jour prévu s'il y en a un.
  startConfirmationFeedback(plan?.label||'');
  dishDialog.classList.remove('is-plan-choice');
  await waitMs(DISH_CONFIRM_FEEDBACK_MS);
  endConfirmationFeedback();
  hideDishSheet();
  const outcome=await operation;
  busyDish='';
  document.documentElement.classList.remove('is-dish-background-sync');
  if(outcome.error){
    publishDishAddResult(dish.name,ingredients,null);
    showToast('Ajout impossible');
    return;
  }
  const result=outcome.result||{added:0,failed:1,present:0};
  publishDishAddResult(dish.name,ingredients,result);
  showToast(dishAddResultMessage(dish.name,result));
}
// Accès public à la fiche d'un plat (ouverture depuis le Planning des plats).
window.COURSES_DISH_SHEET=Object.freeze({
  open(name){const dish=DISHES.find(item=>item.name===name);if(dish&&dishDialog)openDishSheet(dish)},
  showDishes(){if(modeSwitch)setMode('dishes')},
  // Recette actuelle du foyer (personnalisation comprise), pour le marqueur de plat complet.
  ingredients(name){return [...selectedDefaultsForDish(DISHES.find(item=>item.name===name))]}
});
function init(){
  buildUi();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
