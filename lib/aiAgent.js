/* ============================================================
   AGENT IA — Chester (EduLink Pro)
   ------------------------------------------------------------
   Trois modes, dans cet ordre :
   1. VITE_AI_DIRECT_URL → agent local / bureau (Ollama, LM Studio,
      API maison). Aucune clé sensible requise en général.
   2. Edge Function Supabase `ai-agent` → clé fournisseur côté serveur.
   3. Base de connaissances intégrée → mode hors ligne (toujours disponible).
   ============================================================ */

const SB_KEY = import.meta.env.VITE_SUPABASE_KEY;
const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const DIRECT_URL = import.meta.env.VITE_AI_DIRECT_URL;
const DIRECT_KEY = import.meta.env.VITE_AI_DIRECT_KEY;
const DIRECT_MODEL = import.meta.env.VITE_AI_MODEL || 'local-model';

const CLIENT_SYSTEM_PROMPT = `Tu es Chester, l'assistant officiel d'EduLink Pro (gestion scolaire au Sénégal). Réponds toujours en français, de façon claire et concise. Guide l'utilisateur avec les noms de rubriques exacts. Dans Espace Enseignants, seuls Faire l'appel, Statistiques et Emploi du temps sont actifs ; les autres modules sont en V2 désactivés. Le personnel s'importe avant les élèves. Ne révèle jamais de code d'accès ni de donnée personnelle.`;

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const AGENT_SUGGESTIONS = [
  'Comment me connecter ?',
  'Comment saisir les notes ?',
  'Comment publier une actualité ?',
  'Comment importer des élèves ?',
  'Que contient la V2 ?',
];

export const AGENT_KNOWLEDGE = [
  {
    id: 'connexion',
    keywords: ['connecter', 'connexion', 'code', 'acces', 'compte', 'profil', 'mot de passe', 'login'],
    answer:
      'Sur la page de connexion, choisissez d’abord votre profil : École, Personnel, Groupe scolaire, IEF ou Super Admin. Saisissez ensuite le code d’accès fourni par votre administration. En cas de code oublié, contactez votre direction ou le support InTechSoft au +221 77 417 01 28.',
  },
  {
    id: 'notes',
    keywords: ['note', 'notes', 'saisie', 'evaluation', 'evaluer', 'bulletin', 'moyenne', 'appel'],
    answer:
      'Ouvrez « Classes » → « Espace élèves » pour la saisie et la synthèse, ou « Espace Enseignants » pour Faire l’appel, Statistiques et Emploi du temps. Sélectionnez la classe, la période, puis saisissez les notes. Les bulletins se génèrent depuis l’onglet « Bulletins ».',
  },
  {
    id: 'actualites',
    keywords: ['actualite', 'actualites', 'publier', 'information', 'annee', 'communique'],
    answer:
      'Depuis le menu latéral, ouvrez « Actualités » (juste après « Visite Guidée »). Le bouton « Nouvelle actualité » permet de publier un titre, un contenu et un niveau d’importance. Les publications apparaissent aussi dans le bandeau défilant en haut de l’application.',
  },
  {
    id: 'personnel',
    keywords: ['personnel', 'enseignant', 'professeur', 'staff', 'importer personnel', 'pointage'],
    answer:
      'La rubrique « Personnel » permet de créer les fiches, attribuer les rôles de connexion et suivre le pointage. IMPORTANT : importez toujours le personnel AVANT les élèves, car les affectations de classes en dépendent.',
  },
  {
    id: 'eleves',
    keywords: ['eleve', 'eleves', 'classe', 'importer eleve', 'inscription'],
    answer:
      'Ouvrez « Classes » → « Espace élèves ». Vous pouvez importer les élèves, les répartir par cycle et leur attribuer une classe. Une école membre d’un groupe scolaire ne couvre qu’un seul cycle : la création multi-cycles se fait depuis « Gestion des écoles » (Super Admin).',
  },
  {
    id: 'compta',
    keywords: ['paiement', 'comptabilite', 'pension', 'frais', 'recette', 'depense', 'impaye', 'recu'],
    answer:
      'La rubrique « Comptabilité » suit les pensions, frais, dépenses et recettes par école. Pour les établissements avec transparence renforcée (GS BPEN), certaines actions financières sensibles demandent une double validation.',
  },
  {
    id: 'donnees',
    keywords: ['donnee', 'donnees', 'import', 'export', 'sauvegarde', 'backup', 'restaurer', 'migration'],
    answer:
      'La rubrique « Données » gère l’import et l’export. La chaîne « Sauvegarde complète (JSON) / restauration » a été supprimée : utilisez les exports ciblés (élèves, personnel, bulletins, listes).',
  },
  {
    id: 'v2',
    keywords: ['v2', 'version 2', 'module', 'desactive', 'inactif', 'reserve', 'journal de classe', 'planification', 'fiche enseignant', 'affectation', 'suivi pedagogique'],
    answer:
      'La V2 est annoncée mais pas encore active. Dans « Espace Enseignants », seuls Faire l’appel, Statistiques et Emploi du temps fonctionnent. Les autres modules (Journal de classe, Planification, Fiches enseignants, Affectations, Suivi pédagogique) sont affichés en grisé avec un badge V2, dans la barre d’onglets et en bas de page à titre informatif.',
  },
  {
    id: 'visite',
    keywords: ['visite guidee', 'tutoriel', 'guide', 'image', 'aide', 'comment faire', 'formation'],
    answer:
      'Vous êtes dans « Visite Guidée » : suivez les étapes numérotées accompagnées d’images, puis posez vos questions à Chester dans le panneau de discussion. Les suggestions sous le chat sont un bon point de départ.',
  },
  {
    id: 'groupe',
    keywords: ['groupe', 'groupe scolaire', 'ief', 'circonscription', 'cycle', 'multi cycle', 'transparence', 'bpen'],
    answer:
      'Un groupe scolaire regroupe plusieurs écoles, chacune rattachée à un seul cycle via son établissement. Le compte IEF / groupe consulte ses écoles en lecture seule. La transparence GS BPEN est activable par configuration de l’école (jamais par une condition hard-coded sur son nom).',
  },
  {
    id: 'theme',
    keywords: ['sombre', 'dark', 'theme', 'clair', 'light', 'couleur'],
    answer:
      'Le mode sombre se change dans l’en-tête : cliquez sur l’icône soleil/lune. Sur la page de connexion, le réglage est mémorisé dans le navigateur (clé `sygenop_theme`).',
  },
  {
    id: 'support',
    keywords: ['support', 'contact', 'whatsapp', 'appel', 'telephone', 'bug', 'erreur', 'chesters'],
    answer:
      'Chester est l’assistant intégré. Pour une assistance humaine, contactez InTechSoft au +221 77 417 01 28 (WhatsApp inclus) depuis le lien en haut du chat.',
  },
];

/** Réponse locale déterministe — utilisée si l'Edge Function IA est absente. */
export function localAgentReply(question, context = {}) {
  const q = normalize(question);
  let best = null;
  let bestScore = 0;
  for (const item of AGENT_KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      const n = normalize(kw);
      if (n && q.includes(n)) score += n.length + (n.includes(' ') ? 6 : 0);
    }
    if (score > bestScore) { bestScore = score; best = item; }
  }
  if (best) return best.answer;

  const roleHint = context?.role ? ` (profil ${context.role})` : '';
  return `Je n’ai pas encore de réponse précise à cette question${roleHint}. Vous pouvez reformuler, ou utiliser les suggestions ci-dessus. Pour une aide humaine : +221 77 417 01 28.`;
}

/** Extrait le texte d'une réponse OpenAI-like, Ollama ou API maison. */
function extractAgentText(data) {
  if (typeof data === 'string') return data.trim();
  if (!data || typeof data !== 'object') return '';
  const direct = data.reply ?? data.answer ?? data.text ?? data.output ?? data.content;
  if (typeof direct === 'string' && direct.trim()) return direct.trim();
  if (typeof data.message?.content === 'string') return data.message.content.trim();
  if (typeof data.response === 'string') return data.response.trim();
  const choice = Array.isArray(data.choices) ? data.choices[0] : null;
  if (choice) {
    const value = choice.message?.content ?? choice.delta?.content ?? choice.text;
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  if (Array.isArray(data.content)) {
    const part = data.content.find((x) => typeof x?.text === 'string');
    if (part?.text?.trim()) return part.text.trim();
  }
  return '';
}

/** Parse une réponse JSON, texte brut ou flux SSE (streaming). */
export function parseAgentResponse(raw, contentType = '') {
  const text = String(raw || '').trim();
  if (!text) return '';
  const looksLikeStream = /text\/event-stream/i.test(contentType) || text.startsWith('data:') || text.includes('\ndata:');
  if (looksLikeStream) {
    let out = '';
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try { out += extractAgentText(JSON.parse(payload)) + ' '; } catch { /* ligne ignorée */ }
    }
    if (out.trim()) return out.trim();
  }
  try { return extractAgentText(JSON.parse(text)); } catch { /* texte brut */ }
  return text;
}

/** Contexte minimal envoyé au modèle — jamais de codes ni de données personnelles. */
export function buildAgentContext({ session, schoolName, activePage, schoolState } = {}) {
  return {
    role: session?.role || 'visiteur',
    kind: session?.kind || '',
    school: schoolName || '',
    page: activePage || '',
    annee: schoolState?.header?.annee || '',
    periode: schoolState?.header?.periodeActif || '',
    hasSchool: !!schoolName,
  };
}

/**
 * Appelle l'agent configuré : local (VITE_AI_DIRECT_URL) puis Edge Function Supabase.
 * @param {Array<{role:'user'|'assistant',content:string}>} messages historique + question
 * @param {object} context contexte applicatif minimal
 * @returns {Promise<string>} réponse de l'agent
 */
export async function askAiAgent(messages, context = {}) {
  const clean = (messages || [])
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && String(m.content || '').trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));
  if (!clean.length) throw new Error('Question vide');

  const ctx = [
    context?.role ? `profil=${context.role}` : '',
    context?.school ? `école=${context.school}` : '',
    context?.page ? `page=${context.page}` : '',
    context?.annee ? `année=${context.annee}` : '',
    context?.periode ? `période=${context.periode}` : '',
  ].filter(Boolean).join(' ; ');
  const system = `${CLIENT_SYSTEM_PROMPT}${ctx ? `\nContexte : ${ctx}.` : ''}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    // 1) Agent local sur le bureau de l'utilisateur
    if (DIRECT_URL) {
      const isOllama = /\/api\/(chat|generate)/i.test(DIRECT_URL);
      const payload = isOllama
        ? { model: DIRECT_MODEL, messages: [{ role: 'system', content: system }, ...clean], stream: false }
        : { model: DIRECT_MODEL, messages: [{ role: 'system', content: system }, ...clean], temperature: 0.3, max_tokens: 450, stream: false };
      const headers = { 'Content-Type': 'application/json' };
      if (DIRECT_KEY) headers.Authorization = 'Bearer ' + DIRECT_KEY;
      const res = await fetch(DIRECT_URL, {
        method: 'POST', signal: controller.signal, headers, body: JSON.stringify(payload),
      });
      const raw = await res.text();
      if (!res.ok) throw new Error(`Agent local indisponible (${res.status})`);
      const reply = parseAgentResponse(raw, res.headers.get('content-type') || '');
      if (!reply) throw new Error('Réponse de l’agent local vide');
      return reply;
    }

    // 2) Edge Function Supabase (clé fournisseur côté serveur)
    if (!SB_URL) throw new Error('Assistant IA non configuré');
    const res = await fetch(`${SB_URL}/functions/v1/ai-agent`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        apikey: SB_KEY,
        Authorization: 'Bearer ' + SB_KEY,
      },
      body: JSON.stringify({ messages: clean, context }),
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = `Assistant IA indisponible (${res.status})`;
      try { const j = JSON.parse(text); if (j?.error) msg = j.error; } catch { /* texte brut */ }
      throw new Error(msg);
    }
    const data = text ? JSON.parse(text) : null;
    if (!data || !data.reply) throw new Error('Réponse IA vide');
    return String(data.reply);
  } finally {
    clearTimeout(timer);
  }
}
