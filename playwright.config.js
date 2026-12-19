import { defineConfig, devices } from '@playwright/test';

// 4173: build de PRODUCAO (pnpm build), a base dos testes. 4174: build:test com a galeria (dist-test/), só para galeria.spec.js.
export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // sem movimento: o carimbo pulsa sem parar, e o Playwright só clica no que está imóvel
  use: { baseURL: 'http://localhost:4173', locale: 'pt-BR', trace: 'retain-on-failure', actionTimeout: 10_000, contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
  ],
  webServer: [
    {
      command: 'pnpm build && pnpm preview --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'pnpm exec vite build --mode test --outDir dist-test && pnpm exec vite preview --outDir dist-test --port 4174 --strictPort',
      url: 'http://localhost:4174',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
