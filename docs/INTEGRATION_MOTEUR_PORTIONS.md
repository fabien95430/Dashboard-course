# Intégration du moteur de portions — v977

## Périmètre et provenance

Candidat `Candidat_moteur_portions_v973_consolide.zip`, base `ac80742dee79b99f3cca8f17b9759087f0f71db5` (v973). Intégration sur `563de2d8cfc73b70e311171890461f7bba5ecb3c` (main v976), branche `fix/moteur-portions-recettes`.

Les trois commits intermédiaires retirent puis réintroduisent Mayomix, passent son affichage de Pot à Bouteille et remplacent son visuel. Ces évolutions et leurs empreintes sont conservées. Aucun nouvel audit culinaire, visuel ou appel OpenAI n'a été effectué.

Le candidat a été appliqué dans un worktree de sa base exacte : les contrôles de HEAD, blobs et empreintes FNV sont restés actifs (`dc365cd5`, `922aa1d4`). Résultat local : **21 114 assertions**, 4 836 calculs de portions, 4 307 résultats identiques, 529 modifiés ou nouveaux, 1 728 combinaisons de cumul. Le diff contrôlé a ensuite été reporté sur main récente, sans commit intermédiaire.

## Fichiers modifiés

- `js/catalog/catalog-quantities.js` : moteur et données du candidat, profils par préparation, ail, conserves, riz, personnalisations historiques.
- `js/catalog/dishes-ui.js` : ingrédients et édition des références, vérification du riz avant ajout.
- `scripts/integrate_dish.py`, `AGENTS.md` : rendement et consignes pour les futures recettes, sans exécuter de génération payante.
- `index.html`, `js/catalog/catalog.js`, `js/catalog/dish-local-images.js`, `js/ui/app-ui.js`, `sw.js` : version v977, URLs cohérentes, cache et nouveautés.
- `tests/culinary-portions-v974.test.mjs` : test permanent fourni, nom conservé pour sa provenance.
- `tests/recipe-cumulative-quantities.test.mjs` : tarte entière, 200 + 600 = 800 g, avec contrôle de la pâte.
- `tests/preference-popups.test.mjs`, `tests/settings-type-scale.test.mjs` : libellés de référence et rendement dynamique au lieu de deux personnes universelles ; autres invariants conservés.
- `tests/browser-quantities.cjs`, `tests/browser-sync-quantities.cjs` : scénarios supplémentaires et initialisation de la carte Nouveautés comme déjà lue dans les fixtures de quantités.
- Ce rapport.

## Ajustements et anomalies constatées

Le moteur, l'interface et le générateur correspondent au candidat vérifié, hormis le maintien du mode Bouteille de Mayomix et la suppression d'un espace final. Aucune réécriture du moteur.

Le candidat actualisait l'URL `app-ui.js` dans la page et le service worker, mais oubliait sa voie de chargement différé dans `catalog.js`. La validation complète a détecté ce désaccord : les deux voies utilisent maintenant v977. La v974 du candidat étant déjà occupée sur main, les marqueurs et URLs ont été adaptés à v977.

Deux tests de texte supplémentaires supposaient encore une référence universelle de deux personnes. Ils vérifient désormais explicitement le libellé de référence et le rendement dynamique, y compris la mention d'ancienne base. Aucun test ni invariant supprimé. L'évolution du test de tarte correspond au comportement demandé, pas à une tolérance accrue.

Les premiers essais navigateur ont rencontré l'absence du navigateur Playwright puis la carte Nouveautés qui interceptait les clics. Chromium a été installé hors dépôt et les fixtures isolées marquent la version courante comme lue. Le nouveau scénario ail vérifie le badge existant « 1 » et le besoin « env. 2 gousses ». Les premiers nouveaux scénarios famille lisaient l'autre session avant réception des événements : ils attendent désormais les notes sur les deux sessions avant la prochaine modification, et la quantité attendue après propagation. Le rechargement famille ferme aussi la demande de nom d'appareil, comme la fixture d'ouverture existante. Les assertions métier restent identiques.

## Validation

- `bash scripts/validate_repo.sh` : **613 tests réussis, 0 échec**, contrôles de syntaxe JavaScript compris ; les nouveaux tests du candidat et le générateur simulé font partie de cette suite.
- `node tests/browser-quantities.cjs` : **14 scénarios réussis**, incluant les neuf scénarios existants, mobile et tablette ; ajout double, partiel, cumuls, favoris, annulations et rechargement.
- `BROWSER_CHANNEL=chromium node tests/browser-sync-quantities.cjs` : **16 scénarios réussis, 0 échec**, HA et famille simulés sur deux sessions, notes historiques, ajouts concurrents, conservation du manuel, cumuls ail/conserves et rechargement hors ligne.
- `QA_EDITOR_ONLY=1 node tests/browser-quantities.cjs` : **1 scénario réussi** avec l’éditeur visible, enregistrement, rechargement, ancienne base et réinitialisation.
- Contrôle du diff et des sources : moteur, interface, générateur et consignes comparés au candidat appliqué ; seules les différences annoncées ci-dessus subsistent. Empreinte du visuel Mayomix et cache des visuels conservés.

Les tests navigateur ont utilisé Chromium Playwright en mode headless, avec `PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers`. Le passage complet de synchronisation et le scénario ciblé d’éditeur ont été rejoués après correction des fixtures ; aucun échec ne reste ouvert dans les validations exécutées.

Les transports HA et Supabase sont simulés localement. Aucun compte réel, secret ou article de production utilisé. Aucune modification du schéma ou des données Supabase. Les modules de connexion, OAuth, WebSocket, coffre, verrouillage, biométrie, service famille et CSS restent inchangés.

## Risques résiduels et points pour Claude

- Rejouer sur HA et Supabase réels avec des listes isolées, notamment la substitution concurrente de riz entre appareils, les sélections historiques et l'état partagé indisponible. Les scénarios locaux ne constituent pas une validation des services réels.
- Contrôler sur iPhone/PWA réels : migration du cache depuis v976, safe areas, clavier, verrouillage et biométrie. Chromium mobile et les tests statiques ne remplacent pas Safari iOS.
- Les personnalisations restent dans leur stockage existant ; les contributions partagées sont préservées. Aucune nouvelle synchronisation des préférences de recettes entre appareils n'est ajoutée.
- Les formats d'achat et dix gousses par tête sont indicatifs. Les autres pâtes restent volontairement bloquées dans le générateur jusqu'à validation de leur unité, comme prévu par le candidat. Les arbitrages culinaires différés du README restent différés.
- Vérifier le diff final, les résultats CI et les trois marqueurs v977 avant toute fusion. PR en brouillon uniquement ; aucune publication sur main autorisée.
