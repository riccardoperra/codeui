import { colorOffset } from "./relative-color.js";
import { themeValues } from "./theme-values.js";

type Mode = "dark" | "light";
type ModeValues = { readonly dark: string; readonly light: string };

/**
 * Tokens computed from another token, so one override themes the rest.
 * Each formula reproduces the Inkstone value in `themeValues`, which stays
 * the fallback where a formula cannot run.
 */
const derivations = {
	/** Scaled by `--cui-radius-scale`. `none`, `full` and the scale keep their value. */
	radius: Object.keys(themeValues.radius).filter(
		(name): name is Exclude<keyof typeof themeValues.radius, "none" | "full" | "scale"> =>
			!["none", "full", "scale"].includes(name),
	),
	/** Relative colors: each target is computed from its source. */
	colors: [
		{
			source: "action.brand.base",
			targets: [
				"action.brand.hover",
				"action.brand.active",
				"action.brandSoft.base",
				"action.brandSoft.hover",
				"action.brandSoft.active",
				"action.brandSoft.text",
				"accent.selection",
				"accent.focus",
			],
		},
		{
			source: "action.danger.base",
			targets: ["action.danger.hover", "action.danger.active"],
		},
		{
			source: "action.caution.base",
			targets: ["action.caution.hover", "action.caution.active"],
		},
		{
			source: "action.success.base",
			targets: ["action.success.hover", "action.success.active"],
		},
	],
} as const;

export const relativeColorSupport = "(color: oklch(from red l c h))";

const offset = (channel: string, delta: number) => {
	if (delta === 0) return channel;
	return `calc(${channel} ${delta < 0 ? "-" : "+"} ${Math.abs(delta)})`;
};

/** A relative color that turns `source` into `target` when `source` is the Inkstone value. */
function relativeColor(sourceVar: string, source: string, target: string): string {
	const delta = colorOffset(source, target);
	const l = offset("l", delta.l);
	const c = offset("c", delta.c);
	const h = offset("h", delta.h);
	const alpha = delta.alpha < 1 ? ` / ${delta.alpha}` : "";
	if (l === "l" && c === "c" && h === "h" && !alpha) return sourceVar;
	return `oklch(from ${sourceVar} ${l} ${c} ${h}${alpha})`;
}

const at = (path: string): string | ModeValues =>
	path
		.split(".")
		.reduce<unknown>(
			(node, key) => (node as Record<string, unknown>)[key],
			themeValues,
		) as string | ModeValues;

const valueIn = (value: string | ModeValues, mode: Mode) =>
	typeof value === "string" ? value : value[mode];

/** `--cui-*` name → formula. */
export function derivedRadius(
	cssName: (path: string[]) => string,
): Record<string, string> {
	const scale = `var(--${cssName(["radius", "scale"])})`;
	return Object.fromEntries(
		derivations.radius.map(name => [
			`--${cssName(["radius", name])}`,
			`calc(${themeValues.radius[name]} * ${scale})`,
		]),
	);
}

/** `--cui-*` name → formula, for one mode. */
export function derivedColors(
	mode: Mode,
	cssName: (path: string[]) => string,
): Record<string, string> {
	return Object.fromEntries(
		derivations.colors.flatMap(({ source, targets }) => {
			const sourceValue = valueIn(at(source), mode);
			const sourceVar = `var(--${cssName(source.split("."))})`;
			return targets.map(path => [
				`--${cssName(path.split("."))}`,
				relativeColor(sourceVar, sourceValue, valueIn(at(path), mode)),
			]);
		}),
	);
}
