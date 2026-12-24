---
name: paper-animations
description: Distinctive delete, dismiss, send and undo animations for React and Angular. The real HTML card crumples like paper, falls like silk, shatters like glass, blows away as gold dust, drowns in wine, burns, folds into a paper plane, sheds rose petals, floods with ink or freezes and melts, then comes back in reverse on undo. En français - papier froissé, soie, verre brisé, poudre d'or, vin, flamme, avion en papier, pétales, encre, givre, brûler ou jeter une carte, animation de suppression et d'annulation, Crumple.
metadata:
  author: Hadhami Gharbi
---

# Paper animations

La vraie carte HTML devient une matière et quitte l'écran. Annuler remonte le temps : elle revient par le même chemin.

Le composant est prêt dans `assets/`. Copie-le, ne le réécris pas.

## Choisir la matière

| `type` | Ce qu'on voit | Convient à |
|---|---|---|
| `papier` | se froisse et tombe dans une corbeille, garde ses plis au retour | supprimer, jeter |
| `soie` | se décroche et glisse hors de l'écran | ignorer, fermer, archiver |
| `verre` | se fend là où on a cliqué, tombe en éclats | annuler une commande, révoquer |
| `or` | s'envole en poudre d'or | envoyer, publier, terminer |
| `vin` | le vin monte, puis emporte la carte | vider, clore |
| `flamme` | brûle à partir du clic | effacer pour de bon, oublier |
| `origami` | se plie en avion et s'envole en haut à droite | partager, transférer |
| `petales` | s'effeuille en pétales de rose | remercier, terminer en douceur |
| `encre` | une tache d'encre part du clic, recouvre tout et s'efface | masquer, censurer |
| `givre` | se couvre de givre depuis le clic, puis fond | mettre en pause, reporter |

Si on ne précise pas, prends `papier` pour une suppression. Garde **une matière par action** dans toute l'app : elle doit vouloir dire quelque chose.

## Avant de commencer

1. S'il n'y a pas de projet ouvert, demande le fichier de la carte et le `package.json`, ou propose une petite app d'exemple.
2. Lis `package.json` : il faut **React 18+** ou **Angular 18+**. Sinon, dis que le skill ne prend pas encore ce framework en charge et arrête-toi.
3. Repère la liste, la carte et la fonction de suppression existantes.

L'effet convient à une carte ou à une note qu'on jette de temps en temps. Déconseille-le pour une ligne de tableau, une suppression en masse ou une action faite des dizaines de fois par jour.

## Installation

1. Dans un dossier `crumple/` du projet, copie `assets/core/` **et** le dossier du framework, `assets/react/` ou `assets/angular/`. Garde les deux côte à côte : le second importe `../core/sheet`.
2. Installe la dépendance avec le gestionnaire du projet (npm, pnpm, yarn ou bun) : `html-to-image@^2.2.4`.

## React

```tsx
import { useRef, useState } from 'react';
import { Crumple } from './crumple/react';

function Exemple() {
  const corbeille = useRef<HTMLDivElement>(null);
  const [jetee, setJetee] = useState(false);
  return (
    <>
      <Crumple type="papier" active={jetee} target={corbeille} onDone={(a) => { /* a === true : la carte est partie */ }}>
        <MaCarte onDelete={() => setJetee(true)} />
      </Crumple>
      <button onClick={() => setJetee(false)} disabled={!jetee}>Annuler</button>
      <div ref={corbeille}>…</div>
    </>
  );
}
```

## Angular

```ts
import { Component, signal } from '@angular/core';
import { CrumpleComponent } from './crumple/angular';

@Component({
  selector: 'app-exemple',
  imports: [CrumpleComponent, MaCarteComponent],
  template: `
    <app-crumple type="papier" [active]="jetee()" [target]="corbeille" (done)="fini($event)">
      <app-ma-carte (supprimer)="jetee.set(true)" />
    </app-crumple>
    <button type="button" (click)="jetee.set(false)" [disabled]="!jetee()">Annuler</button>
    <div #corbeille>…</div>
  `,
})
export class ExempleComponent {
  readonly jetee = signal(false);
  fini(jetee: boolean): void { /* true : la carte est partie */ }
}
```

Avec Angular 18, ajoute `standalone: true` au composant qui l'utilise. Adapte le préfixe `app-` à celui du projet.

## Réglages

| React | Angular | Rôle |
|---|---|---|
| `type` | `type` | la matière, voir plus haut. Fixée au départ de la carte |
| `active` | `[active]` | `true` fait partir la carte, `false` la fait revenir. Peut changer en plein mouvement |
| `target` (ref) | `[target]` (élément) | `papier` seulement : la corbeille. Sans elle, la boule sort par le bas de l'écran |
| `onDone(active)` | `(done)` | à la fin de chaque mouvement |
| `back` | `[back]` | couleur du verso, `[r, v, b]` de 0 à 1 |

## Brancher sur une vraie suppression

L'ordre compte : la carte doit rester affichée dans la page tant qu'on peut annuler.

1. Clic : marque l'élément `trashed: true`. Ne le retire pas du tableau.
2. Fin du mouvement (`true`) : referme l'espace vide (par exemple `grid-template-rows: 1fr` vers `0fr`) et lance le délai. « Annuler » s'affiche dès le clic, pour qu'on puisse aussi annuler en plein mouvement.
3. Annulation : repasse `trashed` à `false` et rouvre l'espace en même temps.
4. Fin du délai : appelle l'API, puis retire l'élément. Si l'API échoue, repasse `trashed` à `false` et affiche l'erreur.

Si l'app supprime déjà côté serveur au clic, demande avant de changer ce moment : fermer l'onglet pendant le délai annulerait la suppression.

Garde une confirmation existante pour ce qui est irréversible. L'animation ne la remplace pas.

Plusieurs cartes peuvent partir à la suite : garde **un délai par carte**, et « Annuler » ramène la dernière partie. Efface les délais quand la liste disparaît de l'écran.

## Règles

- La carte a un **fond opaque**. Mets les marges autour du composant, pas sur la carte.
- Garde une clé stable (`key` ou `track item.id`), jamais l'index du tableau.
- Avec `papier`, la corbeille est visible au moment du clic : fixe-la à l'écran si la liste défile.
- « Annuler » est un vrai bouton, accessible au clavier. Annonce la suppression avec `role="status"` et déplace le focus vers « Annuler », car la carte partie ne peut plus le garder.
- Les images d'un autre domaine ont besoin de CORS. Sinon, la carte part en fondu.
- N'ajoute pas ton propre fondu : le composant s'en charge sans WebGL 2, avec `prefers-reduced-motion` ou si la capture échoue.

## Vérifier

1. Lance la vérification de types et la compilation du projet.
2. Si tu as un navigateur : fais partir une carte, annule, puis annule une autre carte en plein mouvement. Son texte doit être intact et ses boutons doivent marcher.
3. Dis ce que tu as testé, et ce que tu n'as pas pu tester.
