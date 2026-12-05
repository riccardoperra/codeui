import type { CalendarProps } from "@codeui/solid/calendar";
import type { PropNotes } from "./notes";

export type Calendar = Pick<CalendarProps, "weekDayFormat" | "classes">;
export type CalendarBehavior = Pick<
	CalendarProps,
	| "selectionMode"
	| "value"
	| "defaultValue"
	| "onChange"
	| "locale"
	| "visibleDuration"
	| "minValue"
	| "maxValue"
	| "isDateUnavailable"
	| "disabled"
	| "readOnly"
>;

export const notes = {
	Calendar: {
		weekDayFormat: {
			description: "Format of the weekday headers.",
		},
		classes: {
			description: "Class overrides for the calendar grid and navigation parts.",
		},
	},
	CalendarBehavior: {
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
		locale: {
			description: "Locale used for calendar formatting.",
		},
		visibleDuration: {
			description: "Amount of calendar time to display at once.",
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
		disabled: {
			description: "Disables interaction with the control.",
		},
		readOnly: {
			description: "Keeps the current value and prevents edits.",
		},
	},
} satisfies PropNotes;
