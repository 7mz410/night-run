const { test, expect } = require('@playwright/test');

for (const lang of ['en', 'ar']) {
  test(`loop ${lang}: player piece on walls, briefing issue, impact on end screen`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(l => {
      localStorage.setItem('lang', l);
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const x = c.getContext('2d');
      x.fillStyle = '#00ff00';
      x.fillRect(0, 0, 512, 256);
      localStorage.setItem('gw.pieces', JSON.stringify([{ id: 'p1', text: 'TEST', style: 'throw', colors: [], created: 1, png: c.toDataURL('image/png') }]));
      localStorage.setItem('gw.current', 'p1');
    }, lang);
    await page.goto('/');
    await page.locator('#introSkip').evaluate(b => b.click());
    await page.locator('#btnStart').evaluate(b => b.click());
    await expect(page.locator('#ovMap')).toHaveClass(/show/);
    await page.locator('#btnGoSpot').evaluate(b => b.click());
    await expect(page.locator('#ovIntro')).toHaveClass(/show/);
    await expect(page.locator('#inIssue')).not.toBeEmpty();
    await page.locator('#btnGo').evaluate(b => b.click());

    const px = await page.evaluate(() => {
      const s = window.__G.lv.spots.find(sp => !sp.crew);
      const c = s.piece;
      const d = c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data;
      return { r: d[0], g: d[1], b: d[2] };
    });
    expect(px.g).toBeGreaterThan(200);
    expect(px.r).toBeLessThan(50);

    await page.evaluate(() => window.__done());
    await page.waitForTimeout(700);
    await expect(page.locator('#dnImpact')).not.toBeEmpty();
    const hasGreen = await page.evaluate(() => [...document.querySelectorAll('#dnGal canvas')].some(c => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 200 && d[i] < 50 && d[i + 2] < 50) return true;
      return false;
    }));
    expect(hasGreen).toBe(true);
    expect(errors).toEqual([]);
  });
}
