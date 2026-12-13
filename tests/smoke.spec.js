const { test, expect } = require('@playwright/test');

test('game loads, map opens, first level starts, no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await expect(page.locator('#ovTitle')).toHaveClass(/show/);
  await page.locator('#btnStart').evaluate(b => b.click());
  await expect(page.locator('#ovMap')).toHaveClass(/show/);
  await page.locator('#btnGoSpot').evaluate(b => b.click());
  await page.waitForTimeout(1500);
  await expect(page.locator('#ovMap')).not.toHaveClass(/show/);
  const painted = await page.$eval('#game', c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] | d[i + 1] | d[i + 2]) n++;
    return n;
  });
  expect(painted).toBeGreaterThan(1000);
  expect(errors).toEqual([]);
});
