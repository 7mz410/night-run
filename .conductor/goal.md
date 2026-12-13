# Goal — Graffiti World: Art Is Resistance (signed off 2026-12-13)

Build the synopsis game in the browser (desktop + mobile), starting from Night Run
(index.html, 2122 lines, Brussels, canvas, French text).

## Outcome (v1 = vertical slice)
- Full 5-stage loop working for ONE city (Brussels, reusing the Night Run levels):
  Studio -> Briefing -> Mission -> Wall -> Impact.
- Studio: compose calligraffiti from Latin + Arabic letters, symbols, colours, styles; saved locally.
- Wall: the player's own piece gets painted on the wall in the mission.
- Impact: neighbourhood changes after the wall (visual + text).
- Gallery: all saved pieces (local).
- 5 languages: ar (RTL), fr, en, nl (Flemish), de. Switch at any time, saved.
- Other 8 cities: on the world map, locked, with name + theme (data stubs).

## Done checks
- `npx serve` (or GitHub Pages) loads, zero console errors.
- `node tools/check-i18n.mjs` -> every key exists in all 5 languages, no empty strings.
- Playwright smoke test: menu -> studio -> save piece -> mission -> wall shows piece -> impact -> gallery has piece. Passes in en and ar.
- Mobile 360 px: touch controls work, no horizontal scroll.
- Arabic: dir=rtl on UI, Arabic glyphs render in studio and on wall.

## Non-goals (v1)
- Online / shared global gallery, accounts, server.
- Cities 2-9 playable (v2+, one city per milestone).
- Voice acting, music beyond existing beeps.

## Approvals needed
- Every push to GitHub (Pages goes live on push).
- Any new dependency.
- Translations: all 5 languages machine-translated + automated checks (no human review).

## Lives in
github.com/7mz410/night-run (name stays night-run) · Pages: 7mz410.github.io/night-run
