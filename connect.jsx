import React from 'react';
import { createRoot } from 'react-dom/client';
import './src/index.css';
import ConnectPage from './ConnectPage.jsx';

// Retour : page de choix des espaces (EduLink Pro, Unilink Pro, Cours à Domicile).
const goHome = () => { window.location.href = `${import.meta.env.BASE_URL}espaces.html`; };

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConnectPage onBack={goHome} />
  </React.StrictMode>
);
