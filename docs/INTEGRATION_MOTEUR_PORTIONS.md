# Intégration du moteur de portions — finalisation v979

Les sections v977/v978 sont historiques. L’état de livraison courant figure dans « Finalisation v979 — A4 et A5 » et dans la procédure d’installation SQL.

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


## Finalisation v979 — A4 et A5

Base vérifiée : `c56ffac79f712ae92ccf0dc210bf64ffe0641862`, branche dédiée propre, main toujours v976. `AGENTS.md` relu intégralement. La v979 était disponible. Un seul commit supplémentaire pour cette intervention ; aucune publication sur main et aucune migration exécutée sur Supabase.

- **A4 : substitution reportée.** Risotto poulet et Sushis utilisent de nouveau le Riz long, 160 g pour deux personnes. Le bouillon et les oignons du risotto restent présents. Suppression du mapping de substitution, de la détection de riz historique, du préflight spécifique et de ses messages. Les personnalisations explicites, anciennes notes, contributions et articles ne sont pas migrés, renommés ou supprimés. Le générateur ne demande plus une substitution automatique. Les assertions portant sur les substitutions ont été remplacées par celles du comportement explicitement demandé, sans retirer les contrôles de conservation du manuel et des autres plats.
- **A5 : sécurisée pour v976/v977 et v979, sous réserve d’installer la migration préparée avant publication.** Le trigger de `supabase/10-preferences-collectives.sql` conserve la clé absente d’un envoi ancien. Il ne change aucune politique RLS, aucun droit ni aucune donnée existante et accepte les resets explicites. Le client fusionne les personnalisations plat par plat depuis la base connue, la copie locale et le serveur, puis utilise un UPDATE conditionnel sur la famille ET le JSON lu. Après collision, il relit et fusionne à nouveau (quatre tentatives bornées), sans nouvel upsert inconditionnel ni nouveau polling.
- **Hors ligne :** journal durable par famille, sauvegardé dès l’édition, conservant base, propositions, état distant et conflits. Une récupération ne remplace pas un changement local non acquitté. Les conflits du même plat restent explicitement à confirmer ; les autres recettes peuvent être synchronisées. Une copie de préversion sans base attestée reste récupérable, y compris un reset `{}`. Un changement de famille n’envoie pas l’ancien journal dans la nouvelle famille.

Installation, sauvegarde, vérifications et retour arrière : **[docs/PREFERENCES_COLLECTIVES.md](PREFERENCES_COLLECTIVES.md)**. Le retour arrière supprime uniquement les définitions du trigger/fonction ; il n’efface aucune préférence. Conserver le trigger est conseillé même en cas de retour à v976.

### Vérifications de cette intervention

- Tests ciblés Node : fusion de recettes différentes, écritures simultanées avec collision effective du CAS, envoi tardif v976, écriture v976 entre lecture et UPDATE, anciennes quiches personnalisées, reset, hors ligne/rechargement, édition pendant requête, changement de famille, isolation, conflit du même plat et première insertion concurrente.
- SDK Supabase embarqué : transport simulé, filtre conditionnel et famille vérifiés.
- PostgreSQL local : migration réexécutée sans erreur ; vrai upsert historique, resets chaîne et objet, rejet d’un CAS périmé, isolation RLS, droits inchangés et rollback sans modification des lignes. **Aucune exécution Supabase.**
- Validation complète finale : **637 tests réussis, 0 échec**, contrôles de syntaxe compris ; `bash scripts/validate_repo.sh` exécuté une seule fois pour cette intervention.
- Navigateurs : **14 scénarios de quantités et 18 scénarios de synchronisation réussis, 0 échec**, sur transports HA/famille simulés, sans relance complète. Le scénario A4 vérifie désormais le riz long commun aux deux appareils et la conservation du manuel/autre plat.

Limites : les services HA/Supabase et Safari/iOS réels restent non testés. La migration doit être autorisée et installée avant publication. Le trigger d’omission ne protège pas contre une préversion v978 qui transmettrait explicitement une ancienne valeur complète : vérifier qu’aucune préversion non publiée n’utilise une liste réelle, ou migrer ces appareils avant livraison en conservant leurs copies. Ne pas effacer de files d’attente hors ligne pour forcer une mise à jour. Aucun mécanisme côté client ne peut réparer une donnée déjà perdue avant la protection sans copie attestée.

Fichiers de production modifiés : quantités, interface des plats, service famille, consigne riz du générateur, marqueurs et URLs de cache v979. Fichiers ajoutés : migration SQL, procédure d’installation, tests de synchronisation collective, banc de test partagé et qualification PostgreSQL locale. Les modules OAuth, WebSocket, coffre, biométrie, liste HA, CSS et les visuels restent inchangés.

## Intégration de main (v980)

Main a reçu entre-temps la PR #148 (v977 : préférences d'affichage du compte en temps réel, `supabase/09-preferences.sql`). Elle est intégrée à la branche par un commit de fusion, sans réécriture d'historique :

- `js/family/family-service.js` : le chargement combine les contrôles d'erreur et la fusion plat par plat (#147) avec l'adoption directe des préférences d'affichage (#148). Le test « modification locale en attente » du temps réel ignore la clé collective, qui a son propre journal (sans cela, une copie collective non attestée bloquait toute mise à jour d'affichage). Les événements et relectures sont rattachés à la famille qui les a demandés ; l'abonnement est renouvelé si la famille change.
- `js/ui/app-ui.js` : les deux PR avaient ajouté une note « Nouveautés » sous la même clé 977 ; celle des portions passe sous 980.
- Migration renumérotée `supabase/10-preferences-collectives.sql` (contenu inchangé, déjà installée, non réexécutée).
- Version globale et cache : v980. Tests ajoutés : `tests/preferences-interactions-v980.test.mjs`.


## Références culinaires et décisions conservées

Les comparaisons ci-dessous ont été effectuées le 9 décembre 2026 et regroupent les décisions des lots v982 à v985. Elles remplacent les quatre rapports séparés retirés lors du nettoyage du dépôt. Les liens et arbitrages sont conservés ; aucune nouvelle consultation des sites ni modification de recette n’est effectuée à cette occasion. Les anciennes validations ponctuelles restent consultables dans l’historique Git.

Les quantités sont des choix culinaires pour deux personnes, pas des normes nutritionnelles ou des formats commerciaux. Ces lots ne constituent pas une double validation indépendante exhaustive de toutes les recettes. Le code courant de `js/catalog/catalog-quantities.js` et les ingrédients de `js/catalog/dishes-ui.js` restent les références d’implémentation. Les personnalisations et contributions historiques ne sont jamais réinterprétées automatiquement. Les portions enfants, les unités de pain, la substitution de riz et le doublon de saucisses restent des arbitrages distincts.

### v982 — proportions

#### 8 recettes ajustées (base de deux personnes)

| Recette | Ancienne → nouvelle quantité | Références consultées et comparaison |
| --- | --- | --- |
| Lasagnes bolognaise | Feuilles sèches 200 → 125 g | [750g, Chef Damien](https://www.750g.com/chef-damien-est-formel-si-vos-lasagnes-a-la-bolognaise-sont-seches-c-est-a-cause-de-cette-erreur-a44773.htm) : 250 g/4 ; [Journal des Femmes, lasagnes express](https://cuisine.journaldesfemmes.fr/recette/153075-lasagnes) : 250 g/4 (sèches ou fraîches). Les deux variantes utilisent de la béchamel ; [Panzani sans béchamel](https://www.panzani.fr/nos-recettes-conseils/nos-recettes/lasagnes-sans-bechamel) confirme la variante simplifiée mais compte les feuilles, pas leur poids. Conserver la variante existante et les sauces actuelles ; pas de substitution d'ingrédients. |
| Gratin de courgettes | Œufs 2 → 1 ; fromage râpé 80 → 50 g | [Four et Moulin](https://www.four-et-moulin.fr/legumes/groupeC/gratin-courgettes.html) : 2 œufs, 20 cl crème, 50 g fromage/4 ; [Ramentafaim](https://ramentafaim.fr/gratin-courgettes-grand-mere/) : 1 kg courgettes, 2 œufs, 20 cl crème, 100 g fromage/4. Garder 500 g de courgettes et 10 cl de crème. |
| Poulet paprika crème | Crème 80 → 100 ml | [Supertoinette](https://www.supertoinette.com/recette/12070/poulet-au-paprika-et-creme.html) et [Compagnie des Épices](https://www.bonnes-epices.fr/viandes/poulet-au-paprika/) : 20 cl/4. Les variantes divergent sur le bouillon et les oignons ; ne pas changer les autres ingrédients. |
| Gratin pommes de terre | Crème 100 → 150 ml | [Marmiton](https://www.marmiton.org/recettes/je-fais-ce-gratin-de-pommes-de-terre-depuis-10-ans-ca-me-fait-un-accompagnement-pour-toute-la-semaine-s4105425.html) : 25 cl pour 1 kg/4 ; [750g](https://www.750g.com/gratin-dauphinois-r64505.htm) : 40 cl pour 1 kg/4, pommes de terre précuites dans du lait. Compromis de 30 cl par kg pour la variante actuelle sans lait. |
| Tartiflette | Reblochon 200 → 225 g | [Syndicat du Reblochon](https://www.reblochon.fr/nos-recettes/tartiflette-reblochon-de-savoie/) : 1 fromage pour 1 kg pommes de terre/4 ; [Supertoinette](https://www.supertoinette.com/recette/11048/tartiflette-savoyarde-fondante.html) : 450 g/4. Référence commerciale déjà documentée de 450 g ; conserver les autres ingrédients. |
| Salade thon riz maïs | Riz long sec 140 → 120 g | [Supertoinette](https://www.supertoinette.com/recette/12526/salade-de-riz-au-thon-et-mais.html) : 250 g/4 ; [Les Foodies](https://www.lesfoodies.com/kekeli/recette/salade-de-riz-19) : 200 g/4. 120 g/2 proche du haut de la plage, pour la salade-repas. |
| Salade gésiers | Gésiers 200 → 150 g | [La Minute Gourmande](https://www.laminutegourmandeparis.com/post/recette-salade-gesiers) : 250 g/4 en entrée avec lardons ; [Maître CoQ](https://www.maitrecoq.fr/recette-par-volaille/recette-abats/salade-landaise-aux-gesiers-confits/) : 300 g/4. Retenir la valeur haute et garder le bacon de la variante maison. Les poids de gésiers sont ceux du produit de référence, non une nouvelle conversion égouttée. |
| Salade chèvre noix | Noix 50 → 20 g | [La Cuisine d'Annie](https://lacuisinedannie.20minutes.fr/recette-salade-de-roquette-au-chevre-et-aux-noix-1422.html) : 20 g/2 ; [Supertoinette](https://www.supertoinette.com/recette/4133/salade-de-chevre-chaud-aux-noix.html) : 25 g/4. Conserver le chèvre et la salade de la variante maison. |

#### Comparaisons sans modification

| Recette | Constat |
| --- | --- |
| Spaghetti carbonara | [750g](https://www.750g.com/spaghetti-a-la-carbonara-r203866.htm) : 400 g spaghetti, 4 œufs, 200 g lardons et 200 g parmesan/4 ; [Atelier des Chefs](https://www.atelierdeschefs.fr/recettes/29498/pates-a-la-carbonara/) : mêmes pâtes, 200 g pancetta, 5 jaunes + 1 blanc et pecorino/4. Variantes différentes, conserver le parmesan et les œufs actuels. |
| Croque-monsieur | [Courses U](https://www.coursesu.com/p/croque-monsieur/Recette_564.html) et [Elle à Table](https://www.elle.fr/Elle-a-Table/Recettes-de-cuisine/Croque-monsieur-2711932) : 8 tranches/4. Le pain de mie de l'appli reste stocké en grammes ; ne pas changer l'unité ni inventer un poids de tranche. |
| Saumon crème épinards | [Laura Gaucher](https://www.nutrition-dietetique.fr/recettes/riz-basmati-au-saumon-et-epinards-frais/) : 140 g riz, 2 pavés, 200 g épinards frais, 6 cl crème/2 (très proche de l'appli) ; [Moulinex](https://www.moulinex.fr/recette/detail/PRO/saumon-aux-epinards/232508) : 10 cl crème avec pommes de terre/2. Garder les quantités. |
| Moules frites | [750g](https://www.750g.com/moules-marinieres-avec-frites-r81564.htm) : 2,5 kg moules/4 ; [750g, autre recette](https://www.750g.com/moules-frites-r1689.htm) : 2 kg/4 ; [Marmiton/Laurent Mariotte](https://www.marmiton.org/chefs/laurent-mariotte-partage-sa-recette-des-moules-frites-pour-se-regaler-tout-le-week-end-a-petit-prix-s4048565.html) : 4 litres de moules et 600 g pommes de terre/4. Conserver 1 kg de moules et 400 g de frites surgelées/2 ; la préparation marinière est une variante à décider. Ne pas convertir litres/kg sans référence. |
| Gratin pommes de terre jambon | [iTerroir](https://www.iterroir.fr/cuisine/recettes/gratin-pommes-de-terre-jambon-a-l-ancienne) : 1 kg de pommes de terre, 20 cl crème + 20 cl lait/4 ; [750g, variante blanc de poulet](https://www.750g.com/gratin-de-pommes-de-terre-oignons-jambon-et-raclette-r84136.htm) : 40 cl de crème, 8 pommes de terre/4. Variantes non identiques, garder pour l'instant la base existante. |
| Poulet miel moutarde | [Doriane et ses Robots](https://www.doriane-et-ses-robots.com/recettes/140-poulet-miel-moutarde-noisettes-au-cookeo) : 100 ml crème/3 plus eau ; [Poulet du Gers](https://www.pouletdugers.com/cuisses-de-poulet-sauce-au-miel-et-moutarde) : 150 ml crème/2 avec fond de poulet, cuisses. Les 60 ml de l'appli restent compatibles avec une sauce légère ; pas de changement arbitraire. |
| Poulet teriyaki | [Hervé Cuisine](https://www.hervecuisine.com/recette/la-recette-super-simple-du-poulet-teriyaki/) : soja, miel, morceau de gingembre pour 2 ; [Chefclub](https://www.chefclub.tv/recettes/daily/fb924428-ccdd-4672-a01d-17e997b9cebc/poulet-sauce-teriyaki/) : sauce préparée et gingembre en poudre. Unités non comparables ; pas de changement de dosage sans références concordantes. |

### v983 — proportions

#### Ajustements

| Recette | Avant → après | Comparaison et décision |
| --- | --- | --- |
| Tacos bœuf | Galettes de blé : 2 → 4 | [Charal](https://www.charal.fr/recette/tacos-a-partager-au-boeuf-hache/) : 8 petites tortillas et 400 g de bœuf/4. [Bonduelle](https://www.bonduelle.fr/recette/r/classiques-tacos/frf0120) : 8 tortillas/4, garniture différente. Convention de deux tacos par personne, cohérente avec les fajitas ; ne pas assimiler aux grands wraps. |
| Boulettes sauce tomate | Chapelure : 40 → 25 g | [Cuisine et Vins de France](https://www.marieclaire.fr/cuisine/recette-de-boulettes-de-viande-sauce-tomate-facile,1511018.asp) : 40 g pour 500 g de viande/4, avec un œuf. [Croq'Kilos](https://www.croq-kilos.com/actus/recette-de-boulettes-de-boeuf-a-la-sauce-tomate) : 20 g pour 200 g de viande/2. [Grand Frais](https://www.grandfrais.com/recettes/boulettes-de-boeuf-napolitaines) : variante plus riche en chapelure (100 g pour 500 g de viande, 2 œufs/4). Retenir un ratio modéré de 10 % du poids de viande, sans changer l'œuf ni la sauce. |
| Boulettes riz | Chapelure : 40 → 25 g | Mêmes références de boulettes ; Croq'Kilos inclut du riz et Grand Frais le suggère en accompagnement. Même base de 250 g de viande, même liant, aucun coefficient enfant automatique. |
| Gratin pommes de terre jambon | Fromage râpé : 100 → 60 g | [ADMR Haute-Corse](https://www.admr2b.org/recette-gratin-de-pommes-de-terre-et-jambon/) : 120 g pour 1,2 kg de pommes de terre/4–6. [Popotam](https://popotam.fr/recettes/gratin-de-pommes-de-terre-au-jambon-et-a-la-creme) : 50 g pour 350 g de pommes de terre/2. Retenir 60 g pour 500 g de pommes de terre, entre les ratios ; ne pas changer les quantités de crème ou jambon sans meilleure convergence. |
| Gratin brocoli poulet | Fromage râpé : 80 → 50 g | [Supertoinette](https://www.supertoinette.com/recette/7008/gratin-de-brocolis-au-poulet.html) : 100 g de gruyère/4 avec béchamel. [Elle & Vire](https://www.elle-et-vire.com/fr/fr/recettes/gratin-cremeux-de-poulet-chou-fleur-et-brocoli/) : 75 g de fromage râpé/4, variante chou-fleur et lardons. Conserver 50 g pour deux et les autres ingrédients. |

#### Comparaisons sans correction

| Plat(s) | Quantités comparées et décision |
| --- | --- |
| Wrap poulet crudités | [Florette](https://florette.fr/recettes/wraps-poulet-crudites-3/) et [Cuisine et Vins de France](https://www.marieclaire.fr/cuisine/recette-de-wraps-au-houmous-crudites-et-restes-de-poulet,1514656.asp) : 4 grandes galettes/4. Garder deux wraps pour deux, contrairement aux petits tacos ; variantes de garniture. |
| Salade César | [Meilleur du Chef](https://www.meilleurduchef.com/fr/recette/salade-cesar.html) : 200 g de poulet cuit et 50 g de parmesan/2. [Plassiette](https://plassiette.com/recettes/salade-cesar-poulet) : 220 g de poulet, 30 g parmesan/2, sauce différente. Les 200 g et 40 g actuels sont plausibles, sans confondre poids cru et cuit. |
| Saumon riz brocoli ; Saumon brocoli | [Cuisine et Vins de France](https://www.marieclaire.fr/cuisine/recette-de-saumon-roti-au-citron-riz-et-brocoli,1522687.asp) : 500 g saumon, 250 g riz sec, 600 g brocoli/4. [Plassiette](https://plassiette.com/recettes/saumon-riz-brocolis) : 260 g saumon, 140 g riz, 240 g brocoli/2. Les portions actuelles restent proches ; ne pas créer un coefficient enfant. |
| Saucisses pommes de terre ; Poêlée pommes de terre saucisses | [Moulinex](https://www.moulinex.fr/recette/detail/PRO/saucisses-en-cocotte-et-pommes-de-terre/3231576) : 2 saucisses, 500 g pommes de terre/2, en cocotte avec coulis. [Popotam](https://popotam.fr/recettes/poelee-de-pommes-de-terre-et-saucisses) : 2 saucisses, 300 g pommes de terre, 1 oignon/2. Les deux fiches de l'application ont exactement les mêmes ingrédients et besoins. Garder les quantités et les deux identifiants ; une suppression nécessite une étude des favoris, notes historiques, personnalisation et références. |
| Riz au lait | [750g](https://www.750g.com/riz-au-lait-de-ma-grand-mere-r10024.htm) : 100 g riz rond/1 l lait/4 ; [Saveurs](https://www.saveurs-magazine.fr/recettes/riz-au-lait-a-la-vanille-la-recette-ultra-cremeuse/) : 120 g/1 l/4. Garder 60 g/500 ml. Le riz rond serait préférable au riz long pour la texture, mais substitution reportée comme pour risotto/sushis, aucune réinterprétation des notes. |

### v984 — proportions

#### Corrections retenues (pour deux personnes)

| Recette | Avant → après | Comparaison |
| --- | --- | --- |
| Pâtes pesto poulet | Pesto : 30 → 50 g | [Popotam](https://popotam.fr/recettes/pates-au-pesto-et-au-poulet) : 50 g de pesto pour 190 g de pâtes, 230 g de poulet/2 (fiche ingrédients, préparation pas encore disponible). [Cookpad](https://cookpad.com/fr/recettes/16929863) : 50 g de pesto, 140 g de pâtes, environ 200 g de poulet/2 avec légumes. [Supertoinette](https://www.supertoinette.com/recette/3812/pates-au-poulet-et-au-pesto.html) : 200 g de pesto et 500 g de pâtes/4 dans une variante très crémeuse. Retenir 50 g pour la recette actuelle. |
| Poulet parmesan tomate | Mozzarella : 125 → 75 g ; chapelure : 50 → 35 g | [Volailles fermières des Landes](https://volailleslandes.com/2024/07/16/poulet-parmigiana/) : mozzarella 150 g, chapelure 50 g/4. [Supertoinette](https://www.supertoinette.com/recette/10294/poulet-parmesan.html) : mozzarella 110 g, chapelure 90 g/4. [Moulinex](https://www.moulinex.fr/recette/detail/PRO/poulet-parmigiana/3258964) : mozzarella 250 g, chapelure 75 g/4. Les recettes ont des panures différentes ; retenir une variante modérée pour deux, sans changer l'escalope ou la sauce. Les ingrédients de panure absents ne sont pas ajoutés automatiquement. |
| Velouté carottes | Carottes : 500 → 300 g ; pommes de terre : 200 → 150 g | [Courses U](https://www.coursesu.com/veloute-carottes/Recette_0095.html) : 500 g de carottes/4 (sans pommes de terre). [Moulinex](https://www.moulinex.fr/recette/detail/PRO/veloute-carottes-pommes-de-terre/3279722) : 500 g de carottes, 300 g de pommes de terre/4. [iTerroir](https://www.iterroir.fr/cuisine/recettes/veloute-de-carottes) : 600 g de carottes/4, une pomme de terre. Retenir 300 + 150 g pour deux bols généreux, conserver la crème et l'oignon. Il s'agit d'une portion de velouté, pas d'une réduction automatique pour enfants. |

#### Comparaisons sans modification

| Recette | Conclusion |
| --- | --- |
| Steak tartare | [Supertoinette](https://www.supertoinette.com/recette/5260/tartare-de-boeuf-facon-bistrot.html) et [Boucherie Paupiette](https://www.boucheriepaupiette.fr/blog/tartare-paupiette-lyon) : 300 g de bœuf/2, échalotes proches des valeurs actuelles ; variantes d'assaisonnement et de jaunes. Maintenir les quantités. |
| Crevettes nouilles asiatiques | [Popotam](https://popotam.fr/recettes/nouilles-sautees-aux-crevettes-et-legumes) : nouilles 160 g, crevettes 200 g, carotte 160 g/2. [Cooking Julia](https://cookingjulia.com/nouilles-chinoises-aux-crevettes-et/) : nouilles 85 g et crevettes cuites 200 g/2 pour un repas léger. Garder 180 g de nouilles et les légumes actuels pour un plat principal. |
| Crème brûlée | [Courses U](https://www.coursesu.com/creme-brulee/Recette_439.html) : crème 500 ml, 6 jaunes, sucre 100 g/4, hors caramélisation. [Supertoinette](https://www.supertoinette.com/recette/12102/creme-brulee-vanille-facile.html) : crème 500 ml, 4 jaunes, sucre 80 g/4, hors cassonade. La base actuelle 250 ml/3 jaunes/50 g pour deux est dans la plage. |
| Purée carotte poulet | [Pani](https://monpani.com/recettes/puree-de-carottes-poulet) : carottes 400 g, pommes de terre 300 g, filets 250 g, beurre 20 g/2. [Moulinex](https://www.moulinex.fr/recette/detail/PRO/Pur%C3%A9e%2Bcarottes%2Bet%2Bpommes%2Bde%2Bterre/254776) : purée seule, 500 g de chaque légume, 40 g de beurre/4. Les valeurs 300 + 300 g de légumes et 200 g de poulet actuelles sont plausibles, pas de coefficient enfant. |
| Omelette jambon fromage | [Supertoinette](https://www.supertoinette.com/recette/4769/omelette-au-jambon-et-fromage.html) : 6 œufs, 2 tranches, 30 g d'emmental/2. [Elle & Vire](https://www.elle-et-vire.com/fr/fr/recettes/omelette-soufflee-aux-champignons/) : 4 œufs et 170 g de champignons/2, autre garniture. Garder 4 œufs, 150 g champignons et les autres quantités de la variante maison. |
| Bruschetta tomate mozzarella | [Terre vivante](https://www.terrevivante.org/contenu/bruschetta/) : deux tomates et une boule de mozzarella pour 1–2. [Cuisine et Vins de France](https://www.marieclaire.fr/cuisine/recette-facile-de-bruschettas-tomates-ail-et-mozzarella,1516988.asp) : une baguette, deux boules, trois tomates/4. Garder 120 g de pain, 125 g de mozzarella et 250 g de tomates/2. |
| Riz sauté poulet légumes | [Swissmilk](https://www.swissmilk.ch/fr/recettes-idees/recettes/LM201504_69_A/riz-saute-aux-legumes-et-au-poulet/) : 300 g de riz cru, 500 g poulet, 2 œufs/4. [Pimzi](https://pimzi.app/recettes/riz-saute-poulet-legumes) : 150 g de riz, 250 g de poulet, 2 œufs/2. Les bases actuelles sont plausibles. |
| Pâtes pesto mozzarella | [Alix Grousset](https://alixgrousset.com/recette-la-salade-de-pates-au-pesto/) : 200 g pâtes, 200 g tomates, 150 g mozzarella/2. [Barquette](https://www.barquette.app/recettes/salade-de-pates-au-pesto/) : 200 g pâtes, 250 g tomates, 125 g mozzarella/2. Pestos faits maison non directement comparables au poids du pot ; garder les quantités actuelles. |
| Chili con carne | [Lucie Costil](https://dieteticienne-angers.fr/chili-con-carne/) et [Houra](https://www.houra.fr/recettes/chili-con-carne-993690/) : 400 g viande, 400 g haricots, 400 g tomates/4. Les références ne décrivent pas toutes de façon identique le poids égoutté ; conserver la conversion v980 et le reste de la recette. |

### v985 — ingrédients

#### Corrections appliquées pour deux personnes

| Recette | Ajouts | Justification et références |
| --- | --- | --- |
| Poulet parmesan tomate | Farine 25 g ; Œufs 1 | [Volailles fermières des Landes](https://volailleslandes.com/2024/07/16/poulet-parmigiana/) : farine 50 g, un œuf pour quatre ; [Volailles Champenoises](https://www.volailleschampenoises.fr/recettes/poulet-parmigiana/) : farine, œuf et chapelure, panure en trois étapes. Un œuf entier pour deux est un arrondi pratique. |
| Riz poulet curry coco | Oignons jaunes 100 g | [Moulinex](https://www.moulinex.fr/recette/detail/PRO/riz-poulet-curry-coco/3258536) : un oignon, 250 g poulet, 150 g riz, 150 ml coco/2 ; [Journal des Femmes](https://cuisine.journaldesfemmes.fr/recette/353821-poulet-au-curry) : un oignon/2, variante avec légumes. Même référence que Poulet curry. |
| Crevettes curry coco | Oignons jaunes 50 g | [Elle à Table](https://www.elle.fr/Elle-a-Table/Recettes-de-cuisine/Crevettes-curry-coco-2027056) : un oignon/4 ; [750g](https://www.750g.com/crevettes-au-curry-et-lait-de-coco-r21112.htm) : oignon dans la sauce ; [Hervé Cuisine](https://www.hervecuisine.com/recette/recette-indienne-de-curry-de-crevettes-rapide-au-lait-de-coco/) : oignon dans le curry. Conserver la variante simple sans multiplier les épices. |
| Curry pois chiches | Oignons jaunes 80 g ; Ail 0,1 tête | [Futura](https://www.futura-sciences.com/sante/recettes/alimentation-vegetarien-curry-pois-chiches-epinards-lait-coco-350/) : un petit oignon et une gousse/2 ; [Ma Diète en Ligne](https://www.madietenligne.fr/recettes/curry-de-pois-chiches-au-lait-de-coco-servi-sur-un-lit-de-riz-basmati) : demi-oignon et une gousse/1. Retenir la variante douce : une gousse/2 selon la convention existante. |
| Couscous merguez | Bouillon cubes 10 g | [Socopa](https://www.socopa.fr/recettes/couscous-aux-merguez/) : cubes de bouillon et ras el-hanout ; [Moulinex](https://www.moulinex.fr/recette/detail/PRO/couscous-merguez/1005532) : un cube pour deux. Garder les légumes et portions existants. |
| Couscous poulet légumes | Oignons jaunes 100 g ; Bouillon cubes 10 g | [Moulinex](https://www.moulinex.fr/recette/detail/PRO/couscous/v1/recipes/123432) : 50 g oignon et un bouillon aux épices/2 ; [Recettes100faim](https://recettes100faim.fr/recette-couscous-poulet-oignons-carottes/) : 150 g oignon/2, bouillon de cuisson ; [Frigolade](https://frigolade.fr/recettes/couscous-express-poulet/) : oignon et cube de bouillon. Retenir 100 g, un cube de référence 10 g. |
| Crème brûlée | Sucre roux 20 g | [Courses U](https://www.coursesu.com/creme-brulee/Recette_439.html) : sucre de la crème et supplément pour caraméliser ; [Supertoinette](https://www.supertoinette.com/recette/12102/creme-brulee-vanille-facile.html) : cassonade distincte ; [Journal des Femmes](https://cuisine.journaldesfemmes.fr/recette/321813-cremes-brulees) : sucre roux de caramélisation. 20 g pour deux est un choix culinaire indicatif. Aucun format d'achat nouveau inventé. |

Les ajouts utilisent uniquement les produits existants. Une ancienne sélection personnalisée demeure prioritaire ; aucune migration de notes, de contributions ni de préférences.

#### Produits signalés comme manquants lors de la comparaison du 9 décembre 2026

État historique : certains produits peuvent avoir été ajoutés depuis. Vérifier leur présence dans `js/catalog/catalog.js` avant toute demande ; cette section ne constitue pas une liste actuelle de produits à ajouter.

- Vinaigre de riz et feuilles de nori : makis (si la fiche Sushis représente des makis) ; [Journal des Femmes](https://cuisine.journaldesfemmes.fr/recette/3093731-makis-saumon-et-avocat) et [La Vie Claire](https://www.lavieclaire.com/recettes/makis-avocat-saumon-et-crudites-en-accompagnement/).
- Riz rond à dessert : riz au lait ; [Marmiton](https://www.marmiton.org/recettes/recette_riz-au-lait_536721.aspx), [Guy Demarle](https://www.guydemarle.com/recettes/riz-au-lait-26848).
- Ras el-hanout : couscous ; [Socopa](https://www.socopa.fr/recettes/couscous-aux-merguez/), [Moulinex](https://www.moulinex.fr/recette/detail/PRO/Couscous%20poulet%20et%20merguez/1502438).
- Laurier : ratatouille, aromate recommandé ; [Atelier des Chefs](https://www.atelierdeschefs.fr/recettes/13456/ratatouille/), [Philippe Etchebest](https://philippeetchebest.com/recettes/la-ratatouille/).

Le riz à sushi et arborio existent déjà. Ne pas substituer automatiquement le riz long : la décision A4 documentée dans INTEGRATION_MOTEUR_PORTIONS.md et les tests permanents restent en vigueur (risque concurrent de doublon). Thym frais déjà présent, mais aucun dosage en grammes ni format d'achat ajouté ici. La liste des nouveaux produits est provisoire tant que l'audit indépendant complet n'est pas achevé.
