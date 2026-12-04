// Plats : aucun assaisonnement de base (huiles, vinaigres, sel, poivre) n'est ajouté par un plat,
// et les recettes Salade César / Salade gésiers utilisent les bons produits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dishes = readFileSync(new URL('../js/catalog/dishes-ui.js', import.meta.url), 'utf8');
const quantities = readFileSync(new URL('../js/catalog/catalog-quantities.js', import.meta.url), 'utf8');

function dishIngredients(name) {
  const line = dishes.split('\n').find(l => l.includes("{name:'" + name + "'"));
  assert.ok(line, 'plat introuvable : ' + name);
  return [...line.match(/ingredients:\[([^\]]*)\]/)[1].matchAll(/'((?:\\'|[^'])*)'/g)].map(m => m[1].replace(/\\'/g, "'"));
}

test('aucun plat ne contient huile, vinaigre, sel ni poivre', () => {
  const lists = [...dishes.matchAll(/ingredients:\[([^\]]*)\]/g)].map(m => m[1]);
  assert.ok(lists.length > 50);
  const forbidden = /'(Huile[^']*|Vinaigre[^']*|Sel|Poivre)'/;
  lists.forEach(list => assert.doesNotMatch(list, forbidden));
  const needs = quantities.slice(quantities.indexOf('const DISH_NEEDS_FOR_TWO'));
  assert.doesNotMatch(needs.slice(0, needs.indexOf('});')), /'(Huile[^']*|Vinaigre[^']*|Sel|Poivre)':/);
});

test('Salade César utilise des filets de poulet, pas un poulet entier', () => {
  const ingredients = dishIngredients('Salade César');
  assert.ok(ingredients.includes('Filets de poulet'));
  assert.ok(!ingredients.includes('Poulet') && !ingredients.includes('Blanc de poulet'));
  assert.match(quantities, /'Salade César':\{[^}]*'Filets de poulet':\d/);
});

test('Salade gésiers ajoute bien les gésiers', () => {
  assert.ok(dishIngredients('Salade gésiers').includes('Gésiers'));
  assert.match(quantities, /'Salade gésiers':\{[^}]*'Gésiers':\d/);
});

test('catégorie Salades : filtre présent et toutes les salades y sont rangées', () => {
  assert.match(dishes, /const FILTERS=\[[^\]]*'Salades'[^\]]*\]/);
  const salads = dishes.split('\n').filter(l => /^\s*\{name:'Salade /.test(l));
  assert.ok(salads.length >= 8);
  salads.forEach(line => assert.match(line, /tags:\[[^\]]*'Salades'/));
});

test('Favoris : plats triés par ordre alphabétique', () => {
  assert.match(dishes, /filter==='Favoris'\)dishes\.sort\(\(a,b\)=>a\.name\.localeCompare\(b\.name,'fr'/);
});
