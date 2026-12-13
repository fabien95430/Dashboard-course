import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('function runStartupProgress(){'),source.indexOf('async function init(){'));
function harness({family=false,updated=false,reduced=false}={}){
 const values=[],labels=[{},{}];let tick,finish,delay,cancelled=false;
 const track={style:{setProperty:(name,value)=>values.push(value)},setAttribute:(name,value)=>{track[name]=value},querySelectorAll:()=>labels};
 const c={document:{documentElement:{hasAttribute:()=>updated},querySelector:()=>track},rememberedAccount:()=>family?{kind:'family'}:null,window:{matchMedia:()=>({matches:reduced})},performance:{now:()=>0},requestAnimationFrame:cb=>{tick=cb;return 1},cancelAnimationFrame:()=>{cancelled=true},setTimeout:(cb,ms)=>{finish=cb;delay=ms}};
 vm.createContext(c);vm.runInContext(fn,c);
 return {start:()=>c.runStartupProgress(),values,labels,track,tick:ms=>tick(ms),finish:()=>finish(),delay:()=>delay,cancelled:()=>cancelled};
}
test('la progression visuelle atteint 100 puis se termine à trois secondes',async()=>{
 const h=harness();let done=false;const p=h.start().then(()=>{done=true});assert.equal(h.delay(),3000);assert.equal(h.values.at(-1),'0%');h.tick(1350);assert.equal(h.track['aria-valuenow'],'50');assert.equal(h.labels[0].textContent,'50 %');h.tick(2700);assert.equal(h.values.at(-1),'100%');assert.equal(done,false);h.finish();await p;assert.equal(done,true);assert.equal(h.cancelled(),true);
});
test('la reprise famille et la mise à jour évitent tout délai',async()=>{
 for(const options of [{family:true},{updated:true}]){const h=harness(options);await h.start();assert.equal(h.delay(),undefined);assert.equal(h.values.length,0)}
});
test('animations réduites : valeur statique et durée de trois secondes',async()=>{
 const h=harness({reduced:true});const p=h.start();assert.equal(h.values.at(-1),'100%');h.finish();await p;assert.equal(h.cancelled(),false);
});
