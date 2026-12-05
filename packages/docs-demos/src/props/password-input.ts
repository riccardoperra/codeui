import type { PasswordInputProps } from "@codeui/solid/password-input";
import type { PropNotes } from "./notes";

export type PasswordInput = Pick<
	PasswordInputProps,
	| "label"
	| "description"
	| "errorMessage"
	| "placeholder"
	| "size"
	| "variant"
	| "classes"
	| "autocomplete"
>;
export type PasswordInputBehavior = Pick<
	PasswordInputProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "visible"
	| "defaultVisible"
	| "onVisibleChange"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	PasswordInput: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		placeholder: {
			description: "Text shown when the field is empty.",
		},
		size: {
			default: '"sm"',
			description: "Control height and typography.",
		},
		variant: {
			default: '"filled"',
			description: "Field treatment.",
		},
		classes: {
			description: "Class overrides by part. See Anatomy for the ready layout.",
		},
		autocomplete: {
			description: "Hint for the browser or password manager.",
		},
	},
	PasswordInputBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		visible: {
			description: "Controlled password visibility.",
		},
		defaultVisible: {
			description: "Initial password visibility.",
		},
		onVisibleChange: {
			description: "Called when the password is hidden or revealed.",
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
