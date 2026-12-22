---
name: matiere
description: Ajoute à une app React une suppression en papier froissé - la vraie carte HTML se froisse, tombe dans une corbeille et revient avec ses plis quand on annule. À utiliser quand on demande Matière, un effet papier froissé, ou une animation originale pour supprimer, jeter ou annuler. Use for crumpled paper delete and undo animations in React.
---

# Matière

Chaque action a une matière. Cette version contient une seule matière, le **papier**, pour supprimer et annuler, et seulement pour **React 18 ou plus**.

Le composant est prêt dans `assets/matiere/`. Copie-le, ne le réécris pas.

## Avant de commencer

1. Vérifie que le projet utilise React 18+ (`package.json`). Sinon, dis que Matière ne le prend pas encore en charge et arrête-toi : n'invente pas de version Angular ou Vue.
2. Repère la liste, la carte et la fonction de suppression existantes.
3. Si on demande le tissu, le verre, le sable ou le liquide, dis que ces matières n'existent pas encore dans le skill.

Le papier convient à une carte ou à une note qu'on jette de temps en temps. Déconseille-le pour une ligne de tableau, une suppression en masse ou une action faite des dizaines de fois par jour.

## Installation

1. Copie tout le dossier `assets/matiere/` de ce skill dans les composants du projet, par exemple `src/components/matiere/`.
2. Installe la dépendance avec le gestionnaire du projet (npm, pnpm, yarn ou bun) : `html-to-image@^2.2.4`.
3. En JavaScript sans TypeScript, garde les fichiers `.ts` et `.tsx` : Vite et Next.js savent les lire.

## Utilisation

```tsx
import { useRef, useState } from 'react';
import { Matiere } from './components/matiere';

function Exemple() {
  const corbeille = useRef<HTMLDivElement>(null);
  const [jetee, setJetee] = useState(false);
  return (
    <>
      <Matiere type="papier" active={jetee} target={corbeille} onDone={(a) => { /* a === true : dans la corbeille */ }}>
        <MaCarte onDelete={() => setJetee(true)} />
      </Matiere>
      <button onClick={() => setJetee(false)} disabled={!jetee}>Annuler</button>
      <div ref={corbeille}>…</div>
    </>
  );
}
```

| Prop | Rôle |
|---|---|
| `type` | `"papier"` |
| `active` | `true` froisse et jette, `false` fait revenir la carte. Peut changer en plein mouvement |
| `target` | ref de la corbeille. Sans elle, la boule sort par le bas de l'écran |
| `onDone(active)` | appelé à la fin de chaque mouvement |
| `back` | couleur du verso, `[r, v, b]` de 0 à 1 |

## Brancher sur une vraie suppression

L'ordre compte : la carte doit rester montée tant qu'on peut annuler.

1. Clic : passe l'élément à `trashed: true`. Ne le retire pas du tableau.
2. `onDone(true)` : referme l'espace vide (par exemple `grid-template-rows: 1fr` vers `0fr`) et affiche « Annuler » quelques secondes.
3. Annulation : repasse `trashed` à `false` et rouvre l'espace en même temps.
4. Fin du délai : appelle l'API, puis retire l'élément. Si l'API échoue, repasse `trashed` à `false` et affiche l'erreur.

Si l'app supprime déjà côté serveur au clic, demande avant de changer ce moment : fermer l'onglet pendant le délai annulerait la suppression.

Garde une confirmation existante pour ce qui est irréversible. L'animation ne la remplace pas.

## Règles

- La carte a un **fond opaque**. Mets les marges autour de `<Matiere>`, pas sur la carte.
- Garde une `key` stable, jamais l'index du tableau.
- La corbeille est visible au moment du clic : fixe-la à l'écran si la liste défile.
- « Annuler » est un vrai bouton, accessible au clavier. Annonce la suppression avec `role="status"` et déplace le focus vers « Annuler », car la carte jetée ne peut plus le garder.
- Les images d'un autre domaine ont besoin de CORS. Sinon, la carte part en fondu.
- N'ajoute pas ton propre fondu : le composant s'en charge sans WebGL 2, avec `prefers-reduced-motion` ou si la capture échoue.

## Vérifier

1. Lance la vérification de types et la compilation du projet.
2. Si tu as un navigateur : jette une carte, annule, puis annule une autre carte en plein vol. Son texte doit être intact et ses boutons doivent marcher.
3. Dis ce que tu as testé, et ce que tu n'as pas pu tester.
