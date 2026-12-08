import React, { useEffect, useState } from 'react';
import {
  School, GraduationCap, Home, ArrowLeft, ChevronRight, Eye, EyeOff, Loader2,
  LogOut, KeyRound, Building2, User, Users, BookOpen, Briefcase, ShieldCheck, Laptop,
} from 'lucide-react';
import {
  ESPACES, SUPERADMIN, espaceDe, roleDe, verifierCode, verifierSession, deconnecter,
  chargerSession, enregistrerSession, effacerSession,
} from './lib/espaces.js';

/* ================================================================
   Choix de l'espace : EduLink Pro | Unilink Pro | Cours à Domicile.
   Charte de la page d'accueil : navy #1b2a4a, doré #c89b3c.
   Navigation par ancre : #unilink, #cours (l'espace EduLink Pro
   ouvre la connexion existante, connect.html).
   ================================================================ */

const BASE = import.meta.env.BASE_URL;

const THEMES = {
  edulink: { accent: ESPACES.edulink.couleur, pale: ESPACES.edulink.pale, Icon: School },
  unilink: { accent: ESPACES.unilink.couleur, pale: ESPACES.unilink.pale, Icon: GraduationCap },
  cours: { accent: ESPACES.cours.couleur, pale: ESPACES.cours.pale, Icon: Home },
  [SUPERADMIN.id]: { accent: SUPERADMIN.couleur, pale: SUPERADMIN.pale, Icon: ShieldCheck },
};

const ROLE_ICONS = {
  etablissement: Building2, etudiant: GraduationCap, enseignant: BookOpen,
  parent: Users, tuteur: User, admin: ShieldCheck, superadmin: ShieldCheck,
};

const css = `
.esp{min-height:100vh;background:#f6f7fb;color:#16233d;font-family:'Manrope','Segoe UI',system-ui,sans-serif}
.esp *{box-sizing:border-box}
.esp h1,.esp h2,.esp h3{font-family:'Sora','Manrope',system-ui,sans-serif;margin:0;letter-spacing:-.02em}
.esp p{margin:0;color:#5f6b80;line-height:1.6}
.esp button{font:inherit;cursor:pointer}
.esp-top{background:linear-gradient(135deg,#101c33,#1b2a4a);color:#fff;padding:18px 0 110px}
.esp-wrap{width:min(1120px,calc(100% - 40px));margin:0 auto}
.esp-bar{display:flex;align-items:center;justify-content:space-between;gap:12px}
.esp-brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800;font-size:18px}
.esp-brand img{width:36px;height:36px}
.esp-brand span{color:#e0bd6d}
.esp-link{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:9px 16px;border-radius:10px;font-size:14px;text-decoration:none}
.esp-link:hover{background:rgba(255,255,255,.16)}
.esp-head{text-align:center;margin-top:54px}
.esp-head h1{font-size:clamp(1.7rem,4vw,2.6rem);color:#fff}
.esp-head p{color:#c9d2e3;margin-top:10px;font-size:16px}
.esp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:-72px;padding-bottom:60px}
@media(max-width:900px){.esp-grid{grid-template-columns:1fr}}
.esp-card{position:relative;text-align:left;background:#fff;border:1px solid #e6e8f0;border-radius:20px;padding:28px 26px 24px;display:flex;flex-direction:column;gap:14px;box-shadow:0 18px 40px -24px rgba(16,28,51,.35);transition:transform .25s,box-shadow .25s,border-color .25s;color:inherit;text-decoration:none;overflow:hidden}
.esp-card::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:var(--a)}
.esp-card:hover,.esp-card:focus-visible{transform:translateY(-6px);box-shadow:0 26px 50px -24px rgba(16,28,51,.45);border-color:var(--a);outline:none}
.esp-ic{width:58px;height:58px;border-radius:16px;display:grid;place-items:center;background:var(--p);color:var(--a)}
.esp-card h2{font-size:1.35rem}
.esp-sub{font-size:13px;font-weight:700;color:var(--a);text-transform:uppercase;letter-spacing:.06em}
.esp-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.esp-tags span{font-size:12px;padding:4px 10px;border-radius:99px;background:#f1f3f8;color:#3b4760}
.esp-go{margin-top:auto;display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--a);padding-top:8px}
.esp-login{display:grid;grid-template-columns:1fr 1.1fr;min-height:100vh}
@media(max-width:860px){.esp-login{grid-template-columns:1fr}.esp-side{display:none}}
.esp-side{background:linear-gradient(150deg,#101c33,#1b2a4a 60%,var(--a));color:#fff;padding:48px;display:flex;flex-direction:column;justify-content:space-between}
.esp-side h2{font-size:2rem;color:#fff;margin-top:18px}
.esp-side p{color:#d3dbea;margin-top:12px;max-width:420px}
.esp-side .esp-ic{background:rgba(255,255,255,.14);color:#fff}
.esp-form-zone{display:flex;align-items:center;justify-content:center;padding:32px 20px}
.esp-form{width:min(440px,100%);display:flex;flex-direction:column;gap:18px}
.esp-back{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:#5f6b80;padding:0}
.esp-back:hover{color:#16233d}
.esp-roles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.esp-role{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border:1px solid #e6e8f0;background:#fff;border-radius:12px;font-size:12.5px;font-weight:600;color:#3b4760;text-align:center}
.esp-role.on{border-color:var(--a);background:var(--p);color:var(--a)}
.esp-field label{display:block;font-size:13px;font-weight:700;margin-bottom:6px}
.esp-input{display:flex;align-items:center;gap:8px;border:1px solid #d7dbe6;background:#fff;border-radius:12px;padding:0 12px}
.esp-input:focus-within{border-color:var(--a);box-shadow:0 0 0 3px var(--p)}
.esp-input input{flex:1;border:0;outline:0;padding:13px 0;font:inherit;background:none;min-width:0}
.esp-input button{background:none;border:0;color:#5f6b80;display:grid;place-items:center}
.esp-hint{font-size:12.5px;margin-top:6px;color:#7a859a}
.esp-err{background:#fdecec;color:#a12626;border:1px solid #f5c2c2;border-radius:10px;padding:10px 12px;font-size:14px}
.esp-btn{display:inline-flex;justify-content:center;align-items:center;gap:8px;background:var(--a);color:#fff;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:15px}
.esp-btn:disabled{opacity:.6;cursor:wait}
.esp-btn:not(:disabled):hover{filter:brightness(.93)}
.esp-spin{animation:espSpin 1s linear infinite}
@keyframes espSpin{to{transform:rotate(360deg)}}
.esp-dash-head{background:linear-gradient(135deg,#101c33,#1b2a4a);color:#fff;padding:18px 0 34px}
.esp-dash-head h1{color:#fff;font-size:1.7rem;margin-top:30px}
.esp-dash-head p{color:#c9d2e3;margin-top:6px}
.esp-mods{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;padding:30px 0 60px}
.esp-mod{background:#fff;border:1px solid #e6e8f0;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:10px}
.esp-mod .esp-ic{width:44px;height:44px;border-radius:12px}
.esp-soon{align-self:flex-start;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:#f1f3f8;color:#7a859a}
.esp-avis{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:12px;background:#fff7e0;border:1px solid #e8d08a;color:#6b4e0e;padding:10px 12px 10px 16px;border-radius:12px;font-size:14px;font-weight:600;box-shadow:0 12px 30px -14px rgba(16,28,51,.35);max-width:calc(100% - 32px)}
.esp-avis button{background:none;border:0;font-size:20px;line-height:1;color:inherit;padding:0 4px}
.esp-note{background:var(--p);border:1px solid var(--a);border-radius:14px;padding:14px 16px;margin-top:26px;color:#16233d;font-size:14px}
`;

function vars(espaceId) {
  const t = THEMES[espaceId];
  return { '--a': t.accent, '--p': t.pale };
}

// #unilink, #cours : espaces publics. #admin : Super Admin des espaces
// (aucun lien visible, comme le Super Admin d'EduLink Pro).
function lireAncre() {
  const h = String(window.location.hash || '').replace('#', '').toLowerCase();
  if (h === 'admin' || h === 'superadmin') return SUPERADMIN.id;
  return h === 'unilink' || h === 'cours' ? h : '';
}
function TopBar({ children }) {
  return (
    <div className="esp-bar">
      <a className="esp-brand" href={`${BASE}home.html`}>
        <img src={`${BASE}edulink-favicon.svg`} alt="" />
        <div>EduLink <span>Pro</span></div>
      </a>
      {children}
    </div>
  );
}

/* ---------- 1) Choix de l'espace ---------- */
function Choix({ onChoisir }) {
  const cartes = [
    { id: 'edulink', tags: ['Élémentaire', 'Collège', 'Lycée'] },
    { id: 'unilink', tags: ['Université', 'Institut', 'Formation professionnelle'] },
    { id: 'cours', tags: ['À domicile', 'En ligne', 'Tutorat'] },
  ];
  return (
    <>
      <div className="esp-top">
        <div className="esp-wrap">
          <TopBar>
            <a className="esp-link" href={`${BASE}home.html`}><ArrowLeft size={16} /> Accueil</a>
          </TopBar>
          <div className="esp-head">
            <h1>Choisissez votre espace</h1>
            <p>Sélectionnez l'espace auquel vous souhaitez vous connecter.</p>
          </div>
        </div>
      </div>
      <div className="esp-wrap esp-grid">
        {cartes.map(({ id, tags }) => {
          const e = ESPACES[id];
          const { Icon } = THEMES[id];
          const contenu = (
            <>
              <div className="esp-ic"><Icon size={30} /></div>
              <div>
                <div className="esp-sub">{e.soustitre}</div>
                <h2>Espace {e.nom}</h2>
              </div>
              <p>{e.description}</p>
              <div className="esp-tags">{tags.map((t) => <span key={t}>{t}</span>)}</div>
              <span className="esp-go">Se connecter <ChevronRight size={18} /></span>
            </>
          );
          return id === 'edulink'
            ? <a key={id} className="esp-card" style={vars(id)} href={`${BASE}connect.html`}>{contenu}</a>
            : <button key={id} type="button" className="esp-card" style={vars(id)} onClick={() => onChoisir(id)}>{contenu}</button>;
        })}
      </div>
    </>
  );
}

/* ---------- 2) Connexion à Unilink Pro ou Cours à Domicile ---------- */
function Connexion({ espaceId, onRetour, onConnecte }) {
  const e = espaceDe(espaceId);
  const { Icon } = THEMES[espaceId];
  const [role, setRole] = useState(e.roles[0].id);
  const [code, setCode] = useState('');
  const [voir, setVoir] = useState(false);
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');

  async function soumettre(ev) {
    ev.preventDefault();
    if (busy) return;
    setErreur('');
    setBusy(true);
    const r = await verifierCode(espaceId, role, code);
    setBusy(false);
    if (r.ok) onConnecte(r.compte);
    else setErreur(r.message);
  }

  const roleActif = roleDe(espaceId, role);
  return (
    <div className="esp-login" style={vars(espaceId)}>
      <aside className="esp-side">
        <TopBar />
        <div>
          <div className="esp-ic"><Icon size={30} /></div>
          <h2>Espace {e.nom}</h2>
          <p>{e.soustitre}. {e.description}</p>
        </div>
        <p style={{ fontSize: 13 }}>Votre code d'accès est personnel. Ne le communiquez à personne.</p>
      </aside>
      <div className="esp-form-zone">
        <form className="esp-form" onSubmit={soumettre}>
          <button type="button" className="esp-back" onClick={onRetour}><ArrowLeft size={16} /> Changer d'espace</button>
          <div>
            <h1 style={{ fontSize: '1.6rem' }}>Connexion</h1>
            <p>Espace {e.nom}</p>
          </div>
          {e.roles.length > 1 && <div className="esp-roles" role="radiogroup" aria-label="Profil">
            {e.roles.map((r) => {
              const RIcon = ROLE_ICONS[r.id] || User;
              return (
                <button key={r.id} type="button" role="radio" aria-checked={role === r.id}
                  className={'esp-role' + (role === r.id ? ' on' : '')}
                  onClick={() => { setRole(r.id); setErreur(''); }}>
                  <RIcon size={20} />{r.label}
                </button>
              );
            })}
          </div>}
          <div className="esp-field">
            <label htmlFor="esp-code">Code d'accès</label>
            <div className="esp-input">
              <KeyRound size={18} color="#7a859a" />
              <input id="esp-code" type={voir ? 'text' : 'password'} autoComplete="off" value={code}
                onChange={(ev) => setCode(ev.target.value)} placeholder="Saisissez votre code" autoFocus />
              <button type="button" onClick={() => setVoir((v) => !v)} aria-label={voir ? 'Masquer le code' : 'Afficher le code'}>
                {voir ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="esp-hint">{roleActif?.aide}</div>
          </div>
          {erreur && <div className="esp-err" role="alert">{erreur}</div>}
          <button className="esp-btn" type="submit" disabled={busy || !code.trim()}>
            {busy ? <><Loader2 size={18} className="esp-spin" /> Vérification…</> : <>Se connecter <ChevronRight size={18} /></>}
          </button>
        </form>
      </div>
    </div>
  );
}
/* ---------- 3) Tableau de bord provisoire ---------- */
const MOD_ICONS = [BookOpen, Users, Briefcase, Laptop, GraduationCap, ShieldCheck];

function TableauDeBord({ compte, onDeconnexion }) {
  const e = espaceDe(compte.espace);
  const r = roleDe(compte.espace, compte.role);
  const modules = e.modules[compte.role] || [];
  return (
    <div style={vars(compte.espace)}>
      <div className="esp-dash-head">
        <div className="esp-wrap">
          <TopBar>
            <button type="button" className="esp-link" onClick={onDeconnexion}><LogOut size={16} /> Se déconnecter</button>
          </TopBar>
          <h1>Bienvenue, {compte.nom}</h1>
          <p>Espace {e.nom} · {r?.label}{compte.structure ? ` · ${compte.structure}` : ''}</p>
        </div>
      </div>
      <div className="esp-wrap">
        <div className="esp-note">
          Votre espace est ouvert. Les modules ci-dessous sont en cours de développement et seront activés progressivement.
        </div>
        <div className="esp-mods">
          {modules.map((m, i) => {
            const MIcon = MOD_ICONS[i % MOD_ICONS.length];
            return (
              <div key={m} className="esp-mod">
                <div className="esp-ic"><MIcon size={22} /></div>
                <h3 style={{ fontSize: '1rem' }}>{m}</h3>
                <span className="esp-soon">Bientôt disponible</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function EspacesPage() {
  const [espace, setEspace] = useState(lireAncre);
  const [compte, setCompte] = useState(() => chargerSession());
  const [avis, setAvis] = useState('');

  useEffect(() => {
    const onHash = () => setEspace(lireAncre());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Une session enregistrée dans le navigateur ne suffit pas : le serveur
  // revérifie le jeton (expiration, révocation, compte désactivé).
  useEffect(() => {
    const local = chargerSession();
    if (!local) { effacerSession(); return; }
    let annule = false;
    verifierSession(local).then((r) => {
      if (annule) return;
      if (r.ok === true) { enregistrerSession(r.compte); setCompte(r.compte); }
      else if (r.ok === false) {
        effacerSession();
        setCompte(null);
        setAvis('Votre session a expiré. Reconnectez-vous.');
      }
    });
    return () => { annule = true; };
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [espace, compte]);

  const aller = (id) => { window.location.hash = id; };
  const retour = () => {
    history.pushState('', document.title, window.location.pathname + window.location.search);
    setEspace('');
  };

  let vue;
  if (compte) {
    vue = <TableauDeBord compte={compte} onDeconnexion={() => {
      deconnecter(compte);
      effacerSession();
      setCompte(null);
      retour();
    }} />;
  } else if (espace) {
    vue = <Connexion key={espace} espaceId={espace} onRetour={retour}
      onConnecte={(c) => { enregistrerSession(c); setCompte(c); setAvis(''); }} />;
  } else {
    vue = <Choix onChoisir={aller} />;
  }

  return (
    <>
      <style>{css}</style>
      <div className="esp">
        {avis && (
          <div className="esp-avis" role="status">
            {avis}
            <button type="button" onClick={() => setAvis('')} aria-label="Fermer le message">×</button>
          </div>
        )}
        {vue}
      </div>
    </>
  );
}
