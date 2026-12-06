import type { ToggleButtonProps } from "@codeui/solid/toggle-button";
import type { PropNotes } from "./notes";

export type ToggleButton = Pick<
	ToggleButtonProps,
	"pressed" | "defaultPressed" | "onChange" | "disabled" | "children"
>;

export const notes = {
	ToggleButton: {
		pressed: {
			description: "Pressed state in controlled mode.",
		},
		defaultPressed: {
			description: "Initial pressed state in uncontrolled mode.",
		},
		onChange: {
			description: "Called with the new pressed state.",
		},
		disabled: {
			description: "Disables interaction with the control.",
		},
		children: {
			description: "Content to render inside this component.",
		},
	},
} satisfies PropNotes;
