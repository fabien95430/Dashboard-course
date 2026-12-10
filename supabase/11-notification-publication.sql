-- Notification « disponible dans le catalogue » envoyée une seule fois par demande famille.
alter table public.catalogue_perso add column if not exists publie_le timestamptz;
