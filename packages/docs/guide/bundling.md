# Bundling & Runtime Resources

Deskapp can ship a desktop app as a single installer/exe while still bundling external runtime resources (things that are real files/folders, not JS imports).

## What belongs here

- **Normal deps (not this system):** Vue/Bootstrap/axios/zod/drizzle, audio/video JS libraries, app code. Vite/esbuild/electron-builder already bundle these.
- **External runtime resources (this system):** `.env`, Playwright Chromium, browser extensions, and future binaries/assets like `ffmpeg.exe`, `yt-dlp`, models.

## The switchboard: `src/config/bundle.ts`

Declare resources once:

```ts
import { defineBundle, dir, file, playwright } from "../core/bundle/manifest";

export default defineBundle({
  env: file({ enabled: true, from: ".env", to: ".env", required: true }),
  chromium: playwright({ enabled: false, browser: "chromium", to: "chromium" }),
  extensions: dir({ enabled: false, from: "src/extensions", to: "extensions", optional: true, ensure: true }),

  // Future (no new framework code needed for normal file/dir resources):
  // ffmpeg: file({ enabled: false, from: "bin/ffmpeg.exe", to: "bin/ffmpeg.exe", env: "DESKAPP_FFMPEG" }),
});
```

Kinds:
- `file` — single file (env, exe, model file).
- `dir` — folder (extensions, model dir).
- `playwright` — special provider for Playwright browser staging.

## How it works

1. **Prepare** (`npm run bundle:prepare` / `bundle:prepare:dev`) validates/stages enabled resources on the build/dev machine.
2. **Package** (`electron-builder.config.cjs`) reads `src/config/app.ts` + bundle manifest and auto-generates `extraFiles`.
3. **Runtime** resolves packaged paths with the same rule: env override -> `<exeDir>/<to>` -> cwd dev fallback.

`npm run dev` runs prepare automatically (dev mode). `npm run package` runs prepare before building the installer.

## Runtime usage

```ts
import { resources, chromium } from "@/core/facade";

const ffmpeg = resources.path("ffmpeg");   // absolute path (or undefined)
const ok = resources.exists("ffmpeg");
const extDirs = resources.extensions();     // extension folders

const chromeExe = chromium.resolve();       // chromium path (compat API)
```

## Notes

- Staging/acquisition is build-machine only. Packaged end users do **not** auto-download browsers/binaries.
- Chromium staging finds a local Playwright cache or installs Playwright Chromium on the build machine, then stages `./chromium`.
- Keep staged binaries out of git (`chromium/`, `bin/` are ignored by template).
- `electron-builder.config.cjs` is the builder source of truth; `src/config/app.ts` is the app identity source.
