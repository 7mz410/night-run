const { test, expect } = require('@playwright/test');
test('studio -> wall end to end', async ({ page }) => {
  const errs=[]; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { if(!localStorage.getItem('lang')) localStorage.setItem('lang','en'); });
  await page.goto('/studio.html'); await page.fill('input[type=text], textarea', 'ART فن');
  await page.locator('input[type=color]').first().fill('#00ff00');
  await page.getByRole('button', { name: /use on the wall/i }).click();
  await page.waitForURL(/index\.html/); await page.waitForTimeout(800);
  await page.click('#introSkip'); await page.waitForTimeout(500);
  await page.click('#btnStart'); await page.waitForTimeout(400); await page.click('#btnGoSpot'); await page.waitForTimeout(1200);
  await page.screenshot({ path: '/private/tmp/claude-501/s/358789014389/scratchpad/e2e-brief.png' });
  await page.click('#btnGo'); await page.waitForTimeout(800);
  await page.evaluate(() => window.__done()); await page.waitForTimeout(900);
  await page.screenshot({ path: '/private/tmp/claude-501/s/358789014389/scratchpad/e2e-impact.png' });
  expect(errs).toEqual([]);
});
