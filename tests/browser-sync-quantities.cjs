// Qualification locale : application réelle, transport HA et client Supabase simulés.
// Aucun compte, secret, domaine ou article de production n'est utilisé.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),results=[],contexts=[];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/qa.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>QA isolée</title>');return;}
  if(url.pathname==='/auth/token'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({access_token:'qa-only',refresh_token:'qa-only',expires_in:3600,token_type:'Bearer'}));return;}
  const file=path.resolve(root,url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).slice(1));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
const copy=value=>JSON.parse(JSON.stringify(value));
async function check(name,run){if(process.env.QA_CHECK_PREFIX&&!name.startsWith(process.env.QA_CHECK_PREFIX))return;try{const detail=await run();results.push({name,pass:true,detail});console.log('PASS '+name)}catch(error){results.push({name,pass:false,error:error.message});console.error('FAIL '+name+': '+error.stack)}}
async function seedVault(page,haUrl,items=[]){
  await page.evaluate(version=>localStorage.setItem('courses-whats-new-seen-v1',version),fs.readFileSync(path.join(root,'index.html'),'utf8').match(/page-version">v(\d+)/)[1]);
  await page.evaluate(async({haUrl,items})=>{
    const utf8=new TextEncoder(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const material=await crypto.subtle.importKey('raw',utf8.encode('Local-QA-only-123'),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt']);
    const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode('courses-secure-vault-v1|'+location.origin)},key,utf8.encode(JSON.stringify({refresh_token:haUrl?'qa-only':'',ha_url:haUrl,created_at:Date.now()})));
    const b64=value=>btoa(String.fromCharCode(...new Uint8Array(value)));
    localStorage.setItem('courses-secure-vault-v1',JSON.stringify({version:1,kdf:'PBKDF2-SHA256',iterations:600000,salt:b64(salt),iv:b64(iv),ciphertext:b64(ciphertext)}));
    localStorage.setItem('courses-account-v1',JSON.stringify({id:'admin',kind:'admin'}));
    localStorage.setItem('courses-purchase-intelligence-enabled-v1','0');
    localStorage.setItem('courses-external-demo-items-v2',JSON.stringify(items));
    localStorage.setItem('courses-dish-contributions-v1',JSON.stringify({Curry:{Carottes:300}}));
  },{haUrl,items});
}
async function unlock(page,origin){
  await page.goto(origin);await page.locator('#securityPassword').fill('Local-QA-only-123');await page.locator('#securitySubmit').click();
  await page.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));
}
async function loadCatalog(page){await page.locator('.tab[data-view="catalog"]').click();await page.waitForFunction(()=>window.COURSES_QUANTITIES&&document.querySelector('.dish-filters'));}
const seed=[
  {uid:'11111111-1111-4111-8111-111111111111',summary:'Carottes',status:'needs_action',description:'Bio\nPlat : Curry (1)\nAjouté pour : Curry'},
  {uid:'22222222-2222-4222-8222-222222222222',summary:'Pain',status:'needs_action',description:'Note libre'},
  {uid:'33333333-3333-4333-8333-333333333333',summary:'Produit hors catalogue QA',status:'completed',description:'À conserver'}
];
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  async function context(serviceWorkers='block'){const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers});contexts.push(ctx);await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());return ctx;}
  try{
    let haItems=copy(seed),sequence=0,holdAdds=false,pendingAdds=[];
    const sockets=[],haOffline=new Set();
    const broadcast=()=>sockets.forEach(({socket,subscription})=>{if(subscription)try{socket.send(JSON.stringify({id:subscription,type:'event',event:{variables:{trigger:{entity_id:'todo.courses'}}}}))}catch(_){}});
    async function haPage(){
      const ctx=await context();
      await ctx.route('https://ha.qa.invalid/auth/token',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({access_token:'qa-only',expires_in:3600})}));
      await ctx.routeWebSocket('wss://ha.qa.invalid/api/websocket',socket=>{
        if(haOffline.has(ctx)){socket.close({code:1001,reason:'Coupure QA'});return;}
        const client={socket,ctx,subscription:null};sockets.push(client);
        socket.onMessage(raw=>{
          const msg=JSON.parse(raw),respond=result=>socket.send(JSON.stringify({id:msg.id,type:'result',success:true,result}));
          if(msg.type==='auth'){socket.send(JSON.stringify({type:'auth_ok',ha_version:'QA'}));return;}
          if(msg.type==='get_states'){respond([{entity_id:'todo.courses',attributes:{friendly_name:'Courses QA'}}]);return;}
          if(msg.type==='subscribe_trigger'){client.subscription=msg.id;respond(null);return;}
          if(msg.type==='todo/item/list'){respond({items:msg.entity_id==='todo.courses'?copy(haItems):[]});return;}
          if(msg.type==='call_service'&&msg.domain==='todo'&&msg.target?.entity_id==='todo.courses'){
            const data=msg.service_data;
            const apply=()=>{
              if(msg.service==='add_item')haItems.push({uid:'ha-qa-'+(++sequence),summary:data.item,status:'needs_action',description:data.description||''});
              if(msg.service==='update_item'){const item=haItems.find(item=>item.uid===data.item);if(item)Object.assign(item,Object.fromEntries(Object.entries(data).filter(([key])=>key!=='item')));}
              if(msg.service==='remove_item')haItems=haItems.filter(item=>item.uid!==data.item);
              respond(null);broadcast();
            };
            if(holdAdds&&msg.service==='add_item'){pendingAdds.push(apply);if(pendingAdds.length===2){holdAdds=false;pendingAdds.splice(0).forEach(fn=>fn())}return;}
            apply();return;
          }
          respond(null);
        });
        socket.send(JSON.stringify({type:'auth_required',ha_version:'QA'}));
      });
      const page=await ctx.newPage();page.setDefaultTimeout(15000);await page.goto(origin+'/qa.html');await seedVault(page,'https://ha.qa.invalid');await unlock(page,origin);
      await page.waitForFunction(()=>COURSES_HA_CLIENT.isConnected()&&COURSES_LIST.getQuantity('Carottes')===1);await loadCatalog(page);return page;
    }
    const haA=await haPage(),haB=await haPage();
    await check('HA : migration conserve identifiants, notes libres, statut et nombre',async()=>{
      await haA.waitForFunction(()=>COURSES_LIST.recipeState('Carottes')?.needs.Curry?.[0]===300);
      assert.deepEqual(haItems.map(({uid,summary,status})=>({uid,summary,status})),seed.map(({uid,summary,status})=>({uid,summary,status})));
      assert.ok(haItems[0].description.includes('Bio\n'));assert.equal(haItems[2].description,'À conserver');
    });
    await check('HA : seconde session reçoit les besoins migrés',async()=>{
      await haB.waitForFunction(()=>COURSES_LIST.recipeState('Carottes')?.needs.Curry?.[0]===300);
    });
    await check('HA : ajout manuel hors ligne transmis une seule fois après reconnexion',async()=>{
      const ctx=haA.context();
      haOffline.add(ctx);await ctx.setOffline(true);
      sockets.filter(client=>client.ctx===ctx).forEach(client=>client.socket.close({code:1001,reason:'Coupure QA'}));
      try{
        await haA.waitForFunction(()=>!COURSES_HA_CLIENT.isConnected());
        await haA.locator('.catalog-mode[data-mode="products"]').click();
        await haA.locator('#productSearch').fill('Penne');
        await haA.locator('.product[data-name="Penne"] .badge').click();
        await haA.waitForFunction(()=>COURSES_LIST.getQuantity('Penne')===1);
        assert.equal(haItems.filter(item=>item.summary==='Penne').length,0);
      }finally{haOffline.delete(ctx);await ctx.setOffline(false);await haA.evaluate(()=>window.dispatchEvent(new Event('online')));}
      await haB.waitForFunction(()=>COURSES_LIST.getQuantity('Penne')===1);
      assert.equal(haItems.filter(item=>item.summary==='Penne'&&item.status!=='completed').length,1);
    });
    await check('HA : deux ajouts concurrents ne dupliquent pas un même besoin',async()=>{
      holdAdds=true;
      await Promise.all([haA,haB].map(page=>page.evaluate(async()=>{
        await COURSES_LIST.ensureQuantity('Sauce tomate',1,{dish:'QA simultané'});
        await COURSES_LIST.tagDish('QA simultané',['Sauce tomate'],{needs:{'Sauce tomate':[200,'g']}});
      })));
      const count=haItems.filter(item=>item.summary==='Sauce tomate'&&item.status!=='completed').length;
      assert.equal(count,1,'un besoin identique sur deux appareils doit créer un seul pot');
    });
    await check('HA : annulations sur deux appareils préservent l ajout manuel et les autres recettes',async()=>{
      await haA.evaluate(()=>COURSES_LIST.tagDish('QA complément',['Sauce tomate'],{needs:{'Sauce tomate':[80,'g']}}));
      await haB.waitForFunction(()=>COURSES_LIST.recipeState('Sauce tomate')?.needs['QA complément']?.[0]===80);
      await haA.locator('#productSearch').fill('Sauce tomate');
      await haA.locator('.product[data-name="Sauce tomate"] .badge').click();
      await haB.waitForFunction(()=>COURSES_LIST.getQuantity('Sauce tomate')===2);
      assert.equal((await haB.evaluate(()=>COURSES_LIST.cancelDish('QA simultané'))).failed,0);
      await haA.waitForFunction(()=>!COURSES_LIST.recipeState('Sauce tomate')?.links.includes('QA simultané'));
      assert.equal(await haA.evaluate(()=>COURSES_LIST.recipeState('Sauce tomate').needs['QA complément'][0]),80);
      assert.equal((await haA.evaluate(()=>COURSES_LIST.cancelDish('QA complément'))).failed,0);
      await haB.waitForFunction(()=>COURSES_LIST.getQuantity('Sauce tomate')===1);
      assert.equal(await haB.evaluate(()=>COURSES_LIST.recipeState('Sauce tomate').manual),1);
    });
    await check('HA : deux recettes différentes conservent leurs besoins simultanés',async()=>{
      holdAdds=true;
      await Promise.all([[haA,'QA A',100],[haB,'QA B',80]].map(([page,dish,amount])=>page.evaluate(async({dish,amount})=>{
        await COURSES_LIST.ensureQuantity('Crème liquide',1,{dish});
        await COURSES_LIST.tagDish(dish,['Crème liquide'],{needs:{'Crème liquide':[amount,'ml']}});
      },{dish,amount})));
      // Relire la source commune, pas le cache du dernier écrivain.
      const active=haItems.filter(item=>item.summary==='Crème liquide'&&item.status!=='completed');
      const needs=new Map(active.flatMap(item=>{const line=item.description.match(/^Besoins recettes v1 : (.*)$/m);return line?JSON.parse(line[1]).map(([dish,amount])=>[dish,amount]):[]}));
      assert.equal(needs.get('QA A'),100);assert.equal(needs.get('QA B'),80);assert.equal(active.length,1);
      for(const page of [haA,haB]){
        await unlock(page,origin);await loadCatalog(page);
        await page.waitForFunction(()=>COURSES_LIST.recipeState('Crème liquide')?.needs['QA A']?.[0]===100&&COURSES_LIST.recipeState('Crème liquide')?.needs['QA B']?.[0]===80);
        const info=await page.evaluate(()=>COURSES_LIST.recipeState('Crème liquide'));
        assert.equal(info.count,1);assert.equal(info.needs['QA A'][0]+info.needs['QA B'][0],180);
        assert.deepEqual(info.links.sort(),['QA A','QA B']);
      }
    });
    await check('A4 : riz long sur deux appareils, manuel et autre plat conservés',async()=>{
      haItems.push({uid:'qa-manual-rice',summary:'Riz arborio',status:'needs_action',description:'Origine : manuelle'});
      haItems.push({uid:'qa-other-rice',summary:'Riz long',status:'needs_action',description:'Plat : QA autre riz (1)\nAjouté pour : QA autre riz\nBesoins recettes v1 : [["QA autre riz",500,"g"]]'});
      broadcast();
      for(const page of [haA,haB])await page.waitForFunction(()=>COURSES_LIST.recipeState('Riz arborio')?.manual===1&&COURSES_LIST.recipeState('Riz long')?.needs['QA autre riz']?.[0]===500);
      for(const [page,rice] of [[haA,'Riz long'],[haB,'Riz long']]){
        // Ce scénario cible la concurrence du moteur, indépendamment des animations de navigation.
        await page.locator('.dish-card[data-dish="Risotto poulet"]').evaluate(card=>card.click());
        await page.locator('#dishDialog').waitFor({state:'visible'});
        const selected=await page.locator('.dish-ingredient[aria-pressed="true"]').evaluateAll(rows=>rows.map(row=>row.dataset.ingredient));
        for(const name of selected)if(name!==rice)await page.locator('.dish-ingredient[data-ingredient='+JSON.stringify(name)+']').click();
        assert.deepEqual(await page.locator('.dish-ingredient.is-selected').evaluateAll(rows=>rows.map(row=>row.dataset.ingredient)),[rice]);
        assert.equal(await page.evaluate(rice=>COURSES_QUANTITIES.getNeed('Risotto poulet',rice,2),rice),160);
      }
      holdAdds=true;
      const outcomes=await Promise.all([haA,haB].map(page=>page.evaluate(()=>COURSES_QUANTITIES.addSelected())));
      for(const outcome of outcomes)assert.equal(outcome.failed,0);
      for(const page of [haA,haB])await page.waitForFunction(()=>COURSES_LIST.recipeState('Riz long')?.links.includes('Risotto poulet')&&!COURSES_LIST.recipeState('Riz arborio')?.links.includes('Risotto poulet'));
      const state=await haA.evaluate(()=>({old:COURSES_LIST.recipeState('Riz long'),next:COURSES_LIST.recipeState('Riz arborio')}));
      assert.equal(state.next.manual,1);assert.equal(state.old.needs['QA autre riz'][0],500);
      assert.equal(state.old.needs['Risotto poulet'][0],160);assert.equal(state.next.needs['Risotto poulet'],undefined);
      for(const page of [haA,haB])await page.keyboard.press('Escape');
      return 'Aucune substitution native ; riz manuel et autres contributions préservés.';
    });
    async function portionsAcrossDevices(a,b,label){
      async function add(page,product,dish,amount){
        await page.evaluate(async({product,dish,amount})=>{
          const q=COURSES_QUANTITIES,state=COURSES_LIST.recipeState(product);
          const others=Object.entries(state.needs).filter(([owner])=>owner!==dish).reduce((sum,[,need])=>sum+need[0],0);
          const target=state.manual+q.getPurchaseQuantity(product,others+amount);
          await COURSES_LIST.ensureQuantity(product,target,{dish,need:[amount,q.getRecipeUnit(product)]});
          await COURSES_LIST.tagDish(dish,[product],{needs:{[product]:[amount,q.getRecipeUnit(product)]}});
        },{product,dish,amount});
        for(const device of [a,b])await device.waitForFunction(({product,dish,amount})=>COURSES_LIST.recipeState(product)?.needs[dish]?.[0]===amount,{product,dish,amount});
      }
      await check(label+' : ail 2+3+1 gousses, 11 gousses, annulation et réajout',async()=>{
        for(const [page,dish,amount] of [[a,'QA ail A',0.2],[b,'QA ail B',0.3],[a,'QA ail C',0.1]])await add(page,'Ail',dish,amount);
        for(const page of [a,b])await page.waitForFunction(()=>COURSES_QUANTITIES.getShoppingAmount('Ail')==='1 tête');
        await add(a,'Ail','QA ail C',0.6);
        await b.waitForFunction(()=>COURSES_QUANTITIES.getShoppingAmount('Ail')==='2 têtes');
        assert.equal((await b.evaluate(()=>COURSES_LIST.cancelDish('QA ail C'))).failed,0);
        await a.waitForFunction(()=>COURSES_QUANTITIES.getShoppingAmount('Ail')==='1 tête');
        await add(a,'Ail','QA ail C',0.6);
        await b.waitForFunction(()=>COURSES_QUANTITIES.getShoppingAmount('Ail')==='2 têtes');
      });
      await check(label+' : 200+100 g égouttés, deux boîtes et notes après rechargement',async()=>{
        const native=await a.evaluate(()=>COURSES_QUANTITIES.getNeed('Curry pois chiches','Pois chiches',2));
        assert.equal(native,333.33);
        await add(a,'Pois chiches','QA conserve A',native);
        await add(b,'Pois chiches','QA conserve B',166.66);
        for(const page of [a,b]){await page.waitForFunction(()=>COURSES_LIST.getQuantity('Pois chiches')===2);assert.equal(await page.evaluate(()=>COURSES_LIST.getQuantity('Pois chiches')),2);}
        if(label==='HA simulé'){await unlock(a,origin);}else{await a.reload();await a.locator('#securityIdentifier').fill('qa-a');await a.locator('#securityPassword').fill('qa-only');await a.locator('#securitySubmit').click();await a.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));await a.waitForFunction(()=>COURSES_FAMILY.isActive());await a.evaluate(()=>document.querySelector('#familyDeviceDialog')?.close());}
        await loadCatalog(a);
        await a.waitForFunction(()=>COURSES_LIST.recipeState('Pois chiches')?.needs['QA conserve B']?.[0]===166.66);
        assert.equal(await a.evaluate(()=>COURSES_LIST.recipeState('Pois chiches').needs['QA conserve A'][0]),333.33);
      });
    }
    await portionsAcrossDevices(haA,haB,'HA simulé');
    if(process.env.QA_HA_ONLY){if(results.some(result=>!result.pass))process.exitCode=1;return;}

    // Deux services famille réels dans deux pages ; le SDK simulé ne sort jamais du navigateur.
    const rowsByFamily=new Map(),preferencesByFamily=new Map(),pages=[],offline=new Set();
    let preferenceSaved=null;
    const fixtureRows=seed.map((item,ordre)=>({id:item.uid,nom:item.summary,coche:item.status==='completed',description:item.description,ordre}));
    rowsByFamily.set('qa-a',copy(fixtureRows));rowsByFamily.set('qa-b',[]);
    async function familyPage(family){
      const ctx=await context(),page=await ctx.newPage();page.setDefaultTimeout(15000);
      await page.exposeBinding('qaDatabase',async(source,query)=>{
        if(offline.has(page))return {data:null,error:{message:'Coupure QA'}};
        let rows=rowsByFamily.get(family);
        if(query.table==='articles'){
          if(query.op==='upsert'){for(const row of query.payload){const index=rows.findIndex(x=>x.id===row.id);if(index>=0)rows[index]={...rows[index],...row};else rows.push(row);}}
          if(query.op==='delete'){rows=rows.filter(row=>!query.ids.includes(row.id));rowsByFamily.set(family,rows);}
          if(query.op!=='select')setTimeout(()=>pages.filter(x=>x.family===family&&!offline.has(x.page)).forEach(x=>x.page.evaluate(()=>window.qaNotify()).catch(()=>{})),20);
          return {data:copy(rows),error:null};
        }
        if(query.table==='preferences'){
          if(!preferencesByFamily.has(family))preferencesByFamily.set(family,{'courses-dish-contributions-v1':JSON.stringify({Curry:{Carottes:300}}),'courses-external-usage-v1':JSON.stringify({pain:{count:12}})});
          if(['upsert','update','insert'].includes(query.op)){
            const current=preferencesByFamily.get(family);
            if(query.op==='update'&&query.filters?.donnees!==JSON.stringify(current))return {data:null,error:null};
            if(query.op==='insert')return {data:null,error:{code:'23505'}};
            const next=copy(query.payload[0].donnees),key='courses-dish-collective-overrides-v1';
            if(Object.hasOwn(current,key)&&!Object.hasOwn(next,key))next[key]=current[key];
            preferencesByFamily.set(family,next);preferenceSaved?.();
          }
          return {data:{donnees:copy(preferencesByFamily.get(family))},error:null};
        }
        return {data:query.single?null:[],error:null};
      });
      await ctx.addInitScript(family=>{
        const listeners=[];window.qaNotify=()=>listeners.forEach(fn=>fn());
        window.supabase={createClient:()=>({
          auth:{signInWithPassword:async()=>({data:{session:{user:{id:family,email:family+'@famille.invalid'}}}}),getSession:async()=>({data:{session:null}}),signOut:async()=>({})},
          from(table){const query={table,op:'select',filters:{}};const builder={
            select(){return builder},order(){return builder},eq(key,value){query.filters[key]=value;return builder},limit(){return builder},
            maybeSingle(){query.single=true;return builder},single(){query.single=true;return builder},
            upsert(payload){Object.assign(query,{op:'upsert',payload:Array.isArray(payload)?payload:[payload]});return builder},
            insert(payload){if(table!=='preferences')return builder.upsert(payload);Object.assign(query,{op:'insert',payload:[payload]});return builder},update(payload){if(table!=='preferences')return builder.upsert(payload);Object.assign(query,{op:'update',payload:[payload]});return builder},
            delete(){query.op='delete';return builder},in(key,ids){query.ids=ids;return builder},
            then(resolve,reject){return window.qaDatabase(query).then(resolve,reject)}
          };return builder},
          channel(){const channel={on(type,filter,fn){if(filter.table==='articles')listeners.push(fn);return channel},subscribe(){return channel}};return channel},removeChannel:async()=>{}
        })};
      },family);
      await page.goto(origin);await page.locator('#securityIdentifier').fill(family);await page.locator('#securityPassword').fill('qa-only');await page.locator('#securitySubmit').click();
      await page.waitForFunction(()=>COURSES_FAMILY.isActive());
      // Le nom d'appareil n'intervient pas dans ces simulations de transport.
      await page.evaluate(()=>document.querySelector('#familyDeviceDialog')?.close());
      await loadCatalog(page);pages.push({page,family});return page;
    }
    const fa=await familyPage('qa-a'),fb=await familyPage('qa-a'),other=await familyPage('qa-b');
    await check('Famille : migration préserve tous les produits et les notes libres',async()=>{
      await fa.evaluate(()=>COURSES_FAMILY.pushList());
      assert.deepEqual(rowsByFamily.get('qa-a').map(x=>[x.id,x.nom,x.coche]),fixtureRows.map(x=>[x.id,x.nom,x.coche]));
      assert.ok(rowsByFamily.get('qa-a')[0].description.includes('Bio\n'));assert.equal(rowsByFamily.get('qa-a')[2].description,'À conserver');
    });
    await check('Famille : isolation des listes et anciens favoris non promus',async()=>{
      assert.equal(await other.evaluate(()=>COURSES_LIST.getQuantity('Carottes')),0);
      assert.equal(await fa.evaluate(()=>JSON.parse(localStorage.getItem('courses-external-usage-v1')).pain.manualCount||0),0);
    });
    await check('Famille : un ajout hors ligne survit à la reprise de session',async()=>{
      offline.add(fa);await fa.context().setOffline(true);
      await fa.locator('.catalog-mode[data-mode="products"]').click();
      await fa.locator('#productSearch').fill('Carottes');
      await fa.locator('.product[data-name="Carottes"] .badge').click();
      await fa.waitForFunction(()=>COURSES_LIST.getQuantity('Carottes')===2);
      await fa.evaluate(()=>COURSES_FAMILY.pushList());
      assert.equal(await fa.evaluate(()=>COURSES_LIST.getQuantity('Carottes')),2);
      offline.delete(fa);await fa.context().setOffline(false);
      await fa.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
      await fa.waitForTimeout(600);
      assert.equal(await fa.evaluate(()=>COURSES_LIST.getQuantity('Carottes')),2,'le pull distant ne doit pas écraser l’ajout local non transmis');
    });
    await check('Famille : deux appareils partagent un seul pot pour le même besoin',async()=>{
      await Promise.all([fa,fb].map(page=>page.evaluate(async()=>{
        await COURSES_LIST.ensureQuantity('Sauce tomate',1,{dish:'QA simultané'});
        await COURSES_LIST.tagDish('QA simultané',['Sauce tomate'],{needs:{'Sauce tomate':[200,'g']}});
      })));
      await Promise.all([fa,fb].map(page=>page.evaluate(()=>COURSES_FAMILY.pushList())));
      assert.equal(rowsByFamily.get('qa-a').filter(row=>row.nom==='Sauce tomate'&&!row.coche).length,1);
    });
    await check('Famille : deux recettes différentes conservent leurs besoins simultanés',async()=>{
      await Promise.all([[fa,'QA A',100],[fb,'QA B',80]].map(([page,dish,amount])=>page.evaluate(async({dish,amount})=>{
        await COURSES_LIST.ensureQuantity('Crème liquide',1,{dish});
        await COURSES_LIST.tagDish(dish,['Crème liquide'],{needs:{'Crème liquide':[amount,'ml']}});
      },{dish,amount})));
      await Promise.all([fa,fb].map(page=>page.evaluate(()=>COURSES_FAMILY.pushList())));
      const active=rowsByFamily.get('qa-a').filter(row=>row.nom==='Crème liquide'&&!row.coche);
      const needs=new Map(active.flatMap(item=>{const line=item.description.match(/^Besoins recettes v1 : (.*)$/m);return line?JSON.parse(line[1]).map(([dish,amount])=>[dish,amount]):[]}));
      assert.equal(needs.get('QA A'),100);assert.equal(needs.get('QA B'),80);assert.equal(active.length,1);
      for(const page of [fa,fb]){
        await page.reload();
        await page.locator('#securityIdentifier').fill('qa-a');
        await page.locator('#securityPassword').fill('qa-only');
        await page.locator('#securitySubmit').click();
        await page.waitForFunction(()=>COURSES_FAMILY.isActive());
        await page.evaluate(()=>document.querySelector('#familyDeviceDialog')?.close());
        await loadCatalog(page);
        await page.waitForFunction(()=>COURSES_LIST.recipeState('Crème liquide')?.needs['QA A']?.[0]===100&&COURSES_LIST.recipeState('Crème liquide')?.needs['QA B']?.[0]===80);
        const info=await page.evaluate(()=>COURSES_LIST.recipeState('Crème liquide'));
        assert.equal(info.count,1);assert.equal(info.needs['QA A'][0]+info.needs['QA B'][0],180);
        assert.deepEqual(info.links.sort(),['QA A','QA B']);
        await page.locator('.tab[data-view="list"]').click();
        const row=page.locator('#listItems .list-row[data-name="Crème liquide"]');
        await row.waitFor({state:'visible'});
        assert.equal(await row.count(),1);
        assert.equal(await row.locator('.list-qty').count(),0,'aucun compteur de plusieurs conditionnements');
        assert.match(await row.locator('.list-measured-quantity').innerText(),/200\s*ml|20\s*cl/);
      }
    });
    await check('A1 : préférence collective sauvegardée, récupérée et réinitialisée entre appareils',async()=>{
      const key='courses-dish-collective-overrides-v1';
      async function waitPreference(expected,change){
        let timer;
        const done=new Promise((resolve,reject)=>{
          timer=setTimeout(()=>reject(new Error('Préférence non reçue : '+expected)),15000);
          preferenceSaved=()=>{if(preferencesByFamily.get('qa-a')?.[key]===expected){clearTimeout(timer);preferenceSaved=null;resolve()}};
        });
        await change();preferenceSaved?.();await done;
      }
      await waitPreference(JSON.stringify({'Quiche lorraine':{Lardons:300}}),()=>fa.evaluate(()=>{COURSES_QUANTITIES.setRecipeNeeds('Quiche lorraine',{Lardons:300});window.dispatchEvent(new Event('pagehide'))}));
      async function reconnect(page){
        await page.reload();await page.locator('#securityIdentifier').fill('qa-a');await page.locator('#securityPassword').fill('qa-only');await page.locator('#securitySubmit').click();
        await page.waitForFunction(()=>COURSES_FAMILY.isActive());await page.evaluate(()=>document.querySelector('#familyDeviceDialog')?.close());await loadCatalog(page);
      }
      await reconnect(fb);assert.equal(await fb.evaluate(()=>COURSES_QUANTITIES.getNeed('Quiche lorraine','Lardons',7)),600);
      await waitPreference('{}',()=>fb.evaluate(()=>{COURSES_QUANTITIES.resetRecipeNeeds('Quiche lorraine');window.dispatchEvent(new Event('pagehide'))}));
      await reconnect(fa);assert.equal(await fa.evaluate(()=>COURSES_QUANTITIES.getNeed('Quiche lorraine','Lardons',6)),200);
      assert.equal(await other.evaluate(()=>COURSES_QUANTITIES.getNeed('Quiche lorraine','Lardons',6)),200);
    });
    await portionsAcrossDevices(fa,fb,'Famille simulée');
    await check('Hors ligne : shell, coffre local, liste et migration après rechargement',async()=>{
      const ctx=await context('allow'),page=await ctx.newPage();page.setDefaultTimeout(20000);
      await page.goto(origin+'/qa.html');await seedVault(page,'',seed);await unlock(page,origin);await loadCatalog(page);
      await page.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready});
      await page.waitForFunction(()=>navigator.serviceWorker.controller);
      await page.waitForFunction(()=>COURSES_LIST.recipeState('Carottes')?.needs.Curry?.[0]===300);
      const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('courses-external-demo-items-v2')));
      await ctx.setOffline(true);await page.reload();
      await page.locator('#securityPassword').fill('Local-QA-only-123');await page.locator('#securitySubmit').click();
      await page.waitForFunction(()=>!document.querySelector('#securityOverlay').classList.contains('is-visible'));
      assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('courses-external-demo-items-v2'))),before);
      assert.equal(await page.evaluate(()=>COURSES_LIST.getQuantity('Carottes')),1);
    });
  }finally{
    fs.writeFileSync(process.env.QA_REPORT||path.resolve(root,'../pr127-sync-results.json'),JSON.stringify(results,null,2));
    await Promise.all(contexts.map(ctx=>ctx.close()));await browser.close();await new Promise(resolve=>server.close(resolve));
  }
  if(results.some(result=>!result.pass))process.exitCode=1;
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
