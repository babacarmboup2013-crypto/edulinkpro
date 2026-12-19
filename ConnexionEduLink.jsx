import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, ChevronRight, Eye, EyeOff, KeyRound, Loader2, School,
} from 'lucide-react';
import {
  verifierCode, espaceDe, roleDe,
} from './lib/espaces.js';

/* ================================================================
   Connexion EduLink Pro — style « Unilink » (simple et classe)
   Deux colonnes : aside marque à gauche, formulaire à droite.
   ================================================================ */

const THEME = {
  accent: '#c89b3c',   // doré EduLink
  pale: '#fdf3e3',
  ink: '#16233d',
  muted: '#5f6b80',
  border: '#d7dbe6',
};

const css = `
.ce-link{min-height:100vh;background:#f6f7fb;color:${THEME.ink};font-family:'Manrope','Segoe UI',system-ui,sans-serif}
.ce-link *{box-sizing:border-box}
.ce-link h1,.ce-link h2,.ce-link h3{font-family:'Sora','Manrope',system-ui,sans-serif;margin:0;letter-spacing:-.02em}
.ce-link p{margin:0;color:${THEME.muted};line-height:1.6}
.ce-link button{font:inherit;cursor:pointer}
.ce-login{display:grid;grid-template-columns:1fr 1.1fr;min-height:100vh}
@media(max-width:860px){.ce-login{grid-template-columns:1fr}}
.ce-side{background:linear-gradient(150deg,#101c33,#1b2a4a 60%,${THEME.accent});color:#fff;padding:48px 48px 60px;display:flex;flex-direction:column;justify-content:space-between}
.ce-side .ce-ic{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:rgba(255,255,255,.14);color:#fff;margin-bottom:14px}
.ce-side h2{font-size:2rem;color:#fff;margin-top:18px}
.ce-side p{color:#d3dbea;margin-top:12px;max-width:460px;font-size:15px}
.ce-form-zone{display:flex;align-items:center;justify-content:center;padding:32px 20px}
.ce-form{width:min(440px,100%);display:flex;flex-direction:column;gap:16px}
.ce-back{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:${THEME.muted};padding:0;font-size:14px;font-weight:600}
.ce-back:hover{color:${THEME.ink}}
.ce-field label{display:block;font-size:13px;font-weight:700;margin-bottom:6px;color:${THEME.ink}}
.ce-input{display:flex;align-items:center;gap:8px;border:1px solid ${THEME.border};background:#fff;border-radius:12px;padding:0 12px}
.ce-input:focus-within{border-color:${THEME.accent};box-shadow:0 0 0 3px ${THEME.pale}}
.ce-input input{flex:1;border:0;outline:0;padding:13px 0;font:inherit;background:none;min-width:0}
.ce-input button{background:none;border:0;color:#7a859a;display:grid;place-items:center}
.ce-hint{font-size:12.5px;margin-top:6px;color:#7a859a}
.ce-err{background:#fdecec;color:#a12626;border:1px solid #f5c2c2;border-radius:10px;padding:10px 12px;font-size:14px}
.ce-btn{display:inline-flex;justify-content:center;align-items:center;gap:8px;background:${THEME.accent};color:#fff;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:15px}
.ce-btn:disabled{opacity:.6;cursor:wait}
.ce-btn:not(:disabled):hover{filter:brightness(.93)}
.ce-spin{animation:ceSpin 1s linear infinite}
@keyframes ceSpin{to{transform:rotate(360deg)}}
.ce-avis{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:12px;background:#fff7e0;border:1px solid #e8d08a;color:#6b4e0e;padding:10px 12px 10px 16px;border-radius:12px;font-size:14px;font-weight:600;box-shadow:0 12px 30px -14px rgba(16,28,51,.35);max-width:calc(100% - 32px)}
.ce-avis button{background:none;border:0;font-size:20px;line-height:1;color:inherit;padding:0 4px}
`;

function useInjectCss() {
  useEffect(() => {
    const el = document.getElementById('ce-edu-link-style');
    if (el) return;
    const style = document.createElement('style');
    style.id = 'ce-edu-link-style';
    style.textContent = css;
    document.head.appendChild(style);
    return () => { /* on laisse le style en place */ };
  }, []);
}

export default function ConnexionEduLink({ onRetour, onConnecte }) {
  useInjectCss();
  const e = espaceDe('edulink');
  const r = roleDe('edulink', 'ecole');
  const [code, setCode] = useState('');
  const [voir, setVoir] = useState(false);
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');

  async function soumettre(ev) {
    ev.preventDefault();
    if (busy) return;
    setErreur('');
    setBusy(true);
    const res = await verifierCode('edulink', 'ecole', code);
    setBusy(false);
    if (res.ok) {
      setErreur('');
      onConnecte(res.compte);
    } else {
      setErreur(res.message || "Code d'accès incorrect.");
    }
  }

  return (
    <div className="ce-link">
      <aside className="ce-side">
        <div className="ce-ic"><School size={28} /></div>
        <div>
          <h2>Espace {e.nom}</h2>
          <p>{e.soustitre}. {e.description}</p>
        </div>
        <p style={{ fontSize: 13, marginTop: 10 }}>
          Votre code d'accès est personnel. Ne le communiquez à personne.
        </p>
      </aside>
      <div className="ce-form-zone">
        <form className="ce-form" onSubmit={soumettre}>
          <button type="button" className="ce-back" onClick={onRetour}>
            <ArrowLeft size={16} /> Changer d'espace
          </button>
          <div>
            <h1 style={{ fontSize: '1.7rem', color: THEME.ink }}>Connexion</h1>
            <p style={{ marginTop: 6 }}>Espace {e.nom}</p>
          </div>
          <div className="ce-field">
            <label htmlFor="ce-code">Code d'accès</label>
            <div className="ce-input">
              <KeyRound size={18} color="#7a859a" />
              <input
                id="ce-code"
                type={voir ? 'text' : 'password'}
                autoComplete="off"
                value={code}
                onChange={(ev) => setCode(ev.target.value)}
                placeholder="Saisissez votre code"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setVoir((v) => !v)}
                aria-label={voir ? 'Masquer le code' : 'Afficher le code'}
              >
                {voir ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="ce-hint">{r?.aide}</div>
          </div>
          {erreur && <div className="ce-err" role="alert">{erreur}</div>}
          <button className="ce-btn" type="submit" disabled={busy || !code.trim()}>
            {busy ? (
              <>
                <Loader2 size={18} className="ce-spin" /> Vérification…
              </>
            ) : (
              <>
                Se connecter <ChevronRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
