-- ============================================================
--  EduLink Pro — SESSIONS SERVEUR DES ESPACES UNILINK PRO,
--  COURS À DOMICILE ET SUPER ADMIN DES ESPACES
--  À exécuter dans l'éditeur SQL de Supabase, APRÈS
--  migration_espaces_unilink_cours.sql et
--  migration_espaces_superadmin.sql. Idempotent.
--
--  Problème corrigé : après la connexion, le navigateur ne gardait
--  que le nom et le profil. Rien ne prouvait au serveur qui faisait
--  une demande, donc aucune donnée ne pouvait être protégée.
--
--  Nouvelle règle :
--   1) check_espace_code, si le code est bon, crée une session et
--      renvoie un jeton aléatoire de 256 bits (session_token).
--   2) Seule l'empreinte SHA-256 du jeton est stockée : une fuite de
--      la table ne permet pas de se connecter.
--   3) Une session expire au bout de 12 heures, et devient invalide
--      immédiatement si le compte est désactivé.
--   4) Toute future fonction qui lit ou écrit des données des espaces
--      DOIT appeler public._espace_session_compte(p_token) et refuser
--      la demande si le résultat est vide (voir le modèle en bas).
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------
-- 1) TABLE DES SESSIONS (jamais lisible par l'anon)
-- ------------------------------------------------------------
create table if not exists public.espace_sessions (
  token_hash  text primary key,            -- sha256(jeton) en hexadécimal
  compte_id   uuid not null references public.espace_comptes(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists espace_sessions_compte_idx on public.espace_sessions (compte_id);
create index if not exists espace_sessions_expires_idx on public.espace_sessions (expires_at);

alter table public.espace_sessions enable row level security;
alter table public.espace_sessions force row level security;
revoke all on public.espace_sessions from public, anon, authenticated;

-- ------------------------------------------------------------
-- 2) FONCTIONS INTERNES (non exposées à l'anon)
-- ------------------------------------------------------------
create or replace function public._espace_hash_token(p_token text)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  select encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

-- Renvoie le compte lié à un jeton valide (non expiré, compte actif),
-- ou NULL. À appeler au début de chaque future RPC de données.
create or replace function public._espace_session_compte(p_token text)
returns public.espace_comptes
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_row public.espace_comptes%rowtype;
begin
  if p_token is null or length(p_token) < 32 then
    return null;
  end if;

  select c.* into v_row
  from public.espace_sessions s
  join public.espace_comptes c on c.id = s.compte_id
  where s.token_hash = public._espace_hash_token(p_token)
    and s.expires_at > now()
    and c.actif
  limit 1;

  if v_row.id is null then
    return null;
  end if;
  return v_row;
end;
$$;

revoke all on function public._espace_hash_token(text) from public, anon, authenticated;
revoke all on function public._espace_session_compte(text) from public, anon, authenticated;

-- ------------------------------------------------------------
-- 3) CONNEXION : vérifie le code puis crée la session
--    Même signature et même limitation des tentatives qu'avant ;
--    la réponse contient en plus session_token et expires_at.
-- ------------------------------------------------------------
create or replace function public.check_espace_code(p_espace text, p_role text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code    text := trim(coalesce(p_code, ''));
  v_key     text := 'espace:' || coalesce(p_espace, '') || ':' || coalesce(p_role, '') || ':' || md5(v_code);
  v_min     integer;
  v_row     public.espace_comptes%rowtype;
  v_token   text;
  v_expires timestamptz := now() + interval '12 hours';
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

  -- Nettoyage opportuniste des sessions expirées (≈ 5 % des connexions)
  if random() < 0.05 then
    delete from public.espace_sessions where expires_at < now();
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.espace_sessions (token_hash, compte_id, expires_at)
  values (public._espace_hash_token(v_token), v_row.id, v_expires);

  return jsonb_build_object(
    'ok', true, 'id', v_row.id, 'nom', v_row.nom, 'structure', v_row.structure,
    'role', v_row.role, 'espace', v_row.espace,
    'session_token', v_token, 'expires_at', v_expires
  );
end;
$$;

revoke all on function public.check_espace_code(text, text, text) from public;
grant execute on function public.check_espace_code(text, text, text) to anon, authenticated;

-- ------------------------------------------------------------
-- 4) VÉRIFIER UNE SESSION (au chargement de la page)
--    Renvoie le compte si le jeton est valide, { ok:false } sinon.
-- ------------------------------------------------------------
create or replace function public.espace_session_info(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.espace_comptes%rowtype;
begin
  v_row := public._espace_session_compte(p_token);
  if v_row.id is null then
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object(
    'ok', true, 'id', v_row.id, 'nom', v_row.nom, 'structure', v_row.structure,
    'role', v_row.role, 'espace', v_row.espace
  );
end;
$$;

revoke all on function public.espace_session_info(text) from public;
grant execute on function public.espace_session_info(text) to anon, authenticated;

-- ------------------------------------------------------------
-- 5) DÉCONNEXION : supprime la session côté serveur
-- ------------------------------------------------------------
create or replace function public.espace_logout(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  delete from public.espace_sessions where token_hash = public._espace_hash_token(p_token);
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.espace_logout(text) from public;
grant execute on function public.espace_logout(text) to anon, authenticated;

-- ------------------------------------------------------------
-- 6) MODÈLE POUR LES FUTURES RPC DE DONNÉES (ne pas exécuter)
--
--  create or replace function public.unilink_list_filieres(p_token text)
--  returns jsonb language plpgsql security definer
--  set search_path = public, extensions as $$
--  declare v_compte public.espace_comptes%rowtype;
--  begin
--    v_compte := public._espace_session_compte(p_token);
--    if v_compte.id is null or v_compte.espace <> 'unilink'
--       or v_compte.role <> 'etablissement' then
--      return jsonb_build_object('ok', false, 'error', 'Accès refusé');
--    end if;
--    -- ... ne lire que les lignes de v_compte.id ...
--  end; $$;
--
-- 7) DÉCONNECTER TOUS LES APPAREILS D'UN COMPTE (en cas de doute)
--
--  delete from public.espace_sessions
--   where compte_id = (select id from public.espace_comptes
--                       where espace = 'global' and role = 'superadmin');
-- ============================================================
--  FIN DE LA MIGRATION
-- ============================================================
