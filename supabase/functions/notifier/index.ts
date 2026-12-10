// Fonction Edge « notifier » (Supabase) — notifications Web Push des familles.
// Appelée par les déclencheurs de supabase/08-notifications.sql (qui remplace ceux de 05) :
//   { type:'article', id }          → article ajouté : les autres téléphones du foyer
//   { type:'demande_envoyee', id }  → plat/produit demandé : tous les téléphones du foyer
//   { type:'demande', id }          → demande intégrée ou refusée : tous les téléphones du foyer
//   { type:'retour_envoye', id }    → idée/correction envoyée : tous les téléphones du foyer
//   { type:'publie', nom, genre }  → plat/produit publié (workflow GitHub) : foyers qui l'avaient demandé
//   { type:'retour_traite', id }    → idée/correction publiée ou refusée : tous les téléphones du foyer
// L'administrateur est prévenu à part (workflow GitHub notify-courses, sa propre clé).
// Secrets Supabase requis : VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (clé réservée aux familles).
// SUPABASE_URL et la clé secrète sont fournis automatiquement par Supabase.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

// Clé secrète serveur : nouvelles clés (SUPABASE_SECRET_KEYS) ou ancienne clé service_role.
function serverKey() {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    const key = keys.default || Object.values(keys)[0];
    if (key) return String(key);
  } catch (_) { /* format inattendu */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}
const db = createClient(Deno.env.get('SUPABASE_URL')!, serverKey(), {
  auth: { persistSession: false },
});
webpush.setVapidDetails(
  'https://fabien95430.github.io/Dashboard-course/',
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
);
const APP_URL = 'https://fabien95430.github.io/Dashboard-course/';
const RECENT_MS = 3 * 60 * 1000; // seuls les événements récents sont notifiés

type Sub = { id: string; appareil: string | null; endpoint: string; p256dh: string; auth: string };

async function send(subs: Sub[], payload: Record<string, string>) {
  const gone: string[] = [];
  await Promise.all(subs.map(async (sub) => {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload),
        { TTL: 3600, urgency: 'normal' },
      );
    } catch (error) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) gone.push(sub.id);
    }
  }));
  if (gone.length) await db.from('abonnements').delete().in('id', gone);
  return subs.length - gone.length;
}

// Nom saisi à la 1re connexion du téléphone ; à défaut, prénom du foyer.
async function senderName(famille: string, appareil: string | null) {
  if (appareil) {
    const { data } = await db.from('appareils').select('nom').eq('id', appareil).eq('famille', famille).maybeSingle();
    const nom = String(data?.nom || '').trim();
    if (nom) return nom.slice(0, 40);
  }
  try {
    const { data } = await db.auth.admin.getUserById(famille);
    const local = String(data?.user?.email || '').split('@')[0];
    if (local) return local.charAt(0).toUpperCase() + local.slice(1);
  } catch (_) { /* compte introuvable */ }
  return 'Un téléphone du foyer';
}
const recent = (value: string | null | undefined) => Date.now() - Date.parse(value || '') <= RECENT_MS;

async function subscriptionsFor(famille: string) {
  const { data } = await db.from('abonnements').select('id,appareil,endpoint,p256dh,auth').eq('famille', famille);
  return (data || []) as Sub[];
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  let body: { type?: string; id?: string; nom?: string; genre?: string } = {};
  try { body = await req.json(); } catch (_) { /* corps invalide */ }
  // Appelé par le workflow GitHub une fois le catalogue publié. Sans secret : on ne fait
  // confiance qu'au catalogue réellement en ligne et aux demandes intégrées récentes.
  if (body.type === 'publie') {
    const raw = body as { nom?: string; genre?: string };
    const genre = raw.genre === 'plat' ? 'plat' : 'produit';
    const nom = String(raw.nom || '').trim().slice(0, 80);
    const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!norm(nom)) return new Response('nom', { status: 400 });
    const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
    const { data: rows } = await db.from('catalogue_perso').select('id,famille,nom')
      .eq('statut', 'integre').eq('type', genre).is('publie_le', null).gte('traite_le', since);
    const matches = (rows || []).filter((row) => norm(String(row.nom || '')) === norm(nom));
    if (!matches.length) return new Response('ignored');
    const catalog = await fetch(APP_URL + 'js/catalog/catalog.js?publie=' + Date.now()).then((r) => r.ok ? r.text() : '').catch(() => '');
    if (!(' ' + norm(catalog) + ' ').includes(' ' + norm(nom) + ' ')) return new Response('absent');
    let sent = 0;
    for (const row of matches) {
      const { data: claimed } = await db.from('catalogue_perso').update({ publie_le: new Date().toISOString() })
        .eq('id', row.id).is('publie_le', null).select('id');
      if (!claimed?.length) continue;
      sent += await send(await subscriptionsFor(row.famille), {
        title: genre === 'plat' ? 'Plat disponible' : 'Produit disponible',
        body: (String(row.nom || '') + ' est maintenant dans le catalogue.').slice(0, 120),
        tag: 'courses-famille-publie-' + row.id,
        url: APP_URL,
      });
    }
    return Response.json({ sent });
  }

  const id = String(body.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('id', { status: 400 });

  if (body.type === 'article') {
    const { data: row } = await db.from('articles').select('famille,nom,appareil,cree_le').eq('id', id).maybeSingle();
    if (!row || !recent(row.cree_le)) return new Response('ignored');
    const subs = (await subscriptionsFor(row.famille)).filter((sub) => !row.appareil || sub.appareil !== row.appareil);
    const sent = await send(subs, {
      title: 'Ajouté à la liste',
      body: String(row.nom || '').slice(0, 80),
      tag: 'courses-famille-article',
      url: APP_URL,
    });
    return Response.json({ sent });
  }

  if (body.type === 'demande_envoyee') {
    const { data: row } = await db.from('catalogue_perso').select('famille,nom,type,appareil,cree_le').eq('id', id).maybeSingle();
    if (!row || !recent(row.cree_le)) return new Response('ignored');
    const qui = await senderName(row.famille, row.appareil);
    const sent = await send(await subscriptionsFor(row.famille), {
      title: 'Demande envoyée',
      body: (qui + ' a demandé l’ajout d’un ' + (row.type === 'plat' ? 'plat' : 'produit') + ' : ' + String(row.nom || '')).slice(0, 120),
      tag: 'courses-famille-envoi-' + id,
      url: APP_URL,
    });
    return Response.json({ sent });
  }

  if (body.type === 'demande') {
    const { data: row } = await db.from('catalogue_perso').select('famille,nom,type,statut,traite_le').eq('id', id).maybeSingle();
    if (!row || !['integre', 'refuse'].includes(row.statut) || !recent(row.traite_le)) {
      return new Response('ignored');
    }
    const plat = row.type === 'plat', nom = String(row.nom || '').slice(0, 60);
    const sent = await send(await subscriptionsFor(row.famille), row.statut === 'integre' ? {
      title: plat ? 'Plat ajouté' : 'Produit ajouté',
      body: nom + ' arrive bientôt dans l’application.',
      tag: 'courses-famille-demande-' + id,
      url: APP_URL,
    } : {
      title: 'Demande non retenue',
      body: (plat ? 'Plat : ' : 'Produit : ') + nom,
      tag: 'courses-famille-demande-' + id,
      url: APP_URL,
    });
    return Response.json({ sent });
  }

  if (body.type === 'retour_envoye') {
    const { data: row } = await db.from('retours').select('famille,type,appareil,cree_le').eq('id', id).maybeSingle();
    if (!row || !recent(row.cree_le)) return new Response('ignored');
    const correction = row.type === 'correction';
    const qui = await senderName(row.famille, row.appareil);
    const sent = await send(await subscriptionsFor(row.famille), {
      title: correction ? 'Correction envoyée' : 'Idée envoyée',
      body: ('Envoyée par ' + qui + '. Merci, elle sera ' + (correction ? 'vérifiée.' : 'étudiée.')).slice(0, 120),
      tag: 'courses-famille-retour-' + id,
      url: APP_URL,
    });
    return Response.json({ sent });
  }

  if (body.type === 'retour_traite') {
    const { data: row } = await db.from('retours').select('famille,type,etape,etape_le').eq('id', id).maybeSingle();
    if (!row || !['publie', 'refuse'].includes(row.etape) || !recent(row.etape_le)) return new Response('ignored');
    const correction = row.type === 'correction', publie = row.etape === 'publie';
    const sent = await send(await subscriptionsFor(row.famille), {
      title: (correction ? 'Correction' : 'Idée') + (publie ? ' en ligne' : ' non retenue'),
      body: publie ? 'Merci, c’est disponible à la prochaine ouverture.' : 'Merci pour votre proposition.',
      tag: 'courses-famille-retour-' + id,
      url: APP_URL,
    });
    return Response.json({ sent });
  }

  return new Response('type', { status: 400 });
});
