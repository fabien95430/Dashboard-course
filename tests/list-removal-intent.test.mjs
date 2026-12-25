import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const listView=readFileSync(new URL('../js/core/list-view.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
test('achat et suppression utilisent des intentions distinctes',()=>{
  assert.match(listView,/removeGroup\(button\.dataset\.name\|\|'',row,'purchase'\)/);
  assert.match(listView,/removeGroup\(row\.dataset\.name\|\|'',row,'delete'\)/);
  assert.match(app,/async function removeGroup\(name,row=null,intent='purchase',tile=null\)/);
  // Une seule implémentation : la couche hors ligne ne réécrit plus removeGroup par-dessus.
  assert.doesNotMatch(app,/removeGroup=async function|onlineRemoveGroup/);
  assert.equal((app.match(/async function removeGroup\(/g)||[]).length,1);
  assert.match(app,/async function removeGroup[\s\S]*?if\(state\.demo\)\{[\s\S]*?saveLocalItems\(items\)[\s\S]*?queueOfflineCompletion\(item,uids\)/);
  assert.match(app,/successMessage=isPurchase\?item\+' acheté':item\+' supprimé de Ma liste'/);
});
test('la suppression a son propre effet visuel sans état acheté',()=>{
  const remove=app.slice(app.indexOf('async function removeGroup('));
  const exit=remove.slice(remove.indexOf('}else if(row){'),remove.indexOf('state.pendingRemoval.add(key)'));
  assert.match(exit,/beginSwipeDelete\(row\)\)\.leave\(\)/);
  assert.doesNotMatch(exit,/is-purchased/);
  // Un seul effet : l'ancienne ligne rougie n'existe plus.
  assert.doesNotMatch(app,/classList\.add\('is-deleting'/);
  assert.doesNotMatch(listView,/classList\.add\('is-deleting'/);
  assert.doesNotMatch(styles,/\.list-row\.is-deleting[^,){]*\{/);
});
test('la corbeille disparaît au toucher : une seule corbeille, celle du fond rouge',()=>{
  assert.match(styles,/\.is-swiping :is\(\.list-row-delete,\.meal-plan-remove\)\{opacity:0!important;visibility:hidden!important;[^}]*transition:none!important\}/);
  assert.match(listView,/closeListRowMenu\(\);[^;]*?row\.classList\.add\('is-actions-open'\);\s*void removeGroup\(row\.dataset\.name\|\|'',row,'delete'\);/,'les 3 points et le sélecteur ne reviennent pas');
});


test('le toast global reste sur une seule ligne sur mobile',()=>{
  assert.match(styles,/\.toast\{[^}]*width:max-content;[^}]*max-width:calc\(100vw - 24px\);[^}]*white-space:nowrap;[^}]*overflow:hidden;[^}]*text-overflow:ellipsis;/s);
});
