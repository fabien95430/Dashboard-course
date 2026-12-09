import assert from 'node:assert/strict';
import test from 'node:test';
import {family,serverFixture,read} from './fixtures/family-preferences-harness.mjs';

/* v980 : interactions entre les préférences d'affichage en temps réel (PR #148)
   et la fusion plat par plat des personnalisations collectives (PR #147). */
const key='courses-dish-collective-overrides-v1',journal='courses-family-collective-sync-v1:';
const DISPLAY='courses-preferences-v1',Q='Quiche lorraine',T='Terrine de saumon';
const map=f=>JSON.parse(f.server.donnees[key]||'{}');
const display=f=>JSON.parse(f.store.get(DISPLAY)||'{}');
// Forme normalisée, celle qu’écrivent réellement les clients (COURSES_PREFERENCES).
const D=o=>JSON.stringify({listSort:'added',startView:'list',hideAdded:false,smartFavorites:true,...o});

function edit(f,dish,needs){const local=JSON.parse(f.store.get(key)||'{}');if(needs)local[dish]=needs;else delete local[dish];f.store.set(key,JSON.stringify(local));f.api.collectiveNeedsChanged(dish)}
const rt=f=>f.api.__rt;
// Vrai service d'affichage + accès aux fonctions temps réel du service famille (même contexte que window.qa du harnais).
function harness(shared,id='qa',store=new Map()){
  const expose="const __channels=[];const __rt={receivePreferences,refreshPreferences,subscribePreferences,snapshot:()=>preferenceSnapshot,channels:__channels,"+
    "installChannels(){mockDb.channel=name=>{const ch={name,handlers:[],on(_e,filter,cb){ch.filter=filter.filter;ch.handlers.push(cb);return ch},subscribe(){return ch}};__channels.push(ch);return ch};mockDb.removeChannel=async ch=>{ch.removed=true};client=mockDb}};"+
    "Object.defineProperty(window,'qa',{configurable:true,get(){return this.__qa},set(value){value.__rt=__rt;this.__qa=value}});\n";
  // Le service famille d'abord : le harnais branche ses points d'accès sur sa première API.
  const src=read('js/family/family-service.js').replace('const api=Object.freeze({',expose+'const api=Object.freeze({')+'\n'+read('js/core/preferences-service.js');
  return family(src,shared,id,store);
}

test('temps réel : une copie collective locale différente du serveur ne bloque pas l’affichage distant',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared);
  a.server.donnees={[key]:JSON.stringify({[Q]:{Lardons:200}}),[DISPLAY]:D({listSort:'added'})};
  // Copie de préversion non attestée : conservée localement, différente du serveur.
  a.store.set(key,JSON.stringify({[Q]:{Lardons:350}}));
  await a.api.pullPreferences();
  assert.equal(JSON.parse(a.store.get(key))[Q].Lardons,350,'copie locale conservée (journal)');
  assert.deepEqual(JSON.parse(a.store.get(journal+'qa')).unverified,[Q]);
  rt(a).receivePreferences({...a.server.donnees,[DISPLAY]:D({listSort:'alpha',hideAdded:true})});
  assert.equal(display(a).listSort,'alpha','préférence d’affichage reçue en direct');
  assert.equal(display(a).hideAdded,true);
  // La référence collective reste celle du dernier échange : la recette non attestée reste à confirmer.
  assert.equal(JSON.parse(rt(a).snapshot())[key],a.server.donnees[key]);
  assert.equal(JSON.parse(a.store.get(key))[Q].Lardons,350);
});

test('temps réel : une préférence d’affichage locale en attente l’emporte, et part avec la fusion collective',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared),b=harness(shared,'qa',new Map());
  a.server.donnees={[key]:'{}',[DISPLAY]:D({listSort:'added'})};
  await a.api.pullPreferences();await b.api.pullPreferences();
  a.store.set(DISPLAY,D({listSort:'category'}));
  edit(a,Q,{Lardons:300});
  // Événement distant pendant l’attente : ignoré, la modification locale n’est pas écrasée.
  rt(a).receivePreferences({[DISPLAY]:D({listSort:'alpha'}),[key]:'{}'});
  assert.equal(display(a).listSort,'category');
  edit(b,T,{Saumon:700});assert.equal(await b.api.pushPreferences(),true);
  assert.equal(await a.api.pushPreferences(),true);
  assert.equal(JSON.parse(a.server.donnees[DISPLAY]).listSort,'category');
  assert.deepEqual(map(a),{[Q]:{Lardons:300},[T]:{Saumon:700}},'fusion plat par plat préservée');
});

test('événements simultanés : un affichage distant reçu pendant un envoi CAS ne fait perdre aucune recette',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared),b=harness(shared,'qa',new Map());
  a.server.donnees={[key]:'{}',[DISPLAY]:D({listSort:'added'})};
  await a.api.pullPreferences();await b.api.pullPreferences();
  edit(a,Q,{Lardons:300});
  shared.beforeWrite=async actor=>{
    shared.beforeWrite=null;
    // B change l’affichage et une autre recette entre la lecture et l’UPDATE de A.
    b.store.set(DISPLAY,D({listSort:'alpha'}));
    edit(b,T,{Saumon:700});await b.api.pushPreferences();
    rt(a).receivePreferences(structuredClone(a.server.donnees));
  };
  assert.equal(await a.api.pushPreferences(),true);
  assert.ok(shared.collisions>=1,'le CAS a détecté l’écriture concurrente');
  assert.deepEqual(map(a),{[Q]:{Lardons:300},[T]:{Saumon:700}});
  assert.equal(JSON.parse(a.server.donnees[DISPLAY]).listSort,'alpha','A n’a pas réécrit l’affichage qu’il n’a pas modifié');
  assert.equal(display(a).listSort,'alpha','A a adopté l’affichage distant');
  await a.api.pushPreferences();
  assert.equal(JSON.parse(a.server.donnees[DISPLAY]).listSort,'alpha');
});

test('changement de famille : relecture et événements de l’ancienne famille ignorés, abonnement renouvelé',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared);
  a.server.donnees={[key]:'{}',[DISPLAY]:D({listSort:'added'})};
  await a.api.pullPreferences();
  rt(a).installChannels();rt(a).subscribePreferences();
  const [first]=rt(a).channels;
  assert.equal(first.filter,'famille=eq.qa');
  // Relecture lancée pour la famille qa, terminée après le changement de compte.
  let release;shared.beforeRead=()=>new Promise(r=>{release=r});
  const pending=rt(a).refreshPreferences();
  await new Promise(r=>setImmediate(r));
  shared.beforeRead=null;
  a.api.setAccount('autre');a.server.donnees={[DISPLAY]:D({listSort:'category'})};
  await a.api.pullPreferences();
  assert.equal(display(a).listSort,'category');
  shared.families.get('qa').donnees[DISPLAY]=D({listSort:'alpha'});
  release();await pending;
  assert.equal(display(a).listSort,'category','la relecture de l’ancienne famille n’est pas appliquée');
  first.handlers[0]({new:{donnees:{[DISPLAY]:D({listSort:'alpha'})}}});
  assert.equal(display(a).listSort,'category','l’événement temps réel de l’ancienne famille est ignoré');
  rt(a).subscribePreferences();
  const second=rt(a).channels.at(-1);
  assert.notEqual(second,first);assert.equal(second.filter,'famille=eq.autre');
  await new Promise(r=>setImmediate(r));
  assert.equal(first.removed,true,'ancien abonnement retiré');
  second.handlers[0]({new:{donnees:{[DISPLAY]:D({listSort:'alpha'})}}});
  assert.equal(display(a).listSort,'alpha','la nouvelle famille reçoit bien ses changements');
  // Rien de la famille autre n’a été écrit chez qa.
  assert.equal(JSON.parse(shared.families.get('qa').donnees[DISPLAY]).listSort,'alpha');
});

test('hors ligne : journal collectif conservé, affichage distant appliqué, envoi complet au retour',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared),b=harness(shared,'qa',new Map());
  a.server.donnees={[key]:'{}',[DISPLAY]:D({listSort:'added'})};
  await a.api.pullPreferences();await b.api.pullPreferences();
  edit(a,Q,{Lardons:300});shared.error={message:'offline'};
  assert.equal(await a.api.pushPreferences(),false);
  assert.equal(JSON.parse(a.store.get(journal+'qa')).local[Q].Lardons,300);
  shared.error=null;
  b.store.set(DISPLAY,D({listSort:'alpha'}));
  edit(b,T,{Saumon:700});await b.api.pushPreferences();
  // Retour au premier plan : seule la préférence d’affichage est reprise en direct.
  await rt(a).refreshPreferences();
  assert.equal(display(a).listSort,'alpha');
  assert.equal(JSON.parse(a.store.get(key))[Q].Lardons,300,'proposition hors ligne toujours en attente');
  assert.equal(await a.api.pushPreferences(),true);
  assert.deepEqual(map(a),{[Q]:{Lardons:300},[T]:{Saumon:700}});
  assert.equal(JSON.parse(a.server.donnees[DISPLAY]).listSort,'alpha');
});

test('chargement : préférences d’affichage adoptées par le service, clés famille et collectives restaurées',async()=>{
  const shared=serverFixture();shared.preserveMissing=true;
  const a=harness(shared);
  a.store.set('courses-dish-servings-v1','{"ancien":1}');
  a.server.donnees={[key]:JSON.stringify({[Q]:{Lardons:250}}),[DISPLAY]:D({listSort:'category'}),'courses-dish-favorites-v1':'["Quiche lorraine"]'};
  await a.api.pullPreferences();
  assert.equal(display(a).listSort,'category');
  assert.equal(display(a).startView,'list','valeur normalisée par COURSES_PREFERENCES');
  assert.equal(a.store.get('courses-dish-servings-v1'),undefined,'clé absente du serveur retirée');
  assert.equal(a.store.get('courses-dish-favorites-v1'),'["Quiche lorraine"]');
  assert.equal(JSON.parse(a.store.get(key))[Q].Lardons,250);
  assert.equal(await a.api.pushPreferences(),true);
  assert.equal(shared.writes,0,'aucune écriture inutile juste après le chargement');
});

test('v980 : versions, cache et notes de nouveautés cohérents après l’intégration',()=>{
  const html=read('index.html'),sw=read('sw.js'),ui=read('js/ui/app-ui.js');
  // Version lue dans le dépôt : les intégrations OpenAI incrémentent la version
  // (v981, v982…) et ne doivent pas être bloquées par une valeur figée.
  const version=sw.match(/const CACHE='courses-app-v(\d+)-r\d+'/)?.[1];
  assert.ok(version&&Number(version)>=980,'version du cache lisible et ≥ v980');
  const markers=[...html.matchAll(/page-version">(v\d+)</g)].map(m=>m[1]);
  assert.deepEqual(markers,Array(3).fill('v'+version));
  assert.match(read('js/catalog/dish-local-images.js'),new RegExp("APP_VERSION='v"+version+"'"));
  // Les intégrations n’incrémentent que les fichiers qu’elles modifient : chaque asset
  // doit rester au moins en v980 et référencé de façon identique par sw.js et index.html.
  const assetVersion=(source,path)=>Number(source.match(new RegExp(path.replace(/[./]/g,'\\$&')+'\\?v=(\\d+)'))?.[1]||0);
  for(const file of ['catalog.js','catalog-quantities.js','dishes-ui.js','dish-local-images.js'])assert.ok(assetVersion(sw,'js/catalog/'+file)>=980,file+' ≥ v980 dans sw.js');
  for(const file of ['js/family/family-service.js','js/ui/app-ui.js']){
    const inSw=assetVersion(sw,file);
    assert.ok(inSw>=980,file+' ≥ v980');
    assert.equal(assetVersion(html,file),inSw,file+' identique dans sw.js et index.html');
  }
  // Les deux notes « Nouveautés » existent sous des clés distinctes (aucune n’écrase l’autre).
  assert.match(ui,/977:Object\.freeze\(\[\s*'Vos préférences d’affichage suivent votre compte'/);
  assert.match(ui,/980:Object\.freeze\(\[\s*'Des portions adaptées à chaque préparation'/);
  assert.equal((ui.match(/^\s*977:Object\.freeze/gm)||[]).length,1);
  // Migration renumérotée, contenu inchangé.
  assert.match(read('supabase/10-preferences-collectives.sql'),/create trigger preferences_collectives_preserve/);
  assert.match(read('supabase/09-preferences.sql'),/alter publication supabase_realtime add table public\.preferences/);
});
