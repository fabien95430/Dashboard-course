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
let recipeCustomizationSuggestions;
let recipeCustomizationList;
let recipeCustomizationStatus;
let recipeCustomizationFeedback;
let recipeCustomizationReset;
let recipeCustomizationSave;
let recipeCustomizationAddButton;
let recipeCustomizationIngredientPicker;
let recipeCustomizationIngredientSearch;
let recipeCustomizationIngredientSuggestions;
let recipeCustomizationIngredientCancel;
let recipeCustomizationBack;
let recipeCustomizationOpenCategory='';
let recipeCustomizationPicker;
let recipeCustomizationDish=null;
let recipeCustomizationSelection=new Set();
let recipeCustomizationNeeds={};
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
document.addEventListener('courses:family-recipes-pulled',()=>{recipeCustomizations=readRecipeCustomizations()});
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
        '<div class="dish-sheet-tags" aria-hidden="true"></div>'+ 
      '</div>'+ 
    '</div>'+ 
    '<div class="dish-sheet-list" aria-label="Ingrédients à ajouter"></div>'+ 
    '<div class="dish-sheet-footer">'+
      '<div class="dish-sheet-note"><span aria-hidden="true">ⓘ</span><div><strong>Sel, huile, poivre non inclus</strong><small>À ajouter si besoin</small></div></div>'+ 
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
  dishDialog.addEventListener('click',event=>{if(event.target===dishDialog)closeDishSheet()});
  dishDialog.addEventListener('cancel',event=>{event.preventDefault();closeDishSheet()});
  window.COURSES_QUANTITIES.bind();
}
function buildRecipeCustomizationDialog(){
  const settingsButton=document.getElementById('settingsRecipeCustomizationBtn');
  if(!settingsButton)return;
  if(!document.getElementById('recipe-customization-style')){
    const style=document.createElement('style');
    style.id='recipe-customization-style';
    style.textContent=`
      .recipe-customization-dialog{max-height:calc(100dvh - max(48px,env(safe-area-inset-top)) - max(48px,env(safe-area-inset-bottom)));overflow:hidden}
      .recipe-customization-dialog[open]{display:flex;flex-direction:column}
      .recipe-customization-dialog>h3,.recipe-customization-dialog>.dialog-intro{flex-shrink:0}
      .recipe-dish-picker{flex:1 1 auto;min-height:0;overflow-y:auto;padding-top:2px!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
      .recipe-dish-picker[hidden]{display:none}
      .recipe-cat-card{border:1px solid var(--tile-line,rgba(33,55,40,.035));border-radius:18px;background:var(--tile-bg,#fffefb);box-shadow:none!important;overflow:hidden;margin:0 1px}
      .recipe-customization-dialog{background:#fbf9f3!important}
      .recipe-customization-dialog .recipe-dish-picker{margin:0 -21px!important;width:calc(100% + 42px)!important;max-width:none!important;box-sizing:border-box;padding-top:0!important;padding-inline:0!important;border-top:1px solid rgba(39,66,47,.10)}
      .recipe-customization-dialog .recipe-cat-card{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
      .recipe-customization-dialog .recipe-cat-head,.recipe-customization-dialog .recipe-dish-row{padding-left:20px!important;padding-right:18px!important}
      .recipe-customization-dialog .recipe-cat+.recipe-cat{border-top:1px solid rgba(39,66,47,.10)}
      .recipe-cat+.recipe-cat{border-top:1px solid rgba(39,66,47,.09)}
      .recipe-cat-head,.recipe-dish-row{width:100%;display:grid;align-items:center;gap:10px;border:0;background:transparent;color:#1b2d21;font:inherit;text-align:left;-webkit-appearance:none;appearance:none}
      .recipe-cat-head{min-height:56px;grid-template-columns:minmax(0,1fr) auto 18px;padding:0 14px 0 16px}
      .recipe-cat-head span{font-size:16.5px;font-weight:600;color:#263f30}
      .recipe-cat-head small{color:#617366;font-size:13px;font-variant-numeric:tabular-nums}
      .recipe-cat.is-open>.recipe-cat-head{background:rgba(221,237,216,.8)}
      .recipe-cat-caret{width:16px;height:16px;fill:none;stroke:#8e9990;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .18s ease}
      .recipe-cat.is-open .recipe-cat-caret{transform:rotate(90deg)}
            .recipe-cat-body{position:relative;padding:0;border-top:1px solid rgba(39,66,47,.09);background:transparent}
      .recipe-cat-body::before{display:none}
      .recipe-cat.is-open .recipe-dish-row span{color:#1f7a4a}
      .recipe-dish-row{min-height:52px;grid-template-columns:minmax(0,1fr) auto 15px;padding:0 14px 0 16px}
      .recipe-dish-row+.recipe-dish-row{border-top:1px solid rgba(39,66,47,.06)}
      .recipe-dish-row:active{background:rgba(51,106,66,.07)}
      .recipe-dish-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;color:#2c4334}
      .recipe-dish-row small{color:#617366;font-size:12px;white-space:nowrap}
      @media(prefers-reduced-motion:reduce){.recipe-cat-caret{transition:none}}
      .recipe-customization-dialog .chevron{width:15px;height:15px;fill:none;stroke:#8e9990;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      .recipe-customization-dialog[data-step="choose"] :is(.recipe-customization-list,.recipe-customization-status,.recipe-customization-add,.dialog-actions){display:none!important}
      .recipe-customization-dialog .dialog-intro{margin:5px 0 13px;color:#7a837d;font-size:13px;line-height:1.4}
      .recipe-customization-search-wrap{position:relative;z-index:4;flex:0 0 auto;margin-bottom:10px}
      .recipe-customization-search{height:46px;padding:0 13px;border:1px solid #e1e7e1;border-radius:15px;display:flex;align-items:center;gap:9px;background:#f8faf7;color:#718078}
      .recipe-customization-search svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;flex:0 0 18px}
      .recipe-customization-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;color:#1d2821;font:inherit;font-size:14px}
      .recipe-customization-search input::placeholder{color:#98a19b}
      .recipe-customization-suggestions{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:8;max-height:min(36dvh,280px);overflow:auto;-webkit-overflow-scrolling:touch;padding:6px;border:1px solid #dfe7e1;border-radius:16px;background:#fff;box-shadow:0 16px 34px rgba(31,55,40,.16)}
      .recipe-customization-suggestions[hidden]{display:none}
      .recipe-customization-suggestion{width:100%;min-height:46px;border:0;border-radius:11px;padding:7px 9px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:transparent;color:#253028;text-align:left;font:inherit;-webkit-appearance:none;appearance:none}
      .recipe-customization-suggestion:active{background:#eef7f0}
      .recipe-customization-suggestion span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:720}
      .recipe-customization-suggestion small{flex:0 0 auto;color:#8a948e;font-size:11px;font-weight:650}
      .recipe-customization-suggestion-empty{padding:14px 10px;color:#7d8781;text-align:center;font-size:13px;font-weight:650}
      .recipe-customization-status{flex:0 0 auto;margin:0 2px 8px;color:#4c6152;font-size:var(--fs-label,13.5px);font-weight:600}
      .recipe-customization-list{min-height:0;max-height:46dvh;overflow:auto;-webkit-overflow-scrolling:touch;display:block;padding:0;border:1px solid var(--tile-line,rgba(33,55,40,.035));border-radius:18px;background:var(--tile-bg,#fffefb);box-shadow:var(--tile-shadow,none)}
      .recipe-customization-empty{padding:30px 12px;color:#7d8781;text-align:center;font-size:13px;font-weight:650}
      .recipe-customization-item{box-sizing:border-box;width:100%;min-height:58px;padding:8px 12px 8px 14px;border:0;border-radius:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;background:transparent;color:#7a857d}
      .recipe-customization-item+.recipe-customization-item{border-top:1px solid rgba(39,66,47,.09)}
      .recipe-customization-item.is-selected{color:#1b2d21}
      .recipe-customization-toggle{min-width:0;border:0;padding:4px 0;display:flex;align-items:center;gap:12px;background:transparent;color:inherit;text-align:left;font:inherit;font-size:var(--fs-text,14px);font-weight:400;-webkit-appearance:none;appearance:none}
      .recipe-customization-toggle i{width:22px;height:22px;flex:0 0 22px;border:1.5px solid #c9d2cb;border-radius:50%;display:grid;place-items:center;color:transparent;font-style:normal;font-size:12px;font-weight:700;background:#fff}
      .recipe-customization-item.is-selected .recipe-customization-toggle i{border-color:#238b50;background:#238b50;color:#fff}
      .recipe-customization-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .recipe-customization-quantity{box-sizing:border-box;width:112px;height:38px;padding:0 10px;border:1px solid rgba(40,70,49,.12);border-radius:12px;display:grid;grid-template-columns:minmax(0,1fr) 38px;align-items:center;column-gap:6px;background:rgba(255,255,255,.85);color:#637068}
      .recipe-customization-quantity input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#1d2821;text-align:right;font:inherit;font-size:var(--fs-text,14px);font-weight:400;-moz-appearance:textfield}
      .recipe-customization-quantity input::-webkit-outer-spin-button,.recipe-customization-quantity input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      .recipe-customization-quantity input:disabled{color:#a6aea9}
      .recipe-customization-quantity span{font-size:var(--fs-note,13.5px);font-weight:400;white-space:nowrap;text-align:left}
      .recipe-customization-item:not(.is-selected) .recipe-customization-quantity{opacity:.55}
      .recipe-customization-add{flex:0 0 auto;margin-top:8px}
      .recipe-customization-add-button{width:100%;height:44px;border:1px dashed #8dc5a0;border-radius:13px;background:#f8fcf9;color:#157545;font:inherit;font-size:var(--fs-text,14px);font-weight:400;-webkit-appearance:none;appearance:none}
      .recipe-customization-add-button:active{background:#edf8f0}
      .recipe-customization-add-button:disabled{opacity:.45}
      .recipe-customization-ingredient-picker{padding:8px;border:1px solid #dfe7e1;border-radius:15px;background:#fff;box-shadow:0 10px 24px rgba(31,55,40,.09)}
      .recipe-customization-ingredient-picker[hidden]{display:none}
      .recipe-customization-ingredient-search-row{display:flex;align-items:center;gap:8px}
      .recipe-customization-ingredient-search{height:42px;min-width:0;flex:1;padding:0 11px;border:1px solid #e1e7e1;border-radius:12px;display:flex;align-items:center;gap:8px;background:#f7f9f7;color:#718078}
      .recipe-customization-ingredient-search svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;flex:0 0 17px}
      .recipe-customization-ingredient-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;color:#1d2821;font:inherit;font-size:14px}
      .recipe-customization-ingredient-cancel{height:42px;padding:0 6px;border:0;background:transparent;color:#16804c;font:inherit;font-size:13px;font-weight:760;-webkit-appearance:none;appearance:none}
      .recipe-customization-ingredient-suggestions{height:min(24dvh,180px);overflow:auto;-webkit-overflow-scrolling:touch;margin-top:5px;padding-top:3px;border-top:1px solid #edf1ed}
      .recipe-customization-dialog .dialog-actions{flex:0 0 auto;margin-top:12px}
      .recipe-customization-dialog .dialog-actions button{flex:1 1 0;width:0;height:44px;margin:0;padding:0 12px;border-radius:13px;font-weight:750}
      .recipe-customization-dialog .dialog-actions button:disabled{opacity:.45}
      @media(max-width:390px){.recipe-customization-suggestions{max-height:32dvh}.recipe-customization-list{max-height:40dvh}.recipe-customization-quantity{width:100px;padding:0 8px}}
    `;
    document.head.appendChild(style);
  }
  recipeCustomizationDialog=document.createElement('dialog');
  recipeCustomizationDialog.id='recipeCustomizationDialog';
  recipeCustomizationDialog.className='dialog recipe-customization-dialog settings-sheet';
  recipeCustomizationDialog.tabIndex=-1;
  recipeCustomizationDialog.autofocus=true;
  recipeCustomizationDialog.innerHTML=
    '<h3><span class="settings-sheet-icon" aria-hidden="true"><svg><use href="#i-grid"></use></svg></span><span class="settings-sheet-title">Personnalisation des recettes</span></h3>'+ 
    '<p class="dialog-intro">Modifiez les ingrédients et leurs quantités.</p>'+
    '<div class="recipe-customization-search-wrap" hidden><label class="recipe-customization-search"><svg aria-hidden="true"><use href="#i-search"></use></svg><input type="search" autocomplete="off" placeholder="Rechercher un plat…" aria-label="Rechercher un plat" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="recipeCustomizationSuggestions"></label><div id="recipeCustomizationSuggestions" class="recipe-customization-suggestions" role="listbox" hidden></div></div>'+ 
    '<div class="recipe-dish-picker" aria-label="Choisir un plat"></div>'+
    '<p class="recipe-customization-status" aria-live="polite"></p>'+ 
    '<div class="recipe-customization-list" aria-label="Aliments et quantités de la recette"></div>'+ 
    '<div class="recipe-customization-add"><button class="recipe-customization-add-button" type="button">＋ Ajouter un ingrédient</button><div class="recipe-customization-ingredient-picker" hidden><div class="recipe-customization-ingredient-search-row"><label class="recipe-customization-ingredient-search"><svg aria-hidden="true"><use href="#i-search"></use></svg><input type="search" autocomplete="off" placeholder="Rechercher un ingrédient…" aria-label="Rechercher un ingrédient" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-controls="recipeCustomizationIngredientSuggestions"></label><button class="recipe-customization-ingredient-cancel" type="button">Annuler</button></div><div id="recipeCustomizationIngredientSuggestions" class="recipe-customization-ingredient-suggestions" role="listbox"></div></div></div>'+ 
    '<p class="recipe-customization-feedback dialog-feedback" role="status" aria-live="polite"></p>'+ 
    '<div class="dialog-actions"><button class="secondary recipe-customization-reset" type="button">Réinitialiser</button><button class="primary recipe-customization-save" type="button">Enregistrer</button></div>';
  document.body.appendChild(recipeCustomizationDialog);
  recipeCustomizationSearch=recipeCustomizationDialog.querySelector('.recipe-customization-search input');
  recipeCustomizationSuggestions=recipeCustomizationDialog.querySelector('.recipe-customization-suggestions');
  recipeCustomizationList=recipeCustomizationDialog.querySelector('.recipe-customization-list');
  recipeCustomizationStatus=recipeCustomizationDialog.querySelector('.recipe-customization-status');
  recipeCustomizationFeedback=recipeCustomizationDialog.querySelector('.recipe-customization-feedback');
  recipeCustomizationReset=recipeCustomizationDialog.querySelector('.recipe-customization-reset');
  recipeCustomizationSave=recipeCustomizationDialog.querySelector('.recipe-customization-save');
  recipeCustomizationAddButton=recipeCustomizationDialog.querySelector('.recipe-customization-add-button');
  recipeCustomizationIngredientPicker=recipeCustomizationDialog.querySelector('.recipe-customization-ingredient-picker');
  recipeCustomizationIngredientSearch=recipeCustomizationDialog.querySelector('.recipe-customization-ingredient-search input');
  recipeCustomizationIngredientSuggestions=recipeCustomizationDialog.querySelector('.recipe-customization-ingredient-suggestions');
  recipeCustomizationIngredientCancel=recipeCustomizationDialog.querySelector('.recipe-customization-ingredient-cancel');
  /* Plein écran comme le Bureau : la flèche devant le titre remonte d'un niveau (recette, catégorie ouverte, catégories), puis revient aux Réglages. */
  const recipeTitle=recipeCustomizationDialog.querySelector('h3');
  recipeCustomizationBack=document.createElement('button');
  recipeCustomizationBack.type='button';
  recipeCustomizationBack.className='settings-sheet-back';
  recipeCustomizationBack.setAttribute('aria-label','Retour aux catégories');
  recipeCustomizationBack.innerHTML='<svg aria-hidden="true"><use href="#i-chevron"></use></svg>';
  recipeTitle?.classList.add('has-back');
  recipeTitle?.prepend(recipeCustomizationBack);
  recipeCustomizationPicker=recipeCustomizationDialog.querySelector('.recipe-dish-picker');
  renderRecipeCustomizationPicker();
  recipeCustomizationPicker.addEventListener('click',event=>{
    const category=event.target.closest('[data-recipe-category]');
    if(category){
      const next=category.dataset.recipeCategory||'';
      recipeCustomizationOpenCategory=recipeCustomizationOpenCategory===next?'':next;
      setRecipeCustomizationStep(null,true);
      return;
    }
    const button=event.target.closest('[data-recipe-dish]');
    if(button)selectRecipeCustomizationDish(button.dataset.recipeDish||'');
  });
  recipeCustomizationBack.addEventListener('click',()=>{
    if(recipeCustomizationDish)loadRecipeCustomizationDish('',true);
    else if(recipeCustomizationOpenCategory)setRecipeCustomizationStep(null);
    else recipeCustomizationDialog.close();
  });
  recipeCustomizationSearch.addEventListener('input',renderRecipeCustomizationDishOptions);
  recipeCustomizationSearch.addEventListener('focus',renderRecipeCustomizationDishOptions);
  recipeCustomizationSearch.addEventListener('keydown',event=>{if(event.key==='Escape')hideRecipeCustomizationSuggestions()});
  recipeCustomizationSuggestions.addEventListener('pointerdown',event=>{if(event.target.closest('[data-recipe-dish]'))event.preventDefault()});
  recipeCustomizationSuggestions.addEventListener('click',event=>{
    const button=event.target.closest('[data-recipe-dish]');
    if(button)selectRecipeCustomizationDish(button.dataset.recipeDish||'');
  });
  recipeCustomizationAddButton.addEventListener('click',openRecipeCustomizationIngredientPicker);
  recipeCustomizationIngredientSearch.addEventListener('input',renderRecipeCustomizationIngredientOptions);
  recipeCustomizationIngredientSearch.addEventListener('keydown',event=>{if(event.key==='Escape')hideRecipeCustomizationIngredientPicker()});
  recipeCustomizationIngredientSuggestions.addEventListener('pointerdown',event=>{if(event.target.closest('[data-recipe-ingredient]'))event.preventDefault()});
  recipeCustomizationIngredientSuggestions.addEventListener('click',event=>{
    const button=event.target.closest('[data-recipe-ingredient]');
    if(button)addRecipeCustomizationIngredient(button.dataset.recipeIngredient||'');
  });
  recipeCustomizationIngredientCancel.addEventListener('click',hideRecipeCustomizationIngredientPicker);
  recipeCustomizationReset.addEventListener('click',resetRecipeCustomizationDraft);
  recipeCustomizationSave.addEventListener('click',saveRecipeCustomization);
  recipeCustomizationDialog.addEventListener('click',event=>{
    if(event.target===recipeCustomizationDialog){hideRecipeCustomizationSuggestions();hideRecipeCustomizationIngredientPicker();recipeCustomizationDialog.close();return}
    if(!event.target.closest('.recipe-customization-search-wrap'))hideRecipeCustomizationSuggestions();
  });
  recipeCustomizationDialog.addEventListener('cancel',event=>{event.preventDefault();hideRecipeCustomizationSuggestions();hideRecipeCustomizationIngredientPicker();recipeCustomizationDialog.close()});
  settingsButton.addEventListener('click',openRecipeCustomization);
}
function clearRecipeCustomizationFeedback(){
  if(!recipeCustomizationFeedback)return;
  clearTimeout(recipeCustomizationFeedback._t);
  recipeCustomizationFeedback.textContent='';
  recipeCustomizationFeedback.classList.remove('is-visible','is-error');
}
function showRecipeCustomizationFeedback(message){
  if(!recipeCustomizationFeedback)return;
  clearTimeout(recipeCustomizationFeedback._t);
  recipeCustomizationFeedback.textContent=String(message||'');
  recipeCustomizationFeedback.classList.remove('is-error');
  recipeCustomizationFeedback.classList.add('is-visible');
  recipeCustomizationFeedback._t=setTimeout(clearRecipeCustomizationFeedback,3000);
}
function recipeQuantities(){return window.COURSES_QUANTITIES||null}
function recipeEditServings(dish){return recipeQuantities()?.getRecipeEditServings?.(dish?.name)||RECIPE_CUSTOMIZATION_SERVINGS}
const REFERENCE_NET_PRODUCTS=new Set(['Haricots rouges','Pois chiches','Maïs en boîte']);
function recipeUnitLabel(unit,name){return REFERENCE_NET_PRODUCTS.has(name)?'g net (réf.)':name==='Ail'?'tête':unit==='piece'?'pièce':unit}
/* Choix du plat sans clavier : catégories repliables avec leur nombre de plats, une seule ouverte à la fois. */
function renderRecipeCustomizationPicker(){
  if(!recipeCustomizationPicker)return;
  const groups=new Map();
  DISHES.forEach(dish=>{const category=dish.tags?.[0]||'Autres';if(!groups.has(category))groups.set(category,[]);groups.get(category).push(dish)});
  const chevron='<svg class="chevron" aria-hidden="true"><use href="#i-chevron"></use></svg>';
  if(!groups.has(recipeCustomizationOpenCategory))recipeCustomizationOpenCategory='';
  const current=recipeCustomizationOpenCategory;
  const head=(category,dishes,open)=>'<button type="button" class="recipe-cat-head" data-recipe-category="'+escapeHtml(category)+'" aria-expanded="'+open+'"><span>'+escapeHtml(category)+'</span><small>'+dishes.length+' plat'+(dishes.length>1?'s':'')+'</small>'+chevron.replace('class="chevron"','class="chevron recipe-cat-caret"')+'</button>';
  /* Une catégorie ouverte masque toutes les autres ; toucher son en-tête ramène au menu des catégories. */
  const entries=current?[[current,groups.get(current)]]:[...groups.entries()];
  recipeCustomizationPicker.innerHTML='<div class="recipe-cat-card">'+entries.map(([category,dishes])=>{
    const open=category===current;
    return '<div class="recipe-cat'+(open?' is-open':'')+'">'+head(category,dishes,open)+
      (open?'<div class="recipe-cat-body">'+dishes.map(dish=>
        '<button type="button" class="recipe-dish-row" data-recipe-dish="'+escapeHtml(dish.name)+'"><span>'+escapeHtml(dish.name)+'</span><small>'+dish.ingredients.length+' ingrédient'+(dish.ingredients.length>1?'s':'')+'</small>'+chevron+'</button>'
      ).join('')+'</div>':'')+'</div>';
  }).join('')+'</div>';
}
function setRecipeCustomizationStep(dish,keepCategory){
  if(!recipeCustomizationDialog)return;
  recipeCustomizationDialog.dataset.step=dish?'edit':'choose';
  if(!dish&&!keepCategory)recipeCustomizationOpenCategory='';
  if(!dish)renderRecipeCustomizationPicker();
  if(recipeCustomizationPicker){recipeCustomizationPicker.hidden=Boolean(dish);if(!dish)recipeCustomizationPicker.scrollTop=0}
  recipeCustomizationBack?.setAttribute('aria-label',dish||recipeCustomizationOpenCategory?'Retour aux catégories':'Retour aux réglages');
  const title=recipeCustomizationDialog.querySelector('h3');
  const label=title?.querySelector('.settings-sheet-title');
  if(label)label.textContent=dish?.name||'Personnalisation des recettes';
}
function loadRecipeCustomizationDish(name,keepCategory){
  const dish=DISHES.find(item=>item.name===name)||null;
  recipeCustomizationDish=dish;
  recipeCustomizationNeeds={};
  setRecipeCustomizationStep(dish,keepCategory);
  if(!dish){
    recipeCustomizationSelection.clear();
    hideRecipeCustomizationIngredientPicker();
    renderRecipeCustomizationIngredients();
    return;
  }
  recipeCustomizationSelection=new Set(selectedDefaultsForDish(dish));
  recipeIngredientsForDish(dish,recipeCustomizationSelection).forEach(ingredient=>{
    const amount=Number(recipeQuantities()?.getRecipeEditNeed?.(dish.name,ingredient));
    if(Number.isFinite(amount)&&amount>0)recipeCustomizationNeeds[ingredient]=amount;
  });
  hideRecipeCustomizationIngredientPicker();
  renderRecipeCustomizationIngredients();
}
function hideRecipeCustomizationSuggestions(){
  if(recipeCustomizationSuggestions)recipeCustomizationSuggestions.hidden=true;
  recipeCustomizationSearch?.setAttribute('aria-expanded','false');
}
function selectRecipeCustomizationDish(name){
  const dish=DISHES.find(item=>item.name===name)||null;
  if(!dish)return;
  recipeCustomizationSearch.value=dish.name;
  loadRecipeCustomizationDish(dish.name);
  hideRecipeCustomizationSuggestions();
}
function renderRecipeCustomizationDishOptions(){
  if(!recipeCustomizationSuggestions)return;
  const needle=normalize(recipeCustomizationSearch?.value||'');
  const matches=DISHES.filter(dish=>!needle||normalize(dish.name).includes(needle));
  recipeCustomizationSuggestions.innerHTML=matches.length
    ?matches.map(dish=>'<button type="button" class="recipe-customization-suggestion" role="option" data-recipe-dish="'+escapeHtml(dish.name)+'"><span>'+escapeHtml(dish.name)+'</span><small>'+dish.ingredients.length+' ingrédient'+(dish.ingredients.length>1?'s':'')+'</small></button>').join('')
    :'<div class="recipe-customization-suggestion-empty">Aucun plat trouvé.</div>';
  recipeCustomizationSuggestions.hidden=false;
  recipeCustomizationSearch?.setAttribute('aria-expanded','true');
}
function hideRecipeCustomizationIngredientPicker(){
  if(!recipeCustomizationIngredientPicker)return;
  recipeCustomizationIngredientPicker.hidden=true;
  if(recipeCustomizationAddButton)recipeCustomizationAddButton.hidden=false;
  if(recipeCustomizationIngredientSearch)recipeCustomizationIngredientSearch.value='';
  if(recipeCustomizationIngredientSuggestions)recipeCustomizationIngredientSuggestions.innerHTML='';
}
function openRecipeCustomizationIngredientPicker(){
  if(!recipeCustomizationDish||!recipeCustomizationIngredientPicker||!recipeCustomizationIngredientSearch)return;
  hideRecipeCustomizationSuggestions();
  recipeCustomizationIngredientPicker.hidden=false;
  recipeCustomizationAddButton.hidden=true;
  renderRecipeCustomizationIngredientOptions();
  recipeCustomizationIngredientSearch.focus({preventScroll:true});
}
function renderRecipeCustomizationIngredientOptions(){
  if(!recipeCustomizationDish||!recipeCustomizationIngredientSuggestions)return;
  const needle=normalize(recipeCustomizationIngredientSearch?.value||'');
  const visible=new Set(recipeIngredientsForDish(recipeCustomizationDish,recipeCustomizationSelection));
  const matches=[...RECIPE_NAMES]
    .filter(name=>!visible.has(name)&&(!needle||normalize(name).includes(needle)))
    .sort((a,b)=>a.localeCompare(b,'fr'))
    .slice(0,50);
  recipeCustomizationIngredientSuggestions.innerHTML=matches.length
    ?matches.map(name=>'<button type="button" class="recipe-customization-suggestion" role="option" data-recipe-ingredient="'+escapeHtml(name)+'"><span>'+escapeHtml(name)+'</span><small>Catalogue</small></button>').join('')
    :'<div class="recipe-customization-suggestion-empty">Aucun ingrédient disponible.</div>';
}
// Quantité de départ d'un ingrédient ajouté sans référence : 1 pièce, sinon 100 g / 100 ml.
function defaultRecipeNeed(name){
  return (recipeQuantities()?.getRecipeUnit?.(name)||'g')==='piece'?1:100;
}
function addRecipeCustomizationIngredient(name){
  const dish=recipeCustomizationDish;
  if(!dish||!RECIPE_NAMES.has(name))return;
  recipeCustomizationSelection.add(name);
  const amount=Number(recipeQuantities()?.getRecipeEditNeed?.(dish.name,name));
  if(Number.isFinite(amount)&&amount>0)recipeCustomizationNeeds[name]=amount;
  else recipeCustomizationNeeds[name]=defaultRecipeNeed(name);
  hideRecipeCustomizationIngredientPicker();
  renderRecipeCustomizationIngredients();
  if(recipeCustomizationList)recipeCustomizationList.scrollTop=recipeCustomizationList.scrollHeight;
}
function resetRecipeCustomizationDraft(){
  const dish=recipeCustomizationDish;
  if(!dish)return;
  delete recipeCustomizations[dish.name];
  persistRecipeCustomizations();
  recipeQuantities()?.resetRecipeNeeds?.(dish.name);
  recipeCustomizationSelection=new Set(dish.ingredients);
  recipeCustomizationNeeds={};
  dish.ingredients.forEach(name=>{
    const amount=Number(recipeQuantities()?.getRecipeEditBaseNeed?.(dish.name,name));
    if(Number.isFinite(amount)&&amount>0)recipeCustomizationNeeds[name]=amount;
  });
  hideRecipeCustomizationIngredientPicker();
  renderRecipeCustomizationIngredients();
  showRecipeCustomizationFeedback('Recette '+dish.name+' réinitialisée');
}
function recipeCustomizationMatchesBase(){
  const dish=recipeCustomizationDish;
  if(!dish||!selectionMatchesBase(dish,recipeCustomizationSelection)||recipeQuantities()?.isLegacyRecipeCustomization?.(dish.name))return false;
  const api=recipeQuantities();
  return dish.ingredients.every(name=>{
    const base=Number(api?.getRecipeEditBaseNeed?.(dish.name,name));
    const current=Number(recipeCustomizationNeeds[name]);
    if(!(Number.isFinite(base)&&base>0))return !(Number.isFinite(current)&&current>0);
    return Number.isFinite(current)&&Math.abs(current-base)<0.001;
  });
}
function syncRecipeCustomizationActions(){
  if(!recipeCustomizationStatus||!recipeCustomizationReset||!recipeCustomizationSave)return;
  const dish=recipeCustomizationDish;
  if(!dish){
    recipeCustomizationStatus.textContent='Aucun plat trouvé.';
    recipeCustomizationReset.disabled=true;
    recipeCustomizationSave.disabled=true;
    if(recipeCustomizationAddButton)recipeCustomizationAddButton.disabled=true;
    return;
  }
  const count=recipeCustomizationSelection.size;
  recipeCustomizationStatus.textContent='Quantités pour '+recipeEditServings(dish)+' personnes'+(recipeQuantities()?.isLegacyRecipeCustomization?.(dish.name)?' (ancienne base)':'');
  recipeCustomizationReset.disabled=recipeCustomizationMatchesBase();
  recipeCustomizationSave.disabled=count===0;
  if(recipeCustomizationAddButton)recipeCustomizationAddButton.disabled=false;
}
function renderRecipeCustomizationIngredients(){
  const dish=recipeCustomizationDish;
  if(!recipeCustomizationList)return;
  if(!dish){
    recipeCustomizationList.innerHTML='<div class="recipe-customization-empty">Aucun plat ne correspond à votre recherche.</div>';
    syncRecipeCustomizationActions();
    return;
  }
  const api=recipeQuantities();
  const ingredients=recipeIngredientsForDish(dish,recipeCustomizationSelection);
  recipeCustomizationList.innerHTML=ingredients.map(name=>{
    const selected=recipeCustomizationSelection.has(name);
    const amount=Number(recipeCustomizationNeeds[name]);
    const unit=api?.getRecipeUnit?.(name)||'g';
    const hasAmount=Number.isFinite(amount)&&amount>0;
    // Chaque ingrédient a sa quantité, y compris un ingrédient ajouté sans quantité de référence.
    const quantity='<label class="recipe-customization-quantity"><input type="number" inputmode="decimal" min="'+(name==='Ail'||REFERENCE_NET_PRODUCTS.has(name)?'0.01':unit==='piece'?'0.25':'1')+'" step="'+(name==='Ail'||REFERENCE_NET_PRODUCTS.has(name)?'0.01':unit==='piece'?'0.25':'1')+'" value="'+(hasAmount?escapeHtml(amount):'')+'" placeholder="—" data-recipe-quantity="'+escapeHtml(name)+'" aria-label="Quantité de '+escapeHtml(name)+' pour '+recipeEditServings(dish)+' personnes" '+(selected?'':'disabled')+'><span>'+escapeHtml(recipeUnitLabel(unit,name))+'</span></label>';
    return '<div class="recipe-customization-item '+(selected?'is-selected':'')+'" data-ingredient="'+escapeHtml(name)+'">'+
      '<button type="button" class="recipe-customization-toggle" aria-pressed="'+(selected?'true':'false')+'"><i aria-hidden="true">✓</i><span class="recipe-customization-name">'+escapeHtml(name)+'</span></button>'+quantity+'</div>';
  }).join('');
  recipeCustomizationList.querySelectorAll('.recipe-customization-toggle').forEach(button=>button.addEventListener('click',()=>{
    const name=button.closest('.recipe-customization-item')?.dataset?.ingredient||'';
    if(recipeCustomizationSelection.has(name))recipeCustomizationSelection.delete(name);else recipeCustomizationSelection.add(name);
    renderRecipeCustomizationIngredients();
  }));
  recipeCustomizationList.querySelectorAll('[data-recipe-quantity]').forEach(input=>input.addEventListener('input',()=>{
    const name=input.dataset.recipeQuantity||'';
    const value=Number(input.value);
    if(Number.isFinite(value)&&value>0)recipeCustomizationNeeds[name]=value;
    syncRecipeCustomizationActions();
  }));
  recipeCustomizationList.querySelectorAll('[data-recipe-quantity]').forEach(input=>input.addEventListener('change',()=>{
    const name=input.dataset.recipeQuantity||'';
    const value=Number(input.value);
    if(Number.isFinite(value)&&value>0){recipeCustomizationNeeds[name]=value;return}
    const fallback=Number(recipeQuantities()?.getRecipeEditBaseNeed?.(dish.name,name));
    if(Number.isFinite(fallback)&&fallback>0){recipeCustomizationNeeds[name]=fallback;input.value=String(fallback)}
    syncRecipeCustomizationActions();
  }));
  syncRecipeCustomizationActions();
}
function openRecipeCustomization(){
  if(!recipeCustomizationDialog)return;
  clearRecipeCustomizationFeedback();
  loadRecipeCustomizationDish('');
  recipeCustomizationSearch.value='';
  if(typeof recipeCustomizationDialog.showModal==='function')recipeCustomizationDialog.showModal();
  else recipeCustomizationDialog.setAttribute('open','');
  recipeCustomizationDialog.focus({preventScroll:true});
  hideRecipeCustomizationSuggestions();
  hideRecipeCustomizationIngredientPicker();
}
function saveRecipeCustomization(){
  const dish=recipeCustomizationDish;
  if(!dish||!recipeCustomizationSelection.size)return;
  const selected=recipeIngredientsForDish(dish,recipeCustomizationSelection).filter(name=>recipeCustomizationSelection.has(name));
  if(selectionMatchesBase(dish,recipeCustomizationSelection))delete recipeCustomizations[dish.name];
  else recipeCustomizations[dish.name]=selected;
  persistRecipeCustomizations();
  recipeQuantities()?.setRecipeNeeds?.(dish.name,recipeCustomizationNeeds);
  hideRecipeCustomizationSuggestions();
  hideRecipeCustomizationIngredientPicker();
  loadRecipeCustomizationDish(dish.name);
  recipeCustomizationSearch.value=dish.name;
  showRecipeCustomizationFeedback('Recette '+dish.name+' personnalisée');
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
function dishCard(dish){
  let card=dishCardCache.get(dish.name);
  if(card){
    syncDishFavorite(card,dish.name);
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
    // Plat déjà ajouté (vert ou partiel) : le ✓ demande l'annulation au lieu d'ouvrir la fiche.
    if(event.target.closest('.dish-add')&&(card.classList.contains('is-added')||card.classList.contains('is-partial'))){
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
    DISHES.forEach(dish=>syncDishFavorite(dishCardCache.get(dish.name),dish.name));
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
function renderDishSheetIngredients(){
  if(!currentDish)return;
  dishSheetList.innerHTML=recipeIngredientsForDish(currentDish).map(name=>{
    const selected=selectedIngredients.has(name);
    return '<button type="button" class="dish-ingredient '+(selected?'is-selected':'')+'" data-ingredient="'+escapeHtml(name)+'" aria-pressed="'+(selected?'true':'false')+'">'+
      '<span class="dish-ingredient-thumb" aria-hidden="true"><img src="'+escapeHtml(ingredientImageSource(name))+'" alt="" loading="eager" fetchpriority="high" decoding="async"></span>'+ 
      '<span class="dish-ingredient-name">'+escapeHtml(name)+'</span>'+ 
      '<span class="dish-ingredient-check" aria-hidden="true">'+(selected?'✓':'')+'</span>'+ 
      '</button>';
  }).join('');
  dishSheetList.querySelectorAll('.dish-ingredient').forEach(row=>row.addEventListener('click',()=>toggleDishIngredient(row)));
  syncDishSheetSummary();
  document.dispatchEvent(new CustomEvent('courses:dish-ingredients-rendered',{detail:{dish:currentDish.name}}));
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
  layer.innerHTML='<span class="dish-confirm-feedback-mark">✓</span><strong>Sélection validée</strong><small hidden></small>';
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
// « Sélection validée ». L'ajout à Ma liste est déjà lancé : la carte attend « Sans jour » ou « Valider ».
async function planningChoice(dish){
  const pickDay=window.COURSES_MEAL_PLANNING?.pickDay;
  if(typeof pickDay!=='function')return null;
  const layer=document.createElement('div');
  layer.className='dish-confirm-feedback-layer dish-plan-layer';
  layer.setAttribute('role','dialog');layer.setAttribute('aria-label','Prévoir ce plat');
  dishDialog.appendChild(layer);
  dishDialog.classList.add('is-plan-choice');
  const choice=await Promise.resolve(pickDay(layer,{dish:dish.name})).catch(()=>null);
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
  const ingredients=selectedDishIngredients();
  window.CoursesHaptics?.vibrate([10,28,10]);
  let operation;
  try{
    operation=Promise.resolve(addSelected()).then(result=>({result}),error=>({error}));
  }catch(error){
    publishDishAddResult(dish.name,ingredients,null);
    showToast('Ajout impossible');
    return;
  }
  busyDish=dish.name;
  document.documentElement.classList.add('is-dish-background-sync');
  const plan=await planningChoice(dish);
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
  showDishes(){if(modeSwitch)setMode('dishes')}
});
function init(){
  buildUi();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
