import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Documentation PDF servie comme navigation, et mise à jour arrivée après le délai du déverrouillage (v968).
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');

function serviceWorker({online=true}={}){
  const origin='https://example.test/Dashboard-course/';
  const listeners=new Map(),stores=new Map();
  const key=request=>typeof request==='string'?new URL(request,origin).href:request.url;
  const open=async name=>{
    if(!stores.has(name))stores.set(name,new Map());
    const store=stores.get(name);
    return {
      match:async(request,options)=>{
        const wanted=key(request);
        for(const [k,v] of store)if(k===wanted||(options?.ignoreSearch&&k.split('?')[0]===wanted.split('?')[0]))return new Response(v);
        return undefined;
      },
      put:async(request,response)=>store.set(key(request),await response.text()),
      keys:async()=>[...store.keys()].map(k=>new Request(k)),
      delete:async request=>store.delete(key(request))
    };
  };
  const net={online};
  vm.runInNewContext(sw,{URL,Request,Response,self:{location:new URL(origin+'sw.js'),registration:{scope:origin},addEventListener:(name,fn)=>listeners.set(name,fn)},
    caches:{open},fetch:async request=>{if(!net.online)throw new Error('hors ligne');return new Response('%PDF '+new URL(request.url).search)}});
  async function navigate(path){
    let response;
    const request=new Request(new URL(path,origin));Object.defineProperty(request,'mode',{value:'navigate'});
    listeners.get('fetch')({request,respondWith:p=>response=p,waitUntil:()=>{}});
    return (await response).text();
  }
  return {navigate,net,open};
}

test('la Documentation ouverte comme une navigation reçoit le PDF, pas la page de l’appli',async()=>{
  const worker=serviceWorker();
  const index=await worker.open(sw.match(/const CACHE='([^']+)'/)[1]);
  await index.put('./index.html',new Response('<html>appli</html>'));
  assert.equal(await worker.navigate('./docs/guide-fonctionnement-courses.pdf?v=968'),'%PDF ?v=968');
  // Les autres navigations gardent la page de l'appli.
  assert.equal(await worker.navigate('./'),'<html>appli</html>');
  // Hors ligne : la dernière copie ouverte.
  worker.net.online=false;
  assert.equal(await worker.navigate('./docs/guide-fonctionnement-courses.pdf?v=968'),'%PDF ?v=968');
});

test('le PDF ne fait plus partie du shell téléchargé à chaque mise à jour',()=>{
  const shell=sw.match(/const SHELL=(\[[^\]]*\])/)[1];
  assert.doesNotMatch(shell,/\.pdf/);
  assert.ok(sw.indexOf("guide-fonctionnement-courses.pdf')")<sw.indexOf("event.request.mode==='navigate'"));
});

const start=app.indexOf('const UNLOCK_UPDATE_TIMEOUT_MS=');
const end=app.indexOf("/* Mise à jour depuis l'en-tête",start);
const checkSource=app.slice(start,end);

function lateHarness({password='',focused=false}={}){
  const calls=[],timers=[],storage=new Map();
  let resolveInstall;
  const passwordField={value:password,readOnly:false,removeAttribute(){},setAttribute(){}};
  const context={
    navigator:{onLine:true},
    document:{activeElement:focused?passwordField:null},
    UI:{securitySubmit:{disabled:false,textContent:'Se connecter'},securityPassword:passwordField,securityOverlay:{classList:{contains:name=>name==='is-visible'}}},
    state:{securityMode:'unlock',locked:true},
    currentAppVersion:()=>967,
    sessionStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout:()=>{},
    installLatestAppVersion:()=>new Promise(resolve=>{resolveInstall=resolve}),
    trackAppUpdate:()=>{},
    location:{reload:()=>calls.push('reload')},
    console:{warn:()=>{}}
  };
  const check=vm.runInNewContext('let unlockVersionChecked=false;let unlockVersionCheckPromise=null;'+checkSource+';checkForUpdateBeforeUnlock',context);
  return {check,calls,timers,resolve:value=>resolveInstall(value),storage};
}

test('une version prête après le délai s’affiche tout de suite si la saisie n’a pas commencé',async()=>{
  const h=lateHarness();
  const pending=h.check();
  h.timers[0]();
  assert.equal(await pending,false,'le délai rend la main à la connexion');
  assert.deepEqual(h.calls,[]);
  h.resolve(true);
  await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(h.calls,['reload']);
  assert.equal(h.storage.get('courses-unlock-update-reloaded-from'),'967');
});

test('aucun rechargement tardif pendant la saisie du mot de passe',async()=>{
  for(const opts of [{password:'abc'},{focused:true}]){
    const h=lateHarness(opts);
    const pending=h.check();
    h.timers[0]();
    await pending;
    h.resolve(true);
    await new Promise(r=>setTimeout(r,0));
    assert.deepEqual(h.calls,[],JSON.stringify(opts));
  }
});
