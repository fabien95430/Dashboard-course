(() => {
'use strict';

// Références techniques utilisées uniquement pour convertir un besoin de recette
// en nombre d'unités à ajouter. Dans Ma liste, le besoin des recettes est arrondi
// à ce format de référence ; aucun grammage n'est affiché pour un ajout manuel seul,
// sauf un poids ou un volume saisi au sélecteur du Catalogue (« Quantité manuelle v1 », voir js/core/app.js).
const PURCHASE_REFERENCES=Object.freeze({
  'Spaghetti':{amount:500,unit:'g'},
  'Penne':{amount:500,unit:'g'},
  'Coquillettes':{amount:500,unit:'g'},
  'Tagliatelles':{amount:500,unit:'g'},
  'Lasagnes':{amount:500,unit:'g'},
  'Riz à sushi':{amount:500,unit:'g'},
  'Riz arborio':{amount:500,unit:'g'},
  'Riz basmati':{amount:500,unit:'g'},
  'Riz blanc':{amount:500,unit:'g'},
  'Riz complet':{amount:500,unit:'g'},
  'Riz gluant':{amount:500,unit:'g'},
  'Riz jasmin':{amount:500,unit:'g'},
  'Riz long':{amount:500,unit:'g'},
  'Riz noir':{amount:500,unit:'g'},
  'Riz rouge':{amount:500,unit:'g'},
  'Riz sauvage':{amount:500,unit:'g'},
  'Quinoa':{amount:500,unit:'g'},
  'Couscous':{amount:500,unit:'g'},
  'Nouilles chinoises':{amount:250,unit:'g'},
  'Lardons':{amount:200,unit:'g'},
  'Parmesan':{amount:100,unit:'g'},
  'Crème fraîche':{amount:200,unit:'ml'},
  'Crème liquide':{amount:200,unit:'ml'},
  'Crème épaisse':{amount:200,unit:'ml'},
  'Œufs':{amount:6,unit:'piece'},
  'Mascarpone':{amount:250,unit:'g'},
  'Frites surgelées':{amount:1000,unit:'g'},
  'Mozzarella':{amount:125,unit:'g'},
  'Fromage râpé':{amount:200,unit:'g'},
  'Pains burger':{amount:4,unit:'piece'},
  'Pains hot-dog':{amount:4,unit:'piece'},
  'Wraps':{amount:6,unit:'piece'},
  'Galettes de blé':{amount:8,unit:'piece'},
  'Pâte brisée':{amount:1,unit:'piece'},
  'Sauce tomate':{amount:400,unit:'g'},
  'Pesto':{amount:190,unit:'g'},
  'Sauce soja':{amount:150,unit:'ml'},
  'Moutarde':{amount:370,unit:'g'},
  'Miel':{amount:375,unit:'g'},
  'Curry':{amount:40,unit:'g'},
  'Lait de coco':{amount:400,unit:'ml'},
  'Haricots rouges':{amount:400,unit:'g'},
  'Pois chiches':{amount:400,unit:'g'},
  'Tomates pelées':{amount:400,unit:'g'},
  'Maïs en boîte':{amount:300,unit:'g'},
  'Thon en boîte':{amount:140,unit:'g'},
  'Lentilles':{amount:400,unit:'g'},
  'Bouillon cubes':{amount:120,unit:'g'},
  'Farine':{amount:1000,unit:'g'},
  'Sucre':{amount:1000,unit:'g'},
  'Beurre':{amount:250,unit:'g'},
  'Lait':{amount:1000,unit:'ml'},
  'Lait entier':{amount:1000,unit:'ml'},
  'Lait demi-écrémé':{amount:1000,unit:'ml'},
  'Lait écrémé':{amount:1000,unit:'ml'},
  'Lait sans lactose':{amount:1000,unit:'ml'},
  "Lait d'amande":{amount:1000,unit:'ml'},
  "Lait d'avoine":{amount:1000,unit:'ml'},
  'Chapelure':{amount:250,unit:'g'},
  'Croûtons':{amount:100,unit:'g'},
  'Bacon':{amount:100,unit:'g'},
  'Saumon fumé':{amount:150,unit:'g'},
  'Paprika':{amount:40,unit:'g'},
  'Cornichon':{amount:185,unit:'g'},
  'Pain de mie':{amount:500,unit:'g'},
  'Jambon blanc':{amount:4,unit:'piece'},
  'Blanc de poulet':{amount:4,unit:'piece'},
  'Champignons':{amount:250,unit:'g'},
  'Épinards':{amount:300,unit:'g'},
  'Gésiers':{amount:300,unit:'g'},
  'Raclette':{amount:400,unit:'g'},
  'Sauce César':{amount:200,unit:'ml'},
  'Curcuma':{amount:40,unit:'g'},
  'Chili':{amount:40,unit:'g'},
  'Chorizo':{amount:200,unit:'g'},
  'Reblochon':{amount:450,unit:'g'},
  'Chèvre':{amount:200,unit:'g'},
  'Basilic':{amount:20,unit:'g'},
  'Ciboulette':{amount:20,unit:'g'},
  'Persil':{amount:20,unit:'g'},
  'Romarin frais':{amount:20,unit:'g'},
  'Jambon cru':{amount:100,unit:'g'},
  'Rosette':{amount:100,unit:'g'},
  'Gélatine':{amount:9,unit:'piece'},
  'Vin blanc':{amount:750,unit:'ml'},
  'Vanille':{amount:1,unit:'piece'},
  'Feta':{amount:200,unit:'g'},
  'Ricotta':{amount:250,unit:'g'},
  'Burrata':{amount:125,unit:'g'},
  'Camembert':{amount:250,unit:'g'},
  'Cheddar':{amount:200,unit:'g'},
  'Emmental râpé':{amount:200,unit:'g'},
  'Fusilli':{amount:500,unit:'g'},
  'Farfalle':{amount:500,unit:'g'},
  'Linguine':{amount:500,unit:'g'},
  'Macaronis':{amount:500,unit:'g'},
  'Rigatoni':{amount:500,unit:'g'},
  'Conchiglie':{amount:500,unit:'g'},
  'Orecchiette':{amount:500,unit:'g'},
  'Vermicelles':{amount:500,unit:'g'},
  'Semoule':{amount:500,unit:'g'},
  'Boulgour':{amount:500,unit:'g'},
  'Polenta':{amount:500,unit:'g'},
  'Riz rond':{amount:500,unit:'g'},
  'Gnocchis':{amount:500,unit:'g'},
  'Tofu':{amount:250,unit:'g'},
  'Coulis de tomate':{amount:500,unit:'g'},
  'Concentré de tomate':{amount:140,unit:'g'},
  'Maïzena':{amount:400,unit:'g'},
  'Sucre roux':{amount:750,unit:'g'},
  'Sucre glace':{amount:500,unit:'g'},
  'Amandes en poudre':{amount:200,unit:'g'},
  'Noix de coco râpée':{amount:125,unit:'g'},
  'Raisins secs':{amount:250,unit:'g'},
  'Pruneaux':{amount:250,unit:'g'},
  'Abricots secs':{amount:250,unit:'g'},
  'Dattes':{amount:250,unit:'g'},
  'Mâche':{amount:150,unit:'g'},
  'Roquette':{amount:100,unit:'g'},
  'Coriandre':{amount:20,unit:'g'},
  'Menthe':{amount:20,unit:'g'},
  'Thym frais':{amount:20,unit:'g'},
  'Épinards hachés surgelés':{amount:1000,unit:'g'},
  'Haricots verts surgelés':{amount:1000,unit:'g'},
  'Petits pois surgelés':{amount:1000,unit:'g'},
  'Coppa':{amount:100,unit:'g'},
  'Mortadelle':{amount:100,unit:'g'}
});

const PRODUCT_META=new Map();
Object.entries(window.COURSES_CATALOG?.groups||{}).forEach(([category,subgroups])=>{
  Object.entries(subgroups||{}).forEach(([sub,names])=>{
    (Array.isArray(names)?names:[]).forEach(name=>PRODUCT_META.set(name,{category,sub}));
  });
});

// Libellés visibles : mode d'achat / type de conditionnement uniquement.
const DISPLAY_MODE_BY_SUB=Object.freeze({
  'Laits & crèmes':'Bouteille',
  'Yaourts & desserts':'Pot',
  'Fromages':'Poids',
  'Charcuterie':'Barquette',
  'Viandes':'Poids',
  'Poissons & traiteur':'Poids',
  'Surgelés':'Sachet',
  'Boulangerie':'Pièce',
  'Pâtes à tarte':'Pièce',
  'Fruits classiques':'Pièce',
  'Fruits rouges & exotiques':'Poids',
  'Légumes du quotidien':'Poids',
  'Légumes variés':'Poids',
  'Salades & herbes':'Pièce',
  'Pommes de terre & aromates':'Poids',
  'Pâtes, riz & céréales':'Paquet',
  'Conserves':'Boîte',
  'Sauces & condiments':'Flacon',
  'Petit-déjeuner':'Paquet',
  'Biscuits & goûters':'Paquet',
  'Pâtisserie & cuisine':'Paquet',
  'Apéritif':'Sachet',
  'Monde & pratique':'Paquet',
  'Eaux & jus':'Bouteille',
  'Sodas & sirops':'Bouteille',
  'Café & thé':'Boîte',
  'Bières & vins':'Bouteille',
  'Entretien':'Flacon',
  'Lessive':'Flacon',
  'Vaisselle':'Flacon',
  'Papier & sacs':'Paquet',
  'Hygiène':'Flacon',
  'Salle de bain & soins':'Flacon',
  'Enfant':'Paquet',
  'Produits laitiers':'Pot',
  'Poissons en conserve':'Boîte',
  'Traiteur frais':'Pièce'
});

const DISPLAY_MODE_BY_PRODUCT=Object.freeze({
  "Biscottes":"Paquet",
  "Pain pita":"Paquet",
  "Pain naan":"Paquet",
  "Pâte sablée":"Rouleau",
  "Crème anglaise":"Brique",
  "Flageolets":"Boîte",
  "Noix de pécan":"Sachet",
  "Noix du Brésil":"Sachet",
  "Pruneaux":"Sachet",
  "Figues sèches":"Sachet",
  "Crème de marrons":"Pot",
  "Huile de sésame":"Bouteille",

  "Tofu":"Barquette",
  "Lait de soja":"Bouteille",
  "Haricots blancs":"Boîte",
  "Haricots verts en boîte":"Boîte",
  "Choux de Bruxelles":"Pièce",
  "Chou blanc":"Pièce",
  "Pamplemousse":"Pièce",
  "Pastèque":"Pièce",
  "Dattes":"Sachet",
  "Abricots secs":"Sachet",
  "Raisins secs":"Sachet",
  "Bagels":"Paquet",
  "Crème de coco":"Boîte",

  "Emmental râpé":"Sachet",
  "Parmesan râpé":"Sachet",
  "Mozzarella en billes":"Sachet",
  "Pain de mie complet":"Paquet",
  "Coulis de tomate":"Pot",
  "Crème dessert caramel":"Pot",
  "Confiture pêche":"Pot",
  "Confiture figue":"Pot",
  "Jus de poire":"Bouteille",
  "Petites pâtes bébé":"Paquet",
  "Purée bébé":"Paquet",
  "Épinards hachés surgelés":"Sachet",
  "Liquide vaisselle mains sensibles":"Flacon",
  "Brossettes interdentaires":"Paquet",
  "Fil dentaire":"Boîte",

  'Raisin':'Poids',
  'Côtes de porc':'Pièce','Escalopes de poulet':'Pièce','Filets de poulet':'Pièce','Merguez':'Pièce','Saucisses':'Pièce','Steaks hachés':'Pièce',
  'Cabillaud':'Pièce','Saumon':'Pièce','Thon frais':'Pièce','Truite':'Pièce',
  'Crème fraîche':'Pot','Crème liquide':'Brique','Crème épaisse':'Pot','Œufs':'Boîte','Mascarpone':'Pot',
  'Beurre':'Plaquette','Camembert':'Pièce','Chèvre':'Pièce','Mozzarella':'Sachet','Raclette':'Barquette','Reblochon':'Pièce','Fromage râpé':'Sachet',
  'Saucisson':'Pièce','Chorizo':'Pièce','Pâté':'Barquette','Rillettes':'Pot',
  'Surimi':'Paquet','Saumon fumé':'Paquet','Poisson pané':'Boîte','Quiche':'Pièce','Pâtes fraîches':'Paquet',
  'Glace vanille':'Pot','Glace chocolat':'Pot','Glaçons':'Sac',
  'Pain de mie':'Paquet','Brioche':'Paquet','Croissants':'Paquet','Pains au chocolat':'Paquet','Wraps':'Paquet','Pains burger':'Paquet','Pains hot-dog':'Paquet','Galettes de blé':'Paquet','Pâte brisée':'Pièce',
  'Citrons':'Pièce','Kiwis':'Pièce','Fraises':'Barquette','Framboises':'Barquette','Myrtilles':'Barquette','Mûres':'Barquette',
  'Ananas':'Pièce','Mangue':'Pièce','Avocat':'Pièce','Noix de coco':'Pièce','Grenade':'Pièce','Fruit de la passion':'Pièce','Melon':'Pièce',
  'Concombres':'Pièce','Brocoli':'Pièce','Chou-fleur':'Pièce','Épinards':'Sachet','Poireaux':'Botte',
  'Champignons':'Barquette','Courge':'Pièce','Potiron':'Pièce','Butternut':'Pièce','Fenouil':'Pièce','Céleri':'Pièce','Artichauts':'Pièce','Asperges':'Botte','Maïs':'Pièce','Radis':'Botte',
  'Mâche':'Sachet','Roquette':'Sachet','Endives':'Sachet',
  'Persil':'Botte','Ciboulette':'Botte','Basilic':'Botte','Coriandre':'Botte','Menthe':'Botte','Thym frais':'Botte','Romarin frais':'Botte',
  'Ail':'Pièce','Piments':'Pièce','Citron vert':'Pièce','Olives fraîches':'Barquette',
  'Mayonnaise':'Pot','Moutarde':'Pot','Sauce tomate':'Pot','Pesto':'Pot','Sauce César':'Flacon','Vinaigre balsamique':'Bouteille','Vinaigre de vin':'Bouteille','Vinaigre de cidre':'Bouteille','Huile d\'olive':'Bouteille','Huile de tournesol':'Bouteille',
  'Café en grains':'Paquet','Café moulu':'Pot','Café soluble':'Pot','Thé noir':'Boîte','Thé vert':'Boîte','Chocolat en poudre':'Boîte','Céréales':'Boîte','Céréales Lion':'Boîte','Miel':'Pot','Pâte à tartiner':'Pot',
  'Bonbons':'Sachet','Chocolat blanc':'Tablette','Chocolat noir':'Tablette','Chocolat au lait':'Tablette','Pancakes':'Paquet','Muffins':'Paquet','Beurre de cacahuète':'Pot','Pop-corn':'Sachet','Gressins':'Paquet','Biscuits apéritifs':'Paquet',
  'Levure chimique':'Sachet','Levure boulangère':'Sachet','Maïzena':'Boîte','Vanille':'Sachet','Pépites chocolat':'Sachet','Noix de coco râpée':'Sachet','Amandes en poudre':'Sachet','Gélatine':'Paquet',
  'Olives':'Pot','Crackers':'Paquet','Tapenade':'Pot','Houmous':'Pot',
  'Nouilles instantanées':'Paquet','Nouilles chinoises':'Paquet','Tortillas':'Paquet','Couscous':'Paquet','Curry':'Flacon','Lait de coco':'Boîte','Harissa':'Tube','Guacamole':'Pot','Purée en flocons':'Paquet','Bouillon cubes':'Boîte','Soupes en brique':'Brique','Croûtons':'Sachet','Curcuma':'Flacon','Paprika':'Flacon','Chili':'Flacon',
  'Chicorée':'Pot','Matcha':'Boîte','Filtres à café':'Boîte',
  'Éponges magiques':'Paquet','Lingettes ménage':'Paquet','Bicarbonate':'Paquet','Vinaigre ménager':'Bouteille',
  'Lessive capsules':'Boîte','Lessive poudre':'Paquet','Lingettes anti-décoloration':'Boîte','Filet de lavage':'Pièce','Pinces à linge':'Paquet','Sacs linge délicat':'Paquet',
  'Tablettes lave-vaisselle':'Boîte','Sel lave-vaisselle':'Paquet','Éponges':'Paquet','Grattoirs':'Paquet','Gants ménage':'Paire','Torchons':'Paquet','Essuie-verres':'Paquet',
  'Papier aluminium':'Rouleau','Film alimentaire':'Rouleau','Papier cuisson':'Rouleau',
  'Dentifrice':'Tube','Brosses à dents':'Pièce','Cotons-tiges':'Boîte','Disques coton':'Paquet','Mouchoirs poche':'Paquet','Papier toilette humide':'Paquet',
  'Crème hydratante':'Tube','Crème mains':'Tube','Baume lèvres':'Stick','Rasoirs':'Paquet','Coton':'Paquet','Protections hygiéniques':'Paquet','Pansements':'Boîte','Thermomètre piles':'Pièce','Pile AAA':'Paquet',
  'Lait infantile':'Boîte','Petits pots':'Pot','Compotes bébé':'Pot','Croquettes chat':'Sac','Pâtée chat':'Boîte','Litière chat':'Sac','Croquettes chien':'Sac','Sacs déjections':'Paquet','Friandises animaux':'Paquet',
  "Piles AA":"Paquet",
  "Pile 9V":"Paquet",
  "Piles CR2032":"Paquet",
  "Piles CR2025":"Paquet",
  "Piles CR2450":"Paquet",
  "Piles CR123A":"Paquet",
  "Piles LR44":"Paquet",
  "Cornichon":"Pot",
  "Gâteaux bébé":"Paquet",
  "Biscuits bébé":"Paquet",
  "Boudoirs bébé":"Paquet",
  "Galettes de riz bébé":"Paquet",
  "Céréales infantiles":"Boîte",
  "Desserts lactés bébé":"Pot",
  "Confiture fraise":"Pot",
  "Confiture mirabelles":"Pot",
  "Confiture abricot":"Pot",
  "Confiture cerise":"Pot",
  "Confiture framboise":"Pot",
  "Confiture fruits rouges":"Pot",
  "Confiture mûre":"Pot",
  "Confiture myrtille":"Pot",
  "Confiture orange":"Pot",
  "Chips":"Paquet",
  "Pâte feuilletée":"Paquet",
  "Kinder Maxi":"Boîte",
  "Ricard":"Bouteille",
  "Rhum":"Bouteille",
  "Gin":"Bouteille",
  "Sel":"Paquet",
  "Poivre":"Pot",
  "Amandes":"Pot",
  "Cheddar":"Paquet",
  "Pâte à pizza":"Rouleau",
  "Peperroni":"Paquet",
  "Mozzarella râpée":"Sachet",
  "Sauce burger":"Bouteille",
  "Sauce Béarnaise":'Pot',
  "Sauce au poivre":'Pot',
  "Sauce aux champignons":'Pot',
  "Sauce au roquefort":'Pot',
  "Sauce hollandaise":'Pot',
  "Sauce miel-moutarde":'Pot',
  "Sauce tartare":'Pot',
  "Sauce algérienne":'Pot',
  "Sauce samouraï":'Pot',
  "Sauce andalouse":'Pot',
  "Sauce aigre-douce":'Pot',
  "Sauce blanche":'Pot',
  "Sauce curry":'Pot',
  "Sauce napolitaine":'Pot',
  "Sauce ranch":'Pot',
  "Sauce teriyaki":'Pot',
  "Coulis de fruit":"Bouteille",

  "Speculos":"Paquet",
  "Spéculoos":"Paquet",
  "Alcool 70":"Bouteille",
  "Sirot d’érable":"Bouteille",
  "Sirop d’érable":"Bouteille",
  "Granola":"Sachet",
  "Lave glace":"Bouteille",
  "Bolognaise":"Pot",
  "Soignon":"Pièce",
  "Burrata":"Pot","Ricotta":"Pot","Feta":"Barquette","Gnocchis":"Paquet","Yaourt à boire":"Bouteille",
  "Glace Nuii":"Boîte",

  "Tomate cerise":"Barquette",
  "Céréales Trésor":"Boîte",
  "Pulco Citron-Fraise":"Bouteille",
  "Nutella":"Pot",
  "Gésiers":"Barquette",
  "Mayomix":"Bouteille",
  "Riz rond":"Paquet",
  "Feuilles de laurier":"Sachet",
  "Feuilles de nori":"Paquet",
  "Noix de Saint-Jacques":"Barquette",
  "Ras el-hanout":"Sachet",
  "Tomates séchées":"Boîte"
});

// Modes techniques conservés séparément pour le modèle de doublons Home Assistant.
const TECHNICAL_MODE_BY_SUB=Object.freeze({
  'Laits & crèmes':'Volume',
  'Yaourts & desserts':'Pot',
  'Fromages':'Poids',
  'Charcuterie':'Barquette',
  'Viandes':'Poids',
  'Poissons & traiteur':'Poids',
  'Surgelés':'Sachet',
  'Boulangerie':'Pièce',
  'Pâtes à tarte':'Pièce',
  'Fruits classiques':'Poids',
  'Fruits rouges & exotiques':'Poids',
  'Légumes du quotidien':'Poids',
  'Légumes variés':'Poids',
  'Salades & herbes':'Pièce',
  'Pommes de terre & aromates':'Poids',
  'Pâtes, riz & céréales':'Paquet',
  'Conserves':'Boîte',
  'Sauces & condiments':'Flacon',
  'Petit-déjeuner':'Paquet',
  'Biscuits & goûters':'Paquet',
  'Pâtisserie & cuisine':'Paquet',
  'Apéritif':'Sachet',
  'Monde & pratique':'Sachet',
  'Eaux & jus':'Bouteille',
  'Sodas & sirops':'Bouteille',
  'Café & thé':'Boîte',
  'Bières & vins':'Bouteille',
  'Entretien':'Flacon',
  'Lessive':'Flacon',
  'Vaisselle':'Flacon',
  'Papier & sacs':'Paquet',
  'Hygiène':'Flacon',
  'Salle de bain & soins':'Flacon',
  'Enfant':'Paquet',
  'Produits laitiers':'Pot',
  'Poissons en conserve':'Boîte',
  'Traiteur frais':'Pièce'
});

const TECHNICAL_MODE_BY_PRODUCT=Object.freeze({
  'Surimi':'Paquet','Poisson pané':'Boîte','Quiche':'Pièce','Pâtes fraîches':'Paquet','Pâte brisée':'Pièce',
  'Ananas':'Pièce','Mangue':'Pièce','Avocat':'Pièce','Noix de coco':'Pièce','Grenade':'Pièce','Fruit de la passion':'Pièce','Melon':'Pièce',
  'Citrons':'Pièce','Concombres':'Pièce','Brocoli':'Pièce','Chou-fleur':'Pièce','Courge':'Pièce','Potiron':'Pièce','Butternut':'Pièce','Fenouil':'Pièce','Céleri':'Pièce','Artichauts':'Pièce',
  'Ail':'Pièce','Piments':'Pièce','Citron vert':'Pièce',
  'Beurre':'Poids','Burrata':'Pot','Ricotta':'Pot','Feta':'Barquette','Gnocchis':'Paquet','Yaourt à boire':'Bouteille'
});

// Une occurrence synchronisée avec Home Assistant représente 100 g (ou 100 ml)
// pour les produits vendus à quantité variable. Cela conserve le modèle actuel
// de quantité par doublons tout en permettant aux plats de transporter leur besoin réel.
// Université Lyon 1 (tableau des masses moyennes, 2 pages), Réseau Canopé,
// et formats unitaires observés en grande distribution ; références détaillées dans AGENTS.md.
// Jamais de repli sur 100 g pour une unité manuelle non documentée.
const MANUAL_UNIT_GRAMS=Object.freeze({
  'Carottes':125,'Courgettes':200,'Tomates':130,'Pommes de terre':160,
  'Aubergines':400,'Oignons jaunes':100,'Oignons rouges':100,'Échalotes':25,
  'Poireaux':150,'Poivrons':150,'Artichauts':300,'Chou-fleur':1500,'Chou rouge':1500,
  'Navets':200,'Ananas':1800,'Mangue':400,'Baguette':250,
  'Filets de poulet':150,'Escalopes de poulet':120,'Saumon':125,
  'Abricots':45,'Bananes':150,'Citrons':120,'Citron vert':100,
  'Clémentines':70,'Kiwis':100,'Oranges':200,'Pamplemousse':400,
  'Pêches':150,'Poires':120,'Pommes':150,'Concombres':200,
  'Ail':80,'Salade verte':300,'Brocoli':500,'Avocat':200,
  'Betteraves':300,'Butternut':2000,'Endives':150,'Fenouil':250,
  'Patates douces':250,'Piments':25,'Potiron':2000,'Radis':15,
  'Tomate cerise':15,'Choux de Bruxelles':30,'Nectarines':150,'Grenade':300,
  'Fruit de la passion':80,'Pastèque':3000,'Raisin':250
});
const VARIABLE_PURCHASE_STEPS=Object.freeze({
  'Poids':{amount:100,unit:'g'},
  'Coupe':{amount:100,unit:'g'},
  'Volume':{amount:100,unit:'ml'}
});

// Besoin culinaire par défaut. Les recettes natives ont désormais leur propre base pour 2 personnes.
const NEED_PER_PERSON=Object.freeze({
  'Spaghetti':100,'Penne':100,'Coquillettes':100,'Tagliatelles':100,'Lasagnes':100,
  'Riz basmati':70,'Riz long':70,'Quinoa':70,'Couscous':50,'Nouilles chinoises':90,
  'Lardons':50,'Parmesan':25,'Crème fraîche':35,'Crème liquide':125,'Œufs':1,
  'Poulet':125,'Escalopes de poulet':125,'Viande hachée':110,'Bœuf':125,
  'Steaks hachés':1,'Saucisses':1,'Merguez':2,
  'Saumon':150,'Cabillaud':150,'Crevettes':100,'Moules':500,'Saumon fumé':50,'Frites surgelées':200,
  'Mozzarella':62.5,'Fromage râpé':35,'Emmental':40,'Raclette':200,'Reblochon':100,'Chèvre':50,
  'Jambon blanc':1,'Jambon cru':25,'Rosette':25,'Chorizo':40,'Blanc de poulet':2,
  'Pains burger':1,'Pains hot-dog':2,'Wraps':1,'Galettes de blé':1,'Pâte brisée':0.5,
  'Pain de mie':70,'Pain':100,'Baguette':60,
  'Sauce tomate':100,'Pesto':15,'Sauce soja':15,'Sauce César':30,'Moutarde':5,'Miel':7.5,'Curry':5,'Paprika':4,'Curcuma':2.5,'Chili':3,'Lait de coco':50,
  'Haricots rouges':100,'Pois chiches':100,'Tomates pelées':100,'Maïs en boîte':60,'Thon en boîte':70,'Lentilles':70,
  'Tomates':100,'Carottes':85,'Courgettes':100,'Aubergines':80,'Poivrons':85,'Champignons':100,
  'Brocoli':150,'Haricots verts':150,'Épinards':100,'Poireaux':150,'Pommes de terre':225,
  'Oignons jaunes':50,'Oignons rouges':50,'Salade verte':0.25,'Avocat':0.5,'Concombres':0.25,
  'Citrons':0.25,'Ail':0.05,'Piments':0.5,'Gingembre':10,'Basilic':4,'Romarin frais':2,'Noix':25,
  'Farine':65,'Sucre':25,'Beurre':20,'Lait':75,'Lait entier':250,'Vin blanc':20,'Gélatine':1.5,'Chapelure':20,'Croûtons':25,'Vanille':0.25
});

const RECIPE_UNITS=Object.freeze({
  'Crème fraîche':'ml','Crème liquide':'ml','Crème épaisse':'ml','Sauce soja':'ml','Sauce César':'ml','Lait de coco':'ml','Lait':'ml','Lait entier':'ml','Vin blanc':'ml',
  'Œufs':'piece','Steaks hachés':'piece','Saucisses':'piece','Merguez':'piece','Jambon blanc':'piece',
  'Blanc de poulet':'piece','Pains burger':'piece','Pains hot-dog':'piece','Wraps':'piece','Pâte brisée':'piece','Gélatine':'piece','Piments':'piece',
  'Galettes de blé':'piece','Salade verte':'piece','Avocat':'piece','Concombres':'piece','Citrons':'piece','Ail':'piece','Vanille':'piece',
  // Raisin : affiché « Poids », choisi en grammes (grappe de 250 g) malgré sa sous-catégorie de fruits à la pièce.
  'Raisin':'g'
});

const DISH_NEEDS_FOR_TWO=Object.freeze({
  'Veau aux carottes':{'Veau':300,'Carottes':300,'Oignons jaunes':100,'Bouillon cubes':5,'Feuilles de laurier':1},

  'Bœuf bourguignon':{'Bœuf':300,'Vin rouge':250,'Carottes':250,'Oignons jaunes':100,'Champignons':150,'Thym frais':2},
  'Blanquette de veau':{'Veau':300,'Carottes':250,'Champignons':150,'Oignons jaunes':100,'Crème fraîche':100,'Farine':15,'Bouillon cubes':5,'Beurre':15},
  'Terrine de saumon':{'Saumon':250,'Œufs':2,'Crème fraîche':100,'Ciboulette':10,'Citrons':1},

  'Salade gésiers':{'Salade verte':0.5,'Gésiers':150,'Bacon':100,'Croûtons':40,'Noix':25},
  'Steak tartare':{'Bœuf':300,'Cornichon':40,'Échalotes':50,'Moutarde':15,'Œufs':2,'Persil':8},
  'Spaghetti carbonara':{'Spaghetti':200,'Lardons':100,'Œufs':2,'Parmesan':80},
  'Spaghetti bolognaise':{'Spaghetti':200,'Viande hachée':200,'Sauce tomate':200,'Oignons jaunes':100,'Carottes':100,'Ail':0.2},
  'Penne poulet crème':{'Penne':200,'Poulet':250,'Crème fraîche':100,'Champignons':200,'Parmesan':40},
  'Pâtes tomate mozzarella':{'Penne':200,'Sauce tomate':200,'Mozzarella':125,'Basilic':8},
  'Lasagnes bolognaise':{'Lasagnes':125,'Viande hachée':250,'Sauce tomate':250,'Fromage râpé':80,'Crème fraîche':100},
  'Tagliatelles au saumon':{'Tagliatelles':200,'Saumon':250,'Crème fraîche':150,'Citrons':0.5},
  'Pâtes pesto poulet':{'Penne':200,'Poulet':250,'Pesto':50,'Parmesan':30},
  'Penne chorizo poivrons':{'Penne':180,'Chorizo':80,'Sauce tomate':200,'Poivrons':200},
  'Burger maison':{'Pains burger':2,'Steaks hachés':2,'Emmental':60,'Tomates':120,'Salade verte':0.5,'Oignons rouges':50},
  'Tacos bœuf':{'Galettes de blé':4,'Viande hachée':200,'Fromage râpé':60,'Tomates':120,'Salade verte':0.5,'Avocat':1},
  'Chili con carne':{'Viande hachée':200,'Haricots rouges':200,'Tomates pelées':200,'Oignons jaunes':50,'Riz basmati':140,'Chili':6},
  'Couscous merguez':{'Couscous':100,'Merguez':4,'Carottes':300,'Courgettes':150,'Pois chiches':100,'Tomates':250,'Bouillon cubes':10},
  'Steak pommes de terre':{'Steaks hachés':2,'Pommes de terre':500,'Salade verte':0.5},
  'Saucisses pommes de terre':{'Saucisses':2,'Pommes de terre':500,'Oignons jaunes':100},
  'Tartiflette':{'Pommes de terre':500,'Reblochon':225,'Lardons':100,'Oignons jaunes':100,'Crème fraîche':30,'Vin blanc':40},
  'Raclette':{'Raclette':400,'Pommes de terre':500,'Jambon blanc':2,'Jambon cru':50,'Rosette':50},
  'Poulet curry':{'Poulet':250,'Riz basmati':140,'Lait de coco':150,'Oignons jaunes':100,'Curry':10},
  'Poulet riz légumes':{'Poulet':250,'Riz basmati':140,'Poivrons':150,'Courgettes':150,'Carottes':150},
  'Wrap poulet crudités':{'Wraps':2,'Poulet':200,'Salade verte':0.5,'Tomates':150,'Avocat':1},
  'Poulet crème champignons':{'Poulet':250,'Crème fraîche':100,'Champignons':250,'Riz basmati':140},
  'Salade César':{'Salade verte':0.5,'Filets de poulet':200,'Parmesan':40,'Croûtons':50,'Sauce César':60},
  'Poulet tomate mozzarella':{'Escalopes de poulet':250,'Mozzarella':125,'Tomates':200,'Sauce tomate':100},
  'Poulet brocoli riz':{'Poulet':250,'Brocoli':300,'Riz basmati':140,'Crème fraîche':60},
  'Fajitas poulet':{'Galettes de blé':4,'Poulet':250,'Poivrons':200,'Oignons rouges':100,'Avocat':1},
  'Saumon riz brocoli':{'Saumon':300,'Riz basmati':140,'Brocoli':300,'Citrons':0.5},
  'Cabillaud pommes de terre':{'Cabillaud':300,'Pommes de terre':300,'Haricots verts':300,'Citrons':0.5},
  'Crevettes nouilles asiatiques':{'Crevettes':200,'Nouilles chinoises':180,'Poivrons':150,'Carottes':150,'Sauce soja':30},
  'Salade saumon avocat':{'Saumon fumé':100,'Avocat':1,'Salade verte':0.5,'Tomates':150,'Citrons':0.5},
  'Salade thon riz maïs':{'Thon en boîte':140,'Riz long':120,'Maïs en boîte':150,'Tomates':150,'Concombres':0.5},
  'Moules frites':{'Moules':1000,'Frites surgelées':400},
  'Hot-dog':{'Pains hot-dog':4,'Saucisses':4,'Oignons jaunes':100},
  'Omelette jambon fromage':{'Œufs':4,'Jambon blanc':2,'Fromage râpé':60,'Champignons':150},
  'Croque-monsieur':{'Pain de mie':140,'Jambon blanc':2,'Emmental':80,'Crème fraîche':60},
  'Pizza wrap':{'Wraps':2,'Sauce tomate':150,'Mozzarella':125,'Jambon blanc':2},
  'Bruschetta tomate mozzarella':{'Baguette':120,'Tomates':250,'Mozzarella':125,'Basilic':8},
  'Sandwich poulet':{'Pain':200,'Blanc de poulet':4,'Salade verte':0.5,'Tomates':150},
  'Curry pois chiches':{'Pois chiches':200,'Lait de coco':150,'Tomates pelées':200,'Épinards':200,'Riz basmati':140,'Curry':10,'Oignons jaunes':80,'Ail':0.1},
  'Buddha bowl quinoa':{'Quinoa':140,'Avocat':1,'Pois chiches':160,'Carottes':150,'Concombres':0.5},
  'Gratin de courgettes':{'Courgettes':500,'Crème fraîche':100,'Fromage râpé':50,'Œufs':1},
  'Ratatouille':{'Tomates':250,'Courgettes':160,'Aubergines':160,'Poivrons':160,'Oignons jaunes':100,'Ail':0.1},
  'Salade chèvre noix':{'Salade verte':0.5,'Chèvre':100,'Noix':20,'Tomates':150},
  'Pâtes pesto mozzarella':{'Penne':200,'Pesto':30,'Mozzarella':125,'Tomates':150},
  'Chili sin carne':{'Haricots rouges':200,'Maïs en boîte':100,'Tomates pelées':200,'Poivrons':150,'Oignons jaunes':100,'Riz basmati':140,'Carottes':100,'Chili':6},
  'Riz champignons parmesan':{'Riz long':140,'Champignons':300,'Parmesan':40,'Crème fraîche':60},
  'Poulet parmesan tomate':{'Escalopes de poulet':250,'Sauce tomate':200,'Parmesan':40,'Mozzarella':75,'Chapelure':35,'Farine':25,'Œufs':1},
  'Poulet miel moutarde':{'Poulet':250,'Miel':15,'Moutarde':10,'Crème fraîche':60,'Oignons rouges':100},
  'Poulet teriyaki riz':{'Poulet':250,'Riz basmati':140,'Sauce soja':30,'Miel':20,'Gingembre':20},
  'Poulet paprika crème':{'Poulet':250,'Crème fraîche':100,'Riz basmati':140,'Oignons jaunes':100,'Paprika':8},
  'Poulet pommes de terre au four':{'Poulet':250,'Pommes de terre':400,'Oignons jaunes':100,'Romarin frais':4},
  'Riz poulet curry coco':{'Poulet':250,'Riz basmati':140,'Lait de coco':150,'Curry':10,'Oignons jaunes':100},
  'Riz sauté poulet légumes':{'Poulet':200,'Riz basmati':140,'Poivrons':150,'Carottes':100,'Œufs':2,'Sauce soja':30},
  'Riz crevettes légumes':{'Crevettes':200,'Riz basmati':140,'Poivrons':150,'Carottes':100,'Œufs':2,'Sauce soja':30},
  'Bœuf riz poivrons':{'Bœuf':250,'Riz basmati':140,'Poivrons':200,'Oignons jaunes':100,'Sauce soja':30},
  'Bœuf sauce tomate pommes de terre':{'Bœuf':250,'Pommes de terre':400,'Sauce tomate':200,'Oignons jaunes':100,'Carottes':150},
  'Hachis parmentier':{'Viande hachée':250,'Pommes de terre':500,'Lait':100,'Beurre':20,'Oignons jaunes':50,'Fromage râpé':40},
  'Boulettes sauce tomate':{'Viande hachée':250,'Sauce tomate':200,'Œufs':1,'Chapelure':25,'Oignons jaunes':50},
  'Gratin pommes de terre jambon':{'Pommes de terre':500,'Jambon blanc':2,'Crème fraîche':100,'Fromage râpé':60},
  'Gratin brocoli poulet':{'Brocoli':350,'Poulet':250,'Crème fraîche':100,'Fromage râpé':50},
  'Quiche lorraine':{'Pâte brisée':1,'Œufs':2,'Lardons':100,'Crème fraîche':100,'Lait':100},
  'Quiche poireaux chèvre':{'Pâte brisée':1,'Poireaux':300,'Chèvre':100,'Œufs':2,'Crème fraîche':100},
  'Tarte tomate mozzarella':{'Pâte brisée':1,'Tomates':300,'Mozzarella':125,'Moutarde':20,'Basilic':8},
  'Salade poulet avocat':{'Poulet':200,'Avocat':1,'Salade verte':0.5,'Tomates':150},
  'Salade César saumon':{'Salade verte':0.5,'Saumon':250,'Parmesan':40,'Croûtons':50,'Sauce César':60,'Citrons':0.5},
  'Salade mozzarella avocat':{'Mozzarella':125,'Avocat':1,'Tomates':200,'Salade verte':0.5},
  'Saumon pommes de terre':{'Saumon':300,'Pommes de terre':400,'Citrons':0.5},
  'Saumon crème épinards':{'Saumon':300,'Crème fraîche':60,'Épinards':200,'Riz basmati':140},
  'Cabillaud riz légumes':{'Cabillaud':300,'Riz basmati':140,'Poivrons':150,'Courgettes':150,'Carottes':150},
  'Crevettes curry coco':{'Crevettes':200,'Riz basmati':140,'Lait de coco':150,'Curry':10,'Oignons jaunes':50},
  'Poêlée pommes de terre saucisses':{'Saucisses':2,'Pommes de terre':500,'Oignons jaunes':100},
  'Poêlée poulet courgettes':{'Poulet':250,'Courgettes':300,'Oignons jaunes':100,'Ail':0.1},
  'Croque poulet fromage':{'Pain de mie':140,'Blanc de poulet':4,'Emmental':80,'Crème fraîche':60},
  'Boulettes riz':{'Viande hachée':250,'Riz basmati':140,'Sauce tomate':200,'Œufs':1,'Chapelure':25},
  'Coquillettes jambon':{'Coquillettes':200,'Jambon blanc':2,'Crème fraîche':60,'Fromage râpé':60},
  'Couscous poulet légumes':{'Couscous':100,'Poulet':200,'Carottes':150,'Courgettes':150,'Oignons jaunes':100,'Bouillon cubes':10},
  'Gratin pommes de terre':{'Pommes de terre':500,'Crème fraîche':150,'Fromage râpé':80},
  'Pâtes jambon':{'Penne':200,'Jambon blanc':2,'Crème fraîche':60},
  'Purée carotte poulet':{'Pommes de terre':300,'Carottes':300,'Poulet':200,'Lait':120,'Beurre':20},
  'Risotto poulet':{'Riz long':160,'Poulet':200,'Parmesan':40,'Crème fraîche':40,'Bouillon cubes':10,'Oignons jaunes':50},
  'Saumon brocoli':{'Saumon':250,'Brocoli':300,'Riz basmati':120},
  'Steak frites':{'Steaks hachés':2,'Frites surgelées':400},
  'Velouté carottes':{'Carottes':300,'Pommes de terre':150,'Crème fraîche':60,'Oignons jaunes':80},
  'Sushis':{'Saumon':200,'Riz long':160,'Avocat':1,'Concombres':0.5},
  'Crème brûlée':{'Crème liquide':250,'Œufs':3,'Sucre':50,'Vanille':0.5,'Sucre roux':20},

  'Riz au lait':{'Lait entier':500,'Riz long':60,'Sucre':40,'Vanille':0.5},
  'Rougail saucisse':{'Saucisses':2,'Tomates pelées':400,'Oignons jaunes':50,'Ail':0.1,'Piments':1,'Riz long':140,'Gingembre':10,'Curcuma':5}
});

// Préparations entières : besoins pour un moule, conservés séparément des bases historiques.
const COLLECTIVE_RECIPES=Object.freeze({
  'Quiche lorraine':Object.freeze({servings:6,needs:Object.freeze({'Pâte brisée':1,'Œufs':3,'Lardons':200,'Crème fraîche':200,'Lait':200})}),
  'Quiche poireaux chèvre':Object.freeze({servings:6,needs:Object.freeze({'Pâte brisée':1,'Poireaux':450,'Chèvre':200,'Œufs':3,'Crème fraîche':200})}),
  'Tarte tomate mozzarella':Object.freeze({servings:4,needs:Object.freeze({'Pâte brisée':1,'Tomates':600,'Mozzarella':125,'Moutarde':20,'Basilic':8})}),
  'Terrine de saumon':Object.freeze({servings:6,needs:Object.freeze({'Saumon':500,'Œufs':3,'Crème fraîche':250,'Ciboulette':10,'Citrons':1})}),
});
// Les notes partagées gardent les grammes nets de référence (pas une nouvelle unité).
const DRAINED_REFERENCES=Object.freeze({'Haricots rouges':240,'Pois chiches':240,'Maïs en boîte':280});
function nativeReferenceNeed(name,amount){
  if(name==='Œufs')return Math.ceil(amount);
  const drained=Object.hasOwn(DRAINED_REFERENCES,name)?DRAINED_REFERENCES[name]:null;
  return drained?Math.floor(amount*PURCHASE_REFERENCES[name].amount/drained*100+1e-8)/100:amount;
}
const BASE_SERVINGS=2;
let dialog=null;
let list=null;
let products=null;
let shoppingList=null;
let pending=false;
let productFrame=0;
let shoppingListFrame=0;
let dishFrame=0;
let eventsBound=false;
let migrationRunning=false;
let migrationSignature='';
let migrationGeneration=0;
const STORAGE_SERVINGS='courses-dish-servings-v1';
const STORAGE_RECIPE_NEEDS='courses-dish-need-overrides-v2';
const STORAGE_COLLECTIVE_NEEDS='courses-dish-collective-overrides-v1';
const LEGACY_STORAGE_RECIPE_NEEDS='courses-dish-need-overrides-v1';
const STORAGE_DISH_CONTRIBUTIONS='courses-dish-contributions-v1';
let recipeNeedOverrides=readRecipeNeedOverrides();
let collectiveNeedOverrides=readCollectiveNeedOverrides();
let dishContributions=readDishContributions();

window.COURSES_PRODUCT_PACKS=PURCHASE_REFERENCES;

function servings(){
  const input=dialog?.querySelector('.dish-servings-value');
  const value=Math.round(Number(input?.value)||BASE_SERVINGS);
  return Math.max(1,Math.min(12,value));
}
function currentDish(){
  return dialog?.querySelector('.dish-sheet-head h2')?.textContent?.trim()||'';
}
function purchaseReferenceFor(name){
  const reference=PURCHASE_REFERENCES[name];
  return reference&&Number(reference.amount)>0?reference:null;
}
function purchaseLabel(name){
  const explicit=DISPLAY_MODE_BY_PRODUCT[name];
  if(explicit)return explicit;
  const meta=PRODUCT_META.get(name);
  return DISPLAY_MODE_BY_SUB[meta?.sub]||'Unité';
}
function catalogDisplayLabel(name){return purchaseLabel(name)}
function technicalMode(name){
  const explicit=TECHNICAL_MODE_BY_PRODUCT[name];
  if(explicit)return explicit;
  const meta=PRODUCT_META.get(name);
  return TECHNICAL_MODE_BY_SUB[meta?.sub]||'Unité';
}
// Fruits vendus à la pièce dans le catalogue (Pommes, Bananes, Poires…) : comptés à la pièce dans les plats aussi.
const RECIPE_PIECE_SUBS=new Set(['Fruits classiques']);
function variablePurchaseStepFor(name){
  if(purchaseReferenceFor(name))return null;
  const step=VARIABLE_PURCHASE_STEPS[technicalMode(name)];
  if(!step)return null;
  // Un fruit compté à la pièce n'a pas de pas de 100 g : sinon « 1 banane » s'affichait « 100 pièces ».
  const recipeUnit=RECIPE_UNITS[name]||(RECIPE_PIECE_SUBS.has(PRODUCT_META.get(name)?.sub)?'piece':'g');
  return recipeUnit===step.unit?step:null;
}
function recipeUnitFor(name){
  return RECIPE_UNITS[name]||purchaseReferenceFor(name)?.unit||(RECIPE_PIECE_SUBS.has(PRODUCT_META.get(name)?.sub)?'piece':'')||variablePurchaseStepFor(name)?.unit||'g';
}
function auditPurchaseModes(){
  const missing=[];
  PRODUCT_META.forEach((meta,name)=>{
    if(DISPLAY_MODE_BY_PRODUCT[name]||DISPLAY_MODE_BY_SUB[meta?.sub])return;
    missing.push(name);
  });
  if(missing.length)console.warn('Catalogue : mode d’achat non défini',missing);
}
function sanitizeRecipeNeeds(raw,scale=1){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
  const clean={};
  Object.entries(raw).forEach(([dish,values])=>{
    if(!values||typeof values!=='object'||Array.isArray(values))return;
    const dishValues={};
    Object.entries(values).forEach(([name,value])=>{
      const amount=Number(value)*scale;
      if(PRODUCT_META.has(name)&&Number.isFinite(amount)&&amount>0)dishValues[name]=roundStoredNeed(amount);
    });
    if(Object.keys(dishValues).length)clean[String(dish)]=dishValues;
  });
  return clean;
}
// Base enregistrée au dix-millième : 250 g réglés pour 3 personnes (166,6667 g pour 2) redonnent bien 250 g.
function roundStoredNeed(amount){return Math.round(amount*10000)/10000}
function readRecipeNeedOverrides(){
  try{
    const current=JSON.parse(localStorage.getItem(STORAGE_RECIPE_NEEDS)||'null');
    if(current)return sanitizeRecipeNeeds(current);
    const legacy=JSON.parse(localStorage.getItem(LEGACY_STORAGE_RECIPE_NEEDS)||'null');
    const migrated=sanitizeRecipeNeeds(legacy,BASE_SERVINGS/4);
    if(Object.keys(migrated).length)localStorage.setItem(STORAGE_RECIPE_NEEDS,JSON.stringify(migrated));
    return migrated;
  }catch(_){return {}}
}
function readCollectiveNeedOverrides(){
  try{
    const raw=sanitizeRecipeNeeds(JSON.parse(localStorage.getItem(STORAGE_COLLECTIVE_NEEDS)||'{}'));
    return Object.fromEntries(Object.entries(raw).filter(([dish])=>Object.hasOwn(COLLECTIVE_RECIPES,dish)));
  }catch(_){return {}}
}
function persistCollectiveNeedOverrides(dish){
  try{localStorage.setItem(STORAGE_COLLECTIVE_NEEDS,JSON.stringify(collectiveNeedOverrides))}catch(_){return}
  window.COURSES_FAMILY?.collectiveNeedsChanged?.(dish);
}
function persistRecipeNeedOverrides(){
  try{localStorage.setItem(STORAGE_RECIPE_NEEDS,JSON.stringify(recipeNeedOverrides))}catch(_){}
}
function readDishContributions(){
  try{
    const raw=JSON.parse(localStorage.getItem(STORAGE_DISH_CONTRIBUTIONS)||'{}');
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
    const clean={};
    Object.entries(raw).forEach(([dish,values])=>{
      if(!values||typeof values!=='object'||Array.isArray(values))return;
      const dishValues={};
      Object.entries(values).forEach(([name,value])=>{
        const amount=Number(value);
        if(PRODUCT_META.has(name)&&Number.isFinite(amount)&&amount>=0)dishValues[name]=Math.round(amount*100)/100;
      });
      if(Object.keys(dishValues).length)clean[String(dish)]=dishValues;
    });
    return clean;
  }catch(_){return {}}
}
function persistDishContributions(){
  try{localStorage.setItem(STORAGE_DISH_CONTRIBUTIONS,JSON.stringify(dishContributions))}catch(_){}
}
function legacyBaseNeedFor(name,dish=currentDish(),count=servings()){
  const currentServings=Math.max(1,Math.min(12,Math.round(Number(count)||BASE_SERVINGS)));
  const dishNeed=Number(DISH_NEEDS_FOR_TWO[dish]?.[name]);
  if(Number.isFinite(dishNeed)&&dishNeed>0)return dishNeed*currentServings/BASE_SERVINGS;
  const perPerson=Number(NEED_PER_PERSON[name]);
  return Number.isFinite(perPerson)&&perPerson>0?perPerson*currentServings:null;
}
function collectiveRecipeFor(dish){
  return Object.hasOwn(COLLECTIVE_RECIPES,dish)?COLLECTIVE_RECIPES[dish]:null;
}
function isLegacyRecipeCustomization(dish){
  return Boolean(collectiveRecipeFor(dish)&&Object.keys(recipeNeedOverrides[dish]||{}).length);
}
function recipeEditServings(dish){
  return isLegacyRecipeCustomization(dish)?BASE_SERVINGS:(collectiveRecipeFor(dish)?.servings||BASE_SERVINGS);
}
function baseNeedFor(name,dish=currentDish(),count=servings()){
  const n=Math.max(1,Math.min(12,Math.round(Number(count)||BASE_SERVINGS)));
  const profile=collectiveRecipeFor(dish);
  if(profile){
    const batches=Math.ceil(n/profile.servings);
    const amount=Number(profile.needs[name]);
    if(Number.isFinite(amount)&&amount>0)return nativeReferenceNeed(name,amount*batches);
    const perPerson=Number(NEED_PER_PERSON[name]);
    // Les ingrédients ajoutés utilisent la référence nette de l’éditeur, comme les recettes proportionnelles.
    return Number.isFinite(perPerson)&&perPerson>0?perPerson*profile.servings*batches:null;
  }
  const amount=legacyBaseNeedFor(name,dish,n);
  return amount!==null&&Object.hasOwn(DISH_NEEDS_FOR_TWO[dish]||{},name)?nativeReferenceNeed(name,amount):amount;
}
function getRecipeEditBaseNeed(dish,name){
  return isLegacyRecipeCustomization(dish)?legacyBaseNeedFor(name,dish,BASE_SERVINGS):baseNeedFor(name,dish,recipeEditServings(dish));
}
function getRecipeEditNeed(dish,name){
  const custom=Number(recipeNeedOverrides[dish]?.[name]);
  // Valeur enregistrée telle quelle : l'éditeur la convertit pour un autre nombre de personnes, puis arrondit une seule fois.
  if(!collectiveRecipeFor(dish)&&Number.isFinite(custom)&&custom>0)return custom;
  if(!isLegacyRecipeCustomization(dish))return needFor(name,dish,recipeEditServings(dish));
  return Number.isFinite(custom)&&custom>0?custom:legacyBaseNeedFor(name,dish,BASE_SERVINGS);
}
function needFor(name,dish=currentDish(),count=servings()){
  const n=Math.max(1,Math.min(12,Math.round(Number(count)||BASE_SERVINGS)));
  const profile=collectiveRecipeFor(dish);
  if(profile&&!isLegacyRecipeCustomization(dish)){
    const custom=Number(collectiveNeedOverrides[dish]?.[name]);
    if(Number.isFinite(custom)&&custom>0)return (name==='Pâte brisée'?Math.max(1,Math.ceil(custom)):custom)*Math.ceil(n/profile.servings);
    return baseNeedFor(name,dish,n);
  }
  const custom=Number(recipeNeedOverrides[dish]?.[name]);
  const legacy=isLegacyRecipeCustomization(dish);
  const amount=Number.isFinite(custom)&&custom>0?Math.round(custom*n/BASE_SERVINGS*100)/100:legacy?legacyBaseNeedFor(name,dish,n):baseNeedFor(name,dish,n);
  // Même une ancienne personnalisation ne peut utiliser moins d'une pâte pour 6 parts.
  return name==='Pâte brisée'&&amount!==null?Math.max(Math.ceil(n/6),Math.ceil(amount)):amount;
}
function quantityForNeed(name,need,present=true){
  if(!present)return 0;
  // Normaliser le bruit flottant des sommes de notes à deux décimales.
  if((name==='Ail'||Object.hasOwn(DRAINED_REFERENCES,name))&&Number.isFinite(need))need=Math.round(need*100)/100;
  const purchaseUnit=purchaseReferenceFor(name)||variablePurchaseStepFor(name);
  if(!(Number.isFinite(need)&&need>0))return 1;
  if(!purchaseUnit)return recipeUnitFor(name)==='piece'?Math.max(1,Math.ceil(need)):1;
  return Math.max(1,Math.ceil(need/purchaseUnit.amount));
}
function quantityFor(name,dish=currentDish(),count=servings()){
  return quantityForNeed(name,needFor(name,dish,count),true);
}
// Les notes de la liste partagée priment. Les quantités historiques sont reprises
// seulement pour un plat attesté par une note sur cet article encore actif.
function resolvedContributions(name){
  const service=window.COURSES_LIST;
  if(typeof service?.recipeState!=='function'){
    const values=Object.fromEntries(Object.entries(dishContributions).filter(([,items])=>Object.prototype.hasOwnProperty.call(items,name)).map(([dish,items])=>[dish,items[name]]));
    return {values,manual:0,unknown:0,unresolved:false,owned:0};
  }
  const info=service.recipeState(name);
  if(!info)return {values:{},manual:0,unknown:0,unresolved:false,owned:0,unavailable:true};
  const legacy=readDishContributions();
  const values=Object.create(null);
  let unresolved=false;
  info.links.forEach(dish=>{
    if(Object.prototype.hasOwnProperty.call(info.needs,dish)){
      const need=info.needs[dish];
      values[dish]=need&&need[1]===recipeUnitFor(name)?need[0]:null;
    }else{
      const amount=legacy[dish]?.[name];
      values[dish]=Number.isFinite(amount)&&amount>0?amount:null;
    }
    if(values[dish]===null)unresolved=true;
  });
  return {...info,values,unresolved};
}
function aggregateContribution(name,replaceDish='',replaceAmount=undefined){
  const info=resolvedContributions(name);
  let total=0,present=false,unresolved=false;
  Object.entries(info.values).forEach(([dish,amount])=>{
    if(dish===replaceDish)return;
    present=true;
    if(amount===null||!(amount>0)){unresolved=true;return}
    total+=amount;
  });
  if(replaceDish&&replaceAmount!==undefined){
    present=true;
    if(!(replaceAmount>0))unresolved=true;
    else total+=replaceAmount;
  }
  return {...info,total,present,unresolved};
}
function cumulativeQuantityFor(name,dish=currentDish(),count=servings()){
  const need=needFor(name,dish,count);
  const aggregate=aggregateContribution(name,dish,need===null?0:need);
  return aggregate.manual+(aggregate.measuredItems||0)+aggregate.unknown+quantityForNeed(name,aggregate.total,aggregate.present);
}
// Plat annulé : ses quantités ne comptent plus dans le calcul des autres plats.
function forgetDish(dish){
  dishContributions=readDishContributions();
  const dishName=String(dish||'').trim();
  if(!dishName||!Object.prototype.hasOwnProperty.call(dishContributions,dishName))return false;
  delete dishContributions[dishName];
  persistDishContributions();
  scheduleShoppingListRefresh();
  return true;
}
function reconcileDishContributions(){
  const service=window.COURSES_LIST;
  // La disparition d'un article ne doit jamais être déduite d'un chargement ou d'un nombre
  // technique inférieur au besoin : l'ancien moteur pouvait utiliser une unité manuelle.
  if(pending||!shoppingList||shoppingList.querySelector('.empty .spinner')||typeof service?.getQuantity!=='function')return false;
  if(typeof service.recipeState!=='function')return false;
  dishContributions=readDishContributions();
  let changed=false;
  Object.entries(dishContributions).forEach(([dish,values])=>{
    Object.keys(values).forEach(name=>{
      const info=service.recipeState(name);
      if(info&&info.count===0){delete values[name];changed=true}
    });
    if(!Object.keys(values).length)delete dishContributions[dish];
  });
  if(changed)persistDishContributions();
  return changed;
}
function migrateLegacyQuantities(){
  const service=window.COURSES_LIST;
  if(pending||migrationRunning||typeof service?.recipeState!=='function'||typeof service?.tagDish!=='function'||shoppingList?.querySelector('.empty .spinner'))return;
  const candidates=[];
  Object.entries(readDishContributions()).forEach(([dish,values])=>{
    const needs=Object.create(null),signatures=Object.create(null);
    Object.entries(values).forEach(([name,amount])=>{
      const info=service.recipeState(name);
      if(!info||!(amount>0)||!info.links.includes(dish)||Object.prototype.hasOwnProperty.call(info.needs,dish))return;
      needs[name]=[amount,recipeUnitFor(name)];signatures[name]=info.signature;
    });
    if(Object.keys(needs).length)candidates.push({dish,needs,signatures});
  });
  const signature=JSON.stringify(candidates);
  if(!candidates.length||signature===migrationSignature)return;
  migrationSignature=signature;
  migrationRunning=true;
  const generation=migrationGeneration;
  let changed=false;
  let failed=false;
  void (async()=>{
    for(const entry of candidates){
      if(pending||generation!==migrationGeneration)break;
      const names=Object.keys(entry.needs).filter(name=>service.recipeState(name)?.signature===entry.signatures[name]);
      if(!names.length)continue;
      if(await service.tagDish(entry.dish,names,{needs:entry.needs,restoreOnly:true})){
        if(generation!==migrationGeneration)break;
        changed=changed||names.some(name=>service.recipeState(name)?.signature!==entry.signatures[name]);
      }else failed=true;
    }
  })().catch(error=>{failed=true;console.warn('courses: reprise des quantités',error)}).finally(()=>{
    migrationRunning=false;
    // Réessayer au prochain événement de liste, sans boucle hors ligne.
    if(failed&&generation===migrationGeneration)migrationSignature='';
    // Le premier plat peut changer la signature d'un produit commun. Le prochain passage
    // relit les notes actuelles ; si rien n'a changé, migrationSignature évite une boucle.
    if(changed||generation!==migrationGeneration)scheduleShoppingListRefresh();
  });
}
// Produits au poids : le sélecteur du Catalogue accepte un poids libre en grammes.
// Produits au volume (liste fermée, validée produit par produit) : un volume libre en ml, saisi en cl.
// Les autres produits gardent le compteur d'unités.
const MANUAL_VOLUME_PRODUCTS=new Set(['Crème fraîche','Crème liquide','Crème épaisse']);
// Poissons et viandes affichés « Pièce » mais comptés en grammes dans les plats (liste fermée, v948) :
// appui long, poids libre comme les produits « Poids ».
const MANUAL_WEIGHT_PRODUCTS=new Set(['Saumon','Cabillaud','Truite','Thon frais','Filets de poulet','Escalopes de poulet','Côtes de porc']);
// Produits choisis au nombre (liste fermée) : nombre libre de pièces, avec le mot affiché dans le sélecteur et le badge.
// Seuls les œufs s'ouvrent d'un tap sur + ; les autres par appui long, le tap ajoutant toujours un paquet.
const MANUAL_COUNT_PRODUCTS=new Map([
  ['Œufs','œufs'],['Jambon blanc','tranches'],['Blanc de poulet','tranches'],
  ['Pains burger','pains'],['Pains hot-dog','pains'],['Wraps','wraps'],['Galettes de blé','galettes']
]);
const MANUAL_TAP_PRODUCTS=new Set(['Œufs']);
function manualEntryUnit(name){
  if(MANUAL_VOLUME_PRODUCTS.has(name)&&recipeUnitFor(name)==='ml')return 'ml';
  if(MANUAL_COUNT_PRODUCTS.has(name)&&recipeUnitFor(name)==='piece')return 'piece';
  if(MANUAL_WEIGHT_PRODUCTS.has(name)&&recipeUnitFor(name)==='g')return 'g';
  return purchaseLabel(name)==='Poids'&&recipeUnitFor(name)==='g'?'g':'unit';
}
// Mot du nombre choisi (« œufs », « tranches »…) ; vide hors produits au nombre.
function manualCountLabel(name){
  return manualEntryUnit(name)==='piece'?MANUAL_COUNT_PRODUCTS.get(name)||'':'';
}
// Le tap sur + ouvre le sélecteur au lieu d'ajouter une unité (œufs seulement).
function manualOpensOnTap(name){
  return MANUAL_TAP_PRODUCTS.has(name)&&manualEntryUnit(name)==='piece';
}
// Départ du sélecteur : poids toujours à 0 g, l'utilisateur ajoute lui-même le poids voulu (v998).
// Volume : format de référence en ml (crème fraîche : pot de 20 cl). Nombre : pièces du format (boîte de 6 œufs).
function manualStartGrams(name){
  const unit=manualEntryUnit(name);
  if(unit==='ml'||unit==='piece'){
    const pack=purchaseReferenceFor(name);
    return pack&&pack.unit===unit?pack.amount:0;
  }
  return 0;
}
function shoppingAmount(name){
  const aggregate=aggregateContribution(name);
  if(Object.keys(aggregate.pendingOwners||{}).length)return 'Quantité à vérifier';
  // Poids ou volume saisi au Catalogue : quantité manuelle exacte, additionnée aux besoins des plats.
  const measured=Number(aggregate.measured)||0;
  if(measured>0&&(manualEntryUnit(name)==='unit'||recipeUnitFor(name)!==manualEntryUnit(name)))return 'Quantité à vérifier';
  if(!aggregate.present&&!(measured>0))return '';
  if(aggregate.unresolved||aggregate.unknown)return 'Quantité à vérifier';
  if(aggregate.present&&!(aggregate.total>0))return 'Quantité à vérifier';
  const unit=recipeUnitFor(name);
  const pack=purchaseReferenceFor(name);
  // Nombre choisi (œufs) : les besoins des plats s'y ajoutent à la pièce près, sans arrondi à la boîte.
  if(pack&&pack.unit===unit&&!(measured>0&&unit==='piece')){
    const packs=quantityForNeed(name,aggregate.total,aggregate.present);
    return formatNeed(name,(packs+aggregate.manual)*pack.amount+measured);
  }
  if(name==='Ail')return formatNeed(name,aggregate.manual+quantityForNeed(name,aggregate.total,aggregate.present));
  const manualWeight=unit==='piece'?1:unit==='g'?MANUAL_UNIT_GRAMS[name]:null;
  if(aggregate.manual&&!(manualWeight>0))return formatNeed(name,aggregate.total+measured)+' + '+aggregate.manual+' unité'+(aggregate.manual>1?'s':'');
  return formatNeed(name,aggregate.total+measured+aggregate.manual*(manualWeight||0));
}
function setRecipeNeeds(dish,values){
  const dishName=String(dish||'').trim();
  if(!dishName)return false;
  const collective=Boolean(collectiveRecipeFor(dishName)&&!isLegacyRecipeCustomization(dishName));
  const legacy=isLegacyRecipeCustomization(dishName);
  const clean={};
  Object.entries(values||{}).forEach(([name,value])=>{
    if(!PRODUCT_META.has(name))return;
    const amount=Number(value);
    if(!Number.isFinite(amount)||amount<=0)return;
    const rounded=roundStoredNeed(amount);
    const base=getRecipeEditBaseNeed(dishName,name);
    // La base elle-même (ex. 333,33… g) n'est pas une personnalisation, même arrondie.
    if(!legacy&&base!==null&&(Math.abs(base-rounded)<0.001||Math.abs(base-amount)<0.001))return;
    clean[name]=collective&&name==='Pâte brisée'?Math.max(1,Math.ceil(rounded)):rounded;
  });
  if(collective){
    if(Object.keys(clean).length)collectiveNeedOverrides[dishName]=clean;
    else delete collectiveNeedOverrides[dishName];
    persistCollectiveNeedOverrides(dishName);
  }else{
    if(Object.keys(clean).length)recipeNeedOverrides[dishName]=clean;
    else if(legacy)return false;
    else delete recipeNeedOverrides[dishName];
    persistRecipeNeedOverrides();
  }
  if(currentDish()===dishName)decorateDishRows();
  return true;
}
function resetRecipeNeeds(dish){
  const dishName=String(dish||'').trim();
  if(!dishName)return false;
  delete recipeNeedOverrides[dishName];
  delete collectiveNeedOverrides[dishName];
  persistRecipeNeedOverrides();
  persistCollectiveNeedOverrides(dishName);
  if(currentDish()===dishName)decorateDishRows();
  return true;
}
function hasRecipeNeeds(dish){
  const name=String(dish||'');
  return Boolean(Object.keys(recipeNeedOverrides[name]||{}).length||Object.keys(collectiveNeedOverrides[name]||{}).length);
}
function formatNumber(value){
  return Number.isInteger(value)?String(value):String(Math.round(value*10)/10).replace('.',',');
}
function formatNeed(name,need){
  if(!(Number.isFinite(need)&&need>0))return '';
  if(name==='Ail')return String(Math.round(need*100)/100).replace('.',',')+' '+(need>1?'têtes':'tête');
  const unit=recipeUnitFor(name);
  if(unit==='piece'){
    const rounded=Math.max(0.25,Math.round(need*4)/4);
    return formatNumber(rounded)+' '+(rounded>1?'pièces':'pièce');
  }
  if(unit==='ml'){
    if(need>=1000)return formatNumber(need/1000)+' L';
    if(need%10===0)return formatNumber(need/10)+' cl';
    return formatNumber(need)+' ml';
  }
  // Kilogrammes arrondis à 10 g : un poids saisi (1 250 g) s'affiche « 1,25 kg ».
  if(need>=1000)return String(Math.round(need/10)/100).replace('.',',')+' kg';
  return formatNumber(need)+' g';
}
function ensureStyles(){
  if(document.getElementById('courses-product-quantities-style'))return;
  const style=document.createElement('style');
  style.id='courses-product-quantities-style';
  style.textContent=`
    #products .product .product-pack-badge{
      position:absolute!important;
      z-index:2!important;
      top:6px!important;
      left:6px!important;
      height:17px!important;
      max-width:45px!important;
      padding:0 5px!important;
      display:flex!important;
      align-items:center!important;
      justify-content:center!important;
      border:1px solid rgba(27,49,35,.08)!important;
      border-radius:999px!important;
      background:rgba(248,250,246,.92)!important;
      color:#5f6e66!important;
      box-shadow:0 2px 7px rgba(46,64,52,.08)!important;
      font-size:8px!important;
      line-height:1!important;
      font-weight:780!important;
      letter-spacing:-.08px!important;
      white-space:nowrap!important;
      overflow:hidden!important;
      text-overflow:ellipsis!important;
      pointer-events:none!important;
    }
    #products .product.is-selected .product-pack-badge{
      background:rgba(255,255,255,.82)!important;
      color:#365447!important;
    }
    #products .product .pcat{display:block!important}
    #dishDialog .dish-ingredient-name{display:flex!important;flex-direction:column!important;gap:2px!important}
    #dishDialog .dish-ingredient-pack{display:block!important;color:#718078!important;font-size:10.5px!important;line-height:1.05!important;font-weight:720!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
    #dishDialog .dish-ingredient-check{font-size:12px!important;letter-spacing:-.2px!important}
    #listItems .list-qty.is-measured-count{display:none!important}
    #listItems .list-measured-quantity{display:block!important;color:#718078!important;font-size:11px!important;line-height:1.15!important;font-weight:720!important;white-space:nowrap!important}
  `;
  document.head.appendChild(style);
}
function decorateProducts(){
  if(!products)return;
  products.querySelectorAll('.product[data-name]:not([hidden])').forEach(card=>{
    const name=String(card.dataset.name||'');
    const meta=PRODUCT_META.get(name);
    const detail=card.querySelector('.pcat');
    // Favoris : produit à racheter (repère posé par js/core/app.js) → « À racheter » à la place de la sous-catégorie.
    const subcategory=card.classList.contains('is-due')?'À racheter':String(meta?.sub||meta?.category||'');
    if(detail){
      if(detail.textContent!==subcategory)detail.textContent=subcategory;
      detail.hidden=!subcategory;
      delete detail.dataset.packReference;
      if(subcategory)detail.title=subcategory;
      else detail.removeAttribute('title');
    }
    let reference=card.querySelector('.product-pack-badge');
    if(!reference){
      reference=document.createElement('span');
      reference.className='product-pack-badge';
      card.appendChild(reference);
    }
    const referenceText=catalogDisplayLabel(name);
    if(reference.textContent!==referenceText)reference.textContent=referenceText;
    reference.title='Mode d’achat : '+referenceText;
  });
}
function decorateShoppingList(){
  if(!shoppingList)return;
  // Nettoyage et reprise des quantités : seulement une fois la branche Plats branchée (après
  // la synchronisation), comme avant ; l'affichage seul est posé dès le premier rendu.
  const synced=Boolean(dialog);
  if(synced)reconcileDishContributions();
  shoppingList.querySelectorAll('.list-row[data-name]').forEach(row=>{
    const name=String(row.dataset.name||'');
    // Liste en chargement ou verrouillée : garder la quantité déjà affichée plutôt que l'effacer.
    if(window.COURSES_LIST?.recipeState?.(name)===null)return;
    const text=shoppingAmount(name);
    const countBadge=row.querySelector('.list-qty');
    let measured=row.querySelector('.list-measured-quantity');
    if(!text){
      countBadge?.classList.remove('is-measured-count');
      measured?.remove();
      return;
    }
    const copy=row.querySelector('.list-copy');
    if(!copy)return;
    if(!measured){
      measured=document.createElement('small');
      measured.className='list-measured-quantity';
      copy.appendChild(measured);
    }
    if(measured.textContent!==text)measured.textContent=text;
    if(text==='Quantité à vérifier')countBadge?.classList.remove('is-measured-count');
    else countBadge?.classList.add('is-measured-count');
  });
  if(synced)migrateLegacyQuantities();
}
const DRY_RECIPE_PRODUCTS=new Set(['Spaghetti','Penne','Coquillettes','Tagliatelles','Lasagnes','Riz basmati','Riz long','Riz arborio','Riz à sushi','Quinoa','Couscous','Nouilles chinoises']);
const YOLK_RECIPES=new Set(['Crème brûlée','Steak tartare']);
function formatDishNeed(dish,name,need){
  if(!(Number.isFinite(need)&&need>0))return '';
  const custom=Object.hasOwn(recipeNeedOverrides[dish]||{},name)||Object.hasOwn(collectiveNeedOverrides[dish]||{},name);
  if(name==='Ail'){
    const cloves=Math.round(need*100)/10;
    return 'env. '+formatNumber(cloves)+' '+(cloves>1?'gousses':'gousse');
  }
  if(Object.hasOwn(DRAINED_REFERENCES,name)&&Object.hasOwn(DISH_NEEDS_FOR_TWO[dish]||{},name)&&!custom&&!isLegacyRecipeCustomization(dish)){
    const edible=need*DRAINED_REFERENCES[name]/PURCHASE_REFERENCES[name].amount;
    return 'env. '+formatNeed(name,Math.round(edible*10)/10)+' égouttés';
  }
  if(name==='Bouillon cubes'&&!custom){
    const cubes=need/10;
    return 'env. '+formatNumber(cubes)+' '+(cubes>1?'cubes':'cube')+' ('+formatNeed(name,need)+')';
  }
  if(name==='Œufs'&&YOLK_RECIPES.has(dish)&&!custom)return String(Math.round(need*100)/100).replace('.',',')+' '+(need>1?'jaunes':'jaune');
  const label=formatNeed(name,need);
  if(DRY_RECIPE_PRODUCTS.has(name)&&!custom&&Object.hasOwn(DISH_NEEDS_FOR_TWO[dish]||{},name))return label+' (sec)';
  return label;
}
function decorateDishRows(){
  if(!dialog?.open||!list)return;
  reconcileDishContributions();
  list.querySelectorAll('.dish-ingredient[data-ingredient]').forEach(row=>{
    const name=String(row.dataset.ingredient||'');
    const purchaseReference=purchaseReferenceFor(name);
    const variableStep=variablePurchaseStepFor(name);
    const need=needFor(name);
    const quantity=quantityFor(name);
    const recorded=resolvedContributions(name).values[currentDish()];
    row.dataset.recipeAlreadyPlanned=String(recorded!==undefined&&(recorded===null||Math.abs(recorded-need)<0.001));
    row.dataset.recipeQuantity=String(cumulativeQuantityFor(name));
    row.dataset.dishQuantity=String(quantity);
    // Les pas de stockage au gramme ne sont pas des pièces à acheter.
    row.dataset.dishSelectionBadge=String(variableStep?.unit==='g');
    const label=row.querySelector('.dish-ingredient-name');
    if(label){
      let reference=label.querySelector('.dish-ingredient-pack');
      const text=need!==null?'Besoin : '+formatDishNeed(currentDish(),name,need):purchaseReference?purchaseLabel(name):'';
      if(text){
        if(!reference){
          reference=document.createElement('small');
          reference.className='dish-ingredient-pack';
          label.appendChild(reference);
        }
        reference.textContent=text;
      }else{
        reference?.remove();
      }
    }
    const badge=row.querySelector('.dish-ingredient-check');
    if(badge){
      if(variableStep?.unit==='g'){
        badge.textContent=row.classList.contains('is-selected')?'✓':'';
        badge.removeAttribute('aria-label');
      }else if(purchaseReference){
        badge.textContent='×'+quantity;
        badge.setAttribute('aria-label',quantity+' '+purchaseLabel(name)+(quantity>1?'s':'')+' à acheter pour ce plat');
      }else if(variableStep&&need!==null){
        const purchaseAmount=formatNeed(name,need);
        badge.textContent='×'+quantity;
        badge.setAttribute('aria-label',purchaseAmount+' à acheter pour un besoin de '+formatNeed(name,need));
      }else{
        badge.textContent=quantity>1?'×'+quantity:'1';
        badge.setAttribute('aria-label',quantity+' article'+(quantity>1?'s':'')+' à ajouter');
      }
    }
  });
  document.dispatchEvent(new CustomEvent('courses:dish-quantities-updated',{detail:{dish:currentDish()}}));
}
function scheduleProductRefresh(){
  if(productFrame)return;
  productFrame=requestAnimationFrame(()=>{productFrame=0;decorateProducts()});
}
function scheduleShoppingListRefresh(){
  if(shoppingListFrame)return;
  shoppingListFrame=requestAnimationFrame(()=>{shoppingListFrame=0;decorateShoppingList()});
}
function scheduleDishRefresh(){
  if(dishFrame)return;
  queueMicrotask(()=>{
    if(dishFrame)return;
    dishFrame=requestAnimationFrame(()=>{dishFrame=0;decorateDishRows()});
  });
}
function bindUiEvents(){
  if(eventsBound)return;
  eventsBound=true;
  document.addEventListener('courses:products-updated',scheduleProductRefresh);
  document.addEventListener('courses:list-rendered',scheduleShoppingListRefresh);
  document.addEventListener('courses:list-changed',()=>{
    scheduleShoppingListRefresh();
    scheduleDishRefresh();
  });
  // Fiche déjà ouverte (retour de « Modifier ») : l'état des lignes est posé avant leur premier affichage.
  document.addEventListener('courses:dish-ingredients-rendered',()=>{
    if(dialog?.open)decorateDishRows();else scheduleDishRefresh();
  });
  document.addEventListener('courses:collective-needs-updated',()=>{
    collectiveNeedOverrides=readCollectiveNeedOverrides();scheduleDishRefresh();
  });
  // Recettes du foyer récupérées après l'ouverture (js/family/family-service.js).
  document.addEventListener('courses:family-recipes-pulled',()=>{
    recipeNeedOverrides=readRecipeNeedOverrides();scheduleDishRefresh();
  });
  document.addEventListener('courses:account-changed',()=>{
    migrationGeneration++;recipeNeedOverrides=readRecipeNeedOverrides();collectiveNeedOverrides=readCollectiveNeedOverrides();dishContributions=readDishContributions();migrationSignature='';
    scheduleShoppingListRefresh();scheduleDishRefresh();
  });
}
function setServings(value){
  const input=dialog?.querySelector('.dish-servings-value');
  if(!input)return false;
  const next=Math.max(1,Math.min(12,Math.round(Number(value)||BASE_SERVINGS)));
  input.value=String(next);
  try{localStorage.setItem(STORAGE_SERVINGS,String(next))}catch(_){}
  decorateDishRows();
  return true;
}
function buildServingsControl(){
  const head=dialog?.querySelector('.dish-sheet-head');
  if(!head||head.querySelector('.dish-servings'))return;
  const block=document.createElement('div');
  block.className='dish-servings';
  block.innerHTML='<strong>Nombre de personnes</strong><div class="dish-servings-control"><button type="button" class="dish-servings-step" data-step="-1" aria-label="Retirer une personne">−</button><input class="dish-servings-value" type="number" inputmode="numeric" min="1" max="12" step="1" aria-label="Nombre de personnes"><button type="button" class="dish-servings-step" data-step="1" aria-label="Ajouter une personne">+</button></div>';
  head.appendChild(block);
  const input=block.querySelector('input');
  let saved=BASE_SERVINGS;
  try{saved=localStorage.getItem(STORAGE_SERVINGS)||BASE_SERVINGS}catch(_){}
  setServings(saved);
  block.querySelectorAll('.dish-servings-step').forEach(button=>button.addEventListener('click',()=>{
    setServings(servings()+Number(button.dataset.step||0));
    window.CoursesHaptics?.vibrate(4);
  }));
  input.addEventListener('input',()=>{
    const value=Number(input.value);
    if(Number.isFinite(value)&&value>=1&&value<=12)setServings(value);
  });
  input.addEventListener('change',()=>setServings(input.value));
  input.addEventListener('blur',()=>setServings(input.value));
}
async function addSelectedQuantities(){
  if(pending)throw new Error('Ajout déjà en cours');
  if(!dialog||!list)throw new Error('Fiche du plat indisponible');
  reconcileDishContributions();
  const dishName=currentDish();
  const count=servings();
  if(!dishName)throw new Error('Plat indisponible');
  const rows=[...list.querySelectorAll('.dish-ingredient.is-selected[data-ingredient]')];
  const proposed={};
  rows.forEach(row=>{
    const name=String(row.dataset.ingredient||'');
    if(!name)return;
    const need=needFor(name,dishName,count);
    proposed[name]=need===null?0:Math.round(need*100)/100;
  });
  const result={added:0,failed:0,present:0,needs:{}};
  const accepted={};
  pending=true;
  try{
    for(const [name,amount] of Object.entries(proposed)){
      const aggregate=aggregateContribution(name,dishName,amount);
      // Une unité déjà ajoutée manuellement reste réservée à l'achat manuel.
      // Les autres plats peuvent partager un même conditionnement.
      if(aggregate.unavailable||aggregate.unresolved||aggregate.unknown||Object.keys(aggregate.pendingOwners||{}).some(owner=>owner!==dishName)||!(amount>0)){result.failed++;continue}
      const target=aggregate.manual+(aggregate.measuredItems||0)+quantityForNeed(name,aggregate.total,true);
      const current=Math.max(0,Number(window.COURSES_LIST.getQuantity?.(name))||0);
      const need=[amount,recipeUnitFor(name)];
      let item;
      if(current>=target)item={added:0,failed:0,present:1};
      else item=await window.COURSES_LIST.ensureQuantity(name,target,{dish:dishName,total:rows.length,need});
      result.added+=Number(item?.added)||0;
      result.failed+=Number(item?.failed)||0;
      result.present+=Number(item?.present)||0;
      if(Number(item?.failed||0)===0){accepted[name]=amount;result.needs[name]=need}
    }
    dishContributions=readDishContributions();
    if(Object.keys(accepted).length)dishContributions[dishName]={...(dishContributions[dishName]||{}),...accepted};
    persistDishContributions();
    if(Object.keys(result.needs).length&&typeof window.COURSES_LIST.tagDish==='function'){
      const names=Object.keys(result.needs);
      const previouslyLinked=[...PRODUCT_META.keys()].filter(name=>window.COURSES_LIST.recipeState?.(name)?.links.includes(dishName));
      result.tagged=await window.COURSES_LIST.tagDish(dishName,[...new Set([...previouslyLinked,...names])],{needs:result.needs});
    }
    decorateDishRows();
    return result;
  }finally{pending=false;scheduleShoppingListRefresh()}
}
window.COURSES_QUANTITIES=Object.freeze({
  getQuantity:(dish,name,count)=>quantityFor(name,dish,count),
  getCumulativeQuantity:(dish,name,count)=>cumulativeQuantityFor(name,dish,count),
  getNeed:(dish,name,count)=>needFor(name,dish,count),
  getBaseNeed:(dish,name,count)=>baseNeedFor(name,dish,count),
  getServings:servings,
  getRecipeEditServings:recipeEditServings,
  getRecipeEditBaseNeed,
  getRecipeEditNeed,
  isLegacyRecipeCustomization,
  getRecipeUnit:recipeUnitFor,
  getPurchaseQuantity:(name,amount)=>quantityForNeed(name,amount,amount>0),
  getShoppingAmount:shoppingAmount,
  formatNeed,
  formatDishNeed,
  hasRecipeNeeds,
  setRecipeNeeds,
  resetRecipeNeeds,
  getPurchaseLabel:purchaseLabel,
  getCatalogDisplayLabel:catalogDisplayLabel,
  getManualEntryUnit:manualEntryUnit,
  getManualStartGrams:manualStartGrams,
  getManualCountLabel:manualCountLabel,
  getManualOpensOnTap:manualOpensOnTap,
  forgetDish,
  addSelected:addSelectedQuantities,
  setServings,
  bind
});
// Ma liste : le poids et les besoins des plats sont affichés dès le premier rendu de la liste,
// sans attendre la branche Plats (sinon les lignes changeaient juste après l'ouverture).
function bindShoppingList(){
  if(shoppingList||typeof document.getElementById!=='function'||typeof document.addEventListener!=='function')return;
  shoppingList=document.getElementById('listItems');
  if(!shoppingList)return;
  ensureStyles();
  bindUiEvents();
  scheduleShoppingListRefresh();
}
function bind(){
  dialog=document.getElementById('dishDialog');
  list=dialog?.querySelector('.dish-sheet-list');
  products=document.getElementById('products');
  shoppingList=document.getElementById('listItems');
  if(!dialog||!list||!products||!shoppingList)return false;
  auditPurchaseModes();
  ensureStyles();
  buildServingsControl();
  decorateProducts();
  decorateShoppingList();
  decorateDishRows();
  bindUiEvents();

  document.dispatchEvent(new CustomEvent('courses:quantities-ready'));
  return true;
}
bindShoppingList();
})();
