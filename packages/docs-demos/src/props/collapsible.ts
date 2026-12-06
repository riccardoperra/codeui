import type { CollapsibleProps } from "@codeui/solid/collapsible";
import type { PropNotes } from "./notes";

export type Collapsible = Pick<CollapsibleProps, "trigger">;
export type CollapsibleBehavior = Pick<
	CollapsibleProps,
	"children" | "open" | "defaultOpen" | "onOpenChange" | "disabled"
>;

export const notes = {
	Collapsible: {
		trigger: {
			description: "Content of the disclosure button.",
		},
	},
	CollapsibleBehavior: {
		children: {
			description: "Content to render inside this component.",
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
		disabled: {
			description: "Disables interaction with the control.",
		},
	},
} satisfies PropNotes;
