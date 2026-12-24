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
  h.set(2000);h.timers[0].cb();assert.equal(h.values.at(-1),'100%');assert.equal(h.labels[0].textContent,undefined,'aucun pourcentage affiché');
  assert.equal(done,false);h.timers[1].cb();await end;assert.equal(done,true);
});
test('famille : chargement plus long que deux secondes, aucune attente ajoutée',()=>{
  const h=harness();const p=h.c.familyStartProgress();
  h.set(3500);p.finish();assert.equal(h.timers[0].ms,0);
});
test('famille : la barre de l’écran Bonjour n’affiche aucun pourcentage',()=>{
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.doesNotMatch(index,/security-loading-value/);
  assert.doesNotMatch(css,/security-loading-value/);
  assert.doesNotMatch(fn,/security-loading-value/);
});
test('famille : barre pleine, pastille cochée et éclats dorés puis Ma liste après l’animation',async()=>{
  const classes=[];
  const host={classList:{add:c=>classes.push(c)}};
  const track={parentElement:host,style:{setProperty(){}},setAttribute(){}};
  const timers=[];
  const c={document:{querySelector:()=>track},performance:{now:()=>2500},
    requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(cb,ms)=>{timers.push({cb,ms});return timers.length},Math};
  vm.createContext(c);vm.runInContext(fn+';this.familyStartProgress=familyStartProgress;',c);
  const end=c.familyStartProgress().finish();
  timers[0].cb();
  assert.deepEqual(classes,['is-done']);
  assert.equal(timers[1].ms,1150,'Ma liste attend la fin de la coche');
  timers[1].cb();await end;
  // Animations réduites : aucune animation, attente courte habituelle.
  timers.length=0;c.matchMedia=()=>({matches:true});
  c.familyStartProgress().finish();timers[0].cb();
  assert.equal(classes.length,1);assert.equal(timers[1].ms,150);
});
test('famille : pastille cochée et six éclats présents dans l’écran Bonjour, sans étincelles de l’ancien effet',()=>{
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.match(index,/<span class="security-loading-done" aria-hidden="true">/);
  assert.equal((index.match(/class="security-loading-ray"/g)||[]).length,6);
  assert.match(css,/\.security-loading\.is-done \.security-loading-done\{/);
  assert.match(css,/prefers-reduced-motion:reduce\)\{\.security-loading\.is-done/);
  assert.doesNotMatch(css+index+fn,/security-loading-spark|is-bursting/);
});
test('famille : pastille de 96 px centrée sur la barre, « Bonjour » descendu de 8 px sans déplacer la barre',()=>{
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.match(css,/\.security-loading-done\{[^}]*width:96px;height:96px;margin:-48px 0 0 -48px;/);
  assert.match(css,/--security-greeting-drop:8px;/);
  assert.match(css,/html\[data-family-start\] \.security-modal\.is-resuming h3,html\[data-family-start\] \.security-modal\.is-resuming \.security-card-copy\{transform:translateY\(var\(--security-greeting-drop\)\)\}/);
});
test('famille : après le rechargement d’une mise à jour, la barre reprend où elle s’était arrêtée',()=>{
  const h=harness();h.c.document.documentElement={dataset:{familyUpdated:'65'}};
  const p=h.c.familyStartProgress();
  assert.deepEqual(h.values,['65%']);
  assert.equal(p.remaining(),700);
  p.finish();assert.equal(h.timers[0].ms,700);
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.match(css,/html\[data-family-updated\] \.security-loading-track\{--security-progress:var\(--family-start-progress,80%\)\}/);
});
test('famille : avancement lu avant le premier affichage puis effacé, 80 % s’il manque',()=>{
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const bootstrap=index.match(/<script>([\s\S]*?)<\/script>/)[1];
  const run=entries=>{
    const store=new Map(entries),dataset={},style={};
    vm.runInNewContext(bootstrap,{document:{documentElement:{dataset,style:{setProperty:(n,v)=>{style[n]=v}}}},
      sessionStorage:{getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)},localStorage:{getItem:()=>null},navigator:{},window:{}});
    return {dataset,style,store};
  };
  const from=['courses-family-update-reloaded-from','1082'],key='courses-family-start-progress';
  const kept=run([from,[key,'65']]);
  assert.equal(kept.dataset.familyUpdated,'65');assert.equal(kept.style['--family-start-progress'],'65%');assert.equal(kept.store.has(key),false);
  for(const entries of [[from],[from,[key,'']],[from,[key,'999']]])assert.equal(run(entries).dataset.familyUpdated,'80');
  assert.equal(run([[key,'65']]).dataset.familyUpdated,undefined);
});
test('famille : bas de la photo fondu dans la couleur du fond de page avant et après ce rechargement',()=>{
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  const page=css.match(/html:has\(#securityOverlay\.is-visible\),body:has\(#securityOverlay\.is-visible\)\{[^}]*background:(#[0-9a-f]{6})/)[1];
  const fade=css.match(/html\[data-family-start\] \.security-overlay\.is-visible\+\.security-foot\{[^}]*\}/)[0];
  assert.ok(fade.includes(page+' 97px'),'même couleur que la bande peinte par iOS');
  assert.match(fade,/opacity:0;pointer-events:none;will-change:opacity;/);
  assert.match(css,/\.security-foot\.is-updating\{animation:securityFootHide \.25s [^}]*both\}/);
  assert.match(css,/html\[data-family-updated\] \.security-foot\{animation:securityFootReveal [^}]*both\}/);
  // Hors de l'écran de connexion : animé à l'intérieur, il le faisait repeindre un instant sans sa photo.
  const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(index,/\n  <\/section>\n  <div class="security-foot" aria-hidden="true"><\/div>/);
  assert.match(source,/querySelector\('\.security-foot'\)\?\.classList\.add\('is-updating'\);\s*await new Promise\(resolve=>setTimeout\(resolve,FAMILY_UPDATE_FADE_MS\)\);/);
});
