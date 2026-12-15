import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
test('Ma liste : l’aperçu de la ligne déplacée reste dans .list-view et garde ses styles',()=>{
  assert.match(app,/\(root\.closest\('\.list-view'\)\|\|document\.body\)\.appendChild\(preview\)/);
  assert.doesNotMatch(app,/\n\s*document\.body\.appendChild\(preview\)/);
  // Les styles de l'aperçu et de la corbeille sont écrits pour une ligne dans .list-view.
  assert.match(css,/\.list-view \.list-row\.is-drag-preview\{background:#fff!important/);
  assert.match(css,/\.list-view \.list-row-delete svg\{width:22px;height:22px;fill:none/);
});
