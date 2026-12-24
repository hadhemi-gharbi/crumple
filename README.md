# Crumple

[English](README.en.md) · [**Essayer sur le site**](https://crumple.froisse.workers.dev/)

Des actions d'interface qui se comportent comme de vraies matières. Supprimer froisse du papier, partager plie un avion, et « Annuler » remonte le temps.

Créé par [Hadhami Gharbi](https://hadhamigharbi.dev).

[![Les dix matières : papier, soie, verre, poudre d'or, vin, flamme, origami, pétales, encre et givre](docs/materials.jpg)](https://crumple.froisse.workers.dev/)

`paper-animations` est un skill pour Claude Code, l'app Claude et les autres agents qui lisent les skills. Il ajoute l'effet à ton app React ou Angular, sur tes vraies cartes HTML.

## Installer

**Dans Claude Code**

```
/plugin marketplace add https://crumple.froisse.workers.dev/marketplace.json
/plugin install paper-animations@crumple
```

**Dans l'app Claude**, sans terminal

1. Télécharge [paper-animations.zip](https://crumple.froisse.workers.dev/paper-animations.zip).
2. Active l'exécution de code dans Paramètres, puis Capacités.
3. Ouvre [Plugins](https://claude.ai/plugins), clique sur Ajouter et importe le ZIP.

**Avec un autre agent**, à la racine de ton projet

```bash
npx skills add https://crumple.froisse.workers.dev
```

## Utiliser

Ouvre ton projet, puis demande avec tes mots :

> Quand je supprime une carte, je veux qu'elle se froisse et qu'on puisse annuler.

Pour appeler le skill directement, écris la commande et ta demande dans le même message :

```
/paper-animations:paper-animations Quand je partage une carte, elle se plie en avion.
```

Dans l'app Claude, la commande est `/paper-animations`. Joins le fichier de ta carte et ton `package.json`.

## Les dix matières

| `type` | Matière | La carte… | Idéal pour |
|---|---|---|---|
| `papier` | Papier | se froisse et tombe dans la corbeille | supprimer |
| `soie` | Soie | se décroche et glisse | fermer, archiver |
| `verre` | Verre | se brise là où on clique | révoquer |
| `or` | Poudre d'or | s'envole en poudre d'or | envoyer, publier |
| `vin` | Vin | se noie dans le vin | vider, clore |
| `flamme` | Flamme | brûle à partir du clic | effacer pour de bon |
| `origami` | Origami | se plie en avion et s'envole | partager |
| `petales` | Pétales | s'effeuille en pétales de rose | remercier |
| `encre` | Encre | se couvre d'encre, puis s'efface | masquer |
| `givre` | Givre | gèle, puis fond | mettre en pause |

Garde une matière par action dans toute l'app.

## Compatibilité

- React 18 ou plus, Angular 18 ou plus.
- Une seule dépendance : `html-to-image`.
- Sans WebGL 2, ou avec les animations réduites, la carte disparaît en fondu.
- Testé dans Chromium, avec React 19, Angular 18 et Angular 22. Pas encore testé dans Safari ni Firefox.

## Mettre à jour

**Dans Claude Code**, dans un terminal, puis relance Claude Code :

```bash
claude plugin marketplace update crumple
claude plugin update paper-animations@crumple
```

**Dans l'app Claude** : télécharge le dernier [paper-animations.zip](https://crumple.froisse.workers.dev/paper-animations.zip), ouvre [Plugins](https://claude.ai/plugins), clique sur Ajouter et importe-le. Il remplace l'ancien.

## Retirer

```
/plugin uninstall paper-animations@crumple
```

Le code déjà ajouté à ton projet reste en place.

## Versions

Toutes les versions sont dans [Releases](../../releases).

| Numéro | Ce qui change |
|---|---|
| `v1.0.1` | une correction |
| `v1.1.0` | une nouveauté, par exemple une matière de plus |
| `v2.0.0` | un changement qui demande de modifier ton code |

## Développer

```bash
npm install
npm run dev      # le site
npm run build    # dans dist/
```

- `plugins/paper-animations/skills/paper-animations/` : le skill et le composant
- `site/` : le site, qui utilise ce même composant

## Licence

[MIT](LICENSE)
