# CleanYourTV Studio

Interactive launcher designer, TV debloat configurator, and one-click Wi-Fi ADB installer bundle builder based on [`Gathin23/cleanyourtv`](https://github.com/Gathin23/cleanyourtv).

## Implemented Features

- **Interactive 16:9 Android TV / Google TV Launcher Preview (`src/components/TvLauncherPreview.tsx`)**
  - Before/After toggle comparing stock Google TV ad-heavy home screen vs. CleanYourTV.
  - D-pad & keyboard arrow navigation across `topbar`, `dock`, inline `inputs` (`HDMI 1`, `HDMI 2 (eARC)`, `HDMI 3`, `AV`, `Live TV`), and `grid`.
  - Authentic vector TV brand banners (`src/components/TvAppBanner.tsx`) for 16 streaming/media apps (`Netflix`, `YouTube`, `Prime Video`, `Disney+`, `Apple TV`, `SmartTube`, `Hotstar`, `Max`, `Plex`, `Stremio`, `Jellyfin`, `Kodi`, `Spotify`, `Twitch`, `Steam Link`, `VLC`).
  - OLED burn-in drifting Clock Screensaver, App Library overlay, and simulated Input/App launch views.
- **Themes, Clock Typography & PC Wallpaper (`src/components/ThemeCustomizer.tsx`, `src/utils/imageUpload.ts`)**
  - All 35 theme presets from `Gathin23/cleanyourtv` (`src/data/themes.json`).
  - Local PC wallpaper upload compressed to 1920x1080 JPEG and persisted in `localStorage`.
  - Configurable clock font family (`Outfit`, `Plus Jakarta Sans`, `JetBrains Mono`, `Antonio`, `Cormorant Garamond`, `Bricolage Grotesque`) and weight.
- **552-Model TV Debloat Catalog (`server.ts`, `data/tv-catalog.json`, `src/components/DebloatExplorer.tsx`)**
  - Express API (`/api/tvs`, `/api/tvs/:slug`) serving 552 TV models across 150 brands.
  - Reversible `pm disable-user` workflow with toggles to keep Chromecast, Voice Assistant, and Firmware Updates.
- **One-Click Wi-Fi Setup Bundle (`src/utils/configGenerators.ts`, `src/utils/zipBuilder.ts`, `src/components/SetupGuide.tsx`, `src/components/ExportModal.tsx`)**
  - Exports `cleanyourtv-setup-bundle.zip` containing:
    - `install-on-tv.sh` (Mac/Linux) & `install-on-tv.ps1` (Windows) — auto-checks/installs missing `git`, `python3`, `adb`, and `JDK 17`, creates a timestamped backup under `cleanyourtv/backups/`, applies custom wallpaper and `config.json`/`config.xml`, disables selected bloatware, and builds/installs CleanYourTV over Wi-Fi ADB.
    - `restore-tv.sh` & `restore-tv.ps1` — restores disabled packages and stock TV launcher.
    - `config.json`, `config.xml`, optional `<model>-debloat.txt`, `custom-wallpaper.jpg`, and `README.txt`.

## Running Locally

```bash
npm install
npm run dev
```

Runs Express + Vite on `http://localhost:3000`.

## API Endpoints

- `GET /api/tvs?q=&brand=&limit=` — Search/filter the 552 TV model catalog.
- `GET /api/tvs/:slug` — Fetch model notes and `debloat.txt` package list.
- `GET /llms.txt` — Machine-readable summary of this repository and setup architecture for AI tools.
