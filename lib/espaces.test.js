import { describe, it, expect, vi } from 'vitest';
import {
  ESPACES, SUPERADMIN, espaceDe, roleDe, lireReponse, verifierCode,
  chargerSession, enregistrerSession, effacerSession, SESSION_KEY,
} from './espaces.js';

const cfg = (fetchFn) => ({ url: 'https://x.supabase.co', key: 'anon', fetchFn });
const reponse = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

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

  it('traduit les réponses du serveur', () => {
    expect(lireReponse({ ok: true, id: 'a', nom: 'ISG', role: 'etablissement', espace: 'unilink' }))
      .toEqual({ ok: true, compte: { id: 'a', nom: 'ISG', structure: '', role: 'etablissement', espace: 'unilink' } });
    expect(lireReponse({ ok: false, locked: true, retry_after_min: 3 }).message).toMatch(/3 minutes/);
    expect(lireReponse({ ok: false }).message).toMatch(/incorrect/);
    expect(lireReponse(null).ok).toBe(false);
  });

  it('envoie le code à la RPC et renvoie le compte', async () => {
    const fetchFn = vi.fn(async () => reponse(200, { ok: true, id: '1', nom: 'Awa', role: 'tuteur', espace: 'cours' }));
    const r = await verifierCode('cours', 'tuteur', '  ABC123 ', cfg(fetchFn));
    expect(r.ok).toBe(true);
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
    const fetchFn = vi.fn(async () => reponse(200, { ok: true, id: 's', nom: 'Super Admin', role: 'superadmin', espace: 'global' }));
    const r = await verifierCode('global', 'superadmin', 'SA-CODE-LONG', cfg(fetchFn));
    expect(r.ok).toBe(true);
    expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual({ p_espace: 'global', p_role: 'superadmin', p_code: 'SA-CODE-LONG' });
    const s = memoire();
    enregistrerSession(r.compte, s);
    expect(chargerSession(s)?.role).toBe('superadmin');
  });

  it('conserve, relit et efface la session', () => {
    const s = memoire();
    const compte = { id: '1', nom: 'ISG', structure: 'Dakar', role: 'etablissement', espace: 'unilink' };
    enregistrerSession(compte, s);
    expect(chargerSession(s)).toEqual(compte);
    s.setItem(SESSION_KEY, JSON.stringify({ ...compte, role: 'pirate' }));
    expect(chargerSession(s)).toBeNull();
    s.setItem(SESSION_KEY, '{abîmé');
    expect(chargerSession(s)).toBeNull();
    effacerSession(s);
    expect(chargerSession(s)).toBeNull();
  });
});
