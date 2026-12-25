import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const root=new URL('../',import.meta.url);
const app=readFileSync(new URL('js/core/app.js',root),'utf8');

test('le sélecteur Catalogue réutilise sa structure entre deux changements de catégorie',()=>{
  const grid=readFileSync(new URL('../js/catalog/product-grid.js',import.meta.url),'utf8');
  assert.match(grid,/function syncCategorySelection\(\)/);
  assert.match(grid,/function selectCategory\(category\)/);
  assert.match(grid,/if\(view\.category===next&&!view\.query\)return;/);
  assert.match(grid,/view\.query='';/);
  assert.match(grid,/searchInput\.value='';/);
  assert.match(grid,/if\(el\.childElementCount!==categories\.length\)/);
  assert.match(grid,/button\.onclick=\(\)=>selectCategory\(button\.dataset\.category\|\|defaultCategory\)/);
  assert.match(grid,/syncCategorySelection\(\);\n  renderProducts\(\);/);
  assert.doesNotMatch(app,/button\.onclick=\(\)=>\{state\.category=.*renderCategories\(\);renderProducts\(\)\}/);
  assert.doesNotMatch(grid,/state\.|renderCategories\(\);renderProducts\(\)\}/);
  assert.doesNotMatch(grid,/new MutationObserver/);
  assert.doesNotMatch(app,/new MutationObserver/);
});
