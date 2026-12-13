import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const bootstrap=read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];

function run(account){
  const dataset={};
  vm.runInNewContext(bootstrap,{
    document:{documentElement:{dataset}},
    sessionStorage:{getItem:()=>null},
    localStorage:{getItem:key=>key==='courses-account-v1'&&account?JSON.stringify(account):null},
    navigator:{},window:{}
  });
  return dataset;
}

test('famille : l’ouverture est marquée avant le premier affichage',()=>{
  assert.equal(run({id:'marie',kind:'family'}).familyStart,'1');
});

test('admin ou nouvel appareil : l’écran Bonjour reste affiché à l’ouverture',()=>{
  assert.equal(run({id:'admin',kind:'admin'}).familyStart,undefined);
  assert.equal(run(null).familyStart,undefined);
});

test('famille : l’écran Bonjour est masqué pendant l’ouverture, Ma liste n’apparaît qu’une fois prête',()=>{
  const css=read('css/styles.css');
  assert.match(css,/html\[data-family-start\] \.security-overlay:has\(\.security-modal\.is-resuming\)\{visibility:hidden\}/);
  assert.doesNotMatch(css,/data-family-start[^{]*\.app\.is-locked/);
});
