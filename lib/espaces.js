// Espaces de connexion : EduLink Pro (existant), Unilink Pro, Cours à Domicile.
// La vérification des codes se fait côté serveur (RPC check_espace_code,
// voir sql/migration_espaces_unilink_cours.sql).

export const ESPACES = {
  edulink: {
    id: 'edulink',
    nom: 'EduLink Pro',
    soustitre: 'Gestion scolaire',
    description: "Écoles élémentaires, collèges et lycées : élèves, notes, bulletins, paiements et personnel.",
    couleur: '#c89b3c',
    pale: '#f8f3e6',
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

// Traduit la réponse de la RPC en { ok, compte } ou { ok:false, message }.
export function lireReponse(res) {
  if (res && res.ok === true) {
    return {
      ok: true,
      compte: { id: res.id, nom: res.nom, structure: res.structure || '', role: res.role, espace: res.espace },
    };
  }
  if (res && res.locked) {
    const m = Number(res.retry_after_min) || 15;
    return { ok: false, message: `Trop de tentatives. Réessayez dans ${m} minute${m > 1 ? 's' : ''}.` };
  }
  return { ok: false, message: "Code d'accès incorrect." };
}

export async function verifierCode(espaceId, roleId, code, {
  url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_KEY,
  fetchFn = fetch,
} = {}) {
  if (!roleDe(espaceId, roleId)) return { ok: false, message: 'Espace ou profil inconnu.' };
  const saisie = String(code || '').trim();
  if (saisie.length < 4) return { ok: false, message: "Le code d'accès doit contenir au moins 4 caractères." };
  if (!url || !key) return { ok: false, message: 'Serveur non configuré. Contactez l\'administrateur.' };

  let res;
  try {
    res = await fetchFn(`${url}/rest/v1/rpc/check_espace_code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
      body: JSON.stringify({ p_espace: espaceId, p_role: roleId, p_code: saisie }),
    });
  } catch (_) {
    return { ok: false, message: 'Connexion impossible. Vérifiez votre accès Internet.' };
  }
  if (!res.ok) return { ok: false, message: `Erreur du serveur (${res.status}). Réessayez plus tard.` };
  return lireReponse(await res.json().catch(() => null));
}

export function chargerSession(storage = globalThis.sessionStorage) {
  try {
    const s = JSON.parse(storage.getItem(SESSION_KEY) || 'null');
    return s && roleDe(s.espace, s.role) ? s : null;
  } catch (_) { return null; }
}
export function enregistrerSession(compte, storage = globalThis.sessionStorage) {
  try { storage.setItem(SESSION_KEY, JSON.stringify(compte)); } catch (_) { /* stockage indisponible */ }
}
export function effacerSession(storage = globalThis.sessionStorage) {
  try { storage.removeItem(SESSION_KEY); } catch (_) { /* stockage indisponible */ }
}
