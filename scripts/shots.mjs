/**
 * Visual review: screenshots of the built site the way a visitor sees it, scrolling down
 * each page at phone, small-phone, tablet and desktop sizes. Run before opening a PR that
 * changes layout, motion or copy length, then actually look at the images.
 *
 *   npm run build && npm run shots            # home + a few key pages
 *   npm run shots -- /de/ /es/servicios/      # specific paths
 *
 * Output: test-results/shots/<viewport>/<page>-<nn>.png (gitignored).
 */
import { mkdir, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { chromium, devices } from '@playwright/test';

const PORT = 4323;
const OUT = 'test-results/shots';
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/en/', '/de/', '/en/services/', '/en/work/', '/en/start-project/'];
const viewports = {
  phone: devices['Pixel 7'],
  'small-phone': { ...devices['Pixel 7'], viewport: { width: 360, height: 640 } },
  tablet: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

const server = spawn('npx', ['http-server', '.vercel/output/static', '-p', String(PORT), '-a', '127.0.0.1', '-s', '-c-1'], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1500));
await rm(OUT, { recursive: true, force: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  for (const [name, device] of Object.entries(viewports)) {
    await mkdir(`${OUT}/${name}`, { recursive: true });
    const page = await browser.newPage(device);
    for (const path of paths) {
      await page.goto(`http://127.0.0.1:${PORT}${path}`, { waitUntil: 'load' });
      await page.waitForTimeout(2500); // lazy GSAP + WebGL boot
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const step = Math.round(page.viewportSize().height * 0.6);
      const slug = path.replace(/^\/|\/$/g, '').replaceAll('/', '_') || 'root';
      for (let y = 0, i = 0; y < height; y += step, i++) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${OUT}/${name}/${slug}-${String(i).padStart(2, '0')}.png` });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(`Screenshots in ${OUT}/`);
