import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests run against the production build (`.vercel/output/static`) served
 * statically — run `npm run build` first (CI does). The root language redirect is a
 * Vercel Function, so its negotiation logic is covered by unit tests instead.
 */
const PORT = 4322;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // WebGL runs in software (SwiftShader); several workers rendering the sphere at once are slow.
  timeout: 60_000,
  workers: process.env.CI ? undefined : 3,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    // Software WebGL so the 3D hero renders in headless CI.
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx http-server .vercel/output/static -p ${PORT} -a 127.0.0.1 -s -c-1`,
    url: `http://127.0.0.1:${PORT}/en/`,
    reuseExistingServer: !process.env.CI,
  },
});
