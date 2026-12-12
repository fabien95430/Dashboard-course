# Installation de la protection des préférences collectives — v979

**Migration installée le 9 décembre 2026 sur le projet Supabase `courses-famille`, après sauvegarde (schéma privé `sauvegarde_v979`) et validation. Ne pas la réexécuter : elle est réexécutable sans effet, mais inutile. Le déclencheur est conservé définitivement.**

Numérotée `10-` depuis l’intégration de `09-preferences.sql` (préférences du foyer en temps réel, v977) : elle s’applique après ce fichier, et les deux sont indépendants (le temps réel ne fait que publier les lignes que le déclencheur protège).

Fichier : [`supabase/10-preferences-collectives.sql`](../supabase/10-preferences-collectives.sql).

## Portée

La migration ajoute uniquement la fonction `public.preserve_collective_preferences()` et le trigger `preferences_collectives_preserve`, exécuté avant une mise à jour de `public.preferences.donnees`. Si l’ancienne ligne possède `courses-dish-collective-overrides-v1` et que l’envoi omet cette clé, le trigger la recopie. L’`upsert` v976 continue à fonctionner pour les autres préférences.

Aucune table, colonne, donnée, politique RLS ou permission existante n’est modifiée. La migration est transactionnelle et réexécutable. Une clé explicitement présente avec la chaîne `"{}"` (format de l’application) ou l’objet JSON `{}` reste une réinitialisation autorisée. Un JSON global vide omettant la clé n’est pas un reset collectif.

Cette protection contre les clients ignorant la clé complète le CAS de v979 : le nouveau client lit la ligne, fusionne les recettes depuis la base connue, puis effectue `UPDATE ... WHERE famille = utilisateur AND maj_le = date_lue RETURNING donnees` (depuis v1007 : `maj_le` est remise à jour par le déclencheur `touch_maj_le` à chaque écriture, v976 comprise ; l’ancien prédicat `donnees = JSON_lu` recopiait tout le JSON dans l’adresse de la requête et dépassait la taille admise au-delà d’environ 16 Ko). Une réponse vide signifie collision : nouvelle lecture et nouvelle fusion, au maximum quatre tentatives par envoi. Une première insertion concurrente est reprise sur le code PostgreSQL `23505`. Il n’y a pas d’`upsert` inconditionnel de préférences dans v979.

## Installation, après autorisation

1. Vérifier la révision à livrer et que la table `public.preferences` provient de `01-famille.sql`. Prévoir un compte famille de qualification isolé. Ne pas utiliser les courses personnelles pour les essais.
2. Sauvegarder la table et ses définitions, ainsi que l’état des politiques et droits. Par exemple, depuis une machine autorisée disposant de `pg_dump`, avec la connexion fournie hors dépôt :

   ```sh
   pg_dump "$SUPABASE_DB_URL" --table=public.preferences --file=preferences-avant-v979.sql
   ```

   Conserver ce fichier dans un emplacement privé : il contient des préférences de familles. Ne pas le committer.
3. Dans l’éditeur SQL Supabase du bon projet, exécuter **le fichier entier** `10-preferences-collectives.sql`. Son bloc `begin/commit` remplace ses propres définitions sans changer les lignes.
4. Contrôler l’installation et comparer les politiques/droits à l’état sauvegardé :

   ```sql
   select tgname, pg_get_triggerdef(oid)
   from pg_trigger
   where tgrelid = 'public.preferences'::regclass
     and tgname = 'preferences_collectives_preserve';

   select * from pg_policies
   where schemaname = 'public' and tablename = 'preferences';

   select grantee, privilege_type
   from information_schema.role_table_grants
   where table_schema = 'public' and table_name = 'preferences';
   ```

5. Sur le compte isolé, vérifier un envoi tardif v976, deux modifications de recettes différentes, une collision, un reset et la séparation de deux familles. Le client v979 utilise les droits `SELECT`, `INSERT`, `UPDATE` déjà accordés à `authenticated` et la politique `famille = auth.uid()` existante.
6. Autoriser seulement ensuite la publication de v979. **Sans le trigger, un appareil v976 peut encore retirer la clé après une écriture v979 correcte.** Ne pas retirer la protection sous prétexte que les appareils actuellement visibles sont à jour : un appareil hors ligne peut revenir plus tard.

## Hors ligne, conflits et préversions

Le journal local `courses-family-collective-sync-v1:<identifiant famille>` conserve la base connue, la proposition locale, la copie distante et les conflits. Il ne contient aucun jeton ni secret. Il reste sur l’appareil après changement de famille pour ne pas supprimer un travail non envoyé ; il n’est jamais envoyé dans une autre famille.

Les modifications faites dans l’éditeur sont journalisées immédiatement. Après une coupure et un rechargement, la récupération distante conserve les opérations locales. Deux changements incompatibles du même plat ne sont pas arbitrés silencieusement : la proposition locale reste dans le journal et l’éditeur, la version distante reste sur le serveur, et le centre d’erreurs signale la recette. Vérifier puis enregistrer de nouveau la recette confirme le choix local ; réinitialiser confirme explicitement le retrait de sa personnalisation.

Lorsqu’une préversion ne possède aucune base attestée, sa copie locale différente, y compris `{}`, est conservée en conflit plutôt que considérée automatiquement comme plus récente. Une absence de clé n’est jamais interprétée comme un reset. Les données déjà effacées avant la migration ne peuvent pas être reconstituées par le trigger : utiliser les sauvegardes et copies locales, sans restauration globale aveugle.

La compatibilité garantie ici concerne v976/v977 qui ignorent la clé, et v979 qui utilise le CAS. **v978 est une préversion non publiée sur main et ses écritures complètes incluant la clé ne sont pas atomiques.** Si un appareil v978 a été utilisé sur une liste de production, le faire passer à v979 en conservant sa copie locale avant d’autoriser ses envois ; le trigger d’omission seul ne protège pas contre une valeur explicitement transmise mais périmée par v978. Il en va de même des actions de riz déjà préparées par une préversion : elles ne sont ni renommées ni supprimées automatiquement.

## Retour arrière

Un retour à l’application v976 peut **conserver le trigger** : c’est l’option recommandée pour protéger les personnalisations stockées. Le trigger n’impose aucune nouvelle API au client v976.

Si sa suppression est nécessaire, suspendre d’abord les écritures concernées, sauvegarder l’état actuel et les journaux locaux non acquittés, puis exécuter après autorisation :

```sql
begin;
drop trigger if exists preferences_collectives_preserve on public.preferences;
drop function if exists public.preserve_collective_preferences();
commit;
```

Cette suppression ne supprime ni ne réécrit aucune préférence. Elle rétablit cependant le risque d’effacement par les anciens clients. Ne pas écraser toute la table avec une ancienne sauvegarde : cela supprimerait les changements postérieurs. Toute récupération doit comparer les recettes concernées à l’état courant. Le fichier 09 peut être réappliqué ensuite.

## Qualification effectuée hors production

- Tests Node : fusion à trois entrées, CAS simultanés, envoi v976 entre lecture et écriture, conflit sur une même recette, reset, retour hors ligne/rechargement, édition pendant une requête, changement de famille et isolation.
- SDK Supabase embarqué exécuté avec un transport local simulé : vérification du filtre JSON et de la famille dans le PATCH.
- `tests/sql-preferences-collectives.mjs` : PostgreSQL local PGlite, migration exécutée deux fois sur une table de qualification, `INSERT ... ON CONFLICT DO UPDATE` v976, resets, CAS périmé, RLS, droits et retour arrière. Aucun appel Supabase.

Pour rejouer cette dernière qualification, installer PGlite **hors dépôt**, puis indiquer son module :

```sh
npm install --prefix /tmp/mes-courses-sql --no-audit --no-fund @electric-sql/pglite
PGLITE_MODULE=/tmp/mes-courses-sql/node_modules/@electric-sql/pglite/dist/index.js node tests/sql-preferences-collectives.mjs
```

Cette dépendance sert uniquement à la qualification locale ; elle n’est ni chargée par l’application ni ajoutée à ses dépendances.
