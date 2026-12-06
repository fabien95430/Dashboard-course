const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const version=Number(source.match(/courses-app-v(\d+)-/)[1]);
const bootstrap=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
let next=false,broken=false;
let legacy=null;
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(name==='qa.html'){res.setHeader('Content-Type','text/html');return res.end('<title>QA</title><script>window.COURSES_APP_READY=true;</script><script>'+bootstrap+'</script>')}
  if(broken&&name==='js/catalog/catalog.js'){res.writeHead(503);return res.end()}
  if(legacy&&!next&&legacy.has(name)){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'application/octet-stream');return res.end(legacy.get(name))}
  const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
  let data=fs.readFileSync(file);
  if(next&&!legacy&&name==='sw.js')data=Buffer.from(data.toString().replace('courses-app-v'+version+'-','courses-app-v'+(version+1)+'-'));
  if(next&&!legacy&&name==='index.html')data=Buffer.from(data.toString().replaceAll('page-version">v'+version,'page-version">v'+(version+1)));
  if(next&&!legacy&&name==='js/catalog/dish-local-images.js')data=Buffer.from(data.toString().replace("APP_VERSION='v"+version,"APP_VERSION='v"+(version+1)));
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'application/octet-stream');res.end(data);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const context=await browser.newContext(),origin='http://127.0.0.1:'+server.address().port;let page=await context.newPage();
    await page.goto(origin+'/qa.html');
    await page.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;localStorage.setItem('qa-sentinel','preserved')});
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    next=true;broken=true;
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();const worker=r.installing;if(worker)await new Promise(resolve=>{worker.addEventListener('statechange',()=>{if(worker.state==='redundant')resolve()})})});
    const read=()=>page.evaluate(async()=> (await (await fetch('./index.html')).text()).match(/page-version">v(\d+)/)[1]);
    assert.equal(await read(),String(version));
    await context.setOffline(true);assert.equal(await read(),String(version));
    assert.equal(await page.evaluate(()=>localStorage.getItem('qa-sentinel')),'preserved');
    const shell=JSON.parse(source.match(/const SHELL=(\[[^\n]+\]);/)[1]);
    assert.ok(await page.evaluate(async urls=>(await Promise.all(urls.map(async url=>{const response=await fetch(url);await response.arrayBuffer();return response.ok}))).every(Boolean),shell));
    broken=false;await context.setOffline(false);
    await page.waitForFunction(async v=>(await caches.keys()).includes('courses-app-v'+v+'-r1'),version+1);
    await page.waitForFunction(async v=>(await (await fetch('./index.html')).text()).match(/page-version">v(\d+)/)?.[1]===String(v),version+1);
    for(let i=0;i<100&&await read()!==String(version+1);i++)await page.waitForTimeout(100);
    assert.equal(await read(),String(version+1));
    await context.setOffline(true);assert.equal(await read(),String(version+1));
    console.log('PASS : interruption, ancien shell hors ligne, données conservées et récupération réseau');
    await context.close();
    for(const ref of ['1272307cb72393fc0cdfe1ce7acf609389da2f78','f196bb5dc6833b8bdf7b599e56a4e4a6ad7965f1']){
      const readGit=file=>execFileSync('git',['show',ref+':'+file],{cwd:root,maxBuffer:5000000});
      legacy=new Map([['sw.js',readGit('sw.js')],['index.html',readGit('index.html')]]);
      const oldShell=JSON.parse(legacy.get('sw.js').toString().match(/const SHELL=(\[[^\n]+\]);/)[1]);
      for(const src of oldShell){const name=src.split('?')[0].replace(/^\.\//,'');if(/\.(js|css)$/.test(name))legacy.set(name,readGit(name))}
      next=false;broken=false;
      const ctx=await browser.newContext({viewport:{width:402,height:874}});
      await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
      const tab=await ctx.newPage();await tab.goto(origin+'/qa.html');
      await tab.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;localStorage.setItem('qa-sentinel','preserved')});
      await tab.waitForFunction(()=>navigator.serviceWorker.controller);
      const oldPage=await ctx.newPage();await oldPage.goto(origin+'/qa.html');
      next=true;broken=true;
      await tab.evaluate(async()=>{await fetch('./index.html')});
      await tab.goto(origin+'/index.html');
      await ctx.setOffline(true);await tab.reload();
      assert.equal(await tab.evaluate(()=>localStorage.getItem('qa-sentinel')),'preserved');
      broken=false;await ctx.setOffline(false);
      // Aucun update(), reload(), effacement ou clic après le retour du réseau.
      for(let i=0;i<200;i++){
        if(await tab.evaluate(v=>window.COURSES_APP_READY===true&&document.querySelector('.page-version')?.textContent==='v'+v,version).catch(()=>false))break;
        await tab.waitForTimeout(100);
      }
      assert.equal(await tab.evaluate(()=>window.COURSES_APP_READY),true,'récupération automatique '+ref);
      assert.equal(await tab.locator('.page-version').first().textContent(),'v'+version);
      assert.equal(await tab.evaluate(()=>localStorage.getItem('qa-sentinel')),'preserved');
      await ctx.setOffline(true);
      for(const src of oldShell.filter(src=>/\.(js|css)\?/.test(src))){
        const result=await oldPage.evaluate(async src=>{const r=await fetch(src);return {ok:r.ok,text:await r.text()}},src);
        assert.equal(result.ok,true,src);
        assert.equal(result.text.replace(/\r\n/g,'\n'),legacy.get(src.split('?')[0].slice(2)).toString().replace(/\r\n/g,'\n'),'révision de la page ancienne : '+src);
      }
      console.log('PASS : migration '+ref.slice(0,7)+', récupération automatique et anciennes pages hors ligne');
      await ctx.close();
    }
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
