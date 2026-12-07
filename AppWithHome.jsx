import React from 'react';
import HomePage from './HomePage.jsx';

// Sans espace : page de choix des espaces. EduLink Pro : sa connexion
// existante. Unilink Pro / Cours à Domicile : leur écran de connexion.
function urlEspace(espace) {
  const base = import.meta.env.BASE_URL;
  if (espace === 'edulink') return `${base}connect.html`;
  if (espace === 'unilink' || espace === 'cours') return `${base}espaces.html#${espace}`;
  return `${base}espaces.html`;
}

export default function AppWithHome() {
  return <HomePage onEnter={(espace) => { window.location.href = urlEspace(espace); }} />;
}
