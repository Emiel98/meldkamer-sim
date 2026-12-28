import { execSync } from 'node:child_process';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const git = (vraag: string): string => {
  try {
    return execSync(`git ${vraag}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'onbekend';
  }
};
/** Zet in `versie.json` welke commit er is gebouwd. Het beheer toont dat bij Status. */
const versie = (): Plugin => ({
  name: 'versie',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'versie.json',
      source: JSON.stringify({
        commit: (process.env.WORKERS_CI_COMMIT_SHA ?? git('rev-parse HEAD')).slice(0, 7),
        tak: process.env.WORKERS_CI_BRANCH ?? git('rev-parse --abbrev-ref HEAD'),
        op: Date.now(),
      }),
    });
  },
});

export default defineConfig({
  plugins: [versie()],
  build: {
    outDir: 'dist',
    target: 'es2022',
    rolldownOptions: { input: ['index.html', 'privacy.html', 'spelregels.html', 'paneel.html'] },
  },
  // De computers van GitHub zijn soms veel trager. Een zware test mag daar niet op stranden.
  test: { testTimeout: 120_000 },
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
