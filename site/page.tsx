import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Cartes } from './Cartes';
import './cartes.css';

for (const el of document.querySelectorAll('.site')) el.textContent = location.origin;

for (const button of document.querySelectorAll<HTMLButtonElement>('.cmd button')) {
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(button.nextElementSibling?.textContent ?? '');
      button.textContent = 'Copié';
    } catch {
      button.textContent = 'Échec';
    }
    setTimeout(() => { button.textContent = 'Copier'; }, 1500);
  };
}

createRoot(document.getElementById('demo')!).render(<StrictMode><Cartes /></StrictMode>);
