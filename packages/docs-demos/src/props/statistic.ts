import type {
	StatisticGroupProps,
	StatisticProps,
	StatisticTrendProps,
} from "@codeui/solid/statistic";
import type { PropNotes } from "./notes";

export type Statistic = Pick<
	StatisticProps,
	"label" | "icon" | "action" | "unit" | "description" | "visual" | "size" | "children"
>;
export type StatisticBehavior = Pick<
	StatisticProps,
	"value" | "formatOptions" | "trend" | "selected" | "onSelect"
>;
export type StatisticTrend = Pick<
	StatisticTrendProps,
	"value" | "comparison" | "tone" | "formatOptions" | "translations"
>;
export type StatisticGroup = Pick<
	StatisticGroupProps,
	"label" | "variant" | "minItemWidth" | "children"
>;

export const notes = {
	Statistic: {
		label: { description: "Name of the metric." },
		icon: { description: "Decorative icon before the label." },
		action: { description: "Badge or control at the end of the label row." },
		unit: { description: "Unit after the value, smaller and in secondary text." },
		description: { description: "Context under the value." },
		visual: { description: "Slot under the text for a chart that the app draws." },
		size: { default: '"md"', description: "Size of the value: 14, 20 or 32 pixels." },
		children: { description: "Statistic parts, placed after the ones built from props." },
	},
	StatisticBehavior: {
		value: {
			description: "A number is formatted for the locale. Other content renders as is.",
		},
		formatOptions: {
			type: "Intl.NumberFormatOptions",
			description: "How to format a number value.",
		},
		trend: {
			type: "StatisticTrendProps",
			description: "Change since a comparison. See the table below.",
		},
		selected: {
			default: "false",
			description: "Marks a selectable statistic as the current choice.",
		},
		onSelect: {
			description: "Turns the statistic into a button and receives its activation.",
		},
	},
	StatisticTrend: {
		value: {
			description: "The change, as a fraction by default. null means nothing to compare.",
		},
		comparison: { description: 'Text after the number, such as "since last week".' },
		tone: {
			default: '"neutral"',
			description: "danger adds the danger colour and an alert icon.",
		},
		formatOptions: {
			type: "Intl.NumberFormatOptions",
			default: '{ style: "percent" }',
			description: "How to format the change.",
		},
		translations: {
			type: "Partial<StatisticTrendTranslations>",
			description: "Words for the direction, no change and no comparison.",
		},
	},
	StatisticGroup: {
		label: { description: "Names the group for assistive technology." },
		variant: {
			default: '"tiles"',
			description: "tiles fills each statistic. plain leaves them on the surface.",
		},
		minItemWidth: {
			default: "150",
			description: "Narrowest column before the row wraps. A number is in pixels.",
		},
		children: { description: "The statistics." },
	},
} satisfies PropNotes;
