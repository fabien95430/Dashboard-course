import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=read('js/ui/settings-ui.js');
const start=source.lastIndexOf('(() => {',source.indexOf('const SHEET_SELECTOR='));
const module_=source.slice(start,source.indexOf('})();',start)+5);

// Feuille factice : haut à 200 px, titre de 243 à 287, sous-titre jusqu'à 307.
function harness({titleTop=243,closable=true,locked=false}={}){
  const doc={},handlers={},timers=[],style={},classes=new Set(locked?['is-preference-keyboard-locked']:[]);
  const box=(top,bottom)=>({top,bottom,left:0,width:390,height:bottom-top});
  const intro={matches:()=>true,getBoundingClientRect:()=>box(titleTop+44,titleTop+64)};
  const title={nextElementSibling:intro,getBoundingClientRect:()=>box(titleTop,titleTop+44)};
  const sheet={
    open:true,offsetHeight:650,clicks:[],
    classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name)},
    style:{setProperty:(name,value)=>{style[name]=value},removeProperty:name=>{delete style[name]}},
    querySelector:()=>title,getBoundingClientRect:()=>box(200,850),
    addEventListener:(type,handler)=>{handlers[type]=handler},
    dispatchEvent(event){this.clicks.push(event);if(closable){this.open=false;handlers.close()}}
  };
  vm.runInNewContext(module_,{
    window:{matchMedia:()=>({matches:false})},WeakSet,Math,
    document:{addEventListener:(type,handler)=>{doc[type]=handler}},
    MouseEvent:class{constructor(type,init){Object.assign(this,{type},init)}},
    setTimeout:run=>timers.push(run)
  });
  doc.focusin({target:{closest:()=>sheet}});
  let prevented=0;
  const send=(type,x,y,time,onButton=false)=>handlers[type]({
    currentTarget:sheet,target:{closest:()=>onButton?{}:null},touches:type==='touchend'?[]:[{clientX:x,clientY:y}],
    timeStamp:time,cancelable:true,preventDefault(){prevented++}
  });
  return {sheet,style,send,run:()=>timers.splice(0).forEach(run=>run()),get prevented(){return prevented}};
}

test('feuille du bas : tirée assez loin par le titre, elle se ferme comme en touchant à côté',()=>{
  const h=harness();
  h.send('touchstart',100,260,0);h.send('touchmove',100,320,100);h.send('touchmove',102,380,400);
  assert.equal(h.style.transform,'translateY(120px)');
  assert.equal(h.prevented,2);
  h.send('touchend',0,0,900);h.run();
  assert.equal(h.sheet.clicks.length,1);
  assert.ok(h.sheet.clicks[0].clientY<200,'le clic tombe en dehors de la feuille');
  assert.equal(h.sheet.open,false);
  assert.deepEqual(h.style,{});
});

test('feuille du bas : lâchée trop tôt, elle remonte ; un geste vif la ferme',()=>{
  const slow=harness();
  slow.send('touchstart',100,260,0);slow.send('touchmove',100,300,300);slow.send('touchend',0,0,900);slow.run();
  assert.equal(slow.sheet.open,true);assert.equal(slow.sheet.clicks.length,0);assert.deepEqual(slow.style,{});
  const fast=harness();
  fast.send('touchstart',100,260,0);fast.send('touchmove',100,300,40);fast.send('touchend',0,0,50);fast.run();
  assert.equal(fast.sheet.open,false);
});

test('feuille du bas : contenu, boutons, défilement et clavier gardent leur geste',()=>{
  const cases={
    contenu:[{},260+100,400,false],bouton:[{},260,400,true],'vers le haut':[{},260,200,false],
    'titre défilé':[{titleTop:190},210,400,false],clavier:[{locked:true},260,400,false]
  };
  for(const [name,[options,from,to,onButton]] of Object.entries(cases)){
    const h=harness(options);
    h.send('touchstart',100,from,0,onButton);h.send('touchmove',100,to,100);h.send('touchend',0,0,120);h.run();
    assert.equal(h.prevented,0,name);assert.equal(h.sheet.open,true,name);
  }
});

test('feuille du bas : écrans pleins et nom de l’appareil exclus, fermeture refusée = retour en place',()=>{
  assert.match(module_,/\.settings-sheet:not\(\.recipe-customization-dialog,#bureauDialog,#familyDeviceDialog\)/);
  const h=harness({closable:false});
  h.send('touchstart',100,260,0);h.send('touchmove',100,400,100);h.send('touchend',0,0,300);h.run();
  assert.equal(h.sheet.open,true);assert.deepEqual(h.style,{});
});
