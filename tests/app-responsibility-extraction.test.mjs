import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js');
const nav=read('js/ui/bottom-nav-liquid.js');
const index=read('index.html');
const sw=read('sw.js');

test('P3 confie la navigation liquide à son module propriétaire',()=>{
  assert.match(app,/const BOTTOM_NAV=window\.COURSES_BOTTOM_NAV;/);
  assert.match(app,/BOTTOM_NAV\.bind\(next=>\{/);
  assert.match(app,/BOTTOM_NAV\.sync\(true\)/);
  assert.match(app,/BOTTOM_NAV\.shouldIgnoreClick\(\)/);
  assert.doesNotMatch(app,/const bottomNavLiquid=|function bottomNavReduced|function bindBottomNavLiquid|function paintBottomNavLiquid/);
});

test('le module de navigation reste découplé de l état métier',()=>{
  assert.match(nav,/window\.COURSES_BOTTOM_NAV=Object\.freeze\(\{bind,sync,shouldIgnoreClick,afterSettle\}\)/);
  assert.match(nav,/function bind\(navigate\)/);
  assert.match(nav,/onNavigate\?\.\(target\.dataset\.view\|\|'list'\)/);
  assert.doesNotMatch(nav,/\bstate\.view\b|\bshowView\s*\(|COURSES_HA_CLIENT|WebSocket|MutationObserver/);
});

test('le module est chargé avant js/core/app.js et précaché avec sa propre révision',()=>{
  const navAsset=index.match(/\.\/js\/ui\/bottom-nav-liquid\.js\?v=\d+/)?.[0]||'';
  const navIndex=navAsset?index.indexOf(navAsset):-1;
  const appScript=index.match(/<script src="(\.\/js\/core\/app\.js\?v=\d+)"><\/script>/)?.[1]||'';
  const appIndex=appScript?index.indexOf(appScript):-1;
  assert.ok(navIndex>=0&&appIndex>navIndex);
  assert.ok(sw.includes('"'+navAsset+'"'),'le shell précache la révision réellement chargée');
  assert.ok(sw.includes('"'+appScript+'"'),'le shell précache la révision réellement chargée de js/core/app.js');
});
