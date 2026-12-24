import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {installSharedTodo} from './shared-todo-harness.mjs';
import {COURSES_TEXT} from './courses-text.mjs';

/* Planning des plats (v1030) : tuile du Catalogue, choix du jour à l'ajout d'un plat, fenêtre Planning,
   partage Home Assistant (administrateur) et Supabase (familles). */
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('js/catalog/meal-planning.js');
const css=read('css/meal-planning.css');
const dishes=read('js/catalog/dishes-ui.js');
const family=read('js/family/family-service.js');
const KEY='courses-meal-planning-v1';
const PREFIX='courses-meal-planning-v1:';
const iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const plain=value=>JSON.parse(JSON.stringify(value));

function memoryStorage(initial={}){
  const values=new Map(Object.entries(initial));
  return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function loadModule({storage=memoryStorage(),client=null}={}){
  const events=[],created=[],head=[];
  class CustomEvent{constructor(type,init){this.type=type;this.detail=init?.detail}}
  const document={readyState:'complete',getElementById:()=>null,querySelector:()=>null,addEventListener(){},dispatchEvent:event=>events.push(event),
    createElement:tag=>{const element={tag,dataset:{}};created.push(element);return element},head:{appendChild:element=>head.push(element)}};
  const window={COURSES_TEXT,COURSES_HA_CLIENT:client,addEventListener(){}};
  installSharedTodo(window);
  const context={window,document,localStorage:storage,CustomEvent,setTimeout,clearTimeout,console};
  vm.createContext(context);
  vm.runInContext(source,context);
  return {api:window.COURSES_MEAL_PLANNING,storage,events,created,head};
}
function haClient(rows){
  const calls=[];
  return {calls,rows,isConnected:()=>true,
    async getStates(){return [{entity_id:'todo.courses_demandes',state:'0'}]},
    async subscribeMissingTodo(entity){calls.push(['subscribe',entity])},
    async request(payload){assert.equal(payload.entity_id,'todo.courses_demandes');return {items:rows}},
    async callService(domain,service,data){calls.push([service,plain(data)])}};
}

test('module propriétaire chargé par runtime-features, mis en cache hors ligne et documenté',()=>{
  assert.match(read('js/core/runtime-features.js'),/script\.src='\.\/js\/catalog\/meal-planning\.js\?v=\d+';/);
  const sw=read('sw.js');
  assert.match(sw,/"\.\/js\/catalog\/meal-planning\.js\?v=\d+"/);
  assert.match(sw,/"\.\/css\/meal-planning\.css\?v=\d+"/);
  assert.match(read('docs/ASSET_GRAPH.md'),/js\/catalog\/meal-planning\.js/);
  assert.match(source,/^\(\(\)=>\{\n'use strict';/);
  assert.match(source,/window\.COURSES_MEAL_PLANNING=Object\.freeze\(\{/);
});

test('Catalogue : un bouton « ••• » qui s’ouvre en tuile autour de Planning et Historique',()=>{
  const index=read('index.html');
  assert.match(index,/<div id="catalogActions" class="catalog-actions">\s*<span class="catalog-actions-tile" aria-hidden="true"><\/span>\s*<button id="catalogActionsButton" class="icon-btn catalog-actions-more" type="button" aria-label="Planning et historique" aria-expanded="false">/);
  assert.match(read('js/catalog/purchase-intelligence.js'),/document\.getElementById\('catalogActions'\)\|\|document\.querySelector\('#catalogView \.page-header-actions'\)/);
  assert.match(source,/planningButton\.className='icon-btn catalog-actions-item catalog-actions-planning';/);
  assert.match(read('css/styles.css'),/\.catalog-actions\.is-open \.catalog-actions-tile\{top:-5px;right:-5px;width:118px;height:56px;/);
});

test('feuille de style demandée au démarrage : ni Planning ni choix du jour affichés avant qu’elle soit prête',()=>{
  const {api,created,head}=loadModule();
  assert.equal(head.length,1);
  assert.match(head[0].href,/^\.\/css\/meal-planning\.css\?v=\d+$/);
  const container={innerHTML:''};
  api.open();void api.pickDay(container,{dish:'Raclette'});
  assert.deepEqual(created.map(element=>element.tag),['link'],'aucune fenêtre créée, une seule feuille demandée');
  assert.equal(container.innerHTML,'');
  assert.match(source,/link\.onload=link\.onerror=\(\)=>\{stylesReady=true;resolve\(\)\}/,'un échec de chargement ne bloque pas l’ouverture');
});

test('ajout d’un plat en deux temps : carte du jour, puis ajout et « Sélection validée »',()=>{
  assert.doesNotMatch(dishes,/Ajout à Ma liste en cours/);
  const confirm=dishes.slice(dishes.indexOf('async function confirmDishAdd(){'),dishes.indexOf('// Accès public à la fiche'));
  // v1065 : l'ajout part après la carte du jour, pour que son annulation ne laisse rien dans Ma liste.
  const add=confirm.indexOf('operation=Promise.resolve(addSelected())'),plan=confirm.indexOf('const plan=await planningChoice(dish);');
  const validated=confirm.indexOf("startConfirmationFeedback(plan?.label||'');"),wait=confirm.indexOf('await waitMs(DISH_CONFIRM_FEEDBACK_MS);');
  assert.ok(plan>0&&plan<add&&add<validated&&validated<wait,'jour, puis ajout, puis « Sélection validée » habituelle');
  assert.match(dishes,/layer\.className='dish-confirm-feedback-layer dish-plan-layer';/,'même carte que « Sélection validée »');
  assert.match(read('css/dish-detail.css'),/#dishDialog\.is-plan-choice \.dish-plan-layer\{animation:dishConfirmFeedback \.48s/,'même entrée');
  const picker=source.slice(source.indexOf('function pickDay('),source.indexOf('/* ---------- 3.'));
  // v1038 : une place « Midi » ou « Soir » du Planning impose son repas ; sinon Soir par défaut.
  assert.match(picker,/let day=presetDay&&days\.includes\(presetDay\)\?presetDay:'',meal=presetMeal\|\|'soir';/,'Soir par défaut');
  assert.match(picker,/if\(!day\)day=days\.find\(key=>!slotTaken\(key,meal\)\)\|\|days\[0\];/,'roulette posée sur le premier jour libre');
  assert.match(picker,/line\('data-meal','midi','Midi'\)\+line\('data-meal','soir','Soir'\)/,'Midi et Soir visibles dès l’ouverture');
  assert.match(picker,/data-plan-action="none">Sans jour<\/button>/);
  assert.match(picker,/ok\.disabled=slotTaken\(day,meal\);/,'un repas déjà prévu ne se valide pas');
  assert.match(css,/\.meal-plan-wheel\{[^}]*scroll-snap-type:y mandatory/,'la roulette s’arrête toujours sur une ligne');
  // v1068 : l'entrée différée du filet doré est réservée à la carte « Nouveautés ».
  const rules=read('css/styles.css').split('\n').filter(row=>/whatsNewRuleIn|whatsNewGem/.test(row)&&!row.startsWith('@keyframes'));
  assert.equal(rules.length,2);
  assert.ok(rules.every(row=>row.startsWith('.whats-new-dialog .whats-new-rule ')),'filet affiché avec les autres fenêtres, sans retard');
  assert.match(css,/\.meal-plan-wheel button\[data-meal="midi"\]\.is-active\{color:#a8730f\}/,'Midi en doré');
});

test('carte du jour : croix et toucher en dehors reviennent au plat sans rien ajouter (v1065)',async()=>{
  const picker=source.slice(source.indexOf('function pickDay('),source.indexOf('/* ---------- 3.'));
  assert.match(picker,/data-plan-action="close" aria-label="Fermer"/);
  assert.match(picker,/dataset\.planAction==='close'\)\{resolve\(\{cancelled:true\}\);return\}/,'la croix ne passe pas par addItem');
  assert.match(dishes,/if\(cancelPlanChoice\)\{if\(!event\.target\.closest\('\.dish-plan-layer'\)\)cancelPlanChoice\(\);return\}/,'toucher en dehors');
  assert.match(dishes,/if\(cancelPlanChoice\)cancelPlanChoice\(\);else closeDishSheet\(\)/,'touche Échap');
  // confirmDishAdd exécuté avec chaque issue de la carte.
  const start=dishes.indexOf('async function confirmDishAdd(){'),end=dishes.indexOf('// Accès public à la fiche');
  const run=async plan=>{
    const calls=[],classes={add:name=>calls.push('+'+name),remove(){}};
    const context={calls,DISH_CONFIRM_FEEDBACK_MS:0,dishConfirmButton:{disabled:false},dishDialog:{classList:classes},
      document:{dispatchEvent(){},documentElement:{classList:classes}},CustomEvent:class{},requestAnimationFrame(){},
      window:{COURSES_QUANTITIES:{addSelected:async()=>{calls.push('ajout');return {added:1}}}},
      planningChoice:async()=>plan,selectedDishIngredients:()=>['Lait'],publishDishAddResult:(name,items,result)=>calls.push(result?'réussi':'sans ajout'),
      syncDishSheetSummary:()=>calls.push('fiche'),startConfirmationFeedback:()=>calls.push('validée'),endConfirmationFeedback(){},
      hideDishSheet:()=>calls.push('fermée'),waitMs:async()=>{},showToast(){},dishAddResultMessage:()=>''};
    vm.createContext(context);
    vm.runInContext("let busyDish='',currentDish={name:'Raclette'};"+dishes.slice(start,end)+';globalThis.run=confirmDishAdd;globalThis.busy=()=>busyDish;',context);
    await context.run();
    assert.equal(context.busy(),'','la fiche redevient utilisable');
    return calls;
  };
  assert.deepEqual(await run({cancelled:true}),['sans ajout','fiche']);
  for(const plan of [null,{day:'2026-12-24',meal:'soir',label:'Prévu'}])
    assert.deepEqual(await run(plan),['ajout','+is-dish-background-sync','validée','fermée','réussi']);
});

test('fenêtre Planning : une ligne par plat, badge Midi doré ou Soir vert, aucun rebond au déplacement',()=>{
  // v1036 : le badge est un bouton qui change le repas (Midi ⇄ Soir).
  assert.match(source,/<button type="button" class="meal-plan-badge is-'\+item\.meal\+'" data-plan-meal="'\+other\(item\.meal\)\+'"/);
  assert.match(source,/\(item\.meal==='midi'\?'Midi':'Soir'\)\+'<\/button>/);
  assert.match(source,/sort\(\(a,b\)=>\(a\.meal==='midi'\?0:1\)-\(b\.meal==='midi'\?0:1\)\)/,'le midi avant le soir');
  assert.match(css,/\.meal-plan-row\.is-midi \.meal-plan-face\{border-color:#d4a63a\}/);
  assert.match(css,/\.meal-plan-thumb img\{width:100%;height:100%;object-fit:contain\}/,'photo entière');
  assert.doesNotMatch(css,/cubic-bezier\([^)]*,1\.\d/,'aucune courbe à dépassement (rebond)');
  assert.doesNotMatch(css,/@keyframes/);
  assert.match(css,/\.meal-plan-row\.is-swiped \.meal-plan-face\{background:linear-gradient\(90deg,#fcfbf8 55%,#fff3f3 100%\)\}/,'fondu à droite de la tuile, comme Ma liste');
  assert.match(source,/addEventListener\('touchmove',touchMove,\{passive:false\}\)/);
});

test('données : plats nettoyés, anciens jours oubliés, Soir par défaut',()=>{
  const now=Date.now(),day=iso(now),old=iso(now-30*86400000);
  const storage=memoryStorage({[KEY]:JSON.stringify({v:1,at:5,items:[
    {id:'abcd-1',dish:'Raclette',day,meal:'midi'},
    {id:'abcd-2',dish:'Lasagnes',day,meal:'nuit'},
    {id:'abcd-3',dish:'Quiche',day:old,meal:'soir'},
    {id:'x',dish:'Invalide',day,meal:'soir'},
    {id:'abcd-1',dish:'Doublon',day,meal:'soir'}
  ]})});
  const {api}=loadModule({storage});
  assert.deepEqual(plain(api.items()),[{id:'abcd-1',dish:'Raclette',day,meal:'midi'},{id:'abcd-2',dish:'Lasagnes',day,meal:'soir'}]);
});

test('administrateur : le planning le plus récent de Home Assistant est repris',async()=>{
  const day=iso(Date.now());
  const remote={v:1,at:9000,items:[{id:'abcd-9',dish:'Raclette',day,meal:'soir'}]};
  const client=haClient([{uid:'u1',summary:'Planning des plats',status:'needs_action',description:PREFIX+JSON.stringify(remote)}]);
  const storage=memoryStorage({[KEY]:JSON.stringify({v:1,at:100,items:[]})});
  const {api,events}=loadModule({storage,client});
  assert.equal(await api.connectShared({newConnection:true}),true);
  assert.deepEqual(JSON.parse(storage.getItem(KEY)).items,remote.items);
  assert.equal(JSON.parse(storage.getItem(KEY)).at,9000);
  assert.ok(events.some(event=>event.type==='courses:meal-planning-changed'));
  assert.deepEqual(client.calls.filter(call=>call[0]!=='subscribe'),[],'rien n’est renvoyé quand Home Assistant est à jour');
});

test('administrateur : une modification locale plus récente met à jour l’article, ou le crée',async()=>{
  const day=iso(Date.now());
  const local={v:1,at:Date.now(),items:[{id:'abcd-1',dish:'Quiche lorraine',day,meal:'midi'}]};
  const older=haClient([{uid:'u1',summary:'Planning des plats',description:PREFIX+JSON.stringify({v:1,at:10,items:[]})},{uid:'u0',summary:'Planning des plats',description:PREFIX+JSON.stringify({v:1,at:5,items:[]})}]);
  await loadModule({storage:memoryStorage({[KEY]:JSON.stringify(local)}),client:older}).api.connectShared({newConnection:true});
  const sent=older.calls.filter(call=>call[0]!=='subscribe');
  assert.deepEqual(sent[0],['remove_item',{entity_id:'todo.courses_demandes',item:'u0'}],'doublon retiré');
  assert.equal(sent[1][0],'update_item');
  assert.equal(sent[1][1].item,'u1');
  assert.deepEqual(JSON.parse(sent[1][1].description.slice(PREFIX.length)),local);
  const empty=haClient([]);
  await loadModule({storage:memoryStorage({[KEY]:JSON.stringify(local)}),client:empty}).api.connectShared({newConnection:true});
  const added=empty.calls.find(call=>call[0]==='add_item');
  assert.equal(added[1].item,'Planning des plats');
  assert.ok(added[1].description.startsWith(PREFIX));
});

test('familles : le planning voyage dans les préférences du foyer et se reprend en direct',()=>{
  const keys=family.slice(family.indexOf('const PREFERENCE_KEYS=Object.freeze(['),family.indexOf(']);',family.indexOf('const PREFERENCE_KEYS')));
  assert.match(keys,/'courses-meal-planning-v1'/);
  const fn=family.slice(family.indexOf('function receiveMealPlanning(donnees){'),family.indexOf('async function refreshPreferences(){'));
  const run=(local,snapshotValue,remote)=>{
    const storage=memoryStorage(local===null?{}:{[KEY]:local});
    const events=[];
    const context={localStorage:storage,preferenceSnapshot:JSON.stringify(snapshotValue===undefined?{}:{[KEY]:snapshotValue}),document:{dispatchEvent:event=>events.push(event)},CustomEvent:class{constructor(type){this.type=type}}};
    vm.createContext(context);
    vm.runInContext(fn+';receiveMealPlanning(donnees);',Object.assign(context,{donnees:{[KEY]:remote}}));
    return {value:storage.getItem(KEY),events,snapshot:JSON.parse(context.preferenceSnapshot)};
  };
  const adopted=run('A','A','B');
  assert.equal(adopted.value,'B');
  assert.equal(adopted.snapshot[KEY],'B');
  assert.equal(adopted.events[0].type,'courses:meal-planning-changed');
  assert.equal(run('C','A','B').value,'C','une modification locale pas encore envoyée l’emporte');
  assert.equal(run(null,undefined,'B').value,'B','premier planning reçu sur ce téléphone');
});

test('Planning : le jour choisi est cerclé, distinct du rond plein d’aujourd’hui, et suit la liste',()=>{
  assert.match(css,/\.meal-plan-week \.meal-plan-day\.is-active b\{[^}]*box-shadow:inset 0 0 0 1\.5px #107040\}/);
  assert.ok(css.indexOf('.meal-plan-week .meal-plan-day.is-today b{')>css.indexOf('.meal-plan-week .meal-plan-day.is-active b{'),'aujourd’hui garde le rond plein');
  assert.match(source,/dayHeld=true;chooseDay\(key\);/);
  assert.match(source,/dialog\.scrollTop>1\);followDay\(\)\}/);
  assert.match(source,/const target=dialog\.scrollTop\+block\.getBoundingClientRect\(\)\.top-stuckBottom-6;/);
});

test('Planning : au défilement, chaque jour est cerclé jusqu’au dernier, qui le reste en bas malgré le rebond iOS',()=>{
  const fn=source.slice(source.indexOf('function followDay(){'),source.indexOf('function goToDay(key){'));
  // 7 jours de 184 px, bande fixée sur 150 px : dans une fenêtre haute, les derniers jours n’atteignent jamais le repère.
  const run=(clientHeight,positions,dayHeld=false)=>{
    const chosen=[],top=170,scrollHeight=top+7*184;
    const dialog={clientHeight,scrollHeight,scrollTop:0};
    const block=i=>({dataset:{day:String(i+1)},getBoundingClientRect:()=>({top:top+i*184-dialog.scrollTop})});
    const context={dialog,dayHeld,week:{getBoundingClientRect:()=>({bottom:150})},body:{querySelectorAll:()=>[0,1,2,3,4,5,6].map(block)},chooseDay:key=>chosen.push(key)};
    vm.createContext(context);
    vm.runInContext(fn,context);
    positions(scrollHeight-clientHeight).forEach(y=>{dialog.scrollTop=y;context.followDay()});
    return chosen;
  };
  for(const height of [400,600,750]){
    const seen=run(height,max=>Array.from({length:max+1},(_,y)=>y));
    assert.deepEqual([...new Set(seen)],['1','2','3','4','5','6','7'],'tous les jours, dans l’ordre ('+height+' px)');
    assert.deepEqual(seen,[...seen].sort(),'jamais de retour en arrière en descendant ('+height+' px)');
    assert.deepEqual(run(height,max=>[max,max+40,max+100,max+30,max]),['7','7','7','7','7'],'aucun saut pendant le rebond ('+height+' px)');
    assert.deepEqual(run(height,()=>[0,-60,0]),['1','1','1'],'premier jour gardé en haut');
  }
  assert.deepEqual(run(600,max=>[0,max],true),[],'un jour touché reste cerclé');
});

test('Planning : mois et semaine en sous-titre d’un en-tête fixe, avec « Aujourd’hui » à droite',()=>{
  const start=source.indexOf('dialog.innerHTML='),shell=source.slice(start,source.indexOf('document.body.appendChild(dialog)',start));
  const week=shell.slice(shell.indexOf('class="meal-plan-week"'),shell.indexOf('class="meal-plan-body"'));
  for(const part of ['settings-sheet-title">Planning<','class="meal-plan-when"','data-plan-today hidden','class="meal-plan-scroll"'])assert.ok(week.includes(part),part+' dans l’en-tête fixe');
  assert.doesNotMatch(source,/Vos plats de la semaine/);
  assert.match(source,/'\.meal-plan-when'\)\.textContent=weekLabel\(/);
  assert.match(source,/'\[data-plan-today\]'\)\.hidden=dayIndex===todayIndex/);
  assert.match(css,/\.meal-plan-week\{position:sticky;top:0;/);
});

test('plat retiré : il quitte le Planning à partir d’aujourd’hui, les jours passés et les autres plats restent (v1074)',()=>{
  const now=Date.now(),day=n=>{const d=new Date(now);d.setDate(d.getDate()+n);return iso(d)};
  const list=[
    {id:'hier-1',dish:'Raclette',day:day(-1),meal:'soir'},
    {id:'jour-1',dish:'Raclette',day:day(0),meal:'soir'},
    {id:'futur-1',dish:'Raclette',day:day(3),meal:'midi'},
    {id:'futur-2',dish:'Burger maison',day:day(3),meal:'soir'}
  ];
  const storage=memoryStorage({[KEY]:JSON.stringify({v:1,at:now-1000,items:list})});
  const {api,events}=loadModule({storage});
  assert.equal(api.removeDish('Raclette'),2);
  assert.deepEqual(plain(api.items()).map(item=>item.id),['hier-1','futur-2']);
  const saved=JSON.parse(storage.getItem(KEY));
  assert.ok(saved.at>=now,'modification horodatée, donc partagée');
  assert.deepEqual(events.map(event=>event.detail.shared),[false]);
  // Plat absent du Planning : rien n'est réécrit ni partagé.
  assert.equal(api.removeDish('Lasagnes'),0);
  assert.equal(events.length,1);
});
