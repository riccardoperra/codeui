import type { ColorSwatchProps } from "@codeui/solid/color-swatch";
import type { PropNotes } from "./notes";

export type ColorSwatch = Pick<ColorSwatchProps, "value" | "colorName" | "aria-label">;

export const notes = {
	ColorSwatch: {
		value: {
			description:
				"Color to display. Accepts a Color object or a supported color string.",
		},
		colorName: {
			description: "Human-readable name of the color.",
		},
		"aria-label": {
			description: "Accessible name when a visible label cannot be used.",
		},
	},
} satisfies PropNotes;
