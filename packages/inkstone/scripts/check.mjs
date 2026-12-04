import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { breakpoints, themeValues, tokens } from "@codeui/inkstone";
import { wcag } from "gosfuig";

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
	assert.deepEqual(values.text.danger.$value, palette.red[mode === "dark" ? 300 : 500].$value);
	assert.equal(values.action.brand.base.$value.components.length, 3);
	assert.equal(values.component, undefined);
	assert.equal(values.palette, undefined);
}
// Obsidian: an optional dark palette over the theme, built from tokens/obsidian.tokens.json.
const obsidian = await read("@codeui/inkstone/obsidian.css");
assert(obsidian.startsWith(await read("@codeui/inkstone/layers.css")));
assert.match(obsidian, /@layer cui\.overrides \{/);
for (const [, selectors] of obsidian.matchAll(/^([^@{}\n][^{}]*)\{/gm))
	for (const selector of selectors.split(",").map(part => part.trim()))
		assert.match(selector, /\[data-cui-palette=obsidian\]/, `Obsidian is opt-in: ${selector}`);
const obsidianVars = Object.fromEntries(
	[...obsidian.matchAll(/(--cui-[\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]),
);
for (const name of Object.keys(obsidianVars)) assert.match(theme, new RegExp(`${name}:`), `${name} is a theme token`);
const obsidianSource = JSON.parse(await readFile(new URL("../tokens/obsidian.tokens.json", import.meta.url), "utf8"));
const grayFloor = palette.gray[950].$value.hex;
for (const [group, roles] of Object.entries(obsidianSource).filter(([key]) => !key.startsWith("$")))
	for (const [role, token] of Object.entries(roles).flatMap(([key, value]) =>
		"$value" in value ? [[key, value]] : Object.entries(value).map(([sub, leaf]) => [`${key}.${sub}`, leaf]),
	)) {
		if (typeof token.$value === "string") assert.match(token.$value, /^\{palette\.gray\.\d+\}$/, `${group}.${role} uses the grey ramp`);
		else assert(token.$value.hex < grayFloor, `${group}.${role} is raw only below gray.950`);
	}
const dark = name => obsidianVars[`--cui-${name}`] ?? themeValues.surface[name.replace(/^surface-/, "").replace(/-(\w)/g, (_, c) => c.toUpperCase())]?.dark;
const surfaces = { page: "surface-panel", island: "surface-canvas", field: "surface-input", floating: "surface-dialog", hover: "surface-field-hover" };
for (const [surface, token] of Object.entries(surfaces)) {
	const background = dark(token);
	assert(wcag(themeValues.text.default.dark, background) >= 4.5, `Obsidian primary text on ${surface}`);
	assert(wcag(themeValues.text.muted.dark, background) >= 4.5, `Obsidian secondary text on ${surface}`);
	if (surface !== "hover" && surface !== "floating")
		assert(wcag(themeValues.text.tertiary.dark, background) >= 4.5, `Obsidian tertiary text on ${surface}`);
}

const pkg = JSON.parse(await read("@codeui/inkstone/package.json"));
assert.equal(pkg.dependencies, undefined);
assert.equal(pkg.peerDependencies, undefined);
console.log("Verified Inkstone theme CSS, the Obsidian palette, standalone token data, and ESM/CJS exports.");
