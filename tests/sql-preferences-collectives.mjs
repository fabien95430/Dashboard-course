// Qualification PostgreSQL locale uniquement. Aucun accès Supabase.
// PGLITE_MODULE=/chemin/temporaire/node_modules/@electric-sql/pglite/dist/index.js node tests/sql-preferences-collectives.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite(),read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const migration=read('supabase/10-preferences-collectives.sql'),schema=read('supabase/01-famille.sql');
const key='courses-dish-collective-overrides-v1',a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
const q=(sql,args=[])=>db.query(sql,args);
try{
 await db.exec(`create role authenticated;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${a}'),('${b}');`);
 await db.exec(schema.match(/create table if not exists public\.preferences \([\s\S]*?\n\);/)[0]);
 await db.exec(`alter table public.preferences enable row level security;
 create policy prefs_famille on public.preferences for all to authenticated using (famille=auth.uid()) with check (famille=auth.uid());
 grant select,insert,update,delete on public.preferences to authenticated;`);
 const security=async()=>({policies:(await q("select * from pg_policies where tablename='preferences' order by policyname")).rows,
  rights:(await q("select grantee,privilege_type from information_schema.role_table_grants where table_name='preferences' order by grantee,privilege_type")).rows,
  rls:(await q("select relrowsecurity from pg_class where oid='public.preferences'::regclass")).rows});
 const before=await security();
 const initial={other:'conservé',[key]:JSON.stringify({'Quiche lorraine':{Lardons:300}})};
 await q('insert into public.preferences(famille,donnees) values($1,$2),($3,$4)',[a,JSON.stringify(initial),b,JSON.stringify({[key]:'{"Terrine de saumon":{"Saumon":700}}'})]);
 await db.exec(migration);await db.exec(migration);assert.deepEqual(await security(),before);
 await db.exec(`set role authenticated;set request.jwt.claim.sub='${a}';`);
 assert.equal((await q('select * from public.preferences')).rows.length,1);
 // Requête historique réellement utilisée : INSERT ... ON CONFLICT DO UPDATE.
 await q(`insert into public.preferences(famille,donnees) values($1,$2) on conflict(famille) do update set donnees=excluded.donnees`,[a,JSON.stringify({legacy:'v976'})]);
 let row=(await q('select donnees from public.preferences where famille=$1',[a])).rows[0].donnees;
 assert.equal(row[key],initial[key]);assert.equal(row.legacy,'v976');
 // Les deux formes explicites de reset restent possibles ; absence ne signifie pas reset.
 for(const reset of ['{}',{}]){
  await q('update public.preferences set donnees=$1 where famille=$2',[JSON.stringify({[key]:reset}),a]);
  row=(await q('select donnees from public.preferences')).rows[0].donnees;assert.deepEqual(row[key],reset);
 }
 // CAS : l'ancien JSON ne peut plus écraser une écriture intervenue après la lecture.
 const stale=JSON.stringify(row);
 await q('update public.preferences set donnees=$1 where famille=$2',[JSON.stringify({[key]:'{"Quiche lorraine":{"Lardons":400}}'}),a]);
 assert.equal((await q('update public.preferences set donnees=$1 where famille=$2 and donnees=$3::jsonb returning donnees',[stale,a,stale])).rows.length,0);
 assert.equal((await q('update public.preferences set donnees=$1 where famille=$2 returning donnees',[JSON.stringify({[key]:'{}'}),b])).rows.length,0);
 const preserved=(await q('select donnees from public.preferences')).rows[0].donnees;
 await db.exec('reset role');
 const other=(await q('select donnees from public.preferences where famille=$1',[b])).rows[0].donnees;
 assert.equal(JSON.parse(other[key])['Terrine de saumon'].Saumon,700);
 // Retour arrière : définitions seulement, aucune donnée supprimée ou restaurée arbitrairement.
 await db.exec('begin;drop trigger if exists preferences_collectives_preserve on public.preferences;drop function if exists public.preserve_collective_preferences();commit;');
 assert.deepEqual((await q('select donnees from public.preferences where famille=$1',[a])).rows[0].donnees,preserved);
 assert.deepEqual(await security(),before);
 console.log('PASS PostgreSQL local : migration réexécutée, upsert v976, resets, CAS, RLS, droits et retour arrière.');
}finally{await db.close()}
