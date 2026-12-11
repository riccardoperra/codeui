#!/usr/bin/env node
// Installs the codeui agent skill into a project.
//
//   npx codeui-skill install                   writes .claude/skills/codeui/SKILL.md
//   npx codeui-skill install --dir .agents/skills
//   npx codeui-skill docs <command> [...]      runs the docs script, see `npx codeui-skill docs`
//
// Only SKILL.md is copied. It runs the docs script from node_modules/@codeui/solid, so the answers
// always match the installed kit version. Run install again after an upgrade to refresh SKILL.md.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const skillDir = path.resolve(import.meta.dirname, "..");
const [command, ...args] = process.argv.slice(2);

if (command === "install") {
	const flag = args.indexOf("--dir");
	const base = flag === -1 ? ".claude/skills" : args[flag + 1];
	if (!base) {
		console.error("Pass a folder after --dir.");
		process.exit(1);
	}
	const target = path.resolve(process.cwd(), base, "codeui");
	mkdirSync(target, { recursive: true });
	copyFileSync(path.join(skillDir, "SKILL.md"), path.join(target, "SKILL.md"));
	console.log(
		`Installed the codeui skill in ${path.relative(process.cwd(), target) || "."}/SKILL.md`,
	);
} else if (command === "docs") {
	const result = spawnSync(
		process.execPath,
		[path.join(skillDir, "scripts/docs.mjs"), ...args],
		{
			stdio: "inherit",
		},
	);
	process.exit(result.status ?? 1);
} else {
	console.log(
		readFileSync(import.meta.filename, "utf8")
			.split("\n")
			.filter(line => line.startsWith("//"))
			.map(line => line.replace(/^\/\/ ?/, ""))
			.join("\n"),
	);
	process.exit(command ? 1 : 0);
}
