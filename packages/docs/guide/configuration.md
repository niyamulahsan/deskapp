# Configuration

Most configuration lives in `package.json`; window presets live in `src/config/winsetup.ts`.

## App Identity

Configure your app in `src/config/app.ts`. Update the fields there, then run:

```sh
npm run config:sync
```

This syncs identity values (name/description, NSIS installer fields, UI title). Packaging identity is read from `src/config/app.ts` by `electron-builder.config.cjs`.

## package.json

The scaffolded app uses `package.json` for scripts and dependencies. See the template's `package.json` for the full structure.

Key parts:
- **Scripts**: `dev`, `build`, `package`, `maker`, etc.
- **Dependencies**: Electron, Vue, Vite, Drizzle ORM, etc.
- **`electron-builder.config.cjs`**: packaging config (reads `src/config/app.ts` + `src/config/bundle.ts`).

## Bundled runtime resources

External runtime resources (e.g. `.env`, Playwright Chromium, extensions, ffmpeg/yt-dlp binaries) are declared in `src/config/bundle.ts`. See [Bundling & Runtime Resources](./bundling.md).

## Scripts

| Script           | Runs                                                                          |
| ---------------- | ----------------------------------------------------------------------------- |
| `dev`            | Runs UI dev server, builds main/preload in watch mode, and launches Electron. |
| `dev:ui`         | Vite dev server for the renderer.                                             |
| `dev:main`       | esbuild watch for main and preload.                                           |
| `dev:electron`   | Waits for UI dev server and launches Electron.                                |
| `build`          | Builds UI and Electron main/preload.                                          |
| `build:ui`       | Builds the Vue app with Vite.                                                 |
| `build:electron` | Builds main and preload with esbuild.                                         |
| `start`          | Runs the built app with Electron.                                             |
| `bundle:prepare` | Validates/stages enabled bundle resources for packaging.                      |
| `bundle:prepare:dev` | Validates/stages enabled bundle resources for dev (warns on missing).     |
| `package`        | Builds, prepares bundle resources, and packages with electron-builder.         |
| `maker`          | Runs the maker CLI.                                                           |

## Windows (`src/config/winsetup.ts`)

Only presets declared in the `windows` map open at boot — the default template ships just `main`. You can open additional windows on demand with `win.openWindow()`.

```ts
export interface WindowPreset {
  title: string;
  width: number;
  height: number;
  minWidth?: number;             // optional minimum resize width
  minHeight?: number;            // optional minimum resize height
  maxWidth?: number;             // optional maximum resize width
  maxHeight?: number;            // optional maximum resize height
  x?: number;                    // centered if omitted
  y?: number;
  resizable?: boolean;
  alwaysOnTop?: boolean;
  frameless?: boolean;
  noActivate?: boolean;
  transparentTitlebar?: boolean;
  route?: string;                // route to load in the renderer
  chrome?: boolean | ChromeParts; // install default menu/context-menu/tray; false skips it
}

export const windows: Record<string, WindowPreset> = {
  main: { title: "Deskapp", width: 1280, height: 800, resizable: true, route: "/" },
};
```

```ts
import { win } from "@/core/facade";

// Open an additional window
await win.openWindow({ title: "Settings", width: 420, height: 320, route: "/settings" });
```

Each window is independent. Set `chrome: false` on the `main` preset to start without the default app menu, context menu and tray.
