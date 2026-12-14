import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const start=app.indexOf("const FAMILY_UPDATE_RELOAD_KEY=");
const end=app.indexOf("/* Mise à jour depuis l'en-tête",start);
assert.ok(start>0&&end>start,'Mise à jour famille introuvable');
const source=app.slice(start,end);

function harness({family=true,status='ready',busy=false,focus=null,version=916,storage=new Map()}={}){
  const calls=[];
  const context={
    state:{family},
    currentAppVersion:()=>version,
    latestAppVersionStatus:async()=>{calls.push('check');return status},
    document:{querySelector:()=>busy?{}:null,activeElement:focus},
    sessionStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v))},
    location:{reload:()=>calls.push('reload')},
    console:{warn:()=>calls.push('warn')}
  };
  const api=vm.runInNewContext(source+';({prepareFamilyUpdate,applyFamilyUpdateOnResume})',context);
  return {...api,calls,storage,context};
}

test('famille : l’ouverture ne recharge jamais, la version est seulement préparée',async()=>{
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
