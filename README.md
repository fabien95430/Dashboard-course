# Mes Courses

Application de liste de courses pensée pour l’iPhone, avec catalogue illustré, recettes et partage des listes au sein d’un foyer.

**[Ouvrir l’application Mes Courses](https://fabien95430.github.io/Dashboard-course/)**

## L’application

| Espace | Fonctionnalités |
| --- | --- |
| **Ma liste** | Consulter les courses, rechercher un article, gérer les quantités, réorganiser la liste, valider un achat (avec possibilité d’annuler) et supprimer un produit en le glissant vers la gauche. |
| **Catalogue** | Parcourir les produits par catégories, rechercher, consulter les visuels et ajouter des articles à la liste. |
| **Plats** | Depuis le Catalogue, parcourir les recettes, consulter leurs ingrédients, ajuster les portions et ajouter les quantités nécessaires à la liste. |
| **Réglages** | Gérer l’affichage, le tri, les préférences, les notifications, les recettes personnalisées et les fonctions propres à chaque compte. |

Les produits utilisent des visuels WebP individuels. Le catalogue de référence est défini dans `js/catalog/catalog.js` ; les fiches et cartes de plats disposent de leurs propres visuels.

## Comptes et listes partagées

- **Administrateur** : liste reliée à Home Assistant, avec mises à jour événementielles. La liste choisie dans Réglages est prioritaire ; sans choix, la liste `todo.url` si elle existe ; viennent ensuite la liste mémorisée, `todo.courses`, puis une autre liste `todo.*` disponible.
- **Familles** : chaque foyer possède sa propre liste, partagée en temps réel entre ses téléphones via Supabase, sans utiliser le Home Assistant de l’administrateur.
- **Mode test** : permet d’essayer l’application sans Home Assistant, avec des données conservées localement dans le navigateur.

## Fonctionnalités complémentaires

- **Historique des achats** : enregistrement des achats confirmés, estimation des habitudes de consommation et suggestions « À racheter » dans les Favoris du Catalogue, sans ajout automatique.
- **Recettes personnalisables** : adaptation des ingrédients et des quantités, sans modifier la recette de base pour tous les foyers.
- **Demandes de catalogue** : signaler les produits ou les plats manquants et suivre leur intégration.
- **Notifications** : gestion depuis les préférences, selon le type de compte et les appareils utilisés.
- **Familles (administrateur)** : suivi des foyers, appareils, demandes, statistiques d’achats et personnalisations.
- **Idées et corrections / Bureau des agents** : réception des retours des familles, suivi des traitements et validation des changements par l’administrateur avant publication.

## Installation et utilisation

1. Ouvrir [Mes Courses](https://fabien95430.github.io/Dashboard-course/) dans le navigateur du téléphone.
2. Se connecter avec son compte administrateur ou son identifiant de famille, ou utiliser le mode test lorsqu’il est proposé.
3. Sur iPhone, ajouter le site à l’écran d’accueil pour profiter de l’affichage PWA adapté aux safe areas iOS.
4. Utiliser **Ma liste** pour les courses, **Catalogue** pour les produits et les plats, et **Réglages** pour les préférences.

## Architecture du projet

Les modules sont regroupés dans `js/core/`, `js/catalog/`, `js/family/`, `js/ui/` et `js/admin/`. Les feuilles de style se trouvent dans `css/`. Les ressources conservent leurs chemins historiques dans `www/` ; les icônes et fonds déjà utilisés par les installations PWA restent à la racine.

Les scripts de maintenance sont dans `scripts/`, les tests dans `tests/` et la documentation dans `docs/`. Le dossier `requests/` conserve les demandes en attente et traitées.

- **Interface** : HTML, CSS et JavaScript statiques, sans framework, publiés sur GitHub Pages.
- **Catalogue** : `js/catalog/catalog.js` constitue la source de référence des produits.
- **Liste administrateur** : `js/core/app.js` communique avec Home Assistant et se synchronise via WebSocket lors des événements pertinents, sans polling permanent.
- **Listes familiales** : `js/family/family-service.js` assure les échanges avec Supabase et la synchronisation en temps réel entre les appareils d’un foyer.
- **Recettes et quantités** : `js/catalog/dishes-ui.js` et `js/catalog/catalog-quantities.js`.
- **Application installable et cache** : `manifest.webmanifest` et `sw.js`.
- **Interface mobile** : affichage mobile-first et prise en compte des zones réservées d’iOS.

## Documentation technique

- [Version famille et administration](docs/VERSION_FAMILLE.md)
- [Historique intelligent des achats](docs/HISTORIQUE_ACHATS.md)
- [Bureau des agents](docs/BUREAU_AGENTS.md)
- [Règles des visuels produits](docs/IMAGES_ITEMS.md)
- [Règles des visuels de plats](docs/IMAGES_PLATS.md)
- [Organisation des modules](docs/ASSET_GRAPH.md)

## Développement et publication

Le dépôt `fabien95430/Dashboard-course` est la source de vérité. La version publiée par GitHub Pages provient de la branche `main`, à la racine du dépôt.

Validation du projet :

```sh
bash scripts/validate_repo.sh
```

Les tests unitaires peuvent également être exécutés avec `node --test tests/*.test.mjs`. Les règles de contribution et de modification sont détaillées dans [AGENTS.md](AGENTS.md).
