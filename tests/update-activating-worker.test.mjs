import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const pick=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)));
const source=pick('function waitForServiceWorkerActivation(','// \'none\' : pas de version')+pick('async function latestAppVersionStatus(','async function installLatestAppVersion(');
function harness(active){
  const listeners=[];
  active.addEventListener=(name,fn)=>listeners.push(fn);
  active.removeEventListener=()=>{};
  const registration={installing:null,waiting:null,active,update:async()=>{}};
  const c={navigator:{onLine:true,serviceWorker:{getRegistration:async()=>registration}},
    currentAppVersion:()=>1018,deployedAppVersion:async()=>1019,
    ensureCachedShellVersion:async worker=>worker.state==='activated',
    setTimeout:()=>1,clearTimeout:()=>{}};
  vm.createContext(c);vm.runInContext(source+';this.latestAppVersionStatus=latestAppVersionStatus;',c);
  return {status:()=>c.latestAppVersionStatus(),activate:()=>{active.state='activated';listeners.forEach(fn=>fn())}};
}
test('nouvelle version en cours d’activation : la vérification attend la fin au lieu d’abandonner',async()=>{
  const h=harness({state:'activating'});
  const result=h.status();
  await new Promise(resolve=>setImmediate(resolve));
  h.activate();
  assert.equal(await result,'ready');
});
test('version déjà activée : prête aussitôt',async()=>{
  assert.equal(await harness({state:'activated'}).status(),'ready');
});

function retryHarness(results){
  const delays=[];let updates=0;
  const active={state:'activated'};
  const registration={installing:null,waiting:null,active,update:async()=>{updates++;if(results[updates-1]==='erreur')throw new Error('sw.js illisible')}};
  const c={navigator:{onLine:true,serviceWorker:{getRegistration:async()=>registration}},
    currentAppVersion:()=>1018,deployedAppVersion:async()=>1019,
    ensureCachedShellVersion:async()=>results[updates-1]===true,
    setTimeout:(fn,ms)=>{delays.push(ms);queueMicrotask(fn);return 1},clearTimeout:()=>{}};
  vm.createContext(c);vm.runInContext(source+';this.latestAppVersionStatus=latestAppVersionStatus;',c);
  return {status:()=>c.latestAppVersionStatus(),delays,updates:()=>updates};
}
test('publication en cours de diffusion : l’installation refusée est retentée puis aboutit',async()=>{
  const h=retryHarness([false,'erreur',true]);
  assert.equal(await h.status(),'ready');
  assert.deepEqual(h.delays,[2000,3000]);
});
test('installation toujours refusée : nombre d’essais borné, jamais de boucle',async()=>{
  const h=retryHarness([]);
  assert.equal(await h.status(),'pending');
  assert.equal(h.updates(),5);
});
