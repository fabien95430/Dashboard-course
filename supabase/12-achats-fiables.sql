-- =====================================================================
-- Mes courses — version famille : AJOUT n°12
-- Achats fiables : un article coché ne quitte plus la liste sans son achat.
-- À coller une seule fois dans : SQL Editor > New query > Run
-- (les scripts 01 à 11 doivent déjà avoir été exécutés)
-- =====================================================================

-- ---------- 1. Achats : identifiant fourni par le téléphone, quantité affichée ----------
-- Le téléphone choisit l'identifiant de chaque coché (achats.id) : un renvoi après une coupure
-- est ignoré (insert … on conflict do nothing), jamais compté deux fois.
-- `montant` garde la quantité affichée dans Ma liste (« 40 cl », « 1,25 kg ») pour les tickets.
alter table public.achats add column if not exists montant text;

-- ---------- 2. Achats non enregistrés (écran admin « Familles › Erreurs ») ----------
-- Une ligne par coché qui n'a pas pu être enregistré du premier coup (mémoire du téléphone
-- pleine, refus du serveur). `resolu_le` est rempli quand l'achat a fini par arriver.
-- Une simple attente de réseau n'est pas une erreur et n'est pas notée ici.
create table if not exists public.erreurs_achats (
  id        uuid primary key,
  famille   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  appareil  uuid references public.appareils(id) on delete set null,
  nom       text not null,
  raison    text not null check (raison in ('memoire','serveur')),
  detail    text,
  coche_le  timestamptz not null,
  essais    integer not null default 1,
  resolu_le timestamptz,
  cree_le   timestamptz not null default now()
);
create index if not exists erreurs_achats_famille_idx on public.erreurs_achats(famille, coche_le desc);
alter table public.erreurs_achats enable row level security;

drop policy if exists erreurs_achats_famille_ajouter on public.erreurs_achats;
create policy erreurs_achats_famille_ajouter on public.erreurs_achats
  for insert to authenticated with check (famille = auth.uid());
drop policy if exists erreurs_achats_famille_maj on public.erreurs_achats;
create policy erreurs_achats_famille_maj on public.erreurs_achats
  for update to authenticated using (famille = auth.uid()) with check (famille = auth.uid());
drop policy if exists erreurs_achats_lire on public.erreurs_achats;
create policy erreurs_achats_lire on public.erreurs_achats
  for select to authenticated using (famille = auth.uid() or public.is_admin());
-- pas de suppression par les familles

grant select, insert, update on public.erreurs_achats to authenticated;

-- Nouvelles erreurs en direct dans l'écran admin
do $$ begin
  alter publication supabase_realtime add table public.erreurs_achats;
exception when duplicate_object then null; end $$;
