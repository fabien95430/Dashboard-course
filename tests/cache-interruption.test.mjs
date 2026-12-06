import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

test('la récupération indépendante des modules garde une autorisation CSP limitée au script exact',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const bootstrap=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const hash=createHash('sha256').update(bootstrap).digest('base64');
  const policy=html.match(/script-src ([^;]+);/)[1];
  assert.ok(policy.includes("'sha256-"+hash+"'"));
  assert.ok(!policy.includes('unsafe-inline')&&!policy.includes('unsafe-eval'));
  assert.match(bootstrap,/addEventListener\('online',update\)/);
  assert.match(bootstrap,/addEventListener\('controllerchange',recover\)/);
  assert.match(bootstrap,/!window.COURSES_APP_READY&&!reloading/);
  const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
  assert.doesNotMatch(app,/serviceWorker\.register\(/);
});

test('un HTML plus récent ne remplace jamais le shell du worker actif',async()=>{
  const source=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
  const version=source.match(/courses-app-v(\d+)-/)[1];
  const html=v=>Array(3).fill('<span class="page-version">v'+v+'</span>').join('');
  const origin='https://example.test/Dashboard-course/';
  const listeners=new Map(),entries=new Map([[origin+'index.html',html(version)]]);
  let online=true,remote=Number(version)+1;
  const cache={match:async request=>{const key=typeof request==='string'?new URL(request,origin).href:request.url;return entries.has(key)?new Response(entries.get(key)):undefined},put:async(request,response)=>entries.set(request.url,await response.text())};
  vm.runInNewContext(source,{URL,Request,Response,self:{location:new URL(origin+'sw.js'),registration:{scope:origin},addEventListener:(name,fn)=>listeners.set(name,fn)},caches:{open:async()=>cache},fetch:async()=>{if(!online)throw Error('offline');return new Response(html(remote))}});
  async function get(path,mode){
    let response,work;
    const request=new Request(new URL(path,origin));Object.defineProperty(request,'mode',{value:mode});
    listeners.get('fetch')({request,respondWith:p=>response=p,waitUntil:p=>work=p});
    const text=await (await response).text();await work;return text;
  }
  assert.equal(await get('./','navigate'),html(version));
  assert.equal(await get('./index.html','cors'),html(version));
  assert.equal(entries.get(origin+'index.html'),html(version));
  online=false;
  assert.equal(await get('./','navigate'),html(version));
  online=true;remote=Number(version);
  assert.equal(await get('./index.html','cors'),html(version));
});

test('installation : shell complet et exact, refus des mélanges, conservation des caches précédents',async()=>{
  const root=new URL('../',import.meta.url),source=readFileSync(new URL('sw.js',root),'utf8');
  const name=source.match(/const CACHE='([^']+)'/)[1],origin='https://example.test/Dashboard-course/';
  for(const failure of [null,'network','html','module','missing']){
    const stores=new Map([['courses-app-v929-r1',new Map([['sentinel','old']])],['courses-visuals-v2',new Map([['sentinel','image']])]]);
    let activated=false;
    const key=request=>typeof request==='string'?new URL(request,origin).href:request.url;
    const caches={
      delete:async name=>stores.delete(name),keys:async()=>[...stores.keys()],
      open:async name=>{
        if(!stores.has(name))stores.set(name,new Map());const store=stores.get(name);
        return {match:async request=>store.get(key(request))?.clone(),addAll:async requests=>{
          const batch=new Map();
          for(const request of requests){
            const file=new URL(request.url).pathname.replace('/Dashboard-course/','');
            if(failure==='network'&&file==='js/catalog/catalog.js')throw Error('503');
            let body=readFileSync(new URL(file,root));
            if(failure==='html'&&file==='index.html')body=Buffer.from(body.toString().replaceAll(/page-version">v\d+/g,'page-version">v9999'));
            if(failure==='module'&&file==='js/catalog/dish-local-images.js')body=Buffer.from(body.toString().replace(/APP_VERSION='v\d+'/,"APP_VERSION='v9999'"));
            if(failure==='missing'&&file==='css/styles.css')continue;
            batch.set(key(request),new Response(body));
          }
          for(const [key,value] of batch)store.set(key,value);
        }};
      }
    };
    const install=vm.runInNewContext(source+';installShell',{URL,Request,Response,caches,self:{location:new URL(origin+'sw.js'),registration:{scope:origin},addEventListener(){},skipWaiting:async()=>{activated=true}}});
    if(failure){await assert.rejects(install);assert.equal(stores.has(name),false);assert.equal(activated,false)}
    else {await install();assert.equal(activated,true);assert.ok(stores.has(name))}
    assert.equal(stores.get('courses-app-v929-r1').get('sentinel'),'old');
    assert.equal(stores.get('courses-visuals-v2').get('sentinel'),'image');
  }
});
