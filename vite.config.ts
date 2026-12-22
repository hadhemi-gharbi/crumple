import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: 'site',
  plugins: [react()],
  resolve: { alias: { matiere: at('./plugins/paper-animations/skills/paper-animations/assets/react/index.ts') } },
  build: {
    outDir: at('./dist'),
    emptyOutDir: true,
    assetsInlineLimit: (file) => file.endsWith('.woff2'), // polices intégrées : la capture des cartes en a besoin
    rollupOptions: { input: [at('./site/index.html'), at('./site/en/index.html'), at('./site/react/index.html')] },
  },
});
