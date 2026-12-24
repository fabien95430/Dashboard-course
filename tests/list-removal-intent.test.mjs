import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
test('achat et suppression utilisent des intentions distinctes',()=>{
  assert.match(app,/removeGroup\(button\.dataset\.name\|\|'',row,'purchase'\)/);
  assert.match(app,/removeGroup\(row\.dataset\.name\|\|'',row,'delete'\)/);
  assert.match(app,/async function removeGroup\(name,row=null,intent='purchase',exit=null\)/);
  // Une seule implémentation : la couche hors ligne ne réécrit plus removeGroup par-dessus.
  assert.doesNotMatch(app,/removeGroup=async function|onlineRemoveGroup/);
  assert.equal((app.match(/async function removeGroup\(/g)||[]).length,1);
  assert.match(app,/async function removeGroup[\s\S]*?if\(state\.demo\)\{[\s\S]*?saveLocalItems\(items\)[\s\S]*?queueOfflineCompletion\(item,uids\)/);
  assert.match(app,/successMessage=isPurchase\?item\+' acheté':item\+' supprimé de Ma liste'/);
});
test('la suppression a son propre effet visuel sans état acheté',()=>{
  assert.match(app,/row\.classList\.add\('is-deleting','is-busy'\)/);
  assert.match(styles,/\.list-row\.is-deleting\{/);
  assert.match(styles,/\.list-row\.is-deleting \.purchase-check::before\{/);
});
test('la corbeille disparaît au toucher : une seule corbeille, puis la ligne rouge part seule',()=>{
  // Plus de deuxième corbeille dessinée à la place des 3 points.
  assert.doesNotMatch(styles,/\.list-row\.is-deleting \.list-row-more\{/);
  assert.match(styles,/\.list-row\.is-deleting \.list-row-delete\{opacity:0;visibility:hidden;[^}]*transition:none\}/);
  const start=app.indexOf("row.classList.add('is-deleting','is-busy')");
  const exit=app.slice(start,app.indexOf("row.classList.add('is-removing')",start));
  assert.match(exit,/row\.classList\.add\('is-actions-open'\)/,'les 3 points et le sélecteur ne reviennent pas');
});


test('le toast global reste sur une seule ligne sur mobile',()=>{
  assert.match(styles,/\.toast\{[^}]*width:max-content;[^}]*max-width:calc\(100vw - 24px\);[^}]*white-space:nowrap;[^}]*overflow:hidden;[^}]*text-overflow:ellipsis;/s);
});
