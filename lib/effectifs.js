/* ============================================================
   EFFECTIFS PAR NIVEAU — calcul partagé (directeur / enseignant)
   ------------------------------------------------------------
   Pur et testable : aucune dépendance React ni Supabase.
   La vue enseignante passe un filtre sur les classes ; les
   totails sont donc automatiquement limités à ses classes.
   ============================================================ */

export const NIVEAU_NON_PRECIS = 'Non précisé';

/** Normalise le genre d'un élève ('M'/'F', 'Masculin'/'Féminin', etc.). */
export function studentGenderKey(value) {
  const raw = String(value ?? '').trim().toUpperCase();
  if (!raw) return 'inconnu';
  if (raw.startsWith('M') || raw.startsWith('GAR')) return 'garcons';
  if (raw.startsWith('F') || raw.startsWith('FIL')) return 'filles';
  return 'inconnu';
}

/**
 * Agrège les effectifs par niveau, ventilés par genre.
 * @param {Array<[string, object]>|object} classes entrées `Object.entries(state.classes)`
 * @param {string[]} levels niveaux du cycle de l'école (ordre d'affichage)
 * @param {(entry:[string, object]) => boolean} [include] filtre (classe de l'enseignant)
 */
export function effectifsParNiveau(classes, levels = [], include = null) {
  const entries = Array.isArray(classes) ? classes : Object.entries(classes || {});
  const selected = typeof include === 'function' ? entries.filter(include) : entries;

  const known = Array.from(new Set((levels || []).filter(Boolean)));
  const extras = Array.from(new Set(
    selected.map(([, cls]) => cls && cls.level).filter((lvl) => lvl && !known.includes(lvl))
  )).sort((a, b) => String(a).localeCompare(String(b), 'fr'));

  const hasUnknownLevel = selected.some(([, cls]) => {
    const students = Array.isArray(cls?.students) ? cls.students : [];
    return students.length > 0 && !cls?.level;
  });
  const orderedLevels = [...known, ...extras, ...(hasUnknownLevel ? [NIVEAU_NON_PRECIS] : [])];

  const byLevel = orderedLevels.map((niveau) => ({
    niveau, effectif: 0, garcons: 0, filles: 0, inconnu: 0,
  }));

  let total = 0;
  let garcons = 0;
  let filles = 0;
  let inconnu = 0;
  let activeClasses = 0;

  selected.forEach(([, cls]) => {
    const students = Array.isArray(cls?.students) ? cls.students : [];
    if (students.length) activeClasses += 1;
    total += students.length;

    const levelKey = cls?.level || (students.length ? NIVEAU_NON_PRECIS : '');
    const row = byLevel.find((r) => r.niveau === levelKey);

    students.forEach((student) => {
      const key = studentGenderKey(student?.genre);
      if (key === 'garcons') garcons += 1;
      else if (key === 'filles') filles += 1;
      else inconnu += 1;
      if (row) {
        row[key] += 1;
        row.effectif += 1;
      }
    });
  });

  return {
    byLevel, total, garcons, filles, inconnu,
    activeClasses, totalClasses: selected.length,
  };
}
