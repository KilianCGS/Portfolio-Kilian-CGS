import { defineConfig } from '@playwright/test';

// Las pruebas se ejecutan contra la compilación de producción, no contra el servidor de desarrollo.
// Usan el Microsoft Edge instalado, así no hace falta descargar navegadores: cambia `channel` por 'chrome' o quítalo
// (y ejecuta `npx playwright install chromium`) si prefieres otro.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4180', channel: 'msedge', viewport: { width: 1366, height: 800 } },
  webServer: { command: 'npm run build && npx vite preview --port 4180 --strictPort', url: 'http://localhost:4180', reuseExistingServer: false, timeout: 120_000 },
});
