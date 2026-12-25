import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js'),appUi=read('js/ui/app-ui.js');
const extract=(source,start)=>{
  const from=source.indexOf(start);
  assert.ok(from>=0,start);
  return source.slice(from,source.indexOf('\n}\n',from)+2);
};

async function refresh(family,onLine){
  const calls=[];
  const context={
    state:{demo:true,family},navigator:{onLine},DEMO_KEY:'k',loadJson:()=>[],
    renderSelectionAndList(){},status:(...args)=>calls.push(args),
    STATUS_TEXT:{demoTitle:'Mode test',demoDetail:'Stockage local sur ce téléphone'}
  };
  await vm.runInNewContext(extract(app,'function familyStatus(){')+extract(app,'async function refreshItems(){')+'refreshItems()',context);
  return calls.map(([,title,detail])=>title+' · '+detail);
}

test('famille : après une modification, l’état annonce la liste famille, jamais le mode test',async()=>{
  assert.deepEqual(await refresh(true,true),['Synchronisé · Liste famille']);
  assert.deepEqual(await refresh(true,false),['Hors ligne · Liste famille enregistrée sur cet appareil']);
});

test('mode test : le texte reste « Mode test »',async()=>{
  assert.deepEqual(await refresh(false,true),['Mode test · Stockage local sur ce téléphone']);
});

test('liste vide : confirmée hors ligne pour une famille seulement',()=>{
  const confirmed=(title,account)=>vm.runInNewContext(
    'let listEmptyStateConfirmed=false;'+extract(appUi,'function syncListConfirmation(event){')
      +'syncListConfirmation({detail:{title}});listEmptyStateConfirmed',
    {title,syncListEmptyState(){},document:{documentElement:{dataset:account?{account}:{}},getElementById:()=>null}}
  );
  assert.equal(confirmed('Hors ligne','family'),true);
  assert.equal(confirmed('Hors ligne',''),false);
  assert.equal(confirmed('Synchronisé',''),true);
  assert.equal(confirmed('Mode test',''),true);
  assert.equal(confirmed('Connexion…','family'),false);
});
