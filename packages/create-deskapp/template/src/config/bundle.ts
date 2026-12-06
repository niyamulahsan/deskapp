// ./src/config/bundle.ts

import { defineBundle, dir, file, playwright } from "../core/bundle/manifest";

/**
 * Universal bundle manifest (switchboard).
 * - Enable/disable runtime resources shipped with the app.
 * - `from` is the staged/local path in this project.
 * - `to` is the destination path next to the packaged app/exe.
 * - Prepare command validates/stages enabled resources before dev/package.
 */
const bundle = defineBundle({
  /** Bundle .env next to the installed exe (packaged runtime). */
  env: file({ enabled: true, from: ".env", to: ".env", required: true }),

  /** Stage/bundle Playwright Chromium for automation. */
  chromium: playwright({ enabled: false, browser: "chromium", to: "chromium" }),

  /** Bundle src/extensions folder (auto-create when enabled). */
  extensions: dir({ enabled: false, from: "src/extensions", to: "extensions", optional: true, ensure: true })

  // Future examples (same system, no new framework code needed):
  // ffmpeg: file({ enabled: false, from: "bin/ffmpeg.exe", to: "bin/ffmpeg.exe", env: "DESKAPP_FFMPEG" }),
  // ytdlp:  file({ enabled: false, from: "bin/yt-dlp.exe", to: "bin/yt-dlp.exe", env: "DESKAPP_YTDLP" }),
});

export default bundle;
