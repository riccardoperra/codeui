import type { SeparatorProps } from "@codeui/solid/separator";
import type { PropNotes } from "./notes";

export type Separator = Pick<SeparatorProps, "orientation">;

export const notes = {
	Separator: {
		orientation: {
			description: "Layout or navigation axis.",
		},
	},
} satisfies PropNotes;
