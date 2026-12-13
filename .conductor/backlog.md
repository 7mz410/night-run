# Backlog
Workers: Haiku agents named "Baby Lennart #N". Manager: main session. Advisor: Opus.
Rule: parallel tasks own separate files.

## M0 Split the monolith (no behaviour change)  — sequential, 1 Lennart
- [x] M0-1 Move inline CSS/JS/fonts out of index.html into src/ (ES modules, no build step): engine.js, art.js, levels.js, map.js, ui.js. Game must play identically.
- [x] M0-2 Playwright smoke test: game loads, level 1 starts, no console errors.

## M1 i18n (5 languages)  — after M0
- [x] M1-1 Extract all French strings into i18n/fr.json + t() helper (Lennart A: src/i18n.js + fr.json)
- [x] M1-2 Translate into en.json, nl.json, de.json, ar.json (Lennarts B,C,D,E in parallel, one file each)
- [x] M1-3 tools/check-i18n.mjs (key parity, no empty)
- [x] M1-4 Language picker + RTL switch (dir, logical CSS, mirrored arrows) + Arabic-capable font

## M2 Studio (core mechanic)  — parallel with M1-2
- [x] M2-1 Studio screen: canvas, letter palette Latin + Arabic (connected Arabic shaping), symbols, colours, existing graffiti styles (STY / styledPiece)
- [x] M2-2 Save/load pieces in localStorage (piece = data + PNG)
- [ ] M2-3 Gallery screen

## M3 Mission loop for Brussels
- [~] M3-1 Flow state machine: Studio -> Briefing -> Mission -> Wall -> Impact
- [x] M3-2 Briefing screen per level (social issue: housing / right to the city)
- [x] M3-3 Wall: replace generated piece with player's studio piece
- [x] M3-4 Impact screen + neighbourhood change on revisit
- [ ] M3-5 Investigation: NPC dialogue + find meaningful spots (simple, data-driven)

## M4 World map
- [ ] M4-1 World map with 9 cities, 8 locked, data stubs (cities/*.json: name, issue, palette)

## M5 Polish + ship
- [ ] M5-1 Mobile pass 360 px, touch, a11y (focus, contrast, reduced motion)
- [ ] M5-2 Full smoke tests en + ar, then push (approval)

## Later (v2+): one city per milestone (Paris, Istanbul, Dakar, ...), online gallery.
- [ ] M1-5 Remaining hard-coded canvas text (map labels BRUXELLES/BY NIGHT, SAUT/SPRAY pad, boss lines COUPABLE/BANG, signs) through t()
