import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.join(projectRoot, 'web'),
  envDir: projectRoot,
  publicDir: path.join(projectRoot, 'public'),
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    outDir: path.join(projectRoot, 'dist'),
    emptyOutDir: true,
  },
  server: {
    fs: { allow: [projectRoot] },
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
    },
  },
});
