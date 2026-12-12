import assert from 'node:assert/strict';
import test from 'node:test';
import {family,serverFixture,read} from './fixtures/family-preferences-harness.mjs';
const key='courses-dish-collective-overrides-v1',journal='courses-family-collective-sync-v1:',Q='Quiche lorraine',T='Terrine de saumon';
const map=f=>JSON.parse(f.server.donnees[key]||'{}');
function edit(f,dish,needs){const local=JSON.parse(f.store.get(key)||'{}');if(needs)local[dish]=needs;else delete local[dish];f.store.set(key,JSON.stringify(local));f.api.collectiveNeedsChanged(dish)}
async function pair(){const shared=serverFixture();shared.preserveMissing=true;const a=family(undefined,shared),b=family(undefined,shared);a.server.donnees={[key]:'{}'};await a.api.pullPreferences();await b.api.pullPreferences();return {a,b,shared}}
function oldSource(){const old=JSON.parse(read('tests/fixtures/family-preferences-v976.json'));return read('js/family/family-service.js').replace(/const PREFERENCE_KEYS=[\s\S]*?(?=const MISSING_KEYS=)/,old.keys).replace(/async function pushPreferences\(\)\{[\s\S]*?(?=function scheduleLocalSync\(\)\{)/,old.push)}
test('envoi tardif v976 : clé collective et anciennes personnalisations de quiche conservées',async()=>{
 const {a,shared}=await pair();edit(a,Q,{Lardons:300});await a.api.pushPreferences();
 const old=family(oldSource(),shared);await old.api.pullPreferences();old.store.set('courses-dish-need-overrides-v2',JSON.stringify({[Q]:{Lardons:150}}));await old.api.pushPreferences();
 assert.equal(map(a)[Q].Lardons,300);assert.equal(JSON.parse(a.server.donnees['courses-dish-need-overrides-v2'])[Q].Lardons,150);
});
test('deux appareils modifient des recettes différentes depuis la même base',async()=>{
 const {a,b}=await pair();edit(a,Q,{Lardons:300});edit(b,T,{Saumon:700});
 assert.equal(await a.api.pushPreferences(),true);assert.equal(await b.api.pushPreferences(),true);
 assert.deepEqual(map(a),{[Q]:{Lardons:300},[T]:{Saumon:700}});
 assert.deepEqual(JSON.parse(b.store.get(key)),map(a));
});
test('écritures simultanées : le perdant du CAS relit et fusionne, sans perdre de recette',async()=>{
 const {a,b,shared}=await pair();edit(a,Q,{Lardons:300});edit(b,T,{Saumon:700});
 let arrived=0,release;const gate=new Promise(resolve=>{release=resolve});
 shared.beforeWrite=async()=>{if(++arrived===2){shared.beforeWrite=null;release()}await gate};
 assert.deepEqual(await Promise.all([a.api.pushPreferences(),b.api.pushPreferences()]),[true,true]);
 assert.ok(shared.collisions>=1);assert.equal(map(a)[Q].Lardons,300);assert.equal(map(a)[T].Saumon,700);
});
test('un envoi v976 entre lecture et UPDATE invalide le CAS',async()=>{
 const {a,shared}=await pair();const old=family(oldSource(),shared);await old.api.pullPreferences();
 edit(a,Q,{Lardons:300});shared.beforeWrite=async()=>{shared.beforeWrite=null;old.store.set('courses-dish-servings-v1','4');await old.api.pushPreferences()};
 assert.equal(await a.api.pushPreferences(),true);assert.equal(shared.collisions,1);
 assert.equal(a.server.donnees['courses-dish-servings-v1'],'4');assert.equal(map(a)[Q].Lardons,300);
});
test('collision sur la même recette : proposition locale conservée, confirmation explicite requise',async()=>{
 const {a,b,shared}=await pair();edit(a,Q,{Lardons:300});edit(b,Q,{Lardons:400});
 await a.api.pushPreferences();assert.equal(await b.api.pushPreferences(),false);
 assert.equal(map(a)[Q].Lardons,300);assert.equal(JSON.parse(b.store.get(key))[Q].Lardons,400);
 const resumed=family(undefined,shared,'qa',b.store);await resumed.api.pullPreferences();
 assert.equal(JSON.parse(resumed.store.get(key))[Q].Lardons,400);
 assert.deepEqual(JSON.parse(resumed.store.get(journal+'qa')).conflicts,[Q]);
 resumed.api.collectiveNeedsChanged(Q);assert.equal(await resumed.api.pushPreferences(),true);assert.equal(map(a)[Q].Lardons,400);
});
test('hors ligne puis rechargement : journal durable, fusion avec une recette distante',async()=>{
 const {a,b,shared}=await pair();edit(a,Q,{Lardons:300});shared.error={message:'offline'};
 assert.equal(await a.api.pushPreferences(),false);assert.equal(JSON.parse(a.store.get(journal+'qa')).local[Q].Lardons,300);
 shared.error=null;edit(b,T,{Saumon:700});await b.api.pushPreferences();
 const resumed=family(undefined,shared,'qa',a.store);await resumed.api.pullPreferences();await resumed.api.pushPreferences();
 assert.equal(map(a)[Q].Lardons,300);assert.equal(map(a)[T].Saumon,700);
});
test('reset d une recette hors ligne : les autres personnalisations sont conservées',async()=>{
 const {a,b,shared}=await pair();edit(a,Q,{Lardons:300});edit(a,T,{Saumon:700});await a.api.pushPreferences();await b.api.pullPreferences();
 edit(b,Q,null);const resumed=family(undefined,shared,'qa',b.store);await resumed.api.pullPreferences();await resumed.api.pushPreferences();
 assert.equal(map(a)[Q],undefined);assert.equal(map(a)[T].Saumon,700);
 edit(resumed,T,null);await resumed.api.pushPreferences();assert.equal(a.server.donnees[key],'{}');
});
test('édition pendant une requête : la dernière proposition reste en attente',async()=>{
 const {a,shared}=await pair();edit(a,Q,{Lardons:300});shared.beforeWrite=async()=>{shared.beforeWrite=null;edit(a,Q,{Lardons:400})};
 await a.api.pushPreferences();assert.equal(map(a)[Q].Lardons,300);assert.equal(JSON.parse(a.store.get(key))[Q].Lardons,400);
 await a.api.pushPreferences();assert.equal(map(a)[Q].Lardons,400);
});
test('changement de famille : journal non effacé, jamais envoyé dans l autre famille',async()=>{
 const {a,shared}=await pair();edit(a,Q,{Lardons:300});a.api.clearFamilyLocalData();a.api.setAccount('autre');await a.api.pullPreferences();await a.api.pushPreferences();
 assert.equal(shared.families.get('autre').donnees[key],'{}');assert.equal(map(a)[Q],undefined);
 a.api.clearFamilyLocalData();a.api.setAccount('qa');await a.api.pullPreferences();await a.api.pushPreferences();
 assert.equal(shared.families.get('qa').donnees[key],JSON.stringify({[Q]:{Lardons:300}}));
 assert.equal(JSON.parse(shared.families.get('autre').donnees[key])[Q],undefined);
});
test('reprise d une préversion sans base attestée : copie différente conservée en conflit',async()=>{
 const shared=serverFixture(),store=new Map([[key,JSON.stringify({[Q]:{Lardons:400}})]]),a=family(undefined,shared,'qa',store);
 a.server.donnees={[key]:JSON.stringify({[Q]:{Lardons:300}})};await a.api.pullPreferences();assert.equal(await a.api.pushPreferences(),false);
 assert.equal(map(a)[Q].Lardons,300);assert.equal(JSON.parse(store.get(key))[Q].Lardons,400);
 assert.deepEqual(JSON.parse(store.get(journal+'qa')).unverified,[Q]);
});
test('reset de préversion sans base attestée : le {} local reste récupérable',async()=>{
 const shared=serverFixture(),store=new Map([[key,'{}']]),a=family(undefined,shared,'qa',store);
 a.server.donnees={[key]:JSON.stringify({[Q]:{Lardons:300}})};await a.api.pullPreferences();assert.equal(await a.api.pushPreferences(),false);
 assert.equal(store.get(key),'{}');assert.equal(map(a)[Q].Lardons,300);
 a.api.collectiveNeedsChanged(Q);await a.api.pushPreferences();assert.equal(a.server.donnees[key],'{}');
});
test('absence initiale de ligne : insertion concurrente reprise après conflit de clé primaire',async()=>{
 const {a,b,shared}=await pair();a.server.donnees={};shared.families.get('qa').exists=false;
 edit(a,Q,{Lardons:300});edit(b,T,{Saumon:700});
 await Promise.all([a.api.pushPreferences(),b.api.pushPreferences()]);assert.equal(map(a)[Q].Lardons,300);assert.equal(map(a)[T].Saumon,700);
});
test('SQL préparé : protection ciblée, réexécutable, sans changement de RLS ni droits',()=>{
 const sql=read('supabase/10-preferences-collectives.sql');assert.match(sql,/create or replace function/);assert.match(sql,/drop trigger if exists/);
 assert.match(sql,/old\.donnees \? 'courses-dish-collective-overrides-v1'/);assert.match(sql,/and not \(new\.donnees \?/);
 assert.doesNotMatch(sql,/\b(?:grant|revoke|create policy|alter policy|disable row level security)\b/i);
});
test('collisions répétées : quatre reprises bornées, proposition durable et aucun écrasement',async()=>{
 const {a,shared}=await pair();edit(a,Q,{Lardons:300});let revision=0;
 shared.beforeWrite=async()=>{a.server.donnees={...a.server.donnees,concurrent:String(++revision)}};
 assert.equal(await a.api.pushPreferences(),false);assert.equal(shared.collisions,4);
 assert.equal(map(a)[Q],undefined);assert.equal(JSON.parse(a.store.get(journal+'qa')).local[Q].Lardons,300);
});
test('SDK Supabase embarqué : UPDATE conditionnel transmet la date lue et la famille, pas le JSON complet',async()=>{
 const {default:vm}=await import('node:vm');let request;
 const c={console,URL,Headers,Response,Request,AbortController,WebSocket:globalThis.WebSocket,setTimeout,clearTimeout,atob,btoa,
  fetch:async(url,options)=>{request={url:new URL(url),options};return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}})}};
 vm.runInNewContext(read('vendor/supabase.min.js'),c);
 const db=c.supabase.createClient('https://qa.invalid','qa-only',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const before={[key]:'{}',future:'opaque'},after={[key]:JSON.stringify({[Q]:{Lardons:300}}),future:'opaque'};
 const lu='2026-12-10T19:29:18.448255+00:00';
 const result=await db.from('preferences').update({donnees:after}).eq('famille','qa').eq('maj_le',lu).select('donnees').maybeSingle();
 assert.equal(result.error,null);assert.equal(result.data,null);
 assert.equal(request.options.method,'PATCH');assert.equal(request.url.searchParams.get('famille'),'eq.qa');
 assert.equal(request.url.searchParams.get('maj_le'),'eq.'+lu);assert.equal(request.url.searchParams.has('donnees'),false);
 // L'adresse reste courte quelle que soit la taille des préférences (limite habituelle : 16 Ko).
 assert.ok(request.url.href.length<1000);void before;
 assert.deepEqual(JSON.parse(request.options.body),{donnees:after});
});
