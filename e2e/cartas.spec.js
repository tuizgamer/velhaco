import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Mesma CSP de public/_headers, sem upgrade-insecure-requests (localhost e http).
const CSP = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].replace(/;?\s*upgrade-insecure-requests/, '');

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Content Security Policy/i.test(m.text())) page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(String(e)));
  await page.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });
});

test.afterEach(({ page }) => { expect(page.errors).toEqual([]); });

test('cartas px: cores, simbolos e numeros', async ({ page }, testInfo) => {
  await page.goto('/cartas/teste.html');
  await page.locator('body.ok').waitFor();
  await expect(page.locator('.card')).toHaveCount(32);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-cartas-px.png`, fullPage: true });
});
