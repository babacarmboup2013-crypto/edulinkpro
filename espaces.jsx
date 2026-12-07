import React from 'react';
import { createRoot } from 'react-dom/client';
import './src/index.css';
import EspacesPage from './EspacesPage.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EspacesPage />
  </React.StrictMode>
);
