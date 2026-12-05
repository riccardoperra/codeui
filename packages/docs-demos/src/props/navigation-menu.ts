import type { NavigationMenuProps } from "@codeui/solid/navigation-menu";
import type { PropNotes } from "./notes";

export type NavigationMenu = Pick<
	NavigationMenuProps,
	| "value"
	| "defaultValue"
	| "onValueChange"
	| "orientation"
	| "delayDuration"
	| "skipDelayDuration"
>;

export const notes = {
	NavigationMenu: {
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
		delayDuration: {
			description: "Delay before a hovered menu opens.",
		},
		skipDelayDuration: {
			description:
				"Time window during which moving between menus skips the initial delay.",
		},
	},
} satisfies PropNotes;
