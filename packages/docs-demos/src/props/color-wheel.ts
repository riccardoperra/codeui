import type { ColorWheelProps } from "@codeui/solid/color-wheel";
import type { PropNotes } from "./notes";

export type ColorWheelBehavior = Pick<
	ColorWheelProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "onChangeEnd"
	| "thickness"
	| "getValueLabel"
	| "name"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	ColorWheelBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		onChangeEnd: {
			description: "Called when a color adjustment finishes.",
		},
		thickness: {
			description: "Width of the hue ring.",
		},
		getValueLabel: {
			description: "Formats the current reading for display and assistive technology.",
		},
		name: {
			description: "Field name in form submission.",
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
