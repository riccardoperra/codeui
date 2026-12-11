#!/usr/bin/env node
// Prints the smallest slice of the @codeui/solid docs an agent needs, so it never reads whole pages.
// Reads the Markdown that ships in the package (docs/, DESIGN.md). No dependencies.
//
//   node docs.mjs rules                    import map, rules for generated code, what does not exist
//   node docs.mjs example                  a complete screen that follows the rules (TSX and CSS)
//   node docs.mjs list                     every component, its parts entry, and its main props
//   node docs.mjs api <component>          the Ready API section of one component (props tables)
//   node docs.mjs sections <component>     the section headings of one component page
//   node docs.mjs section <component> <h>  one section of one component page, such as anatomy
//   node docs.mjs page <page>              one non-component page, such as foundations/tokens
//   node docs.mjs design [section]         the DESIGN.md review checklist, or one section such as 9.4
//
// <component> takes the docs slug or the export name: select, Select, text-field, TextField.
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

function fail(message) {
	console.error(message);
	process.exit(1);
}

/** Finds the package root: CODEUI_ROOT, the @codeui/solid installed in the project, or this package. */
function packageRoot() {
	const fromCwd = () => {
		try {
			const require = createRequire(path.join(process.cwd(), "noop.js"));
			return path.dirname(require.resolve("@codeui/solid/package.json"));
		} catch {
			return null;
		}
	};
	const local = path.resolve(import.meta.dirname, "../../..");
	for (const root of [process.env.CODEUI_ROOT, fromCwd(), local]) {
		if (root && existsSync(path.join(root, "docs", "llms.txt"))) return root;
	}
	fail(
		"Cannot find the @codeui/solid docs. Run from a project that installs @codeui/solid, or set CODEUI_ROOT.",
	);
}

const root = packageRoot();
const docs = path.join(root, "docs");
const read = file =>
	existsSync(path.join(docs, file)) ? readFileSync(path.join(docs, file), "utf8") : null;
const title = markdown => markdown.split("\n", 1)[0];

/** `## Ready API [#ready-api]` is `ready-api`. */
const anchorOf = heading =>
	heading.match(/\[#([^\]]+)\]\s*$/)?.[1] ??
	heading
		.replace(/^#+\s*/, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

/** Splits Markdown at headings of one level. Headings inside code fences do not count. */
function sections(markdown, level = 2) {
	const marker = `${"#".repeat(level)} `;
	const out = [];
	let current = null;
	let fence = false;
	for (const line of markdown.split("\n")) {
		if (/^\s*(```|~~~)/.test(line)) fence = !fence;
		if (!fence && line.startsWith(marker)) {
			current = { heading: line, lines: [line] };
			out.push(current);
		} else if (!fence && /^#{1,6} /.test(line) && line.match(/^#+/)[0].length < level) {
			current = null;
		} else current?.lines.push(line);
	}
	return out.map(s => ({
		heading: s.heading,
		anchor: anchorOf(s.heading),
		body: s.lines.join("\n").trim(),
	}));
}

/** A path the agent can open: relative to the working directory inside the project, absolute outside it. */
const display = file => {
	const relative = path.relative(process.cwd(), file);
	return relative.startsWith("..") || path.isAbsolute(relative) ? file : relative;
};

/** Rewrites links between exported pages to openable paths. Drops the link to llms-full.txt. */
const relinkTo = (markdown, from) =>
	markdown
		.split("\n")
		.filter(line => !line.includes("](llms-full.txt)"))
		.join("\n")
		.replace(/\]\(([^)\s#:]+\.(?:md|txt))(#[^)\s]*)?\)/g, (match, link, hash = "") => {
			return `](${display(path.join(path.dirname(path.join(docs, from)), link))}${hash})`;
		});

/** Maps `Select`, `select`, `TextField`, `text-field` to `components/<slug>.md`. */
function componentFile(name) {
	if (!name)
		fail("Pass a component name, such as select or TextField. Run `list` to see them.");
	const slug = name
		.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
		.replace(/[\s_]+/g, "-")
		.toLowerCase();
	for (const candidate of [slug, slug.replace(/-/g, "")]) {
		if (read(`components/${candidate}.md`)) return `components/${candidate}.md`;
	}
	const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const link = (read("llms.txt") ?? "").match(
		new RegExp(`\\[${escaped}\\]\\((components/[^)]+\\.md)\\)`, "i"),
	);
	if (link && read(link[1])) return link[1];
	fail(`No component page for "${name}". Run \`list\` to see every component.`);
}

/** One `##` section of a page, by anchor, anchor prefix, or heading text. */
function pick(markdown, from, wanted) {
	const all = sections(markdown);
	const key = anchorOf(wanted);
	const match =
		all.find(s => s.anchor === key) ??
		all.find(s => s.anchor.startsWith(key)) ??
		all.find(s => s.heading.toLowerCase().includes(wanted.toLowerCase()));
	if (!match)
		fail(
			`No section "${wanted}" in ${from}. Sections: ${all.map(s => s.anchor).join(", ")}`,
		);
	return relinkTo(match.body, from);
}

/** Fenced code blocks with a `title=`: the worked examples. Short untitled snippets are not examples. */
const examplePattern = /^(```|~~~)[^\n]*\btitle=[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;
const examples = markdown => markdown.match(examplePattern) ?? [];
const withoutExamples = markdown => {
	const removed = examples(markdown).length;
	const text = markdown.replace(examplePattern, "").replace(/\n{3,}/g, "\n\n");
	return { text, removed };
};

const agents = () =>
	read("agents.md") ?? fail("docs/agents.md is missing from the package.");

const commands = {
	rules() {
		// The intro lists every `/parts` entry. `list` already gives each component's parts entry.
		const intro = relinkTo(
			(read("llms.txt") ?? "")
				.split("\n## ")[0]
				.trim()
				.split("\n")
				.filter(line => !line.startsWith("- Styled parts for custom layouts:"))
				.join("\n"),
			"llms.txt",
		);
		const keep = [
			"import-map",
			"rules-for-generated-code",
			"controlled-state",
			"fields",
			"toasts-and-ssr",
			"what-does-not-exist",
		];
		const parts = sections(agents())
			.filter(s => keep.includes(s.anchor))
			.map(s => {
				if (s.anchor !== "rules-for-generated-code") return s.body;
				const { text, removed } = withoutExamples(s.body);
				return removed
					? text.replace(
							/^(## .*)$/m,
							"$1\n\nA complete example follows these rules: run `example`.",
						)
					: text;
			});
		return [intro, ...parts.map(body => relinkTo(body, "agents.md"))].join("\n\n");
	},
	example() {
		const rules = pick(agents(), "agents.md", "rules-for-generated-code");
		const blocks = examples(rules);
		if (!blocks.length)
			fail("docs/agents.md has no example under Rules for generated code.");
		return blocks.join("\n\n");
	},
	list() {
		const table = pick(agents(), "agents.md", "components");
		const listed = new Set(
			[...table.matchAll(/^\| \[([^\]]+)\]/gm)].map(m => m[1].toLowerCase()),
		);
		const others = [
			...(read("llms.txt") ?? "").matchAll(
				/^- \[([^\]]+)\]\((components\/[^)]+)\.md\): (.*)$/gm,
			),
		]
			.filter(([, name]) => name !== "Overview" && !listed.has(name.toLowerCase()))
			.map(
				([, name, file, description]) =>
					`- ${name} (\`${file.replace("components/", "")}\`): ${description}`,
			);
		return others.length
			? `${table}\n\n## More components (run \`api\` for their props)\n\n${others.join("\n")}`
			: table;
	},
	api(name) {
		const file = componentFile(name);
		const markdown = read(file);
		return `${title(markdown)}\n\n${pick(markdown, file, "ready-api")}`;
	},
	sections(name) {
		const file = componentFile(name);
		const markdown = read(file);
		const all = sections(markdown).map(
			s => `- ${s.anchor} (${s.body.split("\n").length} lines)`,
		);
		return [title(markdown), "", ...all].join("\n");
	},
	section(name, ...heading) {
		if (!heading.length)
			fail("Pass a section, such as anatomy. Run `sections <component>` to see them.");
		const file = componentFile(name);
		const markdown = read(file);
		return `${title(markdown)}\n\n${pick(markdown, file, heading.join(" "))}`;
	},
	page(name) {
		if (!name) fail("Pass a page, such as foundations/tokens or ready-or-parts.");
		const file = `${name.replace(/^\/?(docs\/)?/, "").replace(/\.md$/, "")}.md`;
		return relinkTo(
			read(file) ?? fail(`No page docs/${file}. The index is docs/llms.txt.`),
			file,
		);
	},
	design(wanted = "12") {
		const file = path.join(root, "DESIGN.md");
		if (!existsSync(file)) fail("DESIGN.md is missing from the package.");
		const markdown = readFileSync(file, "utf8");
		const all = sections(markdown, /^\d+\.\d+$/.test(wanted) ? 3 : 2);
		const text = s => s.heading.replace(/^#+\s*/, "");
		const match =
			all.find(
				s => text(s).startsWith(`${wanted}. `) || text(s).startsWith(`${wanted} `),
			) ?? all.find(s => text(s).toLowerCase().includes(wanted.toLowerCase()));
		if (match) return match.body;
		const headings = markdown.split("\n").filter(l => /^#{2,3} /.test(l));
		fail(`No DESIGN.md section "${wanted}". Sections:\n${headings.join("\n")}`);
	},
};

const [command, ...args] = process.argv.slice(2);
if (!commands[command]) {
	const help = readFileSync(import.meta.filename, "utf8")
		.split("\n")
		.filter(line => line.startsWith("//"))
		.map(line => line.replace(/^\/\/ ?/, ""))
		.join("\n");
	console.log(help);
	process.exit(command ? 1 : 0);
}
console.log(commands[command](...args));
