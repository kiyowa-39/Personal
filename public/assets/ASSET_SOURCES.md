# Sekai artwork sources

This project currently ships with placeholder SVG artwork; the importers below can bring in verified original game artwork as local assets. No AI-generated replacement artwork is part of this workflow.

Preferred source catalogues:

- Backgrounds: https://sekai-stories.pages.dev/
- Background reference index: https://fansekai.fandom.com/wiki/Backgrounds
- Cards: https://sekai.best/card
- Events and event banners: https://sekai.best/event

For SEKAI Viewer-hosted card artwork, the documented asset layout commonly uses WebP files at:

`https://storage.sekai.best/sekai-jp-assets/character/member/{assetbundleName}/card_normal.webp`

and, where the card has trained artwork:

`https://storage.sekai.best/sekai-jp-assets/character/member/{assetbundleName}/card_after_training.webp`

The importer resolves the `assetbundleName` from the JP or EN master-data `cards.json` file when given a verified numeric card ID. The path convention is corroborated by community tools that use the same SEKAI.BEST mirror; the master-data record, not a guessed bundle name, is the source of the identifier.

## Importing locally

1. Copy `tools/sekai-assets.example.json` to `tools/sekai-assets.json`.
2. Add verified image URLs and local destinations. Keep each source URL and credit in the manifest.
3. Run `npm run sync:sekai-assets` from the project root.
4. Update the relevant records in `src/data/backgrounds.ts`, `src/data/cards.ts`, or `src/data/banners.ts` to point at the downloaded local paths.

All imported artwork remains local to `public/assets/`; the deployed site does not need to hotlink the source catalogue. The importer checks the source host, redirect host, image content type and image signature before writing the file. Game artwork remains the property of its respective rights holders. A private deployment does not itself grant a redistribution licence.

## Automated card artwork lookup

For card art, `tools/syncSekaiAssets.mjs` can resolve a card's `assetbundleName` from the public Sekai-World master-data `cards.json` and download the corresponding local image from SEKAI.BEST. It uses the JP master-data repository for `region: "jp"` and the EN repository for `region: "en"`. Add `cardId`, `region` (`jp` or `en`) and `variant` (`normal` or `after_training`) to a manifest item instead of a `source` URL. The card ID must be a real numeric ID from the selected master-data region; the script does not guess IDs.

Example manifest item:

```json
{
  "id": "chosen-card-normal",
  "category": "cards",
  "cardId": 1234,
  "region": "jp",
  "variant": "normal",
  "destination": "cards/chosen-card-normal.webp"
}
```

Use a verified card ID and check that the card is available in the chosen region. Some cards may not have an after-training image.

Master-data references:
- JP cards: https://github.com/Sekai-World/sekai-master-db-diff/blob/main/cards.json
- EN cards: https://github.com/Sekai-World/sekai-master-db-en-diff/blob/main/cards.json
- Example of the SEKAI.BEST card image path convention: https://storage.sekai.best/sekai-jp-assets/character/member/{assetbundleName}/card_normal.webp

## Additional retrieval routes checked

- **Moesekai / PJSK asset browser:** https://pjsk.moe/en-us/asset-viewer/?view=storage
  - The browser advertises a Storage view, cross-server static-asset browsing/search, and lossless PNG preview/download. It is a browser application and asks visitors to accept its terms before use.
  - The site shell is reachable, but its asset tree is loaded client-side. This build environment could not retrieve the dynamic tree or download the underlying files directly. Do not guess its internal API or synthesize file URLs. If you use its Download action, a direct HTTPS image URL hosted on `pjsk.moe` can be placed in a manifest `source` or `sources` entry; the importer verifies that the response is an actual image before saving it.
- **Dnaroma thumbnail mirrors:** `sekai-res.dnaroma.eu` and `minio.dnaroma.eu` expose card thumbnails used by community tooling. These are lower-resolution thumbnail assets, not substitutes for full card illustrations. The card importer can try them only when `allowThumbnailFallback: true` is explicitly set.

For any source, retain its original URL and credit in the manifest. The importer supports an ordered `sources` array for direct-image fallback URLs. It tries each source in order and writes only the first verified image. It never treats an HTML asset-browser page as an image.

## skowt.cc Project SEKAI character sheets

- Catalogue: https://skowt.cc/games/project-sekai/character-sheets
- The catalogue lists 177 character-sheet files. The selected entries in `src/data/live2dSheets.ts` are linked to their individual source pages and use the corresponding `pack.skowt.cc` preview WebP URLs.
- The preview sheets are texture atlases: separate hair, face, hands, clothing and accessory parts arranged on a transparent canvas. They are useful for studying the game's Live2D art construction, but they are not complete animated characters or drop-in sprites. A functional Live2D implementation needs the corresponding model definition, rig/deformation data, motions and a compatible runtime.
- The gallery first looks for local copies in `public/assets/live2d-sheets/`; if they are absent it falls back to the verified public preview image on `pack.skowt.cc`.
- To download the selected preview files locally from a machine with internet access, run `npm run sync:skowt-sheets`. This uses `tools/skowt-character-sheets.json` and stores WebP previews in `public/assets/live2d-sheets/`. It does not fetch the full-resolution PNG downloads.
- skowt.cc's FAQ says downloads require sign-in and supports downloading selected files or a whole category as a ZIP. Individual pages mark these files as official and attribute Project SEKAI rights to SEGA / Colorful Palette / Crypton. skowt.cc asks users to credit the site and uploader on fan-made content; follow the usage box on each source page and the publisher's current fan-content terms. The site does not claim ownership of uploaded files.
- These assets remain third-party hosted previews until downloaded. The project does not claim ownership and should not be publicly redistributed with these files unless the applicable rights permit it.

## Included portfolio backgrounds, UI artwork and content

- **Location backgrounds** in `public/assets/backgrounds/*.webp` (scramble crossing, school courtyard, school hallway, classroom, street, park, cafe — day/evening/sunset/night variants) were retrieved from the Project SEKAI Wiki at https://www.sekaipedia.org/wiki/Category:Dialogue_images via `https://www.sekaipedia.org/wiki/Special:FilePath/<filename>` and converted locally to WebP (1600px wide, quality 82). Background artwork remains © SEGA / Colorful Palette / Crypton Future Media; it is included for this personal, non-commercial portfolio and is not claimed as original work. Reference index for more backgrounds: https://fansekai.fandom.com/wiki/Backgrounds and https://sekai-stories.pages.dev/.
- **Crystal icon**: `public/assets/ui/crystal.png` — custom artwork supplied for this project (replaces the earlier SVG crystal in the HUD).
- **Speech bubble**: `public/assets/ui/speech_bubble.webp` — custom artwork supplied for this project, used for the short ambient chatter bubbles above NPCs.
- **Editable text content** in `src/content/*.json` and the sample posts/stories in `src/content/articles/` and `src/content/stories/` is original seed content for the portfolio owner to replace.
