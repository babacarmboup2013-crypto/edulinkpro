import React from 'react';
import { enregistrerSession } from './lib/espaces.js';
import ConnexionEduLink from './ConnexionEduLink.jsx';

export default function ConnectPage({ onBack }) {
  const BASE = import.meta.env.BASE_URL;
  // Après connexion réussie, on enregistre la session et on redirige
  // vers l'application EduLink Pro (index.html). À ajuster si l'entrée
  // de l'app se trouve sur une autre page.
  const handleConnecte = (compte) => {
    enregistrerSession(compte);
    window.location.href = `${BASE}index.html`;
  };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ConnexionEduLink onRetour={onBack} onConnecte={handleConnecte} />
    </div>
  );
}
