-- =====================================================================
-- Mes courses — version famille : AJOUT n°9 — préférences en temps réel
-- À coller une seule fois dans : SQL Editor > New query > Run (après 08-notifications.sql).
-- Voir docs/VERSION_FAMILLE.md, « Préférences du compte ».
--
-- Les préférences d'affichage d'un foyer (tri de Ma liste, ouverture, catalogue, favoris) sont
-- déjà rangées dans public.preferences. Cet ajout les publie en temps réel : un changement fait
-- sur un téléphone s'applique aussitôt sur les autres téléphones du même foyer.
-- Aucune nouvelle table ni nouveau droit : la règle RLS prefs_famille (famille = auth.uid())
-- limite toujours chaque foyer à sa propre ligne, y compris pour le temps réel.
-- =====================================================================
do $$ begin
  alter publication supabase_realtime add table public.preferences;
exception when duplicate_object then null; end $$;
