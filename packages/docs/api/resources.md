# resources

Universal runtime resolver for bundled resources declared in `src/config/bundle.ts` (`.env`, Chromium, extensions, ffmpeg, yt-dlp, models, etc.).

```ts
import { resources } from "@/core/facade";
```

## API

- `resources.path(id, overrides?)` — resolved absolute path for a resource (or `undefined`).
- `resources.dir(id, overrides?)` — resolved directory path.
- `resources.exists(id, overrides?)` — `true` when the resolved path exists.
- `resources.extensions(overrides?)` — extension directory paths.
- `resources.get(id)` — manifest entry.
- `resources.manifest` — full bundle manifest.

## Resolution rule

For each resource: env override (`resource.env`) -> `<exeDir>/<to>` -> `process.cwd()` dev fallback.

Playwright resources resolve to the platform browser executable inside the staged browser directory.

## Example

```ts
import { resources } from "@/core/facade";

const ffmpeg = resources.path("ffmpeg");
if (!ffmpeg) throw new Error("ffmpeg is not bundled/enabled");

const chrome = resources.path("chromium");
const extensionDirs = resources.extensions();
```

See [Bundling & Runtime Resources](../guide/bundling.md).
