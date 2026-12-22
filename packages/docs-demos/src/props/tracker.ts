import type { TrackerItem as Item, TrackerProps } from "@codeui/solid/tracker";
import type { PropNotes } from "./notes";

export type Tracker = Pick<TrackerProps, "label" | "summary" | "items">;
export type TrackerItem = Item;

export const notes = {
	Tracker: {
		label: { description: "Name of the thing that is checked." },
		summary: {
			description: 'Shown until the user points at a mark, such as "99.2% uptime".',
		},
		items: {
			type: "readonly TrackerItem[]",
			description: "One entry per mark, oldest first.",
		},
	},
	TrackerItem: {
		state: { description: "Sets the height and colour of the mark." },
		label: { description: "Read out for this mark. Name the time and the state." },
	},
} satisfies PropNotes;
