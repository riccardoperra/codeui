import type { BreadcrumbsProps } from "@codeui/solid/breadcrumbs";
import type { PropNotes } from "./notes";

export type Breadcrumbs = Pick<BreadcrumbsProps, "items">;
export type BreadcrumbsBehavior = Pick<BreadcrumbsProps, "separator" | "aria-label">;

export const notes = {
	Breadcrumbs: {
		items: {
			description:
				"Ordered breadcrumb entries. The final entry represents the current page.",
		},
	},
	BreadcrumbsBehavior: {
		separator: {
			description: "Content between breadcrumb items.",
		},
		"aria-label": {
			description: "Accessible name when a visible label cannot be used.",
		},
	},
} satisfies PropNotes;
