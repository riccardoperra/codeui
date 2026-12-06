import type { CheckboxGroupProps } from "@codeui/solid/checkbox-group";
import type { PropNotes } from "./notes";

export type CheckboxGroup = Pick<
	CheckboxGroupProps,
	"label" | "description" | "errorMessage" | "options" | "size" | "classes"
>;
export type CheckboxGroupBehavior = Pick<
	CheckboxGroupProps,
	| "orientation"
	| "value"
	| "defaultValue"
	| "onChange"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	CheckboxGroup: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		options: {
			description: "Checkbox entries with a stable value and label.",
		},
		size: {
			description: "Control height and typography.",
		},
		classes: {
			description: "Class overrides by part. See Anatomy for the ready layout.",
		},
	},
	CheckboxGroupBehavior: {
		orientation: {
			description: "Layout or navigation axis.",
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
	},
} satisfies PropNotes;
