import { describe, it, expect, vi } from 'vitest';
import {
  ESPACES, SUPERADMIN, espaceDe, roleDe, lireReponse, verifierCode, verifierSession, deconnecter,
  chargerSession, enregistrerSession, effacerSession, SESSION_KEY,
} from './espaces.js';

const cfg = (fetchFn) => ({ url: 'https://x.supabase.co', key: 'anon', fetchFn });
const reponse = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const TOKEN = 'a'.repeat(64);
const PLUS_TARD = new Date(Date.now() + 3600e3).toISOString();

function memoire() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

describe('espaces', () => {
  it('déclare les trois espaces et les profils demandés', () => {
    expect(Object.keys(ESPACES)).toEqual(['edulink', 'unilink', 'cours']);
    expect(ESPACES.unilink.roles.map((r) => r.id)).toEqual(['etablissement', 'etudiant', 'enseignant']);
    expect(ESPACES.cours.roles.map((r) => r.id)).toEqual(['parent', 'tuteur', 'admin']);
    for (const id of ['unilink', 'cours']) {
      for (const r of ESPACES[id].roles) expect(ESPACES[id].modules[r.id]?.length).toBeGreaterThan(0);
    }
  });

  it('refuse un profil qui ne correspond pas à l’espace', () => {
    expect(roleDe('unilink', 'tuteur')).toBeNull();
    expect(roleDe('cours', 'tuteur')?.label).toBe('Tuteur / répétiteur');
  });

  it('traduit les réponses du serveur et garde le jeton de session', () => {
    expect(lireReponse({ ok: true, id: 'a', nom: 'ISG', role: 'etablissement', espace: 'unilink', session_token: TOKEN, expires_at: PLUS_TARD }))
      .toEqual({ ok: true, compte: { id: 'a', nom: 'ISG', structure: '', role: 'etablissement', espace: 'unilink', token: TOKEN, expiresAt: PLUS_TARD } });
    expect(lireReponse({ ok: false, locked: true, retry_after_min: 3 }).message).toMatch(/3 minutes/);
    expect(lireReponse({ ok: false }).message).toMatch(/incorrect/);
    expect(lireReponse(null).ok).toBe(false);
  });

  it('refuse une connexion sans jeton de session valide', () => {
    const sansJeton = lireReponse({ ok: true, id: 'a', nom: 'ISG', role: 'etablissement', espace: 'unilink' });
    expect(sansJeton.ok).toBe(false);
    expect(sansJeton.message).toMatch(/mis à jour/);
    expect(lireReponse({ ok: true, id: 'a', role: 'etablissement', espace: 'unilink', session_token: 'court' }).ok).toBe(false);
  });

  it('envoie le code à la RPC et renvoie le compte', async () => {
    const fetchFn = vi.fn(async () => reponse(200, { ok: true, id: '1', nom: 'Awa', role: 'tuteur', espace: 'cours', session_token: TOKEN }));
    const r = await verifierCode('cours', 'tuteur', '  ABC123 ', cfg(fetchFn));
    expect(r.ok).toBe(true);
    expect(r.compte.token).toBe(TOKEN);
    const [url, opts] = fetchFn.mock.calls[0];
    expect(url).toBe('https://x.supabase.co/rest/v1/rpc/check_espace_code');
    expect(JSON.parse(opts.body)).toEqual({ p_espace: 'cours', p_role: 'tuteur', p_code: 'ABC123' });
  });

  it('ne contacte pas le serveur pour un code trop court ou un profil invalide', async () => {
    const fetchFn = vi.fn();
    expect((await verifierCode('unilink', 'etudiant', 'ab', cfg(fetchFn))).ok).toBe(false);
    expect((await verifierCode('unilink', 'tuteur', 'ABCDEF', cfg(fetchFn))).ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('gère les pannes réseau et les erreurs serveur', async () => {
    const panne = await verifierCode('unilink', 'etudiant', 'ABCDEF', cfg(async () => { throw new Error('offline'); }));
    expect(panne.message).toMatch(/Internet/);
    const err = await verifierCode('unilink', 'etudiant', 'ABCDEF', cfg(async () => reponse(500, null)));
    expect(err.message).toMatch(/500/);
  });

  it('déclare le Super Admin hors de la liste publique des espaces', () => {
    expect(Object.keys(ESPACES)).not.toContain('global');
    expect(espaceDe('global')).toBe(SUPERADMIN);
    expect(espaceDe('unilink')).toBe(ESPACES.unilink);
    expect(espaceDe('inconnu')).toBeNull();
    expect(roleDe('global', 'superadmin')?.label).toBe('Super Admin');
    expect(roleDe('global', 'admin')).toBeNull();
    expect(SUPERADMIN.modules.superadmin.length).toBeGreaterThan(0);
  });

  it('vérifie le code Super Admin par la même RPC', async () => {
    const fetchFn = vi.fn(async () => reponse(200, { ok: true, id: 's', nom: 'Super Admin', role: 'superadmin', espace: 'global', session_token: TOKEN }));
    const r = await verifierCode('global', 'superadmin', 'SA-CODE-LONG', cfg(fetchFn));
    expect(r.ok).toBe(true);
    expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual({ p_espace: 'global', p_role: 'superadmin', p_code: 'SA-CODE-LONG' });
    const s = memoire();
    enregistrerSession(r.compte, s);
    expect(chargerSession(s)?.role).toBe('superadmin');
  });

  it('revérifie la session auprès du serveur et reprend le profil renvoyé', async () => {
    const local = { id: '1', nom: 'Ancien nom', role: 'etablissement', espace: 'unilink', token: TOKEN };
    const fetchFn = vi.fn(async () => reponse(200, { ok: true, id: '1', nom: 'ISG', structure: 'Dakar', role: 'etablissement', espace: 'unilink' }));
    const r = await verifierSession(local, cfg(fetchFn));
    expect(r.ok).toBe(true);
    expect(r.compte).toMatchObject({ nom: 'ISG', structure: 'Dakar', token: TOKEN });
    const [url, opts] = fetchFn.mock.calls[0];
    expect(url).toBe('https://x.supabase.co/rest/v1/rpc/espace_session_info');
    expect(JSON.parse(opts.body)).toEqual({ p_token: TOKEN });
  });

  it('distingue une session refusée d’un serveur injoignable', async () => {
    const local = { id: '1', role: 'etablissement', espace: 'unilink', token: TOKEN };
    expect((await verifierSession(local, cfg(async () => reponse(200, { ok: false })))).ok).toBe(false);
    expect((await verifierSession(local, cfg(async () => reponse(404, null)))).ok).toBe(false);
    expect((await verifierSession(local, cfg(async () => { throw new Error('offline'); }))).ok).toBeNull();
    expect((await verifierSession(local, cfg(async () => reponse(503, null)))).ok).toBeNull();
    const fetchFn = vi.fn();
    expect((await verifierSession({ ...local, token: undefined }, cfg(fetchFn))).ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('révoque la session au serveur à la déconnexion', async () => {
    const fetchFn = vi.fn(async () => reponse(200, { ok: true }));
    await deconnecter({ token: TOKEN }, cfg(fetchFn));
    expect(fetchFn.mock.calls[0][0]).toBe('https://x.supabase.co/rest/v1/rpc/espace_logout');
    expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual({ p_token: TOKEN });
    await expect(deconnecter({ token: TOKEN }, cfg(async () => { throw new Error('offline'); }))).resolves.toBeUndefined();
  });

  it('conserve, relit et efface la session', () => {
    const s = memoire();
    const compte = { id: '1', nom: 'ISG', structure: 'Dakar', role: 'etablissement', espace: 'unilink', token: TOKEN, expiresAt: PLUS_TARD };
    enregistrerSession(compte, s);
    expect(chargerSession(s)).toEqual(compte);
    s.setItem(SESSION_KEY, JSON.stringify({ ...compte, role: 'pirate' }));
    expect(chargerSession(s)).toBeNull();
    s.setItem(SESSION_KEY, JSON.stringify({ ...compte, token: undefined }));
    expect(chargerSession(s)).toBeNull();
    s.setItem(SESSION_KEY, JSON.stringify({ ...compte, expiresAt: new Date(Date.now() - 1000).toISOString() }));
    expect(chargerSession(s)).toBeNull();
    s.setItem(SESSION_KEY, '{abîmé');
    expect(chargerSession(s)).toBeNull();
    effacerSession(s);
    expect(chargerSession(s)).toBeNull();
  });
});
