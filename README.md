# Sekai Portfolio

A game-style personal portfolio inspired by the area screen of a mobile rhythm game. Visitors explore locations, talk to NPCs, finish missions, collect cards and read your writeups.
Most artwork and text content is original placeholder seed material meant to be replaced. The optional Live2D texture-sheet gallery in the Characters screen links to public previews on skowt.cc (see `public/assets/ASSET_SOURCES.md`).

**Status: core build complete.** Every screen, game system, test suite and the production build work; the included articles, stories, characters and profiles are seed content meant to be replaced with your own.

## Make it yours first

All site content is edited **only through the GitHub repository** (`kiyowa-39/Personal`). The website itself has no content editor, admin panel, upload form or write API: visitors can only read what is committed to the repository, so nobody can change the live site from the browser. Edit the files below locally or on GitHub, commit to `main`, and GitHub Pages rebuilds the site. Protect the `main` branch and keep the repository's write access limited to trusted accounts to prevent unwanted changes:

1. `src/content/profile.json`: your name, bio, skills and links (GitHub, email and so on).
2. `src/content/projects.json`: your projects.
3. `src/content/articles.json` + `src/content/articles/`: your writeups (the three included are samples).
4. `src/content/stories.json` + `src/content/stories/`: your story and documents.
5. `src/content/characters.json`: NPCs, their dialogues, places and speech-bubble chatter.
6. `src/content/conversations.json`: two-character conversations that are staged in each location.
7. `public/assets/`: your artwork.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + smoke tests
npm run build      # type-check and production build into dist/
```

## Deploy to GitHub Pages

1. Push the repository to GitHub (branch `main`).
2. In the repository: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` (tests, build, publish).

The build uses a relative base path, so it works under `https://<user>.github.io/<repo>/` without configuration.

## Folder layout

```
src/
  app/            App shell and providers
  components/     Reusable UI: menu (right-half tile grid), hud, navigation, menus, dialogs,
                  characters, backgrounds, events, gacha, missions, content, status
  hooks/          useActiveTime (counts real play time for missions), useClickSound
  screens/        One folder per screen (home, characters, locations, missions, gifts, gacha, settings,
                  about, projects, story, show) + ScreenHost
  content/        Markdown articles and stories
  data/           ALL editable content (menu, characters, backgrounds, locations, events, missions, gifts,
                  cards, banners, profile, projects, stories, articles)
  systems/        Game logic with no UI: currency, progression, characterDiscovery, exploration,
                  backgrounds, events, missions, rewards (missions + gifts), gacha, content validation, save, audio
  state/          React contexts: ProgressContext (player data), NavigationContext (screen stack)
  styles/         base.css (tokens, stage), home.css, menu.css, panels.css, gacha.css, content.css, responsive.css
  types/          Shared TypeScript types
public/assets/    Images: characters, backgrounds, events, cards, banners, thumbnails
tools/            generatePlaceholderArt.mjs, syncSekaiAssets.mjs (verified local asset import),
                  skowt-character-sheets.json (manifest for the Live2D sheet gallery)
```

Rules the code follows:
- Content lives in `src/content/` (loaded and validated by `src/data/`). Components only read it.
- Player data changes only through `state/progressReducer.ts`, which calls the functions in `systems/`.
- Asset paths in data files are written **without a leading slash** (`assets/characters/sparkle.gif`) and resolved by `assetUrl()`, so they work on GitHub Pages.
- The stage is a fixed 16:9 box. CSS sizes inside it use `cqw`/`cqh` (percent of stage), so everything scales together.

## Save system

Progress is stored by `src/systems/save/saveStorage.ts` in `localStorage` (key `sekai-portfolio-save`). `src/systems/dialogue/dialogueHistory.ts` keeps a separate local list of the dialogue sets, conversations and chatter already seen today (key `sekai-dialogue-history-v1`); it is presentation-only and cannot change any content.

- Saved after every progress change; validated field by field on load, and bad fields fall back to defaults.
- Contains: version (currently 4), player name, crystals, experience, discovered/unlocked ids, dialogue lines read per character, discovered objects, visited locations and screens, current location, last background, claimed rewards, read articles, pinned backgrounds, card collection, pull count, daily counters, settings.
- Version 1 to 3 saves load fine: the new fields simply start empty (see `migrateSave()`).
- `claimedRewards` maps `mission:<id>` / `gift:<id>` to `"once"` or the date it was claimed. That one map is what stops a reward from being claimed twice.
- `daily` holds today's counters (active seconds, conversations, pulls) with the date they belong to. A counter from an earlier date reads as zero. "Today" is the visitor's local calendar day.
- Rank is not saved: it is calculated from experience (`systems/progression/rank.ts`, 50 XP per rank).
- Unreadable JSON is copied to `sekai-portfolio-save-backup` before defaults are used. A save written by a newer app version is treated as unreadable and is not overwritten silently.
- To change the layout later: bump `CURRENT_SAVE_VERSION` and add a step in `migrateSave()`.
- **Reset during development:** Settings → Reset progress, or run `localStorage.removeItem("sekai-portfolio-save")` in the browser console and refresh.

## How to…

### Add an NPC
1. Put the image in `public/assets/characters/` (transparent GIF, PNG, WebP or SVG, standing figure, any size).
2. Add an entry to `src/content/characters.json` (quoted keys/strings, no comments):
   ```ts
   {
     id: "npc_rowlet",                    // unique
     name: "Rowlet",
     sprite: "assets/characters/rowlet_front.gif",   // normal image, always shown in the world
     altSprite: "assets/characters/rowlet_back.gif", // optional: used while speaking if there is no GIF
     reactionStyle: "squish",            // optional: "squish" | "spin" | "wobble" | "rocker"
     location: "park",                    // an id from locations.ts
     position: { x: 70, y: 90, scale: 1 },
     dialogue: ["Hello!", "Nice to meet you."],
     description: "Shown in the character archive.",
     initiallyVisible: true,
   }
   ```
3. Save. The NPC appears in that location and shows a "NEW!" tag until the visitor talks to them. Talking to them once adds them to the Characters archive and pays a one-time reward. Lines the visitor has read are listed on their profile.

Optional fields: `personality`, `pixelated: true` for pixel-art sprites, and `afterDialogue: "show"` to open a screen when the conversation ends. `sprite` is used everywhere outside dialogue; `reactionGif` (or `altSprite`/`sprite` when there is no GIF) only appears as the animated reaction sticker beside the dialogue box.
Entries with duplicate ids, unknown locations or invalid positions are skipped with a console warning; empty dialogue gets a fallback line. A missing image shows a letter placeholder.

### Change dialogue / reposition an NPC
Edit `dialogue` (one string per box), `dialogueSets` (extra 3-line conversations), `chatter` (short speech-bubble lines) or `position` in `src/content/characters.json`. Commit the change through GitHub to publish it.
`x` is percent from the left, `y` is percent from the top where the **feet** stand (larger = lower on screen), `scale` multiplies the default height (40% of the stage). The scene is wider than the screen (150% on desktop and wider on portrait), so positions from `0` to `100` spread across the explorable scene; visitors drag, scroll or use the arrow keys to pan sideways.

### Add or reorder a main menu tile
The main menu (`components/menu/`) is a right-half translucent overlay rendered from `src/data/menu.ts`. Each entry becomes one tile:
```ts
{
  id: "locations",                  // unique, also used as data-menu-id for styling
  label: "Locations",               // text on the dark title ribbon
  decorativeText: "CHANGE ROOM",    // large low-opacity word behind the tile
  icon: "map",                      // one of MenuIconName in src/data/menu.ts
  row: 1,                           // tiles with the same number share a row
  size: "large",                    // "large" = two small tiles wide, "small" = one
  destination: "locations",         // ScreenId, "home" (closes the menu), or { url: "https://..." }
  badge: "missions",                // optional "!" badge: "gifts" | "missions" | "characters"
  disabled: false,                  // optional; disabled tiles show "Soon"
}
```
Rows are ordered by `row` and tiles keep their array order inside a row. Adding, removing or reordering entries automatically updates the grid; `MenuGrid`, `MenuRow` and `MenuTile` contain no item-specific logic. The grid uses two large tiles for rows 1–2, one large + two small for row 3, and four small tiles for rows 4–5. Tile tints and icon colours are keyed by `data-menu-id` near the bottom of `src/styles/menu.css`.

The overlay stays inside the 16:9 stage and keeps the home screen visible behind it. Clicking outside the panel, the white X, or pressing Escape closes it. External destinations open in a new tab. On phones in portrait the panel widens to almost the full screen and scrolls if needed.

### Add an interactive object to a location
Add it to the `objects` list of a location in `src/data/locations.ts`:
```ts
{
  id: "obj_courtyard_vending",           // unique across all locations
  name: "Vending machine",
  position: { x: 20, y: 60 },            // center, percent of the stage
  size: { width: 8, height: 16 },        // clickable area, percent of the stage
  dialogue: ["It only sells one drink."],
  hidden: false,                          // true = no sparkle, visitors must find it
}
```
The first click records it and pays 20 crystals once. Found/total counts show on the Locations screen. Hidden objects are what the "hiddenObjectsDiscovered" mission metric counts.

### NPC movement, panning and conversations
Every character of the current location stays in the scene. Nobody is swapped out or re-entered: characters stroll around their own patch of the ground near their starting spot, show short lines in small speech bubbles, and pairs walk next to each other, face one another and chat. The world is wider than the viewport, so visitors drag with a mouse/touch, scroll the wheel or use the left/right arrow keys to pan and see the whole scene.

- `chatter` (optional, in `characters.json`): short lines shown in the ambient speech bubble, e.g. `"chatter": ["Practice starts soon.", "La la la~"]`.
- `dialogueSets` (in `characters.json`): extra 3-line sets the character can say after the first meeting. Each character has dozens of cybersec facts, random trivia and in-lore slice-of-life sets.
- `src/content/conversations.json`: each entry has an `id`, a `location` (a location id), `participants` (exactly two character ids from that location), and `lines` (an ordered list of `{ "speaker": "<character id>", "text": "..." }`).
- Conversations whose location or participants do not exist are skipped automatically, and lines by other speakers are dropped.
- Talk dialogues, pair conversations and chatter remember what was already shown today (in the visitor's own browser) and skip repeats until the pool is exhausted or the local day changes.
- Motion is skipped when **reduced motion** is on, and pauses while another full screen is open.

### Hide an NPC until unlocked
Set `initiallyVisible: false`. The NPC appears after a mission or gift with `unlockCharacterId: "<id>"` in its reward is claimed (sample: `explore_all_objects` unlocks Shy Rowlet).

### Add a background
1. Put a 16:9 image (about 1920×1080, WebP/JPG/SVG) in `public/assets/backgrounds/`.
2. Add an entry to `src/data/backgrounds.ts` (the background list itself stays in code) with a unique `id`, the `image` path, a `locationId`, and `unlockedByDefault`.
3. Save. Locked backgrounds are picked only after a reward with `unlockBackgroundId: "<id>"` is claimed.
Optional: `npcIds: ["npc_saki_tenma", "npc_honami_mochizuki"]` limits which NPCs of the location appear on that background.

On each page load one unlocked background of the current location is chosen at random, never the same as last time when another exists. It changes again when the player changes location, and sometimes when the visitor leaves the page or returns to the home screen from another screen (unless a background is pinned in Settings).

### Change the default / starting location
`resolveCurrentLocation()` uses the saved location, otherwise the **first location in `src/data/locations.ts` that is unlocked by default**. Reorder that list to change the start.

### Add a location
Add an entry to `src/data/locations.ts` (`id`, `name`, `description`, `unlockedByDefault`, optional `unlockHint`), then add at least one background and NPCs that reference its `id`. It shows up in the Locations screen automatically.

### Add or edit an event
Edit `src/data/events.ts`. `destination` is any screen id (`"show"`, `"about"`, …), `active` turns it on or off, `startDate`/`endDate` (ISO strings) are optional. Active events cycle in the bottom-left banner every 6 seconds.

### Change the look
Colors, shadows and fonts are tokens at the top of `src/styles/base.css`. Layout of the HUD, nav and banner is in `src/styles/home.css`. The bottom nav and banner positions are plain CSS (`right`/`left`), so swapping their sides is a one-line change each.
Visitors can switch reduced motion and animation quality in Settings.

### Add a mission
Add an entry to `src/data/missions.ts`. Progress is measured from the save automatically; nothing else needs editing.
```ts
{
  id: "explore_three_locations",          // unique
  title: "Getting around",
  description: "Visit 3 different locations.",
  category: "exploration",                // daily | exploration | reading | character | special
  requirement: { type: "metric", metric: "locationsVisited", target: 3 },
  reward: { crystals: 50, experience: 10, unlockLocationId: "street" },
}
```
- `requirement` is either `{ type: "metric", metric, target }` or `{ type: "visitScreen", screen: "about" }`. `target` may be the text `"all"` (every character, location, object or card that exists).
- Metrics: `charactersDiscovered`, `locationsVisited`, `objectsDiscovered`, `hiddenObjectsDiscovered`, `cardsCollected`, `totalPulls`, and the per-day `dailyActiveSeconds`, `dailyConversations`, `dailyPulls`.
- Reward fields (all optional): `crystals`, `experience`, `unlockLocationId`, `unlockBackgroundId`, `unlockCharacterId`. Unknown ids are removed with a console warning.
- `daily` missions reset at local midnight and can be claimed again; every other category is claimable once. The visitor presses **Claim** on the Missions screen. A red badge shows on the HUD button while something is claimable.
- Active time only counts while the tab is visible and the visitor used the mouse, keyboard or touch in the last 60 seconds. It is saved every 5 seconds and when the tab is hidden.
- A new category needs a label in `CATEGORY_LABELS` in `MissionsScreen.tsx`. A new metric needs a case in `systems/missions/missions.ts`. Reading missions use `metric: "articlesRead"`, optionally with `articleCategory`.

### Add or change a gift
Edit `src/data/gifts.ts` (`cycle: "daily"` or `"once"`, plus a `reward`). Gifts appear on the Gifts screen with the same claim rules as missions.

The home event carousel pauses while a visitor hovers it or tabs into its controls. Previous/next arrows and direct event dots are available, and automatic rotation is disabled when reduced motion is enabled.

### Import Project SEKAI reference artwork

The interface can use local Project SEKAI backgrounds, card illustrations and event artwork instead of the included sample SVGs. The asset importer deliberately requires exact, verified image URLs; it does not guess card bundle names or hotlink assets at runtime.

1. Copy `tools/sekai-assets.example.json` to `tools/sekai-assets.json`.
2. Replace the example URL with an image URL you have verified in the supplied catalogues or SEKAI.BEST asset viewer. For card art, you can instead provide a verified `cardId`, `region` (`jp` or `en`) and `variant` (`normal` or `after_training`); the importer resolves the asset bundle name from the public master data. Keep destinations inside `public/assets/` and use unique filenames.
3. Run `npm run sync:sekai-assets`.
4. Update the matching entries in `src/data/backgrounds.ts`, `src/data/cards.ts`, `src/data/banners.ts` or `src/data/events.ts` to point to the downloaded local files.
5. Remove `tools/sekai-assets.json` before sharing the project if it contains any private notes; the example manifest is safe to keep.

The importer accepts HTTPS sources from SEKAI Stories, SEKAI.BEST and the supplied Fandom/Wikia domains, validates image content types, and rejects paths that escape `public/assets/`. See `public/assets/ASSET_SOURCES.md` for source notes. Project SEKAI assets remain the property of their respective rights holders; use them only where you have permission and follow the source site's terms.

### Add a character card
1. Put the image (3:4, e.g. 600×800) in `public/assets/cards/`.
2. Add it to `src/data/cards.ts`: `{ id, name, rarity: 1 | 2 | 3 | 4, characterId?, image }`.
3. Add its id to the `cardIds` of every banner that should drop it (`src/data/banners.ts`).
The Collection tab lists every card in `cards.ts`; cards the visitor does not own show as silhouettes.

### Add or change a gacha banner
Edit `src/data/banners.ts`:
```ts
{
  id: "banner_new", name: "New Banner", description: "...", image: "assets/banners/new.svg",
  active: true,                           // false hides it
  singlePullCost: 100, tenPullCost: 900,
  rates: { 1: 50, 2: 35, 3: 12, 4: 3 },   // percent per rarity, must add up to 100
  cardIds: ["card_a", "card_b"],
  featuredCardIds: ["card_a"],            // optional, drawn more often than others of the same rarity
  featuredWeight: 3,                      // optional, default 3
  tenPullGuaranteeRarity: 2,              // optional, default 2: the last card of a ten-pull is at least this rare
}
```
A banner is skipped with a console warning if its rates do not add up to 100, a cost is not a positive whole number, or a rarity with a rate above 0 has no card in the pool.

### Browse card details
The Collection tab supports text search, ownership and rarity filters, and sorting. Select any card tile to open its detail view, which shows the card art, rarity, linked character, copy count and whether it has been obtained. This works for unowned cards too, so visitors can inspect the full archive.

### Modify gacha probabilities
Change `rates` on the banner. The numbers shown in the Drop rates table come from the same data, so what the visitor reads is what the code rolls. How a pull works (`systems/gacha/gacha.ts`): the rarity is chosen from the rates, then a card of that rarity (featured cards count `featuredWeight` times). Duplicates raise the copy count shown on the card.

### Crystals and balance rules
Crystals are only changed by `addCrystals()` and `spendCrystals()` in `systems/currency/currency.ts`. A pull checks the balance first, asks for confirmation, then charges the crystals and saves the cards in one step; a failed pull changes nothing. New players start with 300 crystals (`createDefaultProgress()`).

## Portfolio content

### Editing content through GitHub only
The deployed site is a static build of this repository. There is no in-site editing, upload, draft or publishing code, and the browser never talks to the GitHub API with a token. That keeps the site safe from content tampering: the only way to change text, characters, images or pages is a commit to the repository.

- Edit `src/content/*.json` and `src/content/articles/`, `src/content/stories/` Markdown files (locally or through GitHub's web editor), then commit to `main`.
- GitHub Pages rebuilds automatically from `main`; the production build also ships a restrictive Content Security Policy (see `vite.config.ts`) that blocks inline scripts and third-party script execution.
- Keep repository write access limited to trusted collaborators and enable branch protection on `main` so changes need a reviewed pull request.
- The browser's save data only tracks the visitor's own progress and seen-dialogue history; it never feeds content back into the site.

### Add or edit a conversation
Add an entry to `src/content/conversations.json` in the GitHub repository:
```json
{
  "id": "conv_sparkle_nero_crossing",
  "location": "scramble_crossing",
  "participants": ["npc_sparkle", "npc_nero_claudius"],
  "lines": [
    { "speaker": "npc_sparkle", "text": "Planning a grand entrance?" },
    { "speaker": "npc_nero_claudius", "text": "Umu! Every entrance is grand when I arrive!" }
  ]
}
```
Both participants must be character ids that appear in that location.

### Publish a blog entry or writeup
1. Write `src/content/articles/my-post.md` (GitHub-flavoured Markdown: tables, code blocks, lists). Images go in `public/assets/` and are written as `![alt](assets/thumbnails/pic.png)`. Raw HTML is ignored.
2. Add an entry to `src/content/articles.json`:
   ```ts
   {
     id: "my-post", title: "My post", description: "One line.",
     thumbnail: "assets/thumbnails/writeup.svg",   // optional
     category: "writeup",                          // blog | writeup | project | devlog | tutorial | misc
     tags: ["web"], date: "2026-12-16", readingMinutes: 4,
     file: "my-post.md", featured: false,
   }
   ```
The Show screen sorts by date and builds its filter buttons from the categories in use. An article counts as read when the visitor reaches the end of it.

### Story, About, Projects
- Story: add a Markdown file to `src/content/stories/` and an entry in `src/content/stories.json` with `section: "personal"` or `"documents"`. The Characters tab comes from `src/content/characters.json`.
- About: `src/content/profile.json`. Projects: `src/content/projects.json`. A link with an empty `url` is hidden.

### Add an event
Add to `src/data/events.ts`: `{ id, title, description, image?, destination, articleId?, active, startDate?, endDate? }`. `destination` is a screen name such as `"gacha"` or `"show"`; `articleId` opens that article directly.

## Settings, sound and screen sizes

- Settings has sound effects, a background choice for the current location (or Random), reduced motion, animation quality and reset. Content cannot be edited from Settings or anywhere on the site.
- Sounds are synthesised in `src/systems/audio/sound.ts`; there are no audio files.
- `--u` is the interface unit (1% of stage width on desktop). `src/styles/responsive.css` enlarges it and rearranges controls for phones. The wider world can be dragged, scrolled or arrow-key panned in every orientation.
- There is no "clear cached assets" button: the site has no service worker, so the browser's own cache controls apply.
- Colours and fonts are variables at the top of `src/styles/base.css`.

## Tests
`npm test` runs Vitest with no browser needed, including server-rendered smoke tests. Coverage:
- Content and data: menu layout and destinations, characters, backgrounds, locations, events, missions, gifts, cards, banners, articles, stories, conversations and Live2D sheet entries (including checks that sample files exist and locked content is unlockable).
- NPC motion helpers (initial placement, wander/enter targets, conversation pair placement, walk timing) and dialogue selection (daily non-repeating rotation and history skipping).
- Game logic: currency, character discovery, exploration, background selection, active events, mission progress and claiming (once, daily reset), gift cycles, gacha rolls (rates, featured weight, ten-pull guarantee, cost and balance handling), active-time rules and content validation.
- State and saves: reducer actions, navigation stack, reading progress, article filtering, save/load validation, corrupted-save backup and migrations from versions 1 to 3.
- Rendering: home, main menu, gacha, missions, gifts, characters, story, about, projects, settings and other screens render from their data.

`npm run build` runs the full TypeScript check (`tsc --noEmit`) before building with Vite. The GitHub Pages workflow runs both `npm test` and `npm run build` on every push to `main`.

### Additional artwork sources

The asset sync tool accepts an ordered `sources` array for direct image URLs. It now permits direct image downloads from `pjsk.moe` when the asset browser exposes an actual image URL, and can optionally fall back to Dnaroma card thumbnails when `allowThumbnailFallback: true` is set for a card manifest entry. The PJSK asset-browser page itself is an interactive catalogue, not an image file; paste a direct image download URL rather than the catalogue page URL. See `public/assets/ASSET_SOURCES.md` for details and limitations.

### Browse Project SEKAI Live2D texture sheets
The Characters screen now has a **Live2D sheets** tab with 17 selected texture-atlas previews from skowt.cc, grouped by Virtual Singers and unit. These are reference sheets of separated character parts, not rigged/animated model files. The gallery opens each sheet at a larger size and links back to the source page. It uses local files first, then the public preview URL as a fallback.

To cache those previews locally on a machine with internet access, run `npm run sync:skowt-sheets`. The downloader uses the included `tools/skowt-character-sheets.json` manifest and saves WebP previews under `public/assets/live2d-sheets/`. skowt.cc requires sign-in for its downloadable full PNGs; this script retrieves only the public preview versions. See `public/assets/ASSET_SOURCES.md` for attribution and usage notes.


## Save data backups

Open **Main Menu → Save Data** to export the current progress as `sekai-portfolio-save.json`, or import a previously exported JSON save. Imports are validated and migrated using the same save parser as normal startup, and require confirmation before replacing the current browser progress. Keep exported backups somewhere safe; they are not uploaded to a server.

The GitHub menu tile reads its URL from the `GitHub` link in `src/data/profile.ts` (currently `https://github.com/kiyowa-39`); it is disabled automatically if that link is empty or removed. The Documents tile opens the Story screen directly on its Documents tab, and the Stamps tile opens the Missions screen.
