# Réorganisation du dépôt Mes Courses — rapport de validation

**Verdict technique : NO-GO pour le scénario de migration interrompue. Publication néanmoins explicitement autorisée par le propriétaire le 6 décembre 2026 après communication de ce risque.** Le risque est reproduit sur v928 → v929 ; il n'est pas présenté comme corrigé. L'état effectif de publication et le résultat de la CI figurent dans la [PR #128](https://github.com/fabien95430/Dashboard-course/pull/128).

## Références et périmètre

- Nouvelle référence : **`1272307cb72393fc0cdfe1ce7acf609389da2f78`, v928**. Version technique proposée : **v929**.
- Le dernier commit « quantités des recettes, favoris manuels et reprise des listes (#127) » et tous les changements précédents de main sont intégrés. Les notifications famille, les nouvelles règles des intégrateurs, la Terrine de saumon et ses images sont conservés.
- Branche : `refactor-organisation`, remise à jour sur ce dernier main. Les déplacements initiaux utilisent `git mv` ; les conflits ont été résolus à partir du contenu de v928 et uniquement des adaptations structurelles. Le travail préexistant dans `login-design` reste intact.
- Les validations v923/v924 du 4 décembre restent archivées dans le dossier local `refactor-evidence`. Les validations présentes ont été refaites le 6 décembre dans `refactor-evidence-v929` avec v928/v929.
- 32 déplacements : 27 modules JS et 5 feuilles CSS. Aucun module fusionné, aucun framework ni dépendance ajouté, aucun nom de fichier changé.
- 859 fichiers binaires inchangés par rapport à v928. Aucune image optimisée, comprimée, régénérée ou supprimée ; `VISUAL_HASHES` reste strictement identique.

## Arborescences avant et après

Avant : 1 066 fichiers suivis, **48 fichiers à la racine**, dont les 27 modules JS et 5 CSS. Les dossiers existants sont `.github/workflows/`, `docs/`, `requests/`, `scripts/`, `supabase/`, `tests/`, `vendor/` et `www/`.

Après : 1 069 fichiers suivis, dont les trois documents du présent rapport, **16 fichiers à la racine** :

```text
Dashboard-course/
├── .gitignore
├── .nojekyll
├── AGENTS.md
├── README.md
├── apple-touch-icon.png
├── icon-courses-v857-1024.png
├── icon-courses-v857-192.png
├── icon-courses-v857-512.png
├── icon-premium-v40.svg
├── icon.png
├── icon.svg
├── index.html
├── manifest.webmanifest
├── marble-ivory-sage-v852.jpg
├── sw.js
├── welcome-kitchen-sage-v887.webp
├── js/
│   ├── core/       (5 modules)
│   ├── catalog/    (13 modules)
│   ├── family/     (1 module)
│   ├── ui/         (5 modules)
│   └── admin/      (3 modules)
├── css/           (5 feuilles)
├── www/           (Items, Plats/cartes, Plats/fiches, Bureau, startup)
├── docs/
├── requests/
├── scripts/
├── tests/
├── supabase/
├── vendor/
└── .github/workflows/
```

Les listes exhaustives avant/après sont dans [REORGANISATION_ARBRES.txt](REORGANISATION_ARBRES.txt). Les empreintes SHA-256 et la correspondance de chaque fichier sont dans [REORGANISATION_INVENTAIRE.json](REORGANISATION_INVENTAIRE.json).

Les points d'entrée et le Service Worker restent à la racine pour conserver la portée et l'URL de démarrage. Les sept icônes et les deux fonds y restent pour les installations PWA, les notifications et le cache visuel historique. `www/icons/` n'est pas créé vide. `requests/` est nécessaire aux automatisations. Les photos PNG sources de plats restent dans `www/Plats/`.

## Liste exhaustive des déplacements

| Avant | Après | Contenu |
| --- | --- | --- |
| `app.js` | `js/core/app.js` | Chemins ; version si applicable |
| `preferences-service.js` | `js/core/preferences-service.js` | Octets identiques |
| `runtime-features.js` | `js/core/runtime-features.js` | Chemins ; version si applicable |
| `courses-notifications.js` | `js/core/courses-notifications.js` | Octets identiques |
| `missing-requests-store.js` | `js/core/missing-requests-store.js` | Chemins ; version si applicable |
| `catalog.js` | `js/catalog/catalog.js` | Chemins ; version si applicable |
| `catalog-quantities.js` | `js/catalog/catalog-quantities.js` | Chemins ; version si applicable |
| `dishes-ui.js` | `js/catalog/dishes-ui.js` | Chemins ; version si applicable |
| `dish-local-images.js` | `js/catalog/dish-local-images.js` | Chemins ; version si applicable |
| `dish-added-marker.js` | `js/catalog/dish-added-marker.js` | Chemins ; version si applicable |
| `catalog-liquid.js` | `js/catalog/catalog-liquid.js` | Octets identiques |
| `product-item-images.js` | `js/catalog/product-item-images.js` | Octets identiques |
| `purchase-intelligence.js` | `js/catalog/purchase-intelligence.js` | Chemins ; version si applicable |
| `repurchase-soon.js` | `js/catalog/repurchase-soon.js` | Chemins ; version si applicable |
| `missing-products-fixes.js` | `js/catalog/missing-products-fixes.js` | Chemins ; version si applicable |
| `missing-products-dishes.js` | `js/catalog/missing-products-dishes.js` | Chemins ; version si applicable |
| `missing-products-modern.js` | `js/catalog/missing-products-modern.js` | Chemins ; version si applicable |
| `missing-products-popup-ui.js` | `js/catalog/missing-products-popup-ui.js` | Octets identiques |
| `family-service.js` | `js/family/family-service.js` | Chemins ; version si applicable |
| `app-ui.js` | `js/ui/app-ui.js` | Octets identiques |
| `bottom-nav-liquid.js` | `js/ui/bottom-nav-liquid.js` | Octets identiques |
| `settings-ui.js` | `js/ui/settings-ui.js` | Chemins ; version si applicable |
| `settings-tab-badge.js` | `js/ui/settings-tab-badge.js` | Octets identiques |
| `error-center.js` | `js/ui/error-center.js` | Chemins ; version si applicable |
| `bureau-ui.js` | `js/admin/bureau-ui.js` | Octets identiques |
| `family-admin.js` | `js/admin/family-admin.js` | Octets identiques |
| `catalog-product-admin.js` | `js/admin/catalog-product-admin.js` | Chemins ; version si applicable |
| `catalog-liquid.css` | `css/catalog-liquid.css` | Octets identiques |
| `dish-detail.css` | `css/dish-detail.css` | Octets identiques |
| `dishes.css` | `css/dishes.css` | Octets identiques |
| `product-item-first-paint.css` | `css/product-item-first-paint.css` | Octets identiques |
| `styles.css` | `css/styles.css` | Chemins ; version si applicable |

## Liste exhaustive des contenus modifiés

Les 1 066 fichiers d'origine sont tous présents après déplacement. 921 sont identiques octet pour octet ; 145 changent de contenu. Pour chacun des 32 fichiers déplacés, l'inversion des seuls changements de chemins et de versions retrouve exactement le texte d'origine, hors normalisation des fins de ligne Git.

| Fichier après déplacement | Justification |
| --- | --- |
| `.github/workflows/dish-photos.yml` | Chemins de git add, lectures, extraction de version ou vérification HTTP ; permissions et déclencheurs conservés |
| `.github/workflows/integrate-dish-openai.yml` | Chemins de git add, lectures, extraction de version ou vérification HTTP ; permissions et déclencheurs conservés |
| `.github/workflows/integrate-dish.yml` | Chemins de git add, lectures, extraction de version ou vérification HTTP ; permissions et déclencheurs conservés |
| `AGENTS.md` | Chemins, organisation et consignes de placement ; limites de migration dans la documentation technique |
| `README.md` | Chemins, organisation et consignes de placement ; limites de migration dans la documentation technique |
| `css/styles.css` | URLs relatives aux mêmes images depuis css/ |
| `docs/ASSET_GRAPH.md` | Chemins, organisation et consignes de placement ; limites de migration dans la documentation technique |
| `docs/AUDIT_IMAGES_PRODUITS_2026-11-04.md` | Références de chemins actualisées |
| `docs/AUTOMATISATION_PLATS.md` | Références de chemins actualisées |
| `docs/BUREAU_AGENTS.md` | Références de chemins actualisées |
| `docs/HARMONISATION_SAUCES_EPICES_2026-11-04.md` | Références de chemins actualisées |
| `docs/HISTORIQUE_ACHATS.md` | Références de chemins actualisées |
| `docs/IMAGES_ITEMS.md` | Références de chemins actualisées |
| `docs/IMAGES_PLATS.md` | Références de chemins actualisées |
| `docs/IMAGE_CREDITS.md` | Références de chemins actualisées |
| `docs/PROPOSITIONS_PRODUITS_2026-11-05.md` | Références de chemins actualisées |
| `docs/VERSION_FAMILLE.md` | Références de chemins actualisées |
| `docs/bureau/assets/README.md` | Références de chemins actualisées |
| `index.html` | Chemins script/link et trois marqueurs de version v929 |
| `js/admin/catalog-product-admin.js` | Références et commentaires de chemins |
| `js/catalog/catalog-quantities.js` | Références et commentaires de chemins |
| `js/catalog/catalog.js` | Références et commentaires de chemins |
| `js/catalog/dish-added-marker.js` | Références et commentaires de chemins |
| `js/catalog/dish-local-images.js` | Références et commentaires de chemins ; version globale v929 |
| `js/catalog/dishes-ui.js` | Références et commentaires de chemins |
| `js/catalog/missing-products-dishes.js` | Références et commentaires de chemins |
| `js/catalog/missing-products-fixes.js` | Références et commentaires de chemins |
| `js/catalog/missing-products-modern.js` | Références et commentaires de chemins |
| `js/catalog/purchase-intelligence.js` | Références et commentaires de chemins |
| `js/catalog/repurchase-soon.js` | Références et commentaires de chemins |
| `js/core/app.js` | Références et commentaires de chemins |
| `js/core/missing-requests-store.js` | Références et commentaires de chemins |
| `js/core/runtime-features.js` | Références et commentaires de chemins |
| `js/family/family-service.js` | Références et commentaires de chemins |
| `js/ui/error-center.js` | Références et commentaires de chemins |
| `js/ui/settings-ui.js` | Références et commentaires de chemins |
| `scripts/bureau_agent.py` | Chemins complets des propriétaires, parcours de js/ et css/, résolution des imports CSS pour les révisions |
| `scripts/integrate_dish.py` | Chemins des propriétaires lus/écrits et captures de leurs URL ; aucune génération exécutée |
| `scripts/integrate_dish_openai.py` | Chemins des propriétaires lus/écrits et captures de leurs URL ; aucune génération exécutée |
| `scripts/integrate_product_openai.py` | Chemins des propriétaires lus/écrits et captures de leurs URL ; aucune génération exécutée |
| `scripts/manage_product_catalog.py` | Chemins des propriétaires lus/écrits et captures de leurs URL ; aucune génération exécutée |
| `sw.js` | Chemins du précache et des prédicats ; cache v929 ; résolution des anciennes URL des pages encore ouvertes |
| `tests/ajouts-valides-12.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/ajouts-valides-13.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/ajouts-valides-15.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/app-responsibility-extraction.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/asset-graph.test.mjs` | Chemins des fichiers et des assertions uniquement ; résolution relative des imports CSS |
| `tests/auto-update-before-unlock.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/beer-items.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/bolognaise-category.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/bureau.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-admin-dish-delete.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-category-render-reuse.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-entry-contract.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-first-paint-shell.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-mode-swipe.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-navigation-latency.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-ordering.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-persistent-grid.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-popup-v625.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-quantities-events.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-search-performance.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-search-request.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/catalog-style-readiness.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/cereales-lion.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/confitures-parfums.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/core-invariants.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/courses-text.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/courses-text.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/css-cleanup.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/deferred-catalog-startup.test.mjs` | Chemins des fichiers et des assertions uniquement ; URL du fond relative à css/ |
| `tests/dish-added-marker.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/dish-card-focus.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/dish-image-loading.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/dish-ingredients-sans-huile.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/dish-integrator-structure.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/dish-notes-shared.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/enfant-gouters.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/epicerie-emballages.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/epicerie-webp-edges.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/error-center-loading.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-admin.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-auto-update.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-list-sync.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-request-notifications.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-service.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/family-settings.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/favorites-manual-origin.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/frais-harmonisation-v720.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/fruits-legumes-v736.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/fruits-secs-sachets.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/fruits-uncropped-v733.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/haptics.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/home-assistant-client.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/hygiene-images-v719.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/image-loading-pipeline.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/integration-versioning.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-change-events.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-measured-quantity.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-quantities.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-removal-intent.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-render-reuse.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/list-render-version.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/login-access.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/login-family-resume.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/login-stability.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/login-version.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/missing-products-completion.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/missing-requests-ha-sync.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/missing-requests-store.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/multi-device-notifications.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/notifications-list-isolation.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/offline-list-add.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/offline-shell.test.mjs` | Chemins des fichiers et des assertions uniquement ; résolution relative des imports CSS |
| `tests/openai-cancellation.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/openai-products.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/openai-reconstruction-status.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/openai-success-reconciliation.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/p1-observer-completion.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/petit-dej-snacks-v716.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/pname-descenders.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/preference-popups.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/preferences-service.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/product-image-scale-cache-version.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/product-images-no-atlas.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/product-visual-dimensions.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/purchase-intelligence-events.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/quantities.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/recipe-cumulative-quantities.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/recipe-shopping-amounts.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/reprise-contours-v732.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/repurchase-row-reuse.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/retouches-produits-v734.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/sauces-epices-harmonisation-v741.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/security-viewport-reset.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/settings-technical-routing.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/settings-type-scale.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/settings-ui-events.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/sheet-scroll-edge.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/startup-shell.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/ui-module-boundaries.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/ui-observer-events.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/version-courte.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/viandes-poissons-visuals.test.mjs` | Chemins des fichiers et des assertions uniquement |
| `tests/yaourts-parfums.test.mjs` | Chemins des fichiers et des assertions uniquement |

Les trois nouveaux fichiers de documentation sont `docs/REORGANISATION.md`, `docs/REORGANISATION_ARBRES.txt` et `docs/REORGANISATION_INVENTAIRE.json` : rapport, arborescences et inventaire vérifiable. Les captures et scripts de contrôle ponctuels restent dans le dossier local `refactor-evidence-v929`, hors dépôt applicatif.

## Validation automatique

- `bash scripts/validate_repo.sh` tenté : Bash n'est pas installé dans cet environnement Windows. Le parcours syntaxe JS et suite Node a été exécuté avec PowerShell : `node --check` sur les fichiers JS suivis, puis `node --test --test-reporter=tap tests/*.test.mjs`.
- Référence v928 : **536 tests, 534 réussis, 2 en échec**. Après réorganisation v929 : **536 tests, 534 réussis, les mêmes 2 en échec**. Les deux tests dépendent du codec natif `libwebp`, introuvable sur cette machine. Ni leurs assertions ni le code du codec ne sont changés pour les contourner.
- Lors du premier passage, `python3` était également indisponible sous ce nom : le Python déjà installé a été exposé sous ce nom dans le dossier d'outillage local, sans changement du dépôt ni installation de dépendance. Le mode UTF-8 de Python est activé pour préserver les caractères français dans les sous-processus Windows.
- Référence finale v928 : la [CI Linux existante](https://github.com/fabien95430/Dashboard-course/actions/runs/47581972950) a exécuté exactement `bash scripts/validate_repo.sh` : **536/536**, zéro échec. Les journaux du job `145868241404` ont été contrôlés.
- La CI Linux de la PR doit exécuter le validateur inchangé sur le commit final. Son résultat est consigné dans la description de la PR après sa création, sans second commit.
- **2 867 occurrences d'assertions conservées**. Après inversion des chemins, seuls trois fichiers de tests nécessitent une adaptation supplémentaire de résolution : imports CSS dans `asset-graph.test.mjs` et `offline-shell.test.mjs`, URL relative du fond dans `deferred-catalog-startup.test.mjs`. Aucune garantie supprimée, aucun test désactivé.
- Graphe statique/runtime JS-CSS équivalent après application de la table des déplacements : mêmes arêtes, donc aucun cycle introduit. Aucun fichier manquant dans ce graphe.
- 40 ressources du `SHELL`, toutes présentes ; 34 références locales du HTML, toutes présentes. Les chemins construits restent documentés dans [ASSET_GRAPH.md](ASSET_GRAPH.md).
- Versionnement du Bureau exécuté sur une copie temporaire : révisions des modules imbriqués et de l'import CSS correctement actualisées, sans publication.
- Scripts Python analysés, chemins de fichiers contrôlés, captures d'URL des intégrateurs vérifiées. Workflows d'intégration et de photos actualisés uniquement pour les chemins ; permissions et déclencheurs conservés. Aucun workflow de génération ou d'écriture sur `main` déclenché par cette intervention.
- `git diff --check` : réussi.

## Validation navigateur et visuelle

Captures réelles de Chrome, avec les fichiers de l'application, locales, sans image générée. Connexion administrateur de test : réponses Supabase simulées ; coffre créé par le code réel. Aucun compte réel ni donnée utilisateur utilisé.

70 captures avant et 70 après : connexion, liste vide, liste remplie, Produits, Plats, fiche de plat, Réglages, préférences, Familles et Bureau. Dimensions CSS : **375×812, 390×844, 393×852, 402×874, 428×926, 430×932, 440×956**, couvrant notamment les écrans iPhone 12 mini/12 et iPhone 17 Pro/Pro Max. Échelle de rendu 1, même Chrome, mêmes données, locale et conditions de rendu. Ce sont des simulations de dimensions d'écran, pas une validation sur appareil physique.

Les captures brutes conservent les versions réelles. Une seconde capture normalise uniquement le texte et `data-label` du badge de version dans le navigateur de test et place la navigation au repos via son API existante. Cette normalisation n'est jamais enregistrée dans le code applicatif. Les positions, dimensions, polices, couleurs, bordures et espacements des éléments visibles sont également mesurés.

- Comparaison brute : **31/70 captures strictement identiques pixel à pixel**.
- Comparaison avec badge normalisé : **46/70 captures strictement identiques pixel à pixel**.
- Mesures géométriques et styles calculés : **67/70 états identiques**. Détails et différences résiduelles dans `refactor-evidence-v929/geometry-comparison.json` et `normalized-visual-comparison.json`.
- Aucune erreur JavaScript ni 404 de ressource applicative dans les parcours visuels. Un message CSP préexistant indique que `frame-ancestors` est ignoré dans une balise meta ; il n'est pas corrigé ici.
- `tests/browser-login.cjs` : cinq dimensions de connexion et simulation de clavier, réussis avant/après v928/v929.
- `tests/browser-quantities.cjs` : les neuf scénarios passent avant/après v928/v929 (portions, cumul manuel/recettes, annulation et conservation après rechargement). Le dernier commit de main a remplacé l'ancien accès au bouton `#demoBtn`.
- `tests/browser-sync-quantities.cjs` : douze scénarios passent avant/après (Home Assistant et Supabase simulés, concurrence entre appareils, migration des notes et quantités, isolation famille, favoris manuels et reprise hors ligne).

La galerie locale `refactor-evidence-v929/gallery.html` donne accès à toutes les captures avant/après et aux différences. Les fichiers PNG sont les captures du navigateur ; les images de différence sont des calculs de pixels, pas des captures supplémentaires.

## Migration du cache et données conservées

Tests avec de vrais Service Workers Chrome, un serveur local alternant les arbres v928 et v929, et des contextes de navigateur isolés :

| Cas | Résultat |
| --- | --- |
| Nouveau précache | Réussi : 40 ressources, puis ouverture de l'application |
| Ancien cache, avant déverrouillage | Réussi : activation v929, reprise et déverrouillage |
| Ancien cache, après déverrouillage | Réussi : les 32 anciennes URL JS/CSS répondent après activation grâce au résolveur |
| Hors ligne après installation complète | Réussi pour les 40 ressources précachées |
| Fermeture de page et réouverture dans le même contexte | Réussi ; coffre chiffré toujours déverrouillable |
| Conservation des données de test | Coffre inchangé, compte, préférences, liste, achats et sentinelle de session conservés |
| Interruption pendant le précache | **Échec bloquant** : HTML v929 conservé dans l'ancien cache, nouveau module indisponible hors ligne |
| Retour du réseau après interruption | Réussi : installation achevée, données conservées et coffre déverrouillé |

Reproduction du blocage : installer v928, publier v929 sur le serveur local, répondre 503 à `js/catalog/catalog.js` pendant l'installation, laisser l'ancien worker récupérer le nouveau `index.html`, puis couper le réseau. Le HTML annonce v929 mais `js/catalog/catalog.js?v=929` est indisponible. Le résolveur de v929 ne peut pas aider avant son activation. Le code de rafraîchissement de l'ancien worker préexistait ; son changement de comportement dépasse la réorganisation de chemins autorisée.

Le résolveur d'anciennes URL a été ajouté après avoir observé 32 réponses 404 sans lui. Il dérive les destinations du `SHELL`, restreint les anciennes adresses à la racine de la portée enregistrée et utilise les réponses du précache courant. Il ne duplique pas les modules et ne touche ni au coffre ni au stockage utilisateur.

Un 404 automatique de `/favicon.ico` peut apparaître sur la page auxiliaire de contrôle du cache ; il ne concerne pas les ressources déclarées de l'application. Les réponses 503 du scénario interrompu sont injectées volontairement.

## Limites, risques résiduels et verdict

**Réserve technique maintenue : NO-GO sans acceptation du risque.** Le risque d'installation interrompue est reproduit. Le propriétaire a donné son feu vert pour main après avoir reçu cette réserve ; cela autorise la publication mais ne transforme pas le scénario en réussite. Une connexion réseau doit rester disponible jusqu'à la fin de la mise à jour. La correction générale de la transition devra faire l'objet d'une intervention dédiée ; aucune donnée utilisateur n'est effacée pour contourner ce problème.

Non validés physiquement : Safari/WebKit sur iPhone, PWA installée, safe areas matérielles et clavier iOS réel, Face ID/biométrie, notifications push sur appareil. Les captures Familles/Bureau utilisent un service simulé ; OAuth, WebSocket Home Assistant et isolation Supabase en production n'ont pas fait l'objet de connexions réelles. Leurs modules et garanties existantes sont conservés. La fermeture testée est celle d'une page, pas un arrêt du système iOS.

Les différences de pixels résiduelles sont détaillées dans les preuves ; une identité visuelle absolue ne doit pas être déduite des seules mesures de géométrie. Les règles CSS et les images sont inchangées hors chemins.

Le premier passage présente deux différences importantes dans le rendu des photos de fiches en 428×926 et 430×932. Un second passage ciblé de 20 captures avant et 20 après, sans changement applicatif, retrouve ces deux fiches strictement identiques pixel à pixel. Il confirme la même source WebP de 1200×867 et les mêmes styles, sans filtre ni transformation. Les premières différences de photos ne sont donc pas reproductibles. Les autres écarts du premier passage portent principalement sur la navigation Liquid Glass, plus quelques pixels isolés de texte. Les trois écarts de géométrie portent uniquement sur des images en bord inférieur de la liste remplie ; les captures de ces listes sont identiques. Les preuves initiales et répétées sont conservées séparément (`normalized-repeat-visual-comparison.json`).

## Retour arrière

Avant fusion : conserver ou fermer la PR laisse main inchangée. Après publication autorisée, consulter le commit de fusion de la PR #128 pour identifier le changement à inverser.

Après publication : créer une branche de retour arrière depuis le `main` courant, appliquer l'inverse du commit de réorganisation, puis incrémenter la version au-delà de la dernière version publiée. Revalider la migration inverse, notamment les pages encore ouvertes demandant des chemins sous `js/` et `css/`, et ouvrir une PR de retour arrière. Ne pas simplement redéployer un ancien numéro de cache, réinitialiser `main`, vider le stockage utilisateur ou supprimer le coffre. Ne fusionner qu'après validation et autorisation explicite.
