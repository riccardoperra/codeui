import type { MeterProps } from "@codeui/solid/meter";
import type { PropNotes } from "./notes";

export type Meter = Pick<MeterProps, "label" | "showValue">;
export type MeterBehavior = Pick<
	MeterProps,
	"value" | "minValue" | "maxValue" | "getValueLabel"
>;

export const notes = {
	Meter: {
		label: {
			description: "Name of the measurement.",
		},
		showValue: {
			default: "false",
			description: "Shows the formatted reading.",
		},
	},
	MeterBehavior: {
		value: {
			description: "Current value in controlled mode.",
		},
		minValue: {
			description: "Lower bound.",
		},
		maxValue: {
			description: "Upper bound.",
		},
		getValueLabel: {
			description: "Formats the current reading for display and assistive technology.",
		},
	},
} satisfies PropNotes;
