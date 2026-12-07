-- ============================================================
--  EduLink Pro — SUPER ADMIN DES ESPACES UNILINK PRO ET COURS À DOMICILE
--  À exécuter dans l'éditeur SQL de Supabase, APRÈS
--  migration_espaces_unilink_cours.sql. Idempotent.
--
--  Ajoute un espace « global » avec un seul rôle, « superadmin », qui
--  supervise Unilink Pro et Cours à Domicile. La connexion se fait
--  sur la page des espaces avec l'adresse #admin (aucun lien public,
--  comme le Super Admin d'EduLink Pro). Vérification et limitation
--  des tentatives : la même RPC check_espace_code (5 échecs → 15 min).
--
--  Le Super Admin d'EduLink Pro (code maître dans ief_config, page
--  /admin) n'est pas modifié.
-- ============================================================

-- 1) Autoriser l'espace « global » et le rôle « superadmin »
alter table public.espace_comptes drop constraint if exists espace_comptes_espace_check;
alter table public.espace_comptes add constraint espace_comptes_espace_check
  check (espace in ('unilink', 'cours', 'global'));

alter table public.espace_comptes drop constraint if exists espace_comptes_role_ok;
alter table public.espace_comptes add constraint espace_comptes_role_ok check (
  (espace = 'unilink' and role in ('etablissement', 'etudiant', 'enseignant')) or
  (espace = 'cours'   and role in ('parent', 'tuteur', 'admin')) or
  (espace = 'global'  and role = 'superadmin')
);

-- 2) Un seul compte Super Admin actif à la fois
create unique index if not exists espace_comptes_un_superadmin_idx
  on public.espace_comptes (espace) where espace = 'global' and actif;

-- ------------------------------------------------------------
-- 3) CRÉER LE COMPTE (à exécuter séparément, une seule fois)
--    Remplacez CODE-A-CHOISIR par un code long (au moins 16
--    caractères), que vous gardez hors de toute conversation.
--
--  insert into public.espace_comptes (espace, role, nom, structure, code_hash)
--  values ('global', 'superadmin', 'Super Admin', 'Unilink Pro · Cours à Domicile',
--          extensions.crypt('CODE-A-CHOISIR', extensions.gen_salt('bf')))
--  returning espace, role, nom;
--
-- 4) CHANGER LE CODE PLUS TARD
--
--  update public.espace_comptes
--     set code_hash = extensions.crypt('NOUVEAU-CODE', extensions.gen_salt('bf'))
--   where espace = 'global' and role = 'superadmin';
-- ============================================================
--  FIN DE LA MIGRATION
-- ============================================================
