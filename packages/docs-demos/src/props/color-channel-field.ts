import type { ColorChannelFieldProps } from "@codeui/solid/color-channel-field";
import type { PropNotes } from "./notes";

export type ColorChannelFieldBehavior = Pick<
	ColorChannelFieldProps,
	| "channel"
	| "colorSpace"
	| "value"
	| "defaultValue"
	| "onChange"
	| "minValue"
	| "maxValue"
	| "step"
	| "largeStep"
	| "format"
	| "name"
	| "disabled"
	| "readOnly"
	| "required"
	| "validationState"
>;

export const notes = {
	ColorChannelFieldBehavior: {
		channel: {
			description: "Color channel to edit.",
		},
		colorSpace: {
			description: "Converts the color before editing its channels.",
		},
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		minValue: {
			description: "Lower bound.",
		},
		maxValue: {
			description: "Upper bound.",
		},
		step: {
			description: "Amount changed by one step.",
		},
		largeStep: {
			description: "Amount changed by a larger step.",
		},
		format: {
			description: "Display format for the color value.",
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
		required: {
			description: "Marks the field as required.",
		},
		validationState: {
			description: 'Set to "invalid" to reflect an error.',
		},
	},
} satisfies PropNotes;
