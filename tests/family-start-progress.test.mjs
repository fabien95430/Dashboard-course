import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('const FAMILY_START_MIN_MS='),source.indexOf('async function init(){'));
function harness(){
  let now=0;const timers=[];const labels=[{},{}];const values=[];let raf=null,cancelled=0;
  const track={style:{setProperty:(n,v)=>values.push(v)},setAttribute:(n,v)=>{track[n]=v},querySelectorAll:()=>labels};
  const c={document:{querySelector:()=>track},performance:{now:()=>now},
    requestAnimationFrame:cb=>{raf=cb;return 1},cancelAnimationFrame:()=>{cancelled++;raf=null},
    setTimeout:(cb,ms)=>{timers.push({cb,ms});return timers.length},Math};
  vm.createContext(c);vm.runInContext(fn+';this.familyStartProgress=familyStartProgress;',c);
  return {c,values,track,labels,timers,set:t=>{now=t},frame:()=>{const cb=raf;raf=null;cb?.()},cancelled:()=>cancelled};
}
test('famille : la barre suit les étapes sans dépasser le temps minimal de deux secondes',()=>{
  const h=harness();const p=h.c.familyStartProgress();
  assert.equal(h.values.at(-1),'0%');
  p.reach(50);h.set(500);h.frame();assert.equal(h.values.at(-1),'25%');
  h.set(1500);h.frame();assert.equal(h.values.at(-1),'50%','plafonnée à l’étape atteinte');
  p.reach(80);h.set(1800);h.frame();assert.equal(h.values.at(-1),'80%');
});
test('famille : chargement rapide, Ma liste attend la fin des deux secondes puis 100 %',async()=>{
  const h=harness();const p=h.c.familyStartProgress();
  h.set(300);let done=false;const end=p.finish().then(()=>{done=true});
  assert.equal(h.timers[0].ms,1700);
  h.set(2000);h.timers[0].cb();assert.equal(h.values.at(-1),'100%');assert.equal(h.labels[0].textContent,'100 %');
  assert.equal(done,false);h.timers[1].cb();await end;assert.equal(done,true);
});
test('famille : chargement plus long que deux secondes, aucune attente ajoutée',()=>{
  const h=harness();const p=h.c.familyStartProgress();
  h.set(3500);p.finish();assert.equal(h.timers[0].ms,0);
});
