import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const start=app.indexOf('const UNLOCK_UPDATE_TIMEOUT_MS=');
const end=app.indexOf("/* Mise à jour depuis l'en-tête",start);
assert.ok(start>0&&end>start,'Contrôle de mise à jour au déverrouillage introuvable');
const checkSource=app.slice(start,end);

function harness({online=true,available=false,shouldFail=false,hang=false,newer=false,version=620,storage=new Map()}={}){
  const calls=[];
  const button={disabled:false};
  const timers=[],delays=[];
  const context={
    navigator:{onLine:online},
    UI:{securitySubmit:button},
    state:{securityMode:'unlock'},
    currentAppVersion:()=>version,
    sessionStorage:{getItem:key=>storage.has(key)?storage.get(key):null,setItem:(key,value)=>storage.set(key,String(value)),removeItem:key=>storage.delete(key)},
    setTimeout:(fn,ms)=>{timers.push(fn);delays.push(ms);return timers.length},
    clearTimeout:()=>{},
    installLatestAppVersion:async onNewer=>{
      calls.push('check');
      if(newer)onNewer();
      if(shouldFail)throw new Error('réseau indisponible');
      if(hang)return new Promise(()=>{});
      return available;
    },
    location:{reload:()=>calls.push('reload')},
    console:{warn:()=>calls.push('warn')}
  };
  const check=vm.runInNewContext(
    'let unlockVersionChecked=false;let unlockVersionCheckPromise=null;'+checkSource+';checkForUpdateBeforeUnlock',
    context
  );
  return {check,calls,button,timers,delays,storage};
}

test('un déverrouillage commence par une vérification de version avant la récupération des jetons',()=>{
  assert.match(app,/function showSecurity\(mode,message=''\)[\s\S]*?if\(mode==='unlock'\|\|mode==='login'\)void gateUnlockOnUpdate\(\);\s*else focusSecurityPassword\(\);/);
  // Le champ mot de passe ne reçoit le curseur (et la fenêtre d'identifiants iOS) qu'après la vérification.
  assert.match(app,/async function gateUnlockOnUpdate\(\)\{[\s\S]*?if\(unlockVersionCheckPromise\)setUnlockGate\(true\);\s*const reloading=await checkForUpdateBeforeUnlock\(\);\s*if\(!reloading&&\(state\.securityMode==='unlock'\|\|state\.securityMode==='login'\)\)focusSecurityPassword\(\);/);
  assert.match(app,/input\.readOnly=locked/);
  assert.match(app,/const UNLOCK_UPDATE_TIMEOUT_MS=4000;/);
  assert.match(app,/if\(state\.securityMode==='unlock'\)\{\s*if\(await unlockVersionCheckPromise\)return;\s*const payload=await decryptVault/);
});

test('une nouvelle version déclenche un seul rechargement avant connexion',async()=>{
  const {check,calls,button}=harness({available:true});
  assert.equal(await check(),true);
  assert.deepEqual(calls,['check','reload']);
  assert.equal(button.disabled,true);
  assert.equal(await check(),false);
  assert.deepEqual(calls,['check','reload']);
});

test('sans mise à jour ou si le contrôle échoue, le déverrouillage reste possible',async()=>{
  for(const opts of [{},{shouldFail:true}]){
    const {check,calls,button}=harness(opts);
    assert.equal(await check(),false);
    assert.equal(button.disabled,false);
    assert.equal(calls.includes('reload'),false);
  }
  const offline=harness({online:false});
  assert.equal(await offline.check(),false);
  assert.deepEqual(offline.calls,[]);
  assert.equal(offline.button.disabled,false);
});

test('la vérification reste ponctuelle et la liste est relue après authentification',()=>{
  assert.match(app,/await connectWs\(token\);[\s\S]*?await subscribe\(\);\s*await refreshItems\(\)/);
  assert.match(app,/ensureCachedShellVersion\(registration.active\)/);
  assert.match(app,/const timeout=setTimeout\(\(\)=>controller\.abort\(\),4000\)/);
});

const shellStart=app.indexOf('function htmlAppVersion(');
const shellEnd=app.indexOf('function waitForServiceWorkerActivation(',shellStart);
assert.ok(shellStart>0&&shellEnd>shellStart,'Vérification de la page précachée introuvable');
const shellSource=app.slice(shellStart,shellEnd);
const page=version=>'<h1>Ma liste <span class="page-version">v'+version+'</span></h1>';
function response(html,ok=true){
  return {ok,headers:{get:()=>'text/html; charset=utf-8'},text:async()=>html,clone(){return response(html,ok)}};
}
function shellHarness({version=620,complete=true,state='activated'}={}){
  const calls=[];
  const worker={state,postMessage(message,ports){calls.push(message.type);ports[0].postMessage({version,complete})}};
  const ensure=vm.runInNewContext(shellSource+';ensureCachedShellVersion',{MessageChannel,setTimeout,clearTimeout,currentAppVersion:()=>619});
  return {ensure,worker,calls};
}
test('seul un worker actif au shell complet et plus récent permet le rechargement',async()=>{
  const {ensure,worker,calls}=shellHarness();
  assert.equal(await ensure(worker),true);
  assert.deepEqual(calls,['courses-shell-status']);
});
test('un HTML périmé ou un cache incomplet ne sont jamais réparés par la page',async()=>{
  for(const options of [{version:619},{version:618},{complete:false}]){
    const {ensure,worker}=shellHarness(options);assert.equal(await ensure(worker),false);
  }
  assert.doesNotMatch(shellSource,/cache\.put|fetch\(/);
});
test('deux versions publiées coup sur coup : toute version installée plus récente que la page convient',async()=>{
  const {ensure,worker}=shellHarness({version:621});assert.equal(await ensure(worker),true);
});
test('un worker encore en installation ne permet aucun rechargement',async()=>{
  const {ensure,worker,calls}=shellHarness({state:'installing'});
  assert.equal(await ensure(worker),false);assert.deepEqual(calls,[]);
});

test('un contrôle de version qui ne répond pas ne bloque plus le bouton Connexion',async()=>{
  const {check,calls,button,timers}=harness({hang:true});
  const pending=check();
  assert.equal(button.disabled,true);
  await Promise.resolve();
  timers.forEach(fn=>fn());
  assert.equal(await pending,false);
  assert.equal(button.disabled,false);
  assert.equal(calls.includes('reload'),false);
});

test('après un rechargement de mise à jour resté sur la même version, pas de boucle de rechargement',async()=>{
  const storage=new Map();
  const first=harness({available:true,storage});
  assert.equal(await first.check(),true);
  const second=harness({available:true,storage});
  assert.equal(await second.check(),false);
  assert.deepEqual(second.calls,[]);
  assert.equal(second.button.disabled,false);
  // Page rechargée sur la nouvelle version : pas de seconde attente, et le repère est effacé.
  const updated=harness({available:false,version:621,storage});
  assert.equal(await updated.check(),false);
  assert.deepEqual(updated.calls,[]);
  assert.equal(storage.size,0);
  const later=harness({available:false,version:621,storage});
  assert.equal(await later.check(),false);
  assert.deepEqual(later.calls,['check']);
});

test('les adresses de démarrage sont servies par le worker sans réécriture depuis la page',()=>{
  assert.doesNotMatch(shellSource,/cache\.put/);
  assert.match(app,/ensureCachedShellVersion\(registration.active\)/);
});

const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
test('les contrôles de version ne sont jamais conservés dans le cache du service worker',()=>{
  assert.match(sw,/url\.searchParams\.has\('courses-version-check'\)\|\|url\.searchParams\.has\('courses-shell-refresh'\)\)return;/);
  assert.ok(sw.indexOf("courses-version-check")<sw.indexOf("event.request.mode==='navigate'"));
});

const headerStart=app.indexOf("/* Mise à jour depuis l'en-tête");
const headerEnd=app.indexOf('function bindUiEvents(',headerStart);
assert.ok(headerStart>0&&headerEnd>headerStart,'Rafraîchissement de l en-tête introuvable');
const headerSource=app.slice(headerStart,headerEnd);
function headerHarness({update='none',hang=false,mode='test'}={}){
  const calls=[],timers=[];
  const statusEl={textContent:'',dataset:{}};
  const classes=new Set();
  const button={disabled:false,classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c)}};
  const context={
    console:{warn:()=>{}},Intl,Date,
    setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout:()=>{},
    document:{getElementById:()=>statusEl},
    latestAppVersionStatus:async()=>{calls.push('check');return hang?new Promise(()=>{}):update},
    refreshItems:async()=>calls.push('items'),
    location:{reload:()=>calls.push('reload')},
    // mode : 'test' (sans coffre), 'admin' (coffre) ou 'family'.
    state:{family:mode==='family'},
    vaultRecord:()=>mode==='admin'?{}:null,
    lockExempt:()=>mode==='test',
    familyUpdateReady:false,adminUpdateReady:false
  };
  const refresh=vm.runInNewContext(headerSource+';refreshFromHeader',context);
  return {refresh:()=>refresh(button,true),calls,statusEl,button,timers,context};
}

test('la flèche distingue version à jour, nouvelle version prête et mise à jour non terminée',async()=>{
  const none=headerHarness({update:'none'});
  await none.refresh();
  assert.deepEqual(none.calls,['check','items']);
  assert.match(none.statusEl.textContent,/^À jour/);
  // Mode test (sans coffre) : redémarrage immédiat, comme avant.
  const ready=headerHarness({update:'ready'});
  await ready.refresh();
  assert.deepEqual(ready.calls,['check','reload']);
  // v1014 — admin : jamais de redémarrage sous les yeux ; la liste se synchronise et la nouvelle
  // version s'appliquera quand l'admin quittera l'appli (sinon au verrouillage suivant).
  const admin=headerHarness({update:'ready',mode:'admin'});
  await admin.refresh();
  assert.deepEqual(admin.calls,['check','items']);
  assert.equal(admin.statusEl.textContent,'Nouvelle version · en quittant l’appli');
  assert.equal(admin.context.adminUpdateReady,true);
  assert.equal(admin.statusEl.dataset.state,'new');
  // Famille : appliquée au prochain retour sur l'appli (mécanisme famille existant).
  const family=headerHarness({update:'ready',mode:'family'});
  await family.refresh();
  assert.deepEqual(family.calls,['check','items']);
  assert.equal(family.context.familyUpdateReady,true);
  assert.equal(family.statusEl.textContent,'Nouvelle version · au prochain retour');
  const pending=headerHarness({update:'pending'});
  await pending.refresh();
  assert.deepEqual(pending.calls,['check','items']);
  assert.equal(pending.statusEl.textContent,'Mise à jour non terminée · réessayez');
  assert.equal(pending.statusEl.dataset.state,'error');
});

test('la flèche ne tourne plus indéfiniment si la mise à jour ne répond pas',async()=>{
  const stuck=headerHarness({hang:true});
  const run=stuck.refresh();
  await Promise.resolve();await Promise.resolve();
  assert.equal(stuck.button.disabled,true);
  stuck.timers[0]();
  await run;
  assert.equal(stuck.button.disabled,false);
  assert.deepEqual(stuck.calls,['check','items']);
  assert.equal(stuck.statusEl.textContent,'Mise à jour non terminée · réessayez');
});

test('le retour au premier plan ne réinitialise pas un écran de connexion déjà affiché',()=>{
  const start=app.indexOf('function resumeForegroundSession(){');
  const body=app.slice(start,app.indexOf("document.addEventListener('visibilitychange'",start));
  assert.match(body,/if\(state\.locked\)\{[\s\S]*?if\(UI\.securityOverlay\.classList\.contains\('is-visible'\)&&\(state\.securityMode==='unlock'\|\|state\.securityMode==='oauth'\)\)return;\s*showSecurity\('unlock'\);/);
});

test('l écran de connexion bloque le rebond et autorise le défilement seulement en cas de débordement',()=>{
  const ui=readFileSync(new URL('../js/ui/app-ui.js',import.meta.url),'utf8');
  const styles=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.match(ui,/getElementById\('securityOverlay'\)\?\.addEventListener\('touchmove',event=>\{[\s\S]*?event\.preventDefault\(\);[\s\S]*?\},\{passive:false\}\)/);
  assert.match(ui,/!shell\?\.classList\.contains\('is-scrollable'\)&&event\.cancelable/);
  assert.match(styles,/\.security-shell\.is-scrollable\{overflow-y:auto;overscroll-behavior:contain/);
});

test('l écran de connexion s accroche à la hauteur physique de l iPhone (pas de saut au rechargement)',()=>{
  const styles=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  for(const h of [667,812,844,852,874,896,926,932,956])assert.match(styles,new RegExp('\\(device-height:'+h+'px\\)\\{:root\\{--lock-screen-h:'+h+'px;'));
  assert.match(styles,/--security-screen-height:var\(--lock-screen-h,var\(--security-layout-height,100svh\)\)/);
  assert.match(styles,/height:calc\(var\(--security-screen-height\) \+ env\(safe-area-inset-bottom,0px\)\)!important/);
  assert.match(styles,/\.security-shell\{[^}]*height:var\(--security-screen-height\)/);
});

test('nouvelle version publiée : « Mise à jour… » jusqu’à son installation, 20 s au plus',async()=>{
  // Installation qui aboutit : rechargement sur l'écran de connexion, sans délai de 4 s qui coupe.
  const done=harness({newer:true,available:true});
  assert.equal(await done.check(),true);
  assert.deepEqual(done.calls,['check','reload']);
  assert.equal(done.button.textContent,'Mise à jour…');
  assert.deepEqual(done.delays,[4000,20000]);
  // Installation qui ne finit pas : le bouton Connexion est rendu au bout de 20 s.
  const slow=harness({newer:true,hang:true});
  const pending=slow.check();
  await Promise.resolve();await Promise.resolve();
  assert.deepEqual(slow.delays,[4000,20000]);
  assert.equal(slow.button.disabled,true);
  slow.timers.at(-1)();
  assert.equal(await pending,false);
  assert.equal(slow.button.disabled,false);
  assert.equal(slow.calls.includes('reload'),false);
  // Aucune version plus récente : attente habituelle de 4 s au plus, libellé inchangé.
  const none=harness();
  await none.check();
  assert.deepEqual(none.delays,[4000]);
  assert.notEqual(none.button.textContent,'Mise à jour…');
});

const loginStart=app.indexOf('const LOGIN_UPDATE_WAIT_MS=');
const loginSource=app.slice(loginStart,app.indexOf('/* Mise à jour des comptes famille',loginStart));
function loginHarness({ready=false,check=null,tried=false}={}){
  const calls=[],timers=[],button={textContent:'Se connecter'};
  const context={currentAppVersion:()=>620,unlockUpdateAlreadyTried:()=>tried,rememberUnlockUpdateReload:v=>calls.push('repère '+v),
    setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){},location:{reload:()=>calls.push('reload')},appUpdateReady:ready,appUpdateCheck:check};
  const run=vm.runInNewContext(loginSource+';reloadOnUpdateAfterLogin',context);
  return {run:()=>run(button),context,calls,timers,button};
}
test('connexion famille : la version arrivée après le délai s’applique avant l’ouverture de Ma liste',async()=>{
  assert.match(app,/rememberAccount\(identifier,'family'\);\s*if\(await reloadOnUpdateAfterLogin\(button\)\)return;\s*enterFamilyMode\(info\);/);
  const ready=loginHarness({ready:true});
  assert.equal(await ready.run(),true);assert.deepEqual(ready.calls,['repère 620','reload']);
  // Installation encore en cours : attendue, puis appliquée.
  let finish;const late=loginHarness({check:new Promise(resolve=>{finish=resolve})});
  const pending=late.run();assert.equal(late.button.textContent,'Mise à jour…');
  late.context.appUpdateReady=true;finish(true);
  assert.equal(await pending,true);assert.deepEqual(late.calls,['repère 620','reload']);
});
test('connexion famille : attente bornée, jamais de boucle, rien sans nouvelle version',async()=>{
  const slow=loginHarness({check:new Promise(()=>{})});
  const pending=slow.run();slow.timers[0]();
  assert.equal(await pending,false);assert.equal(slow.button.textContent,'Se connecter');assert.deepEqual(slow.calls,[]);
  assert.equal(await loginHarness().run(),false);
  assert.equal(await loginHarness({ready:true,tried:true}).run(),false);
});
