import type { OTPFieldProps } from "@codeui/solid/otp-field";
import type { PropNotes } from "./notes";

export type OTPField = Pick<
	OTPFieldProps,
	| "label"
	| "description"
	| "errorMessage"
	| "groupSize"
	| "pattern"
	| "size"
	| "variant"
	| "classes"
>;
export type OTPFieldBehavior = Pick<
	OTPFieldProps,
	| "maxLength"
	| "value"
	| "defaultValue"
	| "onChange"
	| "onComplete"
	| "name"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	OTPField: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		groupSize: {
			description: "Number of slots between visual separators.",
		},
		pattern: {
			default: "Digits only",
			description: "Pattern for accepted code characters.",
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
	},
	OTPFieldBehavior: {
		maxLength: {
			description: "Number of slots and maximum code length.",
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
		onComplete: {
			description: "Called when the code reaches maxLength.",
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
