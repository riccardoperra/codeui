/// <reference types="@vitest/browser-playwright" />
import "@codeui/styles/theme.css";
import irisCss from "@codeui/styles/iris.css?inline";
import blumeCss from "@codeui/styles/blume.css?inline";
import obsidianCss from "@codeui/styles/obsidian.css?inline";
import { cdp } from "vitest/browser";
import { themeValues } from "../src/foundation/theme-values";
import { contrast, normalizeHex } from "./color";

const standardCorners = ["12px", "16px", "9999px"];
const irisCorners = ["10.5px", "14px", "9999px"];

function corners(element: Element) {
	const box = document.createElement("span");
	box.style.borderRadius = "var(--cui-radius-md) var(--cui-radius-card) var(--cui-radius-full)";
	element.append(box);
	const style = getComputedStyle(box);
	const result = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius];
	box.remove();
	return result;
}

const read = (element: Element) => {
	const style = getComputedStyle(element);
	const value = (name: string) => style.getPropertyValue(name).trim();
	expect(value("--cui-focus-color")).toBe(value("--cui-accent-focus"));
	return {
		corners: corners(element),
		brand: value("--cui-action-brand-base"),
		selection: value("--cui-accent-selection"),
		page: value("--cui-surface-panel"),
		island: normalizeHex(value("--cui-surface-canvas")),
		field: value("--cui-surface-input"),
		edge: value("--cui-border-island"),
	};
};
const inkstone = (mode: "light" | "dark") => ({
	corners: standardCorners,
	brand: "#0076cf",
	selection: "#0076cf",
	page: themeValues.surface.panel[mode],
	island: themeValues.surface.canvas[mode],
	field: themeValues.surface.input[mode],
	edge: themeValues.border.island[mode],
});
const EXPECTED = {
	"Blume light": { corners: standardCorners, brand: "#6f57d8", selection: "#6f57d8", page: "#f7f7f7", island: "#efeff0", field: "#e5e5e6", edge: "#0000" },
	"Blume dark": { corners: standardCorners, brand: "#755ae4", selection: "#755ae4", page: "#1f2023", island: "#18191c", field: "#27292c", edge: "#0000" },
	"Inkstone light": inkstone("light"),
	"Inkstone dark": inkstone("dark"),
	Obsidian: { corners: standardCorners, brand: "#0076cf", selection: "#0076cf", page: "#000000", island: "#141414", field: "#292929", edge: "#292929" },
	"Iris light": { corners: irisCorners, brand: "#7c60de", selection: "#7c60de", page: "#f6f4ff", island: "#ece9fa", field: "#e0dcf3", edge: "#0000" },
	"Iris dark": { corners: irisCorners, brand: "#7c60de", selection: "#7c60de", page: "#1d1b28", island: "#12111b", field: "#2e2a3c", edge: "#0000" },
};
type Look = keyof typeof EXPECTED;

/** Renders the markup and reads `#probe`, or the outer element. */
function render(markup: string) {
	const host = document.createElement("div");
	host.innerHTML = markup;
	document.body.append(host);
	const result = read(host.querySelector("#probe") ?? host.firstElementChild!);
	host.remove();
	return result;
}

const dark = 'data-cui-theme="dark"';
const light = 'data-cui-theme="light"';
const obsidian = 'data-cui-palette="obsidian"';
const iris = 'data-cui-palette="iris"';
const blume = 'data-cui-palette="blume"';
const probe = 'id="probe"';

const cases: [name: string, markup: string, look: Look][] = [
	["a dark scope stays Inkstone while the palettes are only loaded", `<div ${dark}></div>`, "Inkstone dark"],
	["a light scope stays Inkstone while the palettes are only loaded", `<div ${light}></div>`, "Inkstone light"],

	["a dark scope that picks Obsidian", `<div ${dark} ${obsidian}></div>`, "Obsidian"],
	["a light scope that picks Obsidian stays light", `<div ${light} ${obsidian}></div>`, "Inkstone light"],
	["a dark scope inside an Obsidian subtree", `<div ${obsidian}><div ${dark} ${probe}></div></div>`, "Obsidian"],
	["an Obsidian subtree inside a dark scope", `<div ${dark}><div ${obsidian} ${probe}></div></div>`, "Obsidian"],
	["a light scope inside an Obsidian dark scope", `<div ${dark} ${obsidian}><div ${light} ${probe}></div></div>`, "Inkstone light"],
	["an Obsidian subtree inside a nested light scope stays light", `<div ${dark}><div ${light}><div ${obsidian} ${probe}></div></div></div>`, "Inkstone light"],
	["an Obsidian subtree inside a nested dark scope turns black", `<div ${light}><div ${dark}><div ${obsidian} ${probe}></div></div></div>`, "Obsidian"],

	["Blume inside Iris restores standard corners", `<div ${dark} ${iris}><div ${blume} ${probe}></div></div>`, "Blume dark"],
	["Iris inside Blume restores lavender surfaces", `<div ${light} ${blume}><div ${iris} ${probe}></div></div>`, "Iris light"],
	["a light scope inside dark Blume", `<div ${dark} ${blume}><div ${light} ${probe}></div></div>`, "Blume light"],
	["a dark scope inside light Blume", `<div ${light} ${blume}><div ${dark} ${probe}></div></div>`, "Blume dark"],

	["a dark scope that picks Iris", `<div ${dark} ${iris}></div>`, "Iris dark"],
	["a light scope that picks Iris", `<div ${light} ${iris}></div>`, "Iris light"],
	["a dark scope inside an Iris subtree", `<div ${iris}><div ${dark} ${probe}></div></div>`, "Iris dark"],
	["a light scope inside an Iris subtree", `<div ${iris}><div ${light} ${probe}></div></div>`, "Iris light"],
	["an Iris subtree inside a dark scope", `<div ${dark}><div ${iris} ${probe}></div></div>`, "Iris dark"],
	["an Iris subtree inside a light scope", `<div ${light}><div ${iris} ${probe}></div></div>`, "Iris light"],
	["a light scope inside an Iris dark scope", `<div ${dark} ${iris}><div ${light} ${probe}></div></div>`, "Iris light"],
	["a dark scope inside an Iris light scope", `<div ${light} ${iris}><div ${dark} ${probe}></div></div>`, "Iris dark"],
	["an Iris subtree follows the nearest theme scope", `<div ${dark}><div ${light}><div ${iris} ${probe}></div></div></div>`, "Iris light"],
	["content inside a theme scope inside Iris", `<div ${iris}><div ${dark}><p ${probe}></p></div></div>`, "Iris dark"],

	["Obsidian inside Iris drops the Iris fields", `<div ${dark} ${iris}><div ${obsidian} ${probe}></div></div>`, "Obsidian"],
	["Iris inside Obsidian drops the island edge", `<div ${dark} ${obsidian}><div ${iris} ${probe}></div></div>`, "Iris dark"],
	["Obsidian inside light Iris returns to Inkstone light", `<div ${light} ${iris}><div ${obsidian} ${probe}></div></div>`, "Inkstone light"],
	["a dark scope takes the nearest palette, Obsidian", `<div ${dark} ${iris}><div ${obsidian}><div ${dark} ${probe}></div></div></div>`, "Obsidian"],
	["a dark scope takes the nearest palette, Iris", `<div ${dark} ${obsidian}><div ${iris}><div ${dark} ${probe}></div></div></div>`, "Iris dark"],
	["a light scope under Obsidian inside Iris is Inkstone light", `<div ${dark} ${iris}><div ${obsidian}><div ${light} ${probe}></div></div></div>`, "Inkstone light"],
	["a light scope under Iris inside Obsidian is Iris light", `<div ${dark} ${obsidian}><div ${iris}><div ${light} ${probe}></div></div></div>`, "Iris light"],
	["Iris again inside Obsidian inside Iris", `<div ${light} ${iris}><div ${dark} ${obsidian}><div ${iris} ${probe}></div></div></div>`, "Iris dark"],

	["another palette name returns a subtree to Inkstone", `<div ${dark} ${iris}><div data-cui-palette="inkstone" ${probe}></div></div>`, "Inkstone dark"],
	["a dark scope under that name stays Inkstone", `<div ${light} ${iris}><div data-cui-palette="inkstone"><div ${dark} ${probe}></div></div></div>`, "Inkstone dark"],
];

describe.each([
	["Obsidian loaded first", [obsidianCss, irisCss, blumeCss]],
	["Blume loaded first", [blumeCss, irisCss, obsidianCss]],
])("%s", (_, sheets) => {
	const styles = sheets.map(css => {
		const style = document.createElement("style");
		style.textContent = css;
		return style;
	});
	beforeAll(() => document.head.append(...styles));
	afterAll(() => styles.forEach(style => style.remove()));

	it("allows a custom radius scale on Iris and keeps pills round", () => {
		expect(themeValues.radius.scale).toBe("1");
		expect(render(`<div ${dark} ${iris} style="--cui-radius-scale: 0"></div>`).corners).toEqual(["0px", "0px", "9999px"]);
	});

	it("inherits a custom scale through a theme scope", () => {
		const markup = `<div style="--cui-radius-scale: 0.5"><div ${dark} ${probe}></div></div>`;
		expect(render(markup).corners).toEqual(["6px", "8px", "9999px"]);
	});

	it.each(["dark", "light"])("keeps Iris neutral states distinct and readable in %s mode", mode => {
		const host = document.createElement("div");
		host.dataset.cuiPalette = "iris";
		host.dataset.cuiTheme = mode;
		document.body.append(host);
		const style = getComputedStyle(host);
		const neutral = (state: string) => style.getPropertyValue(`--cui-action-neutral-${state}`).trim();
		const fills = ["base", "hover", "active"].map(neutral);
		const label = neutral("text");
		host.remove();

		const reference = mode === "dark" ? "#000" : "#fff";
		for (const [index, fill] of fills.entries()) {
			expect(contrast(label, fill)).toBeGreaterThanOrEqual(4.5);
			if (index > 0) expect(contrast(fill, reference)).toBeGreaterThan(contrast(fills[index - 1]!, reference));
		}
	});

	it.each(["dark", "light"])("limits Blume status colours to its own %s scope", mode => {
		const host = document.createElement("div");
		host.dataset.cuiTheme = mode;
		host.innerHTML = `<section ${blume}><div ${iris}></div></section>`;
		document.body.append(host);
		const status = (element: Element) => {
			const style = getComputedStyle(element);
			return ["caution", "success", "danger"].map(role => style.getPropertyValue(`--cui-action-${role}-base`).trim());
		};
		const section = host.firstElementChild!;
		const colours = status(section);
		const nested = status(section.firstElementChild!);
		host.remove();
		expect(colours).toEqual(["#e072ba", "#a0cd34", "#bd423a"]);
		expect(nested).toEqual([themeValues.action.caution.base, themeValues.action.success.base, themeValues.action.danger.base]);
	});

	it.each(cases)("%s", (_, markup, look) => {
		expect(render(markup)).toEqual(EXPECTED[look]);
	});

	it("follows the palette and the theme as an app switches them", () => {
		const host = document.createElement("div");
		host.innerHTML = `<div ${dark}><section ${probe}></section></div>`;
		document.body.append(host);
		const scope = host.firstElementChild!;
		const content = host.querySelector("#probe")!;
		const steps: [attribute: string, value: string | null, look: Look][] = [
			["data-cui-palette", "obsidian", "Obsidian"],
			["data-cui-palette", "iris", "Iris dark"],
			["data-cui-theme", "light", "Iris light"],
			["data-cui-palette", "blume", "Blume light"],
			["data-cui-theme", "dark", "Blume dark"],
			["data-cui-theme", "light", "Blume light"],
			["data-cui-palette", "obsidian", "Inkstone light"],
			["data-cui-theme", "dark", "Obsidian"],
			["data-cui-palette", null, "Inkstone dark"],
		];
		for (const [attribute, value, look] of steps) {
			if (value === null) scope.removeAttribute(attribute);
			else scope.setAttribute(attribute, value);
			expect(read(scope), `${attribute}=${value} on the scope`).toEqual(EXPECTED[look]);
			expect(read(content), `${attribute}=${value} inside the scope`).toEqual(EXPECTED[look]);
		}
		host.remove();
	});

	describe.each([
		["dark", { obsidian: "Obsidian", iris: "Iris dark", blume: "Blume dark", none: "Inkstone dark" }],
		["light", { obsidian: "Inkstone light", iris: "Iris light", blume: "Blume light", none: "Inkstone light" }],
	] as const)("without a theme scope, in system %s mode", (scheme, looks) => {
		const root = document.documentElement;
		beforeAll(() =>
			cdp().send("Emulation.setEmulatedMedia", {
				features: [{ name: "prefers-color-scheme", value: scheme }],
			}),
		);
		afterAll(() => cdp().send("Emulation.setEmulatedMedia", { features: [] }));
		afterEach(() => root.removeAttribute("data-cui-palette"));

		it.each(["obsidian", "iris", "blume"] as const)("the root picks %s", palette => {
			expect(read(root)).toEqual(EXPECTED[looks.none]);
			root.setAttribute("data-cui-palette", palette);
			expect(read(root)).toEqual(EXPECTED[looks[palette]]);
			expect(render("<p></p>")).toEqual(EXPECTED[looks[palette]]);
		});

		it.each(["obsidian", "iris", "blume"] as const)("a subtree picks %s", palette => {
			expect(render(`<div data-cui-palette="${palette}"><p ${probe}></p></div>`)).toEqual(EXPECTED[looks[palette]]);
			expect(read(root)).toEqual(EXPECTED[looks.none]);
		});

		it("a subtree palette replaces the root palette", () => {
			root.setAttribute("data-cui-palette", "iris");
			expect(render(`<div ${obsidian}></div>`)).toEqual(EXPECTED[looks.obsidian]);
			root.setAttribute("data-cui-palette", "obsidian");
			expect(render(`<div ${iris}></div>`)).toEqual(EXPECTED[looks.iris]);
		});

		it("a theme scope under the root palette keeps the palette", () => {
			root.setAttribute("data-cui-palette", "iris");
			expect(render(`<div ${dark}></div>`)).toEqual(EXPECTED["Iris dark"]);
			expect(render(`<div ${light}></div>`)).toEqual(EXPECTED["Iris light"]);
		});
	});
});
