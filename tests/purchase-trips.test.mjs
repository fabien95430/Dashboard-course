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
function trips(purchases,now){
  const ctx={state:{purchases},META,TRIP_GAP:2*HOUR,TRIP_MIN_PRODUCTS:2,DAY};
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

// Fusion de deux courses par glisser-déposer dans l'Historique (v950).
function mergeContext(purchases,now){
  const ctx={state:{purchases},META,TRIP_GAP:2*HOUR,TRIP_MIN_PRODUCTS:2,DAY,isEnabled:()=>true,persisted:0};
  ctx.persist=()=>{ctx.persisted++};
  vm.runInNewContext(slice('function cleanAmount(','function newSharedEventId(')+slice('function purchaseTrips(','const TRIP_DAYS')+';Object.assign(globalThis,{purchaseTrips,mergePurchaseTrips,undoMergePurchaseTrips});',ctx);
  ctx.list=()=>JSON.parse(JSON.stringify(ctx.purchaseTrips(now)));
  return ctx;
}

test('lâcher une course sur une autre fusionne leurs produits ; la cible garde sa date, Annuler rétablit les deux',()=>{
  const friday=Date.UTC(2026,11,4,17),sunday=Date.UTC(2026,11,6,10),now=sunday+3*DAY;
  const ctx=mergeContext({
    lait:[{id:'e-1',at:friday,qty:1},{id:'e-2',at:sunday,qty:1}],
    beurre:[{id:'e-3',at:friday+10*MIN,qty:1}],
    pain:[{id:'e-4',at:sunday+5*MIN,qty:1}],
    oeufs:[{id:'e-5',at:sunday+9*MIN,qty:1}]
  },now);
  assert.deepEqual(ctx.list().map(trip=>[trip.key,trip.items.length]),[[sunday,3],[friday,2]]);
  const merge=ctx.mergePurchaseTrips(sunday,friday,now);
  assert.equal(merge.added,2,'le lait était déjà dans la course du vendredi : deux produits en plus');
  const merged=ctx.list();
  assert.equal(merged.length,1);
  assert.equal(merged[0].firstAt,friday);
  assert.equal(merged[0].lastAt,sunday+9*MIN);
  assert.deepEqual(merged[0].items.map(item=>[item.name,item.qty]),[['Lait',2],['Beurre',1],['Pain',1],['Œufs',1]]);
  assert.equal(ctx.state.purchases.pain[0].trip,friday);
  assert.equal(ctx.state.purchases.pain[0].tripAt,now);
  assert.equal(ctx.persisted,1);
  assert.equal(ctx.undoMergePurchaseTrips(merge,now),true);
  assert.deepEqual(ctx.list().map(trip=>[trip.key,trip.items.length]),[[sunday,3],[friday,2]]);
  assert.equal(ctx.state.purchases.pain[0].trip,0);
  assert.ok(ctx.state.purchases.pain[0].tripAt>now,'Annuler l’emporte sur la fusion déjà partagée');
});

test('une course en cours ne se fusionne pas ; une course fusionnée peut rejoindre une troisième',()=>{
  const a=Date.UTC(2026,11,1,9),b=Date.UTC(2026,11,3,9),c=Date.UTC(2026,11,5,9),now=c+30*MIN;
  const ctx=mergeContext({
    lait:[{id:'a1',at:a,qty:1},{id:'b1',at:b,qty:1},{id:'c1',at:c,qty:1}],
    pain:[{id:'a2',at:a+MIN,qty:1},{id:'b2',at:b+MIN,qty:1},{id:'c2',at:c+MIN,qty:1}],
    beurre:[{id:'a3',at:a+2*MIN,qty:1}]
  },now);
  assert.equal(ctx.mergePurchaseTrips(c,a,now),null,'course en cours glissée');
  assert.equal(ctx.mergePurchaseTrips(b,c,now),null,'course en cours comme cible');
  assert.equal(ctx.persisted,0);
  ctx.mergePurchaseTrips(a,b,now);
  assert.deepEqual(ctx.list().map(trip=>[trip.key,trip.items.length]),[[c,2],[b,3]]);
  // Le lendemain, la course du 5 n'est plus en cours : la course du 3 (avec celle du 1er) la rejoint.
  const later=c+DAY;
  ctx.mergePurchaseTrips(b,c,later);
  const result=JSON.parse(JSON.stringify(ctx.purchaseTrips(later)));
  assert.deepEqual(result.map(trip=>trip.key),[c]);
  assert.deepEqual(result[0].items.map(item=>[item.name,item.qty]),[['Lait',3],['Pain',3],['Beurre',1]],'les achats déjà fusionnés suivent leur course');
  assert.ok(Object.values(ctx.state.purchases).flat().every(event=>event.id.startsWith('c')||event.trip===c));
});

test('un achat dont la course cible a disparu reprend sa place d’origine',()=>{
  const t=Date.UTC(2026,11,2,9),gone=Date.UTC(2026,10,1,9);
  const result=trips({lait:[{id:'x',at:t,qty:1,trip:gone,tripAt:t+DAY}],pain:[{id:'y',at:t+MIN,qty:1,trip:gone,tripAt:t+DAY}]},t+3*DAY);
  assert.equal(result.length,1);
  assert.equal(result[0].firstAt,t);
});

test('la fusion se partage par le journal Home Assistant : le choix le plus récent l’emporte',()=>{
  const start=source.indexOf('function sharedEventId('),end=source.indexOf('function readHousehold(){',start);
  const sharedStart=source.indexOf('function sharedCanonicalEvent('),sharedEnd=source.indexOf('function sharedDescription(entry)',sharedStart);
  const ctx={SHARED_TYPES:['purchases','feedback','consumptions'],META,HISTORY_DAYS:400,DAY,readHousehold:()=>4,Date:{now:()=>5000}};
  vm.runInNewContext(source.slice(start,end)+source.slice(sharedStart,sharedEnd)+';Object.assign(globalThis,{sharedCanonicalEvent,preferredSharedEvent});',ctx);
  const plain=ctx.sharedCanonicalEvent('purchases','lait',{id:'e-a',at:1000,firstAt:1000,qty:1,household:2});
  const merged=ctx.sharedCanonicalEvent('purchases','lait',{...plain,trip:900,tripAt:2000});
  assert.equal(merged.trip,900);assert.equal(merged.tripAt,2000);
  const undone=ctx.sharedCanonicalEvent('purchases','lait',{...plain,trip:0,tripAt:3000});
  assert.equal(undone.trip,0);
  assert.equal(ctx.preferredSharedEvent('purchases',plain,merged).trip,900,'un appareil sans fusion la reçoit');
  assert.equal(ctx.preferredSharedEvent('purchases',merged,plain).trip,900,'la fusion locale n’est pas effacée');
  assert.equal(ctx.preferredSharedEvent('purchases',merged,undone).trip,0,'Annuler, plus récent, l’emporte');
  assert.equal(ctx.preferredSharedEvent('purchases',undone,merged).tripAt,3000);
  assert.equal(JSON.stringify(ctx.preferredSharedEvent('purchases',plain,plain)),JSON.stringify(plain),'aucun champ ajouté aux achats non fusionnés');
});

test('glisser-déposer : appui long, carte droite, cadre sur la cible sans halo après le lâcher, Annuler 5 s',()=>{
  assert.match(source,/const TRIP_HOLD=420,TRIP_SLOP=8,TRIP_UNDO=5000;/);
  const drag=source.match(/\.purchase-trip-drag\{[^}]*\}/)[0];
  assert.doesNotMatch(drag,/rotate/,'la course glissée reste droite');
  // Transition douce (v1030) : la copie suit le doigt et se soulève progressivement (scale 1.02 en transition), sans rebond.
  assert.match(source,/drag\.ghost\.style\.transform='translate3d\('\+dx\+'px,'\+dy\+'px,0\)';/);
  assert.match(source,/\.purchase-trip-drag\.is-lifted\{scale:1\.02;box-shadow:0 14px 30px rgba\(43,61,50,\.18\)\}/);
  assert.doesNotMatch(source.slice(source.indexOf('.purchase-trip-drag{'),source.indexOf('.purchase-trip-merged{')),/cubic-bezier\([^)]*,1\.\d/,'aucune courbe à dépassement (rebond)');
  // Au-dessus de la cible, la course glissée se pose exactement sur elle, sans agrandissement : le contour l'entoure sans qu'elle dépasse.
  assert.match(source,/drag\.ghost\.style\.transform='translate3d\('\+\(to\.left-from\.left\)\+'px,'\+\(to\.top-from\.top\)\+'px,0\)';/);
  assert.match(source,/\.purchase-trip-drag\.is-snapped\{scale:1;box-shadow:none;transition:transform \.26s cubic-bezier\(\.25,\.1,\.25,1\)/);
  // Lâchée sur une course, la copie s'y pose puis s'efface (is-landing) au lieu de disparaître d'un coup.
  assert.match(source,/\.purchase-trip-drag\.is-landing\{scale:1;box-shadow:none;opacity:0;/);
  assert.match(source,/if\(target\)dropTrip\(fromKey,toKey,ghost\);/);
  assert.doesNotMatch(source,/rotate\(/);
  // Course visée : contour vert plein et épais (bordure + trait intérieur), sans halo autour.
  // Le trait passe au-dessus de la course glissée (z-index 4 > 3) pour rester visible.
  assert.match(source,/\.purchase-trip\.is-merge-target\{border-color:#2f7a4d\}/);
  // Le trait et l'étiquette apparaissent en fondu (opacité) sur la course visée (v1030).
  const ring=source.match(/\.purchase-trip::after\{[^}]*\}/)[0];
  assert.match(ring,/z-index:4;border:2\.5px solid #2f7a4d;/);
  assert.doesNotMatch(ring,/shadow/,'aucun halo');
  assert.match(source,/\.purchase-trip\.is-merge-target::after\{opacity:1\}/);
  // L'étiquette « Lâcher pour fusionner » passe au-dessus du trait (z-index 5).
  assert.match(source,/\.purchase-trip::before\{content:'Lâcher pour fusionner';position:absolute;z-index:5;/);
  assert.match(source,/\.purchase-trip\.is-merge-target::before\{opacity:1;/);
  // Appui long : la course soulevée garde ses vignettes sans clignoter.
  assert.match(slice('function tripThumbs(trip){','function renderTripsList(){'),/alt="" decoding="sync"><\/span>/);
  const merged=source.match(/\.purchase-trip\.is-merged\{[^}]*\}/)[0];
  assert.doesNotMatch(merged,/shadow|outline|border/,'aucun halo autour de la course fusionnée');
  assert.doesNotMatch(source.match(/@keyframes purchaseTripMerged\{.*?\}\}/)[0],/shadow/);
  assert.match(source,/<span>Courses fusionnées<\/span><button type="button">Annuler<\/button>/);
  // Le bandeau reprend l'aspect du message de confirmation de l'app (#toast) : verre clair, texte sombre.
  const pill=source.match(/\.purchase-trips-undo-pill\{[^}]*\}/)[0];
  assert.match(pill,/background:rgba\(255,255,255,\.34\);-webkit-backdrop-filter:blur\(28px\) saturate\(190%\)/);
  assert.match(pill,/color:#12261a;font-size:12px;font-weight:600;/);
  assert.match(source,/\.purchase-trips-dialog\{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none\}/,'aucun texte de l’Historique ne se sélectionne (jour, produits)');
  assert.match(source,/addEventListener\('touchmove',tripTouchMove,\{passive:false\}\)/);
  assert.match(source,/if\(event\.cancelable\)event\.preventDefault\(\);/);
  // Au doigt, iOS peut envoyer pointercancel en bas d'une liste qui défile : la fin du glissement vient de touchend.
  assert.match(source,/if\(drag\.touch\)return;\n  finishTripDrag\(event\.type==='pointerup'\);/);
  assert.match(source,/addEventListener\('touchend',tripTouchEnd\)/);
  // Aucun changement de défilement de la fenêtre à l'appui long : sur iOS, il faisait reclignoter toutes les vignettes.
  assert.doesNotMatch(source,/is-dragging/);
  assert.match(source,/@media \(prefers-reduced-motion:reduce\)\{\.purchase-trip\.is-merged,\.purchase-trip-merged\{animation:none\}\.purchase-trip-spark\{display:none\}\.purchase-trip-drag,\.purchase-trip-drag\.is-snapped,\.purchase-trip-drag\.is-landing\{transition:none\}\}/);
});

test('un nouveau rendu de la liste réutilise les vignettes affichées (aucun clignotement après fusion ou Annuler)',()=>{
  const helper=slice('function setTripsBody(html){','function renderTripsList(){');
  assert.match(helper,/kept\.get\(img\.getAttribute\('src'\)\)\?\.shift\(\);if\(old\)img\.replaceWith\(old\)/);
  const list=slice('function renderTripsList(){','function renderTripDetail(');
  assert.match(list,/setTripsBody\(html\);/);
  assert.doesNotMatch(list,/tripsBody\.innerHTML=html/);
});

test('la liste de l’Historique n’affiche plus de pastille de nombre à droite (la date est dans le titre)',()=>{
  const list=slice('function renderTripsList(){','function renderTripDetail(');
  assert.doesNotMatch(list,/purchase-trip-count/);
  assert.doesNotMatch(source,/\.purchase-trip-count\{/);
  assert.match(list,/'<span class="purchase-trip-copy">'/);
});

test('vignettes légèrement superposées, date entière, bouton de l’Historique agrandi, aucun contour à l’ouverture',()=>{
  // Ronds de 36 px superposés de 3 px : le produit reste visible et « Dimanche 27 septembre » tient dès 375 px.
  assert.match(source,/\.purchase-trip\{position:relative;display:flex;align-items:center;gap:10px;/);
  assert.match(source,/\.purchase-trip-thumbs\{display:flex;flex:0 0 auto;width:102px\}/);
  assert.match(source,/\.purchase-trip-thumbs>span\{width:36px;height:36px;margin-left:-3px;/);
  // La date est centrée entre la dernière vignette et la flèche (lignes du détail non concernées).
  assert.match(source,/\.purchase-trip>\.purchase-trip-copy\{align-items:center;text-align:center\}/);
  assert.match(source,/\.purchase-trip-thumbs img\{width:28px;height:28px;object-fit:contain\}/);
  // Seul le bouton de l'Historique du Catalogue est agrandi ; l'icône de la fenêtre garde la taille des autres fenêtres.
  assert.match(source,/\.catalog-view \.page-header-actions \.purchase-trips-button svg\{width:30px!important;height:30px!important\}/);
  assert.match(source,/const TRIP_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11\.6 20\.6H7\.6a2 2 0 0 1-2-1\.8L4\.8 10\.6/,'icône sac de courses et horloge');
  assert.doesNotMatch(source,/\.purchase-trips-icon svg\{width:/);
  const open=slice('function openTrips(){','function installTrips(){');
  assert.ok(open.indexOf('tripsDialog.focus({preventScroll:true});')>open.indexOf('showModal()'),'le focus quitte la première course après l’ouverture');
  assert.match(source,/\.purchase-trips-dialog:focus\{outline:none\}/);
});

test('les étincelles de fusion entourent toute la date de la course',()=>{
  const fn=slice('function tripSparkles(card){','function dropTrip(');
  assert.match(fn,/card\.querySelector\('\.purchase-trip-copy strong'\)/);
  assert.match(fn,/rx=text\.width\/2\+12,ry=text\.height\/2\+10/);
  assert.match(fn,/prefers-reduced-motion: reduce/);
});
