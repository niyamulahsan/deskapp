// ./src/core/utils/playwright.ts

import { execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { app } from "electron";
import { resources } from "@/core/utils/resources";

function getRequire(): NodeRequire {
  if (typeof require !== "undefined") return require as unknown as NodeRequire;
  const url = typeof __filename !== "undefined" ? __filename : process.cwd();
  return createRequire(url);
}

export const chromium = {
  exists(path: string): boolean {
    return existsPath(path);
  },
  candidates(overrides?: { env?: string | null; execPath?: string; cwd?: string }): string[] {
    return chromiumCandidates(overrides);
  },
  resolve(overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
    return resolveChromium(overrides);
  },
  extensions(overrides?: { execPath?: string; cwd?: string }): string[] {
    return extensionsCandidates(overrides);
  }
};

export function existsPath(path: string): boolean {
  try {
    fs.statSync(path);
    return true;
  } catch {
    return false;
  }
}

export function platformRelPaths(): string[][] {
  if (process.platform === "win32") {
    return [
      ["chrome-win64", "chrome.exe"],
      ["chrome-win", "chrome.exe"]
    ];
  }
  if (process.platform === "linux") {
    return [["chrome-linux", "chrome"]];
  }
  if (process.platform === "darwin") {
    const appBundle = ["Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"];
    return [
      ["chrome-mac-arm64", ...appBundle],
      ["chrome-mac", ...appBundle]
    ];
  }
  return [];
}

export function chromiumCandidates(overrides?: { env?: string | null; execPath?: string; cwd?: string }): string[] {
  const out: string[] = [];
  const env = overrides?.env === undefined ? process.env.DESKAPP_CHROMIUM : overrides.env;
  if (env) out.push(env);

  const baseList = [dirname(overrides?.execPath ?? app.getPath("exe")), overrides?.cwd ?? process.cwd()];
  const rels = platformRelPaths();
  for (const base of baseList) {
    for (const rel of rels) {
      out.push(join(base, "chromium", ...rel));
    }
  }
  return out;
}

export function resolveChromium(overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
  const viaManifest = resources.path("chromium", overrides);
  if (viaManifest) return viaManifest;
  return chromiumCandidates(overrides).find(existsPath);
}

export function extensionsCandidates(overrides?: { execPath?: string; cwd?: string }): string[] {
  return resources.extensions(overrides);
}

export function resolveExtensions(overrides?: { execPath?: string; cwd?: string }): string[] {
  return extensionsCandidates(overrides);
}

export async function ensurePlaywrightBrowser(browser = "chromium"): Promise<void> {
  try {
    // Build/dev-machine helper only. Packaged end users should receive bundled browser via extraFiles.
    const req = getRequire();
    const playwrightPkg = req.resolve("playwright/package.json");
    const cliFile = join(dirname(playwrightPkg), "cli.js");

    if (!existsPath(cliFile)) {
      throw new Error(`playwright CLI not found at ${cliFile}; install the browser manually with 'npx playwright install ${browser}'.`);
    }

    execSync(`node "${cliFile}" install ${browser}`, { stdio: "inherit" });
  } catch (error) {
    console.error("[playwright] Failed to ensure browser:", error);
    throw new Error(`playwright install ${browser} failed; retry with 'npx playwright install ${browser}'.`);
  }
}
