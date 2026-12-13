import type { IslandProps, IslandContentProps } from "@codeui/solid";
import type { ValidComponent } from "@solidjs/web";
import type { PropNotes } from "./notes";

export type Island = Pick<IslandProps<ValidComponent>, "as" | "variant" | "class">;
export type IslandContent = Pick<IslandContentProps<ValidComponent>, "as" | "padding" | "class">;

export const notes = {
	Island: {
		as: { default: '"div"', description: "Element or component to render." },
		variant: { default: '"auto"', description: "Follows the nearest parent island unless you choose a level." },
		class: { description: "Class added to the panel." },
	},
	IslandContent: {
		as: { default: '"div"', description: "Element or component to render." },
		padding: { default: '"4"', description: "Space on all sides. Use 3 for 12px or 4 for 16px." },
		class: { description: "Class added to the padded element." },
	},
} satisfies PropNotes;
