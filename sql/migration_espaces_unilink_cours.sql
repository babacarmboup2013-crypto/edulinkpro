-- ============================================================
--  EduLink Pro — ESPACES « UNILINK PRO » ET « COURS À DOMICILE »
--  À exécuter dans l'éditeur SQL de Supabase (après
--  migration_rate_limit.sql et migration_rate_limit_fix.sql).
--  Idempotent.
--
--  Ajoute deux espaces de connexion à côté d'EduLink Pro :
--   - unilink : formation universitaire et professionnelle
--               rôles : etablissement | etudiant | enseignant
--   - cours   : cours à domicile, cours en ligne et tutorat
--               rôles : parent | tuteur | admin
--
--  Connexion par CODE D'ACCÈS, comme EduLink Pro. Les codes sont
--  stockés HACHÉS (bcrypt via pgcrypto) : même la base ne contient
--  pas les codes en clair. L'anon ne lit jamais la table ; seule la
--  RPC check_espace_code vérifie un code et renvoie le compte.
--  Rate limiting partagé (espace de clés 'espace:').
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------
-- 1) TABLE DES COMPTES
-- ------------------------------------------------------------
create table if not exists public.espace_comptes (
  id          uuid primary key default gen_random_uuid(),
  espace      text not null check (espace in ('unilink', 'cours')),
  role        text not null,
  nom         text not null,
  structure   text,                       -- établissement, centre ou ville
  code_hash   text not null,              -- extensions.crypt(code, gen_salt('bf'))
  actif       boolean not null default true,
  created_at  timestamptz not null default now(),
  constraint espace_comptes_role_ok check (
    (espace = 'unilink' and role in ('etablissement', 'etudiant', 'enseignant')) or
    (espace = 'cours'   and role in ('parent', 'tuteur', 'admin'))
  )
);

create index if not exists espace_comptes_espace_role_idx
  on public.espace_comptes (espace, role) where actif;

alter table public.espace_comptes enable row level security;
revoke all on public.espace_comptes from anon, authenticated;

-- ------------------------------------------------------------
-- 2) VÉRIFICATION DU CODE (écran de connexion)
--    Retourne { ok, id, nom, structure, role, espace } si le code
--    correspond à un compte actif de cet espace et de ce rôle,
--    { ok:false } sinon, { ok:false, locked, retry_after_min } si
--    trop d'échecs. Ne renvoie JAMAIS le code ni son empreinte.
-- ------------------------------------------------------------
create or replace function public.check_espace_code(p_espace text, p_role text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code  text := trim(coalesce(p_code, ''));
  v_key   text := 'espace:' || coalesce(p_espace, '') || ':' || coalesce(p_role, '') || ':' || md5(v_code);
  v_min   integer;
  v_row   public.espace_comptes%rowtype;
begin
  v_min := public._rl_remaining_minutes(v_key);
  if v_min > 0 then
    return jsonb_build_object('ok', false, 'locked', true, 'retry_after_min', v_min);
  end if;

  if length(v_code) < 4 then
    perform public._rl_fail(v_key);
    return jsonb_build_object('ok', false);
  end if;

  select * into v_row
  from public.espace_comptes c
  where c.espace = p_espace and c.role = p_role and c.actif
    and c.code_hash = extensions.crypt(v_code, c.code_hash)
  limit 1;

  if v_row.id is null then
    perform public._rl_fail(v_key);
    return jsonb_build_object('ok', false);
  end if;

  perform public._rl_success(v_key);
  return jsonb_build_object(
    'ok', true, 'id', v_row.id, 'nom', v_row.nom, 'structure', v_row.structure,
    'role', v_row.role, 'espace', v_row.espace
  );
end;
$$;

revoke all on function public.check_espace_code(text, text, text) from public;
grant execute on function public.check_espace_code(text, text, text) to anon;
grant execute on function public.check_espace_code(text, text, text) to authenticated;

-- ------------------------------------------------------------
-- 3) CRÉER UN COMPTE (à faire dans l'éditeur SQL, par l'administrateur)
--    Remplacez les valeurs puis exécutez. Choisissez un code d'au
--    moins 6 caractères, différent pour chaque compte.
--
--  insert into public.espace_comptes (espace, role, nom, structure, code_hash)
--  values ('unilink', 'etablissement', 'Institut Supérieur de Gestion', 'Dakar',
--          extensions.crypt('CODE-A-CHOISIR', extensions.gen_salt('bf')));
--
--  insert into public.espace_comptes (espace, role, nom, structure, code_hash)
--  values ('cours', 'tuteur', 'Awa Ndiaye', 'Thiès',
--          extensions.crypt('CODE-A-CHOISIR', extensions.gen_salt('bf')));
-- ============================================================
--  FIN DE LA MIGRATION
-- ============================================================
