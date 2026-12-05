import type { ColorFieldProps } from "@codeui/solid/color-field";
import type { PropNotes } from "./notes";

export type ColorFieldBehavior = Pick<
	ColorFieldProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
	| "aria-label"
>;

export const notes = {
	ColorFieldBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		name: {
			description: "Field name in form submission.",
		},
		required: {
			description: "Marks the field as required.",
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
		"aria-label": {
			description: "Accessible name when a visible label cannot be used.",
		},
	},
} satisfies PropNotes;
