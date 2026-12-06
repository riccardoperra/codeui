import type { DrawerProps } from "@codeui/solid/drawer";
import type { PropNotes } from "./notes";

export type Drawer = Pick<
	DrawerProps,
	| "side"
	| "snapPoints"
	| "breakPoints"
	| "defaultSnapPoint"
	| "activeSnapPoint"
	| "onActiveSnapPointChange"
	| "open"
	| "defaultOpen"
	| "onOpenChange"
	| "modal"
>;

export const notes = {
	Drawer: {
		side: {
			description: "Viewport edge that the drawer opens from.",
		},
		snapPoints: {
			description: "Allowed rest positions for the drawer.",
		},
		breakPoints: {
			description: "Drag thresholds between snap points.",
		},
		defaultSnapPoint: {
			description: "Initial snap position.",
		},
		activeSnapPoint: {
			description: "Current snap position in controlled mode.",
		},
		onActiveSnapPointChange: {
			description: "Called when the drawer settles at a different snap point.",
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
		modal: {
			description: "Controls modal behavior.",
		},
	},
} satisfies PropNotes;
