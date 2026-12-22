import type { MeterProps } from "@codeui/solid/meter";
import type { PropNotes } from "./notes";

export type Meter = Pick<
	MeterProps,
	| "label"
	| "showValue"
	| "valueText"
	| "description"
	| "target"
	| "warnAt"
	| "warningLabel"
>;
export type MeterBehavior = Pick<
	MeterProps,
	"value" | "minValue" | "maxValue" | "getValueLabel"
>;

export const notes = {
	Meter: {
		label: { description: "Name of the measurement." },
		showValue: {
			default: "false",
			description: "Shows the formatted reading. On by default with valueText.",
		},
		valueText: {
			description: 'The reading in its own words, such as "47 of 50". Also announced.',
		},
		description: { description: "Text under the track." },
		target: { description: "Draws a mark on the track at this value." },
		warnAt: {
			description:
				"From this value on, the fill turns to the caution tone and an icon appears.",
		},
		warningLabel: {
			default: '"Near the limit"',
			description: "Announced before the reading once it reaches warnAt.",
		},
	},
	MeterBehavior: {
		value: { description: "Current value." },
		minValue: { default: "0", description: "Lower bound." },
		maxValue: { default: "100", description: "Upper bound." },
		getValueLabel: {
			description: "Formats the current reading for display and assistive technology.",
		},
	},
} satisfies PropNotes;
