import type { StatisticProps } from "@codeui/solid/statistic";
import type { PropNotes } from "./notes";

export type Statistic = Pick<StatisticProps, "label" | "description">;
export type StatisticBehavior = Pick<StatisticProps, "value" | "trend">;

export const notes = {
	Statistic: {
		label: {
			description: "Name of the metric.",
		},
		description: {
			description: "Timeframe or comparison context.",
		},
	},
	StatisticBehavior: {
		value: {
			description: "Reading to display.",
		},
		trend: {
			description: "Properties for the comparison shown beside the value.",
			type: "StatisticTrendProps",
		},
	},
} satisfies PropNotes;
