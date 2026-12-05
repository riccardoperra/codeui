import type { DatePickerProps } from "@codeui/solid/date-picker";
import type { PropNotes } from "./notes";

export type DatePicker = Pick<
	DatePickerProps,
	| "label"
	| "description"
	| "errorMessage"
	| "placeholder"
	| "size"
	| "variant"
	| "classes"
>;
export type DatePickerBehavior = Pick<
	DatePickerProps,
	| "selectionMode"
	| "value"
	| "defaultValue"
	| "onChange"
	| "open"
	| "defaultOpen"
	| "onOpenChange"
	| "closeOnSelect"
	| "minValue"
	| "maxValue"
	| "isDateUnavailable"
	| "locale"
	| "disabled"
	| "readOnly"
	| "validationState"
	| "name"
	| "required"
>;

export const notes = {
	DatePicker: {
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
	},
	DatePickerBehavior: {
		selectionMode: {
			description: "Determines the shape of the selected value.",
		},
		value: {
			description: "Current value in controlled mode.",
			type: "Date | Date[] | { start: Date; end: Date } | null",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
			type: "Date | Date[] | { start: Date; end: Date } | null",
		},
		onChange: {
			description: "Called when the value changes.",
			type: "Callback for the selected mode",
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
		closeOnSelect: {
			description: "Whether selecting a date closes the panel.",
		},
		minValue: {
			description: "Lower bound.",
		},
		maxValue: {
			description: "Upper bound.",
		},
		isDateUnavailable: {
			description: "Returns true for dates the user cannot choose.",
		},
		locale: {
			description: "Locale used for calendar formatting.",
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
		name: {
			description: "Field name in form submission.",
		},
		required: {
			description: "Marks the field as required.",
		},
	},
} satisfies PropNotes;
