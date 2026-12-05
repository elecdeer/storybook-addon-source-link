import { defineConfig } from "vite-plus";
import type { PackUserConfig } from "vite-plus/pack";
import packageJson from "./package.json" with { type: "json" };

const NODE_TARGET = "node20.19";

// reading the three types of entries from package.json, which has the following structure:
// {
//  ...
//   "bundler": {
//     "managerEntries": ["./src/manager.ts"],
//     "previewEntries": ["./src/preview.ts", "./src/index.ts"],
//     "nodeEntries": ["./src/preset.ts"]
//   }
// }
const { managerEntries, previewEntries, nodeEntries } = packageJson.bundler;

const commonConfig: PackUserConfig = {
  // Each config writes into the same dist directory, so cleaning would delete the output of the others.
  clean: false,
  format: ["esm"],
  treeshake: true,
  // package.json exports point to `.js` files, so keep the extension independent of the platform.
  fixedExtension: false,
  deps: {
    /*
			The following packages are provided by Storybook and should always be externalized
			Meaning they shouldn't be bundled with the addon, and they shouldn't be regular dependencies either
		*/
    neverBundle: ["react", "react-dom", "@storybook/icons"],
    // `@std/path` is a devDependency installed from JSR and is intentionally bundled into the output.
    onlyBundle: ["@jsr/std__path"],
  },
};

const packConfigs: PackUserConfig[] = [];

/*
	manager entries are entries meant to be loaded into the manager UI
	they'll have manager-specific packages externalized and they won't be usable in node
	they won't have types generated for them as they're usually loaded automatically by Storybook
*/
if (managerEntries.length) {
  packConfigs.push({
    ...commonConfig,
    entry: managerEntries,
    platform: "browser",
    target: "esnext", // we can use esnext for manager entries since Storybook will bundle the addon's manager entries again anyway
    dts: true,
  });
}

/*
	preview entries are entries meant to be loaded into the preview iframe
	they'll have preview-specific packages externalized and they won't be usable in node
	they'll have types generated for them so they can be imported by users when setting up Portable Stories or using CSF factories
*/
if (previewEntries.length) {
  packConfigs.push({
    ...commonConfig,
    entry: previewEntries,
    platform: "browser",
    target: "esnext", // we can use esnext for preview entries since Storybook will bundle the addon's preview entries again anyway
    dts: true,
  });
}

/*
	node entries are entries meant to be used in node-only
	this is useful for presets, which are loaded by Storybook when setting up configurations
	they won't have types generated for them as they're usually loaded automatically by Storybook
*/
if (nodeEntries.length) {
  packConfigs.push({
    ...commonConfig,
    entry: nodeEntries,
    platform: "node",
    target: NODE_TARGET,
  });
}

export default defineConfig({
  pack: packConfigs,
});
