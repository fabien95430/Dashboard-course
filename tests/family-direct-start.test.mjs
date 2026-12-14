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

test('famille (v1019) : l’écran Bonjour reste affiché avec la barre d’ouverture, réservée aux familles',()=>{
  const css=read('css/styles.css');
  assert.doesNotMatch(css,/data-family-start\][^{]*\.security-overlay[^{]*\{visibility:hidden\}/);
  assert.match(css,/html:not\(\[data-family-start\]\) \.security-loading-track\{visibility:hidden\}/);
  assert.match(read('index.html'),/class="security-loading-track" role="progressbar"/);
  assert.doesNotMatch(css,/data-family-start[^{]*\.app\.is-locked/);
});
