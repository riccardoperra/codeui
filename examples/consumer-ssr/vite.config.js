import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
export default defineConfig({
	plugins: [solid({ ssr: true })],
	ssr: { noExternal: ["@codeui/solid"], resolve: { conditions: ["solid", "node"] } },
	build: { ssr: "entry.jsx", rolldownOptions: { output: { entryFileNames: "entry.mjs" } } },
});
