import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

/* Glisser vers la gauche pour supprimer (v1077) : un seul geste pour Ma liste et le Planning. */
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('js/core/app.js'),ui=read('js/ui/app-ui.js'),planning=read('js/catalog/meal-planning.js'),css=read('css/styles.css');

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
  const clock={now:1000};
  const row=element(width);
  const context={window:{matchMedia:()=>({matches:false})},document:{createElement:()=>element()},setTimeout,Promise,Math,String,Date:{now:()=>clock.now}};
  const start=ui.indexOf('const SWIPE_DELETE_PART=');
  vm.runInNewContext(ui.slice(start,ui.indexOf('})();',start)),context);
  const tile=context.window.COURSES_SWIPE_DELETE.begin(row);
  // Doigt posé un moment avant chaque position : seule la distance compte.
  const slow=value=>{clock.now+=500;tile.move(value);clock.now+=500};
  return {row,tile,clock,slow};
}

test('la suppression s’arme au tiers de la tuile, et se désarme si le doigt revient',()=>{
  const {row,tile,slow}=swipe(360),zone=row.children[0];
  slow(-50);
  assert.equal(tile.armed(),false);
  assert.equal(zone.vars.get('--swipe-red'),'0','rose avant le fondu');
  slow(-90);
  const middle=Number(zone.vars.get('--swipe-red'));
  assert.ok(middle>0&&middle<1,'fondu du rose au rouge');
  slow(-119);assert.equal(tile.armed(),false);
  slow(-120);assert.equal(tile.armed(),true);
  assert.equal(zone.vars.get('--swipe-red'),'1','rouge plein quand lâcher supprime');
  slow(-60);assert.equal(tile.armed(),false);
  slow(40);assert.equal(tile.shift(),0,'jamais vers la droite');
});

test('un geste vif supprime même court ; un frôlement, une pause ou un retour non',()=>{
  const play=(points,pause=0)=>{const {tile,clock}=swipe(360);for(const [ms,x] of points){clock.now+=ms;tile.move(x)}clock.now+=pause;return tile.armed()};
  assert.equal(play([[16,-15],[16,-32],[16,-50]]),true,'geste vif');
  assert.equal(play([[8,-8],[8,-18]]),false,'frôlement rapide mais minuscule');
  assert.equal(play([[100,-15],[100,-30],[100,-50]]),false,'petit geste lent');
  assert.equal(play([[16,-15],[16,-32],[16,-50]],200),false,'doigt arrêté avant de lâcher');
  assert.equal(play([[16,-50],[16,-100],[120,-80],[16,-40]]),false,'doigt qui revient');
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
  assert.match(read('js/core/list-view.js'),/const released=endEvent\.type==='pointerup'&&row\.isConnected;\s*if\(released&&current\.armed\(\)\)/);
  assert.match(read('js/core/list-view.js'),/removeGroup\(row\.dataset\.name\|\|'',row,'delete',current\)/);
  // La corbeille touchée sort avec le même effet que le glissement, dans les deux écrans.
  assert.match(app,/await \(tile\|\|beginSwipeDelete\(row\)\)\.leave\(\)/);
  assert.match(planning,/function removeRow\(row\)\{\s*if\(!row\|\|leaving\)return;\s*void leaveRow\(\{row,tile:window\.COURSES_SWIPE_DELETE\.begin\(row\)\}\)/);
  assert.match(planning,/if\(Math\.abs\(dy\)>SLOP&&Math\.abs\(dy\)>=Math\.abs\(dx\)\)swipe=null;/,'un glissement à peine incliné n’est pas abandonné');
  assert.match(css,/\.swipe-delete-zone\{[^}]*pointer-events:none/);
});
