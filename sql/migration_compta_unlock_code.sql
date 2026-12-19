-- Migration: code de déverrouillage Comptabilité (distinct du mot de passe Super Admin)
-- À exécuter dans l'éditeur SQL Supabase.
--
-- - Le Super Admin définit un code global de déverrouillage Comptabilité.
-- - Ce code n'est PAS le mot de passe de connexion Super Admin.
-- - Les profils non-Comptable (directeur, secrétaire, etc.) le saisissent pour accéder à la Comptabilité
--   quand elle est verrouillée (préscolaire/élémentaire, ou groupe verrouillé).

create table if not exists public.ief_config (
  key text primary key,
  value text
);

alter table public.ief_config enable row level security;
revoke all on public.ief_config from anon, authenticated;

-- Définit / remplace le code de déverrouillage Comptabilité (Super Admin racine uniquement).
create or replace function public.set_compta_unlock_code(p_admin_code text, p_new_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_check jsonb;
  v_code text;
begin
  v_check := public.check_admin_code(p_admin_code);
  if coalesce((v_check ->> 'ok')::boolean, false) is not true or (v_check ->> 'ief_id') is not null then
    return jsonb_build_object('ok', false, 'error', 'Code Super Admin invalide');
  end if;

  v_code := trim(coalesce(p_new_code, ''));
  if length(v_code) < 4 then
    return jsonb_build_object('ok', false, 'error', 'Le code doit contenir au moins 4 caractères');
  end if;

  insert into public.ief_config(key, value)
  values ('compta_unlock_code', v_code)
  on conflict (key) do update set value = excluded.value;

  return jsonb_build_object('ok', true);
end;
$$;

-- Vérifie le code de déverrouillage Comptabilité (ne révèle pas le code).
create or replace function public.check_compta_unlock_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key text;
  v_expected text;
  v_ok boolean;
begin
  if coalesce(trim(p_code), '') = '' then return false; end if;
  v_key := 'compta_unlock:global';
  if public._rl_is_locked(v_key) then
    raise exception 'Trop de tentatives. Réessayez dans % minute(s).', public._rl_remaining_minutes(v_key);
  end if;

  select value into v_expected from public.ief_config where key = 'compta_unlock_code' limit 1;
  if coalesce(trim(v_expected), '') = '' then
    -- Aucun code défini : refuser (le Super Admin doit le définir). Ne pas compter comme tentative.
    return false;
  end if;

  v_ok := lower(trim(p_code)) = lower(trim(v_expected));
  if v_ok then perform public._rl_success(v_key); else perform public._rl_fail(v_key); end if;
  return v_ok;
end;
$$;

-- Indique si un code de déverrouillage Comptabilité est défini (sans révéler le code).
create or replace function public.has_compta_unlock_code()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.ief_config
    where key = 'compta_unlock_code' and coalesce(trim(value), '') <> ''
  );
$$;

revoke all on function public.set_compta_unlock_code(text, text) from public;
revoke all on function public.check_compta_unlock_code(text) from public;
revoke all on function public.has_compta_unlock_code() from public;
grant execute on function public.set_compta_unlock_code(text, text) to anon, authenticated, service_role;
grant execute on function public.check_compta_unlock_code(text) to anon, authenticated, service_role;
grant execute on function public.has_compta_unlock_code() to anon, authenticated, service_role;
