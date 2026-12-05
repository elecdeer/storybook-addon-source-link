import { defineConfig } from "vite-plus";

export default defineConfig({
	fmt: {
		// Keep the code style that was used with Biome.
		useTabs: true,
		printWidth: 80,
		// Markdown is formatted with Prettier, as before the migration.
		ignorePatterns: ["**/package.json", "**/*.md", "**/*.mdx"],
	},
	lint: {
		jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
		rules: { "vite-plus/prefer-vite-plus-imports": "error" },
		// Type checking is done by `tsc --noEmit` in each package, because the bundled tsgo has different defaults (e.g. `types`) from the TypeScript version used in this repository.
		options: { typeAware: true, typeCheck: false },
		overrides: [
			{
				files: ["packages/e2e/**"],
				plugins: ["react"],
			},
		],
	},
});
