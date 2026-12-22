import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

function loadAdmin(extra={}){
  const sandbox={
    console,
    document:{readyState:'complete',addEventListener(){},querySelector:()=>null,getElementById:()=>null,documentElement:{dataset:{}}},
    CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail}},
    COURSES_TEXT:{key:v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()},
    COURSES_CATALOG:{groups:{Frais:{Yaourts:['Yaourts nature']},'Fruits & Légumes':{Fruits:['Pommes']}}},
    COURSES_DISH_BASE:{'Penne poulet crème':['Penne','Poulet','Crème fraîche','Champignons','Parmesan']},
    COURSES_FAMILY:{displayName:id=>{const w=String(id||'').split('@')[0].split(/[._\-\s\d]+/).filter(Boolean);const f=(/^famille$/i.test(w[0]||'')?w[1]:w[0])||'';return f?f[0].toUpperCase()+f.slice(1).toLowerCase():''}},
    ...extra
  };
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('js/admin/family-admin.js'),sandbox);
  return sandbox.COURSES_FAMILY_ADMIN;
}

test('foyers : regroupés par famille, nommés depuis l’identifiant, sans mélange',()=>{
  const admin=loadAdmin();
  const families=admin.buildFamilies({
    families:[{id:'a',email:'karina@famille.invalid'},{id:'b',email:'stephany.maison@hotmail.fr'},{id:'c',email:'marie@famille.invalid'}],
    devices:[{id:'d1',famille:'a',nom:'iPhone'},{id:'d9',famille:'compte-admin',nom:'iPhone admin'}],
    requests:[{id:'r1',famille:'b',type:'plat',nom:'Paëlla'},{id:'r2',famille:'a',type:'produit',nom:'Kombucha'}],
    purchases:[{famille:'a',nom:'Pommes',coche_le:new Date().toISOString()}],
    customizations:[]
  });
  assert.equal(JSON.stringify(families.map(f=>f.name)),JSON.stringify(['Famille Karina','Famille Marie','Famille Stephany']));
  assert.equal(families.length,3,'le compte admin n’apparaît jamais comme un foyer');
  const dupont=families.find(f=>f.id==='a');
  assert.equal(dupont.devices.length,1);
  assert.equal(dupont.requests.map(r=>r.nom).join(),'Kombucha');
  assert.equal(families.find(f=>f.id==='b').requests[0].nom,'Paëlla');
});

test('foyers : sans la fonction familles(), les foyers sont déduits de leur activité',()=>{
  const admin=loadAdmin();
  const families=admin.buildFamilies({families:[],devices:[{id:'d',famille:'x',nom:'iPad'}],requests:[],purchases:[],customizations:[]});
  assert.equal(families.length,1);
  assert.equal(families[0].name,'Famille 1');
});

test('stats : courses du mois, produits cochés, plus achetés et catégories',()=>{
  const admin=loadAdmin();
  const now=Date.UTC(2026,10,20,12);
  const day=d=>new Date(Date.UTC(2026,10,d,10)).toISOString();
  const stats=admin.statsFor([
    {nom:'Pommes',coche_le:day(6)},{nom:'Pommes',coche_le:day(13)},{nom:'Pommes',coche_le:day(20)},
    {nom:'Yaourts nature',coche_le:day(13)}
  ],now);
  assert.equal(stats.courses,3);
  assert.equal(stats.checked,4);
  assert.equal(stats.top[0].name,'Pommes');
  assert.equal(stats.top[0].count,3);
  assert.equal(stats.top[0].rhythm,'chaque semaine');
  assert.equal(stats.categories[0].name,'Fruits & Légumes');
  assert.equal(stats.categories[0].share,'75 %');
});

test('modifs : écart avec le plat de base, sans jamais changer la base',()=>{
  const base={'Penne poulet crème':['Penne','Poulet','Crème fraîche','Champignons','Parmesan']};
  const admin=loadAdmin({COURSES_DISH_BASE:base});
  const modifs=admin.modifsFor([
    {recette_id:'Penne poulet crème',donnees:['Penne','Dinde','Crème fraîche','Champignons','Parmesan']},
    {recette_id:'Plat inconnu',donnees:['Riz']},
    {recette_id:'Penne poulet crème',donnees:['Penne','Poulet','Crème fraîche','Champignons','Parmesan']}
  ]);
  assert.equal(modifs.length,1);
  assert.equal(modifs[0].detail,'Poulet → Dinde');
  assert.deepEqual([...base['Penne poulet crème']],['Penne','Poulet','Crème fraîche','Champignons','Parmesan']);
});

test('modifs : quantités pour 2 personnes changées par un foyer, comparées au plat de base',()=>{
  const base={'Spaghetti carbonara':['Spaghetti','Lardons','Œufs','Parmesan']};
  const quantities={
    getBaseNeed:(dish,name,count)=>count===2&&dish==='Spaghetti carbonara'?{Spaghetti:200,Lardons:100,'Œufs':2,Parmesan:80}[name]:null,
    formatNeed:(name,value)=>name==='Œufs'?value+' pièces':value+' g'
  };
  const admin=loadAdmin({COURSES_DISH_BASE:base,COURSES_QUANTITIES:quantities});
  const modifs=admin.modifsFor([
    {recette_id:'Spaghetti carbonara',donnees:{quantites:{Spaghetti:250,Parmesan:80}}}
  ]);
  assert.equal(modifs.length,1,'un changement de quantité seul apparaît dans Modifs');
  assert.equal(modifs[0].detail,'Spaghetti 200 g → 250 g','une quantité identique à la base n’est pas listée');
  const both=admin.modifsFor([
    {recette_id:'Spaghetti carbonara',donnees:{ingredients:['Spaghetti','Lardons','Œufs','Parmesan','Crème fraîche'],quantites:{'Œufs':3}}}
  ],base,quantities);
  assert.equal(both[0].detail,'+ Crème fraîche · Œufs 2 pièces → 3 pièces');
  assert.equal(admin.modifsFor([{recette_id:'Spaghetti carbonara',donnees:{quantites:{Spaghetti:200}}}],base,quantities).length,0);
  assert.deepEqual([...base['Spaghetti carbonara']],['Spaghetti','Lardons','Œufs','Parmesan'],'le plat de base ne change jamais');
  assert.match(read('js/catalog/catalog-quantities.js'),/\n  formatNeed,\n/,'le format des quantités vient du module propriétaire');
});

test('Familles : demandes avec OpenAI, ChatGPT et refus confirmé, via les modules propriétaires',()=>{
  const source=read('js/admin/family-admin.js');
  assert.match(source,/data-tool="openai"/);
  assert.match(source,/data-tool="chatgpt"/);
  assert.match(source,/data-tool="ask-refuse"/);
  assert.match(source,/COURSES_OPENAI_INTEGRATION\?\.start\(/);
  assert.match(source,/COURSES_CHATGPT_INTEGRATION\?\.start\(/);
  assert.match(source,/adminSetRequestStatus\(/);
  assert.doesNotMatch(source,/MutationObserver/);
  assert.match(read('js/catalog/missing-products-fixes.js'),/window\.COURSES_OPENAI_INTEGRATION=Object\.freeze/);
  assert.match(read('js/catalog/missing-products-dishes.js'),/window\.COURSES_CHATGPT_INTEGRATION=Object\.freeze/);
  // Les demandes des familles n'alimentent jamais « À intégrer » de l'administrateur.
  assert.doesNotMatch(source,/writeProducts|writeDishes|COURSES_MISSING_REQUESTS/);
});

test('coffre : l’accès admin du service famille est chiffré avec le reste et préservé au changement de mot de passe',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/payload\.family_admin=\{email:/);
  assert.match(app,/storeSecureVault\(payload\.refresh_token,payload\.ha_url,next,payload\.family_admin\|\|null\)/);
  assert.match(app,/state\.familyAdmin=payload\.family_admin\|\|null/);
  assert.match(app,/Object\.defineProperty\(window,'COURSES_ADMIN_ACCESS'/);
  assert.doesNotMatch(app,/localStorage\.setItem\([^)]*family_admin/);
  // Pas de second mot de passe : le coffre est rescellé avec celui de l'ouverture, oublié au verrouillage.
  assert.match(app,/rememberVaultSeal\(password\)/);
  assert.match(app,/vaultSeal=null;/);
  assert.doesNotMatch(read('js/admin/family-admin.js'),/Mot de passe de l’application|familyAdminLocal/);
});

test('demandes des familles : pastille sur la ligne Familles et sur l’onglet Réglages, en direct',()=>{
  const source=read('js/admin/family-admin.js');
  assert.match(source,/id="settingsFamiliesCount" class="settings-count"/);
  assert.match(source,/courses:family-requests-changed/);
  assert.match(source,/adminWatchRequests\?\.\(credentials,scheduleRefresh\)/);
  const badge=read('js/ui/settings-tab-badge.js');
  assert.match(badge,/courses:family-requests-changed/);
  // v904 : la pastille de l'onglet additionne aussi Bureau et Messages d'erreur (comptes admin).
  assert.match(badge,/counts\?\.\(\)\.total\)\|\|0\)\+admin/);
  assert.match(badge,/const admin=isFamilyAccount\(\)\?0:adminCounts\.family\+adminCounts\.bureau\+adminCounts\.errors;/);
  assert.match(read('js/family/family-service.js'),/table:'catalogue_perso'/);
});

test('comptes famille depuis l’app : fonction Edge réservée à l’admin, clé secrète jamais dans le code',()=>{
  const fn=read('supabase/functions/familles-admin/index.ts');
  assert.match(fn,/SUPABASE_SECRET_KEYS/);
  assert.match(fn,/isAdmin\(auth\.user\.id\)/);
  assert.match(fn,/email_confirm: true/);
  assert.match(fn,/Compte administrateur protégé/);
  assert.doesNotMatch(fn,/sb_secret_|eyJhbGciOi/);
  const service=read('js/family/family-service.js'),ui=read('js/admin/family-admin.js');
  assert.match(service,/functions\.invoke\('familles-admin'/);
  for(const action of ['add-family','create-family','password-family','save-password','delete-family'])assert.match(ui,new RegExp('data-action="'+action+'"'));
  assert.match(ui,/Confirmer la suppression/);
  // Messages d'erreur réellement affichés (classe is-visible).
  assert.match(ui,/feedback\.classList\.add\('is-error','is-visible'\)/);
  assert.doesNotMatch(ui,/\(message\?' is-error':''\)/);
});

test('idées et corrections : rangés par foyer, détail type · date · version · appareil',()=>{
  const admin=loadAdmin();
  const families=admin.buildFamilies({
    families:[{id:'a',email:'marie@famille.invalid'},{id:'b',email:'karina@famille.invalid'}],
    devices:[],requests:[],purchases:[],customizations:[],
    feedback:[
      {id:'f1',famille:'a',type:'correction',message:'Le panier ne se vide pas',contexte:{version:'v849',appareil:'iPhone de Marie'},cree_le:new Date().toISOString()},
      {id:'f9',famille:'compte-admin',type:'idee',message:'Ignoré'}
    ]
  });
  assert.equal(families.find(f=>f.id==='a').feedback.length,1);
  assert.equal(families.find(f=>f.id==='b').feedback.length,0);
  assert.equal(families.length,2,'un retour d’un compte non listé ne crée pas de foyer');
  assert.equal(admin.feedbackDetail(families[1].feedback[0]),'Correction · aujourd’hui · v849 · iPhone de Marie');
});

test('idées et corrections : envoi depuis Réglages (famille), table protégée, lecture et pastille admin',()=>{
  const sql=read('supabase/06-famille.sql');
  assert.match(sql,/create table if not exists public\.retours/);
  assert.match(sql,/check \(type in \('idee','correction'\)\)/);
  assert.match(sql,/with check \(famille = auth\.uid\(\) and statut = 'nouveau'\)/);
  assert.match(sql,/for update to authenticated using \(public\.is_admin\(\)\)/);
  assert.match(sql,/alter publication supabase_realtime add table public\.retours/);
  const service=read('js/family/family-service.js');
  assert.match(service,/from\('retours'\)\.insert\(/);
  assert.match(service,/table:'retours'/);
  assert.match(service,/adminSetFeedbackStatus/);
  const html=read('index.html'),app=read('js/core/app.js'),ui=read('js/admin/family-admin.js');
  // v891 : Idées et corrections rejoint la section Contribuer (#settingsAdministratorSection, retitrée pour la famille).
  assert.match(html,/<section id="settingsAdministratorSection" class="settings-section">[\s\S]*?id="settingsFamilyFeedbackBtn" class="settings-row settings-family-only"/);
  assert.match(html,/id="familyFeedbackDialog" class="dialog connection-dialog family-feedback-dialog settings-sheet"/);
  for(const type of ['idee','correction'])assert.match(html,new RegExp('data-type="'+type+'"'));
  assert.doesNotMatch(html,/data-type="bug"/);
  assert.match(app,/COURSES_FAMILY\.sendFeedback\(\{type:familyFeedbackType,message,contexte:\{version\}\}\)/);
  assert.match(ui,/function totalRequests\(\)\{return families\.reduce\(\(sum,family\)=>sum\+pendingOf\(family\)\+feedbackOf\(family\),0\)\}/);
  assert.match(ui,/adminSetFeedbackStatus\(access\(\)\.credentials\(\),feedback\.id,'traite'\)/);
});

test('popup idées et corrections : titre « Propositions d’améliorations »',()=>{
  assert.match(read('index.html'),/settings-sheet-title">Propositions d’améliorations</);
});

test('Familles s ouvre sans afficher « Chargement… »',()=>{
  assert.doesNotMatch(read('js/admin/family-admin.js'),/Chargement…/);
  assert.match(read('js/admin/family-admin.js'),/if\(families\.length\)renderFamilies\(node\);/);
});

test('modifs : quantités d’une préparation entière (quiche, terrine) comparées pour son nombre de parts',()=>{
  const base={'Quiche lorraine':['Pâte brisée','Œufs','Lardons']};
  const quantities={
    getRecipeEditServings:()=>6,
    getBaseNeed:(dish,name,count)=>count===6?{'Pâte brisée':1,'Œufs':3,Lardons:200}[name]:1,
    formatNeed:(name,value)=>value+' g'
  };
  const admin=loadAdmin({COURSES_DISH_BASE:base,COURSES_QUANTITIES:quantities});
  const modifs=admin.modifsFor([{recette_id:'Quiche lorraine',donnees:{collectif:{Lardons:300}}}]);
  assert.equal(modifs.map(item=>item.detail).join(),'Lardons 200 g → 300 g');
});

test('modifs : plats de base pas encore chargés, l’écran les demande et n’affiche jamais « Aucune demande »',()=>{
  const customizations=[{recette_id:'Penne poulet crème',donnees:['Penne','Dinde']}];
  const family={requests:[],feedback:[],customizations};
  assert.equal(loadAdmin({COURSES_DISH_BASE:undefined}).tabBody(family,'catalogue'),'');
  assert.match(loadAdmin().tabBody(family,'catalogue'),/Plats modifiés/);
  assert.match(loadAdmin().tabBody({...family,customizations:[]},'catalogue'),/Aucune demande/);
  // L'onglet Retours reste réservé aux idées et corrections.
  const all={...family,requests:[{id:'r',type:'plat',nom:'Paëlla'}],feedback:[{id:'f',type:'correction',message:'Photo floue'}]};
  assert.match(loadAdmin().tabBody(all,'retours'),/Photo floue/);
  assert.doesNotMatch(loadAdmin().tabBody(all,'retours'),/Paëlla|Plats modifiés/);
  assert.match(loadAdmin().tabBody(all,'catalogue'),/Paëlla[\s\S]*Plats modifiés/);
  assert.doesNotMatch(loadAdmin().tabBody(all,'catalogue'),/Photo floue/);
  assert.match(read('js/admin/family-admin.js'),/CustomEvent\('courses:dish-base-needed'\)/);
  assert.match(read('js/catalog/catalog.js'),/addEventListener\('courses:dish-base-needed'/);
  assert.match(read('js/catalog/dishes-ui.js'),/CustomEvent\('courses:dish-base-ready'\)/);
});
