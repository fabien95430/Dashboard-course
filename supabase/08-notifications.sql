-- =====================================================================
-- Mes courses — version famille : AJOUT n°8 — notifications des demandes
-- À coller une seule fois dans : SQL Editor > New query > Run
-- (après 07-bureau.sql), puis redéployer la fonction Edge « notifier ».
-- Voir docs/VERSION_FAMILLE.md, « Notifications des demandes ».
--
-- Famille (fonction Edge « notifier », clé Web Push des familles) :
--   demande ou retour envoyé  → tous les téléphones du foyer (« Demande envoyée »…)
--   demande intégrée/refusée  → tous les téléphones du foyer
--   idée/correction publiée ou refusée → tous les téléphones du foyer
-- Administrateur (workflow GitHub « notify-courses », clé Web Push de l'admin) :
--   nouvelle demande, idée ou correction → les iPhone admin enregistrés ici.
-- Les familles ne touchent jamais Home Assistant ; la clé privée de l'admin
-- reste dans les secrets GitHub, le jeton GitHub dans le coffre Supabase (Vault).
-- =====================================================================

-- ---------- 1. Téléphone qui a envoyé la demande (nom saisi à la connexion) ----------
alter table public.catalogue_perso
  add column if not exists appareil uuid references public.appareils(id) on delete set null;
alter table public.retours
  add column if not exists appareil uuid references public.appareils(id) on delete set null;

-- Un téléphone d'un autre foyer (ou inconnu) n'est jamais retenu.
create or replace function public.appareil_du_foyer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.appareil is not null and not exists (
    select 1 from public.appareils a where a.id = new.appareil and a.famille = new.famille
  ) then
    new.appareil := null;
  end if;
  return new;
end; $$;
revoke all on function public.appareil_du_foyer() from public, anon, authenticated;

drop trigger if exists catalogue_perso_appareil on public.catalogue_perso;
create trigger catalogue_perso_appareil before insert or update of appareil on public.catalogue_perso
  for each row execute function public.appareil_du_foyer();
drop trigger if exists retours_appareil on public.retours;
create trigger retours_appareil before insert or update of appareil on public.retours
  for each row execute function public.appareil_du_foyer();

-- ---------- 2. iPhone de l'administrateur (abonnement Web Push de sa clé à lui) ----------
create table if not exists public.abonnements_admin (
  id         uuid primary key default gen_random_uuid(),
  admin      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint   text not null unique check (endpoint like 'https://%' and char_length(endpoint) <= 1500),
  p256dh     text not null check (char_length(p256dh) between 32 and 200),
  auth       text not null check (char_length(auth) between 10 and 100),
  public_key text not null check (char_length(public_key) between 80 and 200),
  cree_le    timestamptz not null default now()
);
alter table public.abonnements_admin enable row level security;
drop policy if exists abonnements_admin_proprietaire on public.abonnements_admin;
create policy abonnements_admin_proprietaire on public.abonnements_admin
  for all to authenticated
  using (public.is_admin() and admin = auth.uid())
  with check (public.is_admin() and admin = auth.uid());
grant select, insert, update, delete on public.abonnements_admin to authenticated;

-- ---------- 3. Prévenir l'administrateur (relais GitHub → workflow notify-courses) ----------
create extension if not exists pg_net;

create or replace function public.nom_famille(famille_id uuid)
returns text language sql stable security definer set search_path = public, auth as $$
  select coalesce(nullif(initcap(split_part(u.email, '@', 1)), ''), 'Famille')
  from auth.users u where u.id = famille_id
$$;
revoke all on function public.nom_famille(uuid) from public, anon, authenticated;

create or replace function public.prevenir_admin(titre text, corps text, repere text)
returns void language plpgsql security definer set search_path = public as $$
declare
  jeton text;
  cibles jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'publicKey', s.public_key)), '[]'::jsonb)
    into cibles
    from (select * from public.abonnements_admin order by cree_le desc limit 12) s;
  if jsonb_array_length(cibles) = 0 then return; end if;
  select decrypted_secret into jeton from vault.decrypted_secrets where name = 'github_bureau' limit 1;
  if jeton is null then return; end if;
  perform net.http_post(
    url := 'https://api.github.com/repos/fabien95430/Dashboard-course/dispatches',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || jeton,
      'Accept', 'application/vnd.github+json',
      'X-GitHub-Api-Version', '2022-11-28',
      'User-Agent', 'courses-notifications',
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object('event_type', 'courses_notification_event', 'client_payload', jsonb_build_object(
      'kind', 'family_request',
      'title', left(titre, 80),
      'body', left(corps, 120),
      'request_id', left(repere, 100),
      'push_subscriptions', cibles::text
    ))
  );
end; $$;
revoke all on function public.prevenir_admin(text, text, text) from public, anon, authenticated;

-- ---------- 4. Déclencheurs → fonction « notifier » (familles) et relais admin ----------
create or replace function public.notifier_famille()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  adresse constant text := 'https://tbzcvyxvoxburuuoodvh.supabase.co/functions/v1/notifier';
  entete constant jsonb := '{"Content-Type":"application/json"}'::jsonb;
  qui text;
begin
  if tg_table_name = 'articles' then
    perform net.http_post(url := adresse, headers := entete,
      body := jsonb_build_object('type','article','id',new.id));

  elsif tg_table_name = 'catalogue_perso' and tg_op = 'INSERT' then
    perform net.http_post(url := adresse, headers := entete,
      body := jsonb_build_object('type','demande_envoyee','id',new.id));
    qui := public.nom_famille(new.famille);
    perform public.prevenir_admin(
      'Nouvelle demande de Famille ' || qui,
      'Ajout d’un ' || case when new.type = 'plat' then 'plat' else 'produit' end || ' : ' || new.nom,
      'demande-' || new.id);

  elsif tg_table_name = 'catalogue_perso'
        and new.statut in ('integre','refuse') and old.statut is distinct from new.statut then
    perform net.http_post(url := adresse, headers := entete,
      body := jsonb_build_object('type','demande','id',new.id));

  elsif tg_table_name = 'retours' and tg_op = 'INSERT' then
    perform net.http_post(url := adresse, headers := entete,
      body := jsonb_build_object('type','retour_envoye','id',new.id));
    qui := public.nom_famille(new.famille);
    perform public.prevenir_admin(
      case when new.type = 'correction' then 'Nouvelle correction' else 'Nouvelle idée' end
        || ' de Famille ' || qui,
      left(regexp_replace(new.message, '\s+', ' ', 'g'), 110),
      'retour-' || new.id);

  elsif tg_table_name = 'retours'
        and new.etape in ('publie','refuse') and old.etape is distinct from new.etape then
    perform net.http_post(url := adresse, headers := entete,
      body := jsonb_build_object('type','retour_traite','id',new.id));
  end if;
  return new;
end; $$;
revoke all on function public.notifier_famille() from public, anon, authenticated;

drop trigger if exists catalogue_perso_notifier on public.catalogue_perso;
create trigger catalogue_perso_notifier after insert or update on public.catalogue_perso
  for each row execute function public.notifier_famille();

drop trigger if exists retours_notifier on public.retours;
create trigger retours_notifier after insert or update of etape on public.retours
  for each row execute function public.notifier_famille();
