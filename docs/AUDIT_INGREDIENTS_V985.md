# Audit des ingrédients — complément v985 (9 décembre 2026)

Base PR #150 : v984, commit 461e14eaf4efb44e82acf6ba39cd0ea06ecf7896, CI de validation verte. Ce lot est partiel : il ne constitue pas un audit culinaire exhaustif indépendant des 88 recettes. Les rapports v982–v984 restent applicables, y compris les arbitrages déjà rendus. Les 88 fiches sont contrôlées structurellement et quantitativement en simulation. Aucun nouvel article au catalogue.

## Corrections appliquées pour deux personnes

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

## Produits manquants constatés, non intégrés

- Vinaigre de riz et feuilles de nori : makis (si la fiche Sushis représente des makis) ; [Journal des Femmes](https://cuisine.journaldesfemmes.fr/recette/3093731-makis-saumon-et-avocat) et [La Vie Claire](https://www.lavieclaire.com/recettes/makis-avocat-saumon-et-crudites-en-accompagnement/).
- Riz rond à dessert : riz au lait ; [Marmiton](https://www.marmiton.org/recettes/recette_riz-au-lait_536721.aspx), [Guy Demarle](https://www.guydemarle.com/recettes/riz-au-lait-26848).
- Ras el-hanout : couscous ; [Socopa](https://www.socopa.fr/recettes/couscous-aux-merguez/), [Moulinex](https://www.moulinex.fr/recette/detail/PRO/Couscous%20poulet%20et%20merguez/1502438).
- Laurier : ratatouille, aromate recommandé ; [Atelier des Chefs](https://www.atelierdeschefs.fr/recettes/13456/ratatouille/), [Philippe Etchebest](https://philippeetchebest.com/recettes/la-ratatouille/).

Le riz à sushi et arborio existent déjà. Ne pas substituer automatiquement le riz long : la décision A4 documentée dans INTEGRATION_MOTEUR_PORTIONS.md et les tests permanents restent en vigueur (risque concurrent de doublon). Thym frais déjà présent, mais aucun dosage en grammes ni format d'achat ajouté ici. La liste des nouveaux produits est provisoire tant que l'audit indépendant complet n'est pas achevé.

## Validation et limites

Harnais JS isolé exécutant les modules réels : 10544 contrôles réussis, 4836 comparaisons de besoins existants et de quantités d'achat (toutes identiques) et 120 calculs des nouvelles lignes, de 1 à 12 personnes. Les 88 fiches, leurs produits, l'absence de doublons et les anciennes sélections personnalisées ont été contrôlés. Les tests permanents ajoutés portent sur les nouveaux ingrédients, la conservation de la sélection, des quantités personnalisées et des contributions historiques. Aucun test complet Node/bash ni navigateur exécuté localement : le clone GitHub est inaccessible depuis le conteneur (DNS). CI à vérifier après publication de la branche. Aucun test réel HA, Supabase ou Safari. Pas de changement du catalogue, de CSS, de sécurité, de service famille ni de données de production. Audit culinaire exhaustif restant à terminer ; ne pas fusionner sur la foi de ce seul complément.
