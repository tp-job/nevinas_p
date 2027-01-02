/**
 * Serves both production builds and opens every route in the installed Chrome.
 * Fails on an uncaught error, a failed /api call or an error screen.
 *
 * Build server/ and client/ first, then: npm run smoke
 */
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const client = fileURLToPath(new URL('..', import.meta.url));
const server = join(client, '..', 'server');

// Route -> has API data. Keep in step with src/routes/AppRoutes.tsx.
const ROUTES = [
  '/', '/work', '/work/dashboard', '/work/website', '/work/react', '/work/tailwindcss',
  '/work/tech-stack', '/work/performance', '/work/repository', '/work/tooling', '/work/docs',
  '/work/gallery', '/work/blog', '/work/flutter', '/work/repository/graph-view',
];
// Text that only an error screen or a failed fetch puts on the page.
const ERROR_TEXT = /Internal Server Error|Service Unavailable|Gateway Timeout|Try again|Something went wrong/i;

const data = mkdtempSync(join(tmpdir(), 'smoke-'));
cpSync(join(server, 'dist', 'data'), data, { recursive: true });

// The preview proxy in vite.config.ts points at :3000.
const api = spawn(process.execPath, ['--require', './test/offline.cjs', 'dist/server.js'], {
  cwd: server,
  env: { ...process.env, PORT: '3000', DATA_DIR: data, GITHUB_TOKEN: '', ADMIN_TOKEN: '' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
// Kept only to explain a failed start. Reading it also stops the pipes filling up.
let apiLog = '';
const keep = (chunk) => { apiLog = (apiLog + chunk).slice(-4000); };
api.stdout.on('data', keep);
api.stderr.on('data', keep);

// A busy machine can take well over 5 s to start the API.
const API_WAIT_MS = 30_000;

let web;
let browser;
const failures = [];
try {
  const deadline = Date.now() + API_WAIT_MS;
  while (!(await fetch('http://127.0.0.1:3000/health').then((r) => r.ok, () => false))) {
    if (api.exitCode !== null || Date.now() > deadline) {
      const why = api.exitCode !== null ? `exited with code ${api.exitCode}` : `no answer after ${API_WAIT_MS / 1000} s`;
      throw new Error(`API did not start on :3000, ${why} (is server/ built?)\n${apiLog}`);
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  web = await preview({ root: client, preview: { port: 10007, strictPort: true } });
  browser = await chromium.launch({ channel: 'chrome' });

  for (const route of ROUTES) {
    const page = await browser.newPage();
    const problems = [];
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    page.on('pageerror', (e) => problems.push(`uncaught: ${e.message}`));
    page.on('response', (r) => {
      if (r.url().includes('/api/') && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(`http://localhost:10007${route}`);
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(1500);

    const text = await page.locator('body').innerText();
    if (text.trim().length < 40) problems.push('page is (almost) empty');
    const error = text.match(ERROR_TEXT);
    if (error) problems.push(`error text on page: "${error[0]}"`);

    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${route}`);
    problems.forEach((p) => console.log(`       ${p}`));
    if (problems.length) failures.push(route);
    await page.close();
  }
} finally {
  await browser?.close();
  await web?.close();
  api.kill();
  rmSync(data, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`smoke: ${failures.length} of ${ROUTES.length} routes failed`);
  process.exit(1);
}
console.log(`smoke: ${ROUTES.length} routes ok`);
