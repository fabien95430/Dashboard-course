import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Écran de connexion (v970) : pas de saut de la carte à l'ouverture du clavier, et pas de clavier
// après un remplissage automatique du mot de passe (Face ID, trousseau).
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const slice=(from,to)=>{const start=app.indexOf(from),end=app.indexOf(to,start);assert.ok(start>=0&&end>start,from);return app.slice(start,end)};

test('le champ reçoit le focus sans défilement automatique d’iOS',()=>{
  const focus=slice('function focusSecurityPassword(){','async function gateUnlockOnUpdate(){');
  assert.match(focus,/UI\.securityIdentifier\?\.focus\?\.\(\{preventScroll:true\}\)/);
  assert.match(focus,/UI\.securityPassword\?\.focus\?\.\(\{preventScroll:true\}\)/);
  assert.match(app,/UI\.securityIdentifier\.onkeydown=e=>\{if\(e\.key==='Enter'\)\{e\.preventDefault\(\);UI\.securityPassword\.focus\(\{preventScroll:true\}\)\}\};/);
});

test('un mot de passe rempli d’un coup ferme le clavier, la frappe non',()=>{
  const filled=vm.runInNewContext(slice('function securityPasswordFilledAtOnce(','function focusSecurityPassword(){')+';securityPasswordFilledAtOnce');
  assert.equal(filled('','motdepasse',undefined,'unlock'),true);
  assert.equal(filled('','motdepasse','insertReplacementText','login'),true);
  assert.equal(filled('','m','insertText','unlock'),false);
  assert.equal(filled('mo','mot','insertText','unlock'),false);
  assert.equal(filled('abc','motdepasse',undefined,'unlock'),false);
  // Création du mot de passe : jamais de fermeture.
  assert.equal(filled('','motdepasse',undefined,'create'),false);
  assert.match(app,/if\(securityPasswordFilledAtOnce\(securityPasswordBefore,UI\.securityPassword\.value,event\.inputType,state\.securityMode\)\)\s*requestAnimationFrame\(\(\)=>UI\.securityPassword\.blur\(\)\);/);
});
