import { defineConfig } from "tsdown";
import { transform } from "@solidjs/compiler";
import ts from "@typescript/typescript6";
import path from "node:path";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const manifest = JSON.parse(
	readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);
const entries = Object.values(manifest.exports)
	.filter(entry => typeof entry === "object")
	.map(entry =>
		entry.solid.default.replace("./dist/source/", "src/").replace(/\.js(x?)$/, ".ts$1"),
	);

function emitSourceAndTypes() {
	const program = ts.createProgram(entries, {
		target: ts.ScriptTarget.ESNext,
		module: ts.ModuleKind.ESNext,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
		jsx: ts.JsxEmit.Preserve,
		jsxImportSource: "@solidjs/web",
		allowSyntheticDefaultImports: true,
		esModuleInterop: true,
		outDir: `dist/source`,
		declarationDir: `dist/types`,
		declaration: true,
		skipLibCheck: true,
		allowJs: true,
		strict: true,
	});

	for (const commonjs of [false, true])
		program.emit(
			undefined,
			(file, text) => {
				if (commonjs) {
					if (!file.endsWith(".d.ts")) return;
					file = file
						.replace("dist/types/", "dist/types-cjs/")
						.replace(/\.d\.ts$/, ".d.cts");
				}
				mkdirSync(path.dirname(file), { recursive: true });
				writeFileSync(file, text);
			},
			undefined,
			undefined,
			{
				afterDeclarations: [
					context => source => {
						const visit = node => {
							if (
								ts.isImportDeclaration(node) &&
								!node.importClause &&
								ts.isStringLiteral(node.moduleSpecifier) &&
								node.moduleSpecifier.text.endsWith(".css")
							)
								return undefined;
							if (ts.isStringLiteral(node) && node.text.startsWith(".")) {
								const resolved = ts.resolveModuleName(
									node.text,
									source.fileName,
									program.getCompilerOptions(),
									ts.sys,
								).resolvedModule;
								if (resolved) {
									let relative = path
										.relative(path.dirname(source.fileName), resolved.resolvedFileName)
										.replaceAll(path.sep, "/");
									relative = relative.replace(
										/\.(tsx?|jsx?)$/,
										commonjs ? ".cjs" : ".js",
									);
									return context.factory.createStringLiteral(
										relative.startsWith(".") ? relative : `./${relative}`,
									);
								}
							}
							return ts.visitEachChild(node, visit, context);
						};
						return ts.visitNode(source, visit);
					},
				],
			},
		);
}

export default defineConfig(({ watch }) => ({
	entry: entries,
	root: "src",
	format: {
		esm: {
			outDir: "dist/esm",
			plugins: [{ name: "solid-source-and-types", writeBundle: emitSourceAndTypes }],
		},
		cjs: { outDir: "dist/cjs" },
	},
	platform: "neutral",
	target: false,
	unbundle: true,
	dts: false,
	clean: watch ? false : ["dist"],
	// The optional palettes, republished as is from @codeui/styles.
	copy: ["obsidian", "iris", "blume"].map(palette => ({
		from: fileURLToPath(import.meta.resolve(`@codeui/styles/${palette}.css`)),
		to: "dist",
	})),
	report: false,
	deps: { neverBundle: true },
	plugins: [
		{
			name: "solid-library",
			transform(code, id) {
				if (!id.endsWith(".tsx")) return;
				return transform(code, {
					filename: id,
					generate: "dom",
					hydratable: true,
					sourceMap: true,
				});
			},
		},
	],
}));
