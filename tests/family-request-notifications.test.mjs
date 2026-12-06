import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('notifications des demandes : déclencheurs famille et relais admin, sans clé dans le SQL',()=>{
  const sql=read('supabase/08-notifications.sql');
  assert.match(sql,/after insert or update on public\.catalogue_perso/);
  assert.match(sql,/after insert or update of etape on public\.retours/);
  for(const type of ['demande_envoyee','demande','retour_envoye','retour_traite','article'])
    assert.match(sql,new RegExp("'type','"+type+"'"));
  assert.match(sql,/new\.statut in \('integre','refuse'\)/);
  assert.match(sql,/new\.etape in \('publie','refuse'\)/);
  // Admin : workflow notify-courses avec le jeton du coffre, abonnements lisibles par l'admin seul.
  assert.match(sql,/event_type', 'courses_notification_event'/);
  assert.match(sql,/vault\.decrypted_secrets where name = 'github_bureau'/);
  assert.match(sql,/using \(public\.is_admin\(\) and admin = auth\.uid\(\)\)/);
  assert.match(sql,/'Nouvelle demande de Famille '/);
  // Le téléphone émetteur doit appartenir au foyer.
  assert.match(sql,/a\.id = new\.appareil and a\.famille = new\.famille/);
  assert.doesNotMatch(sql,/service_role|sb_secret_|ghp_|github_pat_/);
});

test('notifications des demandes : textes validés côté foyer',()=>{
  const fn=read('supabase/functions/notifier/index.ts');
  assert.match(fn,/'Demande envoyée'/);
  assert.match(fn,/a demandé l’ajout d’un /);
  assert.match(fn,/'Demande non retenue'/);
  assert.match(fn,/arrive bientôt dans l’application\./);
  assert.match(fn,/'Merci pour votre proposition\.'/);
  assert.match(fn,/' en ligne' : ' non retenue'/);
  assert.match(fn,/from\('appareils'\)\.select\('nom'\)\.eq\('id', appareil\)\.eq\('famille', famille\)/);
});

test('notifications des demandes : téléphone émetteur noté, abonnement admin recopié sans Home Assistant côté famille',()=>{
  const service=read('js/family/family-service.js');
  assert.match(service,/donnees:\{localId:String\(item\.id\)\},appareil:device\?\.id\|\|null/);
  assert.match(service,/from\('retours'\)\.insert\(\{type:kind,message:text,contexte:extra,appareil:device\?\.id\|\|null\}\)/);
  assert.match(service,/from\('abonnements_admin'\)\.upsert/);
  assert.match(service,/void adminSyncSubscription\(db\)/);
  assert.match(read('js/core/courses-notifications.js'),/adminForgetSubscription\?\.\(subscription\.endpoint\)/);
});

test('notifications des demandes : le workflow admin reçoit titre et texte par variables d’environnement',()=>{
  const workflow=read('.github/workflows/notify-courses.yml');
  assert.match(workflow,/COURSES_PUSH_TITLE: \$\{\{ github\.event\.client_payload\.title \}\}/);
  assert.match(workflow,/COURSES_PUSH_BODY: \$\{\{ github\.event\.client_payload\.body \}\}/);
  assert.doesNotMatch(workflow,/run:[^\n]*client_payload\.(title|body)/);
  const script=read('scripts/send_web_push.mjs');
  assert.match(script,/eventKind==='family_request'&&familyTitle/);
});
