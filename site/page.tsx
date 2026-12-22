import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Cartes } from './Cartes';
import './cartes.css';
import { textes } from './textes';

const C = textes.copier;

for (const el of document.querySelectorAll('.site')) el.textContent = location.origin;

// Le choix de langue est gardé pour la prochaine visite.
for (const a of document.querySelectorAll<HTMLAnchorElement>('.langues a')) {
  a.addEventListener('click', () => { try { localStorage.setItem('langue', a.lang); } catch { /* stockage bloqué */ } });
}

for (const button of document.querySelectorAll<HTMLButtonElement>('.cmd button')) {
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(button.nextElementSibling?.textContent ?? '');
      button.textContent = C.copie;
    } catch {
      button.textContent = C.echec;
    }
    setTimeout(() => { button.textContent = C.copier; }, 1500);
  };
}

createRoot(document.getElementById('demo')!).render(<StrictMode><Cartes /></StrictMode>);
