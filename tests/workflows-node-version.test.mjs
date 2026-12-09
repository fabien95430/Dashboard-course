import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

// Tout workflow qui lance la validation doit préparer le même Node que validate.yml
// AVANT de la lancer : sinon un test passe en CI mais bloque les intégrations
// (ex. SDK Supabase sans WebSocket natif sous Node 20).
const dir=new URL('../.github/workflows/',import.meta.url);
const files=readdirSync(dir).filter(name=>name.endsWith('.yml'));

test('les workflows qui valident le dépôt utilisent Node 24 avant la validation',()=>{
  const checked=[];
  for(const file of files){
    const text=readFileSync(new URL(file,dir),'utf8');
    const validation=text.indexOf('scripts/validate_repo.sh');
    if(validation<0)continue;
    checked.push(file);
    const before=text.slice(0,validation);
    const setups=[...before.matchAll(/uses:\s*actions\/setup-node@v\d+[^\n]*\n(?:[ \t]+[^\n]*\n){0,4}?[ \t]+node-version:\s*'?(\d+)'?/g)];
    assert.ok(setups.length,file+' : setup-node manquant avant validate_repo.sh');
    assert.equal(setups.at(-1)[1],'24',file+' : Node 24 attendu avant validate_repo.sh');
  }
  assert.ok(checked.includes('validate.yml')&&checked.includes('integrate-dish-openai.yml'),'workflows de validation détectés');
});

