# Graphe des assets de l’application

Ce document décrit le chargement actif de l’application statique. Il ne remplace pas `js/catalog/catalog.js`, qui reste la source du catalogue produit.

## Chaîne de chargement

Les chemins JS ci-dessous sont relatifs à `index.html`, y compris quand un script les affecte dynamiquement à `script.src` ou `link.href`. Les URLs d'une feuille CSS sont relatives à cette feuille : `css/catalog-liquid.css` importe `./dish-detail.css`, et les fonds de `css/styles.css` utilisent `../` pour retrouver leur adresse historique.

`index.html` charge directement le shell principal : `css/styles.css`, `css/product-item-first-paint.css`, `js/catalog/catalog.js`, `js/catalog/catalog-quantities.js` (poids et besoins des plats affichés dès le premier rendu de Ma liste ; la branche Plats l'utilise ensuite sans le recharger), `js/core/preferences-service.js`, `js/core/shared-todo.js`, `js/core/missing-requests-store.js`, `js/core/app.js`, `js/ui/settings-tab-badge.js`, `js/ui/settings-ui.js` et `js/ui/error-center.js`.

`js/catalog/catalog.js` charge d’abord `js/ui/app-ui.js` puis `js/core/runtime-features.js`. Après la synchronisation de **Ma liste**, le Catalogue Produits est déclaré prêt sans charger les dépendances des plats. À la première entrée dans Catalogue, `js/catalog/repurchase-soon.js` (moteur des suggestions « À racheter » affichées en tête de Favoris) peut être chargé en parallèle, puis la branche Plats prépare `js/catalog/catalog-quantities.js`, `css/dishes.css`, `css/catalog-liquid.css`, `js/catalog/dishes-ui.js`, `js/catalog/catalog-liquid.js`, `js/catalog/dish-local-images.js` et enfin `js/catalog/dish-added-marker.js`. `css/catalog-liquid.css` importe `css/dish-detail.css`.

`js/core/runtime-features.js` charge `js/catalog/missing-products-openai.js`, `js/catalog/missing-products-popup-ui.js`, `js/catalog/product-item-images.js`, `js/catalog/meal-planning.js` (Planning des plats, qui ajoute `css/meal-planning.css` à sa première utilisation) et `js/catalog/purchase-intelligence.js`. Les boutons Planning et Historique se rangent dans la tuile `#catalogActions` de `index.html`. `js/catalog/product-item-images.js` ne charge plus l’administration du catalogue et ne décore le Catalogue que lorsqu’il est visible. Quand le lot de visuels Produits actuellement visible est terminé (chargé ou en erreur), il publie `courses:product-images-idle`. `js/catalog/catalog.js` autorise alors `js/catalog/dish-local-images.js` à précharger les visuels Plats un par un et en basse priorité ; l’affichage des cartes Plats reste en `loading="lazy"` et n’est jamais déclenché automatiquement.

`js/ui/settings-ui.js` charge `js/catalog/missing-products-dishes.js`. `js/admin/catalog-product-admin.js` n’est demandé qu’à l’ouverture de la vue **Suppression** du **Catalogue des produits**.

## Règle du Service Worker

`sw.js` conserve dans `SHELL` le graphe actif nécessaire au fonctionnement hors ligne. Le précache rend les assets disponibles mais ne les exécute pas : les frontières de chargement runtime ci-dessus restent différées. Une seule URL active par chemin est autorisée dans `SHELL`.

Le cache applicatif `courses-app-vN-r1`, les trois badges visibles et `APP_VERSION` dans `js/catalog/dish-local-images.js` utilisent la même version globale. Les query strings des modules restent propres aux fichiers réellement modifiés ; le `SHELL` doit refléter exactement les URLs chargées par le graphe actif.

Les visuels de plats et produits restent dans le cache visuel persistant séparé. Le nettoyage du `SHELL` ne doit pas réintroduire d’atlas ni déplacer les WebP unitaires de `www/Items/`.

Depuis la réorganisation v929, `MOVED_SHELL_PATHS` dérive de `SHELL` les anciens noms JS/CSS à la racine. Une requête de page v928 encore ouverte, à la racine exacte de la portée enregistrée, reçoit l'entrée courante du précache. Aucun fichier de transition ni second exemplaire de module n'est conservé. Le manifeste, les icônes, les fonds et les chemins dynamiques des visuels restent inchangés.

Limite de migration : le Service Worker v928 peut rafraîchir `index.html` alors que l'installation v929 échoue. Une interruption réseau dans cet état peut laisser le nouveau HTML dans l'ancien cache sans ses nouveaux chemins. Le résolveur du nouveau worker ne peut pas agir tant que ce worker n'est pas activé. Cette limite bloque la publication de la réorganisation ; voir `REORGANISATION.md`.

## Chemins construits et automatisations

- Produits : `js/catalog/product-item-images.js` construit `./www/Items/<slug>.webp` ; fallback SVG local conservé.
- Plats : `js/catalog/dishes-ui.js` et `js/catalog/dish-local-images.js` construisent les chemins `./www/Plats/<slug>.png`, `cartes/<slug>.webp` et `fiches/<slug>.webp`. Les empreintes restent dans `VISUAL_HASHES` de `sw.js`.
- Bureau : `js/admin/bureau-ui.js` construit `./www/Bureau/webp/<frame>.webp?v=865` ; aucun visuel n'est déplacé.
- Familles : `js/family/family-service.js` charge `./vendor/supabase.min.js?v=2119` à la demande.
- `scripts/integrate_dish.py`, `integrate_dish_openai.py`, `integrate_product_openai.py` et `manage_product_catalog.py` lisent et modifient les nouveaux chemins des propriétaires. Les expressions de révision portant seulement sur un nom de fichier restent valables dans un chemin plus long.
- `scripts/bureau_agent.py` utilise les chemins relatifs complets et parcourt les modules dans `js/` ainsi que les feuilles dans `css/` pour actualiser les références.
- Les workflows d'intégration actualisent leurs `git add`, lectures Python et contrôles HTTP. `validate.yml`, les permissions et `scripts/validate_repo.sh` sont inchangés ; le validateur parcourt déjà récursivement les fichiers JavaScript.

## Code historique supprimé

L’étape 7 a supprimé les anciennes implémentations qui étaient déjà hors du graphe actif et hors du précache : `startup/app.js`, `missing-products-fixes-core.js`, `list-actions.js` et `list-swipe.js`. Les marqueurs techniques sans contenu `__noop__`, `__nope__` et `_noop2` ont également été retirés.

Le comportement correspondant reste porté uniquement par les modules actifs décrits ci-dessus ; aucun chemin de compatibilité historique n’est conservé.


## Liste auxiliaire Home Assistant

`js/core/shared-todo.js` (`COURSES_SHARED_TODO`) est le seul module qui s'abonne à `todo.courses_demandes`, la lit et y écrit. Demandes, Historique, Planning et Favoris (avec les Préférences) y ouvrent chacun un canal et gardent leurs données et leurs règles de fusion. Un événement donne une seule lecture, partagée par les quatre canaux ; toute écriture ou modification locale impose une nouvelle lecture. `js/core/app.js` appelle `newConnection()` à chaque nouveau WebSocket.

## Demandes manquantes

`js/core/missing-requests-store.js` est la source locale unique pour les produits manquants, les plats manquants, les plats déjà intégrés conservés dans le popup et les précisions de visuel produit. `js/core/app.js`, `js/catalog/missing-products-dishes.js` et `js/catalog/missing-products-openai.js` consomment cette API sans relire directement ces clés `localStorage`.


## Frontières des modules UI

`js/catalog/dish-local-images.js` est limité aux visuels locaux de plats et à leur fallback. Les comportements transverses de présentation (versions visibles, clavier de sécurité, état vide de Ma liste et styles UI associés) appartiennent à `js/ui/app-ui.js`.

`js/ui/settings-tab-badge.js` ne gère que le badge Réglages et le badge d’application. Les préférences, la gestion de l’application, la stabilité clavier des popups et la section Administrateur appartiennent à `js/ui/settings-ui.js`.


Le module `js/core/courses-notifications.js` est chargé directement par `index.html` avant `js/core/app.js`; il partage le client HA existant et gère exclusivement les souscriptions Web Push des appareils. Les scripts `js/catalog/missing-products-openai.js` et `js/catalog/missing-products-dishes.js` lui délèguent l'envoi multi-iPhone, sans nouveau WebSocket ni polling.

Le fond de connexion `welcome-kitchen-sage-v887.webp` est préchargé par `index.html`, peint par `css/styles.css` et conservé dans `CORE_VISUALS` de `sw.js`. Il remplace le décor v855 sans étagère ni plante en haut à droite. Les images `www/startup/launch-*.jpg?v=887` utilisent le même fond pour le lancement iOS.

## Modules partagés (v1088)

- `js/ui/bottom-nav-liquid.js` contient le moteur unique des barres coulissantes (`COURSES_LIQUID_MOTION` : ressort, suivi du doigt, élément visé). `js/catalog/catalog-liquid.js` l'utilise pour les sélecteurs Produits / Plats et ne garde que ses mesures, son trait et son clic. La navigation du bas est toujours chargée avant lui, par `index.html`.
- `js/catalog/quantity-editor.js` (`COURSES_QUANTITY_EDITOR`), chargé par `index.html` juste avant `js/core/app.js`, possède les unités et le sélecteur de quantité du Catalogue. `js/core/app.js` reste propriétaire des quantités et lui fournit leur lecture et leur enregistrement.
- `js/catalog/product-item-images.js` construit aussi le visuel d'un produit et son dessin de secours (`COURSES_PRODUCT_IMAGES.sprite`, `bindFallbacks`).
- `js/ui/app-ui.js` possède le geste « glisser pour supprimer » (`COURSES_SWIPE_DELETE`) de Ma liste et du Planning.
- `js/admin/family-admin.js` fournit au Bureau les outils communs aux écrans de l'administrateur (`COURSES_FAMILY_ADMIN.screen`) ; il est chargé avant `js/admin/bureau-ui.js`.
- `js/catalog/missing-products-openai.js` (ancien `missing-products-fixes.js`) suit l'intégration OpenAI des demandes. L'ancien `missing-products-modern.js` est fondu dans `js/catalog/missing-products-popup-ui.js`.

## Écrans sortis de `js/core/app.js` (v1089)

`js/catalog/product-grid.js` (`COURSES_PRODUCT_GRID`) et `js/core/list-view.js` (`COURSES_LIST_VIEW`) sont chargés par `index.html` avant `js/core/app.js`, qui appelle leur `create()`. Ils possèdent l'affichage et les gestes ; `js/core/app.js` garde les données, les écritures Home Assistant ou famille, le coffre et le verrouillage. L'adaptateur `view` qu'il leur passe n'expose que l'état d'affichage, jamais un jeton ni un accès.
