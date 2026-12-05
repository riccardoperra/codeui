import type { ColorSwatchPickerProps } from "@codeui/solid/color-swatch-picker";
import type { PropNotes } from "./notes";

export type ColorSwatchPicker = Pick<
	ColorSwatchPickerProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "layout"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	ColorSwatchPicker: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		layout: {
			description: "Layout used for swatch navigation.",
		},
		disabled: {
			description: "Disables interaction with the control.",
		},
		readOnly: {
			description: "Keeps the current value and prevents edits.",
		},
		validationState: {
			description: 'Set to "invalid" to reflect an error.',
		},
	},
} satisfies PropNotes;
