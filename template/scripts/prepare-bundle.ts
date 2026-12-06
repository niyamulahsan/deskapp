// ./scripts/prepare-bundle.ts

import { execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import bundle from "../src/config/bundle";
import { enabledResources, type BundleResource } from "../src/core/bundle/manifest";

const root = process.cwd();
const mode = process.argv.includes("--package") ? "package" : "dev";

function exists(p: string) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}

function copyDir(src: string, dst: string) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (entry.isSymbolicLink()) {
      const link = fs.readlinkSync(s);
      fs.symlinkSync(link, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function failOrWarn(message: string) {
  if (mode === "package") throw new Error(message);
  console.warn(message);
}

function findPlaywrightChromium() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return null;
  const base = path.join(localAppData, "ms-playwright");
  if (!exists(base)) return null;
  const dirs = fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("chromium-") && !d.name.includes("headless_shell"))
    .map((d) => d.name)
    .sort()
    .reverse();
  for (const name of dirs) {
    const candidate = path.join(base, name);
    const chromeExe = path.join(candidate, "chrome-win64", "chrome.exe");
    if (exists(chromeExe)) return candidate;
  }
  return null;
}

function ensurePlaywrightChromiumInstalled() {
  try {
    const req = createRequire(path.join(root, "package.json"));
    const playwrightPkg = req.resolve("playwright/package.json");
    const cliFile = path.join(path.dirname(playwrightPkg), "cli.js");
    // Build/dev-machine helper only. Packaged end users do NOT auto-install;
    // they must receive the staged browser via electron-builder extraFiles.
    console.log("[bundle] installing playwright chromium on this machine (if needed)...");
    execSync(`node "${cliFile}" install chromium`, { stdio: "inherit" });
  } catch (e: any) {
    console.warn("[bundle] playwright install skipped:", String(e?.message || e));
  }
}

function preparePlaywright(resource: Extract<BundleResource, { kind: "playwright" }>) {
  const dest = path.join(root, resource.to);
  const chromeExeDest = path.join(dest, "chrome-win64", "chrome.exe");
  if (exists(chromeExeDest)) {
    console.log(`[bundle] ${resource.id}: already staged`);
    return;
  }

  let src = findPlaywrightChromium();
  if (!src) {
    ensurePlaywrightChromiumInstalled();
    src = findPlaywrightChromium();
  }

  if (!src) {
    failOrWarn(`[bundle] ${resource.id}: Chromium not found. Run: npx playwright install chromium`);
    return;
  }

  console.log(`[bundle] ${resource.id}: staging from`, src);
  fs.rmSync(dest, { recursive: true, force: true });
  copyDir(src, dest);
  console.log(`[bundle] ${resource.id}: staged`);
}

function prepareFile(resource: Extract<BundleResource, { kind: "file" }>) {
  const p = path.join(root, resource.from);
  if (exists(p)) {
    console.log(`[bundle] ${resource.id}: ready (${resource.from})`);
    return;
  }
  const msg = `[bundle] ${resource.id}: missing ${resource.from}${resource.required === false ? "" : " (required)"}`;
  if (resource.required === false) console.warn(msg);
  else failOrWarn(msg);
}

function prepareDir(resource: Extract<BundleResource, { kind: "dir" }>) {
  const p = path.join(root, resource.from);
  if (exists(p)) {
    console.log(`[bundle] ${resource.id}: ready (${resource.from})`);
    return;
  }
  if (resource.ensure) {
    fs.mkdirSync(p, { recursive: true });
    const keep = path.join(p, ".gitkeep");
    if (!exists(keep)) fs.writeFileSync(keep, "");
    console.log(`[bundle] ${resource.id}: created ${resource.from}`);
    return;
  }
  const msg = `[bundle] ${resource.id}: missing directory ${resource.from}`;
  if (resource.optional) console.warn(msg);
  else failOrWarn(msg);
}

const active = enabledResources(bundle);
console.log(`[bundle] prepare (${mode})`, active.map((r) => `${r.id}:${r.kind}`).join(", ") || "(none)");

for (const resource of active) {
  if (resource.kind === "playwright") preparePlaywright(resource);
  else if (resource.kind === "file") prepareFile(resource);
  else if (resource.kind === "dir") prepareDir(resource);
  else {
    const _exhaustive: never = resource;
    failOrWarn(`[bundle] unknown resource kind: ${String((_exhaustive as any)?.kind)}`);
  }
}
