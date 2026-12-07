import React, { useEffect, useState } from 'react';
import ChesterWidget from './components/Chester.jsx';
import { ESPACES } from './lib/espaces.js';

/* ================================================================
   EduLink Pro - Page d'accueil (refonte)
   Charte alignée sur la page de connexion / interface IEF :
   navy #1b2a4a / #101c33, doré #c89b3c, fond #f6f7fb, cartes blanches.
   ================================================================ */

const BRAND = {
  navy: '#1b2a4a',
  navyDark: '#101c33',
  gold: '#c89b3c',
  goldSoft: '#e0bd6d',
  goldPale: '#f8f3e6',
  ink: '#16233d',
  body: '#5f6b80',
  line: '#e6e8f0',
  bg: '#f6f7fb',
  white: '#ffffff',
};

const css = `
/* ===== Animations ===== */
@keyframes edlFadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
@keyframes edlFadeIn{from{opacity:0}to{opacity:1}}
@keyframes edlFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes edlShimmer{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes edlPulseRing{0%{box-shadow:0 0 0 0 rgba(200,155,60,.35)}70%{box-shadow:0 0 0 14px rgba(200,155,60,0)}100%{box-shadow:0 0 0 0 rgba(200,155,60,0)}}

.edl{--navy:${BRAND.navy};--navy2:${BRAND.navyDark};--gold:${BRAND.gold};--gold-soft:${BRAND.goldSoft};--gold-pale:${BRAND.goldPale};--ink:${BRAND.ink};--body:${BRAND.body};--line:${BRAND.line};--bg:${BRAND.bg};--white:${BRAND.white};
  font-family:'Manrope','Segoe UI',system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--bg);line-height:1.6;overflow-x:hidden}
.edl *,.edl *::before,.edl *::after{box-sizing:border-box}
.edl img{display:block;max-width:100%}
.edl a{color:inherit;text-decoration:none}
.edl button{font:inherit;color:inherit;background:none;border:none;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.edl h1,.edl h2,.edl h3,.edl h4,.edl p{margin:0}
.edl ul{list-style:none;margin:0;padding:0}
.edl input,.edl select,.edl textarea{font:inherit;color:inherit;margin:0}
.edl h1,.edl h2,.edl h3{font-family:'Sora','Manrope',system-ui,sans-serif;font-weight:700;letter-spacing:-.02em;line-height:1.15;color:var(--ink)}
.edl h1{font-size:clamp(2rem,4.8vw,3.4rem);line-height:1.1}
.edl h2{font-size:clamp(1.6rem,3.5vw,2.4rem)}
.edl h3{font-size:1.05rem;font-weight:700}
.edl p{color:var(--body)}
.edl .wrap{width:min(1160px,calc(100% - 48px));margin:0 auto}

/* reveal on scroll */
.edl [data-reveal]{opacity:0;transform:translateY(28px);transition:opacity .7s cubic-bezier(.2,.8,.2,1),transform .7s cubic-bezier(.2,.8,.2,1);transition-delay:var(--d,0ms)}
.edl [data-reveal].is-in{opacity:1;transform:translateY(0)}

/* buttons */
.edl-btn{display:inline-flex;align-items:center;gap:10px;padding:14px 28px;border-radius:12px;background:var(--navy);color:#fff;font-size:15px;font-weight:700;border:1px solid transparent;transition:background .2s,box-shadow .2s,transform .2s;white-space:nowrap}
.edl-btn:hover{background:var(--navy2);transform:translateY(-2px);box-shadow:0 10px 24px -10px rgba(27,42,74,.45)}
.edl-btn--gold{background:var(--gold);color:var(--ink);box-shadow:0 8px 24px -10px rgba(200,155,60,.45)}
.edl-btn--gold:hover{background:#b88a2f;color:var(--ink);box-shadow:0 12px 28px -10px rgba(200,155,60,.55)}
.edl-btn--ghost{background:transparent;color:var(--navy);border-color:#d7dbe6}
.edl-btn--ghost:hover{background:#fff;border-color:#bfc8da;box-shadow:none}
.edl-btn--sm{padding:11px 20px;font-size:14px}

/* tag */
.edl-tag{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#9a7428;margin-bottom:14px}
.edl-tag::before{content:"";width:22px;height:2px;border-radius:2px;background:var(--gold)}

/* ===== NAV ===== */
.edl-nav{position:fixed;top:0;left:0;right:0;z-index:120;background:rgba(246,247,251,.92);backdrop-filter:saturate(140%) blur(14px);-webkit-backdrop-filter:saturate(140%) blur(14px);border-bottom:1px solid rgba(230,232,240,.9);transition:box-shadow .25s}
.edl-nav.scrolled{box-shadow:0 6px 24px -12px rgba(22,35,61,.18)}
.edl-nav-in{height:74px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.edl-brand{display:inline-flex;align-items:center;gap:12px;text-decoration:none;flex-shrink:0}
.edl-brand img{width:44px;height:44px;border-radius:12px;box-shadow:0 8px 20px -8px rgba(27,42,74,.35)}
.edl-brand-name{font-size:20px;font-weight:800;color:var(--navy);letter-spacing:-.01em;line-height:1.1}
.edl-brand-name span{color:var(--gold)}
.edl-brand small{display:block;font-size:10px;font-weight:700;color:#7a8499;letter-spacing:.06em;margin-top:2px}
.edl-links{display:flex;align-items:center;gap:4px;list-style:none}
.edl-links a{display:block;padding:10px 14px;font-size:14px;font-weight:600;color:#5a657a;border-radius:10px;transition:color .2s,background .2s}
.edl-links a:hover{color:var(--navy);background:#eef1f6}
.edl-nav-actions{display:flex;align-items:center;gap:10px}
.edl-hamb{display:none;width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:#fff;color:var(--navy);align-items:center;justify-content:center}

/* ===== HERO ===== */
.edl-hero{padding:124px 0 56px;background:linear-gradient(180deg,#f6f7fb 0%,#eef2f8 100%);position:relative;overflow:hidden}
.edl-watermark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:0}
.edl-watermark img{width:min(520px,70vw);height:auto;opacity:.04}
.edl-watermark.sm img{width:min(420px,65vw);opacity:.04}
.edl-hero > .wrap,.edl-band > *,.edl-cta-box > *,.edl-footer > .wrap,.edl-section > .wrap{position:relative;z-index:1}
.edl-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center}
.edl-hero-copy{max-width:620px;animation:edlFadeUp .8s ease both}
.edl-pill{display:inline-flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:12px;font-weight:700;color:var(--navy);box-shadow:0 4px 14px -10px rgba(26,33,56,.2);margin-bottom:22px}
.edl-pill .dot{width:8px;height:8px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 4px rgba(200,155,60,.15);animation:edlPulseRing 2s infinite}
.edl-hero h1{margin-bottom:20px}
.edl-hero h1 .hl{color:#9a7428;position:relative}
.edl-hero-lead{font-size:17px;line-height:1.85;color:#5f6b80;max-width:560px;margin-bottom:28px}
.edl-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:28px}
.edl-hero-trust{display:flex;flex-wrap:wrap;gap:10px 18px;font-size:13px;font-weight:600;color:#5f6b80}
.edl-hero-trust span{display:inline-flex;align-items:center;gap:8px}
.edl-hero-trust .ic{color:#1a9a6a;display:inline-flex}

.edl-hero-visual{position:relative;animation:edlFadeUp .8s .15s ease both}
.edl-mock{background:#fff;border:1px solid var(--line);border-radius:24px;box-shadow:0 20px 50px -24px rgba(26,33,56,.28);overflow:hidden;transform:perspective(1200px) rotateY(-4deg) rotateX(2deg);transition:transform .5s ease, box-shadow .5s ease}
.edl-mock:hover{transform:perspective(1200px) rotateY(0deg) rotateX(0deg) translateY(-4px);box-shadow:0 28px 60px -24px rgba(26,33,56,.32)}
.edl-mock-top{background:linear-gradient(120deg,#1b2a4a 0%,#101c33 72%);padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.edl-mock-top .left{display:flex;align-items:center;gap:10px}
.edl-mock-dots{display:flex;gap:6px}
.edl-mock-dots i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.22);display:block}
.edl-mock-dots i:nth-child(2){background:#e0bd6d}
.edl-mock-title{color:#fff;font-size:13px;font-weight:700}
.edl-mock-badge{background:rgba(200,155,60,.2);color:#e0bd6d;font-size:10px;font-weight:800;padding:5px 10px;border-radius:999px;letter-spacing:.04em}
.edl-mock-body{padding:22px;background:linear-gradient(180deg,#fbfcfe 0%,#f3f6fa 100%)}
.edl-mock-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px}
.edl-mock-stat{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 14px 12px;transition:transform .25s, box-shadow .25s}
.edl-mock-stat:hover{transform:translateY(-4px);box-shadow:0 10px 24px -14px rgba(26,33,56,.22)}
.edl-mock-stat .label{font-size:10px;font-weight:800;color:#7a8499;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.edl-mock-stat .val{font-size:24px;font-weight:800;color:var(--navy);line-height:1}
.edl-mock-stat .val.gold{color:#a8771f}
.edl-mock-bar{height:8px;background:#e9edf3;border-radius:999px;overflow:hidden;margin-top:10px}
.edl-mock-bar > span{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#c89b3c,#e0bd6d);width:0;transition:width 1.2s cubic-bezier(.2,.8,.2,1) .3s}
.edl-mock.is-in .edl-mock-bar > span{width:var(--w)}
.edl-mock-rows{display:flex;flex-direction:column;gap:10px}
.edl-mock-row{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:11px 14px;font-size:12px;color:#5f6b80;transition:transform .2s}
.edl-mock-row:hover{transform:translateX(4px)}
.edl-mock-row .ico{width:30px;height:30px;border-radius:9px;background:#eef2f8;color:var(--navy);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.edl-mock-row b{color:var(--ink)}
.edl-mock-row .ok{margin-left:auto;font-size:10px;font-weight:800;color:#1a8a5c;background:#eaf7f1;padding:4px 8px;border-radius:999px}

.edl-float-card{position:absolute;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 16px;box-shadow:0 14px 30px -16px rgba(26,33,56,.28);display:flex;align-items:center;gap:10px;font-size:12px;font-weight:700;color:var(--ink);animation:edlFloat 5s ease-in-out infinite}
.edl-float-card .fc-ico{width:34px;height:34px;border-radius:10px;background:var(--gold-pale);color:#a8771f;display:flex;align-items:center;justify-content:center}
.edl-float-card.a{left:-18px;bottom:56px;animation-delay:0s}
.edl-float-card.b{right:-10px;top:40px;animation-delay:1.2s}

/* ===== SECTIONS ===== */
.edl-section{padding:72px 0}
.edl-section.alt{background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line);position:relative;overflow:hidden}
.edl-section{position:relative;overflow:hidden}
.edl-sec-head{max-width:640px;margin-bottom:34px}
.edl-sec-head.center{text-align:center;margin-left:auto;margin-right:auto}
.edl-sec-head.center .edl-tag{justify-content:center}
.edl-sec-head h2{margin-bottom:12px}
.edl-sec-head p{font-size:16px;line-height:1.85}

/* feature grid */
.edl-features{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.edl-card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:26px 22px;box-shadow:0 1px 2px rgba(26,33,56,.04),0 16px 34px -24px rgba(26,33,56,.18);transition:transform .28s cubic-bezier(.2,.8,.2,1), box-shadow .28s, border-color .28s;position:relative;overflow:hidden}
.edl-card:hover{transform:translateY(-8px);box-shadow:0 18px 40px -20px rgba(26,33,56,.24);border-color:#d5dced}
.edl-card::after{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#c89b3c,#e0bd6d);transform:scaleX(0);transform-origin:left;transition:transform .35s ease}
.edl-card:hover::after{transform:scaleX(1)}
.edl-card-ico{width:48px;height:48px;border-radius:14px;background:#eef2f8;color:var(--navy);display:flex;align-items:center;justify-content:center;margin-bottom:18px;transition:transform .28s, background .28s, color .28s}
.edl-card:hover .edl-card-ico{transform:scale(1.08) rotate(-4deg);background:var(--gold-pale);color:#a8771f}
.edl-card h3{margin-bottom:8px;font-size:17px}
.edl-card p{font-size:14px;line-height:1.75;color:#647084}

/* steps */
.edl-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.edl-step{background:#fff;border:1px solid var(--line);border-radius:20px;padding:28px 24px;box-shadow:0 1px 2px rgba(26,33,56,.04),0 16px 34px -24px rgba(26,33,56,.18);transition:transform .28s, box-shadow .28s}
.edl-step:hover{transform:translateY(-6px);box-shadow:0 18px 40px -20px rgba(26,33,56,.22)}
.edl-step-n{width:40px;height:40px;border-radius:12px;background:linear-gradient(180deg,#c89b3c,#ddb45a);color:#16233d;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-bottom:16px;box-shadow:0 8px 18px -10px rgba(200,155,60,.6)}
.edl-step h3{margin-bottom:8px;font-size:18px}
.edl-step p{font-size:14px;line-height:1.8;color:#647084}

/* split band */
.edl-band{background:linear-gradient(150deg,#1b2a4a 0%,#101c33 72%);border-radius:24px;padding:40px;display:grid;grid-template-columns:1.1fr .9fr;gap:32px;align-items:center;color:#fff;box-shadow:0 20px 50px -24px rgba(16,28,51,.5);position:relative;overflow:hidden}
.edl-band::before{content:"";position:absolute;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.05);top:-80px;right:-60px;pointer-events:none}
.edl-band .edl-tag{color:#e0bd6d}
.edl-band .edl-tag::before{background:#e0bd6d}
.edl-band h2{color:#fff;margin-bottom:12px}
.edl-band p{color:#c9d5e8;font-size:15px;line-height:1.85;max-width:560px}
.edl-band-list{margin-top:20px;display:flex;flex-direction:column;gap:12px}
.edl-band-list li{display:flex;gap:12px;align-items:flex-start;font-size:14px;color:#dbe5f5;line-height:1.7}
.edl-band-list .tick{width:22px;height:22px;border-radius:7px;background:rgba(200,155,60,.18);color:#e0bd6d;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
.edl-band-panel{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:24px;backdrop-filter:blur(4px)}
.edl-band-panel h3{color:#fff;font-size:16px;margin-bottom:14px}
.edl-kpis{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.edl-kpi{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px;transition:transform .25s, background .25s}
.edl-kpi:hover{transform:translateY(-4px);background:rgba(255,255,255,.1)}
.edl-kpi .k{font-size:11px;font-weight:700;color:#b9c8de;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}
.edl-kpi .v{font-size:22px;font-weight:800;color:#fff}
.edl-kpi .v.gold{color:#e0bd6d}

/* contact */
.edl-contact-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:24px;align-items:stretch}
.edl-contact-cards{display:flex;flex-direction:column;gap:14px}
.edl-contact-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 18px;display:flex;gap:14px;align-items:flex-start;box-shadow:0 1px 2px rgba(26,33,56,.04);transition:transform .25s, box-shadow .25s}
.edl-contact-card:hover{transform:translateY(-4px);box-shadow:0 14px 30px -20px rgba(26,33,56,.2)}
.edl-contact-card .ic{width:46px;height:46px;border-radius:14px;background:#eef2f8;color:var(--navy);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.edl-contact-card .ic.gold{background:var(--gold-pale);color:#a8771f}
.edl-contact-card h4{font-size:15px;font-weight:700;color:var(--ink);margin-bottom:4px}
.edl-contact-card p,.edl-contact-card a{font-size:14px;color:#647084;line-height:1.7}
.edl-contact-card a:hover{color:var(--navy);text-decoration:underline}
.edl-form{background:#fff;border:1px solid var(--line);border-radius:24px;padding:30px;box-shadow:0 1px 2px rgba(26,33,56,.04),0 20px 40px -24px rgba(26,33,56,.16)}
.edl-form h3{font-size:22px;margin-bottom:6px}
.edl-form .sub{font-size:14px;color:#6b7285;margin-bottom:20px}
.edl-form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.edl-field{margin-bottom:14px}
.edl-field label{display:block;font-size:12px;font-weight:700;color:var(--ink);margin-bottom:6px}
.edl-field input,.edl-field select,.edl-field textarea{width:100%;padding:13px 14px;border:1px solid #d7dbe6;border-radius:12px;background:#fbfcfe;font-size:14px;color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s,background .2s}
.edl-field input::placeholder,.edl-field textarea::placeholder{color:#9aa3b2}
.edl-field input:focus,.edl-field select:focus,.edl-field textarea:focus{border-color:#c89b3c;box-shadow:0 0 0 3px rgba(200,155,60,.12);background:#fff}
.edl-field textarea{min-height:120px;resize:vertical}
.edl-form-ok{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:#eaf7f1;color:#1a7a55;font-size:14px;font-weight:600;margin-bottom:14px;border:1px solid #cfead9}

/* CTA */
.edl-cta{padding:32px 0 72px}
.edl-cta-box{background:linear-gradient(150deg,#1b2a4a 0%,#101c33 72%);border-radius:28px;padding:48px 32px;text-align:center;color:#fff;box-shadow:0 24px 54px -24px rgba(16,28,51,.5);position:relative;overflow:hidden}
.edl-cta-box::before,.edl-cta-box::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.05);pointer-events:none}
.edl-cta-box::before{width:260px;height:260px;top:-100px;left:-60px}
.edl-cta-box::after{width:220px;height:220px;bottom:-90px;right:-40px}
.edl-cta-box h2{color:#fff;margin-bottom:12px;position:relative}
.edl-cta-box p{color:#c9d5e8;font-size:16px;line-height:1.85;max-width:640px;margin:0 auto 26px;position:relative}
.edl-cta-box .edl-btn{position:relative}

/* footer */
.edl-footer{padding:28px 0 40px;border-top:1px solid var(--line);background:#f6f7fb}
.edl-footer-in{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
.edl-footer-brand{display:flex;align-items:center;gap:14px}
.edl-footer-brand img{width:44px;height:44px;border-radius:12px}
.edl-footer-brand b{display:block;font-size:16px;color:var(--navy)}
.edl-footer-brand small{font-size:12px;color:#6b7285}
.edl-copy{font-size:13px;color:#6b7285;text-align:right}
.edl-copy b{color:var(--ink)}

/* ===== ESPACES ===== */
.edl-hero h1 .hl2{background:linear-gradient(90deg,#c89b3c,#2f6fd6 55%,#1f9d74);-webkit-background-clip:text;background-clip:text;color:transparent}
.edl-mock{--a:#c89b3c}
.edl-mock-badge{background:color-mix(in srgb,var(--a) 22%,transparent);color:color-mix(in srgb,var(--a) 70%,#fff)}
.edl-mock-bar > span{background:linear-gradient(90deg,var(--a),color-mix(in srgb,var(--a) 55%,#fff))}
.edl-mock-stat .val.acc{color:var(--a)}
.edl-mock-row .ico{background:color-mix(in srgb,var(--a) 12%,#fff);color:var(--a)}
.edl-mock-body{animation:edlFadeIn .45s ease both}
.edl-mock-switch{display:flex;justify-content:center;gap:8px;margin-top:16px}
.edl-mock-switch button{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:#fff;font-size:12px;font-weight:700;color:#5f6b80;transition:all .2s}
.edl-mock-switch button i{width:8px;height:8px;border-radius:50%;background:var(--a);display:block}
.edl-mock-switch button.on{border-color:var(--a);color:var(--ink);box-shadow:0 6px 16px -10px var(--a)}

.edl-espaces{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.edl-esp{--a:#c89b3c;--p:#f8f3e6;position:relative;background:#fff;border:1px solid var(--line);border-radius:22px;padding:30px 26px 26px;display:flex;flex-direction:column;gap:16px;box-shadow:0 1px 2px rgba(26,33,56,.04),0 18px 40px -26px rgba(26,33,56,.25);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,border-color .3s;overflow:hidden}
.edl-esp::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:var(--a)}
.edl-esp::after{content:"";position:absolute;width:220px;height:220px;border-radius:50%;background:var(--p);top:-120px;right:-90px;z-index:0;transition:transform .5s}
.edl-esp > *{position:relative;z-index:1}
.edl-esp:hover{transform:translateY(-8px);border-color:color-mix(in srgb,var(--a) 45%,#fff);box-shadow:0 26px 54px -26px rgba(26,33,56,.35)}
.edl-esp:hover::after{transform:scale(1.25)}
.edl-esp-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.edl-esp-ic{width:56px;height:56px;border-radius:16px;background:var(--p);color:var(--a);display:flex;align-items:center;justify-content:center;border:1px solid color-mix(in srgb,var(--a) 25%,#fff)}
.edl-esp-state{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:#eaf7f1;color:#1a7a55}
.edl-esp-state.soon{background:#f1f3f8;color:#6b7285}
.edl-esp-sub{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--a);margin-bottom:4px}
.edl-esp h3{font-size:1.35rem}
.edl-esp p{font-size:14.5px;line-height:1.75}
.edl-esp-roles{display:flex;flex-wrap:wrap;gap:6px}
.edl-esp-roles span{font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;background:#f1f3f8;color:#3b4760}
.edl-esp-list{display:flex;flex-direction:column;gap:9px;padding-top:14px;border-top:1px dashed var(--line)}
.edl-esp-list li{display:flex;align-items:center;gap:10px;font-size:14px;color:#3b4760}
.edl-esp-list li i{width:20px;height:20px;border-radius:6px;background:var(--p);color:var(--a);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-style:normal}
.edl-esp-go{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 18px;border-radius:12px;background:var(--a);color:#fff;font-weight:700;font-size:14.5px;transition:filter .2s,transform .2s}
.edl-esp-go:hover{filter:brightness(.92);transform:translateY(-1px)}

.edl-tabs{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:-6px 0 28px}
.edl-tabs button{--a:#c89b3c;display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1px solid var(--line);background:#fff;font-size:14px;font-weight:700;color:#5f6b80;transition:all .2s}
.edl-tabs button:hover{color:var(--ink);border-color:#c9cfdc}
.edl-tabs button.on{background:var(--a);border-color:var(--a);color:#fff;box-shadow:0 10px 22px -12px var(--a)}
.edl-tab-panel{animation:edlFadeIn .4s ease both}
.edl-tab-panel .edl-card::after{background:var(--a)}
.edl-tab-panel .edl-card:hover .edl-card-ico{background:var(--p);color:var(--a)}
.edl-soon-note{text-align:center;font-size:13px;color:#7a8499;margin-top:18px}

.edl-nav-cta-mobile{display:none}
.edl-footer-links{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;font-weight:600}
.edl-footer-links a{color:#5f6b80}
.edl-footer-links a:hover{color:var(--navy)}
.edl-footer-links a i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px;vertical-align:middle}

/* responsive */
@media(max-width:1020px){
  .edl-hero-grid,.edl-band,.edl-contact-grid{grid-template-columns:1fr}
  .edl-features{grid-template-columns:repeat(2,1fr)}
  .edl-espaces{grid-template-columns:1fr;max-width:620px;margin:0 auto}
  .edl-hero-visual{max-width:680px;margin:0 auto}
  .edl-float-card{display:none}
}
@media(max-width:860px){
  .edl-links{display:none;position:absolute;top:calc(100% + 10px);left:12px;right:12px;flex-direction:column;align-items:stretch;background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;box-shadow:0 16px 36px -20px rgba(26,33,56,.28)}
  .edl-links.open{display:flex}
  .edl-links a{padding:12px 12px}
  .edl-nav-actions .edl-btn{display:none}
  .edl-hamb{display:inline-flex}
  .edl-links .edl-nav-cta-mobile{display:flex;justify-content:center;margin-top:6px;color:var(--ink);background:var(--gold)}
  .edl-links .edl-nav-cta-mobile:hover{background:#b88a2f;color:var(--ink)}
  .edl-steps{grid-template-columns:1fr}
}
@media(max-width:640px){
  .edl .wrap{width:min(1160px,calc(100% - 32px))}
  .edl-mock-switch{flex-wrap:wrap}
  .edl-hero{padding:104px 0 40px}
  .edl-features,.edl-form-row,.edl-kpis,.edl-mock-stats{grid-template-columns:1fr}
  .edl-section{padding:56px 0}
  .edl-band{padding:28px 22px}
  .edl-cta-box{padding:38px 20px}
  .edl-footer-in{flex-direction:column;align-items:flex-start}
  .edl-copy{text-align:left}
  .edl-hero-actions{flex-direction:column;align-items:stretch}
  .edl-hero-actions .edl-btn{justify-content:center}
}
@media(prefers-reduced-motion:reduce){
  .edl *,.edl *::before,.edl *::after{animation:none!important;transition:none!important}
  .edl [data-reveal]{opacity:1;transform:none}
}
`;

/* ===== Icons (inline, légers) ===== */
const Icon = ({ name, size = 20 }) => {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const icons = {
    check: <><path d="M20 6 9 17l-5-5" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    grad: <><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c0 0 2.5 2 6 2s6-2 6-2v-5" /></>,
    wallet: <><path d="M21 12V7.5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V15" /><path d="M16 12h6v4h-6a2 2 0 1 1 0-4Z" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></>,
    shield: <><path d="M12 3 20 6v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3Z" /><path d="m9 12 2 2 4-5" /></>,
    phone: <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12.81 19.79 19.79 0 0 1 1.11 4.14 2 2 0 0 1 3.09 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L7.09 10a16 16 0 0 0 6.91 6.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 17.92Z" /></>,
    mail: <><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="m22 6-10 7L2 6" /></>,
    wa: <><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" /></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
    spark: <><path d="M12 3 13.8 8.2 19 10 13.8 11.8 12 17 10.2 11.8 5 10 10.2 8.2 12 3Z" /><path d="M19 15 19.9 17.1 22 18 19.9 18.9 19 21 18.1 18.9 16 18 18.1 17.1 19 15Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    school: <><path d="M3 21h18" /><path d="M5 21V10l7-5 7 5v11" /><path d="M10 21v-5h4v5" /><path d="M12 9.5v.01" /></>,
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h5v-6h4v6h5V9.5" /></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /></>,
    laptop: <><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 19h20" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  };
  return <svg {...p}>{icons[name] || icons.check}</svg>;
};

/* ===== Reveal hook ===== */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.edl [data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ===== Mockup (aperçu produit, un par espace) ===== */
const MOCKS = {
  edulink: {
    badge: 'EDULINK PRO',
    stats: [['Élèves', '324', '78%'], ['Réussite', '92%', '92%', true], ['Classes', '12', '60%']],
    rows: [
      ['grad', 'CM2 A', 'moyennes validées', 'À jour'],
      ['wallet', 'Paiements', 'suivi du mois', 'Suivi'],
      ['users', 'Personnel', 'présences du jour', 'OK'],
    ],
  },
  unilink: {
    badge: 'UNILINK PRO',
    stats: [['Étudiants', '1 240', '82%'], ['Filières', '18', '64%'], ['Assiduité', '95%', '95%', true]],
    rows: [
      ['book', 'Licence 2 Gestion', 'emploi du temps publié', 'Publié'],
      ['user', 'Inscriptions', 'semestre 2', 'Ouvertes'],
      ['grad', 'Examens', 'notes du module 3', 'Saisies'],
    ],
  },
  cours: {
    badge: 'COURS À DOMICILE',
    stats: [['Tuteurs', '86', '70%'], ['Séances', '412', '88%'], ['Satisfaction', '4,8/5', '96%', true]],
    rows: [
      ['home', 'Maths 3e', 'à domicile, mardi 17 h', 'Confirmé'],
      ['laptop', 'Anglais', 'cours en ligne, jeudi', 'En ligne'],
      ['calendar', 'Tutorat bac', 'réservation reçue', 'Nouveau'],
    ],
  },
};

function DashboardMock({ espace, onEspace }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 350); return () => clearTimeout(t); }, []);
  const m = MOCKS[espace];
  return (
    <>
      <div className={"edl-mock" + (on ? " is-in" : "")} style={{ "--a": ESPACES[espace].couleur }}
        aria-label={`Aperçu du tableau de bord ${ESPACES[espace].nom}`}>
        <div className="edl-mock-top">
          <div className="left">
            <div className="edl-mock-dots"><i /><i /><i /></div>
            <span className="edl-mock-title">Tableau de bord</span>
          </div>
          <span className="edl-mock-badge">{m.badge}</span>
        </div>
        <div className="edl-mock-body" key={espace}>
          <div className="edl-mock-stats">
            {m.stats.map(([label, val, w, acc]) => (
              <div className="edl-mock-stat" key={label}>
                <div className="label">{label}</div>
                <div className={"val" + (acc ? " acc" : "")}>{val}</div>
                <div className="edl-mock-bar"><span style={{ "--w": w }} /></div>
              </div>
            ))}
          </div>
          <div className="edl-mock-rows">
            {m.rows.map(([ic, b, txt, ok]) => (
              <div className="edl-mock-row" key={b}><span className="ico"><Icon name={ic} size={16} /></span><span><b>{b}</b> — {txt}</span><span className="ok">{ok}</span></div>
            ))}
          </div>
        </div>
      </div>
      <div className="edl-mock-switch" role="tablist" aria-label="Aperçu par espace">
        {ESPACE_IDS.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={espace === id}
            className={espace === id ? 'on' : ''} style={{ "--a": ESPACES[id].couleur }} onClick={() => onEspace(id)}>
            <i /><span>{ESPACES[id].nom}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const ESPACE_IDS = ['edulink', 'unilink', 'cours'];

/* Cartes « Nos espaces » */
const ESPACE_CARTES = {
  edulink: {
    icon: 'school', etat: 'Disponible',
    publics: ['École', 'Personnel', 'Groupe scolaire'],
    points: ['Élèves, classes et inscriptions', 'Notes, bulletins et rapports', 'Paiements et salaires'],
  },
  unilink: {
    icon: 'grad', etat: 'Nouveau',
    publics: ['Établissement', 'Étudiant', 'Enseignant'],
    points: ['Filières, inscriptions et semestres', 'Emplois du temps et présences', 'Examens, notes et attestations'],
  },
  cours: {
    icon: 'home', etat: 'Nouveau',
    publics: ['Parent / élève', 'Tuteur', 'Administrateur'],
    points: ['Cours à domicile et en ligne', 'Réservation de tuteurs', 'Suivi des séances et des progrès'],
  },
};

const FEATURES = {
  edulink: [
    { icon: 'users', title: 'Élèves & inscriptions', desc: "Dossiers, inscriptions et suivi de chaque élève, organisés et accessibles en un instant." },
    { icon: 'grad', title: 'Notes & bulletins', desc: "Saisie des notes, moyennes automatiques et bulletins propres, prêts à imprimer." },
    { icon: 'wallet', title: 'Paiements & salaires', desc: "Scolarité, reçus et paie du personnel suivis clairement, sans tableur dispersé." },
    { icon: 'chart', title: 'Tableaux de bord', desc: "Une vue claire de l'activité : effectifs, réussite, présences et indicateurs clés." },
  ],
  unilink: [
    { icon: 'book', title: 'Filières & formations', desc: "Licences, masters, BTS et formations courtes organisés par niveau, semestre et module." },
    { icon: 'user', title: 'Inscriptions', desc: "Dossiers étudiants et apprenants, réinscriptions et suivi des frais de formation." },
    { icon: 'calendar', title: 'Emplois du temps', desc: "Cours, salles et formateurs planifiés, avec le suivi des présences." },
    { icon: 'grad', title: 'Examens & attestations', desc: "Notes par module, résultats de semestre, relevés et attestations." },
  ],
  cours: [
    { icon: 'search', title: 'Trouver un tuteur', desc: "Tuteurs validés, classés par matière, niveau et quartier." },
    { icon: 'home', title: 'À domicile ou en ligne', desc: "Séances chez l'élève ou en visioconférence, selon le besoin de la famille." },
    { icon: 'calendar', title: 'Réservations', desc: "Créneaux, confirmations et rappels pour les familles comme pour les tuteurs." },
    { icon: 'chart', title: 'Suivi des progrès', desc: "Comptes rendus après chaque séance et vue claire de l'évolution de l'élève." },
  ],
};

const STEPS = [
  { n: '01', title: 'Choisissez votre espace', desc: "EduLink Pro pour l'école, Unilink Pro pour la formation, Cours à Domicile pour le tutorat." },
  { n: '02', title: 'Connectez-vous', desc: "Sélectionnez votre profil et saisissez votre code d'accès personnel. Simple et sécurisé." },
  { n: '03', title: 'Gérez et suivez', desc: "Chaque profil retrouve ses outils, ses tableaux de bord et ses informations au même endroit." },
];

export default function HomePage({ onEnter }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [apercu, setApercu] = useState('edulink');
  const [onglet, setOnglet] = useState('edulink');
  const entrer = (id) => { setMenuOpen(false); onEnter(id); };
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ nom: '', email: '', sujet: '', msg: '' });
  useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (e, id) => {
    if (!id) return;
    e.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 86;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const text = "Bonjour, je vous contacte depuis la page d'accueil EduLink Pro.%0A%0A" +
      "Nom : " + encodeURIComponent(form.nom) +
      "%0AE-mail : " + encodeURIComponent(form.email) +
      "%0ASujet : " + encodeURIComponent(form.sujet) +
      "%0A%0AMessage :%0A" + encodeURIComponent(form.msg);
    window.open("https://wa.me/221774170128?text=" + text, "_blank", "noopener,noreferrer");
    setSent(true);
    setForm({ nom: '', email: '', sujet: '', msg: '' });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <>
      <style>{css}</style>
      <div className="edl">

        {/* ===== NAV ===== */}
        <header className={"edl-nav" + (scrolled ? " scrolled" : "")}>
          <div className="wrap edl-nav-in">
            <a className="edl-brand" href="#accueil" onClick={(e) => go(e, 'accueil')}>
              <img src={import.meta.env.BASE_URL + "edulink-favicon.svg"} alt="EduLink Pro" />
              <div>
                <div className="edl-brand-name">EduLink <span>Pro</span></div>
                <small>École · Formation · Tutorat</small>
              </div>
            </a>

            <nav className={"edl-links" + (menuOpen ? " open" : "")}>
              <a href="#accueil" onClick={(e) => go(e, 'accueil')}>Accueil</a>
              <a href="#espaces" onClick={(e) => go(e, 'espaces')}>Espaces</a>
              <a href="#fonctionnalites" onClick={(e) => go(e, 'fonctionnalites')}>Fonctionnalités</a>
              <a href="#securite" onClick={(e) => go(e, 'securite')}>Sécurité</a>
              <a href="#contact" onClick={(e) => go(e, 'contact')}>Contact</a>
              <a href="#connexion" className="edl-nav-cta-mobile" onClick={(e) => { e.preventDefault(); entrer(); }}>Se connecter</a>
            </nav>

            <div className="edl-nav-actions">
              <button type="button" className="edl-btn edl-btn--sm edl-btn--gold" onClick={() => entrer()}>
                <Icon name="lock" size={16} /> Se connecter
              </button>
              <button type="button" className="edl-hamb" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
                <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* ===== HERO ===== */}
        <section className="edl-hero" id="accueil">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap edl-hero-grid">
            <div className="edl-hero-copy">
              <div className="edl-pill"><span className="dot" />Nouveau : Unilink Pro et Cours à Domicile</div>
              <h1>L'école, la formation et le tutorat, <span className="hl2">sur une seule plateforme</span>.</h1>
              <p className="edl-hero-lead">
                Trois espaces sécurisés : EduLink Pro pour la gestion scolaire, Unilink Pro pour la formation
                universitaire et professionnelle, et Cours à Domicile pour les cours à domicile, en ligne et le tutorat.
              </p>
              <div className="edl-hero-actions">
                <button type="button" className="edl-btn edl-btn--gold" onClick={() => entrer()}>
                  <Icon name="lock" size={17} /> Accéder à mon espace
                </button>
                <a className="edl-btn edl-btn--ghost" href="#espaces" onClick={(e) => go(e, 'espaces')}>
                  Découvrir les espaces <Icon name="arrow" size={17} />
                </a>
              </div>
              <div className="edl-hero-trust">
                <span><span className="ic"><Icon name="check" size={16} /></span>Accès par code</span>
                <span><span className="ic"><Icon name="check" size={16} /></span>Un profil, un espace</span>
                <span><span className="ic"><Icon name="check" size={16} /></span>Web & mobile</span>
              </div>
            </div>

            <div className="edl-hero-visual">
              <DashboardMock espace={apercu} onEspace={setApercu} />
              <div className="edl-float-card a">
                <span className="fc-ico"><Icon name="shield" size={18} /></span>
                <span>Accès sécurisé par code</span>
              </div>
              <div className="edl-float-card b">
                <span className="fc-ico"><Icon name="spark" size={18} /></span>
                <span>Suivi en temps réel</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== ESPACES ===== */}
        <section className="edl-section alt" id="espaces">
          <div className="wrap">
            <div className="edl-sec-head center" data-reveal>
              <span className="edl-tag">Nos espaces</span>
              <h2>Un espace pour chaque parcours.</h2>
              <p>Choisissez l'espace qui vous correspond. Chacun a ses profils, ses outils et sa propre connexion.</p>
            </div>
            <div className="edl-espaces">
              {ESPACE_IDS.map((id, i) => {
                const e = ESPACES[id];
                const c = ESPACE_CARTES[id];
                return (
                  <article key={id} className="edl-esp" data-reveal style={{ "--a": e.couleur, "--p": e.pale, "--d": (i * 110) + "ms" }}>
                    <div className="edl-esp-top">
                      <div className="edl-esp-ic"><Icon name={c.icon} size={28} /></div>
                      <span className={"edl-esp-state" + (c.etat === 'Nouveau' ? ' soon' : '')}>{c.etat}</span>
                    </div>
                    <div>
                      <div className="edl-esp-sub">{e.soustitre}</div>
                      <h3>Espace {e.nom}</h3>
                    </div>
                    <p>{e.description}</p>
                    <div className="edl-esp-roles">{c.publics.map((r) => <span key={r}>{r}</span>)}</div>
                    <ul className="edl-esp-list">
                      {c.points.map((pt) => <li key={pt}><i><Icon name="check" size={12} /></i>{pt}</li>)}
                    </ul>
                    <button type="button" className="edl-esp-go" onClick={() => entrer(id)}>
                      Se connecter à {e.nom} <Icon name="arrow" size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== FEATURES ===== */}
        <section className="edl-section" id="fonctionnalites">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head center" data-reveal>
              <span className="edl-tag">Fonctionnalités</span>
              <h2>Tout l'essentiel, au même endroit.</h2>
              <p>Découvrez les outils de chaque espace.</p>
            </div>
            <div className="edl-tabs" role="tablist" aria-label="Fonctionnalités par espace">
              {ESPACE_IDS.map((id) => (
                <button key={id} type="button" role="tab" aria-selected={onglet === id}
                  className={onglet === id ? 'on' : ''} style={{ "--a": ESPACES[id].couleur }} onClick={() => setOnglet(id)}>
                  {ESPACES[id].nom}
                </button>
              ))}
            </div>
            <div className="edl-features edl-tab-panel" key={onglet} role="tabpanel"
              style={{ "--a": ESPACES[onglet].couleur, "--p": ESPACES[onglet].pale }}>
              {FEATURES[onglet].map((f) => (
                <article className="edl-card" key={f.title}>
                  <div className="edl-card-ico"><Icon name={f.icon} size={22} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
            {onglet !== 'edulink' && (
              <p className="edl-soon-note">Ces modules sont activés progressivement. La connexion à l'espace {ESPACES[onglet].nom} est déjà ouverte.</p>
            )}
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section className="edl-section alt" id="fonctionnement">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head" data-reveal>
              <span className="edl-tag">Comment ça marche</span>
              <h2>Simple dès le premier jour.</h2>
              <p>Trois étapes suffisent pour prendre en main votre espace et gagner du temps chaque jour.</p>
            </div>
            <div className="edl-steps">
              {STEPS.map((s, i) => (
                <article className="edl-step" key={s.n} data-reveal style={{ "--d": (i * 100) + "ms" }}>
                  <div className="edl-step-n">{s.n}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>


        {/* ===== PERSONNEL ===== */}
        <section className="edl-section" id="personnel">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head" data-reveal>
              <span className="edl-tag">Personnel</span>
              <h2>Le personnel, bien organisé.</h2>
              <p>Gérez les enseignants et l'équipe administrative avec des rôles clairs et un suivi quotidien simple.</p>
            </div>
            <div className="edl-features">
              {[
                { icon: 'users', title: "Fiches & rôles", desc: "Dossiers du personnel, contacts et rôles de connexion distincts pour chaque membre." },
                { icon: 'clock', title: "Présences & suivi", desc: "Pointage, absences et retards suivis facilement pour garder une vision fiable." },
                { icon: 'book', title: "Matières & classes", desc: "Affectations des enseignants par matière et par classe, lisibles en un coup d'œil." },
                { icon: 'wallet', title: "Paie maîtrisée", desc: "Bulletins de salaire et paiements du personnel centralisés et prêts à imprimer." },
              ].map((f, i) => (
                <article className="edl-card" key={f.title} data-reveal style={{ "--d": (i * 90) + "ms" }}>
                  <div className="edl-card-ico"><Icon name={f.icon} size={22} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== SÉCURITÉ ===== */}
        <section className="edl-section alt" id="securite">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head" data-reveal>
              <span className="edl-tag">Sécurité</span>
              <h2>Vos données, protégées.</h2>
              <p>Chaque espace est sécurisé et chaque profil n'accède qu'aux informations qui le concernent.</p>
            </div>
            <div className="edl-steps">
              {[
                { n: '01', title: "Accès par code", desc: "Un code d'accès personnel par profil, dans chacun des trois espaces. Les tentatives répétées sont bloquées." },
                { n: '02', title: "Rôles séparés", desc: "Des droits adaptés à chaque profil pour éviter les erreurs et les accès non autorisés." },
                { n: '03', title: "Données fiables", desc: "Informations centralisées et sauvegardées pour travailler en confiance, sans perte." },
              ].map((s2, i) => (
                <article className="edl-step" key={s2.n} data-reveal style={{ "--d": (i * 100) + "ms" }}>
                  <div className="edl-step-n">{s2.n}</div>
                  <h3>{s2.title}</h3>
                  <p>{s2.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== DONNÉES ===== */}
        <section className="edl-section" id="donnees">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head" data-reveal>
              <span className="edl-tag">Données</span>
              <h2>Vos données, claires et disponibles.</h2>
              <p>Retrouvez, exportez et exploitez vos informations scolaires sans manipulation compliquée.</p>
            </div>
            <div className="edl-features">
              {[
                { icon: 'chart', title: "Vue d'ensemble", desc: "Tableaux de bord pour suivre effectifs, résultats et paiements en un regard." },
                { icon: 'book', title: "Import facile", desc: "Reprenez vos listes existantes pour démarrer rapidement, sans ressaisie inutile." },
                { icon: 'arrow', title: "Export & impression", desc: "Listes, bulletins et rapports prêts à exporter ou imprimer proprement." },
                { icon: 'shield', title: "Sauvegarde", desc: "Vos données restent disponibles et protégées pour la continuité de l'école." },
              ].map((f, i) => (
                <article className="edl-card" key={f.title} data-reveal style={{ "--d": (i * 90) + "ms" }}>
                  <div className="edl-card-ico"><Icon name={f.icon} size={22} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        {/* ===== BANDE CONFIANCE ===== */}
        <section className="edl-section alt">
          <div className="wrap">
            <div className="edl-band" data-reveal>
              <div className="edl-watermark sm" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" style={{filter:'brightness(0) invert(1)', opacity:.07}} /></div>
              <div>
                <span className="edl-tag">Conçu pour le terrain</span>
                <h2>Une gestion fiable, de l'école au tutorat.</h2>
                <p>
                  Écoles, groupes scolaires, universités, centres de formation, familles et tuteurs :
                  chaque profil accède à son espace, avec les bonnes informations au bon moment.
                </p>
                <ul className="edl-band-list">
                  <li><span className="tick"><Icon name="check" size={13} /></span><span>Trois espaces : gestion scolaire, formation universitaire et professionnelle, cours et tutorat.</span></li>
                  <li><span className="tick"><Icon name="check" size={13} /></span><span>Interface claire, lisible sur ordinateur comme sur mobile.</span></li>
                  <li><span className="tick"><Icon name="check" size={13} /></span><span>Accompagnement et prise en main par notre équipe.</span></li>
                </ul>
              </div>
              <div className="edl-band-panel">
                <h3>En un coup d'œil</h3>
                <div className="edl-kpis">
                  <div className="edl-kpi"><div className="k">Espaces</div><div className="v gold">3</div></div>
                  <div className="edl-kpi"><div className="k">Support</div><div className="v">Réactif</div></div>
                  <div className="edl-kpi"><div className="k">Plateforme</div><div className="v">Web & mobile</div></div>
                  <div className="edl-kpi"><div className="k">Mise en place</div><div className="v gold">Simple</div></div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* ===== CONTACT ===== */}
        <section className="edl-section" id="contact">
          <div className="edl-watermark" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap">
            <div className="edl-sec-head" data-reveal>
              <span className="edl-tag">Contact</span>
              <h2>Parlons de votre établissement.</h2>
              <p>Une question, une démo ou un accompagnement ? Notre équipe vous répond rapidement.</p>
            </div>

            <div className="edl-contact-grid">
              <div className="edl-contact-cards" data-reveal>
                <div className="edl-contact-card">
                  <div className="ic"><Icon name="phone" size={22} /></div>
                  <div>
                    <h4>Téléphone</h4>
                    <p><a href="tel:+221774170128">+221 77 417 01 28</a><br />Lun - Ven, 8h - 18h</p>
                  </div>
                </div>
                <div className="edl-contact-card">
                  <div className="ic gold"><Icon name="wa" size={22} /></div>
                  <div>
                    <h4>WhatsApp</h4>
                    <p><a href="https://wa.me/221774170128" target="_blank" rel="noopener noreferrer">+221 77 417 01 28</a><br />Réponse rapide par message</p>
                  </div>
                </div>
                <div className="edl-contact-card">
                  <div className="ic"><Icon name="mail" size={22} /></div>
                  <div>
                    <h4>E-mail</h4>
                    <p><a href="mailto:mboup101@yahoo.fr">mboup101@yahoo.fr</a><br />Réponse sous 24 h ouvrées</p>
                  </div>
                </div>
                <div className="edl-contact-card">
                  <div className="ic gold"><Icon name="clock" size={22} /></div>
                  <div>
                    <h4>Accompagnement</h4>
                    <p>Prise en main, formation et déploiement pour vos écoles.</p>
                  </div>
                </div>
              </div>

              <form className="edl-form" onSubmit={submit} data-reveal style={{ "--d": "120ms" }}>
                <h3>Envoyez-nous un message</h3>
                <p className="sub">Nous vous recontactons dans les meilleurs délais.</p>
                {sent && <div className="edl-form-ok"><Icon name="check" size={16} /> Message prêt dans WhatsApp. Merci !</div>}
                <div className="edl-form-row">
                  <div className="edl-field">
                    <label htmlFor="c-nom">Nom complet</label>
                    <input id="c-nom" name="nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Votre nom" required />
                  </div>
                  <div className="edl-field">
                    <label htmlFor="c-email">E-mail</label>
                    <input id="c-email" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.com" required />
                  </div>
                </div>
                <div className="edl-field">
                  <label htmlFor="c-sujet">Sujet</label>
                  <select id="c-sujet" name="sujet" value={form.sujet} onChange={(e) => setForm({ ...form, sujet: e.target.value })} required>
                    <option value="">Choisissez un sujet…</option>
                    <option>Prise en main de la plateforme</option>
                    <option>Formation des équipes</option>
                    <option>Déploiement multi-écoles</option>
                    <option>Espace Unilink Pro (université, formation)</option>
                    <option>Espace Cours à Domicile (tuteur, famille)</option>
                    <option>Demande d'assistance</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div className="edl-field">
                  <label htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" name="msg" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} placeholder="Décrivez votre besoin…" required />
                </div>
                <button type="submit" className="edl-btn edl-btn--gold" style={{ width: '100%', justifyContent: 'center' }}>
                  Envoyer le message <Icon name="arrow" size={17} />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section className="edl-cta">
          <div className="wrap">
            <div className="edl-cta-box" data-reveal>
              <div className="edl-watermark sm" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" style={{filter:'brightness(0) invert(1)', opacity:.07}} /></div>
              <span className="edl-tag" style={{ justifyContent: 'center' }}>Prêt à démarrer</span>
              <h2>Choisissez votre espace et commencez.</h2>
              <p>École, université, centre de formation ou famille : connectez-vous avec votre code d'accès.</p>
              <button type="button" className="edl-btn edl-btn--gold edl-btn--sm" onClick={() => entrer()} style={{ padding: '15px 30px', fontSize: 15 }}>
                <Icon name="lock" size={17} /> Accéder à mon espace
              </button>
            </div>
          </div>
        </section>

        {/* ===== FOOTER ===== */}
        <footer className="edl-footer" style={{position:'relative',overflow:'hidden'}}>
          <div className="edl-watermark sm" aria-hidden="true"><img src={import.meta.env.BASE_URL + "edulink-logo-icon.png"} alt="" /></div>
          <div className="wrap edl-footer-in">
            <div className="edl-footer-brand">
              <img src={import.meta.env.BASE_URL + "edulink-favicon.svg"} alt="EduLink Pro" />
              <div>
                <b>EduLink Pro</b>
                <small>École · Formation · Tutorat</small>
              </div>
            </div>
            <nav className="edl-footer-links" aria-label="Espaces">
              {ESPACE_IDS.map((id) => (
                <a key={id} href="#connexion" onClick={(e) => { e.preventDefault(); entrer(id); }}>
                  <i style={{ background: ESPACES[id].couleur }} />{ESPACES[id].nom}
                </a>
              ))}
            </nav>
            <div className="edl-copy">© {new Date().getFullYear()} EduLink Pro — <b>Groupe InTechSoft Enterprises</b></div>
          </div>
        </footer>

        <ChesterWidget dark={false} session={null} landing />
      </div>
    </>
  );
}
