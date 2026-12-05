import type { ColorSliderProps } from "@codeui/solid/color-slider";
import type { PropNotes } from "./notes";

export type ColorSliderBehavior = Pick<
	ColorSliderProps,
	| "channel"
	| "colorSpace"
	| "value"
	| "defaultValue"
	| "onChange"
	| "onChangeEnd"
	| "orientation"
	| "getValueLabel"
	| "name"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	ColorSliderBehavior: {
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
		onChangeEnd: {
			description: "Called when a color adjustment finishes.",
		},
		orientation: {
			description: "Layout or navigation axis.",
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
