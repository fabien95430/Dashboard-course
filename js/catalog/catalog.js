(() => {
  'use strict';
  // Fond de Ma liste décodé pendant l'écran de connexion : il s'affiche dès le déverrouillage.
  try{
    const listBackground=new Image();
    listBackground.src='./marble-ivory-sage-v852.jpg';
    listBackground.decode?.().catch(()=>{});
    window.COURSES_LIST_BACKGROUND=listBackground;
  }catch(_){}
  // Seule implémentation des clés de noms : comparaison (key) et nom des fichiers images (slug),
  // et de l'échappement HTML des textes insérés dans une page (escape).
  // js/catalog/catalog.js est le premier script chargé : tous les modules peuvent s'en servir.
  const fold=value=>String(value||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  window.COURSES_TEXT = Object.freeze({
    key:value=>fold(value).replace(/[^a-z0-9]+/g,' ').trim(),
    slug:value=>fold(value).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''),
    escape:value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\x22/g,'&quot;').replace(/\x27/g,'&#39;')
  });
  window.COURSES_CATALOG = Object.freeze({
    groups: {"Boissons":{"Bières & vins":["Bière ambrée","Bière aux fruits","Bière blanche","Bière blonde","Bière brune","Bière IPA","Bière sans alcool","Bière triple","Champagne","Gin","Panaché","Prosecco","Rhum","Ricard","Vin blanc","Vin rosé","Vin rouge","Whisky"],"Eaux & jus":["Citronnade","Eau aromatisée","Eau gazeuse","Eau plate","Jus d'ananas","Jus d'orange","Jus de poire","Jus de pomme","Jus de raisin","Jus de tomate","Jus multifruits","Lait chocolaté","Pulco Citron-Fraise"],"Sodas & sirops":["Boisson énergétique","Coca","Coca zéro","Ginger beer","Limonade","Orangeade","Sirop de grenadine","Sirop de menthe","Sirop de pêche","Soda citron","Tonic"]},"Enfant":{"Enfant":["Biscuits bébé","Boudoirs bébé","Céréales infantiles","Compotes bébé","Couches","Desserts lactés bébé","Galettes de riz bébé","Gâteaux bébé","Lait infantile","Lingettes bébé","Petites pâtes bébé","Petits pots","Purée bébé","Sacs à couches"]},"Épicerie":{"Boulangerie":["Bagels","Baguette","Biscottes","Brioche","Croissants","Galettes de blé","Pain","Pain aux céréales","Pain complet","Pain de mie","Pain de mie complet","Pain naan","Pain pita","Pains au chocolat","Pains burger","Pains hot-dog","Wraps"],"Pâtes à tarte":["Pâte brisée","Pâte sablée"],"Conserves":["Champignons en boîte","Concentré de tomate","Coulis de tomate","Flageolets","Haricots blancs","Haricots rouges","Haricots verts en boîte","Lentilles","Maïs en boîte","Petits pois carottes","Pois chiches","Raviolis en boîte","Tomates pelées","Tomates séchées"],"Monde & pratique":["Bouillon cubes","Chili","Couscous","Crème de coco","Croûtons","Curcuma","Curry","Feuilles de laurier","Feuilles de nori","Guacamole","Harissa","Lait de coco","Nouilles chinoises","Nouilles instantanées","Paprika","Poivre","Purée en flocons","Ras el-hanout","Sel","Soupes en brique","Tortillas"],"Pâtes, riz & céréales":["Boulgour","Conchiglie","Coquillettes","Farfalle","Fusilli","Lasagnes","Linguine","Macaronis","Orecchiette","Penne","Polenta","Quinoa","Rigatoni","Riz à sushi","Riz arborio","Riz basmati","Riz blanc","Riz complet","Riz gluant","Riz jasmin","Riz long","Riz noir","Riz rond","Riz rouge","Riz sauvage","Semoule","Spaghetti","Tagliatelles","Vermicelles"],"Pâtisserie & cuisine":["Amandes","Amandes en poudre","Chapelure","Farine","Gélatine","Levure boulangère","Levure chimique","Maïzena","Noix de coco râpée","Pâte feuilletée","Pépites chocolat","Sucre","Sucre glace","Sucre roux","Vanille"],"Sauces & condiments":["Bolognaise","Cornichon","Huile d'olive","Huile de sésame","Huile de tournesol","Ketchup","Mayomix","Mayonnaise","Moutarde","Pesto","Sauce aigre-douce","Sauce algérienne","Sauce andalouse","Sauce au poivre","Sauce au roquefort","Sauce aux champignons","Sauce barbecue","Sauce Béarnaise","Sauce blanche","Sauce burger","Sauce César","Sauce curry","Sauce hollandaise","Sauce miel-moutarde","Sauce napolitaine","Sauce ranch","Sauce samouraï","Sauce soja","Sauce tartare","Sauce teriyaki","Sauce tomate","Tabasco","Vinaigre balsamique","Vinaigre de cidre","Vinaigre de vin"],"Confitures":["Confiture abricot","Confiture cerise","Confiture figue","Confiture fraise","Confiture framboise","Confiture fruits rouges","Confiture mirabelles","Confiture mûre","Confiture myrtille","Confiture orange","Confiture pêche"],"Sauces sucrées":["Coulis de fruit"]},"Frais":{"Fromages":["Brie","Burrata","Camembert","Cheddar","Chèvre","Comté","Emmental","Emmental râpé","Feta","Fromage râpé","Gouda","Mozzarella","Mozzarella en billes","Mozzarella râpée","Parmesan","Parmesan râpé","Raclette","Reblochon","Ricotta","Roquefort","Soignon"],"Laits & crèmes":["Beurre","Crème épaisse","Crème fraîche","Crème liquide","Lait","Lait d'amande","Lait d'avoine","Lait de soja","Lait demi-écrémé","Lait écrémé","Lait entier","Lait sans lactose","Mascarpone","Œufs"],"Surgelés":["Épinards hachés surgelés","Épinards surgelés","Frites surgelées","Glace chocolat","Glace Nuii","Glace vanille","Glaçons","Haricots verts surgelés","Légumes surgelés","Petits pois surgelés","Poêlée de légumes"],"Traiteur frais":["Gnocchis","Pâte à pizza","Pâtes fraîches","Quiche","Tofu"],"Yaourts & desserts":["Crème anglaise","Crème dessert caramel","Crème dessert chocolat","Crème dessert vanille","Fromage blanc","Petits-suisses","Riz au lait","Skyr","Yaourt","Yaourt à boire","Yaourts citron","Yaourts fruits","Yaourts grecs","Yaourts nature","Yaourts noix de coco","Yaourts vanille"]},"Fruits & Légumes":{"Fruits classiques":["Abricots","Bananes","Citrons","Clémentines","Kiwis","Nectarines","Oranges","Pamplemousse","Pastèque","Pêches","Poires","Pommes","Prunes","Raisin"],"Fruits rouges & exotiques":["Ananas","Avocat","Cerises","Fraises","Framboises","Fruit de la passion","Grenade","Mangue","Melon","Mûres","Myrtilles","Noix de coco"],"Légumes du quotidien":["Aubergines","Brocoli","Carottes","Chou-fleur","Concombres","Courgettes","Épinards","Haricots verts","Petits pois","Poireaux","Poivrons","Tomate cerise","Tomates"],"Légumes variés":["Artichauts","Asperges","Betteraves","Butternut","Céleri","Champignons","Chou blanc","Choux de Bruxelles","Courge","Fenouil","Maïs","Navets","Potiron","Radis"],"Salades & herbes":["Basilic","Chou rouge","Ciboulette","Coriandre","Endives","Mâche","Menthe","Persil","Romarin frais","Roquette","Salade verte","Thym frais"],"Pommes de terre & aromates":["Ail","Citron vert","Échalotes","Gingembre","Noisettes","Noix","Oignons jaunes","Oignons rouges","Olives fraîches","Patates douces","Piments","Pommes de terre"]},"Hygiène & soins":{"Hygiène":["Après-shampoing","Brosses à dents","Brossettes interdentaires","Cotons-tiges","Dentifrice","Déodorant","Disques coton","Fil dentaire","Gel douche","Gel hydroalcoolique","Mouchoirs poche","Papier toilette humide","Savon mains","Shampoing"],"Salle de bain & soins":["Alcool 70","Antiseptique","Baume lèvres","Coton","Crème hydratante","Crème mains","Démaquillant","Eau micellaire","Mousse à raser","Pansements","Protections hygiéniques","Rasoirs","Thermomètre piles"]},"Maison":{"Entretien":["Bicarbonate","Désinfectant","Détartrant","Éponges magiques","Javel","Lingettes ménage","Nettoyant multi-usages","Nettoyant salle de bain","Nettoyant sol","Nettoyant vitres","Nettoyant WC","Vinaigre ménager"],"Équipement":["Pile 9V","Pile AAA","Piles AA","Piles CR123A","Piles CR2025","Piles CR2032","Piles CR2450","Piles LR44"],"Lessive":["Adoucissant","Amidon","Désodorisant textile","Détachant","Filet de lavage","Lessive capsules","Lessive liquide","Lessive poudre","Lingettes anti-décoloration","Nettoyant machine à laver","Pinces à linge","Sacs linge délicat"],"Papier & sacs":["Essuie-tout","Film alimentaire","Mouchoirs","Papier aluminium","Papier cadeau","Papier cuisson","Papier toilette","Sacs congélation","Sacs poubelle 30L","Sacs poubelle 50L","Sacs zip","Serviettes papier"],"Vaisselle":["Éponges","Essuie-verres","Gants ménage","Grattoirs","Liquide rinçage","Liquide vaisselle","Liquide vaisselle mains sensibles","Nettoyant lave-vaisselle","Produit inox","Sel lave-vaisselle","Tablettes lave-vaisselle","Torchons"],"Entretien auto":["Lave glace"]},"Petit-déj & snacks":{"Apéritif":["Biscuits apéritifs","Bretzels","Cacahuètes","Chips","Crackers","Gressins","Houmous","Noix de cajou","Noix de pécan","Noix du Brésil","Olives","Pistaches","Pop-corn","Tapenade"],"Biscuits & goûters":["Barres céréales","Biscuits beurre","Biscuits chocolat","Bonbons","Brownies","Chocolat au lait","Chocolat blanc","Chocolat noir","Compotes gourdes","Cookies","Crêpes","Gaufres","Kinder Maxi","Madeleines","Muffins","Spéculoos"],"Café & thé":["Café en grains","Café moulu","Café soluble","Capsules café","Chicorée","Dosettes café","Filtres à café","Infusion camomille","Infusion menthe","Infusion verveine","Matcha","Thé Earl Grey","Thé fruits rouges","Thé noir","Thé vert"],"Petit-déjeuner":["Abricots secs","Beurre de cacahuète","Céréales","Céréales Lion","Céréales Trésor","Chocolat en poudre","Crème de marrons","Dattes","Figues sèches","Flocons d'avoine","Granola","Miel","Muesli","Nutella","Pancakes","Pâte à tartiner","Pruneaux","Raisins secs","Sirop d’érable"]},"Viandes & poissons":{"Charcuterie":["Bacon","Blanc de poulet","Chorizo","Coppa","Jambon blanc","Jambon cru","Lardons","Mortadelle","Pâté","Peperroni","Rillettes","Rosette","Saucisson"],"Poissons & traiteur":["Cabillaud","Crevettes","Moules","Noix de Saint-Jacques","Poisson pané","Saumon","Saumon fumé","Surimi","Thon frais","Truite"],"Poissons en conserve":["Maquereaux","Sardines","Thon en boîte"],"Surgelés":["Poisson surgelé"],"Viandes":["Agneau","Bœuf","Côtes de porc","Dinde","Escalopes de poulet","Filets de poulet","Gésiers","Merguez","Porc","Poulet","Saucisses","Steaks hachés","Veau","Viande hachée"]}},
    favorites: ['Lait','Œufs','Beurre','Fromage râpé','Pain','Bananes','Pommes','Eau plate','Café moulu','Spaghetti','Riz basmati','Papier toilette']
  });
})();

(() => {
  'use strict';

  let runtimeReady=false;
  let productCatalogRequested=false;
  let productCatalogStarted=false;
  let productCatalogReady=false;
  let dishFeaturesRequested=false;
  let dishFeaturesStarted=false;
  let catalogExtrasStarted=false;
  let productImagesIdle=false;
  let dishStylesReadyPromise=null;
  let dishWarmupScheduled=false;

  const ensureStylesheet=(selector,href,datasetKey)=>{
    let style=document.querySelector(selector);
    if(style?.sheet)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const onLoad=()=>resolve();
      const onError=()=>reject(new Error('Impossible de charger '+href));
      if(!style){
        style=document.createElement('link');
        style.rel='stylesheet';
        style.href=href;
        style.dataset[datasetKey]='style';
        style.addEventListener('load',onLoad,{once:true});
        style.addEventListener('error',onError,{once:true});
        document.head.appendChild(style);
        return;
      }
      style.addEventListener('load',onLoad,{once:true});
      style.addEventListener('error',onError,{once:true});
      if(style.sheet)resolve();
    });
  };
  const loadDishStyles=()=>{
    if(dishStylesReadyPromise)return dishStylesReadyPromise;
    dishStylesReadyPromise=Promise.all([
      ensureStylesheet('link[data-catalog-dishes]','./css/dishes.css?v=1088','catalogDishes'),
      ensureStylesheet('link[data-catalog-liquid]','./css/catalog-liquid.css?v=1088','catalogLiquid')
    ]).catch(error=>{
      dishStylesReadyPromise=null;
      throw error;
    });
    return dishStylesReadyPromise;
  };
  const loadRepurchaseSoon=()=>{
    if(document.querySelector('script[data-repurchase-soon]'))return;
    const script=document.createElement('script');
    script.src='./js/catalog/repurchase-soon.js?v=903';
    script.async=false;
    script.dataset.repurchaseSoon='script';
    document.body.appendChild(script);
  };
  const loadCatalogProductAdmin=()=>{
    if(document.querySelector('script[data-catalog-product-admin]'))return;
    const script=document.createElement('script');
    script.src='./js/admin/catalog-product-admin.js?v=1075';
    script.async=false;
    script.dataset.catalogProductAdmin='script';
    document.body.appendChild(script);
  };
  const warmDishImages=()=>window.COURSES_DISH_IMAGES?.warm?.();
  const loadDishAddedMarker=()=>{
    if(document.querySelector('script[data-dish-added-marker]'))return;
    const marker=document.createElement('script');
    marker.src='./js/catalog/dish-added-marker.js?v=1074';
    marker.async=false;
    marker.dataset.dishAddedMarker='script';
    document.body.appendChild(marker);
  };
  const onDishLocalImagesReady=()=>{
    loadDishAddedMarker();
    warmDishImages();
  };
  const loadDishLocalImages=()=>{
    if(document.querySelector('script[data-dish-local-images]')){onDishLocalImagesReady();return}
    const images=document.createElement('script');
    images.src='./js/catalog/dish-local-images.js?v=1088';
    images.async=false;
    images.dataset.dishLocalImages='script';
    images.addEventListener('load',onDishLocalImagesReady,{once:true});
    document.body.appendChild(images);
  };
  const loadLiquid=()=>{
    if(document.querySelector('script[data-catalog-liquid]')){loadDishLocalImages();return}
    const liquid=document.createElement('script');
    liquid.src='./js/catalog/catalog-liquid.js?v=1088';
    liquid.async=false;
    liquid.dataset.catalogLiquid='script';
    liquid.addEventListener('load',loadDishLocalImages,{once:true});
    document.body.appendChild(liquid);
  };
  const loadDishes=()=>{
    if(document.querySelector('script[data-catalog-dishes]')){loadLiquid();return}
    loadDishStyles().then(()=>{
      if(document.querySelector('script[data-catalog-dishes]')){loadLiquid();return}
      const script=document.createElement('script');
      script.src='./js/catalog/dishes-ui.js?v=1075';
      script.async=false;
      script.dataset.catalogDishes='script';
      script.addEventListener('load',loadLiquid,{once:true});
      document.body.appendChild(script);
    }).catch(error=>console.error('Chargement des styles Plats impossible',error));
  };
  const loadQuantities=()=>{
    if(window.COURSES_QUANTITIES){loadDishes();return}
    if(document.querySelector('script[data-catalog-quantities]'))return;
    const quantities=document.createElement('script');
    quantities.src='./js/catalog/catalog-quantities.js?v=1088';
    quantities.async=false;
    quantities.dataset.catalogQuantities='script';
    quantities.addEventListener('load',loadDishes,{once:true});
    document.body.appendChild(quantities);
  };
  const startDishFeatures=()=>{
    dishFeaturesRequested=true;
    if(dishFeaturesStarted||!productCatalogReady)return;
    dishFeaturesStarted=true;
    loadQuantities();
  };
  const scheduleDishFeaturesWarmup=()=>{
    if(dishFeaturesStarted||dishWarmupScheduled)return;
    dishWarmupScheduled=true;
    const run=()=>{dishWarmupScheduled=false;startDishFeatures();};
    if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:900});
    else setTimeout(run,0);
  };
  const markProductCatalogReady=()=>{
    if(productCatalogReady)return;
    productCatalogReady=true;
    window.COURSES_CATALOG_PRODUCTS_READY=true;
    document.dispatchEvent(new CustomEvent('courses:catalog-products-ready'));
    window.COURSES_PRODUCT_IMAGES?.warm?.();
    if(dishFeaturesRequested)startDishFeatures();
  };
  const startProductCatalog=()=>{
    productCatalogRequested=true;
    if(productCatalogStarted||!runtimeReady)return;
    productCatalogStarted=true;
    markProductCatalogReady();
  };
  /* Écran de connexion ou de déverrouillage affiché : aucune préparation du catalogue (12 000
     éléments, images) ne tourne pendant la saisie de l'identifiant et du mot de passe — Safari
     n'a pas requestIdleCallback, ces tâches passaient donc entre deux frappes. Elles démarrent
     dès que l'application est déverrouillée. */
  const whenUnlocked=run=>{
    if(!document.getElementById('securityOverlay')?.classList.contains('is-visible')){run();return}
    const onLockChanged=event=>{
      if(event.detail?.locked!==false)return;
      document.removeEventListener('courses:lock-changed',onLockChanged);
      run();
    };
    document.addEventListener('courses:lock-changed',onLockChanged);
  };
  const startCatalogView=()=>{
    startProductCatalog();
    if(!catalogExtrasStarted){
      catalogExtrasStarted=true;
      loadRepurchaseSoon();
    }
    startDishFeatures();
  };
  document.addEventListener('courses:status-changed',event=>{
    const title=event.detail?.title;
    if(title==='Synchronisé'||title==='Mode test'){
      whenUnlocked(()=>{
        startProductCatalog();
        scheduleDishFeaturesWarmup();
      });
    }
  });
  // Écran « Familles » ouvert avant le Catalogue (js/admin/family-admin.js) : il compare aux plats de base.
  document.addEventListener('courses:dish-base-needed',()=>{startProductCatalog();startDishFeatures()});
  document.addEventListener('courses:product-images-idle',()=>{
    productImagesIdle=true;
    warmDishImages();
  });
  document.addEventListener('courses:view-changed',event=>{
    if(event.detail?.view!=='catalog')return;
    startCatalogView();
  });
  /* La suppression du catalogue vit dans le popup Catalogue des produits : le module se charge à l'ouverture de cette vue. */
  document.addEventListener('courses:catalog-view-changed',event=>{if(event.detail?.view==='remove')loadCatalogProductAdmin()});
  const loadRuntimeFeatures=()=>{
    if(document.querySelector('script[data-runtime-features]')){
      runtimeReady=true;
      if(productCatalogRequested)startProductCatalog();
      return;
    }
    const script=document.createElement('script');
    script.src='./js/core/runtime-features.js?v=1088';
    script.async=false;
    script.dataset.runtimeFeatures='script';
    script.addEventListener('load',()=>{
      runtimeReady=true;
      if(productCatalogRequested)startProductCatalog();
    },{once:true});
    document.body.appendChild(script);
  };
  const loadAppUi=()=>{
    if(document.querySelector('script[data-app-ui]')){loadRuntimeFeatures();return}
    const script=document.createElement('script');
    script.src='./js/ui/app-ui.js?v=1088';
    script.async=false;
    script.dataset.appUi='script';
    script.addEventListener('load',loadRuntimeFeatures,{once:true});
    document.body.appendChild(script);
  };
  // Au démarrage à froid, la synchronisation peut tarder : le Catalogue (grille, badges de mode
  // d'achat) se prépare quand même au repos, pour qu'il soit complet dès sa première image.
  const scheduleStartupWarmup=()=>{
    const run=()=>{startProductCatalog();scheduleDishFeaturesWarmup();};
    const idle=()=>whenUnlocked(()=>{
      if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:800});
      else setTimeout(run,300);
    });
    if(document.readyState==='complete')idle();
    else window.addEventListener('load',idle,{once:true});
  };
  const bootstrap=()=>{
    loadAppUi();
    scheduleStartupWarmup();
    if(document.getElementById('catalogView')?.classList.contains('is-active'))startCatalogView();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootstrap,{once:true});
  else bootstrap();
})();
