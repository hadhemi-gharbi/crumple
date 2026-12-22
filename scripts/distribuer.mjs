// Prépare les fichiers d'installation servis par le site, sans passer par GitHub.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';

const SITE = process.env.SITE_URL ?? 'https://matiere.froisse.workers.dev';
const skillDir = 'plugins/paper-animations/skills/paper-animations';
const out = 'site/public';
const mtime = new Date('2026-01-01T12:00:00'); // date fixe : même contenu, même empreinte

const skill = readdirSync(skillDir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/'))
  .sort()
  .map((path) => [path.slice(skillDir.length + 1), readFileSync(path)]);
const zip = (entries) => zipSync(Object.fromEntries(entries), { mtime });
const inside = (folder) => skill.map(([path, data]) => [`${folder}/${path}`, data]);
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const json = (data) => JSON.stringify(data, null, 2) + '\n';

const { name, version, description, license } = JSON.parse(readFileSync('plugins/paper-animations/.claude-plugin/plugin.json', 'utf8'));
const summary = readFileSync(`${skillDir}/SKILL.md`, 'utf8').match(/^description: (.+)$/m)[1];

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/.well-known/agent-skills`, { recursive: true });

// App Claude : le dossier « paper-animations » à la racine du ZIP
writeFileSync(`${out}/paper-animations.zip`, zip(inside('paper-animations')));

// Claude Code : /plugin marketplace add <site>/marketplace.json
const plugin = zip([['.claude-plugin/plugin.json', strToU8(json({ name, version, description, license }))], ...inside('skills/paper-animations')]);
writeFileSync(`${out}/plugin.zip`, plugin);
writeFileSync(`${out}/marketplace.json`, json({
  name: 'matiere',
  description: "Des actions d'interface qui se comportent comme de vraies matières",
  owner: { name: 'Matière' },
  renames: { matiere: name },
  plugins: [{ name, description, source: { source: 'archive', url: `${SITE}/plugin.zip`, sha256: sha256(plugin) } }],
}));

// Autres agents : npx skills add <site>
const archive = zip(skill);
writeFileSync(`${out}/.well-known/agent-skills/paper-animations.zip`, archive);
writeFileSync(`${out}/.well-known/agent-skills/index.json`, json({
  $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills: [{ name, type: 'archive', description: summary, url: '/.well-known/agent-skills/paper-animations.zip', digest: `sha256:${sha256(archive)}` }],
}));
