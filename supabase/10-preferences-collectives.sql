-- Mes Courses v979 : conserver la préférence ignorée des clients v976/v977.
-- À installer AVANT la publication v979, uniquement après autorisation.
-- Aucune ligne modifiée, aucune politique RLS ni aucun droit existant changé.
-- Installation, sauvegarde et retour arrière : docs/PREFERENCES_COLLECTIVES.md.
begin;

create or replace function public.preserve_collective_preferences()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  -- Absence = ancien client, et non une demande de réinitialisation.
  -- Une clé explicitement présente avec "{}" (ou {}) reste acceptée.
  if old.donnees ? 'courses-dish-collective-overrides-v1'
     and not (new.donnees ? 'courses-dish-collective-overrides-v1') then
    new.donnees := jsonb_set(
      new.donnees,
      array['courses-dish-collective-overrides-v1'],
      old.donnees -> 'courses-dish-collective-overrides-v1',
      true
    );
  end if;
  return new;
end;
$$;

drop trigger if exists preferences_collectives_preserve on public.preferences;
create trigger preferences_collectives_preserve
before update of donnees on public.preferences
for each row execute function public.preserve_collective_preferences();

commit;

-- Retour arrière (ne supprime AUCUNE donnée, mais réexpose aux anciens clients) :
-- begin;
-- drop trigger if exists preferences_collectives_preserve on public.preferences;
-- drop function if exists public.preserve_collective_preferences();
-- commit;
