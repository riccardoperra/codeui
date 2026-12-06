import type { MenubarProps } from "@codeui/solid/menubar";
import type { PropNotes } from "./notes";

export type Menubar = Pick<
	MenubarProps,
	"value" | "defaultValue" | "onValueChange" | "orientation" | "loop" | "focusOnAlt"
>;

export const notes = {
	Menubar: {
		value: {
			description: "Current value in controlled mode.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onValueChange: {
			description: "Called when the active menu changes.",
		},
		orientation: {
			description: "Layout or navigation axis.",
		},
		loop: {
			description: "Wraps keyboard navigation.",
		},
		focusOnAlt: {
			description: "Allows Alt to focus the menubar.",
		},
	},
} satisfies PropNotes;
