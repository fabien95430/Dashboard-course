import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('la tuile Accès privé est la page d accueil : plus d écran Home Assistant de démarrage',()=>{
  const index=read('index.html'),app=read('js/core/app.js'),css=read('css/styles.css');
  assert.doesNotMatch(index,/id="setup"/);
  assert.doesNotMatch(index,/Tester sans Home Assistant/);
  assert.doesNotMatch(app,/showSetup|hideSetup|UI\.setup\b|haUrlInput|setupError/);
  assert.doesNotMatch(css,/#setup\b|\.setup-modal/);
  // v1014 : champ visible dans le HTML (formulaire de déverrouillage déjà en place après une mise à jour) ;
  // app.js décide de son affichage à chaque écran, et le panneau reste masqué pendant le chargement d'ouverture.
  assert.match(index,/id="securityIdentifierWrap" class="field">[\s\S]*?<span>Identifiant<\/span>[\s\S]*?id="securityIdentifier"[^>]*autocomplete="username"/);
  assert.match(app,/UI\.securityIdentifierWrap\.hidden=!withIdentifier;/);
  // L'identifiant précède le mot de passe dans la même tuile.
  assert.ok(index.indexOf('id="securityIdentifier"')<index.indexOf('id="securityPassword"'));
  assert.match(app,/function showLogin\(message=''\)\{\s*showSecurity\('login'\);/);
  assert.match(app,/state\.loading=false;renderView\(\);showLogin\(\);/);
});

test('le tri admin / famille est local : empreinte SHA-256 de l identifiant normalisé',()=>{
  const app=read('js/core/app.js');
  const hash=app.match(/const ADMIN_IDENTIFIER_SHA256 = '([0-9a-f]{64})';/)?.[1];
  assert.ok(hash,'empreinte absente');
  assert.equal(hash,createHash('sha256').update('admin').digest('hex'));
  assert.match(app,/function normalizeIdentifier\(value\)\{return String\(value\|\|''\)\.trim\(\)\.toLowerCase\(\)\}/);
  assert.match(app,/await sha256Hex\(id\)===ADMIN_IDENTIFIER_SHA256/);
  // Aucun appel réseau dans le tri lui-même.
  const login=app.match(/async function completeLogin\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(login.includes('isAdminIdentifier(identifier)'));
  const tri=app.match(/async function isAdminIdentifier\(value\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(tri,'tri absent');
  assert.doesNotMatch(tri,/fetch\(|WebSocket|supabase|COURSES_FAMILY/i);
});

test('l identifiant est mémorisé sans secret et oublié à la déconnexion',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/account:'courses-account-v1'/);
  assert.match(app,/function rememberAccount\(id,kind\)\{saveJson\(STORAGE\.account,\{id:String\(id\|\|''\),kind\}\)\}/);
  assert.match(app,/const login=mode==='login';[\s\S]*?const withIdentifier=login\|\|mode==='unlock';\s*UI\.securityIdentifierWrap\.hidden=!withIdentifier;/);
  // Déverrouillage du coffre : identifiant admin + mot de passe, comme à la connexion.
  assert.match(app,/if\(!await isAdminIdentifier\(UI\.securityIdentifier\.value\)\)\{error\.textContent='Identifiant incorrect\.'/);
  const revoke=app.match(/async function revoke\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(revoke.includes('forgetAccount();'));
  assert.ok(revoke.includes('showLogin();'));
});

test('Home Assistant se connecte depuis le popup Connexion (état non connecté)',()=>{
  const index=read('index.html'),app=read('js/core/app.js');
  assert.match(index,/id="connectionOAuthHint"[^>]*hidden>Connexion OAuth sécurisée\. L’autorisation reste chiffrée sur cet appareil\.<\/p>/);
  assert.match(index,/id="connectionConnectBtn" class="primary connection-connect-btn" type="button" hidden>Connecter Home Assistant<\/button>/);
  assert.match(app,/UI\.connectionConnectBtn\.hidden=!notConnected;/);
  assert.match(app,/UI\.connectionConnectBtn\.onclick=beginOAuth;/);
  assert.match(app,/const value=normalizeHaUrl\(UI\.connectionHaUrl\.value\);/);
  assert.match(app,/listSync\.textContent=connected\?'Connectée':state\.demo\?'Non connectée'/);
});

test('popup Connexion : statut de synchronisation court et libellé protégé contre le chevauchement',()=>{
  assert.match(read('js/core/missing-requests-store.js'),/setSharedStatus\('synced','Synchronisé'\);/);
  assert.match(read('css/styles.css'),/\.settings-sheet#connectionDialog \.connection-sync-line>span:first-child\{[^}]*overflow:hidden;text-overflow:ellipsis;/);
});

test('clavier iOS : le formulaire garde sa composition et tous ses éléments visibles',()=>{
  const ui=readFileSync(new URL('../js/ui/app-ui.js',import.meta.url),'utf8');
  const css=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');
  assert.doesNotMatch(ui+css,/is-keyboard-lifted|securityKeyboardIntent|--security-keyboard-lift/);
  assert.match(ui,/function syncSecurityLayoutHeight\(\)/);
  assert.match(css,/--security-screen-height:var\(--lock-screen-h,var\(--security-layout-height,100svh\)\)/);
  // v885 : la saisie a la police et la graisse des libellés (400), comme « Mot de passe ».
  assert.match(css,/\.security-modal \.field input\{[\s\S]*?font:400 16px/);
  const login=read('index.html').split('id="securityOverlay"')[1].split('</section>')[0];
  assert.doesNotMatch(login,/security-hero|welcome-cart|Mes courses/);
  assert.match(login,/id="securityTitle">Bonjour/);
  assert.match(login,/aria-controls="securityPassword" aria-pressed="false"/);
});

test('déverrouillage : la liste enregistrée est prête avant de quitter l’écran de connexion',()=>{
  const app=read('js/core/app.js');
  // v1009 : les premières icônes de Ma liste sont aussi décodées avant de retirer la tuile.
  assert.match(app,/state\.locked=false;\s*\/\/[^\n]*\n[^\n]*\n\s*await restoreOfflineState\(\);\s*await listIconsReady\(\);\s*hideSecurity\(\);\s*await connectFromRefresh\(\);/);
});

test('ouverture : icônes de Ma liste décodées avant d’afficher la liste, attente bornée',async()=>{
  const app=read('js/core/app.js');
  const source=app.match(/const LIST_ICONS_WAIT_MS=[\s\S]*?\nfunction listIconsReady\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(source,'listIconsReady absente');
  assert.match(source,/#listItems \.premium-sprite>img/);
  const run=(images,{now=false}={})=>{
    const timers=[];
    const fn=new Function('document','setTimeout','clearTimeout',source+';return listIconsReady;')(
      {querySelectorAll:()=>images},
      (cb,ms)=>{timers.push({cb,ms});if(now)cb();return timers.length},
      ()=>{}
    );
    return {promise:fn(),timers};
  };
  // Aucune icône : rien à attendre.
  await run([]).promise;
  // Icônes décodées : la promesse se résout sans attendre le délai.
  let decoded=0;
  const ok={hidden:false,decode:async()=>{decoded++}};
  await run([ok,ok]).promise;
  assert.equal(decoded,2);
  // Icône masquée (repli) ignorée ; décodage en échec : jamais bloquant.
  await run([{hidden:true,decode:()=>{throw new Error('non')}},{hidden:false,decode:()=>Promise.reject(new Error('x'))}]).promise;
  // Visuel qui ne se décode jamais : le délai borné libère l'ouverture.
  const stuck=run([{hidden:false,decode:()=>new Promise(()=>{})}],{now:true});
  await stuck.promise;
  assert.ok(stuck.timers[0].ms>0&&stuck.timers[0].ms<=1000,'attente bornée à moins d’une seconde');
});

test('admin sans coffre : mot de passe du compte admin Supabase vérifié une fois, sans saisie double',()=>{
  // v889 : le même mot de passe admin sur tous les appareils (choix du propriétaire).
  const app=read('js/core/app.js');
  const login=app.match(/async function completeLogin\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  const admin=login.slice(login.indexOf('isAdminIdentifier(identifier)'),login.indexOf('enterAdminVaultMode(password,familyAdmin);'));
  assert.ok(admin.includes("if(vaultRecord()){showSecurity('unlock');return}"),'un coffre existant se déverrouille localement');
  assert.ok(admin.includes("if(!password){error.textContent='Entre ton mot de passe.'"));
  assert.ok(admin.includes('const familyAdmin=await window.COURSES_FAMILY.adminVerify(password);'));
  assert.ok(admin.indexOf('adminVerify(password)')<admin.indexOf("await storeSecureVault('','',password,familyAdmin);"),'coffre créé seulement après vérification');
  assert.doesNotMatch(admin,/securityConfirmWrap|UI\.securityConfirm|minPasswordLength/);
  assert.doesNotMatch(admin,/enterLocalMode\(\)/);
  // Coffre vide accepté au déchiffrement, sans adresse HA isolée.
  assert.match(app,/const empty=!!payload&&!payload\.refresh_token&&!payload\.ha_url;/);
  assert.match(app,/ha_url:refreshToken\?normalizeHaUrl\(haUrl\):'',/);
  const service=read('js/family/family-service.js');
  assert.match(service,/adminEmail:'admin\.maison@gmail\.com'/);
  // v894 : e-mail optionnel (par défaut le compte admin) pour revérifier le mot de passe rangé dans le coffre.
  const verify=service.match(/async function adminVerify\(password,email=CONFIG\.adminEmail\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(verify,/persistSession:false,autoRefreshToken:false/);
  assert.match(verify,/status===400\|\|status===401\|\|status===403\)throw fail\('wrong'/);
  assert.match(verify,/throw fail\('unavailable','Service indisponible, réessaie plus tard\.'\)/);
  assert.doesNotMatch(verify,/localStorage|sessionStorage/,'aucun secret conservé hors du coffre');
});

test('coffre admin vide : déverrouillage local, accès admin conservé, verrouillage actif',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/if\(!payload\.refresh_token\)\{enterAdminVaultMode\(password,payload\.family_admin\);return\}/);
  assert.match(app,/function enterAdminVaultMode\(password,familyAdmin\)\{\s*enterLocalMode\(\);\s*state\.adminVault=true;[\s\S]*?rememberVaultSeal\(password\);\s*armIdleLock\(\);/);
  assert.match(app,/function lockExempt\(\)\{return state\.demo&&!state\.adminVault\}/);
  assert.match(app,/function lockApp\(message='Application verrouillée\.'\)\{\s*if\(lockExempt\(\)\|\|!vaultRecord\(\)\)return;/);
  assert.match(app,/if\(!state\.demo\|\|state\.adminVault\)state\.familyAdmin=null;/);
});

test('retour OAuth dans un coffre existant : mot de passe vérifié avant le code, accès Supabase admin conservé',()=>{
  const app=read('js/core/app.js');
  assert.match(app,/const oauthIntoVault=state\.securityMode==='oauth'&&!!vaultRecord\(\);/);
  const branch=app.slice(app.indexOf("if(state.securityMode==='oauth'){\n      const code"),app.indexOf('await connectAuthorized(state.accessToken);'));
  assert.ok(branch.indexOf('decryptVault(vaultRecord(),password)')<branch.indexOf('exchangeCodeRaw('));
  assert.ok(branch.includes('registerUnlockFailure()'));
  assert.ok(branch.includes('familyAdmin=previous.family_admin||null;'));
  assert.match(app,/const creating=mode==='migrate'\|\|\(mode==='oauth'&&!vaultRecord\(\)\);/);
});

test('retour Home Assistant sans deuxième mot de passe : clé du coffre non exportable, effacée au retour',()=>{
  const app=read('js/core/app.js');
  // Clé dérivée du mot de passe (deriveVaultKey : extractable false), jamais le mot de passe lui-même.
  assert.match(app,/\{name:'AES-GCM',length:256\},\s*false,/);
  assert.match(app,/vaultCarryKey=async\(\)=>\{const \{salt,iterations\}=vaultParts\(vaultRecord\(\)\);return deriveVaultKey\(secret,salt,iterations\)\};/);
  const save=app.match(/async function saveOAuthCarry\(nonce\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(save,/store\.put\(\{key,nonce,createdAt:Date\.now\(\)\},'vault'\)/);
  assert.doesNotMatch(save,/password|secret/,'le mot de passe ne quitte pas la mémoire');
  const take=app.match(/async function takeOAuthCarry\(nonce\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(take.indexOf('await clearOAuthCarry()')<take.indexOf('return carry.key'),'clé effacée dès sa lecture');
  assert.match(take,/carry\.nonce!==nonce\|\|Date\.now\(\)-Number\(carry\.createdAt\|\|0\)>OAUTH_CARRY_MAX_MS/);
  assert.match(app,/function clearOAuthState\(\)\{\s*void clearOAuthCarry\(\);/,'effacée avec l\u2019état OAuth (déconnexion, abandon)');
  assert.match(app,/vaultSeal=null;vaultCarryKey=null;/,'oubliée au verrouillage');
  // Au retour : la clé ouvre le coffre existant AVANT d'utiliser le code OAuth ; sinon saisie du mot de passe.
  const carry=app.match(/async function completeOAuthWithCarry\(key\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(carry.indexOf('openVaultWithKey(record,key)')<carry.indexOf('exchangeCodeRaw('));
  assert.match(carry,/catch\(_\)\{return false\}/);
  assert.match(app,/const carried=vaultRecord\(\)\?await takeOAuthCarry\(returnedState\):null;/);
});

test('mise à jour admin appliquée en quittant l’appli : clé à usage unique, bornée au verrouillage automatique',async()=>{
  const app=read('js/core/app.js');
  // Départ (non fermé) : redémarrage hors de la vue, seulement admin déverrouillé et rien en cours.
  assert.match(app,/if\(document\.visibilityState==='hidden'\)\{\s*armBackgroundLock\(\);\s*void applyAdminUpdateInBackground\(\);\s*return;/);
  const apply=app.match(/async function applyAdminUpdateInBackground\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(apply,/if\(!adminUpdateReady\|\|state\.locked\|\|state\.family\|\|lockExempt\(\)\|\|!vaultRecord\(\)\|\|familyUpdateBusy\(\)\)return false;/);
  assert.ok(apply.indexOf('saveUpdateCarry(')<apply.indexOf('location.reload()'));
  const save=app.match(/async function saveUpdateCarry\(backgroundedAt\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(save,/store\.put\(\{key,nonce,backgroundedAt,lockAfterMs:autoLockDelayMs\(\)\},'update'\)/);
  assert.match(save,/sessionStorage\.setItem\(UPDATE_CARRY_NONCE_KEY,nonce\)/,'jeton lié à la session : appli fermée → mot de passe');
  assert.doesNotMatch(save,/password|secret/,'le mot de passe ne quitte pas la mémoire');
  // Lecture : effacée avant usage, refusée sans jeton ou au-delà du délai de verrouillage depuis le départ.
  const take=app.match(/async function takeUpdateCarry\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(take.indexOf('await clearUpdateCarry()')<take.indexOf('return {key:carry.key'));
  assert.match(take,/!nonce\|\|!carry\?\.key\|\|carry\.nonce!==nonce\|\|!backgroundedAt\|\|Date\.now\(\)-backgroundedAt>=lockAfterMs\)return null;/);
  // Effacée au verrouillage et à la déconnexion ; verrouillé avant le départ : plus de redémarrage prévu.
  assert.match(app,/wipeMemoryCredentials\(\);\s*\/\/[^\n]*\n\s*adminUpdateReady=false;void clearUpdateCarry\(\);\s*state\.locked=true;/);
  assert.match(app,/clearOAuthState\(\);clearUpdateCarry\(\);clearUnlockGuard\(\);/);
  // Version installée trop tard pour l'écran de connexion (> 4 s) : appliquée en quittant l'appli.
  assert.match(app,/if\(!unlockScreenIdle\(\)\)\{adminUpdateReady=true;return\}/);
  // Retour : coffre ouvert avec la clé, page rétablie, verrouillage en arrière-plan repris depuis le départ.
  assert.match(app,/if\(vaultRecord\(\)\)\{[\s\S]{0,200}?if\(await resumeAfterUpdate\(\)\)return;[\s\S]{0,80}?showSecurity\('unlock'\);/);
  const resume=app.match(/async function resumeAfterUpdate\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(resume,/try\{payload=await openVaultWithKey\(record,carried\.key\)\}catch\(_\)\{return false\}/);
  assert.ok(resume.includes('verifyAdminPasswordLater(payload.family_admin);'));
  assert.match(resume,/if\(\['list','catalog','settings'\]\.includes\(carried\.view\)\)state\.view=carried\.view;/);
  assert.ok(resume.indexOf('renderView();')<resume.indexOf('hideSecurity();'),'page prête avant de retirer l’écran de chargement');
  assert.match(resume,/state\.backgroundedAt=carried\.backgroundedAt;\s*if\(document\.visibilityState==='hidden'\)armBackgroundLock\(\);/);
  // Exécution réelle de la lecture : délai dépassé → mot de passe ; dans le délai → clé rendue une fois.
  const store=new Map(),session=new Map();
  const ctx={
    window:{indexedDB:{}},Date,
    sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    oauthCarryStore:async(mode,run)=>{const req=run({get:k=>({result:store.get(k)}),put:(v,k)=>{store.set(k,v);return{}},delete:k=>{store.delete(k);return{}}});return req?.result},
    UPDATE_CARRY_NONCE_KEY:'n',UPDATE_CARRY_VIEW_KEY:'v'
  };
  const clear=app.match(/function clearUpdateCarry\(\)\{[\s\S]*?\n\}/)[0];
  const takeFn=new Function(...Object.keys(ctx),clear+'\n'+take+'\nreturn takeUpdateCarry;')(...Object.values(ctx));
  const put=(age,lockAfterMs)=>{store.set('update',{key:'K',nonce:'x',backgroundedAt:Date.now()-age,lockAfterMs});session.set('n','x');session.set('v','settings')};
  put(1000,5*60*1000);
  assert.deepEqual({...(await takeFn()),backgroundedAt:0},{key:'K',backgroundedAt:0,view:'settings'});
  assert.equal(await takeFn(),null,'usage unique');
  put(6*60*1000,5*60*1000);
  assert.equal(await takeFn(),null,'au-delà du délai de verrouillage');
  assert.equal(store.size,0);
  put(1000,5*60*1000);session.delete('n');
  assert.equal(await takeFn(),null,'appli fermée : pas de jeton de session');
});

test('redémarrage de mise à jour depuis l’écran de connexion : formulaire affiché, sans points de chargement',()=>{
  const html=read('index.html'),css=read('css/styles.css'),app=read('js/core/app.js');
  const head=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const run=entries=>{const dataset={};vm.runInNewContext(head,{sessionStorage:{getItem:k=>entries[k]??null},document:{documentElement:{dataset}},navigator:{},window:{},location:{}});return dataset.unlockUpdated};
  assert.equal(run({'courses-unlock-update-reloaded-from':'1013'}),'1');
  assert.equal(run({}),undefined,'ouverture normale : chargement habituel');
  // Même clé que celle posée par app.js juste avant le redémarrage.
  assert.match(app,/const UNLOCK_UPDATE_RELOAD_KEY='courses-unlock-update-reloaded-from';/);
  // Règles d'origine du chargement, limitées à l'ouverture normale ; aucune autre règle pour ce marqueur.
  assert.match(css,/html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.password-panel,html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.setup-error\{display:none\}/);
  assert.match(css,/html:not\(\[data-unlock-updated\]\) \.security-modal\.is-resuming \.security-loading\{/);
  assert.equal((css.match(/\[data-unlock-updated\]/g)||[]).length,3,'aucune autre règle pour ce marqueur');
});

test('mot de passe admin changé dans Supabase : appareil déconnecté ; bouton de déconnexion sur l’écran de déverrouillage',()=>{
  const app=read('js/core/app.js'),html=read('index.html');
  const verify=app.match(/function verifyAdminPasswordLater\(familyAdmin\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(verify,/navigator\.onLine===false\)return;/,'hors ligne : rien');
  assert.match(verify,/if\(error\?\.code!=='wrong'\|\|state\.family\|\|localStorage\.getItem\(STORAGE\.vault\)!==vault\)return;/,'seul un refus net déconnecte');
  assert.match(verify,/await revoke\(\);/);
  assert.match(app,/verifyAdminPasswordLater\(payload\.family_admin\);\s*if\(!payload\.refresh_token\)/,'revérifié à chaque déverrouillage, sans bloquer');
  assert.match(html,/<button id="securityLogout" class="security-logout" type="button">Déconnecter cet appareil<\/button>/);
  assert.match(app,/\$\('#securityLogout'\)\.hidden=mode!=='unlock';/,'affiché seulement au déverrouillage, par app.js');
  assert.match(app,/\$\('#securityLogout'\)\.hidden=mode!=='unlock';/);
  const out=app.match(/function signOutFromLockScreen\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(out.indexOf('confirm(')<out.indexOf('clearLocalConnectionData()'),'confirmation avant d\u2019effacer');
});

test('v901 : mot de passe du coffre propre, choisi dans Connexion Home Assistant après le retour OAuth',()=>{
  const app=read('js/core/app.js'),html=read('index.html');
  // Indicateur dans le contenu chiffré : coffre distinct du mot de passe Supabase rangé dedans.
  assert.match(app,/const vaultCode=!\(familyAdmin\?\.password&&String\(password\)===String\(familyAdmin\.password\)\);/);
  assert.match(app,/if\(vaultCode\)payload\.vault_code=true;/);
  assert.match(app,/state\.vaultCode=!!payload\.vault_code;\s*\/\/ Coffre admin vide/);
  assert.match(app,/state\.vaultCode=!!previous\.vault_code;/);
  assert.match(app,/vaultSeal=null;vaultCarryKey=null;state\.vaultCode=false;/);
  // Étape du popup : Home Assistant connecté, coffre encore ouvert par Supabase.
  assert.match(app,/function needsVaultCode\(\)\{return !state\.family&&!state\.demo&&!state\.locked&&!!state\.refreshToken&&!!vaultRecord\(\)&&!state\.vaultCode\}/);
  const carry=app.match(/async function completeOAuthWithCarry\(key\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.match(carry,/openVaultCodeStepIfNeeded\(\);\s*return true;/);
  const save=app.match(/async function saveVaultCode\(\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(save.includes("next===state.familyAdmin.password"),'différent du mot de passe Supabase');
  assert.ok(save.indexOf('next!==confirm')<save.indexOf('storeSecureVault('),'confirmation avant le rescellement');
  assert.match(save,/await storeSecureVault\(state\.refreshToken,state\.haUrl,next,state\.familyAdmin\);\s*rememberVaultSeal\(next\);/);
  assert.match(html,/<input id="connectionVaultPassword" type="password" autocomplete="new-password"/);
  assert.match(html,/<button id="connectionVaultBtn" class="primary connection-connect-btn connection-vault-step" type="button" hidden>Protéger la connexion<\/button>/);
  // Mot de passe Supabase changé : coffre propre → pas de déconnexion, accès Supabase oublié.
  const verify=app.match(/function verifyAdminPasswordLater\(familyAdmin\)\{[\s\S]*?\n\}/)?.[0]||'';
  assert.ok(verify.indexOf('if(state.vaultCode){state.familyAdmin=null;')<verify.indexOf('await revoke();'));
});
