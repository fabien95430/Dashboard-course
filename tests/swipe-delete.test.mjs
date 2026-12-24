import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

/* Glisser vers la gauche pour supprimer (v1077) : un seul geste pour Ma liste et le Planning. */
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js'),planning=read('js/catalog/meal-planning.js'),css=read('css/styles.css');

function element(width=0){
  const classes=new Set(),vars=new Map();
  const node={offsetWidth:width,offsetHeight:65,isConnected:true,children:[],
    classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name)},
    style:{setProperty:(name,value)=>vars.set(name,value)},vars,
    setAttribute(){},getBoundingClientRect(){return {}},
    querySelector:()=>node.children.find(child=>child.isConnected)||null,
    appendChild(child){child.isConnected=true;node.children.push(child)},
    remove(){node.isConnected=false}};
  return node;
}
function swipe(width=360){
  const row=element(width);
  const context={window:{matchMedia:()=>({matches:false})},document:{createElement:()=>element()},setTimeout,Promise,Math,String};
  vm.runInNewContext(app.slice(app.indexOf('const SWIPE_DELETE_PART='),app.indexOf('let listRowMenu=null;')),context);
  return {row,tile:context.window.COURSES_SWIPE_DELETE.begin(row)};
}

test('la suppression s’arme à la moitié de la tuile, et se désarme si le doigt revient',()=>{
  const {row,tile}=swipe(360),zone=row.children[0];
  tile.move(-90);
  assert.equal(tile.armed(),false);
  assert.equal(zone.vars.get('--swipe-red'),'0','rose avant le fondu');
  tile.move(-140);
  const middle=Number(zone.vars.get('--swipe-red'));
  assert.ok(middle>0&&middle<1,'fondu du rose au rouge');
  tile.move(-179);assert.equal(tile.armed(),false);
  tile.move(-180);assert.equal(tile.armed(),true);
  assert.equal(zone.vars.get('--swipe-red'),'1','rouge plein quand lâcher supprime');
  tile.move(-60);assert.equal(tile.armed(),false);
  tile.move(40);assert.equal(tile.shift(),0,'jamais vers la droite');
});

test('geste annulé : la tuile revient et la zone rouge est retirée',async()=>{
  const {row,tile}=swipe();
  tile.move(-100);tile.cancel();
  await new Promise(resolve=>setTimeout(resolve,300));
  assert.equal(row.classList.contains('is-swiping'),false);
  assert.equal(row.style.transform,'');
  assert.equal(row.children[0].isConnected,false);
});

test('Ma liste et Planning utilisent le même geste, sans supprimer sur un geste interrompu',()=>{
  assert.match(planning,/window\.COURSES_SWIPE_DELETE\.begin\(swipe\.row\)/);
  assert.match(planning,/if\(released&&current\.tile\.armed\(\)\)\{void leaveRow\(current\);return\}/);
  assert.match(planning,/endSwipe\(event\.type==='pointerup'\)/);
  assert.match(app,/const released=endEvent\.type==='pointerup'&&row\.isConnected;\s*if\(released&&current\.armed\(\)\)/);
  assert.match(app,/removeGroup\(row\.dataset\.name\|\|'',row,'delete',\(\)=>\{leaving=true;return current\.leave\(\)\}\)/);
  assert.match(css,/\.swipe-delete-zone\{[^}]*pointer-events:none/);
});
