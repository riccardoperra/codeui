import type { DateFieldProps } from "@codeui/solid/date-field";
import type { PropNotes } from "./notes";

export type DateField = Pick<
	DateFieldProps,
	"label" | "description" | "errorMessage" | "size" | "variant" | "classes"
>;
export type DateFieldBehavior = Pick<
	DateFieldProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "granularity"
	| "hourCycle"
	| "minValue"
	| "maxValue"
	| "placeholderValue"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	DateField: {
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
	},
	DateFieldBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		granularity: {
			description: "Finest editable time or date segment.",
		},
		hourCycle: {
			description: "Use a 12-hour or 24-hour clock.",
		},
		minValue: {
			description: "Lower bound.",
		},
		maxValue: {
			description: "Upper bound.",
		},
		placeholderValue: {
			description: "Date used to populate empty date segments.",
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
