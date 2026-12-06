// ./electron-builder.config.cjs

require("tsx/cjs");
const { appConfig } = require("./src/config/app.ts");
const bundle = require("./src/config/bundle.ts").default;
const { toExtraFiles } = require("./src/core/bundle/manifest.ts");

/** @type {import('electron-builder').Configuration} */
module.exports = {
  appId: appConfig.appId,
  productName: appConfig.productName,
  directories: {
    output: "release"
  },
  files: [
    "out/**/*",
    "src/ui/dist/**/*",
    "src/icons/**/*",
    "src/database/migrations/**/*",
    "package.json"
  ],
  extraFiles: toExtraFiles(bundle),
  mac: {
    icon: "src/icons/web-app-manifest-512x512.png",
    target: "dmg"
  },
  win: {
    icon: "src/icons/web-app-manifest-512x512.png",
    target: "nsis"
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    allowElevation: true,
    perMachine: false,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: appConfig.productName,
    uninstallDisplayName: appConfig.productName,
    include: "scripts/installer.nsh",
    deleteAppDataOnUninstall: false
  },
  linux: {
    icon: "src/icons/web-app-manifest-512x512.png",
    target: "AppImage"
  },
  protocols: [
    {
      name: appConfig.productName,
      schemes: [appConfig.protocol]
    }
  ]
};
