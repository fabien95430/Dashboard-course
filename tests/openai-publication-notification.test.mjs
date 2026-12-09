import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../scripts/send_web_push.mjs',import.meta.url),'utf8');

test('un blocage de publication est distingué d un échec de génération OpenAI',()=>{
  assert.match(source,/const publicationBlocked=!success&&!deleteProduct&&stage==='deployment'/);
  assert.ok(source.includes("publicationBlocked?'Publication bloquée':deleteProduct?'Suppression échouée':'Intégration échouée'"));
  assert.ok(source.includes('`« ${itemName} » est prêt, mais sa publication a été bloquée.`'));
});

test('un crédit OpenAI épuisé est annoncé tel quel dans la notification d échec',()=>{
  assert.match(source,/const openAiCreditExhausted=\/credit_balance_exhausted\|insufficient_quota\/\.test\(rawError\);/);
  assert.ok(source.includes("const failureStageLabel=openAiCreditExhausted?'Crédit OpenAI épuisé':{"));
});
