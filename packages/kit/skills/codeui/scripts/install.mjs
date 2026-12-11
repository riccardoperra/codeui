#!/usr/bin/env node
// Installs the codeui agent skill into a project.
//
//   npx codeui-skill install                   writes .claude/skills/codeui/SKILL.md
//   npx codeui-skill install --dir .agents/skills
//
// References stay in the installed package and match its version.
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const skillDir = path.resolve(import.meta.dirname, "..");
const [command, flag, directory, ...extra] = process.argv.slice(2);

const usage = "Usage: npx codeui-skill install [--dir <skills-directory>]";
if (!command || command === "--help") {
	console.log(usage);
	process.exit(0);
}
if (command !== "install" || (flag !== undefined && (flag !== "--dir" || !directory)) || extra.length) {
	console.error(usage);
	process.exit(1);
}

const target = path.resolve(directory ?? ".claude/skills", "codeui", "SKILL.md");
mkdirSync(path.dirname(target), { recursive: true });
copyFileSync(path.join(skillDir, "SKILL.md"), target);
console.log(`Installed the codeui skill in ${path.relative(process.cwd(), target)}`);
