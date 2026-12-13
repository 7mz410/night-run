const { test, expect } = require('@playwright/test');

test('studio: compose, save, reload, thumbnail shows, no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('/studio.html');
  await page.getByLabel('Message').fill('ART فن');
  await page.locator('label[for="st-wild"]').click();
  await page.getByRole('button', { name: 'Save piece' }).click();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gw.pieces') || '[]'));
  expect(saved).toHaveLength(1);
  expect(saved[0].text).toBe('ART فن');
  expect(saved[0].style).toBe('wildstyle');
  expect(saved[0].png.startsWith('data:image/png')).toBe(true);

  await page.reload();
  await expect(page.locator('#list .thumb img')).toHaveCount(1);
  await expect(page.locator('#list .thumb img')).toBeVisible();
  expect(errors).toEqual([]);
});
