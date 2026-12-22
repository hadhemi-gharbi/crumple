import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

// Le numéro affiché sur le site est celui du skill.
const { version } = JSON.parse(readFileSync(new URL('./plugins/paper-animations/.claude-plugin/plugin.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  root: 'site',
  plugins: [{ name: 'version', transformIndexHtml: (html: string) => html.replaceAll('%VERSION%', version) }, react()],
  resolve: { alias: { matiere: at('./plugins/paper-animations/skills/paper-animations/assets/react/index.ts') } },
  build: {
    outDir: at('./dist'),
    emptyOutDir: true,
    assetsInlineLimit: (file) => file.endsWith('.woff2'), // polices intégrées : la capture des cartes en a besoin
    rollupOptions: { input: [at('./site/index.html'), at('./site/en/index.html'), at('./site/react/index.html')] },
  },
});
