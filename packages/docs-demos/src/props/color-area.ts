import type { ColorAreaProps } from "@codeui/solid/color-area";
import type { PropNotes } from "./notes";

export type ColorAreaBehavior = Pick<
	ColorAreaProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "onChangeEnd"
	| "colorSpace"
	| "xChannel"
	| "yChannel"
	| "name"
	| "xName"
	| "yName"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	ColorAreaBehavior: {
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
		colorSpace: {
			description: "Converts the color before editing its channels.",
		},
		xChannel: {
			description: "Channel on the horizontal axis.",
		},
		yChannel: {
			description: "Channel on the vertical axis.",
		},
		name: {
			description: "Field name in form submission.",
		},
		xName: {
			description: "Form name for the horizontal axis.",
		},
		yName: {
			description: "Form name for the vertical axis.",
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
