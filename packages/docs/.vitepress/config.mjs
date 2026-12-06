import { defineConfig } from "vitepress";
import tablerIcons from "@iconify-json/tabler/icons.json" with { type: "json" };

const tabler = tablerIcons.icons;

function icon(name) {
  const data = tabler[name];
  if (!data) throw new Error(`Tabler icon not found: ${name}`);
  return `<span class="vp-nav-icon"><svg viewBox="0 0 24 24" role="img" aria-hidden="true" focusable="false">${data.body}</svg></span>`;
}

function label(name, text) {
  return `<span class="vp-nav-icon-wrap">${icon(name)}<span>${text}</span></span>`;
}

export default defineConfig({
  base: "/deskapp/",
  title: "Deskapp",
  description: "Desktop application framework on Electron: windows, native APIs, SQLite, Queue, Cron",
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/deskapp/favicon.svg" }],
    ["link", { rel: "icon", type: "image/png", sizes: "96x96", href: "/deskapp/favicon-96x96.png" }],
    ["link", { rel: "icon", href: "/deskapp/favicon.ico", sizes: "any" }],
    ["link", { rel: "apple-touch-icon", sizes: "180x180", href: "/deskapp/apple-touch-icon.png" }],
    ["link", { rel: "manifest", href: "/deskapp/site.webmanifest" }],
    [
      "style",
      {},
      `.vp-nav-icon-wrap{display:inline-flex;align-items:center;line-height:1}.vp-nav-icon{margin-right:7px;display:inline-flex;align-items:center}.vp-nav-icon svg{width:1.35em;height:1.35em;display:block}.VPNavBarMenuLink{line-height:normal !important}.VPNavBarMenuLink .vp-nav-icon-wrap{height:100%}:root{--vp-c-indigo-1:#0077b6;--vp-c-indigo-2:#0096c7;--vp-c-indigo-3:#00b4d8;--vp-c-indigo-soft:rgba(0,119,182,.14)}.dark{--vp-c-indigo-1:#48cae4;--vp-c-indigo-2:#00b4d8;--vp-c-indigo-3:#0096c7;--vp-c-indigo-soft:rgba(72,202,228,.16)}`,
    ],
  ],
  themeConfig: {
    logo: "/deskapp.png",
    siteTitle: false,
    nav: [
      { text: label("home", "Home"), link: "/" },
      { text: label("bolt", "Quick Start"), link: "/guide/quick-start" },
      { text: label("book", "Guide"), link: "/guide/introduction" },
      { text: label("puzzle", "API"), link: "/api/" },
      { text: label("tool", "CLI"), link: "/cli/maker" },
    ],
    socialLinks: [
      { icon: "github", link: "https://github.com/niyamulahsan/deskapp" },
    ],
    sidebar: {
      "/guide/": [
        {
          text: label("sparkles", "Getting Started"),
          items: [
            { text: label("info-circle", "Introduction"), link: "/guide/introduction" },
            { text: label("bolt", "Quick Start"), link: "/guide/quick-start" },
          ],
        },
        {
          text: label("tools", "Essentials"),
          items: [
            { text: label("box", "Architecture"), link: "/guide/architecture" },
            { text: label("world", "Environment"), link: "/guide/environment" },
            { text: label("settings", "Configuration"), link: "/guide/configuration" },
            { text: label("package", "Bundling & Resources"), link: "/guide/bundling" },
            { text: label("components", "Modules"), link: "/guide/modules" },
            { text: label("book", "Conventions"), link: "/guide/conventions" },
            { text: label("plug", "Controllers & Bindings"), link: "/guide/controllers" },
            { text: label("device-desktop", "Windows & Native APIs"), link: "/guide/windows" },
            { text: label("database", "Database"), link: "/guide/database" },
            { text: label("device-floppy", "Storage"), link: "/guide/storage" },
            { text: label("photo", "UI (Vue 3)"), link: "/guide/ui" },
            { text: label("send", "Gum (Requests & Forms)"), link: "/guide/gum" },
            { text: label("cloud", "Calling a Server API"), link: "/guide/remote-api" },
            { text: label("code", "Recipes & Examples"), link: "/guide/recipes" },
          ],
        },
        {
          text: label("server", "Services"),
          items: [
            { text: label("inbox", "Queue"), link: "/guide/queue" },
            { text: label("calendar-clock", "Scheduler"), link: "/guide/scheduler" },
            { text: label("circle-check", "Validation"), link: "/guide/validation" },
            { text: label("lock", "Password & Hashing"), link: "/guide/password" },
            { text: label("browser", "Playwright / Chromium"), link: "/guide/playwright" },
            { text: label("broadcast", "Realtime (Pulse)"), link: "/guide/realtime" },
          ],
        },
        {
          text: label("test-pipe", "Testing & Agents"),
          items: [
            { text: label("test-pipe", "Unit Testing"), link: "/guide/testing" },
            { text: label("robot", "AI Agents"), link: "/guide/ai-agents" },
          ],
        },
        {
          text: label("list-details", "More"),
          items: [
            { text: label("list-details", "Changelog"), link: "/changelog" },
          ],
        },
      ],
      "/api/": [
        {
          text: label("compass", "API Reference"),
          items: [
            { text: label("list", "Overview"), link: "/api/" },
          ],
        },
        {
          text: label("device-desktop", "Desktop"),
          items: [
            { text: label("device-desktop", "win"), link: "/api/win" },
            { text: label("apps", "chrome"), link: "/api/chrome" },
            { text: label("folder-open", "pickers"), link: "/api/pickers" },
          ],
        },
        {
          text: label("database", "Database"),
          items: [
            { text: label("database", "db"), link: "/api/db" },
            { text: label("list-check", "paginate"), link: "/api/paginate" },
            { text: label("box-multiple", "paginateModel"), link: "/api/paginateModel" },
            { text: label("variable", "paginateQuery"), link: "/api/paginateQuery" },
            { text: label("table", "paginateTable"), link: "/api/paginateTable" },
          ],
        },
        {
          text: label("server", "Queue & Scheduler"),
          items: [
            { text: label("inbox", "queue"), link: "/api/queue" },
            { text: label("calendar-clock", "cron"), link: "/api/cron" },
          ],
        },
        {
          text: label("browser", "Browser"),
          items: [
            { text: label("browser", "chromium"), link: "/api/chromium" },
            { text: label("package", "resources"), link: "/api/resources" },
          ],
        },
        {
          text: label("shield", "Security & Input"),
          items: [
            { text: label("lock", "pass"), link: "/api/pass" },
            { text: label("circle-check", "validate"), link: "/api/validate" },
          ],
        },
        {
          text: label("cloud", "Network"),
          items: [
            { text: label("cloud", "http"), link: "/api/http" },
            { text: label("key", "session"), link: "/api/session" },
            { text: label("shield-lock", "auth"), link: "/api/auth" },
          ],
        },
        {
          text: label("folder", "Storage"),
          items: [
            { text: label("folder", "files"), link: "/api/files" },
            { text: label("device-floppy", "storage"), link: "/api/storage" },
          ],
        },
        {
          text: label("list-details", "More"),
          items: [
            { text: label("list-details", "Changelog"), link: "/changelog" },
          ],
        },
      ],
      "/cli/": [
        { text: label("hammer", "Maker Commands"), link: "/cli/maker" },
        { text: label("database", "Database Commands"), link: "/cli/database" },
        { text: label("package", "Bundle & Build"), link: "/cli/bundle" },
        {
          text: label("list-details", "More"),
          items: [
            { text: label("list-details", "Changelog"), link: "/changelog" },
          ],
        },
      ],
    },
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026-present deskapp",
    },
    search: {
      provider: "local",
    },
    outline: {
      label: "On this page",
    },
    docFooter: {
      prev: "Previous",
      next: "Next",
    },
    lastUpdated: {
      text: "Last updated",
    },
    returnToTopLabel: "Return to top",
    sidebarMenuLabel: "Menu",
    darkModeSwitchLabel: "Appearance",
    lightModeSwitchTitle: "Switch to light mode",
    darkModeSwitchTitle: "Switch to dark mode",
  },
});