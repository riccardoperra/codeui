import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { breakpoints, themeValues, tokens } from "@codeui/inkstone";
import { wcag } from "gosfuig";
import { palettes } from "./tokens.mjs";

const require = createRequire(import.meta.url);
assert.deepEqual(require("@codeui/inkstone"), { breakpoints, themeValues, tokens });

const read = specifier => readFile(new URL(import.meta.resolve(specifier)), "utf8");
const palette = JSON.parse(await readFile(new URL("../tokens/palette.tokens.json", import.meta.url), "utf8")).palette;
const theme = await read("@codeui/inkstone/theme.css");
assert(theme.startsWith(await read("@codeui/inkstone/layers.css")));
assert.match(theme, /:root\s*\{/);
assert.match(theme, /\[data-cui-theme=dark\]/);
assert.match(theme, /--cui-action-brand-base:/);
assert.doesNotMatch(theme, /\.cui-|--cui-component-/);

for (const mode of ["light", "dark"]) {
	const values = JSON.parse(await read(`@codeui/inkstone/${mode}.json`));
	assert.equal(values.breakpoint.md.$value.value, breakpoints.md);
	assert.equal(values.action.brand.base.$type, "color");
	assert.deepEqual(values.action.brand.base.$value, palette.blue[500].$value);
	assert.deepEqual(values.surface.canvas.$value, palette.gray[mode === "dark" ? 950 : 150].$value);
	for (const [role, family] of Object.entries({ danger: "red", caution: "orange", success: "green" })) {
		for (const [state, step] of Object.entries({ base: 500, hover: 600, active: 700 })) {
			const fill = values.action[role][state].$value;
			assert.deepEqual(fill, palette[family][step].$value, `${mode} ${role}.${state}`);
			assert(wcag(themeValues.action[role].text, fill.hex) >= 4.5, `${mode} ${role}.${state} label contrast`);
		}
	}
	assert.deepEqual(values.text.danger.$value, palette.red[mode === "dark" ? 300 : 600].$value);
	assert.equal(values.action.brand.base.$value.components.length, 3);
	assert.equal(values.component, undefined);
	assert.equal(values.palette, undefined);
}
// Optional palettes: opt-in stylesheets over the theme, built from the token files of each context.
const layerOrder = await read("@codeui/inkstone/layers.css");
const tokenFile = async name =>
	JSON.parse(await readFile(new URL(`../tokens/${name}.tokens.json`, import.meta.url), "utf8"));
const colorTokens = tree =>
	Object.entries(tree).flatMap(([key, value]) =>
		key.startsWith("$") ? [] : "$value" in value ? [[key, value.$value]] : colorTokens(value).map(([path, leaf]) => [`${key}.${path}`, leaf]),
	);
/** `--cui-*` name → Inkstone value in each mode. */
const inkstoneValues = {};
(function collect(references, values) {
	for (const [key, reference] of Object.entries(references)) {
		if (typeof reference !== "string") collect(reference, values[key]);
		else {
			const value = values[key];
			inkstoneValues[/^var\((--[\w-]+)\)$/.exec(reference)[1]] =
				typeof value === "string" ? { light: value, dark: value } : value;
		}
	}
})(tokens, themeValues);
const declarations = block => Object.fromEntries([...block.matchAll(/(--cui-[\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]));
/** Every style rule in the sheet, with the preludes of the at-rules around it. */
function styleRules(css) {
	const rules = [];
	const open = [];
	for (const [, prelude, close] of css.matchAll(/([^{};]+)\{|(\})/g)) {
		if (close) open.pop();
		else {
			if (!prelude.trim().startsWith("@")) rules.push({ selector: prelude.trim(), around: [...open] });
			open.push(prelude.trim());
		}
	}
	return rules;
}

const obsidianShades = {
	"surface.panel": "#000000",
	"surface.inset": "#0c0c0c",
	"surface.canvas": "#141414",
	"surface.dialog": "#202020",
};
function checkIris(path, value) {
	if (path === "action.brand.base") assert.equal(value, "{palette.violet.500}");
	else if (path === "accent.focus") assert.match(value, /^\{palette\.violet\.\d+\}$/);
	else assert.match(value, /^\{palette\.iris\.\d+\}$/, `Iris ${path} uses the iris ramp`);
}
function checkOpal(path, value) {
	const family = {
		"action.brand.base": "periwinkle",
		"accent.focus": "periwinkle",
		"action.caution.base": "rose",
		"action.success.base": "lime",
		"action.danger.base": "coral",
		"text.danger": "coral",
	}[path] ?? "opal";
	assert(value.startsWith(`{palette.${family}.`), `Opal ${path} uses the ${family} ramp`);
}
function checkGray(path, value) {
	assert.match(value, /^\{palette\.gray\.\d+\}$/, `Obsidian ${path} uses the grey ramp`);
}
const sources = {
	"obsidian-light": checkGray,
	obsidian(path, value) {
		if (path in obsidianShades) assert.equal(value.hex, obsidianShades[path]);
		else if (["surface.menu", "surface.toast", "border.island"].includes(path)) assert.equal(value, "{surface.dialog}");
		else checkGray(path, value);
	},
	"iris-light": checkIris,
	"iris-dark": checkIris,
	"opal-light": checkOpal,
	"opal-dark": checkOpal,
};
const islands = {
	obsidian: { raised: true, depth: 1.13 },
	iris: { raised: false, depth: 1.05 },
	opal: { raised: false, depth: 1.05 },
};
const surfaces = { page: "surface-panel", island: "surface-canvas", group: "surface-group", inset: "surface-inset", field: "surface-input", floating: "surface-dialog", hover: "surface-field-hover" };
const everywhere = Object.keys(surfaces);
const resting = ["page", "island", "group", "inset", "field"];
const contrastTargets = [
	["text-default", everywhere, 4.5],
	["text-muted", everywhere, 4.5],
	["text-hint", everywhere, 4.5],
	["text-tertiary", resting, 4.5],
	["text-danger", resting, 4.5],
	["action-brand-soft-text", resting, 4.5],
	["accent-focus", everywhere, 3],
	["surface-track", resting, 3],
];
const measured = [];
for (const [name, contexts] of Object.entries(palettes)) {
	const sheet = await read(`@codeui/inkstone/${name}.css`);
	assert(sheet.startsWith(layerOrder), `${name}.css declares the shared layer order`);
	for (const { selector, around } of styleRules(sheet))
		assert([selector, ...around].some(part => part.includes("[data-cui-palette")), `${name} is opt-in: ${selector}`);
	const paletteScope = `@scope \\(\\[data-cui-palette=${name}\\]\\)[^{]*\\{\\n`;
	const otherPalette = `\\[data-cui-palette\\]:not\\(\\[data-cui-palette=${name}\\]\\)`;
	for (const [mode, context] of Object.entries(contexts)) {
		for (const [path, value] of colorTokens(await tokenFile(context))) sources[context](path, value);
		const own = declarations(new RegExp(`${paletteScope}\\[data-cui-theme=${mode}\\] \\{([^}]*)\\}`).exec(sheet)[1]);
		const reset = declarations(new RegExp(`@scope \\(\\[data-cui-theme=${mode}\\]\\) to [^{]*\\{\\n:scope${otherPalette},\\n${otherPalette} \\{([^}]*)\\}`).exec(sheet)[1]);
		assert(Object.keys(own).length > 0, `${name} changes ${mode} tokens`);
		assert.deepEqual(Object.keys(reset), Object.keys(own), `${name} ${mode} returns its own tokens to Inkstone`);
		for (const property of Object.keys(own)) {
			assert(inkstoneValues[property], `${property} is a themed Inkstone token`);
			assert.equal(reset[property], inkstoneValues[property][mode], `${name} ${mode} ${property} resets to Inkstone`);
			assert.notEqual(own[property], reset[property], `${name} ${mode} ${property} differs from Inkstone`);
		}
		const value = token => own[`--cui-${token}`] ?? inkstoneValues[`--cui-${token}`]?.[mode];
		for (const [token, on, minimum] of contrastTargets)
			for (const surface of on) {
				const actual = wcag(value(token), value(surfaces[surface]));
				assert(actual >= minimum, `${name} ${mode} ${token} on ${surface} is ${actual.toFixed(2)}:1 (expected ${minimum}:1)`);
			}
		const brand = { base: value("action-brand-base"), text: value("action-brand-text") };
		assert(wcag(value("surface-track"), brand.text) >= 3, `${name} ${mode} switch track against its thumb`);
		assert(wcag(brand.text, brand.base) >= 4.5, `${name} ${mode} brand label`);
		for (const surface of [...resting, "floating"])
			assert(wcag(brand.base, value(surfaces[surface])) >= 3, `${name} ${mode} brand fill on ${surface}`);
		if (name === "obsidian") {
			const order = mode === "dark"
				? ["panel", "inset", "canvas", "group", "dialog", "input"]
				: ["panel", "input", "canvas", "dialog"];
			const layers = order.map(key => value("surface-" + key));
			assert(layers.every((fill, i) => !i || wcag(fill, "#fff") < wcag(layers[i - 1], "#fff")), `Obsidian ${mode} surface order: ${order.join(" < ")}`);
		}
		const island = wcag(value("surface-canvas"), "#fff");
		const page = wcag(value("surface-panel"), "#fff");
		const depth = wcag(value("surface-canvas"), value("surface-panel"));
		assert(islands[name].raised ? island < page : island > page, `${name} ${mode} islands are ${islands[name].raised ? "raised" : "carved"}`);
		assert(depth >= islands[name].depth, `${name} ${mode} island against the page is ${depth.toFixed(2)}:1`);
		assert(wcag(value("surface-input"), value("surface-canvas")) >= 1.05, `${name} ${mode} field against its island`);
		for (const token of ["surface-panel", "surface-input", "action-neutral-base"]) {
			const actual = wcag(value(token), value("surface-dialog"));
			assert(actual >= 1.05, `${name} ${mode} ${token} against a floating surface is ${actual.toFixed(2)}:1`);
		}
		assert(wcag(value("surface-field-hover"), value("surface-canvas")) > wcag(value("surface-input"), value("surface-canvas")), `${name} ${mode} hover steps away from the field`);
		measured.push(`${name} ${mode}: island/page ${depth.toFixed(2)}, tertiary on field ${wcag(value("text-tertiary"), value("surface-input")).toFixed(2)}`);
	}
}

const pkg = JSON.parse(await read("@codeui/inkstone/package.json"));
assert.equal(pkg.dependencies, undefined);
assert.equal(pkg.peerDependencies, undefined);
console.log(`Verified Inkstone theme CSS, the ${Object.keys(palettes).join(", ")} palettes, standalone token data, and ESM/CJS exports.`);
console.log(measured.join("\n"));
