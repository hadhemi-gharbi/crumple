# Matière

Des actions d'interface qui se comportent comme de vraies matières. Supprimer froisse du papier, et « Annuler » remonte le temps.

Un skill, `paper-animations`, pour Claude Code et les autres agents qui lisent les skills. Il ajoute l'effet à ton app React ou Angular, sur tes vraies cartes HTML.

## Installer

Dans Claude Code :

```
/plugin marketplace add hadhemi-gharbi/matiere
/plugin install paper-animations@matiere
```

Ou dans un terminal, à la racine de ton projet :

```bash
npx skills add hadhemi-gharbi/matiere
```

Ou dans l'app Claude, sans terminal :

1. Télécharge `paper-animations.zip` sur le site, ou crée-le avec `npm install` puis `npm run build` (il est dans `dist/`).
2. Active l'exécution de code dans Paramètres, puis Capacités.
3. Ouvre https://claude.ai/plugins, clique sur Ajouter et importe le ZIP.

Puis demande simplement :

> Quand je supprime une carte, je veux qu'elle se froisse et qu'on puisse annuler.

## Les matières

| `type` | Ce qui se passe |
|---|---|
| `papier` | se froisse et tombe dans la corbeille |
| `soie` | se décroche et glisse |
| `verre` | se brise là où on clique |
| `or` | s'envole en poudre d'or |
| `vin` | se noie dans le vin |
| `flamme` | brûle à partir du clic |
| `origami` | se plie en avion et s'envole |
| `petales` | s'effeuille en pétales de rose |
| `encre` | se couvre d'encre, puis s'efface |
| `givre` | gèle, puis fond |

React 18 ou plus, Angular 18 ou plus. Sans WebGL 2 ou avec les animations réduites, la carte disparaît en fondu. Testé dans Chromium pour l'instant.

## Développer

```bash
npm install
npm run dev      # le site
npm run build    # dans dist/
npm run deploy   # Cloudflare, avec wrangler
```

- `plugins/paper-animations/skills/paper-animations/` : le skill et le composant
- `site/` : le site, qui utilise ce même composant

## Licence

MIT
