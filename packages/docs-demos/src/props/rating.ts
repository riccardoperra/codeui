import type { RatingProps } from "@codeui/solid/rating";
import type { PropNotes } from "./notes";

export type Rating = Pick<
	RatingProps,
	"label" | "description" | "errorMessage" | "count" | "itemLabel" | "classes"
>;
export type RatingBehavior = Pick<
	RatingProps,
	| "value"
	| "defaultValue"
	| "onChange"
	| "allowHalf"
	| "orientation"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
	| "aria-label"
>;

export const notes = {
	Rating: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		count: {
			default: "5",
			description: "Number of stars.",
		},
		itemLabel: {
			description: "Formats the accessible name of a rating choice.",
		},
		classes: {
			description: "Class overrides by part. See Anatomy for the ready layout.",
		},
	},
	RatingBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		allowHalf: {
			description: "Allows half-star values.",
		},
		orientation: {
			description: "Layout or navigation axis.",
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
		"aria-label": {
			description: "Accessible name when a visible label cannot be used.",
		},
	},
} satisfies PropNotes;
