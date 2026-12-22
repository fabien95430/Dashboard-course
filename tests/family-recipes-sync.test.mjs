/* Recettes modifiées par un foyer : elles arrivent toutes au serveur, où l'administrateur les lit. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {family,serverFixture,read} from './fixtures/family-preferences-harness.mjs';
const custom='courses-dish-customizations-v1',needs='courses-dish-need-overrides-v2',collective='courses-dish-collective-overrides-v1';
const P='Penne poulet crème',S='Spaghetti carbonara',Q='Quiche lorraine';
const rows=f=>JSON.parse(JSON.stringify(Object.fromEntries(f.server.custom.map(row=>[row.recette_id,row.donnees]))));

test('appli fermée avant l’envoi : la recette modifiée est gardée à l’ouverture suivante puis envoyée',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);await a.api.pullPreferences();
  a.store.set(custom,JSON.stringify({[P]:['Penne','Dinde']}));a.store.set(needs,JSON.stringify({[P]:{Penne:300}}));
  const resumed=family(undefined,shared,'qa',a.store);await resumed.api.pullPreferences();
  assert.deepEqual(JSON.parse(resumed.store.get(custom)),{[P]:['Penne','Dinde']});
  assert.equal(await resumed.api.pushPreferences(),true);
  assert.deepEqual(rows(resumed),{[P]:{ingredients:['Penne','Dinde'],quantites:{Penne:300}}});
  assert.deepEqual(JSON.parse(resumed.server.donnees[needs]),{[P]:{Penne:300}});
});

test('sans modification en attente, la version du foyer reste celle du serveur (ajout et retrait)',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);
  a.server.custom=[{recette_id:P,donnees:['Penne','Dinde']}];await a.api.pullPreferences();
  a.server.custom=[{recette_id:S,donnees:['Spaghetti']}];
  const resumed=family(undefined,shared,'qa',a.store);await resumed.api.pullPreferences();
  assert.deepEqual(JSON.parse(resumed.store.get(custom)),{[S]:['Spaghetti']});
});

test('déconnexion : le point de référence part avec les données, rien n’est pris pour un retrait',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);
  a.server.custom=[{recette_id:P,donnees:['Penne','Dinde']}];await a.api.pullPreferences();
  a.api.clearFamilyLocalData();await a.api.pullPreferences();
  assert.deepEqual(JSON.parse(a.store.get(custom)),{[P]:['Penne','Dinde']});
});

test('quantités d’une quiche : copiées pour l’administrateur, jamais relues comme quantités pour 2',async()=>{
  const shared=serverFixture(),a=family(undefined,shared);await a.api.pullPreferences();
  a.store.set(collective,JSON.stringify({[Q]:{Lardons:300}}));a.api.collectiveNeedsChanged(Q);
  await a.api.pushPreferences();
  assert.deepEqual(rows(a),{[Q]:{collectif:{Lardons:300}}});
  delete a.server.donnees[needs];
  const b=family(undefined,shared);await b.api.pullPreferences();
  assert.equal(b.store.get(needs),undefined);
  assert.deepEqual(JSON.parse(b.store.get(collective)),{[Q]:{Lardons:300}});
});

test('écrans Plats : recettes relues après la récupération, une copie périmée n’efface pas celles du foyer',()=>{
  for(const file of ['js/catalog/dishes-ui.js','js/catalog/catalog-quantities.js'])assert.match(read(file),/addEventListener\('courses:family-recipes-pulled'/);
});

test('quantités de quiche modifiées avant cette version : transmises à l’ouverture suivante, sans nouvelle édition',async()=>{
  const a=family(undefined,serverFixture());a.server.donnees={[collective]:JSON.stringify({[Q]:{Lardons:300}})};
  await a.api.pullPreferences();await a.api.pushPreferences();
  assert.deepEqual(rows(a),{[Q]:{collectif:{Lardons:300}}});
});
