const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const FRENCH_CANVAS_WORDS = ['BRUXELLES', 'COUPABLE', 'DANS LA FOULE', 'BOMBE BOUCHEE', 'LE JUGE', 'AUBE', 'ALERTE'];

for (const lang of ['de', 'ar']) {
  test(`canvas and pad labels follow language ${lang}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(l => localStorage.setItem('lang', l), lang);
    await page.goto('/');
    await expect(page.locator('#ovTitle')).toHaveClass(/show/);

    const expected = await page.evaluate(l => I18N[l]['pad.jump'], lang);
    await expect(page.locator('#pad button[data-k="jump"]')).toHaveText(expected);
    expect(errors).toEqual([]);
  });
}

test('game.js has no French canvas literals left', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
  for (const w of FRENCH_CANVAS_WORDS) {
    expect(new RegExp(`['"\`]${w}`).test(src), `literal ${w} still hard-coded`).toBe(false);
  }
});
