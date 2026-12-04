# Référence de régénération des images d’items

Cette note est la référence pour recréer ou remplacer l’image d’un produit du catalogue tout en gardant le même style que les autres items.

## Principe actuel

- **Un item = une image = un fichier WebP.**
- Les images unitaires sont stockées dans `www/Items/`.
- `js/catalog/catalog.js` reste la source de vérité pour les noms et catégories des produits.
- `js/catalog/product-item-images.js` transforme le nom du produit en slug puis charge `./www/Items/<slug>.webp`.
- Toutes les catégories utilisent les images unitaires.
- Si une image unitaire manque ou ne charge pas, l’application utilise uniquement le visuel SVG premium local de secours.
- Pour les nouveaux visuels produits générés via OpenAI, l’automatisation utilise actuellement **816×816 px**, le plus petit carré valide pour le modèle configuré, tout en optimisant le rendu pour une **petite vignette mobile cible de 192×192 px**.
- **Toute prochaine image produit doit peser au maximum 15 Ko, soit 15 000 octets, après encodage WebP.** Mesurer le fichier final : une compression configurée ou une instruction au modèle ne garantit pas le poids. Réduire raisonnablement les détails, adapter la résolution et la qualité, puis vérifier la lisibilité et la transparence. Refuser l'intégration si le fichier dépasse 15 000 octets ou si la qualité devient insuffisante. Ne jamais relever silencieusement cette limite. Cette consigne remplace les anciennes cibles de 20–40 Ko pour les prochaines générations ; le plafond technique historique de 153 600 octets ne vaut pas autorisation de dépasser 15 Ko.

### Procédure obligatoire en cas de WebP trop lourd

Le seuil de 15 000 octets est **une condition sur le fichier réellement publié**, pas une promesse du modèle d'image. L'erreur « Visuel produit trop lourd » signifie que le contrôle final fonctionne, mais **ne prouve pas que le générateur a effectué une optimisation**.

1. Générer une seule image du produit, avec le prompt canonique et le format WebP transparent. Mesurer immédiatement le poids réel des octets retournés ; ne pas déduire la taille de `output_compression` ni de la résolution demandée à l'API.
2. Si la taille dépasse 15 000 octets, **réencoder automatiquement le même visuel en local, avant l'intégration** : commencer par supprimer les métadonnées inutiles et ajuster progressivement la qualité/compression ; si nécessaire, réduire raisonnablement les pixels *uniquement lorsque les dimensions finales sont autorisées et testées par le validateur*. Ne jamais étirer une petite image pour contourner artificiellement un contrôle de dimensions. Ne pas déclencher une nouvelle génération payante pour un simple excès de poids.
3. Après chaque tentative, mesurer le **WebP réellement réencodé**. Vérifier l'alpha et les marges transparentes, le sujet entier, l'absence de liseré ou d'artefacts, les proportions et la lisibilité à 192 × 192 px sur fond clair et foncé, en comparant à la famille existante. Retenir le meilleur candidat **simultanément** conforme au seuil et à ces contrôles ; ne pas accepter une image illisible ou excessivement floue.
4. L'intégration ne commence qu'une fois le fichier retenu conforme. Recalculer ses empreintes dans `sw.js` **après** l'encodage final, puis lancer `scripts/validate_generated_asset.py` et `scripts/validate_repo.sh`. La demande ne passe de `pending` à `done` qu'avec l'intégration complète dans le même commit.
5. Si aucune version n'est acceptable, bloquer la publication en conservant la demande, l'image source et un diagnostic exploitable (taille obtenue, dimension, essais de compression et cause du refus). Ne jamais augmenter le plafond de 15 Ko, neutraliser le validateur ni marquer manuellement l'erreur « résolue ».

**Attention au flux automatisé existant :** `scripts/integrate_product_openai.py` demande à l'API un WebP 816 × 816 à compression fixe, et `scripts/validate_generated_asset.py` contrôle actuellement 816 × 816 et 15 000 octets. Cette configuration, sans réencodage entre les deux, peut rejeter un visuel conforme esthétiquement mais trop lourd. Une consigne textuelle ou un prompt modifié **ne corrige pas à eux seuls** ce comportement : toute mise en œuvre doit se faire dans le script propriétaire, avec tests de non-régression et sans ajouter de dépendance non autorisée. Le contrôle bloquant reste en place tant que cette étape n'est pas effectivement implémentée.

## Sélection active des prompts de génération — 8 novembre 2026

Le script `scripts/integrate_product_openai.py` sélectionne une règle de navigation pour **chacune des 41 sous-catégories courantes de `js/catalog/catalog.js`**, puis la règle de la **famille visuelle** et l'exception du produit. Le groupe de navigation peut être hétérogène (Bières & vins, Surgelés, Monde & pratique, etc.) : ne pas imposer à tous les produits d'un même sous-groupe une seule silhouette.

**Priorité :** exception produit validée > gabarit canonique de famille > règle de sous-catégorie > rendu premium général. En cas de conflit, les validations les plus récentes remplacent les anciennes. Les sachets de fruits secs v778 remplacent les anciens bocaux, les jus v783 remplacent le modèle v748, et Whisky v785 remplace le bouchon de liège v780. Les étiquettes sans texte restent sans texte sauf exceptions validées (Bière 0 %, Rhum, Ricard, Tonic, Whisky, parfums de confitures, Coca déjà validés, etc.). Les illustrations autorisées sont imprimées sur l'emballage, jamais ajoutées à côté.

**Céréales Trésor :** reprendre le même carton, sa perspective, son épi doré, ses bandeaux bleus droits et sa fenêtre que `www/Items/cereales-lion.webp` ; seuls les coussins blé doré fourrés chocolat remplacent le contenu, sans morceaux imprimés sur l'extérieur, vague bleue ni marque. Cette règle s'applique à toute nouvelle génération et ne valide pas rétroactivement l'image existante.

**Limite du générateur :** le chemin `www/Items/*.webp` dans un prompt n'envoie pas les pixels de référence à l'API `images/generations`. Une formulation stricte ne garantit pas à elle seule l'identité géométrique. Pour tout emballage standardisé, comparer effectivement le rendu généré au fichier canonique **avant publication** et conserver la demande non traitée si cette conformité visuelle n'est pas démontrée. Les tests automatiques vérifient les règles textuelles mais ne remplacent pas une inspection visuelle. Conserver le contrôle final 15 000 octets et la transparence.

## Référence réelle envoyée au modèle — gabarits verrouillés

Pour les familles activées dans `REFERENCE_EDIT_RULES` du script propriétaire
`scripts/integrate_product_openai.py`, la vraie image WebP canonique est lue
depuis `www/Items/`, convertie en PNG RGBA, puis envoyée à l'API
`/v1/images/edits` avec un masque transparent limitant la région modifiable.
Le script recompose ensuite le résultat sur les pixels de la référence :
l'extérieur de la zone reste celui de la référence, même si le modèle
a tenté de le redessiner. Après compression WebP (maximum 15 000 octets),
la transparence et l'apparence extérieure sont vérifiées ; en cas d'échec
la demande reste en attente et rien n'est publié.

**Périmètre activé en premier :** les boîtes de la famille `cereal_boxes`,
avec `www/Items/cereales-lion.webp` comme image canonique, sauf pour
le produit Céréales Lion lui-même. Le mécanisme n'ajoute ni ne recrée
automatiquement un produit supprimé du catalogue.

**Autres conserves, paquets et bouteilles :** ne pas généraliser la même
fenêtre géométrique à des contenants différents. Leur activation exige
une vraie référence et une zone modifiable validée pour cette famille.
Les autres familles conservent provisoirement leur génération actuelle.
Aucun framework, backend ou paquet Python supplémentaire n'est requis.

## Règle visuelle

**L'audit porte sur la cohérence complète de l'image, pas seulement sur son contour.** Avant toute retouche, comparer le sujet, la forme de vente, la préparation (cru/cuit/fumé), les proportions, la présentation, les accessoires, les couleurs et l'emballage avec les produits du même sous-groupe. Une image techniquement propre peut rester incohérente et doit alors être remplacée. Ne pas conserver automatiquement la représentation source : conserver l'identité du produit, mais corriger sa présentation si elle détonne. Séparer le résultat « contour corrigé » du résultat « cohérence de famille validée » dans l'audit.

Pour les poissons frais en portions, utiliser une portion ou un filet cru cohérent avec Saumon et Cabillaud. **Truite : filet/portion de truite, jamais poisson entier avec tête et queue.** Conserver ses couleurs naturelles distinctes. Les moules, les tranches fumées et les poissons en conserve ont leur présentation propre ; ne pas leur imposer un filet. Même principe pour les autres familles : adapter la représentation au produit et à ses voisins, sans inventer de conditionnement ou modifier les noms du catalogue.

Avant toute génération, ouvrir plusieurs items existants de la **même catégorie**, de préférence avec une forme ou un emballage proche du produit à refaire. Ces fichiers sont la référence visuelle prioritaire.

Le nouvel item doit conserver exactement le langage visuel déjà présent dans `www/Items/` :

- un seul produit ;
- produit isolé et immédiatement reconnaissable ;
- fond transparent ;
- objet centré ;
- proportions naturelles ;
- marge transparente régulière autour de l’objet ;
- aucun bord important coupé ;
- échelle visuelle cohérente avec les autres items de la catégorie ;
- même niveau de détail, de volume, d’ombre et de finition que les références choisies ;
- aucun décor, table, rayon de magasin, main ou personne ;
- aucun collage, aucune grille, aucun deuxième produit ;
- aucun texte ajouté autour du produit ;
- ne jamais inventer une marque ou un logo.

Le visuel étant destiné à une petite vignette mobile, privilégier des formes lisibles, des volumes simples, des contours nets et des textures sobres. Éviter les micro-détails, textures photographiques complexes, reflets multiples, bruit visuel, grain, motifs fins et détails invisibles à petite taille. Réduire les éléments non essentiels facilite une compression WebP à **15 000 octets maximum**, sans sacrifier la fidélité au produit ni la transparence. **Un prompt ne garantit jamais un poids de fichier** : seul le contrôle après encodage est déterminant.

## Harmonisation et palette validée

Avant chaque lot, consulter [l'audit de référence](AUDIT_IMAGES_PRODUITS_2026-11-04.md), sélectionner les références déjà réussies et harmoniser ensemble forme, matériau, couvercle, échelle et couleur des emballages d'une même famille. Ne pas modifier les produits déjà validés uniquement pour uniformiser le catalogue. Préserver notamment les riz bleus et les pâtes beiges.

| Famille | Couleur d'emballage validée |
| --- | --- |
| Riz | Bleu existant |
| Pâtes | Beige existant |
| Céréales et semoules | Ocre |
| Légumineuses et conserves | Vert sauge |
| Sauces tomate | Rouge brique |
| Sauces crémeuses | Taupe |
| Sauces épicées | Terracotta |
| Huiles et vinaigres | Olive doré |
| Sucres et produits sucrés | Nude rosé |
| Épices | Brun cannelle |
| Boulangerie | Beige chaud |

Utiliser une base kraft/crème avec un accent discret et rendre le contenu visible lorsque le conditionnement s'y prête. La palette concerne l'emballage, jamais une recoloration artificielle de l'aliment. Aucun code hexadécimal précis n'a été validé : prendre les fichiers existants comme références. Pour les conserves, privilégier une boîte métallique fermée, une étiquette crème et un accent sauge ; adapter les proportions au produit réel. Les laits gardent la bouteille de famille et leurs distinctions de bouchon déjà validées.

Contrôler les contours sur fond clair **et** foncé, aux tailles de Catalogue et de Ma liste : pas de liseré blanc externe, de halo ni de découpe rognée. Une planche de contrôle est uniquement un outil de revue, jamais un asset utilisé par l'application.

Pour un produit emballé, garder un emballage simple et générique cohérent avec les items voisins. Ne pas créer de texte lisible ou de marque fictive uniquement pour remplir l’étiquette.

Ne jamais changer volontairement de style graphique. Si les références de la catégorie ont un rendu différent de ce qui est décrit ici, **les références existantes priment**.

## Céréales Lion — emballage demandé

Céréales Lion, classé Petit-déj & snacks → Petit-déjeuner, reprend sur demande la boîte crème/bleu pâle de Céréales infantiles : forme carton fermée, angle trois-quarts, épi doré imprimé et grande fenêtre. Contenu distinct de la poudre infantile : morceaux de céréales chocolat bruns et caramel dorés, aucun texte sur la face avant, céréales soufflées courtes triangulaires à lobes arrondis conformes à la référence Nestlé. Aucune inscription LION ou Nestlé : le nom reste uniquement dans le catalogue. Mode d’achat Boîte. Ne pas modifier la boîte de céréales infantiles ni la référence Céréales existante. Image unitaire transparente sous 15 000 octets, marges et contours vérifiés.

## Conditionnement fidèle — enfant

Goûters ajoutés : Gâteaux bébé, Biscuits bébé, Boudoirs bébé et Galettes de riz bébé partagent un sachet crème fermé à bandeaux bleu pâle, grande fenêtre et petit épi imprimé. Distinguer leur contenu : petits gâteaux moelleux dorés, biscuits courts ovales perforés, boudoirs longs, galettes rondes de riz soufflé ivoire. Aucun aliment physique autour. Céréales infantiles garde une boîte carton crème/bleu fermée avec épi et petite fenêtre de céréales finement moulues, distincte du lait infantile. Desserts lactés bébé reprend le petit pot laitier évasé à opercule carré fermé de Yaourts vanille, crème/bleu pâle, pictogramme goutte de lait, sans parfum inventé. Aucun âge, chiffre, texte ou allégation ajoutés. Modes d’achat : Paquet pour les quatre goûters, Boîte pour les céréales, Pot pour les desserts.

Conserver les références Couches (pile blanche à motifs bleu pâle) et Lingettes bébé (paquet blanc/bleu pâle fermé à rabat avec pictogramme ourson). Sacs à couches représente des sacs neufs en petit rouleau bleu menthe clair, avec un court segment attaché montrant perforation et poignées ; jamais un sac rempli noué ou déchet. Lait infantile garde une boîte cylindrique crème/bleu, couvercle bleu fermé et pictogramme biberon, sans chiffre d’âge non précisé, dosette ni poudre à côté. Compotes bébé conserve sa gourde jaune/rouge à bouchon orange fermé, pomme et banane imprimées uniquement ; garder une source nette adaptée aux vignettes plutôt qu’un fichier 84 px agrandi. Petits pots conserve son petit bocal fermé à couvercle doré avec purée orange, sans imposer l’étiquette Mayonnaise. Pas de marque ni texte/allégation inventés. Respecter les conditionnements distincts, le cadrage lisible, les contours clair/foncé et 15 000 octets maximum par fichier final.

## Conditionnement fidèle — confitures

Référence de famille : Confiture fraise, bocal haut à facettes arrondies, couvercle vichy rouge/blanc fermé, étiquette crème ronde décorative à double filet rouge discret, nom du fruit en cursive rouge et fruit imprimé. Tous les parfums (Abricot, Cerise, Framboise, Fruits rouges, Mirabelles, Mûre, Myrtille et Orange) reprennent exactement la forme, le couvercle, l’étiquette et l’échelle de Fraise, avec confiture épaisse à morceaux aux couleurs naturelles (ambrée pour Mirabelles), sans eau transparente ni fruits crus flottants en sirop. Pour Fruits rouges, imprimer un assortiment fraise/framboise/mûre/myrtille sur l’étiquette. Changer seulement le fruit, la couleur naturelle et sa désignation générique ; aucune marque inventée ou fruit physique autour. Ne pas appliquer le bocal Mayonnaise aux confitures. Fraise déjà cohérente est conservée, avec compression si nécessaire ; poids maximal 15 000 octets après encodage et contrôle clair/foncé.

## Conditionnement fidèle — pâtes à tarte

Pâte brisée représente l’ingrédient cru à dérouler : rouleau de pâte beige ivoire avec papier cuisson visible à une extrémité, dans un emballage transparent fermé, de proportions proches de Pâte à pizza. Jamais un fond de tarte formé/cuit, moule cannelé, quiche ou garniture. Garder le bord spiralé lisible et tout le rouleau visible, sans sol ni ombre externe. Cette règle ne change pas la pâte feuilletée crue pliée déjà validée ni les noms, catégories ou unités de recette. Poids final maximal : 15 000 octets.

## Conditionnement fidèle — pâtes, riz et céréales

Préserver les paquets de pâtes beiges à grande fenêtre et discrète zone supérieure, sans nom ajouté. Le contenu doit correspondre à la forme exacte : coquilles, coudes, nœuds, spirales, tubes, plaques, rubans, nids ou fils fins. Les riz gardent le paquet bleu à grande fenêtre et petite zone beige en bas, avec grains longs/ronds et couleurs naturelles propres à chaque variété ; ne pas recolorer le riz. Polenta et Quinoa gardent leur sachet crème/ocre, Boulgour et Semoule leurs sacs kraft/crème déjà validés, sans bol réel ou céréales en vrac à côté. Ne pas régénérer ces références uniquement pour uniformiser les conditionnements. Conserver proportions, marges, lisibilité et poids final de 15 000 octets maximum.

## Conditionnement fidèle — pâtisserie et cuisine

Préserver les emballages validés des poudres : sacs kraft/crème fermés pour Amandes en poudre, Chapelure, Farine, Levure boulangère et Maïzena ; pas de bol réel ou ingrédient en vrac ajouté. Les illustrations imprimées sur le paquet restent autorisées. Gélatine : boîte crème/ocre fermée, petit pictogramme de flan et illustration imprimée de feuilles de gélatine sèches translucides en éventail ; pas de dessert en cubes rouges ni assiette. Levure chimique conserve ses sachets crème/ocre. Les trois sucres gardent leurs bocaux en verre à couvercle bois, étiquettes et petits tas de sucre déjà validés, avec textures blanc cristallisé/poudre/roux distinctes. Amandes entières reste un petit amas nature ; Pâte feuilletée reste crue pliée ; Vanille conserve le bocal Paprika avec gousses. Ne pas imposer un emballage unique à toute la catégorie, ni régénérer les références correctes pour uniformiser. Vérifier contours, cadrage et poids final de 15 000 octets maximum.

## Conditionnement fidèle — monde et pratique

Ce sous-groupe mélange plusieurs familles : ne pas imposer le même contenant à tous. Bouillon cubes garde sa boîte crème/ocre avec casserole et cubes imprimés, sans rectangle de sol ou ombre externe. Lait de coco reprend la boîte métallique de Pois chiches avec étiquette crème, bandeau sauge, pictogramme coco et illustration de noix de coco imprimée, mais son couvercle doit être une surface argentée continue fermée, jamais un intérieur noir ouvert. Croûtons garde son sachet kraft à grande fenêtre ; Couscous son sachet ocre ; Nouilles chinoises et instantanées leurs paquets crème/ocre distincts ; Purée en flocons son sachet ; Soupes sa brique ; Tortillas sa pile nature. Préserver les pots Mayonnaise/Paprika des sauces et épices déjà validées, leurs couleurs naturelles et leurs différences. Contrôler contours, taille réelle après cadrage et 15 000 octets maximum.

## Conditionnement fidèle — conserves

Références existantes conservées après revue main v761 : Haricots rouges, Lentilles et Pois chiches. Les neuf boîtes du sous-groupe Conserves sont déjà assorties : métal argenté, couvercle fermé, étiquette crème, bandeau sauge, pictogramme sobre et représentation imprimée du contenu. Conserver les aliments et couleurs naturels distincts ; ne pas transformer la partie illustrée de l’étiquette en fenêtre vitrée ou aliment physique autour. Concentré de tomate garde une petite boîte plus basse. Préserver ces fichiers s’ils restent conformes ; vérifier cadrage, contours clair/foncé et poids final sous 15 000 octets avant tout remplacement. Ne pas appliquer automatiquement cette forme aux poissons en conserve ni aux bocaux de sauces.

## Conditionnement fidèle — traiteur frais

Correction utilisateur v759 : Gnocchis désigne ici des pâtes alimentaires en petites coquilles courbes creuses et striées, présentées dans le même paquet beige à grande fenêtre que Conchiglie et Coquillettes, jamais un amas de boulettes de pomme de terre. Cette règle remplace la présentation v758. Pâtes fraîches reste en nid nature ; Pâte à pizza en rouleau emballé transparent ; Quiche entière sans assiette. Aucun déplacement de catégorie ou changement de nom n’est autorisé par cette correction visuelle. Préserver les autres visuels, les marges et la limite finale de 15 000 octets.

## Conditionnement fidèle — surgelés

Pour les sachets de Surgelés, la référence est `haricots-verts-surgeles.webp` : sachet large fermé, bandeau bleu glacier courbe, petit flocon blanc opaque, grande fenêtre transparente et bas bleu. Conserver le contenu naturel distinct : épinards en feuilles, haricots, petits pois, mélange de légumes, poêlée, frites pâles non cuites ou glaçons. Ne pas imposer ce sachet aux glaces : Chocolat et Vanille conservent leurs pots fermés et leurs couleurs propres ; Nuii reste un seul bâtonnet enrobé avec sa morsure, sans traînées horizontales ou ombre externe. Le flocon ne doit pas être un trou transparent. Vérifier les marges, contours et poids après encodage, sur fond clair et foncé.

## Conditionnement fidèle — fromages

Gouda : conserver le fromage jaune, la cire rouge et les cubes, mais cadrer sur l’objet visible ; une marge invisible trop large ne doit pas le réduire. Comparer sa taille après le zoom automatique avec Brie et les autres fromages. Ne pas limiter le fichier à un petit objet pour satisfaire le poids : ajuster l’encodage sans sacrifier l’échelle.

Revoir les dix-huit produits Fromages ensemble, en conservant leur identité et leur présentation naturelle : pâte, croûte, grains, trous, forme entière/tranches/râpé. Burrata, Feta et Ricotta doivent représenter le fromage seul, sans tomate, basilic, olives, huile ou autre garniture de recette. Préserver les croûtes blanches naturelles ; éliminer les halos et ombres externes. Ne pas uniformiser tous les fromages sur un même pot ou emballage. Conserver les sources déjà réussies et vérifier poids et lisibilité après compression.

## Conditionnement fidèle — boulangerie

Revoir ensemble les douze produits de Boulangerie de js/catalog/catalog.js, en conservant les présentations validées : pain et tranches, viennoiserie seule, petits pains, galettes en pile. Les différences naturelles de cuisson, mie et graines restent visibles. Ne pas ajouter d’emballage ou recolorer les aliments pour appliquer la palette beige chaud ; cette palette concerne les emballages éventuels. Croissants : supprimer toute ombre de sol ou halo externe, en conservant les creux naturels du feuilletage. Préserver les visuels déjà corrects et vérifier la lisibilité après compression.

## Conditionnement fidèle — yaourts et desserts

Correction utilisateur v760 : deux familles distinctes. Yaourts nature, Yaourts grecs et Skyr gardent leur modèle crème/bleu à couvercle rond ; ne pas l’étendre aux autres yaourts. Yaourt, Yaourts fruits et Yaourts vanille reprennent le petit pot individuel blanc légèrement évasé, à opercule souple carré à coins arrondis fermé, de `yaourts-vanille.webp` avant v759 (référence v758 restaurée en v760). Même silhouette, angle et taille apparente après cadrage automatique. Yaourt générique : blanc, opercule argent clair et vague bleu pâle discrète, sans parfum. Fruits : rose pâle et fraise imprimée. Vanille : crème doré et fleur/gousse imprimées. Aucun fruit physique, décor botanique bleu, couvercle rond rigide, texte ou marque pour ces trois pots. Cette séparation remplace la consigne v759. Fromage blanc et les autres desserts restent inchangés.

Extension v761 : Crème dessert chocolat et Crème dessert vanille reprennent également la silhouette à opercule de Yaourts vanille, avec corps cacao ou crème jaune pâle et illustration du parfum imprimée. Ce sont des crèmes dessert : ne pas les renommer en yaourts. Yaourts citron et Yaourts noix de coco sont ajoutés dans Yaourts & desserts avec le même petit pot, accent citron pâle ou ivoire et illustration imprimée correspondante, sans aliment physique autour. Préserver les deux familles distinctes et mesurer les fichiers finaux à 15 000 octets maximum.

Préserver les pots déjà validés et les différences de conditionnement. Riz au lait : petit pot en verre fermé, riz crémeux visible, sans garniture ou parfum non précisé au catalogue. Yaourt à boire : bouteille laitière fermée à bouchon rose ; la fraise peut être illustrée sur la bouteille, mais pas posée physiquement à côté, et aucune ombre de sol ne doit former de halo. Ne pas appliquer le pot Mayonnaise aux desserts, ni uniformiser tous les yaourts sur un même pot au détriment des références approuvées.

## Conditionnement fidèle — charcuteries

Contrôler la famille sans confondre les produits : Blanc de poulet représente des tranches de charcuterie cuites, ivoire à bord doré, jamais des filets crus ni du jambon de porc ; supprimer les herbes décoratives. Rosette représente un saucisson sec à coupe rosée et gros grains de gras blanc, avec quelques tranches, entièrement visible avec marge ; la fleur blanche naturelle du boyau n’est pas un contour d’autocollant à effacer. Préserver les différences de couleur et de texture de Coppa, Mortadelle, Lardons et Peperroni.

Pâté et Rillettes peuvent partager le petit bocal de verre fermé à couvercle doré de `rillettes.webp`, sans étiquette ou texte inventé. Le pâté garde une texture dense finement hachée, les rillettes une texture fibreuse : ne pas leur appliquer le pot de sauce Mayonnaise ou les transformer en la même préparation. Les autres charcuteries gardent leur présentation propre et les produits déjà réussis restent conservés. Vérifier contours, marges, petites tailles et poids après encodage.

## Conditionnement fidèle — huiles et vinaigres

Les huiles et les vinaigres restent deux sous-familles : les flacons à anse et bouchon vert de Huile d’olive/Huile de tournesol sont déjà assortis ; conserver leur représentation et leurs couleurs naturelles, en respectant le poids final maximal. Les huiles ne reprennent pas le pot de Mayonnaise.

Pour Vinaigre de vin, reprendre la bouteille élancée de `vinaigre-de-cidre.webp` et le style de `vinaigre-balsamique.webp` : col étroit, épaules arrondies, fermeture vissée, étiquette crème centrale à filet olive doré discret et illustration de raisin. Vinaigre de vin a un liquide transparent grenat/brun rouge, distinct du balsamique presque noir et du cidre ambré. Pas de carafe à bouchon de verre, de bouteille rognée, de texte ou de marque. Les deux références Cidre/Balsamique déjà cohérentes restent conservées. Cette règle ne transforme ni les vinaigres ménagers ni les jus en vinaigres alimentaires.

## Conditionnement fidèle — jus

**Référence validée : `www/Items/jus-d-orange.webp` v748**, issue de l’aperçu orange accepté par l’utilisateur. Pour les six jus (Orange, Pomme, Raisin, Ananas, Multifruits et Tomate), reprendre cette bouteille en verre fermée, son bouchon métallique doré vissé, ses proportions et sa petite étiquette crème en bas du corps, à coins arrondis et double filet doré-beige discret. Garder la même position et la même taille d’étiquette, le jus restant largement visible. Cette décision remplace la consigne v747 « sans étiquette » et autorise l’illustration du fruit sur l’étiquette.

Changer uniquement la couleur/texture naturelle de la boisson et le fruit **imprimé sur l’étiquette** : orange et demi-orange, pomme et demi-pomme, grappe de raisin, ananas et tranche, tomate et demi-tomate ; pour Multifruits, petit assortiment illustratif générique orange/pomme/raisin, sans affirmation de recette ni proportions d’ingrédients. Une feuille discrète dans l’illustration est possible. Aucun fruit physique autour ou dans la bouteille, aucun texte, marque, logo, paille, brique ou décor. La bouteille de raisin reprend désormais aussi le bouchon doré de famille. Cette règle ne s’applique pas aux eaux, laits ou sirops. Conserver les contraintes de contour, transparence, cadrage et **15 000 octets maximum par WebP final mesuré**.

## Conditionnement fidèle — pulvérisateurs ménagers

Pour Désinfectant, Désodorisant textile et Détachant, reprendre les proportions du flacon ergonomique et la tête à gâchette blanche de `nettoyant-multi-usages.webp`, avec le rendu des nettoyants salle de bain/vitres. Un seul pulvérisateur ménager entier, de taille apparente comparable à ses voisins ; jamais un petit atomiseur de voyage. Étiquette crème courbe sobre, sans texte, marque ou accessoire. Conserver les distinctions de couleur déjà présentes : rouge/gris clair pour Désinfectant, lavande pour Désodorisant textile, orange/blanc pour Détachant. Il s'agit de repères tirés des sources existantes, pas d'une nouvelle palette imposée à tous les produits ménagers.

Ne pas transformer les bidons de lessive ou Javel, les flacons à bec WC, ni les paquets de poudre en pulvérisateurs : harmoniser dans le bon sous-groupe en respectant l'usage et le conditionnement. Les références de nettoyants déjà cohérentes restent conservées.

## Conditionnement fidèle — crèmes fraîches

Pour les produits **« Crème épaisse »** et **« Crème fraîche »** du catalogue (catégorie **Frais → Laits & crèmes**), représenter **un pot de crème fraîche** avec son couvercle, identifiable comme un produit vendu en pot : **jamais une brique, une bouteille ou une gourde**. Le pot est l'unique conditionnement mis en scène, sur fond transparent, sans marque ni texte inventés.

**Mascarpone** : pot laitier bas et large fermé avec rebord et languette, étiquette et couvercle identifiés MASCARPONE, décor laitier crème/bleu et volute de crème imprimée. Une boîte blanche anonyme est refusée. Cette désignation générique est autorisée, sans marque, pourcentage ou allégation inventée ; aucune crème réelle exposée ni bol de service ou bocal de sauce.

La **« Crème liquide »** est un produit distinct : conserver son conditionnement réel adapté (par exemple une brique), sans lui appliquer automatiquement la règle du pot. Pour les autres crèmes et produits frais, vérifier le conditionnement correspondant au nom exact du produit avant de générer l'image. Rejeter toute image dont l'emballage ne correspond pas au produit.

## Conditionnement fidèle — épices

**Référence canonique validée le 4 novembre 2026 : `www/Items/paprika.webp` (v740).** Pour toutes les épices et assaisonnements secs, reprendre sa forme exacte de petit bocal en verre, son couvercle doré, son cadrage et sa petite étiquette crème centrale en cartouche à double filet brun cannelle. Conserver la taille, la position et les coins décoratifs de cette étiquette, sans texte ni pictogramme. Changer seulement le contenu pour le produit exact. Cette règle remplace l'ancienne conservation du duo Sel/Poivre en moulins et le choix de Curry/Curcuma comme références.

Le périmètre courant est : Curcuma, Curry, Paprika, Poivre, Sel, Chili et Vanille. Chili est ici représenté comme assaisonnement de piment séché ; Vanille conserve des gousses naturelles visibles dans le bocal, sans les remplacer par une poudre inventée. Les herbes fraîches et les piments du rayon Fruits & Légumes gardent leur présentation propre.

Pour les **épices et assaisonnements secs** de `js/catalog/catalog.js`, notamment **Curcuma, Curry, Paprika et Poivre**, représenter **un petit pot à épices rigide avec son couvercle** (bocal ou flacon à épices) : **pas de sachet souple, de paquet cartonné, de brique, de cuillère ni de tas d'épices en vrac**. Lorsque le **Sel** est représenté comme un assaisonnement sec, privilégier également un pot adapté. Le contenu, sa couleur et sa texture doivent correspondre exactement au produit.

Le pot doit être **isolé, centré, sur fond transparent**, dans le style 3D semi-réaliste premium des autres visuels, **sans marque ni texte inventés**. Vérifier le nom exact du produit avant d'appliquer cette règle : ne pas transformer un plat ou une préparation portant un nom d'épice (par exemple « Chili ») en pot à épices sans confirmer qu'il s'agit réellement de l'épice.

## Conditionnement fidèle — sauces et préparations à tartiner

**Référence canonique validée le 4 novembre 2026 : `www/Items/mayonnaise.webp` (v740).** Toutes les sauces et préparations apparentées utilisent exactement sa forme de bocal en verre aux épaules arrondies, son couvercle doré, son cadrage et sa grande étiquette crème centrale rectangulaire à coins arrondis et double filet fin. Garder la même taille et la même position d'étiquette ; aucun bandeau enveloppant, texte, pictogramme ou nouvelle forme de pot. Changer le contenu selon la recette et seulement la couleur discrète du filet selon la palette validée (taupe, brique, terracotta ou nude rosé). Le bocal de Mayonnaise validé est conservé sans régénération.

Appliquer aussi ce modèle à Bolognaise, Harissa, Guacamole, Houmous, Tapenade et Coulis de fruit. Cornichon, huiles, vinaigres, confitures, miel, crèmes laitières et pâtes à tartiner sucrées ne sont pas assimilés à des sauces par cette consigne.

Pour **toutes les sauces** présentes dans `js/catalog/catalog.js`, imposer un **pot ou bocal rigide avec couvercle**, adapté à la texture du produit : **Sauce barbecue, Sauce burger, Sauce César, Sauce soja, Sauce tomate, Ketchup, Mayonnaise, Moutarde, Pesto, Tabasco et Coulis de fruit**. Étendre cette présentation aux préparations apparentées vendues en pot, comme **Harissa, Guacamole, Houmous et Tapenade**. Même les sauces habituellement commercialisées en flacon doivent être illustrées **en pot**, conformément à la direction visuelle choisie pour le catalogue. **Pas de bouteille, tube, brique, sachet ou sauce déposée seule dans une coupelle.**

Cette consigne concerne les sauces et les préparations assimilées, **pas les huiles ni les vinaigres** : conserver pour ces derniers un conditionnement adapté à leur nature, sauf instruction ultérieure spécifique.

## Conditionnement fidèle — cornichons, huiles et vinaigres

Cornichon garde son bocal haut transparent fermé à couvercle vert, avec cornichons entiers et saumure visibles, sans lui appliquer le bocal Mayonnaise ou une étiquette de sauce. Huiles : préserver les flacons à anse et bouchon vert ; vinaigres : conserver les bouteilles élancées et les illustrations imprimées propres au raisin/cidre. Préserver ces références validées et leurs couleurs naturelles ; réencoder si nécessaire sous 15 000 octets, puis vérifier marges et contours clair/foncé.

## Cohérence de tous les pots

Pour **tous les produits dont le conditionnement imposé est un pot** (crèmes épaisses, crème fraîche, épices, sauces et préparations assimilées), représenter **un seul pot fermé**, isolé et centré, avec un **couvercle clairement visible**. Conserver un style **3D semi-réaliste premium homogène**, des proportions réalistes, une marge transparente régulière et une lisibilité nette à **192 × 192 px**. À l'intérieur de la famille sauces, conserver strictement le modèle Mayonnaise ; à l'intérieur de la famille épices, conserver strictement le modèle Paprika. Les pots de crème restent distincts de ces deux familles. Aucune marque, étiquette à texte inventé, décor, cuillère, support ni collage. Rejeter tout visuel qui ne respecte pas le bon pot, la bonne étiquette ou le contenu exact du produit.

## Prompt prêt à réutiliser

Utiliser ce modèle lorsque l’on demande la régénération d’un item :

> Régénère uniquement l’image de l’item **« [NOM EXACT DU PRODUIT] »** dans le même style que les autres produits existants de sa catégorie **[CATÉGORIE]**. Commence par lire l’état actuel de `main`, `js/catalog/catalog.js`, `js/catalog/product-item-images.js` et plusieurs images existantes de `www/Items/` appartenant à la même catégorie afin de reprendre leur style réel. Le rendu doit être 3D semi-réaliste, propre, simple, premium et immédiatement identifiable en petite vignette mobile, avec une cible d’affichage finale de **192×192 px**. Utilise des formes lisibles, des volumes simples, des contours nets, des textures sobres et uniquement les détails indispensables à l’identification. Génère exactement **un seul produit**, isolé sur **fond transparent**, centré, avec des proportions naturelles et une marge régulière autour. Le produit principal doit occuper environ 86 à 92 % de sa plus grande dimension dans le carré, sans bord important coupé. Évite les micro-détails, textures photographiques complexes, reflets multiples, bruit visuel, grain, motifs fins, petits accessoires secondaires et détails invisibles à petite taille. Privilégie les surfaces sobres et les détails utiles pour faciliter une compression WebP efficace sans perdre la lisibilité à 192 px. Aucun décor, aucune main, aucune personne, aucun collage, aucune grille, aucun deuxième produit, aucun texte ajouté autour, aucune marque ou logo inventé. Si le produit est emballé, utilise un emballage générique simple, visuellement léger et non dominant, cohérent avec les références. Intègre le résultat en **WebP** dans `www/Items/` avec le nom de fichier attendu par le slug actuel. Ne modifie aucun autre comportement de l’application sauf ce qui est strictement nécessaire pour versionner et invalider le cache conformément aux règles du dépôt. Vérifie le résultat dans Catalogue et Ma liste, sur mobile et avec le mode hors ligne. Vérifie aussi que le fallback SVG local reste lisible si le WebP ne charge pas.

## Nom du fichier

Le nom du fichier doit correspondre exactement au `slugify()` actuellement utilisé dans `js/catalog/product-item-images.js` :

1. passage en minuscules ;
2. `œ` devient `oe` ;
3. suppression des accents ;
4. tout caractère autre que `a-z` ou `0-9` devient `-` ;
5. suppression des tirets au début et à la fin.

Exemples :

- `Crème fraîche` → `creme-fraiche.webp`
- `Fruits & Légumes` → `fruits-legumes.webp`
- `Après-shampoing` → `apres-shampoing.webp`

Chemin final :

`www/Items/<slug>.webp`

Ne jamais renommer le produit dans `js/catalog/catalog.js` uniquement pour simplifier le fichier image.

## Régénération d’un item existant

Si le produit existe déjà dans `js/catalog/catalog.js` :

1. vérifier son nom exact et sa catégorie ;
2. choisir plusieurs références visuelles proches dans `www/Items/` ;
3. générer une seule nouvelle image ;
4. contrôler visuellement le résultat ;
5. remplacer uniquement `www/Items/<slug>.webp` ;
6. appliquer l’incrément de version globale et de cache exigé par `AGENTS.md` pour toute modification visuelle ;
7. après tout ajout, remplacement ou suppression d’image dans `www/Items/` ou `www/Plats/{cartes,fiches}/`, lancer `python3 scripts/update_visual_hashes.py` et committer `sw.js` avec l’image. Le service worker compare ces empreintes de contenu : seule l’image modifiée est re-téléchargée, avant l’affichage. Ne jamais lister de visuels à invalider dans `sw.js` ni s’appuyer sur ETag/Last-Modified (GitHub Pages les remet à neuf à chaque mise en ligne) ; `tests/visual-hashes.test.mjs` bloque toute empreinte obsolète ;
8. vérifier Catalogue, Ma liste, affichage compact, mobile et hors ligne.

Une simple régénération visuelle ne doit pas modifier `js/catalog/catalog.js`, Home Assistant, OAuth, WebSocket, le coffre chiffré, le verrouillage ou la biométrie.

## Nouvel item qui n’existe pas encore

Créer une image ne suffit pas à ajouter un nouveau produit au catalogue.

Si le nom n’existe pas dans `js/catalog/catalog.js`, l’ajout au catalogue est une demande fonctionnelle distincte. Il faut alors relire l’implémentation actuelle et suivre les règles du dépôt avant d’intégrer le produit et son visuel.

## Contrôle qualité avant validation

L’image n’est validée que si toutes les réponses sont **oui** :

- est-ce bien le bon produit ?
- y a-t-il un seul produit ?
- le fond est-il transparent ?
- le produit est-il centré et non coupé ?
- la taille apparente est-elle cohérente avec les autres items de la catégorie ?
- le style correspond-il aux références réelles de `www/Items/` ?
- l’objet reste-t-il lisible à la petite taille d’une tuile Catalogue ?
- aucune marque, aucun logo ou texte parasite n’a-t-il été inventé ?
- le fichier porte-t-il exactement le slug attendu ?
- le WebP final pèse-t-il au maximum **15 000 octets**, après encodage et sans fond artificiel ?
- les couleurs et le conditionnement respectent-ils la famille et la palette validées ?
- le contour reste-t-il propre sur fond clair et foncé à petite taille ?
- le rendu est-il correct dans Catalogue et Ma liste ?
- le fallback SVG local reste-t-il lisible si le fichier unitaire échoue ?
- le mode hors ligne et le cache restent-ils fonctionnels ?

Si un de ces points échoue, corriger ou régénérer l’image avant intégration.

## Garde-fous

- Faire le changement minimum nécessaire.
- Ne pas refondre le système d’images pour remplacer un seul item.
- Ne jamais réintroduire d’atlas, de planche ou de sprite produit : un produit reste un fichier WebP unitaire.
- Ne pas ajouter de dépendance runtime.
- Lire l’état courant de `main` au moment de chaque intervention : cette note décrit la méthode, mais le dépôt reste la source de vérité.
- Respecter la règle du commit atomique et les règles de version visibles de `AGENTS.md`.

## Compléments de clôture du 5 novembre 2026

Petits pois et Olives fraîches : produit nature en petit amas, cosses ouvertes autorisées pour les petits pois, sans bol ni assiette. Dinde et Escalopes de poulet : morceaux crus seuls, sans herbes ni grains de poivre ajoutés. Préserver les conditionnements et palettes déjà validés des autres familles. Pour les fichiers lourds, adapter raisonnablement la résolution avant encodage, contrôler la lisibilité réelle et conserver les dimensions contractuelles des visuels testés sauf migration explicite documentée. Les dix fruits/légumes des lots v733/v736 passent en 256 px avec plafond renforcé à 15 000 octets ; leur cadrage sans rognage reste contrôlé.

## Quinze ajouts validés — v772

Emmental râpé et Parmesan râpé gardent la présentation naturelle de Fromage râpé : petits amas, longs brins jaunes pour l’Emmental et fins grains ivoire pour le Parmesan. Mozzarella en billes : petites boules blanches seules, sans garniture. Pain de mie complet : tranches brunes de pain complet, style de Pain de mie. Coulis de tomate : bocal Mayonnaise, contenu rouge homogène sans viande. Caramel : pot à opercule carré des crèmes dessert. Pêche/Figue : bocal Confiture fraise et fruit imprimé correspondant, nom générique du fruit autorisé. Poire : bouteille de jus à étiquette fruitée existante. Petites pâtes bébé : sachet crème/bleu avec petites pâtes sèches visibles ; Purée bébé : gourde de légumes crème/sauge, distincte des petits pots en verre. Épinards hachés surgelés : sachet bleu à flocon blanc et portions vertes compactes, pas de feuilles entières. Liquide vaisselle mains sensibles : forme du flacon existant, liquide rose pâle et étiquette crème sans allégation. Brossettes interdentaires : petit blister crème/bleu contenant de fines brossettes ; Fil dentaire : petite boîte blanche et bleue à coupe-fil. Toujours 15 000 octets maximum mesurés, transparence réelle, contours clair/foncé, marges et échelle lisible.

## Treize ajouts validés — v773

Tofu : bloc ivoire et petits cubes en barquette transparente fermée, bandeau crème/sauge, sans garniture. Lait de soja : bouteille argentée de Lait d’amande, remplacer les amandes par graines/gousse de soja. Haricots blancs et Haricots verts en boîte reprennent la boîte métallique fermée crème/sauge, illustrations imprimées distinctes, jamais aliments physiques autour. Choux de Bruxelles : petit groupe de mini-choux verts avec demi-chou ; Chou blanc : tête et quartier ivoire/vert pâle. Pamplemousse : entier et moitié à chair rose ; Pastèque : entière verte rayée et quartier rouge. Fruits séchés : sachets kraft/crème à fenêtre, dates brunes entières, abricots orange aplatis et raisins bruns ridés. Bagels : pains dorés en anneau sans garniture. Crème de coco : boîte Lait de coco fermée, coco imprimée et petite volute crème imprimée pour la distinguer. Conserver les noms et modèles précédents, pas de marque ou allégation inventée. Images transparentes individuelles, poids final mesuré sous 15 000 octets, contrôle clair/foncé et sans rognage.

## Douze ajouts validés — v774

Biscottes : pile de tranches de pain grillé rectangulaires dorées à mie alvéolée, pas de biscuits. Pita : pains ronds souples à poche vide ; Naan : pains ovales irréguliers à taches de cuisson, sans ail ni garniture. Pâte sablée : rouleau cru légèrement doré dans emballage transparent fermé, spirale papier, même modèle que Pâte brisée, jamais fond de tarte ; refuser toute ombre diffuse/halo autour du plastique. Crème anglaise : brique crème/vanille fermée à bouchon, vanille et crème imprimées seulement. Flageolets : boîte métallique fermée crème/sauge avec haricots vert pâle imprimés. Noix de pécan et Noix du Brésil : bocaux à couvercle brun et étiquette crème des noix de cajou, formes distinctes, aucun mot. Pruneaux et Figues sèches : sachets kraft/crème à fenêtre des dattes, prunes foncées ridées ou figues rondes aplaties beige-brun. Crème de marrons : bocal à tartiner fermé doré, pâte brune et marron imprimé. Huile de sésame : flacon à anse/bouchon vert des huiles existantes, liquide ambré et sésame imprimé discret. Fond transparent, marges régulières et poids mesuré sous 15 000 octets.


## Correction Noix de pécan — v775

La référence est le bocal réel Noix de cajou, confirmé aussi par Pistaches : verre transparent, couvercle métallique doré fermé, bandeau crème, nom générique brun en capitales et petit dessin monochrome au trait. Pour Noix de pécan, utiliser « NOIX DE PÉCAN » et un discret contour de pécan ; refuser le grand fruit/noix réaliste coloré et le couvercle en bois introduits en v774. Cette correction remplace la consigne v774 pour Noix de pécan. Préserver les noix allongées brun rouge à sillons dans le pot, le fond transparent, les marges et le poids final mesuré sous 15 000 octets. Ne pas ajouter de marque ni modifier les autres produits lors de cette correction.


## Fruits secs : modèle unique en sachet — v776

Choix explicite utilisateur : TOUS EN SACHETS. Les dix produits emballés Noix de cajou, Pistaches, Cacahuètes, Noix de pécan, Noix du Brésil, Dattes, Abricots secs, Raisins secs, Pruneaux et Figues sèches reprennent exactement le sachet kraft/crème fermé à grande fenêtre de Dattes v776 : même silhouette, palette, fermeture, position de fenêtre, petite icône brune monochrome au trait uniquement, sans nom ni texte, avec discrète décoration ocre en bas à droite. Changer seulement le contenu naturel exact et la petite icône correspondante. Aucun nom, mot, lettre ou texte sur ces dix sachets : le nom reste uniquement dans l’application. Aucun bocal, couvercle, grande illustration réaliste colorée, fruit frais coloré, feuille verte, marque ou aliment physique autour. Conditionnement d’achat/affichage Sachet pour ces dix produits. Cette décision remplace les consignes de bocaux des noix, dont Pécan v775, et les illustrations fruitées v773/v774. Amandes nature, Noix et Noisettes conservent leur présentation naturelle actuelle ; ne pas les modifier automatiquement. Fond transparent, marges intactes, revue clair/foncé et poids final maximal mesuré de 15 000 octets par WebP.



## Correction utilisateur — sachets sans texte, v777

Pour les dix noix et fruits séchés emballés du lot v776, conserver le sachet kraft à fenêtre et uniquement la petite icône brune au trait. Aucun nom, texte ou lettre sur le paquet. Cette règle remplace toute autorisation de nom générique des consignes v775/v776 pour ces dix produits.


## Fenêtre intermédiaire validée — v778

Pour les dix sachets de noix et fruits séchés, reprendre strictement le nouveau modèle Dattes v778 validé par l’utilisateur : fenêtre intermédiaire aux coins arrondis, environ la moitié de la hauteur du sachet, haut de fenêtre vers 40 % de la hauteur et bas vers 92 %. Conserver une bande kraft supérieure visible autour de la petite icône brune au trait, centrée entre fermeture et fenêtre, sans nom, mot, lettre ou texte. La fenêtre trop grande essayée avant validation est rejetée. Même silhouette, zip fermé, kraft/crème, bordures et décoration ocre basse pour les dix ; changer seulement le contenu naturel et l’icône. Cette règle remplace les proportions v776/v777. Référence visuelle prioritaire : www/Items/dattes.webp v778. Poids WebP final maximal 15 000 octets, transparence, marges intactes et revue en vignette sur fonds clair/foncé.

## Bières : silhouette large et repères sans texte — v780

Pour Bière ambrée, Bière aux fruits, Bière blanche, Bière blonde, Bière brune, Bière IPA, Bière triple et Panaché, utiliser une bouteille de 33 cl trapue à corps large, épaules arrondies et col court. Référence de famille : www/Items/biere-blonde.webp v780. Même silhouette, vue frontale, cadrage et petite étiquette crème basse pour les huit ; un seul produit, sans nom, lettre, chiffre ou marque. Le liquide reste largement visible. Éviter les anciennes bouteilles fines à longue étiquette dont les variantes étaient illisibles en vignette.

| Produit | Liquide | Capsule et pictogramme |
| --- | --- | --- |
| Blonde | Or lumineux | Doré, épi |
| Ambrée | Cuivré | Cuivre, épi |
| Aux fruits | Rouge framboise | Bordeaux, framboise |
| Blanche | Paille trouble | Argenté, épi taupe |
| Brune | Brun châtaigne | Brun cuivré, épi brun |
| IPA | Or ambré | Vert foncé, houblon |
| Triple | Or soutenu | Bleu royal, trois épis |
| Panaché | Citron pâle trouble | Jaune, tranche de citron |

Conserver des proportions naturelles, une largeur de corps proche de 40 % de la hauteur, le produit entier à environ 90 % de la hauteur du carré et des marges intactes. Les illustrations sont imprimées sur l'étiquette, jamais des accessoires physiques. WebP unitaires 256 × 256 px, transparence réelle, maximum 15 000 octets mesurés. Contrôler les contours et la reconnaissance à 192 px et 48 px sur fonds clair et foncé. Ce modèle ne s'applique pas automatiquement aux vins, spiritueux ou à Ginger beer.

## Whisky : contraste et liquide ambré — v780

Conserver le flacon large carré et le bouchon de liège de Whisky. Représenter un liquide ambré translucide avec des reflets maîtrisés, visible sur fond clair et foncé ; éviter une masse centrale noire. Garder le verre sans texte ou marque, le produit entier, les marges et les dimensions 256 × 256 px. WebP maximal 15 000 octets mesurés, revue à 192 et 48 px.

Périmètre validé de cette correction : sept bières alcoolisées, Panaché et Whisky uniquement. Bière sans alcool, Tonic, les jus et les sirops conservent leurs visuels précédents.

## Jus : proportions intermédiaires validées — v783

Les sept jus Orange, Pomme, Ananas, Raisin, Tomate, Multifruits et Poire utilisent désormais le modèle Orange validé visuellement par l'utilisateur : bouteille en verre droite aux épaules arrondies, col court, bouchon doré vissé, rapport hauteur/largeur proche de 2,6. Référence canonique : www/Items/jus-d-orange.webp v783. Ce modèle remplace les proportions v748 et l'essai trop long rejeté ; ne pas revenir à une bouteille tassée ni à un tube très élancé.

Reproduire strictement la même silhouette, les proportions, le cadrage, le bouchon et la petite étiquette crème basse à coins arrondis pour les sept produits. Changer uniquement le liquide et le fruit imprimé sur l'étiquette ; aucun fruit physique autour, aucun texte ou marque. La consigne « nom seul sur l'étiquette » concerne les bouteilles d'alcool et de tonic à valider, pas ces jus fruités validés.

Un produit par WebP transparent, entier et centré, contours propres sur fonds clair et foncé à 192 et 48 px. Conserver 384 × 384 px pour les six jus historiques et 256 × 256 px pour Poire ; maximum 15 000 octets mesurés par fichier.

Validation utilisateur obligatoire : présenter un prototype avant toute nouvelle déclinaison de proportions et faire valider le lot avant intégration. Le lot des sept jus v783 a été explicitement validé. Bière 0 %, Rhum, Ricard et Tonic ont ensuite été validés séparément. Le nouveau Whisky reste en attente de validation et ne doit pas être intégré.

## Quatre bouteilles à nom seul validées — v783

Bière sans alcool reprend la bouteille large de la famille bières, capsule bleu pétrole et petite étiquette crème avec uniquement « BIÈRE 0 % ». Rhum : bouteille cylindrique ambrée, bouchon brun bronze, petite étiquette crème « RHUM ». Ricard : silhouette élancée ambrée, capsule et col argentés, une seule étiquette crème « RICARD » en bleu marine ; aucun soleil sur le col ni autre étiquette. Tonic : verre clair légèrement bleuté, bouchon argenté, étiquette crème « TONIC » en bleu ardoise.

L'étiquette porte uniquement le nom : aucun symbole, dessin, pictogramme, fruit, épi, canne à sucre, soleil, blason ou ornement. Garder le produit entier, la transparence réelle, 256 × 256 px et maximum 15 000 octets mesurés, avec revue 192/48 px sur fonds clair et foncé. Ces quatre visuels ont été validés ; le whisky proposé dans la même série a été refusé et reste inchangé dans ce lot.

## Whisky : bouteille large à bouchon noir validée — v785

L'utilisateur a validé la nouvelle bouteille de Whisky après avoir refusé la proposition haute et étroite. Référence canonique : www/Items/whisky.webp v785. Reprendre strictement son corps rectangulaire large à coins arrondis, ses épaules inclinées, son col court, son petit bouchon noir vissé, son verre épais et son liquide ambré. Ne pas revenir à la carafe à grand bouchon de liège v780 ni à la silhouette haute et fine refusée.

Une seule petite étiquette crème basse porte uniquement « WHISKY » en capitales brunes, sans dessin, épi, symbole, logo, blason ou autre texte. Garder les proportions exactes du prototype validé, sans allonger ni tasser la bouteille. Produit entier et centré, fond transparent réel, contours propres à 192/48 px sur fonds clair/foncé, WebP 256 × 256 px et maximum 15 000 octets mesurés.

Cette validation lève l'attente concernant le Whisky du lot v783. Les autres boissons validées et le décor de Ma liste restent conservés.
