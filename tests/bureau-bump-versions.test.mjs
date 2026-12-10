import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {cpSync,mkdtempSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

const ROOT=fileURLToPath(new URL('..',import.meta.url));

// Publication « Valider » du Bureau : bump_versions doit fonctionner de bout en bout
// (régression : appel de bump_common_versions sans catalog_quantities_asset → TypeError).
test('Bureau : bump_versions incrémente la version sans erreur et garde catalog-quantities.js cohérent',()=>{
  const copy=mkdtempSync(join(tmpdir(),'bureau-bump-'));
  try{
    // Pas de git ici : la suite tourne aussi dans la copie de scripts/check_integration_bump.py.
    const rootFiles=readdirSync(ROOT).filter(name=>/\.(html|js)$/.test(name));
    for(const name of [...rootFiles,'js','css','scripts'])cpSync(join(ROOT,name),join(copy,name),{recursive:true});
    const read=file=>readFileSync(join(copy,file),'utf8');
    const before=Number(read('js/catalog/dish-local-images.js').match(/const APP_VERSION='v(\d+)'/)[1]);
    const out=execFileSync('python3',['-I','-c',
      'import sys; sys.path.insert(0, sys.argv[1]); import bureau_agent; print(bureau_agent.bump_versions([]))',
      join(copy,'scripts')],{cwd:copy}).toString().trim();
    const v=before+1;
    assert.equal(Number(out),v);
    assert.match(read('js/catalog/dish-local-images.js'),new RegExp(`const APP_VERSION='v${v}'`));
    assert.match(read('sw.js'),new RegExp(`const CACHE='courses-app-v${v}-r1'`));
    const index=read('index.html');
    assert.ok(index.includes(`<script src="./js/catalog/catalog-quantities.js?v=${v}" data-catalog-quantities="script">`));
    assert.ok(read('js/catalog/catalog.js').includes(`./js/catalog/catalog-quantities.js?v=${v}`));
    assert.ok(read('sw.js').includes(`./js/catalog/catalog-quantities.js?v=${v}`));
  }finally{
    rmSync(copy,{recursive:true,force:true});
  }
});
