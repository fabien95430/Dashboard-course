# Version famille

Les foyers de la famille utilisent la même application (GitHub Pages) avec leur propre liste, synchronisée en temps réel entre leurs téléphones via Supabase. Le compte administrateur reste indépendant de Supabase : coffre local chiffré + Home Assistant, comme avant.

## Connexion

- Écran d’accueil unique « Accès privé » : **Identifiant** puis **Mot de passe**. L’identifiant est mémorisé sur l’appareil.
- `admin` → version administrateur (coffre local, Home Assistant). Première connexion sur un appareil : mot de passe du compte administrateur Supabase, vérifié une fois en ligne ; il ouvre le coffre tant que Home Assistant n'est pas connecté.
- Home Assistant se connecte depuis Réglages › Connexion Home Assistant. Au retour, le même popup demande le **mot de passe du coffre** (saisi deux fois, différent de celui de Supabase) : il remplace le mot de passe Supabase à l'ouverture de l'appli et ne quitte jamais l'appareil. Le mot de passe Supabase reste rangé dans le coffre pour Familles et Bureau. Un coffre déjà connecté à Home Assistant mais encore ouvert par le mot de passe Supabase affiche cette étape à l'ouverture du popup.
- Mot de passe Supabase changé : coffre encore ouvert par lui → appareil déconnecté ; coffre à mot de passe propre → l'appareil reste connecté, seul l'accès Supabase rangé est oublié (Familles le redemande).
- Tout autre identifiant → compte famille Supabase (`<identifiant>@famille.invalid`). Une fois connecté, plus de mot de passe ni de verrouillage.
- Au premier lancement, chaque téléphone famille reçoit un nom (« Cet appareil »).

## Ce que voit une famille

- Sa liste (partagée entre ses téléphones), Catalogue, Plats.
- Réglages › **Compte** : Appareils connectés, en lecture seule. Seul l’administrateur peut déconnecter un téléphone.
- Réglages › **Préférences** : Affichage et liste (dont l’historique des achats), Notifications.
- Réglages › **Catalogue et recettes** : Catalogue des produits (**demandes** d’ajout uniquement, pas de suppression, pas d’OpenAI/ChatGPT), Personnalisation des recettes.
- Réglages › **Contribuer** : Idées et corrections.
- Réglages › **Aide** : Documentation.
- Masqués : Connexion Home Assistant, Sécurité, Familles, Bureau, Messages d’erreur.

## Écran administrateur « Familles »

Réglages › Administrateur › Familles. Au premier accès, saisir le compte administrateur Supabase : il est rangé dans le coffre chiffré (mot de passe de l’application demandé quand un coffre existe) et effacé de la mémoire au verrouillage.

Pour chaque foyer :

- **Retours** : idées et corrections envoyées par le foyer, rien d’autre.
- **Catalogue** : demandes d’ajout (produits et plats), puis plats modifiés.
  Demandes : Ligne dépliable → ✦ OpenAI, ↗ ChatGPT (mêmes intégrations que « À intégrer »), corbeille = refuser (avec confirmation). Rien n’arrive dans les onglets de l’administrateur.
- **Stats** : courses du mois, produits cochés, plus achetés (31 jours), catégories.
- **Plats modifiés** (onglet Catalogue) : recettes personnalisées comparées au plat de base (le plat de base ne change jamais).
- **Appareils** : téléphones actifs, « Déconnecter » (deux appuis) ; achats non enregistrés en tête, seulement s’il y en a.

## Supabase

Scripts à exécuter une seule fois, dans l’ordre (SQL Editor › New query › Run) :

1. `supabase/01-famille.sql` — tables, règles RLS, temps réel, `ping()`, droits ; puis la ligne `insert into public.admins …`.
2. `supabase/02-famille.sql` — demandes (statut), lecture admin des personnalisations, historique `achats`.
3. `supabase/03-famille.sql` — notes de plats et ordre de la liste.
4. `supabase/04-famille.sql` — fonction `familles()` pour les noms des foyers.
5. `supabase/05-famille.sql` — notifications des familles (abonnements + déclencheurs), après la fonction Edge ci-dessous. Fait le 18/11/2026, avec les secrets VAPID et les deux fonctions Edge.
6. `supabase/06-famille.sql` et `supabase/07-bureau.sql` — idées et corrections, Bureau des agents.
7. `supabase/08-notifications.sql` — notifications des demandes (voir ci-dessous), puis redéployer la fonction Edge `notifier`.
8. `supabase/09-preferences.sql` — préférences du foyer en temps réel (voir « Préférences du compte »).
9. `supabase/10-preferences-collectives.sql` — protège les personnalisations collectives des anciens clients (installé le 9 décembre 2026 ; voir `docs/PREFERENCES_COLLECTIVES.md`).
10. `supabase/11-notification-publication.sql` — notification « disponible dans le catalogue » envoyée une seule fois.
11. `supabase/12-achats-fiables.sql` — achats fiables (v1029) : quantité affichée des achats (`montant`) et table `erreurs_achats` (onglet « Appareils » de l’écran Familles).
12. `supabase/13-revocation-et-statut.sql` — téléphone déconnecté : sa session est fermée par le serveur ; une demande de famille commence toujours « en attente ».

## Achats des comptes famille (v1029)

- Chaque coché reçoit un identifiant sur le téléphone et part dans une file d’achats (`courses-family-purchase-queue-v1:<famille>`, et en mémoire si le stockage est plein). Le serveur ignore un renvoi du même identifiant : jamais de doublon.
- L’article coché n’est retiré du serveur qu’après la confirmation de son achat. Après 3 refus du serveur, l’article n’attend plus ; l’achat reste en attente et signalé.
- Hors ligne, l’achat attend le retour du réseau sans erreur. Un stockage plein ou un refus du serveur est noté dans `erreurs_achats`, résolu quand l’achat arrive.
- Les tickets de l’Historique reprennent les achats du serveur (`achats`), sans doublon (même identifiant, ou même produit à 5 s près pour les achats d’avant v1029). L’Historique les demande lui-même une fois chargé (`refreshPurchases`), puis à chaque retour au premier plan.
- Après une connexion ou une déconnexion, aucune préférence ne part tant que celles du foyer n’ont pas été relues : une coupure ne peut pas effacer le journal partagé.

## Préférences du compte

Réglages › Préférences › Affichage et liste (tri de Ma liste, ouverture, produits déjà ajoutés, favoris intelligents) suit le compte, plus l'appareil :

- **Foyer** : ligne du foyer dans `preferences` (Supabase). Un changement s'applique aussitôt sur les autres téléphones du foyer (temps réel, `09-preferences.sql`), et est relu au retour au premier plan. Une modification pas encore envoyée l'emporte.
- **Administrateur** : article « Préférences » de `todo.courses_demandes` (Home Assistant), mis à jour par le même abonnement WebSocket que les favoris. La version enregistrée le plus récemment l'emporte ; un appareil qui n'a jamais enregistré ses préférences reprend celles du compte.
- L'ouverture choisie s'applique au lancement suivant ; le tri et les options s'affichent tout de suite. Le mode test ne publie rien.

## Notifications des familles

- Clé Web Push **réservée aux familles** : la clé publique est dans `js/family/family-service.js`, la clé privée uniquement dans les secrets Supabase (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). L'administrateur garde sa propre clé (Home Assistant → GitHub).
- Fonction Edge `notifier` (`supabase/functions/notifier/index.ts`), « Verify JWT » désactivé : appelée par les déclencheurs de `08-notifications.sql` (qui remplacent ceux de `05-famille.sql`).
- Article ajouté → les autres téléphones du foyer ; demande intégrée → tous les téléphones du foyer.

### Notifications des demandes (v924)

Le téléphone qui envoie une demande, une idée ou une correction est noté (`appareil`, contrôlé côté serveur : un téléphone d'un autre foyer est ignoré) ; son nom est celui saisi à la première connexion, à défaut le prénom du foyer.

| Événement | Destinataires | Titre | Texte |
| --- | --- | --- | --- |
| Plat/produit demandé | Admin | Nouvelle demande de Famille Marie | Ajout d’un plat : Salade niçoise |
| Idée / correction envoyée | Admin | Nouvelle idée (correction) de Famille Marie | début du message |
| Plat/produit demandé | Foyer | Demande envoyée | iPhone Marie a demandé l’ajout d’un plat : Salade niçoise |
| Idée / correction envoyée | Foyer | Idée (Correction) envoyée | Envoyée par iPhone Marie. Merci, elle sera étudiée (vérifiée). |
| Demande intégrée | Foyer | Plat (Produit) ajouté | Salade niçoise arrive bientôt dans l’application. |
| Demande refusée | Foyer | Demande non retenue | Plat : Salade niçoise |
| Idée / correction publiée | Foyer | Idée (Correction) en ligne | Merci, c’est disponible à la prochaine ouverture. |
| Idée / correction refusée | Foyer | Idée (Correction) non retenue | Merci pour votre proposition. |

Côté admin, sans contact entre les familles et Home Assistant : en ouvrant Réglages › Familles ou Bureau, l'iPhone admin recopie son abonnement Web Push (clé admin) dans `abonnements_admin`, lisible par lui seul et par le serveur. Une nouvelle demande déclenche `prevenir_admin()`, qui transmet titre, texte et abonnements au workflow GitHub `notify-courses` avec le jeton `github_bureau` du coffre Supabase ; la clé privée admin ne quitte pas les secrets GitHub (`COURSES_VAPID_PRIVATE_KEY`). Délai : environ 30 s à 1 min. « Désactiver » les notifications sur l'iPhone admin retire aussi son abonnement de `abonnements_admin`.
- Chaque téléphone famille active les notifications dans Réglages › Préférences › Notifications.

Seule la clé **publishable** figure dans le code (`js/family/family-service.js`). Ne jamais committer la clé secrète / `service_role`.

Le workflow `.github/workflows/supabase-keepalive.yml` appelle `ping()` le lundi et le jeudi pour éviter la mise en pause de l’offre gratuite (7 jours sans activité).

## Gérer les familles depuis l’app

Réglages › Familles : « Ajouter un foyer » (prénom + mot de passe → compte `<prénom>@famille.invalid` confirmé) ; dans un foyer, onglet Appareils › Compte : « Changer le mot de passe », « Supprimer le foyer » (deux appuis, toutes ses données partent avec le compte).

Fonction Edge `familles-admin` (`supabase/functions/familles-admin/index.ts`), « Verify JWT » **désactivé** (les jetons du projet ne sont plus signés par l’ancien secret) : elle vérifie elle-même la session et que l’appelant est dans `admins` et utilise la clé secrète fournie par Supabase côté serveur (jamais dans l’app). Le compte administrateur ne peut être ni modifié ni supprimé par elle.

Sans cette fonction : Authentication › Users › Add user, e-mail `<identifiant>@famille.invalid` (sans accent), « Auto Confirm User ».
