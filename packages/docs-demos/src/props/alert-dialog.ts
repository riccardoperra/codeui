import type { AlertDialogProps } from "@codeui/solid/alert-dialog";
import type { PropNotes } from "./notes";

export type AlertDialog = Pick<
	AlertDialogProps,
	"open" | "defaultOpen" | "onOpenChange" | "preventScroll"
>;

export const notes = {
	AlertDialog: {
		open: {
			description: "Controlled visibility.",
		},
		defaultOpen: {
			description: "Initial visibility in uncontrolled mode.",
		},
		onOpenChange: {
			description: "Called when visibility changes.",
		},
		preventScroll: {
			description: "Locks document scrolling while the panel is open.",
		},
	},
} satisfies PropNotes;
