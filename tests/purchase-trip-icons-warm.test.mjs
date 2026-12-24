import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Icônes de l'Historique chargées d'avance : barre d'ouverture famille et historique complété.
const source=readFileSync(new URL('../js/catalog/purchase-intelligence.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const slice=(text,from,to)=>{const start=text.indexOf(from),end=text.indexOf(to,start);assert.ok(start>=0&&end>start,from);return text.slice(start,end)};

function warm({enabled=true,trips}){
  const loaded=[];
  class FakeImage{set src(value){this._src=value;loaded.push(value)}get src(){return this._src}decode(){return Promise.resolve()}}
  const ctx={Image:FakeImage,isEnabled:()=>enabled,purchaseTrips:()=>trips,window:{COURSES_TEXT:{slug:name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}},Promise,Map};
  vm.runInNewContext(slice(source,'const tripImage=','function tripDay(')+';globalThis.warmTripIcons=warmTripIcons;',ctx);
  return {ctx,loaded};
}

test('chaque icône des courses est chargée une seule fois, courses récentes en premier',async()=>{
  const trips=[{items:[{name:'Beurre'},{name:'Comté'}]},{items:[{name:'Beurre'},{name:'Sucre'}]}];
  const h=warm({trips});
  await h.ctx.warmTripIcons();
  assert.deepEqual(h.loaded,['./www/Items/beurre.webp','./www/Items/comt-.webp','./www/Items/sucre.webp']);
  await h.ctx.warmTripIcons();
  assert.equal(h.loaded.length,3,'un deuxième appel ne redemande rien');
});

test('historique désactivé : aucune icône chargée',async()=>{
  const h=warm({enabled:false,trips:[{items:[{name:'Beurre'}]}]});
  await h.ctx.warmTripIcons();
  assert.deepEqual(h.loaded,[]);
});

test('le module charge les icônes au démarrage, à chaque historique complété et les expose',()=>{
  assert.match(source,/void warmTripIcons\(\);\n\s*if\(SHARED_TODO\.connected\(\)\)/);
  assert.match(source,/addEventListener\('courses:purchase-history-changed',\(\)=>\{void warmTripIcons\(\)\}\)/);
  assert.match(source,/warmTripIcons,\n/);
});

test('ouverture famille : la barre attend aussi les icônes de l’Historique, avec la même attente bornée',()=>{
  assert.match(app,/await Promise\.all\(\[listIconsReady\(\),historyIconsReady\(\)\]\);\n\s*\/\/[^\n]*\n\s*if\(await applyFamilyUpdateAtStart\(progress\.remaining\(\)\)\)return;\n\s*await progress\.finish\(\);/);
  const fn=slice(app,'function historyIconsReady(){','async function restoreOfflineState(');
  assert.match(fn,/setTimeout\(resolve,LIST_ICONS_WAIT_MS\)/);
});

test('module de l’Historique pas encore chargé : l’ouverture n’attend pas',async()=>{
  const fn=slice(app,'function historyIconsReady(){','async function restoreOfflineState(');
  const ctx={window:{},Promise,setTimeout,clearTimeout,LIST_ICONS_WAIT_MS:700};
  vm.runInNewContext(fn+';globalThis.historyIconsReady=historyIconsReady;',ctx);
  await ctx.historyIconsReady();
});
