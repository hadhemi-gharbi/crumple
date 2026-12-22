---
name: paper-animations
description: Crumpled paper delete and undo animations for React and Angular. The real HTML card crumples, drops into a bin, and comes back with its creases on undo. Use for paper or crumple effects, or a distinctive delete, discard or undo animation. En français - papier froissé, froisser ou jeter une carte, animation de suppression et d'annulation, Matière.
---

# Paper animations

Supprimer froisse la vraie carte HTML comme du papier. Annuler remonte le temps : la carte revient avec ses plis.

Le composant est prêt dans `assets/`. Copie-le, ne le réécris pas.

## Avant de commencer

1. Lis `package.json` : il faut **React 18+** ou **Angular 18+**. Sinon, dis que le skill ne prend pas encore ce framework en charge et arrête-toi.
2. Repère la liste, la carte et la fonction de suppression existantes.
3. Si on demande la soie, le verre, la poudre d'or ou le vin du site Matière, dis que ce sont encore des démos.

L'effet convient à une carte ou à une note qu'on jette de temps en temps. Déconseille-le pour une ligne de tableau, une suppression en masse ou une action faite des dizaines de fois par jour.

## Installation

1. Dans un dossier `matiere/` du projet, copie `assets/core/` **et** le dossier du framework, `assets/react/` ou `assets/angular/`. Garde les deux côte à côte : le second importe `../core/paper`.
2. Installe la dépendance avec le gestionnaire du projet (npm, pnpm, yarn ou bun) : `html-to-image@^2.2.4`.

## React

```tsx
import { useRef, useState } from 'react';
import { Matiere } from './matiere/react';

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

## Angular

```ts
import { Component, signal } from '@angular/core';
import { MatiereComponent } from './matiere/angular';

@Component({
  selector: 'app-exemple',
  imports: [MatiereComponent, MaCarteComponent],
  template: `
    <app-matiere [active]="jetee()" [target]="corbeille" (done)="fini($event)">
      <app-ma-carte (supprimer)="jetee.set(true)" />
    </app-matiere>
    <button type="button" (click)="jetee.set(false)" [disabled]="!jetee()">Annuler</button>
    <div #corbeille>…</div>
  `,
})
export class ExempleComponent {
  readonly jetee = signal(false);
  fini(jetee: boolean): void { /* true : dans la corbeille */ }
}
```

Avec Angular 18, ajoute `standalone: true` au composant qui l'utilise. Adapte le préfixe `app-` à celui du projet.

## Réglages

| React | Angular | Rôle |
|---|---|---|
| `type` | `type` | `"papier"` |
| `active` | `[active]` | `true` froisse et jette, `false` fait revenir la carte. Peut changer en plein mouvement |
| `target` (ref) | `[target]` (élément) | la corbeille. Sans elle, la boule sort par le bas de l'écran |
| `onDone(active)` | `(done)` | à la fin de chaque mouvement |
| `back` | `[back]` | couleur du verso, `[r, v, b]` de 0 à 1 |

## Brancher sur une vraie suppression

L'ordre compte : la carte doit rester affichée dans la page tant qu'on peut annuler.

1. Clic : marque l'élément `trashed: true`. Ne le retire pas du tableau.
2. Fin du mouvement (`true`) : referme l'espace vide (par exemple `grid-template-rows: 1fr` vers `0fr`) et affiche « Annuler » quelques secondes.
3. Annulation : repasse `trashed` à `false` et rouvre l'espace en même temps.
4. Fin du délai : appelle l'API, puis retire l'élément. Si l'API échoue, repasse `trashed` à `false` et affiche l'erreur.

Si l'app supprime déjà côté serveur au clic, demande avant de changer ce moment : fermer l'onglet pendant le délai annulerait la suppression.

Garde une confirmation existante pour ce qui est irréversible. L'animation ne la remplace pas.

## Règles

- La carte a un **fond opaque**. Mets les marges autour du composant, pas sur la carte.
- Garde une clé stable (`key` ou `track item.id`), jamais l'index du tableau.
- La corbeille est visible au moment du clic : fixe-la à l'écran si la liste défile.
- « Annuler » est un vrai bouton, accessible au clavier. Annonce la suppression avec `role="status"` et déplace le focus vers « Annuler », car la carte jetée ne peut plus le garder.
- Les images d'un autre domaine ont besoin de CORS. Sinon, la carte part en fondu.
- N'ajoute pas ton propre fondu : le composant s'en charge sans WebGL 2, avec `prefers-reduced-motion` ou si la capture échoue.

## Vérifier

1. Lance la vérification de types et la compilation du projet.
2. Si tu as un navigateur : jette une carte, annule, puis annule une autre carte en plein vol. Son texte doit être intact et ses boutons doivent marcher.
3. Dis ce que tu as testé, et ce que tu n'as pas pu tester.
