// Prépare le fichier matiere.zip, à importer dans l'app Claude. Le dossier « matiere » est à la racine du ZIP.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { zipSync } from 'fflate';

const root = 'plugins/matiere/skills/matiere';
const files = readdirSync(root, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
const entries = files.map((f) => {
  const path = `${f.parentPath}/${f.name}`.replaceAll('\\', '/');
  return [`matiere/${path.slice(root.length + 1)}`, readFileSync(path)];
});
mkdirSync('site/public', { recursive: true });
writeFileSync('site/public/matiere.zip', zipSync(Object.fromEntries(entries)));
