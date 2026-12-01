# KRISHA — handoff

Status as of 2026-11-25. Everything below is committed on `main` (`5dca0b4`) and live at https://krishadave.com. GitHub Pages deploys `main` automatically (`.github/workflows/static.yml`). The site is static and has no build step; run it with the `krisha-site` entry in `.claude/launch.json` (`python3 -m http.server 3456`).

Read this file first, then `fx/README.md`, which holds the effects-layer contracts: module API, events, z-index and cache-busting.

For phone testing before a push, a Cloudflare quick tunnel works: `cloudflared tunnel --no-autoupdate --url http://localhost:3456`
(it exposes the whole folder, including `.git` and `img/`).

## Client changes, Nov 2026 (latest)
- **Silent site.** No page-arrival sounds (`page-sounds.js` deleted, its script tag removed), no interaction chimes
  (`fx/sound.js` has `SOUND = false`: `play` / `preload` do nothing), and the landing video is `muted` (its unmute script removed).
- **Plain fade between pages.** Clicking a link fades the page to white (220ms) and the next page fades in (320ms).
  The Win98 zoom rectangles are gone everywhere (page leave, phone tap bursts, phone menu, landing tap selection,
  image viewer, magazine reader, paint viewer: `RECTS = false` in each module), the tile→hero grow is off
  (`GROW = false` in `transitions.js`, `@view-transition` commented out), and images fade in instead of
  refining from pixel blocks (`scroll-reveal.js`).
- **Phone PAINT> link** at the bottom of Creative Direction is a bigger button with a padded tap area.
- **Desktop top bar stays on screen** (like the phone one): `.page > .nav` is `position: fixed` with a white 45u bar
  above 701px (`portfolio-pages.css`, and photography's own `<style>`). The splash page (`index.html`) is unchanged.
- **Photography: 6 new photos** (`img-webp/p34`–`p39`, section 13 at the bottom: 1 wide + 1 tall, then a row of 4).
  The page grew by 1130u desktop / 355u phone; the CREATIVE DIRECTION> footer moved down with it.

## What changed

### 1. Security Magazine: hub + one page per issue (client request)
- `security-magazine-2025.html` (URL kept so existing links still work) is now the **hub**: the emblem, the intro copy, then the two issues side by side (cover, `ISSUE 0X / TITLE / YEAR`, `OPEN ISSUE 0X>`). Each opens its own page with the grow transition.
- `security-issue-00.html` (Silken Boundaries, 2025) and `security-issue-01.html` (The Bootleg Issue, 2026) each have:
  - back link, title + meta (year, page count), and a short body copy;
  - the 3D readable magazine: click or tap the cover, or the `READ ISSUE 0X>` button;
  - an "IN THIS ISSUE" list;
  - the flip-through film;
  - next link (00 → 01 → When Will You Free Me).
- The grid of photographed spreads is gone, and the phone creative reel no longer shows the page scans either (Security there = the two films + the two covers). Only `security-00-cover` / `security-01-cover` are still used; the other `security-00-*` / `security-01-*` scans are unused.
- **Body copy and contents lists are drafted from the PDFs** (Issue 00's editor's letter and contents page; Issue 01's article headings and Krisha's "more bootlegs, more hidden histories" line). Get Krisha to approve them.
- Creative label now reads "SECURITY MAGAZINE" (no year, since it covers 2025 and 2026).
- The client PDFs (Desktop `transfer-01a20fc8`) were rendered into `img-webp/security-book/` for the reader: Issue 00 has 115 pages, Issue 01 has 88 (17 MB). Scripts are in `tools/security-book/`.

### 2. Effects layer, desktop (`fx/`, `vendor/three/` = three r170, import map in every head)
Vocabulary: "a Y2K desktop remembered from Dubai". It reuses the *tech* of Matia's other projects (instinct, dosen EPK, matiadosen, sos), never their look. The first pass ported their looks directly; the owner rejected that, and it was rebuilt.

| Feature | Files | What it does |
|---|---|---|
| Gate / loader | `prepaint.js`, `gl.js`, `boot.js`, `fx.css`, `sound.js` | capability classes before paint, WebGL gate, idle render loop, FPS watchdog, lazy feature loading |
| Transitions | `transitions.js/.css`, `scroll-reveal.js` | plain white fade out / in between pages; images fade in. (Zoom-rects, pixel-block arrival, grow and page sounds were cut, Nov 2026) |
| Nav progress | `nav-progress.js` | XP progress blocks on the nav rule fill with real prefetch bytes |
| Ring | `ring.js/.css`, `ring-shape.js` (`tools/trace-ring.py`) | the logo in real 3D: Security emblem (replaces GIF), nav logo. The landing-page hero ring was removed at the client's request (the `hero` code in `ring.js` is now dormant: nothing on the site has `data-fx-ring="hero"`) |
| Cursor | `cursor-fx.js`, `cursor.css`, `cursor-boot.js` | dot on the pointer + Win98 pointer trails; animated pixel arrow on draggables; Win-style VIEW/CLOSE tooltips |
| Landing | `arrival.js/.css` | pixel-glitter letter intro (first visit per session) + sparse glints |
| Creative | `creative.js/.css` | GL tiles: dither-dissolve previews + counter on hover. The marching-ants selection border was cut (`SHOW_SELECTION = false`) |
| Paint | `paint.js`, `paint-lite.js`, `paint.css` | thin-box canvases, luminance relief + raking light, click-to-focus at real size with caption |
| Security | `flipbook.js`, `flipbook-lite.js`, `security-book.js`, `security.css` | issue pages only: 3D page-curl reader from the PDFs, opened by the cover or READ; cover peek on hover |

### 3. Effects layer, phone (≤700px, `html.fx-phone`)
Touch-first versions. Phones may use WebGL when capable. Tilt comes from `fx/m-motion.js`, which shows the KRISHA.EXE permission dialog; iOS needs HTTPS for it.

| Feature | Files | What it does |
|---|---|---|
| Shell | `m-shell.js/.css`, `mobile-menu.js` | Start-menu MENU open; XP scroll-progress on the sticky nav (sticky now actually works); long-press destination tooltip (tap bursts cut) |
| Ring | `ring.js` | stepped nav ring, emblem (shares one renderer on Security). No landing ring |
| Creative reel | `m-reel.js`, `m-reel.css` | static collage of links (taps fade to the project like any link). The scroll selection and auto previews were cut (`m-reel-lite.js` deleted) |
| Paint | `m-paint.js/.css`, `paint-lite.js` | phone = lamp (tilt or scroll lights the brushwork); viewer with 1–8× magnifier zoom, swipe, dither |
| Security | `m-flipbook.js`, `m-security.css` | issue pages: tilting 3D cover; one-page curl reader, landscape spreads, pinch |
| Galleries | `m-gallery.js/.css` | VIEWER.EXE on photography, project pages and contact; long-press magnifier loupe; "IMG 3/6" readout; contact copy-email + tilting portrait |

Fallbacks: `?gl=off` (sticky per tab) and reduced motion give the static site, plus the lite paths where they exist.

## Verifying
- `node tools/shot.mjs <page.html[?gl=off]> <out.png> [--mobile] [--reduced] [--eval="js"]` runs headless system Chrome on the real GPU. It imports playwright-core from `~/Documents/framer/node_modules`.
- Last full sweep: 13 pages × (phone, phone `?gl=off`, desktop) mounted the expected features, with no console errors and no horizontal overflow.
- **Not done:** real iPhone/Android testing, Safari, Firefox. Everything above was verified in Chrome (headless and the in-app pane).

## Cache-busting (no build step)
Whenever you change a module:
- bump `V` in `fx/boot.js` (now 5) and the `?v=` on the `fx/boot.js` tag in all 13 heads;
- update the hard-coded `?v=` in `paint-lite.js` (m-paint).

Other shared files carry their own `?v=`: `scroll-reveal.js` v5, `scroll-reveal.css` v3, `cursor.css` v3, `cursor-boot.js` v2, `mobile-menu.js` v2, `portfolio-pages.css` v12, `fx/transitions.css` v4, `fx/m-gallery.css` v2.

## Open items
1. **Paint captions (client):** the mobile captions for gallery-03/04/05/07 look shifted by one. Likely mapping: 03 SWORD TO MY HEART, 04 CANDYLAND, 05 MASSARI, 07 UNTITLED SORRY. Desktop focus mode uses the corrected mapping; mobile text is unchanged, so they currently disagree. Confirm with Krisha, then fix `paint.html`.
2. **Years:** the PDFs are named Issue 00 = 2025 and Issue 01 = 2026, but the page title and label still say "SECURITY MAGAZINE 2025". Creative labels also say "WHEN WILL YOU FREE ME 2025" (page 2026) and "AHLAN 2025" (page 2023).
3. **Security copy:** the issue-page body copy and contents lists are drafts written from the PDFs. Confirm with Krisha.
4. **Heavy preview images:** the creative hover previews load `wwyfm-02.webp` (9.2 MB) and `paint-free-me.webp` (8 MB). Make ~1600px copies.
5. **Unused assets:** old `security-02/03/05–10` (img + img-webp), `paint-security.webp`, the Issue 00/01 page scans (`security-0X-01…12`), and the 254 MB `img/` originals (nothing references them).
6. **`index.html`:** a ~100 KB base64 poster sits inline, and `bg.mp4` is listed twice. `krisha-site/` is a stray nested git repo.
7. **Known limits:**
   - Faint cursor trail dots are hard to see over dark imagery.
   - Closing the flip-book mid-turn snaps the page flat.
   - On DPR-3 phones, GL is capped at DPR 2.
   - Chrome and iOS both show the KRISHA.EXE dialog (Chrome now also exposes `requestPermission`).
8. **Dormant code:** with grow, zoom-rects and sound switched off, `growTo`/`HEROES`, the grow CSS, each module's rect helpers, `fx/sound.js` and `m-reel.js` are inert. They're kept behind flags so they can come back; delete them if the client is sure.
