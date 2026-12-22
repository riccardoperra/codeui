import type { SegmentBarItem as Item, SegmentBarProps } from "@codeui/solid/segment-bar";
import type { PropNotes } from "./notes";

export type SegmentBar = Pick<
	SegmentBarProps,
	"label" | "items" | "total" | "format" | "legend"
>;
export type SegmentBarItem = Item;

export const notes = {
	SegmentBar: {
		label: { description: "Names the bar for assistive technology." },
		items: { type: "readonly SegmentBarItem[]", description: "The parts, in order." },
		total: {
			default: "sum of the items",
			description: "The whole. A larger total leaves the rest of the bar empty.",
		},
		format: { description: "Formats every value. Defaults to a number in the locale." },
		legend: { default: '"values"', description: "What the legend lists under the bar." },
	},
	SegmentBarItem: {
		label: { description: "Name of the part." },
		value: { description: "Size of the part. Zero draws no segment." },
		color: {
			default: "a step of the text colour",
			description: "Colour of the segment and its legend mark.",
		},
	},
} satisfies PropNotes;
