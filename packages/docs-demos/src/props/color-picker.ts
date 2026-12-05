import type { ColorPickerProps } from "@codeui/solid/color-picker";
import type { PropNotes } from "./notes";

export type ColorPicker = Pick<
	ColorPickerProps,
	"label" | "description" | "errorMessage" | "classes"
>;
export type ColorPickerBehavior = Pick<
	ColorPickerProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "format"
	| "defaultFormat"
	| "onFormatChange"
	| "open"
	| "defaultOpen"
	| "onOpenChange"
	| "name"
	| "disabled"
	| "readOnly"
	| "validationState"
	| "children"
	| "aria-label"
>;

export const notes = {
	ColorPicker: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		classes: {
			description:
				"Class overrides for the root, trigger, content, label, description, and error message.",
			type: "Partial<Record<part, string>>",
		},
	},
	ColorPickerBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		format: {
			description: "Display format for the color value.",
		},
		defaultFormat: {
			description: "Initial format in uncontrolled mode.",
		},
		onFormatChange: {
			description: "Called when the format changes.",
		},
		open: {
			description: "Controlled visibility.",
		},
		defaultOpen: {
			description: "Initial visibility in uncontrolled mode.",
		},
		onOpenChange: {
			description: "Called when visibility changes.",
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
		children: {
			description: "Content to render inside this component.",
		},
		"aria-label": {
			description: "Accessible name when a visible label cannot be used.",
		},
	},
} satisfies PropNotes;
