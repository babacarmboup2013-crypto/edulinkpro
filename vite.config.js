import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const base = process.env.VERCEL ? '/' : './';
// Cible de l'agent IA local (Ollama : 11434, LM Studio : 1234, ou API maison).
// Utilisé uniquement par le proxy de développement `/local-ai`.
const localAiTarget = process.env.LOCAL_AI_TARGET || 'http://127.0.0.1:11434';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        home: 'home.html',
        connect: 'connect.html',
        espaces: 'espaces.html',
        admin: 'admin.html',
      },
      output: {
        manualChunks: {
          recharts: ['recharts'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/local-ai': {
        target: localAiTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/local-ai/, ''),
      },
    },
  },
});

