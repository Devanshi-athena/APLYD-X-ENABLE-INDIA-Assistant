# Assist PWA: MyVoice · MyDay · DeviceCare

Prototype for the APLYD × Enable India assistive-technology PoCs. It is one
offline-first web app (PWA) with no server and no running cost. The app is
currently English only; Tamil can be switched on in `src/config.ts` once
native-speaker content is added.

Progress and next steps: [docs/ROADMAP.md](docs/ROADMAP.md).

## Live app

**https://devanshi-athena.github.io/APLYD-X-ENABLE-INDIA-Assistant/**

<img src="docs/qr-code.png" alt="QR code for the live app" width="180">

Open the link on a phone or laptop. To install it, use the browser's
"Add to Home screen" or "Install app" option. After the first visit it also
works offline.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # content and data checks
npm run build      # production build in dist/ (static files, host anywhere)
npm run preview    # serve the build locally to test offline/install
```

To test offline: run `npm run build && npm run preview`, open the page once,
then switch the browser or device to offline/airplane mode and reload.

## Deploy (free)

Every push to `main` runs the tests, builds the app and publishes it to
GitHub Pages (`.github/workflows/ci.yml`). Pull requests are tested and built
but not published. `dist/` is plain static files, so any static host works.

## Structure

```
src/
  app/          shell: router, onboarding, Home dashboard, Settings
  core/         app-wide services, no module code
    platform/   device access (call, share, files, storage). Swap web -> Capacitor here.
    audio/      speech (recording -> audio file -> device voice -> large text) and recorder
    i18n/       Tamil/English types and UI strings
    settings/   language, text size, contrast, switch scanning, grid
    storage/    small key-value store (settings)
    symbols/    symbol lookup and licence credit
  data/         IndexedDB database (Dexie), backup/restore, test-log export
  shared/       UI kit (cards, sheets, tab bar, symbol picker), switch scanning, design tokens
  modules/
    registry.ts the three modules (lazy-loaded)
    myvoice/    types, demo board, screens
    myday/      types, demo routines, screens
    devicecare/ types, versioned content packs (JSON) + validator, screens
public/
  audio/        pre-generated speech files
  symbols/      Mulberry symbols (CC BY-SA 4.0) and custom symbols
scripts/        symbol import
  icons/        app icons (placeholder; official logos are added later)
```

## Design rules

- **Offline first.** Everything is precached; user data stays on the device (IndexedDB).
- **English now, Tamil ready.** Text is stored per language (`Localized` type);
  tests check every enabled language. `src/config.ts` sets which languages users see.
- **Pictures.** Content refers to symbols by key (`symbol: "toilet"`). A user
  photo overrides the symbol.
- **Accessibility.** 48 dp targets, visible focus, text up to 200%, high contrast,
  switch scanning (`data-scan` attribute), and no forced timing.
- **DeviceCare safety.** Only versioned content with reviewer and review date;
  "Not OK" and "Not sure" always go to Get help; no AI and no repair instructions.
- **Licences.** Only commercial-safe sources (Mulberry symbols, our own code). No
  Cboard/GPL code, no ARASAAC, and no copied WHO material.

## Path after funding

| Now | Later |
|---|---|
| PWA | Wrap with Capacitor: add `core/platform/native.ts` |
| Data on device | Add a sync layer next to `src/data/db.ts` |
| Content JSON in git | Admin panel with professional sign-off |
| Audio files | Reuse for phone/IVR (Enable Vaani) |

## Content status

All content is **demo / placeholder**: vocabulary, routines, wheelchair guidance
and service contacts. Tamil content will be added with native speakers. DeviceCare guidance needs approval by a qualified professional. Service
numbers are placeholders and cannot be dialled.

## Licences

- Code: owned by the project.
- Symbols in `public/symbols/mulberry/`: Mulberry Symbols © Steve Lee,
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See
  [public/symbols/README.md](public/symbols/README.md).
- Icons: [Lucide](https://lucide.dev) (ISC). Font: Inter (SIL Open Font Licence).
