import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";

// The directory, root re-exports and package subpaths must tell the same story.
// Each entry also has a compiled demo and a public API call in the runtime tests.
const pages = {
	fields: {
		"package-trigger": "search",
		"release-notes-scroll": "text-area",
		"review-date": "date-field",
		"publish-date": "date-picker",
		"publish-time": "time-field",
		rollout: "number-field",
		"publish-calendar": "calendar",
		"release-files": "file-field",
		"release-signing": "password-input otp-field",
	},
	collections: {
		"review-language-control": "combobox",
		"review-branch-trigger": "dropdown-picker",
		"review-layout": "option-card",
		"review-wrap": "toggle-button",
		"review-hints": "toggle-group",
		"review-indent": "radio-list",
		"review-save": "checkbox-group",
		"review-folders": "listbox",
		"review-snapshots": "virtualized-listbox",
		"review-checks": "table",
	},
	colors: {
		"string-color": "color-picker",
		"keyword-area": "color-area",
		"keyword-wheel": "color-wheel",
		"keyword-current": "color-swatch",
		"keyword-presets": "color-swatch-picker",
		"keyword-hex": "color-field",
		"keyword-red": "color-channel-field",
		"keyword-opacity": "color-slider",
		"syntax-rating": "rating",
	},
	surfaces: {
		"help-button": "tooltip icon-button",
		preview: "hover-card dialog",
		preferences: "popover",
		drawer: "drawer",
		sheet: "sheet",
		notify: "toast separator",
		"clear-notices": "alert-dialog",
	},
	workspace: {
		"document-tabs": "tabs",
		"preview-split": "divider resizable",
		"keyboard-help": "collapsible kbd stack",
		document: "text-field",
		"language-trigger": "select",
		autosave: "settings switch",
		wrap: "checkbox",
		preferences: "accordion",
		"white-space": "segmented-control",
		indent: "slider",
	},
	project: {
		"project-actions": "menubar",
		"project-nav": "navigation-menu",
		repository: "link breadcrumbs",
		"project-files": "card button svg-icon",
		files: "pagination",
		"chosen-file": "avatar badge image",
		"toggle-star": "context-menu",
	},
	insights: {
		statistics: "statistic",
		history: "tracker meter",
		"build-steps": "steps progress",
		artifacts: "skeleton spinner bar-list data-list segment-bar",
		"run-summary": "alert",
	},
	actions: {
		"notification-mode": "island text",
		"mode-trigger": "dropdown-menu",
		"find-mode": "command-menu",
	},
};
const aliases = {
	"dropdown-menu": "menu",
	"segmented-control": "segmented",
	settings: "settings_row",
};
const dir = fileURLToPath(new URL("../", import.meta.url));
const read = file => readFileSync(join(dir, file), "utf8").replaceAll("\r\n", "\n");
const solid = "../kit/src";
const ready = readdirSync(join(dir, solid, "ready"))
	.filter(x => x.endsWith(".ts"))
	.map(x => x.slice(0, -3))
	.sort();
const manifest = JSON.parse(read("../kit/package.json"));
const subpaths = Object.keys(manifest.exports)
	.filter(key => /^\.\/[a-z0-9-]+$/.test(key) && key !== "./tokens")
	.map(key => key.slice(2))
	.sort();
const reexports = [...read(solid + "/index.tsx").matchAll(/from "\.\/ready\/([^"]+)"/g)]
	.map(m => m[1])
	.sort();
const pageFor = Object.entries(pages).flatMap(([page, groups]) =>
	Object.entries(groups).flatMap(([target, names]) =>
		names.split(" ").map(name => [name, { page, target }]),
	),
);
assert.deepEqual(subpaths, ready, "Solid subpaths differ from src/ready");
assert.deepEqual(reexports, ready, "Solid root exports differ from src/ready");
const docs = "../../apps/docs/content/docs/native";
const references = readdirSync(join(dir, docs, "components"))
	.filter(file => file.endsWith(".mdx"))
	.map(file => file.slice(0, -4))
	.sort();
assert.deepEqual(references, ready, "Native Fumadocs pages differ from src/ready");
const agentIndex = read(docs + "/agents.mdx");
const sidebar = JSON.parse(read(docs + "/components/meta.json")).pages;
assert.deepEqual(
	sidebar.filter(page => !page.startsWith("---")).sort(),
	ready,
	"Native Fumadocs sidebar differs from src/ready",
);
assert.deepEqual(
	pageFor.map(row => row[0]).sort(),
	ready,
	"Map each Solid component exactly once in packages/rune/scripts/coverage.mjs",
);
const mapped = new Map(pageFor);
function files(folder) {
	return readdirSync(join(dir, folder), { recursive: true })
		.filter(f => f.endsWith(".rs"))
		.map(f => folder + "/" + f.split(sep).join("/"))
		.sort()
		.map(file => [file, read(file)]);
}
const src = files("src");
const tests = files("tests/runtime");
function write(file, content) {
	if (process.argv.includes("--check")) {
		assert(read(file) === content, file + " is stale. Run pnpm native:coverage.");
	} else writeFileSync(join(dir, file), content);
}
// Prefer the interaction test over incidental use in another test's layout.
const suites = {
	combobox: "collections/pickers",
	dropdown_picker: "collections/pickers",
	virtualized_listbox: "collections/listbox",
	progress: "feedback",
	hover_card: "panels",
	button: "controls",
	switch: "controls",
	checkbox: "controls",
	stack: "layout",
	divider: "layout",
	island: "layout",
	text: "layout",
	alert_dialog: "panels",
	link: "display",
	svg_icon: "display",
	avatar: "display",
	tooltip: "overlays",
	dialog: "overlays",
	popover: "overlays",
};
const rows = [];
const catalog = [];
for (const name of ready) {
	const { page, target } = mapped.get(name);
	const method = aliases[name] ?? name.replaceAll("-", "_");
	const free = ["stack", "divider"].includes(name);
	const call = free ? method : "Theme::" + method;
	const pub = new RegExp("pub fn " + method + "\\b");
	const owners = src.filter(
		([file, code]) =>
			pub.test(code) &&
			(free
				? file === "src/foundation/layout.rs"
				: [...code.matchAll(/^impl Theme \{[\s\S]*?^\}/gm)].some(([body]) =>
						pub.test(body),
					)),
	);
	assert.equal(
		owners.length,
		1,
		"Find one implementation of " + call + " in " + owners.map(([file]) => file),
	);
	const [source] = owners[0];
	const usage = method => new RegExp((free ? "\\b" : "\\.") + method + "\\s*\\(");
	const reference = read(docs + "/components/" + name + ".mdx");
	const examples = [...reference.matchAll(/^```rust\r?\n([\s\S]*?)^```\s*$/gm)];
	assert(
		examples.some(([, code]) => usage(method).test(code)),
		name + " needs a Rust example of " + call,
	);
	assert(
		agentIndex.includes("](/docs/native/components/" + name + ") | `" + call + "`"),
		name + " is missing from the native agent reference",
	);
	const suite = suites[method];
	const witness =
		tests.find(
			([file, code]) =>
				file.endsWith("/" + (suite ?? method) + ".rs") && usage(method).test(code),
		) ??
		(!suite && tests.find(([, code]) => usage(method).test(code)));
	assert(witness, call + " needs a runtime test");
	const example = "examples/catalog/" + page + ".rs";
	const demo = name === "toast" ? /\.toasts\s*\.show\(/ : usage(method);
	assert(demo.test(read(example)), example + " needs a call to " + call);
	const sample = page[0].toUpperCase() + page.slice(1);
	rows.push(
		`| [\`${name}\`](../../kit/src/ready/${name}.ts) | [\`${call}\`](../${source}) | [${sample}](../${example}) | [Test](../${witness[0]}) |`,
	);
	catalog.push(`    ("${name}", "${page}", "${target}"),`);
}
write(
	"examples/catalog/index.rs",
	[
		"// Generated by pnpm native:coverage. The catalog searches these names.",
		"pub(super) const COMPONENTS: &[(&str, &str, &str)] = &[",
		...catalog,
		"];",
		"",
	].join("\n"),
);
write(
	"docs/components.md",
	[
		"# Component index",
		"",
		`The ${ready.length} component subpaths of \`@codeui/solid\` map to these native constructors. Select a name to compare the Solid entry, Rust source, catalog example and runtime test.`,
		"",
		"This index covers the public ready components. Per-platform behavior, compound parts, CSS props and browser-specific integrations differ. See the [native guide](../README.md) for the scope of the port.",
		"",
		"Run \`pnpm native:coverage\` to update the index. The native lint job checks both the index and the catalog search data.",
		"",
		"| Solid subpath | Rust entry | Example | Runtime |",
		"| --- | --- | --- | --- |",
		...rows,
		"",
	].join("\n"),
);
console.log(
	`Matched ${ready.length} public Solid components to native source, example and test files.`,
);
