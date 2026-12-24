import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('ouverture : animation de chargement par défaut, jamais le formulaire avant le choix de l’écran',()=>{
  const index=read('index.html');
  assert.match(index,/class="modal security-modal is-resuming"/);
  assert.match(index,/class="security-loading" role="status" aria-label="Ouverture de votre liste"/);
  const css=read('css/styles.css');
  // v1014 : seule exception, le redémarrage de mise à jour depuis l'écran de connexion (marqueur
  // data-unlock-updated, voir login-access.test.mjs) garde le formulaire affiché.
  assert.match(css,/html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.password-panel,html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.setup-error\{display:none\}/);
  assert.match(css,/html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.security-loading\{/);
});

test('ouverture : le formulaire revient dès qu’un écran de sécurité est affiché ou masqué',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/function showSecurity\(mode,message=''\)\{[\s\S]*?\$\('\.security-modal'\)\.classList\.remove\('is-resuming'\);/);
  assert.match(app,/function hideSecurity\(\)\{[\s\S]*?\$\('\.security-modal'\)\.classList\.remove\('is-resuming'\);/);
});

test('compte famille déjà connecté (v1019, icônes de l’Historique v1023) : barre sur Bonjour pendant la reprise, puis Ma liste',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/rememberedAccount\(\)\?\.kind==='family'&&window\.COURSES_FAMILY\)\{[\s\S]*?const progress=familyStartProgress\(\);\s*try\{\s*const info=await window\.COURSES_FAMILY\.resume\(\);\s*if\(info\)\{[\s\S]*?enterFamilyMode\(info,\{keepStartScreen:true\}\);[\s\S]*?await Promise\.all\(\[listIconsReady\(\),historyIconsReady\(\)\]\);\s*\/\/[^\n]*\n\s*if\(await applyFamilyUpdateAtStart\(progress\.remaining\(\)\)\)return;\s*await progress\.finish\(\);\s*hideSecurity\(\);\s*return;/);
  assert.match(app,/const FAMILY_START_MIN_MS=2000,/);
  assert.match(app,/if\(!keepStartScreen\)hideSecurity\(\);/);
  assert.doesNotMatch(app,/FAMILY_RESUME_MIN_MS/);
});
