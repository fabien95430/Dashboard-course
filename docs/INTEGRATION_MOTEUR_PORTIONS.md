# Intégration du moteur de portions — v977, correctifs v978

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


## Contre-audit de Claude — correctifs v978

Base vérifiée : HEAD local et distant `0c2a4d8ace8c7d6922fe5d2a036cc0026068cf2e`, branche existante propre. `AGENTS.md` relu intégralement avant modification. Un seul commit supplémentaire demandé ; PR #147 maintenue en brouillon. Aucune modification du schéma, des données de production, de l’architecture ou de la direction artistique. Aucun appel OpenAI.

| Anomalie | État | Correction et preuve |
| --- | --- | --- |
| A1 — Personnalisations collectives | Corrigée et testée ; garantie contre les anciens clients différée en A5 | Ajout de `courses-dish-collective-overrides-v1` à `PREFERENCE_KEYS` et relecture dans `courses:account-changed`. Sauvegarde, récupération, reset, isolation et changement de famille testés. Un échec de récupération garde les données locales. Les réponses et envois tardifs sont interrompus si le compte a changé. Le nouveau client relit le JSON distant et ne remplace que les clés modifiées localement, en conservant les clés inconnues. |
| A2 — Ail de secours | Corrigée et testée | `NEED_PER_PERSON.Ail` vaut `0.05` tête. Tests d’ajout à une recette proportionnelle et à une préparation collective, personnalisation et conservation des contributions historiques. |
| A3 — Conserves ajoutées | Corrigée et testée | Les ingrédients ajoutés utilisent le poids net de référence de l’éditeur dans les deux modes. Seuls les besoins natifs des profils sont convertis depuis l’égoutté. Les valeurs personnalisées ne subissent pas de seconde conversion ; les valeurs et notes déjà enregistrées ne sont pas migrées. Tests sur pois chiches, haricots rouges et maïs. |
| A4 — Riz concurrent | Étudiée et testée ; correction atomique différée | Deux sessions ayant franchi le contrôle avant l’événement distant écrivent effectivement deux riz pour le même risotto (200 g de riz long personnalisé et 140 g d’arborio). Le scénario conserve une unité manuelle d’arborio et les 500 g de riz long d’un autre plat. Aucun retrait automatique du riz manuel ou d’un autre plat. |
| A5 — Coexistence v976/v977 | Risque reproduit ; protection complète différée | Les deux versions ont exactement le même service famille (`40e056d95e7c51ae74be4eca26dea5ba03c12cf4`). Leur envoi remplace `preferences.donnees` avec les seules clés connues. Un test rejoue les constantes et la fonction d’envoi originales (fixture issue de v976, indépendante de l’historique Git) et constate la disparition de la clé collective. Une garantie exige une fusion atomique côté serveur, ou l’arrêt des anciens clients avant emploi des nouveaux réglages. Aucun correctif côté serveur effectué faute d’autorisation ; la nouvelle lecture/fusion client réduit les écrasements mais ne constitue pas une transaction. |
| A6 — Génération future | Corrigée et testée par mocks | Unités sensibles obligatoires dans `need_units` : ail en têtes, conserves en g égouttés. Refus des unités absentes/incorrectes, booléens, NaN, infinis, valeurs non positives et précisions ambiguës au-delà du centième. Pas de nouveau plafond culinaire : une grande quantité explicitement unitaire est acceptée. Limite de six personnes et une pâte brisée par préparation conservée. Aucun appel réseau/API. |
| A7 — Message utilisateur | Corrigée et testée | Codes et messages distincts `rice-conflict` et `list-unavailable`. Le préflight UI et l’écriture utilisent la même sélection réelle et le même diagnostic. Tests navigateur des deux messages, fiche maintenue ouverte, puis ajout normal. |

### Limites nécessitant une décision avant fusion

A4 : les deux appareils peuvent lire un état compatible puis écrire chacun un riz différent avant réception de l’événement distant. La relecture côté navigateur, même répétée, ne ferme pas cette fenêtre. Une suppression réparatrice aveugle risquerait de toucher le manuel ou un autre plat. Une garantie demanderait une opération commune atomique côté HA et côté famille, hors du correctif minimal autorisé. Le risque reste explicite ; ne pas présenter A4 comme corrigée.

A5 : le code livré ne peut pas changer un client v976/v977 déjà en mémoire ou hors ligne. Une sauvegarde client supplémentaire ou une double copie dans le JSON partagé ne protège pas contre tous les envois des anciens clients. Ne pas considérer la coexistence comme sûre tant que la protection serveur ou la fin de cette coexistence n’a pas été validée. Cette limite concerne aussi la coexistence avec v978. Aucune personnalisation n’est effacée volontairement par le correctif.

### Validation de cette intervention

- Tests ciblés pendant les corrections : moteur, service famille, isolation, cache et générateur simulé ; aucun test existant supprimé ou affaibli.
- Validation complète finale : `bash scripts/validate_repo.sh` : **622 tests réussis, 0 échec**, contrôles de syntaxe compris. Le script complet n’a été exécuté qu’une fois pour cette intervention.
- Navigateur quantités : **14 scénarios couverts avec succès**, dont les deux diagnostics A7 et l’éditeur. Premier passage : 12 réussis puis attente UI bloquée sur l’annulation ; relance limitée aux deux workflows concernés : 2 réussis après attente explicite de la carte `is-added` (assertion renforcée).
- Navigateur synchronisation : **18 scénarios couverts**, dont la reproduction du risque A4. Premier passage : 17 réussis, 1 bloqué dans la fixture de navigation A4. A4 a été relancé seul (`QA_CHECK_PREFIX=A4 QA_HA_ONLY=1`) et a réussi après ouverture de la fiche par son événement propriétaire, indépendante des animations de navigation, avec une personnalisation réellement distincte de la base. Il atteste le défaut concurrent, pas sa résolution.
- Les scénarios prouvant A4 et A5 sont des reproductions de risques différés, et non des preuves de correction. Les résultats distinguent ces deux cas.
- HA et Supabase réels non testés ; tous les transports et comptes sont simulés localement. Pas de polling ajouté : les mécanismes et événements existants sont conservés.

Fichiers du correctif : `AGENTS.md`, `index.html`, `js/catalog/catalog-quantities.js`, `js/catalog/catalog.js`, `js/catalog/dish-local-images.js`, `js/catalog/dishes-ui.js`, `js/family/family-service.js`, `scripts/integrate_dish.py`, `sw.js`, `tests/browser-quantities.cjs`, `tests/browser-sync-quantities.cjs`, `tests/portions-counter-audit.test.mjs`, `tests/fixtures/family-preferences-v976.json`, et ce rapport. Cache et trois marqueurs globaux passés à v978 ; URLs des seuls modules modifiés alignées. Les nouveautés v977 restent disponibles ; aucun nouvel écran ni visuel.

À vérifier par Claude : les diagnostics A7, les sauvegardes et changements de famille A1, les unités explicites A6 ; décider d’une protection serveur pour A5 et d’une transaction commune pour A4 avant d’annoncer ces garanties. Rejouer séparément les vérifications réelles HA/Supabase et iOS déjà mentionnées plus haut. Aucune fusion ou publication sur main autorisée.
