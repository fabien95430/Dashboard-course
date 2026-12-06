import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Ma liste : le poids saisi et les besoins des plats sont affichés dès le premier rendu,
// sans attendre la branche Plats (sinon les lignes changent juste après l'ouverture).
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

function el(extra={}){
  const node={
    children:[],classes:new Set(),textContent:'',dataset:{},
    classList:{add(c){node.classes.add(c)},remove(c){node.classes.delete(c)}},
    appendChild(child){node.children.push(child);child.parent=node;return child},
    remove(){if(node.parent)node.parent.children=node.parent.children.filter(c=>c!==node)},
    querySelector(){return null},querySelectorAll(){return []},setAttribute(){},
    ...extra
  };
  return node;
}
function row(name){
  const qty=el({textContent:'1'}),copy=el();
  const r=el({dataset:{name}});
  r.querySelector=sel=>sel==='.list-qty'?qty:sel==='.list-copy'?copy:sel==='.list-measured-quantity'?(copy.children[0]||null):null;
  return {row:r,qty,copy};
}
function info(extra={}){
  return {count:1,manual:0,owned:0,unknown:0,measured:0,measuredItems:0,links:[],needs:{},pendingOwners:{},signature:'',...extra};
}
function load(recipeState){
  const carottes=row('Carottes');
  const listItems=el({querySelectorAll:sel=>sel==='.list-row[data-name]'?[carottes.row]:[]});
  const storage=new Map([['courses-dish-contributions-v1',JSON.stringify({'Velouté carottes':{Carottes:250}})]]);
  const listeners=new Map(),frames=[],calls={tagDish:0};
  const byId={listItems};
  const context={
    window:{COURSES_LIST:{getQuantity:()=>1,recipeState,tagDish:async()=>{calls.tagDish++;return true}}},
    document:{readyState:'complete',getElementById:id=>byId[id]||null,
      addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn)},
      head:el(),createElement:()=>el(),dispatchEvent(){}},
    CustomEvent:class{constructor(type){this.type=type}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    console:{warn(){}},requestAnimationFrame:fn=>{frames.push(fn);return frames.length},queueMicrotask(){}
  };
  const catalog=read('js/catalog/catalog.js');
  vm.runInNewContext(catalog.slice(0,catalog.indexOf('})();')+5),context);
  vm.runInNewContext(read('js/catalog/catalog-quantities.js'),context);
  const flush=()=>{while(frames.length)frames.shift()()};
  const emit=type=>{(listeners.get(type)||[]).forEach(fn=>fn({detail:{}}));flush()};
  const measured=()=>carottes.copy.children[0]?.textContent||'';
  return {carottes,measured,flush,emit,storage,calls,listeners};
}

test('index.html charge les quantités avant Ma liste, à la même adresse que le chargement différé et le précache',()=>{
  const index=read('index.html'),catalog=read('js/catalog/catalog.js'),sw=read('sw.js');
  const ref=index.match(/<script src="(\.\/js\/catalog\/catalog-quantities\.js\?v=\d+)" data-catalog-quantities="script"><\/script>/)?.[1];
  assert.ok(ref,'script catalog-quantities absent de index.html');
  assert.ok(index.indexOf('js/catalog/catalog.js?v=')<index.indexOf(ref),'le catalogue doit précéder les quantités');
  assert.ok(index.indexOf(ref)<index.indexOf('js/core/app.js?v='),'les quantités doivent précéder Ma liste');
  assert.ok(catalog.includes("quantities.src='"+ref+"'"),'catalog.js doit garder la même URL');
  assert.ok(sw.includes('"'+ref+'"'),'URL absente du précache hors ligne');
});

test('le poids saisi est posé au premier rendu de Ma liste, sans attendre la branche Plats',()=>{
  const {measured,flush,emit}=load(()=>info({measured:1250,measuredItems:1}));
  flush();
  assert.equal(measured(),'1,25 kg');
  emit('courses:list-rendered');
  assert.equal(measured(),'1,25 kg');
});

test('liste en chargement ou verrouillée : la quantité affichée est conservée, pas effacée',()=>{
  let ready=true;
  const {measured,flush,emit}=load(()=>ready?info({measured:500,measuredItems:1}):null);
  flush();
  assert.equal(measured(),'500 g');
  ready=false;
  emit('courses:list-rendered');
  assert.equal(measured(),'500 g');
});

test('avant la branche Plats, aucun nettoyage ni reprise des quantités de plats n est lancé',()=>{
  // Liste encore vide au démarrage : les contributions des plats ne doivent pas être effacées.
  const {flush,emit,storage,calls}=load(()=>info({count:0}));
  flush();
  emit('courses:list-changed');
  assert.deepEqual(JSON.parse(storage.get('courses-dish-contributions-v1')),{'Velouté carottes':{Carottes:250}});
  assert.equal(calls.tagDish,0);
});
