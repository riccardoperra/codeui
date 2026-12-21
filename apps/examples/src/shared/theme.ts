import { createSignal } from "solid-js";

export type Theme = "dark" | "light";

// The docs site keeps its theme under the same key, so a visitor who arrives from it keeps theirs.
const storageKey = "theme";

const read = (): Theme => (document.documentElement.getAttribute("data-cui-theme") === "light" ? "light" : "dark");

const [theme, setThemeSignal] = createSignal<Theme>(read());

export { theme };

export function previewTheme(next: Theme) {
	document.documentElement.setAttribute("data-cui-theme", next);
	setThemeSignal(next);
}

export function setTheme(next: Theme) {
	previewTheme(next);
	try {
		localStorage.setItem(storageKey, next);
	} catch {
		// Private windows can refuse storage. The theme still applies to this visit.
	}
}

export const toggleTheme = () => setTheme(theme() === "dark" ? "light" : "dark");

export const palettes = [
	{ value: "inkstone", label: "Inkstone", description: "Matte grey with recessed islands" },
	{ value: "obsidian", label: "Obsidian", description: "Raised islands on pure black" },
	{ value: "iris", label: "Iris", description: "Soft lavender surfaces" },
	{ value: "blume", label: "Blume", description: "Cool greys with a violet accent" },
] as const;
export type Palette = (typeof palettes)[number]["value"];

const paletteKey = "palette";
const initial = document.documentElement.getAttribute("data-cui-palette");
const [palette, setPaletteSignal] = createSignal<Palette>(palettes.find(item => item.value === initial)?.value ?? "inkstone");

export { palette };

export const availablePalettes = () => palettes.filter(item => item.value !== "obsidian" || theme() === "dark");
export const activePalette = () => theme() === "light" && palette() === "obsidian" ? "inkstone" : palette();

export function previewPalette(next: Palette) {
	if (next !== "inkstone") document.documentElement.setAttribute("data-cui-palette", next);
	else document.documentElement.removeAttribute("data-cui-palette");
	setPaletteSignal(next);
}

export function setPalette(next: Palette) {
	previewPalette(next);
	try {
		localStorage.setItem(paletteKey, next);
	} catch {
		// Private windows can refuse storage. The palette still applies to this visit.
	}
}
