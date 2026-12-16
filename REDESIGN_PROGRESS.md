# Sekai Portfolio Redesign — Progress

## Direction

- Project SEKAI-inspired interface, prioritising the Japanese mobile-game lobby aesthetic.
- Existing React/TypeScript architecture and game mechanics are retained.
- No new artwork has been generated.

## Completed in this pass

- Expanded the design tokens with indigo, aqua, pink, lavender and yellow accents.
- Refined the home HUD, player profile, crystal balance, shortcut buttons, event banner and bottom navigation.
- Added subtle glass panels, highlights, borders, shadows and background overlays.
- Restored normal text selection globally and kept selection disabled only on game controls.
- Improved keyboard focus indicators and touch feedback.
- Changed dialogue progression so clicking the backdrop no longer skips dialogue; added explicit Next and Close controls and dialog semantics.
- Added title, description, viewport-fit and browser theme metadata.
- Added an asset-source guide and a local asset import script. It accepts verified source URLs and can resolve card artwork from a verified master-data card ID before saving it locally under `public/assets/`.
- Refined the main menu tiles, overlays and keyboard focus treatment; the existing navigation stack remains in control of Escape/back behavior.
- Reworked the card collection into a searchable archive with ownership and rarity filters, sorting, copy totals and a collection completion bar.
- Improved dialog semantics and keyboard behavior for pull results and confirmation dialogs; Escape no longer bubbles through a modal and closes the underlying screen.
- Added portrait/mobile refinements for the collection grid and pull-results layout.
- Added a card-detail modal to the collection archive, including artwork, rarity, character association, ownership state and duplicate count.
- Made the home event carousel pause on hover/focus, added manual previous/next controls, and disabled auto-rotation when reduced motion is active.
- Hardened the artwork importer: JP and EN master data are cached independently, card IDs and bundle names are validated, and image signatures are checked before files are written.
- Documented the local Project SEKAI artwork import workflow in the README.

## Asset sourcing status

The supplied catalogues were reviewed as references. SEKAI Viewer documents a localizable card artwork pattern under `storage.sekai.best/sekai-jp-assets/character/member/{assetbundleName}/card_normal.png`, with `card_after_training.png` for trained art where available. The exact card/event/background records still need to be selected and imported; no asset URLs or assetbundle names have been guessed.

The project container has no outbound DNS/network access, so full-size original assets could not be downloaded into the archive. Existing placeholder SVGs remain in place for the original portfolio/game art. A later retrieval pass added selected public skowt.cc preview images to a dedicated reference gallery, with local-first fallback paths and source-page links; these are not local originals.

## Remaining optional work

1. Import selected original backgrounds, card illustrations and event banners into local asset folders.
2. Replace the sample character/card/event data with selected real game artwork while preserving the portfolio's progression and reward systems.
3. Replace the sample content and SVG illustrations with the user's own portfolio material and verified artwork.
4. Continue polishing the event, mission, story, article and portfolio screens against the actual game reference.

## Verification (updated 2026-12-16, final pass)

- Dependencies installed with `npm ci`.
- `npm test` passes (all Vitest suites, including the menu configuration/render tests and save migration tests).
- `npm run build` passes (`tsc --noEmit` plus Vite production build).
- Runtime checks in a desktop browser and in portrait/landscape phone-sized frames confirmed the home screen, right-half translucent menu over the faintly visible HUD/nav, all menu destinations, dialogue and discovery, article reader, gifts, mission claiming and location unlocks, settings toggles, save export/import, gacha pulls (including insufficient funds and duplicate-confirm guarding), collection search/filtering/card details, character archive and Live2D sheet gallery.
- The GitHub menu tile is enabled and points to `https://github.com/kiyowa-39` from `src/data/profile.ts`.
- The menu overlay stays translucent (approximately 0.76–0.84 alpha with a light backdrop blur) so the home HUD and bottom navigation remain faintly visible behind it.

Historical notes below record earlier passes; their environment limitations (such as unavailable dependencies or outbound DNS in an earlier container) have since been resolved locally.

## Historical verification notes (superseded)

- The asset importer passes `node --check`.
- Earlier container had no installed dependencies, so Vitest and the production build could not run there; both now pass as noted above.

## Artwork retrieval follow-up (2026-12-16)

- Re-tested direct access from the project container to `pjsk.moe`, GitHub raw master data, SEKAI.BEST storage and Dnaroma mirrors. All failed at DNS resolution (`Temporary failure in name resolution`) in this environment.
- Opened the supplied PJSK/Moesekai Asset Browser through the web research browser. Its page is reachable and documents Storage view, multi-server static asset browsing, search, and lossless PNG preview/download, but the asset tree is populated client-side and the research browser only exposed the loading shell. Its terms prompt is part of the site's use flow.
- Inspected the public Moesekai GitHub repository and SEKAI asset-updater project. They provide useful source and extraction documentation, but they do not give this isolated project container a working outbound route to fetch image binaries.
- Updated `tools/syncSekaiAssets.mjs` to support ordered direct-image `sources`, permit the exact `pjsk.moe` host for actual image download URLs, validate redirects and image signatures, and optionally fall back to Dnaroma thumbnail mirrors for card IDs. Thumbnail fallback is opt-in so a small icon cannot silently replace a full illustration.
- Updated asset source documentation. No original game images were downloaded in this pass; local placeholder art remains.


## Character-sheet retrieval follow-up (2026-12-16)

- Inspected the supplied skowt.cc Project Sekai Character Sheets catalogue. The page lists 177 files, and individual pages identify the entries as official Project SEKAI assets with SEGA / Colorful Palette / Crypton rights attribution.
- Opened and visually verified 17 direct preview WebP assets on `pack.skowt.cc`: the six Virtual Singers plus selected Vivid BAD SQUAD, Wonderlands×Showtime and 25-ji characters. Added the 17 preview URLs and their individual source-page links to `src/data/live2dSheets.ts`.
- Added a **Live2D sheets** tab to the Characters screen. It includes unit filters, a responsive gallery, larger preview dialog, source links and missing-image fallbacks. The original character discovery/profile archive remains available in its own tab.
- Added `tools/skowt-character-sheets.json` and `npm run sync:skowt-sheets`. On a machine with outbound access, this downloads the public WebP preview versions to `public/assets/live2d-sheets/`; the gallery checks those local files first and falls back to the verified preview URLs. The importer now explicitly permits `pack.skowt.cc` and accepts a manifest path argument.
- Important distinction: the supplied character sheets are texture atlases (separate hair, face, clothing, hand and accessory parts), not complete animated Live2D model packages. They are suitable as reference material, not as ready-to-render character sprites. skowt.cc's FAQ states that downloading files requires sign-in; this pass therefore uses public previews and does not claim to have retrieved the full PNG downloads.
- Container-level downloads from the external host still fail at DNS resolution. The image previews were verified via the web research browser, but the 17 files have not been copied into the ZIP.
