const { test, expect } = require('@playwright/test');

// Space = jump, X = action, by physical key (works on Arabic / AZERTY layouts too).
test('Space jumps, X sprays', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lang', 'en'));
  await page.goto('/');
  await page.click('#introSkip');
  await page.click('#btnStart');
  await page.click('#btnGoSpot');
  await page.click('#btnGo');
  await page.waitForTimeout(600);
  const kb = () => page.evaluate(() => ({ ...window.__kb }));
  await page.keyboard.down('Space'); expect((await kb()).jump).toBe(true);
  await page.keyboard.up('Space'); expect((await kb()).jump).toBe(false);
  await page.keyboard.down('KeyX'); expect((await kb()).spray).toBe(true);
  await page.keyboard.up('KeyX');
  await page.keyboard.down('ShiftLeft'); expect((await kb()).spray).toBeFalsy();
  await page.keyboard.up('ShiftLeft');
});
