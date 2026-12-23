# Site Walk · powered by Mind Palace — iPad app (dev notes)

(Formerly "Walkthrough"; the repository and the Netlify address keep the old name.)

**What it is:** Dave's offline iPad site-walk app. It opens straight onto a full-screen engineering-grid notepad (Midwest Process logo upper left) with a thin drawing strip on one side and a thin capture strip on the other (camera preview, photo, record, mic/live transcript, flip, library, mark, GPS, photos/transcript/marks drawer, export, saved walks). Everything is stored on the iPad (IndexedDB) and works with no signal once installed.

**Purpose:** a walk's export is one long briefing for Claude. The zip's `START HERE - briefing for Claude.md` tells Claude to read the note-page images, typed notes, photos + markups + captions, marks, transcript and GPS, work out customer / project / quote # / scope / tags / line sizes / tie points from them, give a scope summary and open questions, then build the Mind Palace v3.0 model per the project standard. No project or customer fields in the app: those come from what Dave says and writes.

**Live site:** https://walkthrough-powered-by-mind-palace.netlify.app (Netlify, Dave's account, project `walkthrough-powered-by-mind-palace`, Public). Installed on the iPad from Safari > Share > Add to Home Screen.

## Repository layout (davemac1068-cmd/walkthrough)
- `site/` — what Netlify serves (built by `src/build_walkthrough.py`).
- `src/` — `walkthrough_src.html`, `sw.js`, `manifest.webmanifest`, `build_walkthrough.py`.
- `netlify.toml` — publish = site; no-cache headers on index.html and sw.js so iPads pick up new versions.

## Files in this project
- `Walkthrough app/walkthrough_src.html` — the app source. The logo is the placeholder `__LOGO__`. `APP_VERSION` is near the end of the script.
- `Walkthrough app/sw.js` — offline cache. The build sets its VERSION to match APP_VERSION.
- `Walkthrough app/manifest.webmanifest` — Home Screen name (Walkthrough) and icons.
- `Walkthrough app/build_walkthrough.py` — builds the deployable folder plus `Walkthrough vX.Y - upload to Netlify.zip`. The logo and gear icons come from the first PNG in `Mind Palace/Mind Palace Viewer v3.0.html`.

## How to change it (any chat)
1. Read the four files above, stage them into one folder, and edit `walkthrough_src.html`. Bump `APP_VERSION` on every release, otherwise installed iPads keep the old copy.
2. `python3 build_walkthrough.py <src_dir> <viewer.html> <out_dir>`
3. Test headless (Chrome with fake camera/GPS): the app opens on the notepad; draw, take a photo, mark up, record, Mark, export; then go offline and reload.
4. Save the changed sources back to `Walkthrough app/`.
5. Deploy: commit and push to **GitHub `davemac1068-cmd/walkthrough`, branch `main`**. Netlify is linked to the repository and publishes the `site/` folder automatically within about a minute (`netlify.toml`, no build step). Put the build output in `site/` and the sources in `src/`. Claude's GitHub link and the Claude GitHub App are on Dave's davemac1068-cmd account.
6. iPad: open the app once with signal, close it, then open it again to get the new version.

## Version history
- 1.0–1.5: split screen → desk mode → full-screen sheet, logo, pinch zoom, rotation, two thin strips.
- 1.6: offline install (service worker, manifest, gear icon); Netlify hosting.
- 1.7: renamed "Walkthrough · powered by Mind Palace".
- 2.3: page-icon button opens a menu of every sheet (tap to jump; ＋ New notes sheet; Delete this sheet); double-tap a photo to move it (drag) or resize it (corner handle), so notes can go beside or on it; swipe between sheets (two-finger swipe, or one finger with Pencil only on); every sheet keeps sheet 1's look.
- 2.2: tap a numbered photo pin (or its label) on the walk map to open that photo's sheet; a drag still draws. Keep the walk map format as is (semi-transparent panel, north arrow, scale bar, pins with facing wedges): Dave likes it.
- 2.1: isometric engineering grid (vertical + ±30° lines, equilateral triangles, centred and symmetrical), off-white sheet with grey-teal lines, like the McNewell iso pad.
- 2.0: renamed Site Walk; Site Walk · powered by Mind Palace badge top right with the sheet tag, Midwest Process logo row bottom left; the camera shutter is the mark (time, GPS and compass facing stamped on the photo sheet, numbered pin with a facing wedge on the map, photo line in the transcript) and goes straight to the new photo sheet; Mark button removed; Map button on the capture strip; mic = live transcript panel (tap a line to flag it for follow-up; flags go in the briefing); photos live only in the sheets PDF (no separate photo files).
- 1.9: 45° diamond grid; every photo is its own sheet (P01, P02…) marked up with the same pen; ◀ ▶ on the strip step through all sheets; walk map sheet (GPS path, numbered photo pins, mark flags, north arrow, scale bar); every sheet numbered; export = one 'Walk sheets.pdf' plus original photos, transcript and briefing. The separate photo-markup screen is gone.
- 1.8: no start page (opens straight onto the notepad, walks named by date/time); the export is a Claude briefing (`START HERE - briefing for Claude.md` plus full transcript); ☰ lists saved walks with ＋ New walk.

- 3.14: photo cards on the walk map (small marked-up pictures tied to their pins, tap to open, "Photos" switch, also in the export PDF); rename walks in the saved-walks list (name shows on every sheet and in the export file name). Ink drawn while a save is running is no longer missed.
- 3.12–3.13: each sheet's ink is saved on its own, every 5 minutes and at natural breaks, so writing doesn't stutter; small "Saved" chip.

## Release rule
Make and test changes, publish them to the Claude preview, commit locally — and push to `main` (a paid Netlify deploy) only when Dave says "okay, send it". Non-app commits get `[skip ci]`.

## Preview before release (free)
- Claude artifact **"Site Walk — PREVIEW"**: https://claude.ai/artifact/4F1ed5BLbDJQHrWhXeUYMQ (slug 1a403a7f-7287-47e3-bddb-fb1fb7ce29c3). After each change publish the built `site/` files there (index.html, manifest.webmanifest, icon-180/192/512.png).
- Camera, mic and GPS are blocked inside Claude pages; drawing, sheets menu, swipe, photo move/resize (with Library photos), map and export work.

## Netlify credits (free plan)
300 credits a month; each production deploy costs 15. When they run out the site pauses until the next cycle (installed iPads keep working offline but can't update).
