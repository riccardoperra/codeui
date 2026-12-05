import type { StepsProps } from "@codeui/solid/steps";
import type { PropNotes } from "./notes";

export type Steps = Pick<
	StepsProps,
	"items" | "completedContent" | "previousLabel" | "nextLabel"
>;
export type StepsBehavior = Pick<
	StepsProps,
	"value" | "defaultValue" | "onChange" | "linear" | "onStepComplete"
>;

export const notes = {
	Steps: {
		items: {
			description: "Step titles and panel content in workflow order.",
		},
		completedContent: {
			description: "Content shown after the final step.",
		},
		previousLabel: {
			description: "Content of the previous-step button.",
		},
		nextLabel: {
			description: "Content of the next-step button.",
		},
	},
	StepsBehavior: {
		value: {
			description: "Controlled zero-based step index.",
		},
		defaultValue: {
			description: "Initial value in uncontrolled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		linear: {
			description: "Restricts access to steps later in the sequence.",
		},
		onStepComplete: {
			description: "Called when the workflow reaches completion.",
		},
	},
} satisfies PropNotes;
