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

test('intégration automatique : huile, vinaigre, sel et poivre ne sont ni proposés ni gardés', async () => {
  const {execFileSync} = await import('node:child_process');
  const out = execFileSync('python3', ['-c', String.raw`
import json,sys
from pathlib import Path
sys.path.insert(0, str(Path.cwd() / 'scripts'))
import integrate_dish as dish
seen={}
def stub(url,payload,key,timeout=180):
    seen['prompt']=payload['input']
    return {'output_text':json.dumps({'tags':['Poissons'],'ingredients':['Saumon','Œufs','Sel','Poivre','Huile d\'olive'],'description':'Terrine','needs':{'Saumon':250,'Œufs':2,'Sel':2,'Poivre':1,'Huile d\'olive':10}})}
dish.api_json=stub
dish.response_text=lambda payload: payload['output_text']
meta=dish.infer_metadata('Terrine de saumon','Poissons',['Saumon','Œufs','Sel','Poivre','Poivrons','Huile d\'olive','Vinaigre balsamique'],'k')
allowed=json.loads(seen['prompt'].split('Produits autorisés:')[1])
print(json.dumps({'ingredients':meta['ingredients'],'needs':sorted(meta['needs']),'allowed':allowed},ensure_ascii=False))
`], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  const result = JSON.parse(out);
  assert.deepEqual(result.ingredients, ['Saumon', 'Œufs']);
  assert.deepEqual(result.needs, ['Saumon', 'Œufs']);
  assert.deepEqual(result.allowed, ['Saumon', 'Œufs', 'Poivrons']);
});
