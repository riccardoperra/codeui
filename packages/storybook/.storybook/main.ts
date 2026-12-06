import { createRequire } from "node:module";
import type { StorybookConfig } from "storybook-solidjs-vite";

import { dirname, join } from "path";
import { mergeConfig } from "vite";

const require = createRequire(import.meta.url);

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that use Yarn PnP or are set up within a monorepo.
 */
function getAbsolutePath(value: string): string {
	return dirname(require.resolve(join(value, "package.json")));
}

const config: StorybookConfig = {
	stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
	staticDirs: ["../public"],

	addons: [
		getAbsolutePath("@storybook/addon-links"),
		getAbsolutePath("@storybook/addon-docs"),
		getAbsolutePath("@storybook-community/storybook-dark-mode"),
		getAbsolutePath("@storybook/addon-a11y"),
	],

	framework: {
		name: "storybook-solidjs-vite",
		options: { docgen: false },
	},

	async viteFinal(config) {
		// Merge custom configuration into the default config
		return mergeConfig(config, {
			// Add dependencies to pre-optimization
			optimizeDeps: {
				// @codeui/solid resolves to JSX source under the "solid" condition, so
				// pre-bundle its plain JS dependencies instead of the kit itself.
				include: [
					"@storybook-community/storybook-dark-mode",
					"@kobalte/utils",
					"@codeui/solid > clsx",
					"@codeui/solid > @maskito/core",
					"@codeui/solid > @maskito/kit",
					"@codeui/solid > @solid-primitives/controlled-signal",
					"@codeui/solid > @solid-primitives/pagination",
					"@codeui/solid > @solid-primitives/scheduled",
					"@codeui/solid > @solid-primitives/utils",
					"@codeui/solid > @tanstack/virtual-core",
				],
			},
		});
	},
};

export default config;
