import { defineConfig } from 'vite';
export default defineConfig({ build: { outDir: 'dist', target: 'es2022', rolldownOptions: { input: ['index.html', 'privacy.html', 'spelregels.html', 'paneel.html'] } }, server: { proxy: { '/api': 'http://localhost:8787' } } });
