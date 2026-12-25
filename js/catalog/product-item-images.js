(() => {
'use strict';

const PRODUCT_NAMES=new Set(Object.values(window.COURSES_CATALOG?.groups||{}).flatMap(groups=>
  Object.values(groups||{}).flatMap(names=>Array.isArray(names)?names:[])
));
const PRODUCT_NAMES_DISPLAY_ORDER=[...PRODUCT_NAMES].sort((a,b)=>a.localeCompare(b,'fr',{sensitivity:'base'}));
let products=null;
let listItems=null;
let productRefreshFrame=0;
let listRefreshFrame=0;
let eventsBound=false;
let productIdleFrame=0;
let productImagesIdle=false;
let warmQueue=[];
let warmScheduled=false;
let warmActive=0;
let warmCycleRequested=false;
const warmedSources=new Set();
const visualScaleCache=new Map();
const PRODUCT_WARM_VERSION_KEY='courses-product-images-warm-version-v1';
const VISUAL_SCALE_KEY='courses-product-visual-scale-v1';
// Cadrages mesurés avant cette version : remesurés une fois (derniers visuels remplacés en v785).
const VISUAL_SCALE_MIN_VERSION=785;
// Ces sept WebP possèdent une marge de sécurité : conserver le zoom à 1 et le centrage.
const NO_CROP_SOURCES_V733=new Set([
  'butternut','courge','navets','echalotes','noisettes','ail','oignons-jaunes'
].map(slug=>'./www/Items/'+slug+'.webp'));
// Profils absolus validés : réglage intermédiaire validé après les réductions v788 (v790).
// v792 : restauration ciblée de 17 légumes et herbes validée.
// [Catalogue, Ma liste] : garder les mesures brutes dans le cache pour éviter tout
// cumul du zoom et appliquer immédiatement les profils aux anciens appareils.
const PRODUCT_VISUAL_FACTORS=new Map(Object.entries({
  "citronnade":[0.9558, 1.0],
  "lait-chocolate":[0.8988, 0.9274],
  "compotes-bebe":[0.8561, 0.8846],
  "desserts-lactes-bebe":[0.7, 0.7],
  "lait-infantile":[0.9274, 0.9558],
  "lingettes-bebe":[0.9274, 0.9558],
  "petits-pots":[0.8276, 0.8561],
  "puree-bebe":[0.8561, 0.8846],
  "sacs-a-couches":[0.8988, 0.9274],
  "bagels":[0.8846, 0.9131],
  "biscottes":[0.9558, 1.0],
  "croissants":[0.8846, 0.9131],
  "galettes-de-ble":[0.8846, 0.9131],
  "pain-de-mie":[0.9274, 0.9558],
  "pain-de-mie-complet":[0.9274, 0.9558],
  "pain-naan":[0.9558, 1.0],
  "pain-pita":[0.9558, 1.0],
  "pains-au-chocolat":[0.8846, 0.9131],
  "pains-burger":[0.8846, 0.9131],
  "pains-hot-dog":[0.9558, 1.0],
  "wraps":[0.9558, 1.0],
  "champignons-en-boite":[0.9558, 1.0],
  "concentre-de-tomate":[0.8827, 0.916],
  "coulis-de-tomate":[0.9416, 0.9701],
  "flageolets":[0.9558, 1.0],
  "haricots-blancs":[0.9558, 1.0],
  "haricots-rouges":[0.9558, 1.0],
  "haricots-verts-en-boite":[0.9558, 1.0],
  "lentilles":[0.9558, 1.0],
  "mais-en-boite":[0.9558, 1.0],
  "petits-pois-carottes":[0.9558, 1.0],
  "pois-chiches":[0.9558, 1.0],
  "raviolis-en-boite":[0.9558, 1.0],
  "tomates-pelees":[0.9558, 1.0],
  "bouillon-cubes":[0.8062, 0.8646],
  "chili":[0.8134, 0.8419],
  "couscous":[0.9558, 1.0],
  "creme-de-coco":[0.9558, 1.0],
  "croutons":[0.9558, 1.0],
  "curcuma":[0.8134, 0.8419],
  "curry":[0.8134, 0.8419],
  "guacamole":[0.9558, 1.0],
  "harissa":[0.9558, 1.0],
  "lait-de-coco":[0.9558, 1.0],
  "paprika":[0.8134, 0.8419],
  "poivre":[0.8134, 0.8419],
  "sel":[0.8134, 0.8419],
  "tortillas":[0.9558, 1.0],
  "sucre":[0.9558, 1.0],
  "sucre-glace":[0.9558, 1.0],
  "sucre-roux":[0.9558, 1.0],
  "vanille":[0.8134, 0.8419],
  "bolognaise":[0.9274, 0.9558],
  "cornichon":[0.9416, 0.9701],
  "ketchup":[0.9274, 0.9558],
  "mayonnaise":[0.9274, 0.9558],
  "moutarde":[0.9274, 0.9558],
  "pesto":[0.9274, 0.9558],
  "sauce-aigre-douce":[0.9274, 0.9558],
  "sauce-algerienne":[0.9274, 0.9558],
  "sauce-andalouse":[0.9274, 0.9558],
  "sauce-au-poivre":[0.9274, 0.9558],
  "sauce-au-roquefort":[0.9274, 0.9558],
  "sauce-aux-champignons":[0.9274, 0.9558],
  "sauce-barbecue":[0.9274, 0.9558],
  "sauce-bearnaise":[0.9274, 0.9558],
  "sauce-blanche":[0.9274, 0.9558],
  "sauce-burger":[0.9274, 0.9558],
  "sauce-cesar":[0.9274, 0.9558],
  "sauce-curry":[0.9274, 0.9558],
  "sauce-hollandaise":[0.9274, 0.9558],
  "sauce-miel-moutarde":[0.9274, 0.9558],
  "sauce-napolitaine":[0.9274, 0.9558],
  "sauce-ranch":[0.9274, 0.9558],
  "sauce-samourai":[0.9274, 0.9558],
  "sauce-soja":[0.9274, 0.9558],
  "sauce-tartare":[0.9274, 0.9558],
  "sauce-teriyaki":[0.9274, 0.9558],
  "sauce-tomate":[0.9274, 0.9558],
  "tabasco":[0.9274, 0.9558],
  "confiture-abricot":[0.8988, 0.9274],
  "confiture-cerise":[0.8988, 0.9274],
  "confiture-figue":[0.8988, 0.9274],
  "confiture-fraise":[0.8988, 0.9274],
  "confiture-framboise":[0.8988, 0.9274],
  "confiture-fruits-rouges":[0.8988, 0.9274],
  "confiture-mirabelles":[0.8988, 0.9274],
  "confiture-mure":[0.8988, 0.9274],
  "confiture-myrtille":[0.8988, 0.9274],
  "confiture-orange":[0.8988, 0.9274],
  "confiture-peche":[0.8988, 0.9274],
  "coulis-de-fruit":[0.9274, 0.9558],
  "brie":[0.9131, 0.9416],
  "burrata":[0.9131, 0.9416],
  "camembert":[0.9131, 0.9416],
  "cheddar":[0.9274, 0.9558],
  "chevre":[0.8988, 0.9274],
  "comte":[0.9274, 0.9558],
  "emmental":[0.9274, 0.9558],
  "emmental-rape":[0.9274, 0.9558],
  "feta":[0.9131, 0.9416],
  "fromage-rape":[0.9274, 0.9558],
  "gouda":[0.9274, 0.9558],
  "mozzarella":[0.8703, 0.8988],
  "mozzarella-en-billes":[0.8703, 0.8988],
  "mozzarella-rapee":[0.9274, 0.9558],
  "parmesan":[0.8988, 0.9274],
  "parmesan-rape":[0.9274, 0.9558],
  "raclette":[0.9274, 0.9558],
  "reblochon":[0.9131, 0.9416],
  "ricotta":[0.9493, 0.9796],
  "roquefort":[0.9131, 0.9416],
  "soignon":[0.9131, 0.9416],
  "beurre":[0.8703, 0.8988],
  "creme-epaisse":[0.8419, 0.8703],
  "creme-fraiche":[0.8419, 0.8703],
  "creme-liquide":[0.8988, 0.9274],
  "mascarpone":[0.8988, 0.9274],
  "frites-surgelees":[0.9558, 1.0],
  "glace-chocolat":[0.9274, 0.9558],
  "glace-nuii":[0.9146, 0.9431],
  "glace-vanille":[0.9274, 0.9558],
  "pate-a-pizza":[0.9558, 1.0],
  "pates-fraiches":[0.9558, 1.0],
  "quiche":[0.9558, 1.0],
  "tofu":[0.9558, 1.0],
  "creme-anglaise":[0.8988, 0.9274],
  "creme-dessert-caramel":[0.8276, 0.8561],
  "creme-dessert-chocolat":[0.8276, 0.8561],
  "creme-dessert-vanille":[0.8276, 0.8561],
  "fromage-blanc":[0.9558, 1.0],
  "petits-suisses":[0.8276, 0.8561],
  "riz-au-lait":[0.8419, 0.8703],
  "skyr":[0.9274, 0.9558],
  "yaourt":[0.8276, 0.8561],
  "yaourt-a-boire":[0.8846, 0.9131],
  "yaourts-citron":[0.8276, 0.8561],
  "yaourts-fruits":[0.8276, 0.8561],
  "yaourts-grecs":[0.8846, 0.9131],
  "yaourts-nature":[0.8846, 0.9131],
  "yaourts-noix-de-coco":[0.8276, 0.8561],
  "yaourts-vanille":[0.8276, 0.8561],
  "abricots":[0.9416, 0.9701],
  "bananes":[0.9416, 0.9701],
  "citrons":[0.9416, 0.9701],
  "clementines":[0.9416, 0.9701],
  "kiwis":[0.9416, 0.9701],
  "nectarines":[0.9416, 0.9701],
  "oranges":[0.9416, 0.9701],
  "pamplemousse":[0.9416, 0.9701],
  "peches":[0.9416, 0.9701],
  "poires":[0.9416, 0.9701],
  "pommes":[0.9416, 0.9701],
  "prunes":[0.9416, 0.9701],
  "raisin":[0.9416, 0.9701],
  "ananas":[0.9558, 1.0],
  "avocat":[0.9558, 1.0],
  "cerises":[0.8703, 0.8988],
  "fraises":[0.8703, 0.8988],
  "framboises":[0.8703, 0.8988],
  "fruit-de-la-passion":[0.9416, 0.9701],
  "grenade":[0.9558, 1.0],
  "mangue":[0.9558, 1.0],
  "melon":[0.9558, 1.0],
  "mures":[0.8703, 0.8988],
  "myrtilles":[0.9003, 0.9288],
  "noix-de-coco":[0.9558, 1.0],
  "aubergines":[0.9558, 1.0],
  "brocoli":[0.9558, 1.0],
  "carottes":[1.04, 1.04],
  "concombres":[0.9558, 1.0],
  "courgettes":[1.04, 1.04],
  "epinards":[0.9558, 1.0],
  "haricots-verts":[1.04, 1.04],
  "petits-pois":[0.9416, 0.9701],
  "poireaux":[1.04, 1.04],
  "poivrons":[0.9558, 1.0],
  "tomates":[0.9558, 1.0],
  "artichauts":[0.9558, 1.0],
  "asperges":[1.04, 1.04],
  "betteraves":[0.9558, 1.0],
  "champignons":[0.9558, 1.0],
  "choux-de-bruxelles":[0.9558, 1.0],
  "fenouil":[0.9558, 1.0],
  "mais":[0.9558, 1.0],
  "navets":[0.9631, 1.0],
  "radis":[0.9558, 1.0],
  "endives":[0.8988, 0.9274],
  "mache":[0.8988, 0.9274],
  "roquette":[0.8988, 0.9274],
  "salade-verte":[0.9558, 1.0],
  "citron-vert":[0.8988, 0.9274],
  "noisettes":[0.9052, 0.9342],
  "noix":[0.8988, 0.9274],
  "oignons-jaunes":[0.9197, 0.9486],
  "oignons-rouges":[0.9131, 0.9416],
  "olives-fraiches":[0.9131, 0.9416],
  "piments":[0.8988, 0.9274],
  "apres-shampoing":[0.9558, 1.0],
  "brosses-a-dents":[0.9816, 1.0101],
  "brossettes-interdentaires":[0.9558, 1.0],
  "cotons-tiges":[0.9558, 1.0],
  "dentifrice":[0.9131, 0.9416],
  "deodorant":[0.9131, 0.9416],
  "disques-coton":[0.9558, 1.0],
  "fil-dentaire":[0.7634, 0.8419],
  "gel-douche":[0.9558, 1.0],
  "gel-hydroalcoolique":[0.9558, 1.0],
  "mouchoirs-poche":[0.9558, 1.0],
  "papier-toilette-humide":[0.9558, 1.0],
  "savon-mains":[0.9558, 1.0],
  "shampoing":[0.9558, 1.0],
  "alcool-70":[0.9131, 0.9416],
  "antiseptique":[0.9131, 0.9416],
  "baume-levres":[0.8134, 0.8419],
  "coton":[0.9274, 0.9558],
  "creme-hydratante":[0.8304, 0.8988],
  "creme-mains":[0.8561, 0.8846],
  "demaquillant":[0.9274, 0.9558],
  "eau-micellaire":[0.9274, 0.9558],
  "mousse-a-raser":[0.9274, 0.9558],
  "pansements":[0.8561, 0.8846],
  "protections-hygieniques":[0.9274, 0.9558],
  "rasoirs":[0.9131, 0.9416],
  "thermometre-piles":[0.9416, 0.9701],
  "bicarbonate":[0.8988, 0.9274],
  "eponges-magiques":[0.8846, 0.9131],
  "lingettes-menage":[0.9274, 0.9558],
  "pile-9v":[0.9558, 1.0],
  "pile-aaa":[0.9558, 1.0],
  "piles-aa":[0.9558, 1.0],
  "piles-cr123a":[0.9558, 1.0],
  "piles-cr2025":[0.9558, 1.0],
  "piles-cr2032":[0.9558, 1.0],
  "piles-cr2450":[0.9558, 1.0],
  "piles-lr44":[0.9558, 1.0],
  "amidon":[1.0286, 1.06],
  "lingettes-anti-decoloration":[0.9274, 0.9558],
  "pinces-a-linge":[0.9274, 0.9558],
  "sacs-zip":[0.9274, 0.9558],
  "serviettes-papier":[0.9274, 0.9558],
  "eponges":[0.8846, 0.9131],
  "essuie-verres":[0.9274, 0.9558],
  "gants-menage":[0.9131, 0.9416],
  "grattoirs":[0.8846, 0.9131],
  "liquide-rincage":[0.9558, 1.0],
  "liquide-vaisselle":[0.9558, 1.0],
  "liquide-vaisselle-mains-sensibles":[0.9558, 1.0],
  "nettoyant-lave-vaisselle":[0.9558, 1.0],
  "produit-inox":[0.9558, 1.0],
  "sel-lave-vaisselle":[0.9558, 1.0],
  "tablettes-lave-vaisselle":[0.92, 1.0],
  "torchons":[0.9274, 0.9558],
  "biscuits-aperitifs":[0.9558, 1.0],
  "bretzels":[0.8703, 0.8988],
  "cacahuetes":[0.9558, 1.0],
  "chips":[0.9558, 1.0],
  "crackers":[0.8703, 0.8988],
  "gressins":[0.9558, 1.0],
  "houmous":[0.8988, 0.9274],
  "noix-de-cajou":[0.9558, 1.0],
  "noix-de-pecan":[0.9558, 1.0],
  "noix-du-bresil":[0.9558, 1.0],
  "olives":[0.8988, 0.9274],
  "pistaches":[0.9558, 1.0],
  "pop-corn":[0.9558, 1.0],
  "tapenade":[0.8988, 0.9274],
  "barres-cereales":[0.8861, 0.9146],
  "biscuits-beurre":[0.8703, 0.8988],
  "biscuits-chocolat":[0.8703, 0.8988],
  "bonbons":[0.8134, 0.8419],
  "brownies":[0.8846, 0.9131],
  "chocolat-au-lait":[0.8846, 0.9131],
  "chocolat-blanc":[0.8846, 0.9131],
  "chocolat-noir":[0.8846, 0.9131],
  "compotes-gourdes":[0.8561, 0.8846],
  "cookies":[0.8454, 0.8988],
  "crepes":[0.8846, 0.9131],
  "gaufres":[0.8846, 0.9131],
  "kinder-maxi":[0.8719, 0.9003],
  "madeleines":[0.8846, 0.9131],
  "muffins":[0.8846, 0.9131],
  "speculoos":[0.8846, 0.9131],
  "cafe-en-grains":[0.9416, 0.9701],
  "cafe-moulu":[0.8973, 0.9558],
  "cafe-soluble":[0.9274, 0.9558],
  "capsules-cafe":[0.6884, 0.7919],
  "chicoree":[0.9274, 0.9558],
  "dosettes-cafe":[0.7527, 0.8312],
  "filtres-a-cafe":[0.7819, 0.8503],
  "infusion-camomille":[0.8846, 0.9131],
  "infusion-menthe":[0.8846, 0.9131],
  "infusion-verveine":[0.8846, 0.9131],
  "matcha":[0.8496, 0.9131],
  "the-earl-grey":[0.9353, 0.9546],
  "the-fruits-rouges":[0.9353, 0.9546],
  "the-noir":[0.8531, 0.9216],
  "the-vert":[0.8846, 0.9131],
  "abricots-secs":[0.9558, 1.0],
  "beurre-de-cacahuete":[0.9274, 0.9558],
  "chocolat-en-poudre":[0.9274, 0.9558],
  "creme-de-marrons":[0.9274, 0.9558],
  "dattes":[0.9558, 1.0],
  "figues-seches":[0.9558, 1.0],
  "miel":[0.9274, 0.9558],
  "pancakes":[0.8988, 0.9274],
  "pate-a-tartiner":[0.9274, 0.9558],
  "pruneaux":[0.9558, 1.0],
  "raisins-secs":[0.9558, 1.0],
  "sirop-d-erable":[0.9274, 0.9558],
  "bacon":[0.9416, 0.9701],
  "blanc-de-poulet":[0.9416, 0.9701],
  "chorizo":[0.9416, 0.9701],
  "coppa":[0.9416, 0.9701],
  "jambon-blanc":[0.9416, 0.9701],
  "jambon-cru":[0.9416, 0.9701],
  "lardons":[0.9416, 0.9701],
  "mortadelle":[0.9416, 0.9701],
  "pate":[0.8488, 0.9073],
  "peperroni":[0.9416, 0.9701],
  "rillettes":[0.8688, 0.9274],
  "rosette":[0.9416, 0.9701],
  "saucisson":[1.1722, 1.18],
  "cabillaud":[0.9558, 1.0],
  "crevettes":[0.9558, 1.0],
  "moules":[0.9558, 1.0],
  "poisson-pane":[0.9558, 1.0],
  "saumon":[0.9859, 1.0144],
  "saumon-fume":[0.9558, 1.0],
  "surimi":[0.9558, 1.0],
  "thon-frais":[0.9558, 1.0],
  "truite":[0.9859, 1.0144],
  "maquereaux":[0.9416, 0.9701],
  "sardines":[0.9416, 0.9701],
  "thon-en-boite":[0.9416, 0.9701],
  "agneau":[0.9558, 1.0],
  "boeuf":[0.9558, 1.0],
  "cotes-de-porc":[0.9558, 1.0],
  "dinde":[0.9558, 1.0],
  "escalopes-de-poulet":[0.9558, 1.0],
  "filets-de-poulet":[0.9558, 1.0],
  "merguez":[0.9558, 1.0],
  "porc":[1.0158, 1.0244],
  "saucisses":[0.9558, 1.0],
  "steaks-haches":[0.9558, 1.0],
  "veau":[0.9558, 1.0],
  "viande-hachee":[0.9558, 1.0]
}).map(([slug,factors])=>['./www/Items/'+slug+'.webp',factors]));
function visualScaleForView(source,metrics,compact=false){
  const factors=PRODUCT_VISUAL_FACTORS.get(source);
  if(!factors)return metrics;
  return {...metrics,scale:Math.round(metrics.scale*factors[compact?1:0]*1000)/1000};
}
let visualScaleSaveTimer=0;

const slugify=window.COURSES_TEXT.slug;

function imageSource(name){
  return './www/Items/'+slugify(name)+'.webp';
}
function currentAppVersion(){
  return String(window.COURSES_APP_VERSION||document.querySelector('.page-version')?.textContent||'').trim();
}
function storedWarmVersion(){
  try{return localStorage.getItem(PRODUCT_WARM_VERSION_KEY)||''}catch(_){return ''}
}
function saveWarmVersion(){
  const version=currentAppVersion();
  if(!version)return;
  try{localStorage.setItem(PRODUCT_WARM_VERSION_KEY,version)}catch(_){}
}
function markWarmCycleComplete(){
  if(!warmCycleRequested||warmQueue.length||warmActive)return;
  saveWarmVersion();
}
function scheduleProductWarmup(){
  if(warmScheduled||warmActive>=3||!warmQueue.length)return;
  warmScheduled=true;
  const run=()=>{
    warmScheduled=false;
    warmProductImagesStep();
  };
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:1200});
  else setTimeout(run,0);
}
function warmProductImagesStep(){
  while(warmActive<3&&warmQueue.length){
    const source=warmQueue.shift();
    if(!source||warmedSources.has(source))continue;
    warmActive+=1;
    const image=new Image();
    image.alt='';
    image.decoding='async';
    image.fetchPriority='low';
    const done=()=>{
      warmActive=Math.max(0,warmActive-1);
      warmedSources.add(source);
      scheduleProductWarmup();
      markWarmCycleComplete();
    };
    image.addEventListener('load',()=>measureVisualScale(image,source),{once:true});
    image.addEventListener('load',done,{once:true});
    image.addEventListener('error',done,{once:true});
    image.src=source;
  }
  scheduleProductWarmup();
  markWarmCycleComplete();
}
// Les visuels produits restent dans le cache persistant du service worker : ils sont chargés
// tout de suite et décodés avant affichage, pour qu'une catégorie apparaisse déjà prête.
function imageLoading(){
  return 'eager';
}
function queueProductWarmup(){
  warmCycleRequested=true;
  const queued=new Set(warmQueue);
  for(const name of PRODUCT_NAMES_DISPLAY_ORDER){
    const source=imageSource(name);
    if(warmedSources.has(source)||queued.has(source))continue;
    warmQueue.push(source);
    queued.add(source);
  }
  scheduleProductWarmup();
  markWarmCycleComplete();
}
function warmProductImages(){
  scheduleDecorateProducts();
  scheduleDecorateList();
  if(storedWarmVersion()===currentAppVersion())return true;
  queueProductWarmup();
  return true;
}
function loadVisualScaleCache(){
  try{
    const stored=JSON.parse(localStorage.getItem(VISUAL_SCALE_KEY)||'null');
    if(!stored||!stored.items||typeof stored.items!=='object')return;
    // Les cadrages enregistrés avant la dernière série de visuels remplacés (v722 → v785) sont
    // tous remesurés une fois ; depuis, le cache est conservé tel quel.
    const cacheVersion=Number(String(stored.version||'').replace(/^v/,''));
    if(!Number.isFinite(cacheVersion)||cacheVersion<VISUAL_SCALE_MIN_VERSION)return;
    Object.entries(stored.items).forEach(([source,values])=>{
      if(Array.isArray(values)&&values.length===3&&values.every(Number.isFinite)){
        visualScaleCache.set(source,{scale:values[0],shiftX:values[1],shiftY:values[2]});
      }
    });
  }catch(_){}
}
function saveVisualScaleCacheSoon(){
  if(visualScaleSaveTimer)return;
  visualScaleSaveTimer=setTimeout(()=>{
    visualScaleSaveTimer=0;
    const version=currentAppVersion();
    if(!version)return;
    const items={};
    visualScaleCache.forEach((metrics,source)=>{items[source]=[metrics.scale,metrics.shiftX,metrics.shiftY]});
    try{localStorage.setItem(VISUAL_SCALE_KEY,JSON.stringify({version,items}))}catch(_){}
  },1500);
}
function visualScaleStyle(source,compact=false){
  const cached=visualScaleCache.get(source);
  if(!cached&&!PRODUCT_VISUAL_FACTORS.has(source))return '';
  const metrics=visualScaleForView(source,cached||{scale:1,shiftX:0,shiftY:0},compact);
  return '--single-product-scale:'+metrics.scale+';--single-product-shift-x:'+metrics.shiftX+'%;--single-product-shift-y:'+metrics.shiftY+'%';
}
loadVisualScaleCache();
// Cadrage harmonisé pour une vignette produit hors Catalogue / Ma liste (ex. À prévoir) :
// l'image porte data-single-product-source ; mesure à la fin du chargement si besoin.
function frameProductImage(image){
  const source=image?.dataset?.singleProductSource;
  if(!source)return;
  if(image.complete&&image.naturalWidth>0){applyVisualScale(image,source);return}
  image.addEventListener('load',()=>applyVisualScale(image,source),{once:true});
}
/* Visuel d'un produit pour le Catalogue et Ma liste : photo, et dessin de secours si elle manque. */
const hashName = (value) => {
  let hash = 2166136261;
  for (const char of String(value || '')) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
};
const shortLabel = (value, max = 11) => {
  const words = String(value || '').split(/\s+/).filter(Boolean);
  if (!words.length) return 'PRODUIT';
  if (words.length === 1) return words[0].slice(0, max).toUpperCase();
  const joined = words.slice(0, 2).join(' ');
  return joined.length <= max ? joined.toUpperCase() : `${words[0].slice(0, Math.max(4, max - 3))} ${words[1].slice(0, 2)}`.toUpperCase();
};

function premiumVisualSpec(product) {
    const key = window.COURSES_TEXT.key(product?.name), sub = window.COURSES_TEXT.key(product?.sub), category = product?.category || '';
    const hash = hashName(`${product?.name}|${product?.sub}`);
    const hue = hash % 360, hue2 = (hue + 38 + (hash % 53)) % 360;
    let kind = 'box', base = `hsl(${hue} 68% 52%)`, accent = `hsl(${hue2} 76% 60%)`, detail = '#eef7ff';

    const fruitColors = {
      pommes:'#e83e3e', bananes:'#f4cf2e', poires:'#9bc84a', oranges:'#ef8a20', clementines:'#f28720', citrons:'#e9d62c',
      peches:'#ef765b', nectarines:'#dc5355', abricots:'#f39a42', prunes:'#72458e', raisin:'#6a49a2', kiwis:'#8b6b3f', fraises:'#e63d4d',
      framboises:'#d92e61', myrtilles:'#4059a8', mures:'#38264e', cerises:'#b62036', ananas:'#d8aa2d', mangue:'#f0a735', avocat:'#6da044',
      'noix de coco':'#8f673e', grenade:'#b5263f', 'fruit de la passion':'#8c4b96', melon:'#9bcf62', tomates:'#e64a3c', carottes:'#ef7d22',
      courgettes:'#5b9c4b', aubergines:'#6b3c78', poivrons:'#e44839', concombres:'#4f9c59', brocoli:'#4d8d46', 'chou fleur':'#e5e1c7',
      champignons:'#c39f7a', betteraves:'#9b2848', navets:'#d8c5dc', courge:'#db8a25', potiron:'#d86c1b', butternut:'#d39b58', mais:'#e0bd31',
      radis:'#e44d66', 'salade verte':'#62a94e', mache:'#5c9b48', roquette:'#598d42', endives:'#dde0aa', 'chou rouge':'#78468a',
      'pommes de terre':'#b5915c', 'patates douces':'#c66e3f', 'oignons jaunes':'#d7a946', 'oignons rouges':'#934a79', echalotes:'#a66377', ail:'#e1ddd0',
      gingembre:'#c69254', piments:'#d92d32', 'citron vert':'#85b845', 'olives fraiches':'#69782d', noix:'#9f764c', noisettes:'#9d6b40'
    };
    if (category === 'Fruits & Légumes') {
      kind = /banane/.test(key) ? 'banana' : /carotte|asperge|poireau|ciboulette|romarin|thym/.test(key) ? 'longveg' : /raisin|myrtille|framboise|mure|cerise|olive|noix|noisette/.test(key) ? 'cluster' : 'produce';
      base = fruitColors[key] || base;
      accent = `hsl(${(hue + 85) % 360} 52% 45%)`;
    } else if (/lait/.test(key)) kind = /amande|avoine/.test(key) ? 'carton' : 'bottle';
    else if (/yaourt|skyr|fromage blanc|petits suisses|creme dessert|riz au lait|flan|mascarpone/.test(key)) kind = 'cup';
    else if (/beurre/.test(key)) kind = 'butter';
    else if (/fromage|emmental|comte|camembert|brie|chevre|mozzarella|parmesan|roquefort|raclette|reblochon/.test(key)) kind = 'cheese';
    else if (/baguette/.test(key)) kind = 'baguette';
    else if (/pain|brioche/.test(key)) kind = 'bread';
    else if (/croissant|pains au chocolat/.test(key)) kind = 'pastry';
    else if (/wrap|galette/.test(key)) kind = 'wrap';
    else if (/steak|boeuf|porc|veau|agneau|viande|escalope/.test(key)) kind = 'meat';
    else if (/poulet|dinde/.test(key)) kind = 'poultry';
    else if (/saucisse|merguez|saucisson|chorizo|rosette|coppa|bacon|jambon|lardon|mortadelle/.test(key)) kind = 'slices';
    else if (/saumon|cabillaud|thon frais|truite|poisson/.test(key)) kind = 'fish';
    else if (/crevette/.test(key)) kind = 'shrimp';
    else if (/moule/.test(key)) kind = 'shell';
    else if (/pizza|quiche/.test(key)) kind = 'roundfood';
    else if (/glace|sorbet/.test(key)) kind = 'icecream';
    else if (/eau |^eau|jus|limonade|orangeade|soda|tonic|ginger beer|the glace|sirop|boisson energetique|smoothie|lait chocolate/.test(key)) kind = /jus|lait chocolate|smoothie/.test(key) ? 'carton' : 'drink';
    else if (/biere/.test(key)) kind = 'can';
    else if (/vin|champagne|prosecco|cidre|rhum|whisky|aperitif anise/.test(key)) kind = 'wine';
    else if (/conserve|boite|thon en|sardine|maquereaux|tomates pelees|mais en boite|raviolis/.test(`${sub} ${key}`)) kind = 'can';
    else if (/ketchup|mayonnaise|moutarde|sauce|huile|vinaigre|tabasco|pesto|harissa/.test(key)) kind = 'condiment';
    else if (/cafe|the |infusion|chicoree|matcha|chocolat chaud/.test(key)) kind = /capsule|dosette/.test(key) ? 'pods' : 'coffee';
    else if (/riz|spaghetti|penne|coquillette|tagliatelle|lasagne|semoule|quinoa|boulgour|polenta|nouille|couscous/.test(key)) kind = 'pouch';
    else if (/farine|sucre|maizena|chapelure|flocons|cereales|muesli/.test(key)) kind = 'bag';
    else if (/chips|tortilla|cacahuete|cajou|pistache|cracker|bretzel/.test(key)) kind = 'snack';
    else if (/biscuit|cookie|madeleine|brownie|gaufre|crepe|barres cereal|chocolat/.test(key)) kind = 'treat';
    else if (/papier toilette|essuie tout|mouchoir|serviette papier/.test(key)) kind = 'rolls';
    else if (/sac poubelle|sacs congelation|sacs zip|film alimentaire|papier aluminium|papier cuisson/.test(key)) kind = 'pack';
    else if (/lessive|adoucissant|detergent|liquide vaisselle|nettoyant|javel|desinfectant|vinaigre menager|detartrant|shampoing|gel douche|savon|creme|demaquillant|antiseptique|eau micellaire/.test(key)) kind = /vitres|multi usages|desinfectant/.test(key) ? 'spray' : 'cleaner';
    else if (/dentifrice/.test(key)) kind = 'tube';
    else if (/brosse/.test(key)) kind = 'brush';
    else if (/eponge|grattoir/.test(key)) kind = 'sponge';
    else if (/couche/.test(key)) kind = 'diaper';
    else if (/croquette|patee|litiere|friandise/.test(key)) kind = 'petbag';
    return { kind, base, accent, detail, label:shortLabel(product?.name), hash };
  }

function premiumProductVisual(product, compact = false) {
    const { kind, base, accent, detail, label, hash } = premiumVisualSpec(product);
    const id = `p${hash.toString(36)}`;
    const labelSize = compact ? 0 : (label.length > 9 ? 6.3 : 7.2);
    const defs = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${base}"/><stop offset="1" stop-color="${accent}"/></linearGradient><filter id="${id}s" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#6b4a5a" flood-opacity=".12"/></filter></defs>`;
    const commonLabel = labelSize ? `<rect x="30" y="48" width="60" height="19" rx="5" fill="rgba(255,255,255,.92)"/><text x="60" y="60.5" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Arial" font-size="${labelSize}" font-weight="800" fill="#142232">${window.COURSES_TEXT.escape(label)}</text><path d="M34 73h52" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/>` : '';
    let body = '';
    switch (kind) {
      case 'bottle': body = `<g filter="url(#${id}s)"><path d="M48 12h24v13l8 9v54c0 10-8 18-20 18s-20-8-20-18V34l8-9z" fill="url(#${id}g)"/><rect x="48" y="8" width="24" height="9" rx="3" fill="#d8e7f2"/><rect x="43" y="39" width="34" height="40" rx="9" fill="rgba(255,255,255,.88)"/>${commonLabel}<path d="M48 30c8 4 16 4 24 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/></g>`; break;
      case 'carton': body = `<g filter="url(#${id}s)"><path d="M38 20h43l8 13v69H34V30z" fill="url(#${id}g)"/><path d="M38 20l12-10h30l1 10z" fill="#eef4f7"/><path d="M81 20l8 13H49l-11-13z" fill="rgba(255,255,255,.42)"/>${commonLabel}</g>`; break;
      case 'cup': body = `<g filter="url(#${id}s)"><ellipse cx="60" cy="30" rx="34" ry="10" fill="#eff5f8"/><path d="M28 31h64l-7 62c-1 9-10 14-25 14s-24-5-25-14z" fill="url(#${id}g)"/><ellipse cx="60" cy="31" rx="31" ry="7" fill="#fff" fill-opacity=".8"/>${commonLabel}</g>`; break;
      case 'butter': body = `<g filter="url(#${id}s)" transform="rotate(-6 60 60)"><rect x="24" y="34" width="72" height="50" rx="9" fill="url(#${id}g)"/><path d="M24 42h72M30 34l10 50M90 34L78 84" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>${commonLabel}</g>`; break;
      case 'cheese': body = `<g filter="url(#${id}s)"><path d="M24 81L70 25l27 21-12 53H35z" fill="url(#${id}g)"/><circle cx="69" cy="52" r="5" fill="#f7cf55" fill-opacity=".85"/><circle cx="54" cy="72" r="4" fill="#f7cf55" fill-opacity=".85"/><circle cx="78" cy="79" r="6" fill="#f7cf55" fill-opacity=".85"/>${commonLabel}</g>`; break;
      case 'baguette': body = `<g filter="url(#${id}s)" transform="rotate(-14 60 60)"><rect x="13" y="47" width="94" height="30" rx="15" fill="#ca7a31"/><path d="M29 50l8 24M48 48l8 27M68 48l8 27M87 50l7 21" stroke="#f1c17a" stroke-width="4" stroke-linecap="round"/></g>`; break;
      case 'bread': body = `<g filter="url(#${id}s)"><path d="M23 43c0-14 12-24 29-24h17c17 0 28 10 28 24v49H23z" fill="#b66e35"/><path d="M29 44c0-10 9-18 24-18h15c13 0 22 7 22 18v39H29z" fill="#e2a968"/>${commonLabel}</g>`; break;
      case 'pastry': body = `<g filter="url(#${id}s)"><path d="M19 73c8-35 28-47 42-24 13-23 36-12 40 24-18-12-31-8-40 9-11-17-25-22-42-9z" fill="#d48a38"/><path d="M30 67c10-17 19-18 29 1M64 68c11-20 21-18 28-1" stroke="#f4c47b" stroke-width="6" fill="none" stroke-linecap="round"/></g>`; break;
      case 'wrap': body = `<g filter="url(#${id}s)"><circle cx="60" cy="61" r="41" fill="#e2c891"/><circle cx="60" cy="61" r="34" fill="#f1e0b5"/><path d="M39 43l43 37M35 67l36-36" stroke="${base}" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'meat': body = `<g filter="url(#${id}s)"><path d="M24 61c3-27 27-42 52-30 23 11 28 39 7 55-19 15-55 6-59-25z" fill="#b94752"/><path d="M37 58c7-15 24-22 39-14" stroke="#f2a5a7" stroke-width="7" stroke-linecap="round"/><circle cx="71" cy="68" r="9" fill="#f4d2bb"/></g>`; break;
      case 'poultry': body = `<g filter="url(#${id}s)"><ellipse cx="58" cy="64" rx="34" ry="25" fill="#d5a16d"/><path d="M82 57c10-2 19 2 21 10 2 7-4 13-14 13" stroke="#c38a52" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="31" cy="60" r="9" fill="#e8bf91"/></g>`; break;
      case 'slices': body = `<g filter="url(#${id}s)"><ellipse cx="50" cy="64" rx="29" ry="18" fill="#c84f59" transform="rotate(-16 50 64)"/><ellipse cx="70" cy="61" rx="29" ry="18" fill="#d76363" transform="rotate(12 70 61)"/><path d="M48 53l8 21M65 48l12 24" stroke="#f0a7a2" stroke-width="3"/></g>`; break;
      case 'fish': body = `<g filter="url(#${id}s)"><path d="M22 62c22-30 57-31 76-4-19 29-54 30-76 4z" fill="url(#${id}g)"/><path d="M97 58l16-14v30z" fill="${accent}"/><circle cx="42" cy="55" r="3" fill="#111d2b"/><path d="M54 53c11 6 20 7 30 3" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/></g>`; break;
      case 'shrimp': body = `<g filter="url(#${id}s)"><path d="M87 36c-32-13-58 7-57 33 1 23 23 34 44 23 14-7 19-24 8-35-9-9-26-7-32 3" fill="none" stroke="#ee7c62" stroke-width="14" stroke-linecap="round"/><path d="M87 36l16-9-4 17z" fill="#e95f50"/></g>`; break;
      case 'shell': body = `<g filter="url(#${id}s)"><path d="M28 79c0-28 13-48 32-48s32 20 32 48c-17 17-47 17-64 0z" fill="#393747"/><path d="M60 35v53M43 40l9 49M77 40l-9 49" stroke="#706b7e" stroke-width="4"/></g>`; break;
      case 'roundfood': body = `<g filter="url(#${id}s)"><circle cx="60" cy="61" r="42" fill="#d5a35e"/><circle cx="60" cy="61" r="35" fill="${base}"/><circle cx="45" cy="49" r="6" fill="${accent}"/><circle cx="72" cy="43" r="5" fill="#f4e09b"/><circle cx="70" cy="72" r="7" fill="#d84c43"/><path d="M60 27v68M27 61h66" stroke="#f6d59b" stroke-opacity=".45" stroke-width="3"/></g>`; break;
      case 'icecream': body = `<g filter="url(#${id}s)"><path d="M45 59h30L62 105z" fill="#d6a25e"/><circle cx="53" cy="51" r="18" fill="${base}"/><circle cx="70" cy="51" r="18" fill="${accent}"/><circle cx="61" cy="38" r="18" fill="#f2e3c5"/></g>`; break;
      case 'drink': body = `<g filter="url(#${id}s)"><path d="M47 13h26v15l7 10v53c0 9-7 15-20 15s-20-6-20-15V38l7-10z" fill="url(#${id}g)"/><rect x="47" y="8" width="26" height="9" rx="3" fill="#dae5ef"/>${commonLabel}</g>`; break;
      case 'wine': body = `<g filter="url(#${id}s)"><path d="M51 10h18v26l7 13v45c0 8-6 12-16 12s-16-4-16-12V49l7-13z" fill="url(#${id}g)"/><rect x="48" y="9" width="24" height="8" rx="2" fill="#c5b079"/>${commonLabel}</g>`; break;
      case 'can': body = `<g filter="url(#${id}s)"><ellipse cx="60" cy="24" rx="27" ry="8" fill="#dbe4e9"/><rect x="33" y="24" width="54" height="74" fill="url(#${id}g)"/><ellipse cx="60" cy="98" rx="27" ry="8" fill="#bac7ce"/>${commonLabel}</g>`; break;
      case 'condiment': body = `<g filter="url(#${id}s)"><path d="M48 20h24l5 18 4 7v50c0 8-8 12-21 12s-21-4-21-12V45l4-7z" fill="url(#${id}g)"/><rect x="46" y="14" width="28" height="10" rx="4" fill="#e6e9ec"/>${commonLabel}</g>`; break;
      case 'coffee': body = `<g filter="url(#${id}s)"><path d="M31 25h58l7 75H24z" fill="url(#${id}g)"/><path d="M34 25h52" stroke="#f0d9b5" stroke-width="6"/><circle cx="60" cy="59" r="14" fill="#5b3928"/><path d="M55 48c8 7 8 16 0 23" stroke="#c89d76" stroke-width="3" fill="none"/>${commonLabel}</g>`; break;
      case 'pods': body = `<g filter="url(#${id}s)"><ellipse cx="43" cy="58" rx="21" ry="15" fill="url(#${id}g)"/><ellipse cx="76" cy="61" rx="21" ry="15" fill="${accent}"/><ellipse cx="60" cy="43" rx="21" ry="15" fill="#d7b374"/><path d="M28 58h30M61 61h30M45 43h30" stroke="#fff" stroke-opacity=".4" stroke-width="3"/></g>`; break;
      case 'pouch': body = `<g filter="url(#${id}s)"><path d="M28 18h64l-5 88H33z" fill="url(#${id}g)"/><path d="M31 25h58" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><rect x="37" y="43" width="46" height="39" rx="7" fill="rgba(255,255,255,.88)"/>${commonLabel}</g>`; break;
      case 'bag': body = `<g filter="url(#${id}s)"><path d="M32 23h56l8 81H24z" fill="url(#${id}g)"/><path d="M35 23h50" stroke="#f1e4c9" stroke-width="6"/>${commonLabel}</g>`; break;
      case 'snack': body = `<g filter="url(#${id}s)"><path d="M28 16h64l-6 90H34z" fill="url(#${id}g)"/><path d="M31 23h58M34 96h52" stroke="#fff" stroke-opacity=".42" stroke-width="4"/><circle cx="60" cy="57" r="18" fill="#f1c86a"/>${commonLabel}</g>`; break;
      case 'treat': body = `<g filter="url(#${id}s)"><rect x="24" y="25" width="72" height="72" rx="12" fill="url(#${id}g)"/><circle cx="60" cy="58" r="18" fill="#9a5f37"/><circle cx="53" cy="52" r="3" fill="#5e3623"/><circle cx="68" cy="63" r="3" fill="#5e3623"/>${commonLabel}</g>`; break;
      case 'rolls': body = `<g filter="url(#${id}s)"><ellipse cx="40" cy="65" rx="22" ry="31" fill="#f8f9fa"/><ellipse cx="76" cy="65" rx="22" ry="31" fill="#eef1f4"/><circle cx="40" cy="65" r="8" fill="#c9d0d6"/><circle cx="76" cy="65" r="8" fill="#c9d0d6"/><path d="M28 46h24M64 46h24" stroke="#d8dee4" stroke-width="2"/></g>`; break;
      case 'pack': body = `<g filter="url(#${id}s)"><rect x="26" y="24" width="68" height="72" rx="12" fill="url(#${id}g)"/><rect x="34" y="34" width="52" height="48" rx="9" fill="rgba(255,255,255,.12)"/>${commonLabel}</g>`; break;
      case 'spray': body = `<g filter="url(#${id}s)"><path d="M46 39h32l5 12v44c0 8-8 12-21 12S41 103 41 95V51z" fill="url(#${id}g)"/><path d="M52 39V25h31l10 7-8 10H69" fill="#cbd7df"/><path d="M85 31h17" stroke="#e9eff3" stroke-width="6" stroke-linecap="round"/>${commonLabel}</g>`; break;
      case 'cleaner': body = `<g filter="url(#${id}s)"><path d="M46 14h28v17l8 12v51c0 9-8 13-22 13s-22-4-22-13V43l8-12z" fill="url(#${id}g)"/><rect x="47" y="10" width="26" height="9" rx="3" fill="#dae4e8"/>${commonLabel}</g>`; break;
      case 'tube': body = `<g filter="url(#${id}s)" transform="rotate(-9 60 60)"><path d="M35 23h50l-8 74H43z" fill="url(#${id}g)"/><rect x="42" y="94" width="36" height="10" rx="3" fill="#dce5eb"/>${commonLabel}</g>`; break;
      case 'brush': body = `<g filter="url(#${id}s)" transform="rotate(-18 60 60)"><rect x="53" y="28" width="14" height="76" rx="7" fill="url(#${id}g)"/><rect x="42" y="20" width="36" height="18" rx="7" fill="${accent}"/><path d="M46 18v-9M53 18v-9M60 18v-9M67 18v-9M74 18v-9" stroke="#e9f4f8" stroke-width="3"/></g>`; break;
      case 'sponge': body = `<g filter="url(#${id}s)"><rect x="24" y="39" width="72" height="43" rx="13" fill="url(#${id}g)"/><circle cx="39" cy="53" r="3" fill="#fff" fill-opacity=".42"/><circle cx="56" cy="66" r="4" fill="#fff" fill-opacity=".34"/><circle cx="78" cy="51" r="3" fill="#fff" fill-opacity=".38"/></g>`; break;
      case 'diaper': body = `<g filter="url(#${id}s)"><path d="M28 31h64l-7 67H35z" fill="#f5f7f9"/><path d="M28 31l18 20h28l18-20M35 98l16-22h18l16 22" fill="${base}" fill-opacity=".65"/>${commonLabel}</g>`; break;
      case 'petbag': body = `<g filter="url(#${id}s)"><path d="M29 19h62l5 87H24z" fill="url(#${id}g)"/><circle cx="60" cy="57" r="20" fill="rgba(255,255,255,.9)"/><circle cx="50" cy="51" r="6" fill="#26384a"/><circle cx="70" cy="51" r="6" fill="#26384a"/><path d="M51 69c6 5 12 5 18 0" stroke="#26384a" stroke-width="3" fill="none" stroke-linecap="round"/>${commonLabel}</g>`; break;
      case 'banana': body = `<g filter="url(#${id}s)"><path d="M24 45c8 33 37 48 69 29 10-6 17-14 20-24-23 23-51 29-71 10-8-8-11-14-18-15z" fill="${base}"/><path d="M28 45l-5-8M111 49l5-8" stroke="#7b6b27" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'longveg': body = `<g filter="url(#${id}s)" transform="rotate(-13 60 60)"><path d="M53 19h14l9 76c1 9-5 13-16 13s-17-4-16-13z" fill="${base}"/><path d="M54 20l-12-13M60 20V4M66 20L79 7" stroke="${accent}" stroke-width="5" stroke-linecap="round"/></g>`; break;
      case 'cluster': body = `<g filter="url(#${id}s)"><path d="M61 19c-5 9-8 17-8 25" stroke="#5d7f39" stroke-width="5" fill="none"/><circle cx="50" cy="52" r="13" fill="${base}"/><circle cx="70" cy="52" r="13" fill="${base}"/><circle cx="41" cy="69" r="12" fill="${base}"/><circle cx="60" cy="69" r="13" fill="${base}"/><circle cx="79" cy="69" r="12" fill="${base}"/><circle cx="52" cy="85" r="11" fill="${base}"/><circle cx="69" cy="85" r="11" fill="${base}"/></g>`; break;
      case 'produce': body = `<g filter="url(#${id}s)"><path d="M60 24c-7-8-7-15-2-20" stroke="#5e7a34" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 18c10-7 19-6 26 1-10 4-18 5-26-1z" fill="#63a64b"/><path d="M27 61c0-25 14-39 33-39s33 14 33 39c0 27-16 43-33 43S27 88 27 61z" fill="${base}"/><ellipse cx="49" cy="43" rx="8" ry="12" fill="#fff" fill-opacity=".18"/></g>`; break;
      default: body = `<g filter="url(#${id}s)"><rect x="26" y="20" width="68" height="84" rx="12" fill="url(#${id}g)"/><path d="M34 30h52" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>${commonLabel}</g>`;
    }
    return `<svg class="product-svg ${compact ? 'is-compact' : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
  }

function sprite(product,compact=false){
  const fallback=premiumProductVisual(product,compact);
  const source=imageSource(product?.name);
  const scaleStyle=visualScaleStyle(source,compact)||'';
  return '<span class="sprite premium-sprite is-single-product-image '+(compact?'is-compact':'')+'" aria-hidden="true">'+
    '<img '+(scaleStyle?'style="'+scaleStyle+'" ':'')+'src="'+source+'" alt="" loading="eager" fetchpriority="'+(compact?'high':'auto')+'" decoding="sync" draggable="false" data-single-product-source="'+source+'">'+
    '<span class="sprite-fallback">'+fallback+'</span>'+
  '</span>';
}
function bindProductImageFallbacks(root){
  root?.querySelectorAll?.('.premium-sprite.is-single-product-image>img').forEach(image=>{
    if(image.dataset.productFallbackBound==='1')return;
    image.dataset.productFallbackBound='1';
    const fallback=()=>{
      image.hidden=true;
      image.parentElement?.classList.add('is-fallback');
    };
    image.addEventListener('error',fallback,{once:true});
    if(image.complete&&image.naturalWidth===0)fallback();
  });
}
window.COURSES_PRODUCT_IMAGES=Object.freeze({sprite,bindFallbacks:bindProductImageFallbacks,warm:warmProductImages,visualScaleStyle,frame:frameProductImage});
function productCardVisible(card){
  if(!card||card.hidden||products?.classList.contains('is-catalog-mode-hidden'))return false;
  const rect=card.getBoundingClientRect?.();
  if(!rect)return false;
  const viewport=window.innerHeight||document.documentElement.clientHeight||0;
  return rect.bottom>=0&&rect.top<=viewport;
}
function publishProductImagesIdle(){
  if(!document.getElementById('catalogView')?.classList.contains('is-active'))return;
  const cards=[...(products?.querySelectorAll('.product[data-name]')||[])].filter(productCardVisible);
  const pending=cards.some(card=>{
    const image=card.querySelector('.premium-sprite>img');
    if(image&&!image.complete)return true;
    return Boolean(card.querySelector('.product-svg[data-single-product-pending]'));
  });
  if(pending){productImagesIdle=false;return}
  if(productImagesIdle)return;
  productImagesIdle=true;
  document.dispatchEvent(new CustomEvent('courses:product-images-idle',{detail:{visible:cards.length}}));
}
function scheduleProductImagesIdleCheck(){
  if(productIdleFrame)return;
  productIdleFrame=requestAnimationFrame(()=>{
    productIdleFrame=0;
    publishProductImagesIdle();
  });
}
function bindProductImageSettle(image){
  if(!image||image.dataset.productImageSettleBound==='1')return;
  image.dataset.productImageSettleBound='1';
  image.addEventListener('load',scheduleProductImagesIdleCheck);
  image.addEventListener('error',scheduleProductImagesIdleCheck);
}
function measureVisualScale(image,source){
  try{
    const size=96,canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=size;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    if(!context)return null;
    context.clearRect(0,0,size,size);
    context.drawImage(image,0,0,size,size);
    const pixels=context.getImageData(0,0,size,size).data;
    let minX=size,minY=size,maxX=-1,maxY=-1;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      if(pixels[(y*size+x)*4+3]<24)continue;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
    if(maxX<minX||maxY<minY)return null;
    const occupancy=Math.max((maxX-minX+1)/size,(maxY-minY+1)/size);
    const cropSafe=NO_CROP_SOURCES_V733.has(source);
    const scale=cropSafe?1:Math.max(.94,Math.min(1.45,.90/Math.max(.01,occupancy)));
    const centerX=(minX+maxX+1)/(2*size);
    const centerY=(minY+maxY+1)/(2*size);
    const shiftX=cropSafe?0:Math.max(-18,Math.min(18,(.5-centerX)*100*scale));
    const shiftY=cropSafe?0:Math.max(-18,Math.min(18,(.5-centerY)*100*scale));
    const metrics={
      scale:Math.round(scale*1000)/1000,
      shiftX:Math.round(shiftX*10)/10,
      shiftY:Math.round(shiftY*10)/10,
    };
    visualScaleCache.set(source,metrics);
    saveVisualScaleCacheSoon();
    return metrics;
  }catch(_){return null}
}
function setVisualScale(image,metrics){
  const compact=image.dataset.singleProductCompact==='1'||Boolean(image.closest('.premium-sprite.is-compact'));
  const adjusted=visualScaleForView(image.dataset.singleProductSource,metrics,compact);
  image.style.setProperty('--single-product-scale',String(adjusted.scale));
  image.style.setProperty('--single-product-shift-x',metrics.shiftX+'%');
  image.style.setProperty('--single-product-shift-y',metrics.shiftY+'%');
}
// Cadrages déjà connus : appliqués sans attendre l'arrivée de la pastille ni l'ouverture du
// Catalogue, pour que les images ne changent pas de taille après la première image affichée.
function applyCachedVisualScales(){
  products?.querySelectorAll('.premium-sprite.is-single-product-image>img[data-single-product-source]').forEach(image=>{
    if(image.style.getPropertyValue('--single-product-scale'))return;
    const cached=visualScaleCache.get(image.dataset.singleProductSource);
    if(cached)setVisualScale(image,cached);
  });
}
// Mesurer un cadrage décode l'image : seules les cartes visibles sont mesurées tout de suite,
// les autres le sont par petits lots quand le navigateur est libre (aucun effet visible).
const pendingVisualMeasures=new Map();
let visualMeasureScheduled=false;
function measurePendingVisualScales(deadline){
  visualMeasureScheduled=false;
  let first=true;
  for(const [image,source] of pendingVisualMeasures){
    // Une image par passage au minimum, puis seulement tant qu'il reste du temps libre.
    if(!first&&!(deadline?.timeRemaining?.()>12))break;
    first=false;
    pendingVisualMeasures.delete(image);
    if(!image.isConnected||!image.complete||!image.naturalWidth)continue;
    const metrics=visualScaleCache.get(source)||measureVisualScale(image,source);
    if(metrics)setVisualScale(image,metrics);
  }
  scheduleVisualMeasures();
}
function scheduleVisualMeasures(){
  if(visualMeasureScheduled||!pendingVisualMeasures.size)return;
  visualMeasureScheduled=true;
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(measurePendingVisualScales,{timeout:1500});
  else setTimeout(measurePendingVisualScales,50);
}
function applyVisualScale(image,source){
  if(!image||!source)return;
  const cached=visualScaleCache.get(source);
  if(cached){setVisualScale(image,cached);return}
  const card=image.closest('#products .product');
  if(card&&!productCardVisible(card)){
    pendingVisualMeasures.set(image,source);
    scheduleVisualMeasures();
    return;
  }
  const metrics=measureVisualScale(image,source);
  if(metrics)setVisualScale(image,metrics);
}
function onSingleProductImageLoaded(image,source){
  image.closest('.premium-sprite')?.classList.remove('is-fallback');
  applyVisualScale(image,source);
}
function decorateFallback(card,name,source,eager=false){
  const fallback=card.querySelector('.product-svg');
  if(!fallback||fallback.dataset.singleProductPending===source)return;
  fallback.dataset.singleProductPending=source;
  const compact=fallback.classList.contains('is-compact');
  const image=new Image();
  image.dataset.singleProductCompact=compact?'1':'0';
  image.alt='';
  image.loading=imageLoading(source,eager);
  image.decoding='sync';
  image.dataset.singleProductSource=source;
  bindProductImageSettle(image);
  image.addEventListener('load',()=>{
    if(!fallback.isConnected)return;
    applyVisualScale(image,source);
    const sprite=document.createElement('span');
    sprite.className='premium-sprite is-single-product-image'+(compact?' is-compact':'');
    sprite.appendChild(image);
    fallback.replaceWith(sprite);
    card.classList.add('has-single-product-image');
    onSingleProductImageLoaded(image,source);
  },{once:true});
  image.addEventListener('error',()=>{
    delete fallback.dataset.singleProductPending;
  },{once:true});
  image.src=source;
}
function decorateCard(card,eager=false){
  const name=String(card?.dataset?.name||'');
  if(!PRODUCT_NAMES.has(name))return;
  const source=imageSource(name);
  const sprite=card.querySelector('.premium-sprite');
  const image=sprite?.querySelector(':scope > img');
  bindProductImageSettle(image);
  if(!sprite||!image){decorateFallback(card,name,source,eager);return;}
  card.classList.add('has-single-product-image');
  sprite.classList.add('is-single-product-image');
  image.loading=imageLoading(source,eager);
  if(image.decoding!=='sync')image.decoding='sync';
  const loaded=()=>onSingleProductImageLoaded(image,source);
  if(image.dataset.singleProductSource!==source){image.dataset.singleProductSource=source;image.src=source;}
  if(image.complete&&image.naturalWidth>0)loaded();
  else image.addEventListener('load',loaded,{once:true});
}
function decorateProducts(){
  if(!document.getElementById('catalogView')?.classList.contains('is-active'))return;
  productImagesIdle=false;
  if(!products?.classList.contains('is-catalog-mode-hidden')){
    products?.querySelectorAll('.product[data-name]:not([hidden])').forEach(card=>decorateCard(card,false));
  }
  scheduleProductImagesIdleCheck();
}
function decorateList(){
  listItems?.querySelectorAll('.list-row[data-name]').forEach(card=>decorateCard(card,true));
}
function scheduleDecorateProducts(){
  if(productRefreshFrame)return;
  productRefreshFrame=requestAnimationFrame(()=>{
    productRefreshFrame=0;
    applyCachedVisualScales();
    decorateProducts();
  });
}
function scheduleDecorateList(){
  if(listRefreshFrame)return;
  listRefreshFrame=requestAnimationFrame(()=>{
    listRefreshFrame=0;
    decorateList();
  });
}
function bindEvents(){
  if(eventsBound)return;
  eventsBound=true;
  document.addEventListener('courses:products-updated',scheduleDecorateProducts);
  document.addEventListener('courses:list-rendered',scheduleDecorateList);
  document.addEventListener('courses:view-changed',event=>{
    if(event.detail?.view!=='catalog')return;
    applyCachedVisualScales();
    // Laisser la pastille de navigation finir sa course avant de parcourir la grille.
    const nav=window.COURSES_BOTTOM_NAV;
    if(typeof nav?.afterSettle==='function')nav.afterSettle(scheduleDecorateProducts);
    else scheduleDecorateProducts();
  });
  document.addEventListener('courses:catalog-products-ready',warmProductImages);
}
function bind(){
  products=document.getElementById('products');
  listItems=document.getElementById('listItems');
  if(!products||!listItems)return false;
  bindEvents();
  applyCachedVisualScales();
  decorateList();
  if(window.COURSES_CATALOG_PRODUCTS_READY)warmProductImages();
  return true;
}
function init(){
  bind();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();