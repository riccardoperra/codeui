import type { ContextMenuProps } from "@codeui/solid/context-menu";
import type { PropNotes } from "./notes";

export type ContextMenu = Pick<
	ContextMenuProps,
	"onOpenChange" | "modal" | "orientation" | "gutter"
>;

export const notes = {
	ContextMenu: {
		onOpenChange: {
			description: "Called when visibility changes.",
		},
		modal: {
			description: "Controls modal behavior.",
		},
		orientation: {
			description: "Layout or navigation axis.",
		},
		gutter: {
			description: "Distance between the menu and its anchor.",
		},
	},
} satisfies PropNotes;
