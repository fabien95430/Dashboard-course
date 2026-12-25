import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('recherche : aucune catégorie ni filtre de plats sélectionné pendant une recherche',()=>{
  const app=read('js/core/app.js'),dishes=read('js/catalog/dishes-ui.js');
  assert.match(read('js/catalog/product-grid.js'),/classList\.toggle\('is-active',!searching&&\(button\.dataset\.category/);
  assert.match(app,/state\.productQuery=e\.target\.value\|\|'';syncCategorySelection\(\);/);
  assert.match(dishes,/classList\.toggle\('is-active',!searching&&button\.dataset\.value===filter\)/);
  // La recherche de plats couvre tous les plats, sans le filtre de catégorie.
  assert.match(dishes,/if\(!needle\)\{\s*if\(filter==='Favoris'/);
});

test('recherche : le texte reste quand le clavier se ferme',()=>{
  const app=read('js/core/app.js');
  assert.doesNotMatch(app,/UI\.productSearch\.addEventListener\('blur'/);
  assert.doesNotMatch(app,/catalogResultPointerAt/);
});

test('recherche sans résultat : raccourci vers Catalogue des produits › Ajout, nom prérempli',()=>{
  const app=read('js/catalog/product-grid.js'),dishes=read('js/catalog/dishes-ui.js'),missing=read('js/catalog/missing-products-dishes.js');
  assert.match(app,/Ajouter ce '\+label\+'<\/span>/);
  assert.match(app,/window\.COURSES_MISSING_ADD\.openWith\(\{type,name\}\)/);
  assert.match(dishes,/COURSES_CATALOG_REQUEST_EMPTY\(empty,'dishes',query/);
  assert.match(missing,/openWith\(\{type,name\}=\{\}\)\{\s*settingsButton\.click\(\);\s*setMode\(type==='dishes'\?'dishes':'products'/);
  assert.match(missing,/setStep\('form'\);/);
});
