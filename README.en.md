# Crumple

[Français](README.md) · [**Try it on the site**](https://crumple.froisse.workers.dev/en/)

Interface actions that behave like real materials. Deleting crumples paper, sharing folds a plane, and “Undo” turns back time.

Created by [Hadhami Gharbi](https://hadhamigharbi.dev).

[![The ten materials: paper, silk, glass, gold dust, wine, flame, origami, petals, ink and frost](docs/materials.jpg)](https://crumple.froisse.workers.dev/en/)

`paper-animations` is a skill for Claude Code, the Claude app and other agents that read skills. It adds the effect to your React or Angular app, on your real HTML cards.

## Install

**In Claude Code**

```
/plugin marketplace add https://crumple.froisse.workers.dev/marketplace.json
/plugin install paper-animations@crumple
```

**In the Claude app**, no terminal needed

1. Download [paper-animations.zip](https://crumple.froisse.workers.dev/paper-animations.zip).
2. Turn on code execution in Settings, then Capabilities.
3. Open [Plugins](https://claude.ai/plugins), click Add and upload the ZIP.

**With another agent**, at the root of your project

```bash
npx skills add https://crumple.froisse.workers.dev
```

## Use

Open your project, then ask in your own words:

> When I delete a card, I want it to crumple, and I want to be able to undo it.

To call the skill directly, put the command and your request in the same message:

```
/paper-animations:paper-animations When I share a card, fold it into a plane.
```

In the Claude app, the command is `/paper-animations`. Attach your card's file and your `package.json`.

## The ten materials

| `type` | Material | The card… | Good for |
|---|---|---|---|
| `papier` | Paper | crumples and drops into the bin | delete |
| `soie` | Silk | comes loose and slides away | close, archive |
| `verre` | Glass | shatters where you click | revoke |
| `or` | Gold dust | blows away as gold dust | send, publish |
| `vin` | Wine | drowns in wine | empty, close out |
| `flamme` | Flame | burns from the click | erase for good |
| `origami` | Origami | folds into a plane and flies off | share |
| `petales` | Petals | sheds rose petals | thank |
| `encre` | Ink | floods with ink, then fades | hide |
| `givre` | Frost | freezes, then melts | pause |

Keep one material per action across the whole app.

## Compatibility

- React 18 or later, Angular 18 or later.
- A single dependency: `html-to-image`.
- Without WebGL 2, or with reduced motion, the card fades out.
- Tested in Chromium, with React 19, Angular 18 and Angular 22. Not yet tested in Safari or Firefox.

## Update

**In Claude Code**, from a terminal, then restart Claude Code:

```bash
claude plugin marketplace update crumple
claude plugin update paper-animations@crumple
```

**In the Claude app**: download the latest [paper-animations.zip](https://crumple.froisse.workers.dev/paper-animations.zip), open [Plugins](https://claude.ai/plugins), click Add and upload it. It replaces the old one.

## Remove

```
/plugin uninstall paper-animations@crumple
```

Code already added to your project stays in place.

## Versions

Every version is listed in [Releases](../../releases).

| Number | What changes |
|---|---|
| `v1.0.1` | a fix |
| `v1.1.0` | something new, such as another material |
| `v2.0.0` | a change that requires editing your code |

## Develop

```bash
npm install
npm run dev      # the site
npm run build    # into dist/
```

- `plugins/paper-animations/skills/paper-animations/`: the skill and the component
- `site/`: the site, which uses that same component

## Licence

[MIT](LICENSE)
