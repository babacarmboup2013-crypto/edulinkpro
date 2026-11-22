import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import AgentChat from './AgentChat';

/* ============================================================
   SYGENOP — Chester Widget (agent IA contextuel)
   ------------------------------------------------------------
   Petit widget flottant, non intrusif. L'agent répond avec le
   contexte de la session (connexion, école ouverte, enseignant…)
   via la fonction Supabase `ai-agent`, avec repli local.
   ============================================================ */
export default function ChesterWidget({ dark, session, landing, context }) {
  const [open, setOpen] = useState(false);

  const greeting = !session
    ? landing
      ? 'Bienvenue sur EduLink Pro ! Je peux vous expliquer les modules, la V1, les rôles de connexion et la Visite Guidée. Que souhaitez-vous savoir ?'
      : 'Bienvenue sur EduLink Pro. Sélectionnez votre école et saisissez votre code d’accès, ou utilisez un des onglets Enseignant / IEF / Super Admin. Posez-moi vos questions ici.'
    : session.role === 'teacher'
      ? 'Bonjour ! Vous êtes connecté(e) comme enseignant(e). Je peux vous guider pour Faire l’appel, les Statistiques, l’Emploi du temps et les modules V2.'
      : session.role === 'ief'
        ? 'Bonjour ! Vous consultez votre groupe scolaire en lecture seule : tous les cycles de l’établissement, sans rien modifier. Comment puis-je vous aider ?'
        : session.role === 'admin'
          ? 'Bonjour Super Administrateur ! Je peux vous guider dans la gestion des écoles, des groupes scolaires, des accès et de la transparence GS BPEN.'
          : 'Bonjour ! Connecté(e) en tant qu’école (direction). Je peux vous aider pour le tableau de bord, le personnel, les élèves, les notes, les paiements et les données.';

  return (
    <div className="fixed bottom-5 right-5 z-50" style={{ fontFamily: "'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      {open && (
        <div
          className="sygenop-fade"
          style={{
            background: dark ? '#16233d' : '#ffffff',
            border: dark ? '1px solid #334155' : '1px solid #e5e9f1',
            borderRadius: 16,
            boxShadow: dark
              ? '0 12px 30px -8px rgba(0,0,0,.5)'
              : '0 1px 2px rgba(2,6,23,.04),0 12px 30px -8px rgba(2,6,23,.10)',
            padding: '12px 14px',
            width: 330,
            maxWidth: 'calc(100vw - 40px)',
            marginBottom: 10,
          }}
        >
          <div className="flex justify-end mb-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              title="Fermer l’assistant"
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ color: dark ? '#94a3b8' : '#64748b' }}
            >
              <X size={15} />
            </button>
          </div>
          <AgentChat dark={!!dark} compact context={context} greeting={greeting} />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={open ? 'Fermer l’assistant IA' : 'Ouvrir l’assistant IA'}
        className="w-11 h-11 rounded-full flex items-center justify-center text-white"
        style={{
          width: 46,
          height: 46,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          background: 'linear-gradient(135deg,#ffd100,#0a1e3d)',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 10px 24px -8px rgba(2,6,23,.55)',
          transition: 'transform .18s ease, box-shadow .25s ease',
        }}
      >
        {open ? <X size={19} /> : <MessageCircle size={19} />}
      </button>
    </div>
  );
}
