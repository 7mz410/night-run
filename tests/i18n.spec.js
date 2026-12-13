const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const SHOTS = '/private/tmp/claude-501/s/358789014389/scratchpad';

for (const lang of ['fr', 'en', 'nl', 'de', 'ar']) {
  test(`language ${lang}: boots, translates, opens map`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(l => localStorage.setItem('lang', l), lang);
    await page.goto('/');
    await expect(page.locator('#ovTitle')).toHaveClass(/show/);

    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    await expect(page.locator('#langSel')).toHaveValue(lang);

    const expected = await page.evaluate(l => I18N[l]['title.openMap'], lang);
    await expect(page.locator('#btnStart')).toHaveText(expected);

    await page.locator('#introSkip').evaluate(b => b.click());
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, `lang-${lang}.png`) });

    await page.locator('#btnStart').evaluate(b => b.click());
    await expect(page.locator('#ovMap')).toHaveClass(/show/);
    expect(errors).toEqual([]);
  });
}

test('language picker switches language and persists', async ({ page }) => {
  await page.goto('/');
  await page.locator('#langSel').selectOption('de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  expect(await page.evaluate(() => localStorage.getItem('lang'))).toBe('de');
  await page.locator('#langSel').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
