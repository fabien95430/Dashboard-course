import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {installSharedTodo} from './shared-todo-harness.mjs';
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');

test('les ajouts des plats ne comptent pas dans les favoris, y compris en mode local',async()=>{
  const a=app.indexOf('async function addItem(name,');
  const b=app.indexOf('async function completeTodoItem(uid)',a);
  const state={demo:true,items:[]};
  const calls=[];
  const context={window:{},state,DEMO_KEY:'demo',loadJson:()=>state.items,
    saveLocalItems(){},recordUsage:name=>calls.push(name),toast(){},renderSelectionAndList(){}};
  vm.runInNewContext(app.slice(a,b)+';this.add=addItem;',context);
  await context.add('Carottes',{source:'dish'});
  await context.add('Carottes');
  assert.deepEqual(calls,['Carottes']);
  assert.equal(state.items.length,2);
  assert.match(app,/addItem\(item,\{source:'dish',description\}\)/);
  assert.equal((app.slice(a,b).match(/if\(source==='manual'\)recordUsage\(item\)/g)||[]).length,3);
});

test('la fréquence ancienne, sans origine, ne devient pas un favori manuel',()=>{
  const a=app.indexOf('function recordUsage(name)');
  const b=app.indexOf('// Repère « À racheter »',a);
  const carrots={name:'Carottes'}, rice={name:'Riz'}, bread={name:'Pain'};
  const state={usage:{Carottes:{count:12,lastAt:1}},preferences:{smartFavorites:true}};
  const context={state,norm:String,usageSave(){},loadJson:()=>({}),unique:a=>[...new Set(a)],FAVORITES:['Pain'],
    BY_NAME:new Map([['Carottes',carrots],['Riz',rice],['Pain',bread]]),
    window:{COURSES_REPURCHASE_SOON:{suggestions:()=>[{name:'Carottes'},{name:'Riz'}]}}};
  installSharedTodo(context.window);
  vm.runInNewContext(app.slice(a,b)+';this.favorites=favorites;this.record=recordUsage;',context);
  assert.deepEqual(Array.from(context.favorites(),p=>p.name),['Pain']);
  context.record('Riz');
  assert.deepEqual(Array.from(context.favorites(),p=>p.name),['Riz','Pain']);
  assert.equal(state.usage.Carottes.count,12);
});
