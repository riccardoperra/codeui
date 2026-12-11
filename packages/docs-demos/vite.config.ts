import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig(({ isSsrBuild }) => ({
	// Vite library builds leave Node environment checks in the browser bundle.
	define: isSsrBuild ? undefined : { "process.env.NODE_ENV": JSON.stringify("production") },
	plugins: [solid({ ssr: true })],
	ssr: { noExternal: true },
	build: {
		outDir: isSsrBuild ? "dist/server" : "dist/client",
		minify: !isSsrBuild,
		lib: isSsrBuild
			? undefined
			: {
					entry: "src/client.tsx",
					formats: ["es"],
					fileName: "client",
					cssFileName: "demos",
				},
	},
}));
