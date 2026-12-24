import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const start=app.indexOf("const FAMILY_UPDATE_RELOAD_KEY=");
const end=app.indexOf("/* Mise à jour depuis l'en-tête",start);
assert.ok(start>0&&end>start,'Mise à jour famille introuvable');
const source=app.slice(start,end);

function harness({family=true,status='ready',check=null,timers=null,busy=false,focus=null,version=916,storage=new Map()}={}){
  const calls=[];
  const context={
    state:{family},
    currentAppVersion:()=>version,
    latestAppVersionStatus:async onNewer=>{calls.push('check');return check?check(onNewer):status},
    // Fondu avant rechargement (270 ms) : exécuté tout de suite, noté dans calls.
    setTimeout:(cb,ms)=>{if(ms===270){calls.push('fondu');cb();return 0}return timers?timers.push({cb,ms}):0},clearTimeout(){},
    document:{querySelector:()=>busy?{}:null,activeElement:focus},
    sessionStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v))},
    location:{reload:()=>calls.push('reload')},
    console:{warn:()=>calls.push('warn')}
  };
  const api=vm.runInNewContext(source+';({prepareFamilyUpdate,applyFamilyUpdateOnResume,applyFamilyUpdateAtStart})',context);
  return {...api,calls,storage,context};
}

test('famille : la préparation seule ne recharge jamais',async()=>{
  const h=harness();
  await h.prepareFamilyUpdate();
  assert.deepEqual(h.calls,['check']);
});

test('famille : au retour suivant, l’appli redémarre sur la version prête',async()=>{
  const h=harness();
  await h.prepareFamilyUpdate();
  assert.equal(h.applyFamilyUpdateOnResume(),true);
  assert.deepEqual(h.calls,['check','reload']);
});

test('famille : pas de rechargement si une popup est ouverte ou une saisie en cours',async()=>{
  for(const opts of [{busy:true},{focus:{tagName:'INPUT'}},{focus:{tagName:'TEXTAREA'}}]){
    const h=harness(opts);
    await h.prepareFamilyUpdate();
    assert.equal(h.applyFamilyUpdateOnResume(),false);
    assert.ok(!h.calls.includes('reload'));
  }
});

test('famille : rien à installer, aucun rechargement',async()=>{
  const h=harness({status:'none'});
  await h.prepareFamilyUpdate();
  assert.equal(h.applyFamilyUpdateOnResume(),false);
  assert.ok(!h.calls.includes('reload'));
});

test('famille : un seul rechargement par version, jamais de boucle',async()=>{
  const storage=new Map();
  const first=harness({storage});
  await first.prepareFamilyUpdate();
  first.applyFamilyUpdateOnResume();
  const again=harness({storage});
  await again.prepareFamilyUpdate();
  assert.equal(again.applyFamilyUpdateOnResume(),false);
  assert.ok(!again.calls.includes('reload'));
});

test('administrateur : aucun effet (son écran de connexion vérifie déjà)',async()=>{
  const h=harness({family:false});
  await h.prepareFamilyUpdate();
  assert.equal(h.applyFamilyUpdateOnResume(),false);
  assert.deepEqual(h.calls,[]);
});

test('branchements : préparation à l’entrée en mode famille et application au retour sur l’appli',()=>{
  assert.match(app,/function enterFamilyMode\(info,options=\{\}\)\{[\s\S]*?void prepareFamilyUpdate\(\);\n\}/);
  assert.match(app,/function resumeForegroundSession\(\)\{[\s\S]*?if\(applyFamilyUpdateOnResume\(\)\)return;\s*if\(lockExempt\(\)\)/);
  assert.doesNotMatch(source,/setInterval/);
});

test('ouverture : version prête pendant la barre, un rechargement avant Ma liste, jamais deux',async()=>{
  const storage=new Map(),h=harness({storage,timers:[]});
  void h.prepareFamilyUpdate();
  assert.equal(await h.applyFamilyUpdateAtStart(1000),true);
  assert.deepEqual(h.calls,['check','fondu','reload'],'bas de la photo fondu avant le rechargement');
  const again=harness({storage,timers:[]});
  void again.prepareFamilyUpdate();
  assert.equal(await again.applyFamilyUpdateAtStart(1000),false);
  assert.ok(!again.calls.includes('reload'));
});

test('ouverture : aucune nouvelle version ou installation impossible, Ma liste s’ouvre sans rechargement',async()=>{
  for(const status of ['none','pending']){
    const h=harness({status,timers:[]});
    void h.prepareFamilyUpdate();
    assert.equal(await h.applyFamilyUpdateAtStart(1000),false);
    assert.deepEqual(h.calls,['check']);
  }
});

test('ouverture : vérification trop lente, aucune attente au-delà de la barre',async()=>{
  const timers=[],h=harness({timers,check:()=>new Promise(()=>{})});
  void h.prepareFamilyUpdate();
  const opened=h.applyFamilyUpdateAtStart(700);
  assert.deepEqual(timers.map(t=>t.ms),[700]);
  timers[0].cb();
  assert.equal(await opened,false);
});

test('ouverture : version publiée, 8 secondes au plus ; installée plus tard, elle s’applique au retour',async()=>{
  const timers=[];let newer,installed;
  const h=harness({timers,check:onNewer=>{newer=onNewer;return new Promise(resolve=>{installed=resolve})}});
  const prepared=h.prepareFamilyUpdate();
  const opened=h.applyFamilyUpdateAtStart(700);
  newer();
  assert.deepEqual(timers.map(t=>t.ms),[700,8000]);
  timers[1].cb();
  assert.equal(await opened,false);
  assert.ok(!h.calls.includes('reload'));
  installed('ready');await prepared;
  assert.ok(!h.calls.includes('reload'),'jamais de rechargement sous les yeux');
  assert.equal(h.applyFamilyUpdateOnResume(),true);
});

test('ouverture : version déjà trouvée avant la fin du chargement, attente d’installation accordée d’emblée',async()=>{
  const timers=[];let installed;
  const h=harness({timers,check:onNewer=>{onNewer();return new Promise(resolve=>{installed=resolve})}});
  void h.prepareFamilyUpdate();
  const opened=h.applyFamilyUpdateAtStart(0);
  assert.deepEqual(timers.map(t=>t.ms),[8000]);
  installed('ready');
  assert.equal(await opened,true);
});

test('ouverture : nom de l’appareil en cours de saisie, aucun rechargement',async()=>{
  const h=harness({busy:true,timers:[]});
  await h.prepareFamilyUpdate();
  assert.equal(await h.applyFamilyUpdateAtStart(1000),false);
  assert.ok(!h.calls.includes('reload'));
});
