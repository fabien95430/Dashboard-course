// Optional integration check: requires Playwright and its Chromium browser.
// BROWSER_CHANNEL=msedge uses an installed Edge instead.
// Missing image files are replaced with placeholders: this is not visual QA.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/qa.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Qualification locale</title>');return;}
  const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).slice(1);
  const file=path.resolve(root,name);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  if(fs.existsSync(file)&&fs.statSync(file).isFile()){
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    res.end(fs.readFileSync(file));return;
  }
  if(/\.(png|jpg|webp|svg)$/.test(name)){
    res.setHeader('Content-Type','image/svg+xml');
    res.end('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#ddd"/></svg>');return;
  }
  res.writeHead(404);res.end();
});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
    const cases=[
      {dish:'Quiche lorraine',ingredient:'Pâte brisée',servings:7,expected:2,editor:true},
      {dish:'Tarte tomate mozzarella',ingredient:'Tomates',servings:2,expected:6,badge:'✓'},
      {dish:'Couscous merguez',ingredient:'Courgettes',servings:2,expected:2,badge:'✓',needLabel:'Besoin : 150 g'},
      {dish:'Spaghetti bolognaise',ingredient:'Ail',servings:2,expected:1,badge:'1',needLabel:'Besoin : env. 2 gousses'},
      {dish:'Curry pois chiches',ingredient:'Pois chiches',servings:2,expected:1},
      {dish:'Risotto poulet',ingredient:'Riz long',servings:2,expected:1,riceDefaults:true},
      {dish:'Pâtes tomate mozzarella',ingredient:'Mozzarella',servings:4,expected:2},
      {dish:'Penne poulet crème',ingredient:'Poulet',servings:8,expected:10,badge:'✓'},
      {dish:'Crème brûlée',ingredient:'Crème liquide',servings:4,expected:3},
      {dish:'Spaghetti carbonara',ingredient:'Œufs',servings:4,expected:1},
      {dish:'Spaghetti carbonara',ingredient:'Spaghetti',servings:4,expected:1},
      {dish:'Crème brûlée',ingredient:'Crème liquide',servings:4,expected:3,initial:1,hideAdded:true},
      {dish:'Crème brûlée',ingredient:'Crème liquide',servings:4,expected:3,partial:true},
      {dish:'Spaghetti bolognaise',ingredient:'Sauce tomate',servings:2,expected:1,workflow:true},
      {dish:'Spaghetti bolognaise',ingredient:'Sauce tomate',servings:2,expected:1,initial:1,workflow:true,tablet:true}
    ];
    for(const scenario of cases.filter(scenario=>(!process.env.QA_WORKFLOW_ONLY||scenario.workflow)&&(!process.env.QA_RICE_ONLY||scenario.riceDefaults)&&(!process.env.QA_EDITOR_ONLY||scenario.editor))){
      const context=await browser.newContext({viewport:scenario.tablet?{width:820,height:1180}:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      try{
        await context.route('**/*',route=>route.request().url().startsWith(origin)||route.request().url().startsWith('data:')?route.continue():route.abort());
        const page=await context.newPage();page.setDefaultTimeout(15000);
        await page.goto(origin+'/qa.html');
        await page.evaluate(async({ingredient,initial,hideAdded,riceDefaults})=>{
          const utf8=new TextEncoder(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
          const material=await crypto.subtle.importKey('raw',utf8.encode('Local-QA-only-123'),'PBKDF2',false,['deriveKey']);
          const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt']);
          const payload={refresh_token:'',ha_url:'',created_at:Date.now()};
          const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode('courses-secure-vault-v1|'+location.origin)},key,utf8.encode(JSON.stringify(payload)));
          const b64=value=>btoa(String.fromCharCode(...new Uint8Array(value)));
          localStorage.setItem('courses-secure-vault-v1',JSON.stringify({version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:b64(salt),iv:b64(iv),ciphertext:b64(ciphertext)}));
          localStorage.setItem('courses-account-v1',JSON.stringify({id:'admin',kind:'admin'}));
          localStorage.setItem('courses-preferences-v1',JSON.stringify({hideAdded:Boolean(hideAdded)}));
          localStorage.setItem('courses-purchase-intelligence-enabled-v1','0');
          localStorage.setItem('courses-external-demo-items-v2',JSON.stringify(Array.from({length:initial||0},(_,i)=>({uid:'seed-'+i,summary:ingredient,status:'needs_action'}))));
          if(riceDefaults){const items=JSON.parse(localStorage.getItem('courses-external-demo-items-v2'));items.push({uid:'manual-rice',summary:'Riz arborio',status:'needs_action'});localStorage.setItem('courses-external-demo-items-v2',JSON.stringify(items));}
        },scenario);
        const errors=[];page.on('pageerror',error=>errors.push(error.message));
        await page.evaluate(version=>localStorage.setItem('courses-whats-new-seen-v1',version),fs.readFileSync(path.join(root,'index.html'),'utf8').match(/page-version">v(\d+)/)[1]);
        await page.goto(origin);
        await page.locator('#securityPassword').fill('Local-QA-only-123');
        await page.locator('#securitySubmit').click();
        await page.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));
        await page.locator('.tab[data-view="catalog"]').click();
        // Le serveur de test est en HTTP/1.1 (6 connexions) : les 414 visuels produits chargés
        // d'emblée retardent les modules du Catalogue ; on attend que le sélecteur Plats soit branché.
        await page.waitForFunction(()=>window.COURSES_DISH_NAMES&&document.querySelector('.dish-filters'));
        if(scenario.editor){
          async function editor(){
            await page.locator('#settingsRecipeCustomizationBtn').evaluate(button=>button.click());
            await page.locator('[data-recipe-category="Viandes"]').click();
            await page.locator('.recipe-dish-row[data-recipe-dish='+JSON.stringify(scenario.dish)+']').click();
          }
          async function reload(){
            await page.reload();await page.locator('#securityPassword').fill('Local-QA-only-123');await page.locator('#securitySubmit').click();
            await page.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));
            await page.locator('.tab[data-view="catalog"]').click();
            await page.waitForFunction(()=>window.COURSES_DISH_NAMES&&document.querySelector('.dish-filters'));
          }
          await editor();
          assert.equal(await page.locator('#recipeCustomizationDialog .dialog-intro').textContent(),'Quantités pour 6 personnes');
          await page.locator('[data-recipe-quantity="Lardons"]').fill('300');
          await page.locator('[data-recipe-quantity="Lardons"]').blur();
          await reload();await editor();
          assert.equal(await page.locator('[data-recipe-quantity="Lardons"]').inputValue(),'300');
          assert.equal(await page.evaluate(()=>COURSES_QUANTITIES.getNeed('Quiche lorraine','Lardons',7)),600);
          await page.locator('.recipe-customization-reset').click();
          assert.equal(await page.locator('[data-recipe-quantity="Lardons"]').inputValue(),'200');
          await page.keyboard.press('Escape');await page.keyboard.press('Escape');
          await page.evaluate(()=>localStorage.setItem('courses-dish-need-overrides-v2',JSON.stringify({'Quiche lorraine':{'Lardons':150}})));
          await reload();await editor();
          assert.equal(await page.locator('#recipeCustomizationDialog .dialog-intro').textContent(),'Quantités pour 2 personnes (ancienne base)');
          assert.equal(await page.locator('[data-recipe-quantity="Lardons"]').inputValue(),'150');
          assert.equal(await page.evaluate(()=>COURSES_QUANTITIES.getNeed('Quiche lorraine','Lardons',8)),600);
          await page.locator('.recipe-customization-reset').click();
          await page.waitForFunction(()=>document.querySelector('#recipeCustomizationDialog .dialog-intro').textContent==='Quantités pour 6 personnes');
          await page.keyboard.press('Escape');await page.keyboard.press('Escape');
        }
        await page.locator('.catalog-mode[data-mode="dishes"]').click();
        await page.locator('.dish-card[data-dish='+JSON.stringify(scenario.dish)+']').click();
        const input=page.locator('.dish-servings-value');
        await input.fill(String(scenario.servings));
        const row=page.locator('.dish-ingredient[data-ingredient='+JSON.stringify(scenario.ingredient)+']');
        await page.waitForFunction(({ingredient,expected,initial})=>document.querySelector('.dish-ingredient[data-ingredient="'+ingredient+'"]')?.dataset.recipeQuantity===String(expected+(initial||0)),scenario);
        await page.locator('.dish-sheet-head h2').click();
        await page.waitForTimeout(150);
        assert.equal(await row.getAttribute('data-recipe-quantity'),String(scenario.expected+(scenario.initial||0)),'quantity after blur');
        assert.equal(await row.locator('.dish-ingredient-check').textContent(),scenario.badge||'×'+scenario.expected);
        if(scenario.needLabel)assert.equal(await row.locator('.dish-ingredient-pack').textContent(),scenario.needLabel);
        if(scenario.badge==='✓'){
          await row.click();
          assert.equal(await row.getAttribute('aria-pressed'),'false');
          assert.equal(await row.locator('.dish-ingredient-check').textContent(),'');
          await row.click();
          assert.equal(await row.getAttribute('aria-pressed'),'true');
          assert.equal(await row.locator('.dish-ingredient-check').textContent(),'✓');
          assert.equal(await row.getAttribute('data-dish-quantity'),String(scenario.expected));
        }
        const names=await page.locator('.dish-ingredient[aria-pressed="true"]').evaluateAll(rows=>rows.map(row=>row.dataset.ingredient));
        for(const name of names){
          if(name===scenario.ingredient||(scenario.partial&&name==='Sucre'))continue;
          await page.locator('.dish-ingredient[data-ingredient='+JSON.stringify(name)+']').click();
        }
        if(scenario.partial)await page.evaluate(()=>{
          const original=window.COURSES_LIST;
          window.COURSES_LIST={...original,ensureQuantity:(name,target)=>name==='Sucre'?Promise.resolve({added:0,failed:1,present:0}):original.ensureQuantity(name,target)};
        });
        await page.waitForTimeout(150);
        await page.locator('.dish-sheet-add').evaluate(button=>{button.click();button.click();});
        await page.locator('[data-plan-action=none]').click();await page.waitForFunction(()=>!document.getElementById('dishDialog').open);
        const result=await page.evaluate(()=>({items:JSON.parse(localStorage.getItem('courses-external-demo-items-v2')||'[]'),toast:document.getElementById('toast').textContent,appVersion:window.COURSES_APP_VERSION,versions:[...document.querySelectorAll('.page-version')].map(el=>el.textContent)}));
        assert.equal(result.items.filter(item=>item.summary===scenario.ingredient).length,scenario.expected+(scenario.initial||0),'added quantity after double click');
        if(scenario.riceDefaults)assert.equal(result.items.find(item=>item.uid==='manual-rice')?.summary,'Riz arborio','article manuel conservé');
        assert.match(result.appVersion,/^v\d+$/);
        assert.deepEqual(result.versions,Array(3).fill(result.appVersion));
        if(scenario.partial){assert.match(result.toast,/Ajout partiel.*1 erreur/);assert.equal(result.items.filter(item=>item.summary==='Sucre').length,0);}
        else assert.match(result.toast,/article/);
        if(scenario.workflow){
          const ingredient=scenario.ingredient,second='Pâtes tomate mozzarella';
          const inspect=()=>page.evaluate(name=>({info:COURSES_LIST.recipeState(name),amount:COURSES_QUANTITIES.getShoppingAmount(name),usage:JSON.parse(localStorage.getItem('courses-external-usage-v1')||'{}')}),ingredient);
          let state=await inspect();
          assert.equal(state.amount,scenario.initial?'800 g':'400 g');
          assert.equal(state.usage['sauce tomate']?.manualCount||0,0,'recette exclue des favoris intelligents');
          for(const [servings,pots] of [[6,2],[2,1]]){
            await page.locator('.dish-card[data-dish='+JSON.stringify(scenario.dish)+'] .dish-copy').click();
            await page.locator('.dish-servings-value').fill(String(servings));
            await page.locator('.dish-sheet-head h2').click();
            await page.waitForFunction(()=>document.querySelector('.dish-ingredient[data-ingredient="Sauce tomate"]').getAttribute('aria-disabled')==='false');
            const selected=await page.locator('.dish-ingredient[aria-pressed="true"]').evaluateAll(rows=>rows.map(row=>row.dataset.ingredient));
            for(const name of selected)if(name!==ingredient)await page.locator('.dish-ingredient[data-ingredient='+JSON.stringify(name)+']').click();
            await page.locator('.dish-sheet-add').click();
            await page.locator('[data-plan-action=none]').click();await page.waitForFunction(()=>!document.getElementById('dishDialog').open);
            assert.equal((await inspect()).info.count,pots+(scenario.initial||0),'changement de portions : '+servings);
          }
          await page.evaluate(dish=>COURSES_QUANTITIES.setRecipeNeeds(dish,{'Sauce tomate':80}),second);
          await page.locator('.dish-card[data-dish='+JSON.stringify(second)+']').click();
          const selected=await page.locator('.dish-ingredient[aria-pressed="true"]').evaluateAll(rows=>rows.map(row=>row.dataset.ingredient));
          for(const name of selected)if(name!==ingredient)await page.locator('.dish-ingredient[data-ingredient='+JSON.stringify(name)+']').click();
          await page.locator('.dish-sheet-add').click();
          await page.locator('[data-plan-action=none]').click();await page.waitForFunction(()=>!document.getElementById('dishDialog').open);
          state=await inspect();
          assert.equal(state.info.count,1+(scenario.initial||0),'200 + 80 g partagent un pot');
          assert.deepEqual(state.info.needs[second],[80,'g'],'quantité personnalisée partagée');
          await page.locator('.catalog-mode[data-mode="products"]').click();
          await page.locator('#productSearch').fill(ingredient);
          await context.setOffline(true);
          await page.locator('.product[data-name="Sauce tomate"] .badge').click();
          await page.waitForFunction(initial=>COURSES_LIST.recipeState('Sauce tomate').manual===1+initial,scenario.initial||0);
          state=await inspect();
          assert.equal(state.info.manual,1+(scenario.initial||0),'ajout manuel après les deux recettes, hors ligne');
          assert.equal(state.usage['sauce tomate'].manualCount,1,'seul le clic manuel nourrit les favoris');
          assert.equal(state.amount,scenario.initial?'1,2 kg':'800 g');
          await context.setOffline(false);
          await page.reload();
          await page.locator('#securityPassword').fill('Local-QA-only-123');
          await page.locator('#securitySubmit').click();
          await page.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));
          await page.locator('.tab[data-view="catalog"]').click();
          await page.waitForFunction(()=>window.COURSES_QUANTITIES&&window.COURSES_DISH_NAMES&&document.querySelector('.dish-filters'));
          await page.evaluate(()=>new Promise(resolve=>window.COURSES_BOTTOM_NAV.afterSettle(resolve)));
          await page.locator('.catalog-mode[data-mode="dishes"]').tap();
          await page.waitForFunction(()=>document.querySelector('.catalog-mode[data-mode="dishes"]').getAttribute('aria-selected')==='true');
          state=await inspect();
          assert.deepEqual(state.info.needs[second],[80,'g'],'besoin conservé au rechargement');
          for(const dish of [scenario.dish,second]){
            await page.locator('#productSearch').fill(dish);
            const button=page.locator('.dish-card[data-dish='+JSON.stringify(dish)+'] .dish-add');
            const complete=dish===second;
            await page.waitForFunction(({dish,name})=>document.querySelector('.dish-card[data-dish="'+dish+'"]')?.classList.contains(name),{dish,name:complete?'is-added':'is-partial'});
            await button.click();
            if(!complete){
              // Plat partiel : le bouton ouvre la recette, sans proposer le retrait.
              await page.waitForFunction(()=>document.getElementById('dishDialog').open);
              assert.equal(await page.evaluate(()=>document.getElementById('dishCancelDialog').open),false,'pas de retrait pour un plat partiel');
              await page.keyboard.press('Escape');
              await page.waitForFunction(()=>!document.getElementById('dishDialog').open);
              // Le retrait lui-même reste vérifié par l'événement que publie la carte d'un plat complet.
              await page.evaluate(dish=>document.dispatchEvent(new CustomEvent('courses:dish-cancel-requested',{detail:{dish}})),dish);
            }
            await page.locator('[data-dish-cancel="confirm"]').click();
            await page.waitForFunction(dish=>!COURSES_LIST.recipeState('Sauce tomate').links.includes(dish),dish);
            state=await inspect();
            assert.equal(state.info.manual,1+(scenario.initial||0),'annulation préserve tous les ajouts manuels');
            if(dish===scenario.dish)assert.equal(state.info.count,2+(scenario.initial||0),'un pot reste pour le second plat');
          }
          assert.equal(state.info.count,1+(scenario.initial||0),'dernier plat annulé : seules les unités manuelles restent');
          assert.equal(state.amount,'','manuel seul sans grammage');
        }
        assert.deepEqual(errors,[],'browser errors');
        console.log('PASS '+JSON.stringify(scenario));
      }catch(error){
        const page=context.pages()[0];
        if(page&&process.env.QA_ARTIFACT_DIR){
          fs.mkdirSync(process.env.QA_ARTIFACT_DIR,{recursive:true});
          await page.screenshot({path:path.join(process.env.QA_ARTIFACT_DIR,'failure.png'),fullPage:true});
          fs.writeFileSync(path.join(process.env.QA_ARTIFACT_DIR,'failure.html'),await page.content());
          console.error(await page.evaluate(()=>({mode:document.querySelector('.catalog-mode.is-active')?.outerHTML,search:document.querySelector('#productSearch')?.value,card:[...document.querySelectorAll('.dish-card')].filter(el=>el.dataset.dish==='Spaghetti bolognaise').map(el=>({html:el.outerHTML,display:getComputedStyle(el).display,parent:el.parentElement.outerHTML.slice(0,200)}))})));
        }
        throw error;
      }finally{await context.close();}
    }
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
