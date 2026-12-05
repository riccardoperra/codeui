import type { DividerProps } from "@codeui/solid/divider";
import type { PropNotes } from "./notes";

export type Divider = Pick<DividerProps, "orientation" | "inset">;

export const notes = {
	Divider: {
		orientation: {
			description: "Layout or navigation axis.",
		},
		inset: {
			description: "Space at each end of the rule.",
		},
	},
} satisfies PropNotes;
