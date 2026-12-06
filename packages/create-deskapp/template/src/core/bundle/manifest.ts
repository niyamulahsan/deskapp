// ./src/core/bundle/manifest.ts

export type BundleFileResource = {
  kind: "file";
  id: string;
  enabled: boolean;
  /** Source path relative to project root (staged location). */
  from: string;
  /** Destination path relative to packaged app/exe directory. */
  to: string;
  /** Fail prepare when missing (default: true). */
  required?: boolean;
  /** Optional env var override for runtime resolution. */
  env?: string;
};

export type BundleDirResource = {
  kind: "dir";
  id: string;
  enabled: boolean;
  /** Source path relative to project root (staged location). */
  from: string;
  /** Destination path relative to packaged app/exe directory. */
  to: string;
  /** Do not fail when missing (default: false). */
  optional?: boolean;
  /** Create directory (+ .gitkeep) during prepare when missing. */
  ensure?: boolean;
  /** Optional env var override for runtime resolution. */
  env?: string;
};

export type BundlePlaywrightResource = {
  kind: "playwright";
  id: string;
  enabled: boolean;
  /** Playwright browser name (currently chromium). */
  browser: "chromium";
  /** Destination directory relative to packaged app/exe directory. */
  to: string;
  /** Optional env var override for runtime resolution. */
  env?: string;
};

export type BundleResource = BundleFileResource | BundleDirResource | BundlePlaywrightResource;
export type BundleManifest = Record<string, BundleResource>;

type FileInput = Omit<BundleFileResource, "id" | "kind"> & { kind?: "file" };
type DirInput = Omit<BundleDirResource, "id" | "kind"> & { kind?: "dir" };
type PlaywrightInput = Omit<BundlePlaywrightResource, "id" | "kind"> & { kind?: "playwright" };

export function file(input: FileInput): Omit<BundleFileResource, "id"> {
  return { kind: "file", required: true, ...input };
}

export function dir(input: DirInput): Omit<BundleDirResource, "id"> {
  return { kind: "dir", optional: false, ensure: false, ...input };
}

export function playwright(input: PlaywrightInput): Omit<BundlePlaywrightResource, "id"> {
  return { kind: "playwright", env: "DESKAPP_CHROMIUM", ...input };
}

export function defineBundle<T extends Record<string, Omit<BundleResource, "id">>>(entries: T) {
  const out = {} as { [K in keyof T]: T[K] & { id: K } };
  for (const [id, entry] of Object.entries(entries)) {
    (out as any)[id] = { id, ...entry };
  }
  return out as BundleManifest & { [K in keyof T]: T[K] & { id: K } };
}

export function listResources(manifest: BundleManifest): BundleResource[] {
  return Object.values(manifest);
}

export function enabledResources(manifest: BundleManifest): BundleResource[] {
  return listResources(manifest).filter((r) => r.enabled);
}

export function toExtraFiles(manifest: BundleManifest): Array<{ from: string; to: string; filter?: string[] }> {
  const extra: Array<{ from: string; to: string; filter?: string[] }> = [];
  for (const r of enabledResources(manifest)) {
    if (r.kind === "file") extra.push({ from: r.from, to: pathDirname(r.to) });
    if (r.kind === "dir") extra.push({ from: r.from, to: r.to, filter: ["**/*"] });
    if (r.kind === "playwright") extra.push({ from: r.to, to: r.to, filter: ["**/*"] });
  }
  return extra;
}

function pathDirname(p: string): string {
  const clean = p.replace(/\\/g, "/");
  const i = clean.lastIndexOf("/");
  return i <= 0 ? "." : clean.slice(0, i);
}
