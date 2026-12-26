// Type-check the published examples as one downstream crate. Each fence gets
// a separate module so a missing import can't leak in from another example.
import { execFileSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const docs = join(root, "apps/docs/content/docs/native");
const build = execFileSync(
	"cargo",
	[
		"build",
		"--locked",
		"--lib",
		"-p",
		"codeui-rune",
		"--message-format=json-render-diagnostics",
	],
	{
		cwd: root,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"],
		maxBuffer: 8 * 1024 * 1024,
	},
);
const artifact = build
	.trim()
	.split("\n")
	.map(line => JSON.parse(line))
	.find(
		item => item.target?.name === "codeui_rune" && item.reason === "compiler-artifact",
	);
const lib = artifact?.filenames.find(file => file.endsWith(".rlib"));
if (!lib) throw new Error("Cargo did not produce codeui_rune");

const work = mkdtempSync(join(tmpdir(), "codeui-docs-"));
try {
	const modules = [];
	for (const file of globSync("**/*.mdx", { cwd: docs }).sort()) {
		const source = readFileSync(join(docs, file), "utf8");
		for (const [, code] of source.matchAll(/^```rust\r?\n([\s\S]*?)^```\s*$/gm)) {
			const name =
				file.replace(/\.mdx$/, "").replaceAll(/\W/g, "_") + "_" + modules.length;
			writeFileSync(join(work, name + ".rs"), code);
			modules.push("mod " + name + ";");
		}
	}
	if (!modules.length) throw new Error("No Rust examples found");
	writeFileSync(join(work, "lib.rs"), modules.join("\n"));
	execFileSync(
		"rustc",
		[
			"--edition=2024",
			"--test",
			"--emit=metadata",
			"--extern",
			"codeui_rune=" + lib,
			"-L",
			"dependency=" + join(dirname(lib), "deps"),
			"-Dwarnings",
			"-Adead_code",
			"--out-dir",
			work,
			join(work, "lib.rs"),
		],
		{ cwd: root, stdio: "inherit" },
	);
	console.log(`Checked ${modules.length} Rust examples in Fumadocs.`);
} finally {
	rmSync(work, { recursive: true, force: true });
}
