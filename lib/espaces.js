// Espaces de connexion : EduLink Pro (existant), Unilink Pro, Cours à Domicile.
// La vérification des codes se fait côté serveur (RPC check_espace_code,
// voir sql/migration_espaces_unilink_cours.sql).

export const ESPACES = {
  edulink: {
    id: 'edulink',
    nom: 'EduLink Pro',
    soustitre: 'Gestion scolaire',
    description: "Écoles, collèges et lycées : élèves, classes, notes, bulletins, paiements et personnel.",
    couleur: '#c89b3c',
    pale: '#fdf3e3',
    roles: [
      { id: 'ecole', label: 'École / direction', aide: "Code d'accès de l'école (directeur, enseignant, personnel)" },
    ],
    modules: {
      ecole: ['Élèves', 'Classes', 'Notes et bulletins', 'Paiements', 'Personnel'],
    },
  },
  unilink: {
    id: 'unilink',
    nom: 'Unilink Pro',
    soustitre: 'Formation universitaire et professionnelle',
    description: "Universités, instituts et centres de formation : filières, inscriptions, cours et résultats.",
    couleur: '#2f6fd6',
    pale: '#eaf1fc',
    roles: [
      { id: 'etablissement', label: 'Établissement', aide: "Code d'accès de l'université, de l'institut ou du centre de formation" },
      { id: 'etudiant', label: 'Étudiant / apprenant', aide: "Code d'accès personnel remis par votre établissement" },
      { id: 'enseignant', label: 'Enseignant / formateur', aide: "Code d'accès personnel remis par votre établissement" },
    ],
    modules: {
      etablissement: ['Filières et formations', 'Inscriptions', 'Emplois du temps', 'Enseignants et formateurs', 'Examens et résultats', 'Frais de formation'],
      etudiant: ['Mon emploi du temps', 'Mes cours', 'Mes notes', 'Mes paiements', 'Attestations'],
      enseignant: ['Mes cours', 'Présences', 'Saisie des notes', 'Supports de cours'],
    },
  },
  cours: {
    id: 'cours',
    nom: 'Cours à Domicile',
    soustitre: 'Cours à domicile, cours en ligne et tutorat',
    description: "Mise en relation des familles et des tuteurs : réservations, séances en ligne ou à domicile, suivi.",
    couleur: '#1f9d74',
    pale: '#e7f6f0',
    roles: [
      { id: 'parent', label: 'Parent / élève', aide: "Code d'accès de votre compte famille" },
      { id: 'tuteur', label: 'Tuteur / répétiteur', aide: "Code d'accès remis après validation de votre profil" },
      { id: 'admin', label: 'Administrateur', aide: "Code d'accès administrateur de la plateforme" },
    ],
    modules: {
      parent: ['Trouver un tuteur', 'Mes réservations', 'Séances en ligne', 'Suivi des progrès', 'Paiements'],
      tuteur: ['Mes disponibilités', 'Mes séances', 'Mes élèves', 'Comptes rendus', 'Mes revenus'],
      admin: ['Validation des tuteurs', 'Familles', 'Séances', 'Paiements', 'Statistiques'],
    },
  },
};

// Super Admin des espaces Unilink Pro et Cours à Domicile. Volontairement
// hors de ESPACES : il n'apparaît ni sur l'accueil ni dans le choix des
// espaces. Accès par l'adresse espaces.html#admin.
export const SUPERADMIN = {
  id: 'global',
  nom: 'Super Admin',
  soustitre: 'Unilink Pro · Cours à Domicile',
  description: "Supervision des espaces Unilink Pro et Cours à Domicile : comptes, établissements, tuteurs et statistiques.",
  couleur: '#1b2a4a',
  pale: '#eef2f8',
  roles: [
    { id: 'superadmin', label: 'Super Admin', aide: "Code d'accès Super Admin des espaces" },
  ],
  modules: {
    superadmin: ['Comptes Unilink Pro', 'Comptes Cours à Domicile', 'Établissements et centres', 'Validation des tuteurs', 'Statistiques des espaces', 'Journal des connexions'],
  },
};

export const SESSION_KEY = 'edulink_espace_session';

export function espaceDe(espaceId) {
  return espaceId === SUPERADMIN.id ? SUPERADMIN : ESPACES[espaceId] || null;
}

export function roleDe(espaceId, roleId) {
  return espaceDe(espaceId)?.roles?.find((r) => r.id === roleId) || null;
}

// Jeton de session remis par le serveur (32 octets en hexadécimal).
const TOKEN_RE = /^[0-9a-f]{64}$/;

// Traduit la réponse de la RPC en { ok, compte } ou { ok:false, message }.
// Une connexion sans jeton de session est refusée : sans jeton, le serveur
// ne pourrait pas protéger les données des espaces.
export function lireReponse(res) {
  if (res && res.ok === true) {
    const token = String(res.session_token || '');
    if (!TOKEN_RE.test(token)) {
      return { ok: false, message: "Le serveur doit être mis à jour (sessions). Contactez l'administrateur." };
    }
    return {
      ok: true,
      compte: {
        id: res.id, nom: res.nom, structure: res.structure || '', role: res.role, espace: res.espace,
        token, expiresAt: res.expires_at || null,
      },
    };
  }
  if (res && res.locked) {
    const m = Number(res.retry_after_min) || 15;
    return { ok: false, message: `Trop de tentatives. Réessayez dans ${m} minute${m > 1 ? 's' : ''}.` };
  }
  return { ok: false, message: "Code d'accès incorrect." };
}

function configParDefaut(opts = {}) {
  return {
    url: opts.url ?? import.meta.env.VITE_SUPABASE_URL,
    key: opts.key ?? import.meta.env.VITE_SUPABASE_KEY,
    fetchFn: opts.fetchFn ?? fetch,
  };
}

// Appel d'une RPC Supabase. Renvoie { reseau:true } en cas de panne réseau,
// { status } en cas d'erreur HTTP, sinon { data }.
async function appelRpc(nom, corps, opts) {
  const { url, key, fetchFn } = configParDefaut(opts);
  if (!url || !key) return { config: true };
  let res;
  try {
    res = await fetchFn(`${url}/rest/v1/rpc/${nom}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
      body: JSON.stringify(corps),
    });
  } catch (_) {
    return { reseau: true };
  }
  if (!res.ok) return { status: res.status };
  return { data: await res.json().catch(() => null) };
}

export async function verifierCode(espaceId, roleId, code, opts = {}) {
  if (!roleDe(espaceId, roleId)) return { ok: false, message: 'Espace ou profil inconnu.' };
  const saisie = String(code || '').trim();
  if (saisie.length < 4) return { ok: false, message: "Le code d'accès doit contenir au moins 4 caractères." };

  const r = await appelRpc('check_espace_code', { p_espace: espaceId, p_role: roleId, p_code: saisie }, opts);
  if (r.config) return { ok: false, message: 'Serveur non configuré. Contactez l\'administrateur.' };
  if (r.reseau) return { ok: false, message: 'Connexion impossible. Vérifiez votre accès Internet.' };
  if (r.status) return { ok: false, message: `Erreur du serveur (${r.status}). Réessayez plus tard.` };
  return lireReponse(r.data);
}

// Revérifie une session enregistrée auprès du serveur.
//  - { ok:true, compte } : session valide (nom et profil relus côté serveur) ;
//  - { ok:false } : session expirée, révoquée ou compte désactivé ;
//  - { ok:null } : serveur injoignable, on ne peut pas trancher.
export async function verifierSession(compte, opts = {}) {
  if (!compte || !TOKEN_RE.test(String(compte.token || ''))) return { ok: false };
  const r = await appelRpc('espace_session_info', { p_token: compte.token }, opts);
  if (r.config || r.reseau || (r.status && r.status >= 500)) return { ok: null };
  if (r.status) return { ok: false };
  const d = r.data;
  if (!d || d.ok !== true || !roleDe(d.espace, d.role)) return { ok: false };
  return {
    ok: true,
    compte: { ...compte, id: d.id, nom: d.nom, structure: d.structure || '', role: d.role, espace: d.espace },
  };
}

// Supprime la session côté serveur. Les erreurs sont ignorées : la
// session locale est effacée de toute façon et expire seule au bout de 12 h.
export async function deconnecter(compte, opts = {}) {
  if (!compte || !TOKEN_RE.test(String(compte.token || ''))) return;
  await appelRpc('espace_logout', { p_token: compte.token }, opts);
}

export function chargerSession(storage = globalThis.sessionStorage) {
  try {
    const s = JSON.parse(storage.getItem(SESSION_KEY) || 'null');
    if (!s || !roleDe(s.espace, s.role) || !TOKEN_RE.test(String(s.token || ''))) return null;
    if (s.expiresAt && Date.parse(s.expiresAt) <= Date.now()) return null;
    return s;
  } catch (_) { return null; }
}
export function enregistrerSession(compte, storage = globalThis.sessionStorage) {
  try { storage.setItem(SESSION_KEY, JSON.stringify(compte)); } catch (_) { /* stockage indisponible */ }
}
export function effacerSession(storage = globalThis.sessionStorage) {
  try { storage.removeItem(SESSION_KEY); } catch (_) { /* stockage indisponible */ }
}
