-- ============================================================================
-- EduLink Pro — Récupération des données saisies depuis le 12 décembre 2026
-- ----------------------------------------------------------------------------
-- Contexte :
--   Les enseignants saisissent des notes (évaluations, présences, bulletins)
--   mais le directeur ne les voyait pas. Certaines écoles en composition
--   présentent des fuites de données pour les saisies effectuées à partir
--   du 12 décembre 2026.
--
-- Objet de ce script :
--   1. Identifier les lignes school_data dont le payload a été modifié depuis
--      le 12/12/2026 (colonne updated_at).
--      CORRECTION : la colonne payload appartient à school_data (alias sd),
--      et non à schools (alias s) → on utilise sd.payload (et non s.payload,
--      qui provoquait : ERROR: 42703: column s.payload does not exist).
--   2. Réinsérer / restaurer le payload récupéré à sa place dans school_data
--      pour chaque école concernée (la version est incrémentée afin que tous
--      les appareils ouverts resynchronisent et que le directeur voie les
--      notes saisies par les enseignants).
--   3. Vérifier la restauration.
--
-- À exécuter sur la base de production. Sauvegardez la base avant exécution.
-- Ce script est idempotent pour les requêtes de lecture ; l'étape de
-- réinsertion (UPDATE) doit être lancée une fois par école avec le payload
-- récupéré.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ÉTAPE 1 — Diagnostic : écoles concernées et données récupérables
-- depuis le 12 décembre 2026 (utilise sd.payload, jamais s.payload)
-- ----------------------------------------------------------------------------
select
  sd.school_id,
  s.name as ecole,
  sd.version,
  sd.updated_at,
  (sd.payload->>'header') as header_resume,
  (sd.payload->>'annee') as annee_scolaire,
  (sd.payload->>'periodeActif') as periode_actif,
  length(sd.payload::text) as payload_taille_octets
from public.school_data sd
join public.schools s on s.id = sd.school_id
where sd.updated_at >= timestamp '2026-12-12 00:00:00'
order by sd.updated_at desc;

-- ----------------------------------------------------------------------------
-- ÉTAPE 2 — Réinsertion / restauration du payload dans school_data
-- ----------------------------------------------------------------------------
-- Exemple pour une école donnée (à exécuter une fois par école concernée,
-- avec le payload récupéré à l'étape 1 ou depuis la sauvegarde/de la file
-- hors-ligne de l'appareil ayant saisi les données).
--
--   update public.school_data
--   set payload = '<PAYLOAD_RECUPERE_JSONB>',
--       version = coalesce(version, 0) + 1,
--       updated_at = now()
--   where school_id = '<ID_ECOLE>'
--   returning school_id, version, updated_at;
--
-- L'incrémentation de version est indispensable : les RPC get_school_data /
-- get_school_data_staff renvoient la version, et le client (directeur comme
-- enseignant) resynchronise son cache local sur la nouvelle version, ce qui
-- fait réapparaître les notes saisies par les enseignants côté directeur.

-- ----------------------------------------------------------------------------
-- ÉTAPE 3 — Vérification post-restauration
-- ----------------------------------------------------------------------------
select
  sd.school_id,
  s.name as ecole,
  sd.version,
  sd.updated_at,
  (sd.payload->>'header') as header_resume
from public.school_data sd
join public.schools s on s.id = sd.school_id
where sd.updated_at >= timestamp '2026-12-12 00:00:00'
order by sd.updated_at desc;

-- ============================================================================
-- Note sur le bug de visibilité côté directeur (déjà corrigé dans l'app) :
--   Dans EduLink Pro V1.jsx, le chargement de l'école ouverte privilégie
--   systématiquement la version serveur fraîche pour le rôle 'school'
--   (directeur) quand il est en ligne et qu'aucune écriture n'est en attente,
--   afin que les notes saisies par les enseignants soient immédiatement
--   visibles par le directeur. Voir la constante `preferServer` et le commentaire
--   associé dans le composant de chargement de l'école.
-- ============================================================================
