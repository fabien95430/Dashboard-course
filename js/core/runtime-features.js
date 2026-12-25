(() => {
'use strict';

function installMissingProducts(){
  if(!document.querySelector('script[data-missing-products-openai]')){
    const script=document.createElement('script');
    script.src='./js/catalog/missing-products-openai.js?v=1088';
    script.defer=true;
    script.dataset.missingProductsOpenai='1';
    document.head.appendChild(script);
  }
  if(!document.querySelector('script[data-missing-products-popup-ui]')){
    const script=document.createElement('script');
    script.src='./js/catalog/missing-products-popup-ui.js?v=1088';
    script.defer=true;
    script.dataset.missingProductsPopupUi='1';
    document.head.appendChild(script);
  }
}
function installProductItemImages(){
  if(document.querySelector('script[data-product-item-images]'))return;
  const script=document.createElement('script');
  script.src='./js/catalog/product-item-images.js?v=1088';
  script.defer=true;
  script.dataset.productItemImages='1';
  document.head.appendChild(script);
}
function installPurchaseIntelligence(){
  if(document.querySelector('script[data-purchase-intelligence]'))return;
  const script=document.createElement('script');
  script.src='./js/catalog/purchase-intelligence.js?v=1076';
  script.defer=true;
  script.dataset.purchaseIntelligence='1';
  document.head.appendChild(script);
}
// Planning des plats : chargé avant l'historique, qui range son bouton dans la même tuile du Catalogue.
function installMealPlanning(){
  if(document.querySelector('script[data-meal-planning]'))return;
  const script=document.createElement('script');
  script.src='./js/catalog/meal-planning.js?v=1088';
  script.defer=true;
  script.dataset.mealPlanning='1';
  document.head.appendChild(script);
}
installMissingProducts();
installProductItemImages();
installMealPlanning();
installPurchaseIntelligence();
})();
