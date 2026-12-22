import type { DataListItemProps, DataListProps } from "@codeui/solid/data-list";
import type { PropNotes } from "./notes";

export type DataList = Pick<DataListProps, "layout" | "children">;
export type DataListItem = Pick<DataListItemProps, "label" | "children">;

export const notes = {
	DataList: {
		layout: {
			default: '"rows"',
			description:
				"rows puts each value at the end of its row. columns puts it under its label.",
		},
		children: { description: "The items." },
	},
	DataListItem: {
		label: { description: "Name of the value." },
		children: { description: "The value." },
	},
} satisfies PropNotes;
