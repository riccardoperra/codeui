import "@codeui/styles/theme.css";
import obsidianCss from "@codeui/styles/obsidian.css?inline";
import { themeValues } from "../src/foundation/theme-values";

const OBSIDIAN_PAGE = "#000000";
const INKSTONE_DARK_PAGE = themeValues.surface.panel.dark;
const LIGHT_PAGE = themeValues.surface.panel.light;

const sheet = document.createElement("style");
sheet.textContent = obsidianCss;
beforeAll(() => document.head.append(sheet));
afterAll(() => sheet.remove());

/** Renders the markup and reads the page surface on `#probe`, or on the outer element. */
function pageSurface(markup: string) {
	const host = document.createElement("div");
	host.innerHTML = markup;
	document.body.append(host);
	const probe = host.querySelector("#probe") ?? host.firstElementChild!;
	const value = getComputedStyle(probe).getPropertyValue("--cui-surface-panel").trim();
	host.remove();
	return value;
}

it.each([
	["a dark scope keeps Inkstone while Obsidian is only loaded", '<div data-cui-theme="dark"></div>', INKSTONE_DARK_PAGE],
	["a dark scope that picks Obsidian", '<div data-cui-theme="dark" data-cui-palette="obsidian"></div>', OBSIDIAN_PAGE],
	["a light scope that picks Obsidian stays light", '<div data-cui-theme="light" data-cui-palette="obsidian"></div>', LIGHT_PAGE],
	["a dark scope inside an Obsidian subtree", '<div data-cui-palette="obsidian"><div data-cui-theme="dark" id="probe"></div></div>', OBSIDIAN_PAGE],
	["an Obsidian subtree inside a dark scope", '<div data-cui-theme="dark"><div data-cui-palette="obsidian" id="probe"></div></div>', OBSIDIAN_PAGE],
	["a light scope inside an Obsidian dark scope", '<div data-cui-theme="dark" data-cui-palette="obsidian"><div data-cui-theme="light" id="probe"></div></div>', LIGHT_PAGE],
	["an Obsidian subtree inside a nested light scope stays light", '<div data-cui-theme="dark"><div data-cui-theme="light"><div data-cui-palette="obsidian" id="probe"></div></div></div>', LIGHT_PAGE],
	["an Obsidian subtree inside a nested dark scope turns black", '<div data-cui-theme="light"><div data-cui-theme="dark"><div data-cui-palette="obsidian" id="probe"></div></div></div>', OBSIDIAN_PAGE],
])("%s", (_, markup, expected) => {
	expect(pageSurface(markup)).toBe(expected);
});
