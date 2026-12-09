import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Historique des courses (v949) : regroupement des achats par passage et quantités en g, cl ou pièces.
const source=readFileSync(new URL('../js/catalog/purchase-intelligence.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../js/core/app.js',import.meta.url),'utf8');
const slice=(from,to)=>{const start=source.indexOf(from),end=source.indexOf(to,start);assert.ok(start>=0&&end>start,from);return source.slice(start,end)};
const MIN=60000,HOUR=60*MIN,DAY=86400000;
const META=new Map([
  ['lait',{name:'Lait',sub:'Laits & crèmes'}],['saumon',{name:'Saumon',sub:'Poissons & traiteur'}],
  ['oeufs',{name:'Œufs',sub:'Laits & crèmes'}],['pain',{name:'Pain',sub:'Boulangerie'}],['beurre',{name:'Beurre',sub:'Laits & crèmes'}]
]);
function trips(purchases,now,merges){
  const ctx={state:{purchases,merges},META,TRIP_GAP:2*HOUR,TRIP_MIN_PRODUCTS:2,DAY};
  vm.runInNewContext(slice('function cleanAmount(','function newSharedEventId(')+slice('function purchaseTrips(','const TRIP_DAYS')+';globalThis.purchaseTrips=purchaseTrips;',ctx);
  return JSON.parse(JSON.stringify(ctx.purchaseTrips(now)));
}

test('une course regroupe les produits cochés à moins de 2 h les uns des autres, deux produits minimum',()=>{
  const t=Date.UTC(2026,11,5,9);
  const result=trips({
    lait:[{at:t,qty:1},{at:t+3*HOUR+10*MIN,qty:1}],
    saumon:[{at:t+90*MIN,qty:1,amount:'450 g'}],
    oeufs:[{at:t+3*HOUR,qty:1,amount:'12 œufs'}],
    pain:[{at:t+10*HOUR,qty:1}]
  },t+30*DAY);
  // 9 h, 10 h 30 puis 12 h et 12 h 10 : chaque écart est inférieur à 2 h, donc une seule course ; le pain isolé n'en forme pas.
  assert.equal(result.length,1);
  assert.equal(result[0].firstAt,t);
  assert.equal(result[0].lastAt,t+3*HOUR+10*MIN);
  assert.equal(result[0].live,false);
  assert.deepEqual(result[0].items.map(item=>[item.name,item.qty,item.amount]),[['Lait',2,''],['Saumon',1,'450 g'],['Œufs',1,'12 œufs']]);
});

test('un écart de plus de 2 h ouvre une nouvelle course, la plus récente en premier',()=>{
  const t=Date.UTC(2026,11,1,17);
  const result=trips({
    lait:[{at:t,qty:1},{at:t+3*DAY,qty:1}],beurre:[{at:t+20*MIN,qty:2}],
    pain:[{at:t+2*HOUR+21*MIN,qty:1},{at:t+3*DAY+5*MIN,qty:1}]
  },t+3*DAY+30*MIN);
  assert.equal(result.length,2);
  assert.equal(result[0].firstAt,t+3*DAY);
  assert.equal(result[0].live,true,'dernier produit coché il y a moins de 2 h : course en cours');
  assert.deepEqual(result[1].items.map(item=>item.name),['Lait','Beurre']);
  assert.equal(result[1].items[1].qty,2);
});

test('les achats sans quantité mesurée restent compatibles avec l’ancien format partagé',()=>{
  const start=source.indexOf('function sharedEventId('),end=source.indexOf('function readHousehold(){',start);
  const sharedStart=source.indexOf('function sharedCanonicalEvent('),sharedEnd=source.indexOf('function sharedDescription(entry)',sharedStart);
  const ctx={SHARED_TYPES:['purchases','feedback','consumptions'],META,HISTORY_DAYS:400,DAY,readHousehold:()=>4,Date:{now:()=>5000}};
  vm.runInNewContext(source.slice(start,end)+source.slice(sharedStart,sharedEnd)+';Object.assign(globalThis,{sharedCanonicalEvent,preferredSharedEvent});',ctx);
  const plain=ctx.sharedCanonicalEvent('purchases','lait',{id:'e-a',at:1000,firstAt:1000,qty:1,household:2});
  assert.deepEqual(JSON.parse(JSON.stringify(plain)),{id:'e-a',at:1000,firstAt:1000,qty:1,household:2});
  const measured=ctx.sharedCanonicalEvent('purchases','saumon',{id:'e-b',at:1000,firstAt:1000,qty:1,household:2,amount:' 1,25  kg '});
  assert.equal(measured.amount,'1,25 kg');
  assert.equal(ctx.sharedCanonicalEvent('purchases','saumon',{id:'e-c',at:1000,qty:1,amount:'Quantité à vérifier'}).amount,undefined);
  // Un appareil encore en v948 renvoie l'événement sans quantité : la fusion la garde.
  assert.equal(ctx.preferredSharedEvent('purchases',{...measured,amount:undefined},measured).amount,'1,25 kg');
  assert.equal(ctx.preferredSharedEvent('purchases',measured,{...measured,amount:undefined}).amount,'1,25 kg');
  assert.equal(JSON.stringify(ctx.preferredSharedEvent('purchases',plain,plain)),JSON.stringify(plain),'aucune réécriture des anciens achats');
});

test('l’achat enregistre la quantité lue dans Ma liste avant le retrait de l’article',()=>{
  const start=source.indexOf('function consumePurchaseSettled(event){'),end=source.indexOf('function consumeDishAddSettled(event){',start);
  const calls=[];
  vm.runInNewContext(source.slice(start,end)+';consumePurchaseSettled(event);',{
    event:{detail:{name:'Saumon',quantity:1,amount:'450 g'}},isEnabled:()=>true,Date,
    record:(name,qty,at,amount)=>calls.push({name,qty,amount})
  });
  assert.deepEqual(calls,[{name:'Saumon',qty:1,amount:'450 g'}]);
  const remove=app.slice(app.indexOf('async function removeGroup('));
  const amountAt=remove.indexOf('const purchaseAmount=isPurchase?purchaseAmountLabel(item):\'\';');
  assert.ok(amountAt>0&&amountAt<remove.indexOf('state.items=state.items.filter(keepOtherItems);'));
  assert.match(app,/getShoppingAmount\?\.\(name\)/);
});

test('le bouton ticket du Catalogue ouvre l’historique, le détail remplace l’icône par la flèche retour',()=>{
  assert.match(source,/document\.querySelector\('#catalogView \.page-header-actions'\)/);
  assert.match(source,/button\.setAttribute\('aria-label','Historique des courses'\)/);
  assert.match(source,/class="settings-sheet-back"/);
  assert.match(source,/classList\.add\('has-back'\)/);
  assert.match(source,/@media \(prefers-reduced-motion:reduce\)\{\.purchase-trip-live i\{animation:none\}\}/);
  assert.match(source,/trips:\(now=Date\.now\(\)\)=>purchaseTrips\(now\)/);
});

// Fusion de courses (v950) : appui long sur une course, lâcher sur une autre.
test('une course lâchée sur une autre la rejoint et garde la date de la course cible',()=>{
  const t=Date.UTC(2026,11,4,9);
  const purchases={
    lait:[{id:'e-1',at:t,qty:1},{id:'e-4',at:t+2*DAY,qty:1}],beurre:[{id:'e-2',at:t+30*MIN,qty:1}],
    pain:[{id:'e-3',at:t+2*DAY+10*MIN,qty:1}],oeufs:[{id:'e-5',at:t+2*DAY+20*MIN,qty:1,amount:'12 œufs'}]
  };
  const now=t+5*DAY;
  assert.equal(trips(purchases,now).length,2);
  const merged=trips(purchases,now,[{id:'m-a',at:now,from:'e-4',into:'e-1',off:false}]);
  assert.equal(merged.length,1);
  assert.equal(merged[0].firstAt,t,'la course cible garde sa date');
  assert.equal(merged[0].anchor,'e-1');
  assert.deepEqual(merged[0].items.map(item=>[item.name,item.qty]),[['Lait',2],['Beurre',1],['Pain',1],['Œufs',1]]);
  // Une fusion annulée, ou dont un achat a disparu, ne change rien.
  assert.equal(trips(purchases,now,[{id:'m-a',at:now,from:'e-4',into:'e-1',off:true}]).length,2);
  assert.equal(trips(purchases,now,[{id:'m-b',at:now,from:'e-9',into:'e-1',off:false}]).length,2);
  // Fusions en chaîne : A dans B puis B dans C.
  purchases.saumon=[{id:'e-6',at:t+4*DAY,qty:1}];purchases.beurre.push({id:'e-7',at:t+4*DAY+5*MIN,qty:1});
  const chain=trips(purchases,now,[{id:'m-1',at:now,from:'e-6',into:'e-4',off:false},{id:'m-2',at:now+1,from:'e-4',into:'e-1',off:false}]);
  assert.equal(chain.length,1);
  assert.equal(chain[0].items.length,5);
});

test('les fusions passent par le journal Home Assistant sans gêner les appareils plus anciens',()=>{
  const start=source.indexOf('function sharedEventId('),end=source.indexOf('function readHousehold(){',start);
  const sharedStart=source.indexOf('function sharedCanonicalEvent('),sharedEnd=source.indexOf('function sharedDescription(entry)',sharedStart);
  const now=Date.UTC(2026,11,7,19);
  const ctx={SHARED_TYPES:['purchases','feedback','consumptions'],SHARED_PREFIX:'courses-history-v1:',META,HISTORY_DAYS:400,DAY,readHousehold:()=>4,Date:{now:()=>now},state:{purchases:{},feedback:{},consumptions:{},merges:[]}};
  vm.runInNewContext(source.slice(start,end)+source.slice(sharedStart,sharedEnd)+';Object.assign(globalThis,{canonicalMerge,decodeSharedHistory,preferredSharedEvent,sharedSnapshot});',ctx);
  const merge={id:'m-0a1b',at:now,from:'e-4',into:'e-1',off:false};
  const row={uid:'u1',summary:'Historique : m-0a1b',description:'courses-history-v1:'+JSON.stringify({v:1,type:'merges',key:'',event:merge})};
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.decodeSharedHistory(row).event)),merge);
  assert.equal(ctx.canonicalMerge({...merge,into:'e-4'}),null,'une course ne fusionne pas avec elle-même');
  assert.equal(ctx.canonicalMerge({...merge,from:'<script>'}),null);
  // L'annulation gagne d'un appareil à l'autre.
  assert.equal(ctx.preferredSharedEvent('merges',merge,{...merge,off:true}).off,true);
  assert.equal(ctx.preferredSharedEvent('merges',{...merge,off:true},merge).off,true);
  ctx.state.merges.push(merge);
  assert.ok(ctx.sharedSnapshot().has('merges||m-0a1b'));
  // Un appareil v949 lit la clé vide comme hors catalogue : la ligne est ignorée.
  const payload=JSON.parse(row.description.slice('courses-history-v1:'.length));
  assert.equal(META.has(payload.key),false);
});

test('glisser-déposer : appui long, ligne droite et sans contour, annulation possible',()=>{
  assert.match(source,/const TRIP_LONG_PRESS=450/);
  assert.match(source,/\.purchase-trip:focus,\.purchase-trip:focus-visible\{outline:none\}/);
  assert.doesNotMatch(source.slice(source.indexOf('.purchase-trip-ghost{'),source.indexOf('.purchase-trips-dialog.is-dragging')),/rotate/,'la ligne déplacée reste droite');
  assert.doesNotMatch(source.slice(source.indexOf('.purchase-trip.is-drop-target{'),source.indexOf('.purchase-trip.is-drop-target::after')),/border|outline/,'pas de contour sur la course survolée');
  assert.match(source,/addEventListener\('touchmove',event=>\{if\(tripDrag\?\.active\)event\.preventDefault\(\)\},\{passive:false\}\)/);
  assert.match(source,/row\.classList\.contains\('is-live'\)/,'la course en cours ne se déplace pas');
  assert.match(source,/merge\.off=true;\n  persist\(\)/);
});
