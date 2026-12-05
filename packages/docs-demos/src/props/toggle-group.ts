import type { ToggleGroupProps } from "@codeui/solid/toggle-group";
import type { PropNotes } from "./notes";

export type ToggleGroup = Pick<
	ToggleGroupProps,
	"value" | "defaultValue" | "onChange" | "multiple" | "orientation" | "disabled"
>;

export const notes = {
	ToggleGroup: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		multiple: {
			description: "Allows more than one selection.",
		},
		orientation: {
			description: "Layout or navigation axis.",
		},
		disabled: {
			description: "Disables interaction with the control.",
		},
	},
} satisfies PropNotes;
