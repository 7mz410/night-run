const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lang', 'en'));
});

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

test('studio: saved png has a transparent background', async ({ page }) => {
  await page.goto('/studio.html');
  await page.getByLabel('Message').fill('ART');
  await page.getByRole('button', { name: 'Save piece' }).click();

  const alpha = await page.evaluate(async () => {
    const p = JSON.parse(localStorage.getItem('gw.pieces'))[0];
    const img = new Image();
    img.src = p.png;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, 1, 1).data[3];
  });
  expect(alpha).toBe(0);
});

test('studio: use on the wall saves, sets gw.current and opens the game', async ({ page }) => {
  await page.goto('/studio.html');
  await page.getByLabel('Message').fill('WALL');
  await page.getByRole('button', { name: 'Use on the wall' }).click();

  await page.waitForURL(/\/index\.html$/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gw.pieces')));
  expect(saved).toHaveLength(1);
  expect(await page.evaluate(() => localStorage.getItem('gw.current'))).toBe(saved[0].id);
});

test('studio: Arabic sets rtl and translated save button', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lang', 'ar'));
  await page.goto('/studio.html');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const expected = await page.evaluate(() => I18N.ar['studio.save']);
  await expect(page.getByRole('button', { name: expected })).toBeVisible();
  await expect(page.locator('#save')).toHaveText(expected);
});
