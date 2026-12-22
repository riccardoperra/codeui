import type { BarListItem as Item, BarListProps } from "@codeui/solid/bar-list";
import type { PropNotes } from "./notes";

export type BarList = Pick<BarListProps, "label" | "items" | "format">;
export type BarListItem = Item;

export const notes = {
	BarList: {
		label: { description: "Names the list for assistive technology." },
		items: {
			type: "readonly BarListItem[]",
			description: "Rows in the order they show. The list does not sort them.",
		},
		format: { description: "Formats every value. Defaults to a number in the locale." },
	},
	BarListItem: {
		label: { description: "Name of the row." },
		value: { description: "Length of the bar, relative to the largest item." },
		href: { description: "Makes the whole row a link." },
		leading: { description: "Icon or avatar before the label." },
	},
} satisfies PropNotes;
