import type { TimeFieldProps } from "@codeui/solid/time-field";
import type { PropNotes } from "./notes";

export type TimeField = Pick<
	TimeFieldProps,
	| "label"
	| "description"
	| "errorMessage"
	| "size"
	| "variant"
	| "classes"
	| "placeholder"
>;
export type TimeFieldBehavior = Pick<
	TimeFieldProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "hourCycle"
	| "granularity"
	| "min"
	| "max"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	TimeField: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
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
		placeholder: {
			description: "Text shown when the field is empty.",
		},
	},
	TimeFieldBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		hourCycle: {
			description: "Use a 12-hour or 24-hour clock.",
		},
		granularity: {
			description: "Finest editable time or date segment.",
		},
		min: {
			description: "Earliest accepted time.",
		},
		max: {
			description: "Latest accepted time.",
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
