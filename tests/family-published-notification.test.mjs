import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('le workflow prévient les familles seulement après la publication confirmée',()=>{
  const wf=read('.github/workflows/integrate-dish-openai.yml');
  const step=wf.slice(wf.indexOf('Prévenir les familles qui ont demandé cet ajout'));
  assert.match(step,/if: steps\.deploy\.outcome == 'success'/);
  assert.match(step,/continue-on-error: true/);
  assert.match(step,/functions\/v1\/notifier/);
  assert.ok(wf.indexOf('Prévenir les familles')<wf.indexOf("Installer l'émetteur Web Push"));
});

test('la fonction notifier vérifie le catalogue en ligne et ne notifie qu une fois',()=>{
  const fn=read('supabase/functions/notifier/index.ts');
  const block=fn.slice(fn.indexOf("body.type === 'publie'"));
  assert.match(block,/eq\('statut', 'integre'\)/);
  assert.match(block,/is\('publie_le', null\)/);
  assert.match(block,/js\/catalog\/catalog\.js/);
  assert.match(block,/return new Response\('absent'\)/);
  assert.match(read('supabase/11-notification-publication.sql'),/publie_le timestamptz/);
});
