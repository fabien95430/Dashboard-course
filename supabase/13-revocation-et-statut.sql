-- =====================================================================
-- Mes courses — version famille : AJOUT n°13
-- Déconnexion d'un téléphone appliquée par le serveur + statut des demandes protégé.
-- À coller une seule fois dans : SQL Editor > New query > Run
-- (les scripts 01 à 12 doivent déjà avoir été exécutés)
-- =====================================================================

-- ---------- 1. Un téléphone déconnecté perd sa session ----------
-- Tous les téléphones d'un foyer partagent un compte : chacun retient ici sa propre session.
alter table public.appareils add column if not exists session_id uuid;

create or replace function public.retient_session()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Valeur toujours choisie par le serveur, jamais par le téléphone.
  new.session_id := case when tg_op = 'UPDATE' then old.session_id end;
  if new.famille = auth.uid() then
    new.session_id := coalesce(nullif(auth.jwt() ->> 'session_id', '')::uuid, new.session_id);
  end if;
  return new;
end; $$;
drop trigger if exists appareils_session on public.appareils;
create trigger appareils_session before insert or update on public.appareils
  for each row execute function public.retient_session();

-- La session fermée ne se renouvelle plus : l'accès s'arrête au plus tard à la fin du jeton en cours (1 h).
create or replace function public.ferme_session()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.session_id is not null and (tg_op = 'DELETE' or (new.revoque and not old.revoque)) then
    delete from auth.sessions where id = old.session_id and user_id = old.famille;
  end if;
  return null;
end; $$;
revoke all on function public.ferme_session() from public, anon, authenticated;
drop trigger if exists appareils_ferme_session on public.appareils;
create trigger appareils_ferme_session after update or delete on public.appareils
  for each row execute function public.ferme_session();

-- ---------- 2. Une demande de famille commence toujours « en attente » ----------
create or replace function public.statut_initial()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.statut := 'en_attente';
    new.traite_le := null;
    new.publie_le := null;
  end if;
  return new;
end; $$;
drop trigger if exists catalogue_perso_statut_initial on public.catalogue_perso;
create trigger catalogue_perso_statut_initial before insert on public.catalogue_perso
  for each row execute function public.statut_initial();
