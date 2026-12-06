// ./src/core/utils/resources.ts

import fs from "node:fs";
import { dirname, join } from "node:path";
import { app } from "electron";
import bundle from "@/config/bundle";
import type { BundleManifest, BundleResource } from "@/core/bundle/manifest";

function existsPath(path: string): boolean {
  try {
    fs.statSync(path);
    return true;
  } catch {
    return false;
  }
}

function bases(overrides?: { execPath?: string; cwd?: string }) {
  return [dirname(overrides?.execPath ?? app.getPath("exe")), overrides?.cwd ?? process.cwd()];
}

function platformChromiumRelPaths(): string[][] {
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

function getResource(id: string): BundleResource {
  const r = (bundle as BundleManifest)[id];
  if (!r) throw new Error(`Unknown bundled resource: ${id}`);
  return r;
}

export function resolveResourcePath(id: string, overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
  const r = getResource(id);
  const envName = "env" in r ? r.env : undefined;
  const envValue = overrides?.env === undefined ? (envName ? process.env[envName] : undefined) : overrides.env;
  if (envValue) return envValue;

  if (r.kind === "playwright") {
    for (const base of bases(overrides)) {
      for (const rel of platformChromiumRelPaths()) {
        const candidate = join(base, r.to, ...rel);
        if (existsPath(candidate)) return candidate;
      }
    }
    return undefined;
  }

  for (const base of bases(overrides)) {
    const candidate = join(base, r.to);
    if (existsPath(candidate)) return candidate;
  }
  return undefined;
}

export function resolveResourceDir(id: string, overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
  const r = getResource(id);
  if (r.kind === "playwright") {
    const envName = r.env;
    const envValue = overrides?.env === undefined ? (envName ? process.env[envName] : undefined) : overrides.env;
    if (envValue) return envValue;
    for (const base of bases(overrides)) {
      const candidate = join(base, r.to);
      if (existsPath(candidate)) return candidate;
    }
    return undefined;
  }
  return resolveResourcePath(id, overrides);
}

export function listExtensionDirs(overrides?: { execPath?: string; cwd?: string }): string[] {
  const r = (bundle as BundleManifest).extensions;
  const out: string[] = [];
  for (const base of bases(overrides)) {
    const roots = [join(base, "extensions"), join(base, "src", "extensions")];
    if (r && r.kind === "dir") roots.unshift(join(base, r.to));
    for (const root of roots) {
      try {
        for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const full = join(root, entry.name);
          if (!out.includes(full)) out.push(full);
        }
      } catch {
        // ignore missing roots
      }
    }
  }
  return out;
}

export const resources = {
  manifest: bundle as BundleManifest,
  get(id: string): BundleResource {
    return getResource(id);
  },
  path(id: string, overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
    return resolveResourcePath(id, overrides);
  },
  dir(id: string, overrides?: { env?: string | null; execPath?: string; cwd?: string }): string | undefined {
    return resolveResourceDir(id, overrides);
  },
  exists(id: string, overrides?: { env?: string | null; execPath?: string; cwd?: string }): boolean {
    const p = resolveResourcePath(id, overrides);
    return !!p && existsPath(p);
  },
  extensions(overrides?: { execPath?: string; cwd?: string }): string[] {
    return listExtensionDirs(overrides);
  }
};
