import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const ui=readFileSync(new URL('../js/ui/app-ui.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');

function extract(name){
  const start=ui.indexOf('function '+name+'(');
  assert.ok(start>=0,name+' introuvable');
  const end=ui.indexOf('\n}\n',start);
  return ui.slice(start,end+2);
}
const constants=ui.slice(ui.indexOf('const WHATS_NEW='),ui.indexOf('const WHATS_NEW_SHOW_DELAY_MS='));
function harness(storage=new Map(),version='v932'){
  const localStorage={getItem:key=>storage.has(key)?storage.get(key):null,setItem:(key,value)=>storage.set(key,String(value))};
  const context={localStorage,APP_VERSION:version,Number,String,Object,Math};
  vm.runInNewContext(constants+extract('appVersionNumber')+extract('whatsNewSeen')+extract('rememberWhatsNewSeen')+extract('pendingWhatsNew')
    +';this.api={whatsNewSeen,rememberWhatsNewSeen,pendingWhatsNew,WHATS_NEW}',context);
  const api=context.api;
  // Tableaux du contexte vm : recopiés pour les comparer.
  const pendingWhatsNew=(...args)=>JSON.parse(JSON.stringify(api.pendingWhatsNew(...args)));
  return {...api,pendingWhatsNew,storage};
}
const NOTES={931:['quantité'],932:['favoris'],934:['futur']};

test('seules les versions non vues et publiées sont affichées, de la plus récente à la plus ancienne',()=>{
  const {pendingWhatsNew}=harness();
  assert.deepEqual(pendingWhatsNew(930,932,NOTES),['favoris','quantité']);
  assert.deepEqual(pendingWhatsNew(931,932,NOTES),['favoris']);
  assert.deepEqual(pendingWhatsNew(932,932,NOTES),[]);
  assert.deepEqual(pendingWhatsNew(932,933,NOTES),[],'une version technique sans texte n’affiche rien');
  assert.deepEqual(pendingWhatsNew(null,933,NOTES),['favoris'],'appareil déjà utilisé sans trace : dernière nouveauté seulement');
  assert.deepEqual(pendingWhatsNew(0,0,NOTES),[]);
});

test('une installation neuve ne voit rien, un appareil déjà utilisé voit la dernière nouveauté',()=>{
  const fresh=harness();
  assert.equal(fresh.whatsNewSeen(),932);
  const used=harness(new Map([['courses-account-v1','{}']]));
  assert.equal(used.whatsNewSeen(),null);
  assert.ok(used.pendingWhatsNew(used.whatsNewSeen(),932).length>0);
  used.rememberWhatsNewSeen(932);
  assert.equal(used.whatsNewSeen(),932);
  assert.deepEqual(used.pendingWhatsNew(used.whatsNewSeen(),932),[]);
});

test('le texte de chaque version reste court',()=>{
  const {WHATS_NEW}=harness();
  for(const [version,lines] of Object.entries(WHATS_NEW)){
    assert.ok(Number.isInteger(Number(version)));
    assert.ok(lines.length>0&&lines.length<=4,'v'+version+' : 1 à 4 phrases');
    lines.forEach(line=>assert.ok(line.length<=70,'phrase trop longue : '+line));
  }
});

test('la carte ne s’affiche jamais sur le verrouillage et se ferme sans validation au verrouillage',()=>{
  const show=extract('showWhatsNew');
  assert.match(show,/if\(!dialog\|\|dialog\.open\|\|!appUnlocked\(\)\)return;/);
  assert.match(show,/document\.querySelector\('dialog\[open\]'\)/,'attend la fermeture d’une autre fenêtre');
  assert.match(ui,/document\.addEventListener\('courses:lock-changed',event=>\{\s*if\(event\.detail\?\.locked===false\)\{scheduleWhatsNew\(\);return\}[\s\S]*?closeWhatsNew\(false\);/);
  const close=extract('closeWhatsNew');
  assert.match(close,/if\(!validated\)\{[^}]*dialog\.close\(\);return\}\s*rememberWhatsNewSeen/,'seul le bouton mémorise la version');
  assert.match(ui,/dialog\.addEventListener\('cancel',event=>event\.preventDefault\(\)\)/);
});

test('la carte est dans le shell, losange doré au lieu de coche, avec animations désactivables',()=>{
  assert.match(index,/<dialog id="whatsNewDialog" class="whats-new-dialog"/);
  assert.match(index,/id="whatsNewOk"[^>]*>C’est noté</);
  assert.doesNotMatch(index.slice(index.indexOf('id="whatsNewDialog"'),index.indexOf('</dialog>',index.indexOf('id="whatsNewDialog"'))),/<svg/);
  assert.match(styles,/\.whats-new-list li\{[^}]*animation-delay:calc\(1s \+ var\(--whats-new-index,0\) \* \.18s\)/);
  assert.match(styles,/\.whats-new-list li::before\{content:"";[^}]*background:var\(--gold-gem\);transform:rotate\(45deg\)\}/,'losange doré devant chaque ligne');
  assert.match(styles,/@media\(prefers-reduced-motion:reduce\)\{\s*\.whats-new-dialog/);
});
