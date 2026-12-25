(() => {
'use strict';
/* Grille Produits du Catalogue (propriétaire de l'affichage) : catégories, cartes, recherche sans résultat,
   ouverture par petits lots. js/core/app.js garde les quantités et l'état, et les fournit à create(). */
const esc=window.COURSES_TEXT.escape;
const {sprite,bindFallbacks:bindProductImageFallbacks}=window.COURSES_PRODUCT_IMAGES;
function create({view,categories,defaultCategory,categoryLabel,norm,displayName,searchInput,allProducts,visibleProducts,isDue,
  listQuantities,displayQuantity,measured:measuredState,formatMeasured,manualUnitConfig,manualOpensOnTap,bindProductQuantityBadge,
  changeQuantity,syncFavoritesBadge}){
// Repère « À racheter » sur les cartes de Favoris (hors recherche). Le texte de la ligne sous le nom
// (« À racheter » ou la sous-catégorie) est écrit par js/catalog/catalog-quantities.js, propriétaire de cette ligne.
function syncDueMarks(){
  const active=view.category==='Favoris'&&!String(view.query||'').trim();
  productCardCache.forEach((card,key)=>card.classList.toggle('is-due',active&&isDue(key)));
}
function syncCategorySelection(){
  const el=document.getElementById('categories');
  if(!el)return;
  // Une recherche couvre tout le catalogue : aucune catégorie n'apparaît sélectionnée pendant la recherche.
  const searching=!!String(view.query||'').trim();
  el.querySelectorAll('.cat').forEach(button=>{
    button.classList.toggle('is-active',!searching&&(button.dataset.category||defaultCategory)===view.category);
  });
}
function selectCategory(category){
  const next=category||defaultCategory;
  if(view.category===next&&!view.query)return;
  view.category=next;
  view.query='';
  searchInput.value='';
  syncCategorySelection();
  renderProducts();
}
function renderCategories(){
  const el=document.getElementById('categories');
  if(!el||!document.getElementById('catalogView')?.classList.contains('is-active'))return;
  if(el.childElementCount!==categories.length){
    el.innerHTML=categories.map(category=>'<button type="button" class="cat" data-category="'+esc(category)+'"><span class="cat-label">'+esc(categoryLabel(category))+'</span></button>').join('');
    el.querySelectorAll('.cat').forEach(button=>button.onclick=()=>selectCategory(button.dataset.category||defaultCategory));
  }
  syncCategorySelection();
  syncFavoritesBadge();
}
const productCardCache=new Map();
let productGridReady=false;
let productEmptyState=null;
function updateProductCardQuantity(card,name,quantity){
  const value=Math.max(0,Number(quantity)||0),active=value>0;
  // Poids saisi au sélecteur : le badge affiche ce poids quand il est la seule quantité du produit.
  const measured=active?measuredState(name):{grams:0,items:0};
  const weighed=measured.grams>0&&measured.items===value;
  card.dataset.quantity=String(value);
  card.classList.toggle('is-selected',active);
  const badge=card.querySelector('.badge');
  if(badge){
    if(weighed){
      // Badge rond sur deux lignes : la valeur puis l'unité (« 1,25 » / « kg », « 350 » / « g »).
      const [amount,unit]=formatMeasured(name,measured.grams).split(' ');
      // Mot long (« tranches », « galettes ») : resserré pour tenir dans le rond de 36 px.
      badge.innerHTML='<span class="badge-amount">'+esc(amount)+'</span><span class="badge-unit'+((unit||'').length>6?' is-long':'')+'">'+esc(unit||'g')+'</span>';
    }else badge.textContent=active?String(value):'+';
    badge.classList.toggle('is-measured',weighed);
    const noun=manualUnitConfig(name)?.noun;
    badge.setAttribute('aria-label',weighed?'Modifier '+noun+' de '+name+'. '+formatMeasured(name,measured.grams):
      manualOpensOnTap(name)?'Choisir le nombre de '+name+'. Quantité '+value:
      'Ajouter une unité de '+name+'. Quantité '+value+(noun?'. Appui long pour choisir '+noun:''));
  }
  const media=card.querySelector('.media');
  if(media){
    media.disabled=!active;
    media.setAttribute('aria-label',active?'Retirer une unité de '+name+'. Quantité '+value:'Aucune unité de '+name+' à retirer');
  }
}
function productCard(product){
  const key=norm(product.name);
  let card=productCardCache.get(key);
  if(card)return card;
  card=document.createElement('div');
  card.className='product';
  card.dataset.name=product.name;
  card.innerHTML=
    '<button type="button" class="badge"></button>'+
    '<button type="button" class="media">'+sprite(product)+'</button>'+
    '<span class="product-copy"><span class="pname">'+esc(displayName(product.name))+'</span><small class="pcat">'+esc(product.sub||product.category)+'</small></span>';
  bindProductImageFallbacks(card);
  const add=card.querySelector('.badge');if(add)bindProductQuantityBadge(card,add,product.name);
  const remove=card.querySelector('.media');if(remove)remove.onclick=()=>changeQuantity(product.name,-1);
  productCardCache.set(key,card);
  return card;
}
function notifyProductsUpdated(){
  document.dispatchEvent(new CustomEvent('courses:products-updated'));
}
function ensureProductGrid(el,quantities){
  if(productGridReady)return;
  const fragment=document.createDocumentFragment();
  allProducts().forEach(product=>{
    const card=productCard(product);
    updateProductCardQuantity(card,product.name,displayQuantity(product.name,quantities.get(norm(product.name))||0));
    fragment.appendChild(card);
  });
  productEmptyState=document.createElement('div');
  productEmptyState.className='empty is-wide catalog-search-empty';
  productEmptyState.hidden=true;
  fragment.appendChild(productEmptyState);
  el.replaceChildren(fragment);
  productGridReady=true;
}
/* Recherche sans résultat : raccourci vers Catalogue des produits › Ajout, nom déjà rempli
   (js/catalog/missing-products-dishes.js, COURSES_MISSING_ADD.openWith). Partagé avec les plats (js/catalog/dishes-ui.js). */
function renderCatalogRequestEmpty(target,type,query,fallback){
  const name=String(query||'').trim();
  if(!name||!window.COURSES_MISSING_ADD?.openWith){target.textContent=fallback;return}
  const label=type==='dishes'?'plat':'produit';
  target.innerHTML='<p class="catalog-request-empty-text">Aucun '+label+' « '+esc(name)+' »</p>'+
    '<button type="button" class="catalog-request-cta"><span aria-hidden="true">＋</span><span>Ajouter ce '+label+'</span></button>';
  target.querySelector('.catalog-request-cta').onclick=()=>{
    window.COURSES_MISSING_ADD.openWith({type,name});
    clearCatalogSearch();
  };
}
// Vide la recherche (après « Demander au catalogue »).
function clearCatalogSearch(){
  if(!searchInput.value&&!view.query)return;
  searchInput.value='';
  searchInput.dispatchEvent(new Event('input',{bubbles:true}));
}
function syncProductGrid(products,quantities){
  const ranks=new Map(products.map((product,index)=>[norm(product.name),index]));
  const ranked=new Array(products.length);
  productCardCache.forEach((card,key)=>{
    const rank=ranks.get(key),visible=rank!==undefined;
    card.hidden=!visible;
    card.style.order=visible?String(rank):'';
    if(!visible)return;
    ranked[rank]=card;
    const name=card.dataset.name||'';
    updateProductCardQuantity(card,name,displayQuantity(name,quantities.get(key)||0));
  });
  if(productEmptyState){
    productEmptyState.hidden=products.length!==0;
    productEmptyState.style.order=String(products.length);
    if(!products.length)renderCatalogRequestEmpty(productEmptyState,'products',view.query,'Aucun produit ne correspond à cette recherche.');
  }
  catalogRankedCards=ranked.filter(Boolean);
  if(catalogTailDeferred)applyCatalogTailDeferral();
}
/* v592 — ouverture du Catalogue : à la sortie de l'onglet, seules les premières cartes restent
   posées dans la page. À l'ouverture, le navigateur ne met en page que ces cartes ; le reste de
   la grille est reposé par petits lots sous l'écran, une fois la pastille arrivée. Aucune carte
   visible ne change : l'ordre et le contenu sont ceux de la grille complète. */
const CATALOG_HEAD_CARDS=24;
const CATALOG_TAIL_CHUNK=24;
let catalogRankedCards=[];
let catalogTailDeferred=false;
let catalogTailCursor=CATALOG_HEAD_CARDS;
let catalogTailFrame=0;
let catalogLastView='';
function applyCatalogTailDeferral(){
  const tail=new Set(catalogRankedCards.slice(CATALOG_HEAD_CARDS));
  productCardCache.forEach(card=>{
    const defer=tail.has(card);
    if(card.classList.contains('is-deferred')!==defer)card.classList.toggle('is-deferred',defer);
  });
  catalogTailCursor=CATALOG_HEAD_CARDS;
}
function armCatalogTail(){
  if(!productGridReady||catalogRankedCards.length<=CATALOG_HEAD_CARDS)return;
  const scroller=document.getElementById('products');
  // Un défilement déjà avancé garde la grille entière : sa position ne doit pas bouger.
  if(!scroller||scroller.scrollTop>120)return;
  catalogTailDeferred=true;
  applyCatalogTailDeferral();
}
function revealCatalogTail(){
  if(!catalogTailDeferred)return;
  if(catalogTailFrame)cancelAnimationFrame(catalogTailFrame);
  const step=()=>{
    catalogTailFrame=0;
    if(!catalogTailDeferred||view.tab!=='catalog')return;
    let revealed=0;
    while(catalogTailCursor<catalogRankedCards.length&&revealed<CATALOG_TAIL_CHUNK){
      catalogRankedCards[catalogTailCursor++].classList.remove('is-deferred');
      revealed+=1;
    }
    if(catalogTailCursor<catalogRankedCards.length){
      catalogTailFrame=requestAnimationFrame(step);
      return;
    }
    catalogTailDeferred=false;
    notifyProductsUpdated();
  };
  catalogTailFrame=requestAnimationFrame(step);
}
document.addEventListener('courses:view-changed',event=>{
  const view=event.detail?.view;
  const previous=catalogLastView;
  catalogLastView=view;
  if(view==='catalog'){
    if(catalogTailDeferred)afterNavSettle(revealCatalogTail);
  }else if(previous==='catalog'){
    // Après l'arrivée de la pastille : ne rien ajouter à sa course.
    afterNavSettle(()=>{if(catalogLastView!=='catalog')armCatalogTail()});
  }
});
function afterNavSettle(callback){
  const nav=window.COURSES_BOTTOM_NAV;
  if(typeof nav?.afterSettle==='function')nav.afterSettle(callback);
  else requestAnimationFrame(callback);
}
// Première ouverture : les cartes sont préparées au repos, par lots, bien avant le premier affichage.
let catalogWarmStarted=false;
function warmCatalogGrid(){
  if(catalogWarmStarted||productGridReady)return;
  catalogWarmStarted=true;
  const products=allProducts();
  let index=0;
  const finish=()=>{
    if(productGridReady)return;
    const el=document.getElementById('products');
    if(!el)return;
    const quantities=listQuantities();
    ensureProductGrid(el,quantities);
    const warmProducts=visibleProducts();
    syncProductGrid(warmProducts,quantities);
    updateProductCount(warmProducts);
    notifyProductsUpdated();
    if(view.tab!=='catalog')armCatalogTail();
  };
  const run=deadline=>{
    const started=performance.now();
    while(index<products.length&&(deadline?.timeRemaining?.()>6||performance.now()-started<8)){
      productCard(products[index++]);
    }
    if(index<products.length){schedule();return}
    // Le catalogue a pu être ouvert entre-temps : rien à refaire, la grille s'est construite seule.
    finish();
  };
  const schedule=()=>{
    if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:1500});
    else setTimeout(run,60);
  };
  schedule();
}
document.addEventListener('courses:catalog-products-ready',warmCatalogGrid);
if(window.COURSES_CATALOG_PRODUCTS_READY)warmCatalogGrid();
function updateProductCount(products=visibleProducts()){
  const count=document.getElementById('productCount');
  if(!count)return;
  const text=products.length+' produit'+(products.length>1?'s':'');
  if(count.textContent!==text)count.textContent=text;
}
function renderProducts(){
  const el=document.getElementById('products');
  if(!el||!document.getElementById('catalogView')?.classList.contains('is-active'))return;
  const products=visibleProducts();
  const quantities=listQuantities();
  ensureProductGrid(el,quantities);
  syncProductGrid(products,quantities);
  syncDueMarks();
  updateProductCount(products);
  notifyProductsUpdated();
}
function setProductQuantity(name,quantity){
  const key=norm(name);
  const card=[...document.querySelectorAll('#products .product')].find(entry=>norm(entry.dataset.name)===key);
  if(!card)return;
  updateProductCardQuantity(card,name,quantity);
  notifyProductsUpdated();
}
// Quantités de toutes les cartes après un changement de Ma liste ; « masquer les ajoutés » change aussi les cartes visibles.
function syncSelection(hideAdded){
  if(hideAdded){renderProducts();return}
  const quantities=listQuantities();
  document.querySelectorAll('#products .product').forEach(card=>{
    const name=card.dataset.name||'';
    updateProductCardQuantity(card,name,displayQuantity(name,quantities.get(norm(name))||0));
  });
  notifyProductsUpdated();
}
window.COURSES_CATALOG_REQUEST_EMPTY=renderCatalogRequestEmpty;
return Object.freeze({syncCategorySelection,renderCategories,renderProducts,updateProductCount,setProductQuantity,syncSelection,isReady:()=>productGridReady});
}
window.COURSES_PRODUCT_GRID=Object.freeze({create});
})();
